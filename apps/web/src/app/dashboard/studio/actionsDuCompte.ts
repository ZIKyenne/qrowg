"use server"

// Actions du Studio côté COMPTE : créer une annonce à la main, lancer ou
// confirmer une préparation depuis la page, régler les préférences et l'adresse
// du récapitulatif. Sorties de actions.ts en v528 (finition) ; les actions sur
// UNE création (enregistrer, publier, gérer) y restent.
// Même garde que là-bas : session, lecture sous RLS, rôle d'écriture, écriture
// par le serveur seul, plafonds. Voir l'en-tête de actions.ts.

import { revalidatePath } from "next/cache"
import { faitsAvecLaMarque, marqueDemandee } from "@/lib/studio/marque"
import { espaceStudio, type Espace } from "@/lib/studio/espace"
import { assurerSupports, cleDansLaPage, envDuServeur, executerTache, preparerALaDemande, preparerRecap, versLigne, type ALaDemande } from "@/lib/studio/moteur"
import { isoDuJour, type FaitsPublies } from "@/lib/studio/faits"
import { dateChezLeCommerce, FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"
import { modele, faitValide } from "@/lib/studio/modeles"
import { projetNeuf } from "@/lib/studio/projets"
import { FORMAT_IDS, type FormatId } from "@/lib/studio/scene"
import { emailValide, MODES, preferencesLues, USAGES_ACTIFS, USAGES_STUDIO, type Mode, DUREES_DE_L_ECRAN } from "@/lib/studio/preferences"
import { refusDesMedias } from "@/lib/studio/medias"
import { bilanDeLEssai, lireLEssai, refusDeCreationEnEssai } from "@/lib/studio/essai"

/** J1 : le temps donné aux rendus de « Préparer depuis ma page » (la page en déclare 60). */
const BUDGET_DE_PREPARATION_MS = 40_000
import { contexteDeLaPage } from "@/lib/studio/pageDuStudio"
import type { Usage } from "@/lib/studio/changements"
import { emailDeConfirmation, empreinteDuLien, lienDeConfirmation, secretDuStudio } from "@/lib/studio/confirmation"
import { envoyerParDefaut } from "@/lib/studio/moteur"
import { rateLimit } from "@/lib/rateLimit"
import { evenement, noterEvenement } from "@/lib/studio/mesures"
import { roleAtLeast } from "@/lib/team"
import { createHash } from "node:crypto"
import { type Refus, REFUS_SESSION, REFUS_ACCES, REFUS_FORMULE, REFUS_RESEAU, REFUS_ROLE, REFUS_REGLAGES, REFUS_DEBIT, UUID, roleSur, peutEcrire, dansLeDebit, refusDuPoidsDeLImport } from "./ecriture"
import { prefixeDesImages } from "@/lib/studio/photo"
import { photoImportee } from "@/lib/studio/photoImportee"
import { AVEC_PHOTO } from "@/lib/studio/banque/lignesDuContenu"

export async function creerManuellement(usage: string, modeleId: string, faitsBruts: Record<string, unknown>, opts: { pageId?: string | null; qr?: boolean; photo?: string; attestation?: boolean } = {}): Promise<{ ok: true; id: string } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!e.acces) return REFUS_FORMULE
  if (!(await peutEcrire(e, e.proprietaire))) return REFUS_ROLE
  if (!(await dansLeDebit("creation", e.proprietaire, 30))) return REFUS_DEBIT
  // K3 : en essai, 14 jours et 3 annonces.
  if (e.essai) { const lu = await lireLEssai(e.admin, e.proprietaire); const refus = lu ? refusDeCreationEnEssai(bilanDeLEssai(lu, new Date())) : null; if (refus) return { ok: false, phrase: refus } }
  if (!USAGES_STUDIO.includes(usage as Usage)) return { ok: false, phrase: "Cet usage n'est pas encore disponible." }
  if (usage === "programme") return { ok: false, phrase: "Un programme se compose depuis les soirées de votre page : choisissez « Le Studio lit ma page »." }
  const m = modele(modeleId, usage as Usage)
  if (!m) return { ok: false, phrase: "Style introuvable." }
  if (opts.photo && !AVEC_PHOTO.includes(usage as Usage)) return { ok: false, phrase: "Cette annonce ne porte pas de photo." }
  const { data: prefs } = await e.supabase.from("studio_preferences").select("*").eq("user_id", e.proprietaire).maybeSingle()
  // L'identité vient de la PAGE choisie (chaque établissement garde la sienne) ;
  // à défaut, de la dernière création, puis d'une identité neutre lisible.
  const ctx = opts.pageId ? await contexteDeLaPage(e, opts.pageId, preferencesLues(prefs).instagram) : null
  if (opts.pageId && !ctx) return REFUS_ACCES
  const faits: Record<string, string> = {}
  for (const c of m.champs) {
    // Nom, adresse, compte : repris de la page quand le gérant les laisse vides.
    const brutDuChamp = faitsBruts[c.id] ?? ""
    const repris = ctx && (c.id === "nom" || c.id === "adresse" || c.id === "instagram") && !String(brutDuChamp).trim() ? ctx.identite[c.id] : brutDuChamp
    const v = faitValide(c, repris)
    if (v === null) return { ok: false, phrase: `« ${c.libelle} » : ${c.type === "date" ? "choisissez une date valide." : `obligatoire, ${c.max} signes au plus.`}` }
    faits[c.id] = v
  }
  if (usage === "fermeture" && faits.fin && faits.debut && faits.fin < faits.debut) return { ok: false, phrase: "Le dernier jour fermé doit venir après le premier." }
  if (usage === "soiree") faits.statut = "prevue"
  // L7 : la marque du gérant, sur ce que l'annonce ne règle pas déjà.
  Object.assign(faits, faitsAvecLaMarque(faits, preferencesLues(prefs).marque, !!m.palette))
  const { data: brut } = ctx ? { data: null } : await e.supabase.from("studio_projets").select("identite").eq("user_id", e.proprietaire).order("maj_le", { ascending: false }).limit(1).maybeSingle()
  const identite = ctx?.identite ?? brut?.identite ?? { nom: faits.nom ?? "", adresse: faits.adresse ?? "", instagram: faits.instagram ?? "", couleurs: { fond: "#111111", surface: "#1a1a1a", texte: "#f5f0e6", primaire: "#c9a84c", accent: "#c9a84c", discret: "#b8b2a4" }, police: "serif", logo: "", photo: "" }
  // F6 (v749) : « partir d'une photo » — une photo importée du téléphone (rangée dans le dossier du compte) ne
  // demande pas de page ; une photo de la page et le QR, si.
  const importee = photoImportee(opts.photo, prefixeDesImages(process.env.NEXT_PUBLIC_SUPABASE_URL), [e.proprietaire, e.userId])
  if (ctx) {
    if (ctx.identite.logo) faits.logo = ctx.identite.logo
    // Mêmes règles que partout (medias.ts) ; une annonce neuve n'a pas d'attestation déjà donnée.
    const refus = refusDesMedias({ photo: opts.photo, qr: opts.qr }, ctx, { importee, attestee: opts.attestation === true })
    if (refus) return { ok: false, phrase: refus }
    if (opts.qr && ctx.destination) faits.qr = ctx.destination.qr
  } else if (opts.qr || (opts.photo && !importee)) return { ok: false, phrase: "Choisissez la page dont viennent la photo et le QR." }
  else if (opts.photo) { const refus = refusDesMedias({ photo: opts.photo }, null, { importee, attestee: opts.attestation === true }); if (refus) return { ok: false, phrase: refus } }
  if (importee) { const lourde = await refusDuPoidsDeLImport(e.admin, opts.photo as string); if (lourde) return { ok: false, phrase: lourde } }
  if (opts.photo) { faits.photo = opts.photo; faits.photo_droits = opts.photo; faits.photo_droits_le = isoDuJour(dateChezLeCommerce(new Date(), FUSEAU_DEFAUT)) }
  const p = projetNeuf({ ch: { usage: usage as "fermeture", cle: `manuel-${crypto.randomUUID()}`, genre: "ajout", avant: null, apres: null, champs: [] }, revision: 0, identite, modeleId: m.id, modeleVersion: m.version, faits })
  const { data, error } = await e.admin.from("studio_projets").insert({ ...versLigne({ ...p, source_type: "manuel" }), user_id: e.proprietaire, page_id: ctx?.pageId ?? null }).select("id").maybeSingle()
  if (error || !data) return REFUS_RESEAU
  const formats = (preferencesLues(prefs).formats[usage as Usage] ?? []).filter(f => m.formats.includes(f))
  await assurerSupports(e.admin, data.id, e.proprietaire, formats.length ? formats : m.formats, 1, p)
  await noterEvenement(e.admin, evenement("preparation_demarree", `prep:manuel:${data.id}`, e.proprietaire, { origine: "manuel", usage }))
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
  if (!(await peutEcrire(e, t.user_id))) return REFUS_ROLE
  if (!(await dansLeDebit("preparation", t.user_id, 20))) return REFUS_DEBIT
  const { data: prof } = await e.admin.from("profiles").select("plan").eq("id", t.user_id).maybeSingle()
  const { studioPermis } = await import("@/lib/studio/acces")
  if (!studioPermis(prof?.plan, process.env.STUDIO_ESSAI)) return REFUS_FORMULE
  const r = await executerTache(e.admin, tacheId, new Date(), envDuServeur(), {}, { confirmee: true })
  revalidatePath("/dashboard/studio")
  return { ok: true, statut: r.statut }
}

export async function preparerDepuisLaPage(pageId: string, quoi: string = "fermeture", cle?: string, dureeDuChoixMs?: number): Promise<{ ok: true; projets: string[] } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!UUID.test(pageId)) return REFUS_ACCES
  // La page doit appartenir à l'espace (lecture des BLOCS sous RLS : une page publiée d'autrui n'en donne aucun).
  const { data: page } = await e.supabase.from("pages").select("id, user_id").eq("id", pageId).maybeSingle()
  const { data: bloc } = await e.supabase.from("blocks").select("id").eq("page_id", pageId).limit(1).maybeSingle()
  if (!page || !bloc) return REFUS_ACCES
  // La lecture sous RLS ne suffit pas : la page doit être celle d'un compte où l'on peut ÉCRIRE.
  if (!(await peutEcrire(e, page.user_id))) return REFUS_ROLE
  if (quoi !== "fermeture" && quoi !== "soirees" && quoi !== "horaires") return REFUS_ACCES
  if (cle !== undefined && (quoi !== "soirees" || typeof cle !== "string" || !cle || cle.length > 200)) return REFUS_ACCES
  if (!(await dansLeDebit("preparation", page.user_id, 20))) return REFUS_DEBIT
  // Mesure : la soirée choisie avait-elle déjà sa création ? (la contrainte unique empêche le doublon ; on compte l'évitement)
  let existait = false
  if (cle) {
    const { data: deja } = await e.admin.from("studio_projets").select("id").eq("user_id", page.user_id).eq("page_id", pageId).eq("usage", "soiree").in("source_cle", [cle, cleDansLaPage(pageId, cle)]).order("maj_le", { ascending: false }).limit(1)
    existait = !!deja?.length
  }
  // J1 : cinq soirées × quatre formats = vingt rendus ; la page déclare 60 s. Passé 40 s, plus aucun rendu ne
  // commence : les annonces sont toutes faites, leurs fichiers se préparent à l'ouverture.
  const r = await preparerALaDemande(e.admin, pageId, new Date(), envDuServeur(), {}, quoi as ALaDemande, { cle, jusqua: Date.now() + BUDGET_DE_PREPARATION_MS })
  if (cle && r.raison === "aucune_soiree") return { ok: false, phrase: "Cette soirée n'est plus annoncée sur votre page publiée." }
  if (r.raison === "formule") return REFUS_FORMULE
  if (r.raison === "aucune_fermeture") return { ok: false, phrase: "Votre page n'annonce aucune fermeture datée à venir. Annoncez-la depuis Ma carte ou l'éditeur, publiez, puis revenez ici." }
  if (r.raison === "aucune_soiree") return { ok: false, phrase: "Votre page n'annonce aucune soirée datée à venir. Ajoutez-la avec sa date (« 12/12 » ou « 12 décembre ») dans un bloc « Programme », « Infos événement » ou une timeline, publiez, puis revenez ici. Une heure seule (« 21h ») décrit le déroulé d'une soirée, pas une soirée." }
  if (r.raison === "aucun_horaire") return { ok: false, phrase: "Votre page n'affiche pas d'horaires. Ajoutez un bloc « Horaires », publiez, puis revenez ici." }
  if (r.raison === "page") return { ok: false, phrase: "Publiez d'abord la page : le Studio part de ce que vos clients voient." }
  if (cle && r.projets[0]) {
    // Durée mesurée par le navigateur (de l'affichage de la liste au choix) : bornée, jamais crue au-delà d'une heure.
    const duree = typeof dureeDuChoixMs === "number" && Number.isFinite(dureeDuChoixMs) && dureeDuChoixMs >= 0 && dureeDuChoixMs <= 3600_000 ? dureeDuChoixMs : null
    await noterEvenement(e.admin, evenement("soiree_choisie", `choix:${r.projets[0]}:${Date.now()}`, page.user_id, { projet_id: r.projets[0], usage: "soiree", origine: existait ? "existante" : "nouvelle", duree_ms: duree }))
  }
  revalidatePath("/dashboard/studio")
  return { ok: true, projets: r.projets }
}

/**
 * P1.5 : les soirées à venir que la page publiée annonce, pour en choisir UNE ;
 * chacune dit si sa création existe déjà (on l'ouvre au lieu d'en refaire une).
 * Rien n'est écrit. Titre et date seulement : le reste du texte ne sort pas.
 */
export async function soireesDeMaPage(pageId: string): Promise<{ ok: true; soirees: { cle: string; titre: string; date: string; projetId: string | null }[] } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!UUID.test(pageId)) return REFUS_ACCES
  const { data: page } = await e.supabase.from("pages").select("id, user_id").eq("id", pageId).maybeSingle()
  const { data: bloc } = await e.supabase.from("blocks").select("id").eq("page_id", pageId).limit(1).maybeSingle()
  if (!page || !bloc) return REFUS_ACCES
  if (!(await peutEcrire(e, page.user_id))) return REFUS_ROLE
  const { data: src } = await e.admin.from("studio_sources").select("faits").eq("page_id", pageId).maybeSingle()
  const aujourdhui = isoDuJour(dateChezLeCommerce(new Date(), (src?.faits as FaitsPublies | null)?.fuseau ?? FUSEAU_DEFAUT))
  const lues = ((src?.faits as FaitsPublies | null)?.soirees ?? []).filter(s => s.cle && s.statut !== "annulee" && (!s.date || s.date >= aujourdhui)).slice(0, 30)
  if (!lues.length) return { ok: true, soirees: [] }
  const cles = lues.map(s => cleDansLaPage(pageId, s.cle!))
  const { data: projets } = await e.admin.from("studio_projets").select("id, source_cle").eq("user_id", page.user_id).eq("page_id", pageId).eq("usage", "soiree").in("source_cle", cles)
  return { ok: true, soirees: lues.map((s, i) => ({ cle: s.cle!, titre: s.titre || "Soirée", date: s.date ?? "", projetId: (projets ?? []).find((x: { id: string; source_cle: string }) => x.source_cle === cles[i])?.id ?? null })) }
}

export async function envoyerLeRecap(tacheId: string): Promise<{ ok: true; statut: string; raison?: string } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!UUID.test(tacheId)) return REFUS_ACCES
  const { data: t } = await e.supabase.from("studio_jobs").select("id, user_id").eq("id", tacheId).maybeSingle()
  if (!t) return REFUS_ACCES
  if (!(await peutEcrire(e, t.user_id))) return REFUS_ROLE
  const { data: prof } = await e.admin.from("profiles").select("plan").eq("id", t.user_id).maybeSingle()
  const { canStudio } = await import("@/lib/plans")
  if (!canStudio(prof?.plan)) return REFUS_FORMULE
  if (!(await dansLeDebit("envoi", t.user_id, 10))) return REFUS_DEBIT
  const r = await preparerRecap(e.admin, tacheId, envDuServeur(), {}, true)
  revalidatePath("/dashboard/studio")
  return { ok: true, statut: r.statut, raison: r.raison }
}

// ── Préférences ──────────────────────────────────────────────────────────────

// ── Confirmer une autre adresse que celle de connexion ──────────────────────

export type ConfirmationDemandee = "envoyee" | "coupee" | "limite" | "sans_secret" | "echec"

/** Le lien part vers l'adresse à confirmer — seulement si les envois sont ouverts (`STUDIO_ENVOI=1`). */
async function demanderConfirmation(e: Espace, adresse: string): Promise<ConfirmationDemandee> {
  const env = envDuServeur()
  const secret = secretDuStudio()
  const lien = lienDeConfirmation(env.appUrl, e.proprietaire, adresse, new Date(), secret)
  if (!lien) return "sans_secret"
  if (env.envoi !== "1" || !env.resendKey) return "coupee"
  if (!(await rateLimit(`studio-destinataire:${e.proprietaire}`, 5, 3600_000))) return "limite"
  // Et par adresse visée, tous comptes confondus : une boîte ne reçoit pas plus de 3 demandes par jour.
  const cible = createHash("sha256").update(adresse.trim().toLowerCase()).digest("hex").slice(0, 32)
  if (!(await rateLimit(`studio-destinataire-cible:${cible}`, 3, 86_400_000))) return "limite"
  const { data: page } = await e.admin.from("pages").select("title").eq("user_id", e.proprietaire).eq("status", "published").order("created_at", { ascending: true }).limit(1).maybeSingle()
  const m = emailDeConfirmation({ commerce: page?.title ?? "", lien })
  const heure = Math.floor(Date.now() / 3600_000) // une clé par heure : un renvoi volontaire plus tard repart
  try {
    const r = await envoyerParDefaut(env, { from: env.from, to: adresse, subject: m.sujet, html: m.html }, { idempotencyKey: `studio-dest-${empreinteDuLien(e.proprietaire, adresse, 0, secret).slice(0, 24)}-${heure}` })
    return r.erreur ? "echec" : "envoyee"
  } catch { return "echec" }
}

/** Renvoyer le lien de confirmation à l'adresse enregistrée (si elle n'est pas confirmée). */
export async function renvoyerConfirmation(): Promise<{ ok: true; confirmation: ConfirmationDemandee } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!e.acces || e.essai) return REFUS_FORMULE // le récapitulatif par e-mail reste à la formule
  if (!roleAtLeast(await roleSur(e, e.proprietaire), "admin")) return REFUS_REGLAGES
  const { data } = await e.supabase.from("studio_preferences").select("destinataire, destinataire_confirme_le").eq("user_id", e.proprietaire).maybeSingle()
  if (!data?.destinataire || !emailValide(data.destinataire)) return { ok: false, phrase: "Aucune adresse à confirmer." }
  if (data.destinataire_confirme_le) return { ok: false, phrase: "Cette adresse est déjà confirmée." }
  return { ok: true, confirmation: await demanderConfirmation(e, data.destinataire) }
}

export async function enregistrerPreferences(entree: { /** L7 : envoyée seulement quand elle change (la colonne vient d'une migration). */ marque?: unknown; /** L11 : idem, secondes par annonce sur l'écran de la salle. */ ecranSecondes?: unknown; modes?: Record<string, unknown>; formats?: Record<string, unknown>; modeles?: Record<string, unknown>; destinataire?: string; envoiAuto?: boolean; instagram?: string; /** Ancien réglage, envoyé par un vieil onglet : ignoré. */ mentionAlcool?: unknown }): Promise<{ ok: true; destinataireConfirme: boolean; confirmation?: ConfirmationDemandee } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!e.acces) return REFUS_FORMULE
  // v541 : en essai, aucun réglage d'envoi ne s'enregistre (le récapitulatif reste à la formule).
  if (e.essai) entree = { ...entree, destinataire: undefined, envoiAuto: undefined }
  const role = await roleSur(e, e.proprietaire)
  if (!roleAtLeast(role, "editor")) return REFUS_ROLE
  const { data: actuel } = await e.supabase.from("studio_preferences").select("*").eq("user_id", e.proprietaire).maybeSingle()
  // Les réglages d'ENVOI (à qui, quand, avec quelle mention) : admin ou propriétaire seulement.
  const change = (a: unknown, b: unknown) => a !== undefined && a !== b
  const actuelDest = String(actuel?.destinataire ?? "").trim().toLowerCase()
  if ((entree.destinataire !== undefined && entree.destinataire.trim().toLowerCase() !== actuelDest)
    || change(entree.envoiAuto, actuel?.envoi_auto ?? false)
    ) {
    if (!roleAtLeast(role, "admin")) return REFUS_REGLAGES
  }
  const base = preferencesLues(actuel)
  const modes: Record<string, Mode> = { ...base.modes } as Record<string, Mode>
  const formats: Record<string, FormatId[]> = { ...base.formats } as Record<string, FormatId[]>
  const modeles: Record<string, string> = { ...base.modeles } as Record<string, string>
  for (const u of USAGES_STUDIO) {
    const m = entree.modes?.[u]
    if (m !== undefined) { if (!USAGES_ACTIFS.includes(u) || !MODES.includes(m as Mode)) return { ok: false, phrase: "Mode inconnu." }; modes[u] = m as Mode }
    const f = entree.formats?.[u]
    if (f !== undefined) {
      if (!Array.isArray(f) || !f.every(x => FORMAT_IDS.includes(x as FormatId))) return { ok: false, phrase: "Format inconnu." }
      formats[u] = [...new Set(f as FormatId[])]
    }
    const id = entree.modeles?.[u]
    if (id !== undefined) { const mod = modele(String(id), u); if (!mod || mod.id !== id) return { ok: false, phrase: "Style inconnu." }; modeles[u] = mod.id }
  }
  let destinataire = actuel?.destinataire ?? null
  let confirme = actuel?.destinataire_confirme_le ?? null
  let aConfirmer = false
  if (entree.destinataire !== undefined) {
    const d = entree.destinataire.trim()
    if (d && !emailValide(d)) return { ok: false, phrase: "Cette adresse e-mail n'est pas valide." }
    // La casse d'une adresse ne change pas son destinataire : pas de nouvelle confirmation pour « Gerant@ » → « gerant@ ».
    if (d.toLowerCase() !== (destinataire ?? "").toLowerCase()) {
      destinataire = d || null
      // Seule l'adresse de connexion du PROPRIÉTAIRE (vérifiée à l'inscription) est confirmée
      // d'office. Toute autre adresse — celle d'un membre comprise — attend le clic de sa
      // destinataire (lien signé).
      confirme = d && role === "owner" && d.toLowerCase() === e.email.toLowerCase() ? new Date().toISOString() : null
      aConfirmer = !!d && !confirme
    }
  }
  // Validé tel quel : un compte trop long est refusé, jamais tronqué en un AUTRE compte.
  const insta = entree.instagram !== undefined ? entree.instagram.trim().replace(/^@/, "") : actuel?.instagram ?? null
  if (insta && !/^[A-Za-z0-9._]{1,30}$/.test(insta)) return { ok: false, phrase: "Ce compte Instagram n'est pas valide." }
  // L7 : la marque n'entre dans la ligne que si elle est demandée — tant que la migration n'est pas passée, les autres réglages s'enregistrent.
  const marque = entree.marque === undefined ? undefined : marqueDemandee(entree.marque)
  if (marque && "refus" in marque) return { ok: false, phrase: marque.refus }
  if (entree.ecranSecondes !== undefined && !(DUREES_DE_L_ECRAN as readonly unknown[]).includes(entree.ecranSecondes)) return { ok: false, phrase: "Durée d'affichage inconnue." }
  const ligne = {
    user_id: e.proprietaire, modes, formats, modeles, destinataire, destinataire_confirme_le: confirme,
    ...(marque ? { marque } : {}),
    ...(entree.ecranSecondes !== undefined ? { ecran: { secondes: entree.ecranSecondes } } : {}),
    envoi_auto: entree.envoiAuto ?? actuel?.envoi_auto ?? false, instagram: insta || null, updated_at: new Date().toISOString(),
    // La mention sanitaire n'est plus réglable (P0.1) : la colonne garde sa valeur, sans effet.
  }
  const { error } = actuel
    ? await e.admin.from("studio_preferences").update(ligne).eq("user_id", e.proprietaire)
    : await e.admin.from("studio_preferences").insert(ligne)
  if (error) return REFUS_RESEAU
  const confirmation = aConfirmer && destinataire ? await demanderConfirmation(e, destinataire) : undefined
  revalidatePath("/dashboard/studio")
  return { ok: true, destinataireConfirme: !!confirme, ...(confirmation ? { confirmation } : {}) }
}

// ── Publication directe (v543) : retirer le compte Instagram relié ───────────

export async function delierInstagram(): Promise<{ ok: true } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!roleAtLeast(await roleSur(e, e.proprietaire), "admin")) return REFUS_REGLAGES
  const { delierLeCompte } = await import("@/lib/studio/publication")
  if (!(await delierLeCompte(e.admin, e.proprietaire))) return REFUS_RESEAU
  revalidatePath("/dashboard/studio")
  return { ok: true }
}
