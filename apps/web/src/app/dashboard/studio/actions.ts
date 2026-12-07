"use server"

// Actions du Studio QRowg. Même garde partout :
//   1. session obligatoire ;
//   2. la ressource est lue SOUS RLS (propriétaire ou membre d'équipe) — un
//      identifiant d'un autre espace ne lit rien et n'écrit rien ;
//   3. les mutations de projet passent par le client de session (RLS
//      `can_write_owner`) et sont conditionnées à la version lue : deux onglets
//      ne s'écrasent pas, le second reçoit la version distante ;
//   4. la clé de service ne sert qu'APRÈS cette vérification : rendre un
//      fichier, lire le stockage privé, exécuter une tâche.
// Les entrées sont validées ici (faits bornés par le modèle, retouches bornées,
// formats et supports connus). Les phrases rendues sont écrites pour le gérant.

import { revalidatePath } from "next/cache"
import { espaceStudio, projetAccessible, type Espace } from "@/lib/studio/espace"
import { assurerExport, assurerSupports, envDuServeur, executerTache, preparerALaDemande, preparerRecap, versLigne, type EtatExport } from "@/lib/studio/moteur"
import { modele, faitValide, changerDeModele } from "@/lib/studio/modeles"
import { resoudreConflit, projetNeuf, supportsAttendus, type Projet } from "@/lib/studio/projets"
import { FORMAT_IDS, type FormatId, type Retouche, type Retouches } from "@/lib/studio/scene"
import { emailValide, MODES, preferencesLues, USAGES_ACTIFS, type Mode } from "@/lib/studio/preferences"
import type { Usage } from "@/lib/studio/changements"

type Refus = { ok: false; phrase: string }
const REFUS_SESSION: Refus = { ok: false, phrase: "Votre session a expiré. Reconnectez-vous puis réessayez." }
const REFUS_ACCES: Refus = { ok: false, phrase: "Cette création est introuvable, ou votre compte n'y a pas accès." }
const REFUS_FORMULE: Refus = { ok: false, phrase: "Le Studio est inclus dans la formule Multi-sites. Vos créations restent consultables, mais aucune nouvelle n'est générée." }
const REFUS_RESEAU: Refus = { ok: false, phrase: "L'enregistrement a échoué. Vérifiez votre connexion puis réessayez." }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function ouvrir(projetId: string): Promise<{ e: Espace; p: Record<string, any> & { actif: boolean } } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  const p = await projetAccessible(e, projetId)
  if (!p) return REFUS_ACCES
  return { e, p }
}

// ── Retouches : bornées, sur des éléments que le modèle connaît ──────────────

const nombre = (v: unknown, min: number, max: number): number | undefined =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v * 1000) / 1000)) : undefined

async function retouchesValides(brut: unknown, modeleId: string, usage: Usage): Promise<Retouches | null> {
  const m = modele(modeleId, usage)
  if (!m || !brut || typeof brut !== "object") return null
  const sortie: Retouches = {}
  for (const [format, parEl] of Object.entries(brut as Record<string, unknown>)) {
    if (!FORMAT_IDS.includes(format as FormatId) || !m.formats.includes(format as FormatId) || !parEl || typeof parEl !== "object") return null
    const ids = new Set(m.disposition(format as FormatId).map(e => e.id))
    for (const [id, r] of Object.entries(parEl as Record<string, any>)) {
      if (!ids.has(id) || !r || typeof r !== "object") return null
      const propre: Retouche = {}
      const dx = nombre(r.dx, -0.5, 0.5), dy = nombre(r.dy, -0.5, 0.5), ech = nombre(r.echelle, 0.5, 1.8)
      if (dx !== undefined) propre.dx = dx
      if (dy !== undefined) propre.dy = dy
      if (ech !== undefined) propre.echelle = ech
      if (r.masque === true) propre.masque = true
      if (r.align === "left" || r.align === "center" || r.align === "right") propre.align = r.align
      ;((sortie[format as FormatId] ??= {}) as Record<string, Retouche>)[id] = propre
    }
  }
  return sortie
}

// ── Enregistrer un projet (faits communs et/ou retouches d'un format) ────────

export type EtatProjetVu = { version: number; faits: Record<string, string>; retouches: Retouches; etat: string; conflits: { champ: string; studio: string; site: string }[]; modele_id: string }
type ReponseProjet = { ok: true; projet: EtatProjetVu } | { ok: false; phrase: string; conflit?: EtatProjetVu }

const vue = (p: Record<string, any>): EtatProjetVu => ({ version: p.version, faits: p.faits, retouches: p.retouches ?? {}, etat: p.etat, conflits: p.conflits ?? [], modele_id: p.modele_id })

async function ecrireProjet(e: Espace, p: Record<string, any>, versionAttendue: number, patch: Record<string, unknown>): Promise<ReponseProjet> {
  const { data, error } = await e.supabase.from("studio_projets").update({ ...patch, version: versionAttendue + 1, maj_le: new Date().toISOString() })
    .eq("id", p.id).eq("version", versionAttendue).select("*")
  if (error) return REFUS_RESEAU
  if (!data?.length) {
    const { data: distant } = await e.supabase.from("studio_projets").select("*").eq("id", p.id).maybeSingle()
    return { ok: false, phrase: "Cette création a été modifiée ailleurs entre-temps. Voici la version enregistrée ; vos changements sont gardés à côté.", conflit: distant ? vue(distant) : undefined }
  }
  const neuf = data[0]
  // Les supports déjà publiés passent « à relire » : le fichier diffusé n'est pas touché.
  const m = modele(neuf.modele_id, neuf.usage)
  if (m) await assurerSupports(e.admin, neuf.id, neuf.user_id, m.formats, neuf.version)
  return { ok: true, projet: vue(neuf) }
}

export async function enregistrerProjet(projetId: string, versionAttendue: number, changements: { faits?: Record<string, unknown>; retouches?: unknown }): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  if (!Number.isInteger(versionAttendue)) return REFUS_ACCES
  const m = modele(p.modele_id, p.usage)
  if (!m) return REFUS_ACCES
  const patch: Record<string, unknown> = {}
  if (changements.faits) {
    const faits = { ...p.faits }
    for (const [k, v] of Object.entries(changements.faits)) {
      const champ = m.champs.find(c => c.id === k)
      if (!champ) return { ok: false, phrase: "Ce champ n'existe pas dans ce modèle." }
      const ok = faitValide(champ, v)
      if (ok === null) return { ok: false, phrase: `« ${champ.libelle} » : ${champ.type === "date" ? "choisissez une date valide." : champ.facultatif ? `${champ.max} signes au plus.` : `obligatoire, ${champ.max} signes au plus.`}` }
      faits[k] = ok
    }
    if (faits.debut && faits.fin && faits.fin < faits.debut) return { ok: false, phrase: "Le dernier jour fermé doit venir après le premier." }
    patch.faits = faits
    // Un fait corrigé qui tranche un conflit le fait disparaître.
    patch.conflits = (p.conflits ?? []).filter((c: any) => !(c.champ in (changements.faits ?? {})))
    patch.etat = (patch.conflits as unknown[]).length ? "conflit" : p.etat === "source_annulee" ? "source_annulee" : "pret"
  }
  if (changements.retouches !== undefined) {
    const r = await retouchesValides(changements.retouches, p.modele_id, p.usage)
    if (!r) return { ok: false, phrase: "Cette retouche n'est pas valide pour ce modèle." }
    patch.retouches = r
  }
  return ecrireProjet(e, p, versionAttendue, patch)
}

export async function trancherConflit(projetId: string, versionAttendue: number, champ: string, choix: "studio" | "site"): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (choix !== "studio" && choix !== "site") return REFUS_ACCES
  const r = resoudreConflit(p as unknown as Projet, champ, choix)
  return ecrireProjet(e, p, versionAttendue, { faits: r.faits, conflits: r.conflits, etat: r.etat })
}

export async function changerModeleDuProjet(projetId: string, versionAttendue: number, modeleId: string): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  const m = modele(modeleId, p.usage)
  if (!m || m.id !== modeleId) return { ok: false, phrase: "Ce modèle n'existe pas pour cette création." }
  const { retouches } = changerDeModele(p.retouches ?? {}, m)
  return ecrireProjet(e, p, versionAttendue, { modele_id: m.id, modele_version: m.version, retouches })
}

// ── Exports ──────────────────────────────────────────────────────────────────

export async function genererExport(projetId: string, format: string, relancer = false): Promise<{ ok: true; export: EtatExport } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  if (!o.p.actif) return REFUS_FORMULE
  if (!FORMAT_IDS.includes(format as FormatId)) return { ok: false, phrase: "Format inconnu." }
  const r = await assurerExport(o.e.admin, projetId, format as FormatId, {}, relancer)
  revalidatePath(`/dashboard/studio/${projetId}`)
  return { ok: true, export: r }
}

// ── Suivi par support ────────────────────────────────────────────────────────

export async function marquerSupport(projetId: string, support: string, statut: "publie" | "ecarte" | "a_faire"): Promise<{ ok: true } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!["publie", "ecarte", "a_faire"].includes(statut)) return REFUS_ACCES
  const m = modele(p.modele_id, p.usage)
  if (!m || !supportsAttendus(m.formats).includes(support)) return { ok: false, phrase: "Support inconnu pour cette création." }
  const { data: s } = await e.supabase.from("studio_supports").select("historique").eq("projet_id", p.id).eq("support", support).maybeSingle()
  const quand = new Date().toISOString()
  const historique = [...((s?.historique as unknown[]) ?? []), { statut, version: p.version, le: quand, par: e.userId }].slice(-50)
  const patch = statut === "publie"
    ? { statut, version_publiee: p.version, publie_le: quand, a_relire: false, historique }
    : { statut, a_relire: false, historique }
  const { data, error } = await e.supabase.from("studio_supports").update(patch).eq("projet_id", p.id).eq("support", support).select("support")
  if (error) return REFUS_RESEAU
  if (!data?.length) {
    const { error: e2 } = await e.supabase.from("studio_supports").insert({ projet_id: p.id, support, user_id: p.user_id, ...patch })
    if (e2) return REFUS_RESEAU
  }
  revalidatePath(`/dashboard/studio/${projetId}`)
  revalidatePath("/dashboard/studio")
  return { ok: true }
}

// ── Création manuelle et duplication ─────────────────────────────────────────

export async function dupliquerProjet(projetId: string): Promise<{ ok: true; id: string } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  const copie: Projet = {
    ...(p as unknown as Projet),
    source_type: "manuel", source_cle: `manuel-${crypto.randomUUID()}`, revision_source: 0,
    faits_origine: { ...p.faits }, conflits: [], alertes: [], version: 1, etat: "pret",
  }
  const { data, error } = await e.supabase.from("studio_projets").insert({ ...versLigne(copie), user_id: p.user_id, page_id: p.page_id }).select("id").maybeSingle()
  if (error || !data) return REFUS_RESEAU
  const m = modele(p.modele_id, p.usage)
  // Les statuts de publication et d'envoi repartent de zéro.
  if (m) await assurerSupports(e.admin, data.id, p.user_id, m.formats, 1)
  revalidatePath("/dashboard/studio")
  return { ok: true, id: data.id }
}

export async function creerManuellement(usage: string, modeleId: string, faitsBruts: Record<string, unknown>): Promise<{ ok: true; id: string } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!e.acces) return REFUS_FORMULE
  if (!USAGES_ACTIFS.includes(usage as Usage)) return { ok: false, phrase: "Cet usage n'est pas encore disponible." }
  const m = modele(modeleId, usage as Usage)
  if (!m) return { ok: false, phrase: "Modèle introuvable." }
  const faits: Record<string, string> = {}
  for (const c of m.champs) {
    const v = faitValide(c, faitsBruts[c.id] ?? "")
    if (v === null) return { ok: false, phrase: `« ${c.libelle} » : ${c.type === "date" ? "choisissez une date valide." : `obligatoire, ${c.max} signes au plus.`}` }
    faits[c.id] = v
  }
  if (faits.fin && faits.debut && faits.fin < faits.debut) return { ok: false, phrase: "Le dernier jour fermé doit venir après le premier." }
  const { data: brut } = await e.supabase.from("studio_projets").select("identite").eq("user_id", e.proprietaire).order("maj_le", { ascending: false }).limit(1).maybeSingle()
  const identite = brut?.identite ?? { nom: faits.nom ?? "", adresse: faits.adresse ?? "", instagram: faits.instagram ?? "", couleurs: { fond: "#111111", surface: "#1a1a1a", texte: "#f5f0e6", primaire: "#c9a84c", accent: "#c9a84c", discret: "#b8b2a4" }, police: "serif", logo: "", photo: "" }
  const p = projetNeuf({ ch: { usage: usage as "fermeture", cle: `manuel-${crypto.randomUUID()}`, genre: "ajout", avant: null, apres: null, champs: [] }, revision: 0, identite, modeleId: m.id, modeleVersion: m.version, faits })
  const { data, error } = await e.supabase.from("studio_projets").insert({ ...versLigne({ ...p, source_type: "manuel" }), user_id: e.proprietaire, page_id: null }).select("id").maybeSingle()
  if (error || !data) return REFUS_RESEAU
  await assurerSupports(e.admin, data.id, e.proprietaire, m.formats, 1)
  revalidatePath("/dashboard/studio")
  return { ok: true, id: data.id }
}

// ── Préparations : confirmer une proposition, lancer à la demande ────────────

export async function confirmerProposition(tacheId: string): Promise<{ ok: true; statut: string } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!UUID.test(tacheId)) return REFUS_ACCES
  const { data: t } = await e.supabase.from("studio_jobs").select("id, user_id, statut").eq("id", tacheId).maybeSingle()
  if (!t) return REFUS_ACCES
  const { data: prof } = await e.admin.from("profiles").select("plan").eq("id", t.user_id).maybeSingle()
  const { canStudio } = await import("@/lib/plans")
  if (!canStudio(prof?.plan)) return REFUS_FORMULE
  const r = await executerTache(e.admin, tacheId, new Date(), envDuServeur(), {}, { confirmee: true })
  revalidatePath("/dashboard/studio")
  return { ok: true, statut: r.statut }
}

export async function preparerDepuisLaPage(pageId: string): Promise<{ ok: true; projets: string[] } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!UUID.test(pageId)) return REFUS_ACCES
  // La page doit appartenir à l'espace (lecture des BLOCS sous RLS : une page publiée d'autrui n'en donne aucun).
  const { data: page } = await e.supabase.from("pages").select("id, user_id").eq("id", pageId).maybeSingle()
  const { data: bloc } = await e.supabase.from("blocks").select("id").eq("page_id", pageId).limit(1).maybeSingle()
  if (!page || !bloc) return REFUS_ACCES
  const r = await preparerALaDemande(e.admin, pageId, new Date(), envDuServeur())
  if (r.raison === "formule") return REFUS_FORMULE
  if (r.raison === "aucune_fermeture") return { ok: false, phrase: "Votre page n'annonce aucune fermeture datée à venir. Annoncez-la depuis Ma carte ou l'éditeur, publiez, puis revenez ici." }
  if (r.raison === "page") return { ok: false, phrase: "Publiez d'abord la page : le Studio part de ce que vos clients voient." }
  revalidatePath("/dashboard/studio")
  return { ok: true, projets: r.projets }
}

export async function envoyerLeRecap(tacheId: string): Promise<{ ok: true; statut: string; raison?: string } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!UUID.test(tacheId)) return REFUS_ACCES
  const { data: t } = await e.supabase.from("studio_jobs").select("id").eq("id", tacheId).maybeSingle()
  if (!t) return REFUS_ACCES
  const r = await preparerRecap(e.admin, tacheId, envDuServeur(), {}, true)
  revalidatePath("/dashboard/studio")
  return { ok: true, statut: r.statut, raison: r.raison }
}

// ── Préférences ──────────────────────────────────────────────────────────────

export async function enregistrerPreferences(entree: { modes?: Record<string, unknown>; formats?: Record<string, unknown>; modeles?: Record<string, unknown>; destinataire?: string; envoiAuto?: boolean; instagram?: string }): Promise<{ ok: true; destinataireConfirme: boolean } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!e.acces) return REFUS_FORMULE
  const { data: actuel } = await e.supabase.from("studio_preferences").select("*").eq("user_id", e.proprietaire).maybeSingle()
  const base = preferencesLues(actuel)
  const modes: Record<string, Mode> = { ...base.modes } as Record<string, Mode>
  const formats: Record<string, FormatId[]> = { ...base.formats } as Record<string, FormatId[]>
  const modeles: Record<string, string> = { ...base.modeles } as Record<string, string>
  for (const u of USAGES_ACTIFS) {
    const m = entree.modes?.[u]
    if (m !== undefined) { if (!MODES.includes(m as Mode)) return { ok: false, phrase: "Mode inconnu." }; modes[u] = m as Mode }
    const f = entree.formats?.[u]
    if (f !== undefined) {
      if (!Array.isArray(f) || !f.every(x => FORMAT_IDS.includes(x as FormatId))) return { ok: false, phrase: "Format inconnu." }
      formats[u] = [...new Set(f as FormatId[])]
    }
    const id = entree.modeles?.[u]
    if (id !== undefined) { const mod = modele(String(id), u); if (!mod || mod.id !== id) return { ok: false, phrase: "Modèle inconnu." }; modeles[u] = mod.id }
  }
  let destinataire = actuel?.destinataire ?? null
  let confirme = actuel?.destinataire_confirme_le ?? null
  if (entree.destinataire !== undefined) {
    const d = entree.destinataire.trim()
    if (d && !emailValide(d)) return { ok: false, phrase: "Cette adresse e-mail n'est pas valide." }
    if ((d || null) !== destinataire) {
      destinataire = d || null
      // Pendant le pilote, seule l'adresse de connexion (déjà vérifiée) est confirmée d'office.
      confirme = d && d.toLowerCase() === e.email.toLowerCase() ? new Date().toISOString() : null
    }
  }
  const insta = entree.instagram !== undefined ? entree.instagram.trim().replace(/^@/, "").slice(0, 30) : actuel?.instagram ?? null
  if (insta && !/^[A-Za-z0-9._]{1,30}$/.test(insta)) return { ok: false, phrase: "Ce compte Instagram n'est pas valide." }
  const ligne = {
    user_id: e.proprietaire, modes, formats, modeles, destinataire, destinataire_confirme_le: confirme,
    envoi_auto: entree.envoiAuto ?? actuel?.envoi_auto ?? false, instagram: insta || null, updated_at: new Date().toISOString(),
  }
  const { error } = actuel
    ? await e.supabase.from("studio_preferences").update(ligne).eq("user_id", e.proprietaire)
    : await e.supabase.from("studio_preferences").insert(ligne)
  if (error) return REFUS_RESEAU
  revalidatePath("/dashboard/studio")
  return { ok: true, destinataireConfirme: !!confirme }
}
