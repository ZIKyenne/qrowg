"use client"

// Accueil du Studio : Créations (À faire, puis toutes) · Créer · Modèles · Réglages.
// En démonstration (formule sans Studio) : la galerie et un aperçu sur un
// commerce fictif, rien n'est enregistré.

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button, ButtonLink } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Input, Textarea, Select } from "@/components/ui/Input"
import { Switch } from "@/components/ui/Switch"
import { Tabs } from "@/components/ui/Tabs"
import { PageHeader } from "@/components/ui/PageHeader"
import { useToast } from "@/components/Toast"
import { RenduScene } from "@/lib/studio/RenduScene"
import { FORMATS, type FormatId, type Retouches } from "@/lib/studio/scene"
import { MODELES, modele, modelesDeLUsage, periodeEcrite, sceneDuProjet, jourEcrit, COLLECTIONS, collectionDes, collectionConseillee } from "@/lib/studio/modeles"
import type { RappelActif } from "@/lib/studio/projets"
import { dernierJour, estPassee, etiquetteDEtat, formatsDansLOrdre, prochaineEtape } from "@/lib/studio/parcours"
import { titreDuProjet } from "@/lib/studio/titres"
import { LIBELLE_MODE, LIBELLE_USAGE, MODES, USAGES_ACTIFS, USAGES_A_LA_MAIN, USAGES_STUDIO, type Mode, type Preferences } from "@/lib/studio/preferences"
import type { Identite } from "@/lib/studio/identite"
import type { Changement, Usage } from "@/lib/studio/changements"
import { POLICES_APERCU } from "./polices"
import { FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"
import { limite } from "@/lib/limitesDeSaisie"
import { confirmerLaDate, confirmerProposition, creerManuellement, enregistrerPreferences, preparerDepuisLaPage, renvoyerConfirmation, type ConfirmationDemandee } from "./actions"

/** Ce que devient la demande de confirmation d'une autre adresse, dit au gérant. */
const PHRASE_CONFIRMATION: Record<ConfirmationDemandee, string> = {
  envoyee: "Un lien de confirmation vient de partir vers cette adresse. Rien n'y sera envoyé avant le clic.",
  coupee: "Les envois sont coupés pendant le pilote : le lien de confirmation partira quand ils seront ouverts. D'ici là, rien n'est envoyé à cette adresse.",
  limite: "Trop de demandes en une heure. Réessayez plus tard.",
  sans_secret: "La confirmation d'adresse n'est pas disponible pour le moment. Rien n'est envoyé à cette adresse.",
  echec: "Le lien de confirmation n'a pas pu partir. Réessayez dans quelques minutes.",
}

export type CreationVue = {
  id: string; usage: Usage; faits: Record<string, string>; version: number; etat: string; majLe: string; identite: Identite
  modeleId: string; retouches: Retouches; sourceType: string; pageId: string | null; aFaire: string[]
  /** Faits lus dans la page, à confirmer (« date », « heure »). */
  aConfirmer?: string[]
  /** Fichiers de la version courante en échec. */
  echecs?: number
}
export type TacheVue = { id: string; pageId: string; statut: string; changements: Changement[]; majLe: string; erreur: string | null }

const MUTED = "var(--muted)"

/** Commerce FICTIF de la démonstration — jamais présenté comme un vrai client. */
const IDENTITE_DEMO: Identite = {
  nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte", logo: "", photo: "", police: "serif",
  couleurs: { fond: "#14110E", surface: "#1E1A16", texte: "#F4ECDD", primaire: "#C9A84C", accent: "#C9A84C", discret: "#B8AE9C" },
}
/** Faits FICTIFS de la démonstration, un jeu par usage. */
const FAITS_DEMO: Record<string, Record<string, string>> = {
  fermeture: { surtitre: "Fermeture exceptionnelle", debut: "2026-12-24", fin: "2026-12-26", reouverture: "2026-12-27", message: "Toute l'équipe vous souhaite de belles fêtes.", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  soiree: { surtitre: "Soirée", titre: "Soirée années 80-90", date: "2026-12-19", heure: "21h", description: "Le DJ de la maison aux platines.", prix: "Entrée libre", lieu: "", statut: "prevue", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  programme: {
    titre: "Programme de décembre", nombre: "3", periode_type: "mois", periode_debut: "2026-12-01", periode_fin: "2026-12-31", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte",
    e1_date: "2026-12-05", e1_titre: "Concert acoustique", e1_heure: "20h", e1_statut: "prevue",
    e2_date: "2026-12-12", e2_titre: "Quiz musical", e2_heure: "21h", e2_statut: "prevue",
    e3_date: "2026-12-19", e3_titre: "Soirée années 80-90", e3_heure: "21h", e3_statut: "prevue",
  },
  plat: { surtitre: "Plat du jour", titre: "Blanquette de veau, riz pilaf", description: "Mijotée depuis ce matin.", prix: "14,50 €", quand: "Ce midi", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  cocktail: { surtitre: "Nouveauté", titre: "Le cocktail de la maison", description: "Sa composition en une ligne.", prix: "9 €", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  horaires: { surtitre: "Nos horaires", nombre: "4", date_effet: "", note: "Cuisine jusqu'à 22h.", message: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte", h1_jours: "Lundi", h1_heures: "Fermé", h2_jours: "Du mardi au vendredi", h2_heures: "12h - 14h, 19h - 23h", h3_jours: "Samedi", h3_heures: "19h - 1h", h4_jours: "Dimanche", h4_heures: "12h - 15h" },
  recrutement: { surtitre: "On recrute", titre: "Serveur ou serveuse", contrat: "CDI · 35 h", debut: "Dès janvier", description: "Service du soir, du mercredi au samedi.", contact: "CV au comptoir", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
}

/** Ce qu'on peut créer à la main, et l'étiquette proposée d'office. */
const A_LA_MAIN: { usage: Usage; surtitre: string }[] = [
  { usage: "fermeture", surtitre: "Fermeture exceptionnelle" }, { usage: "soiree", surtitre: "Soirée" },
  { usage: "plat", surtitre: "Plat du jour" }, { usage: "cocktail", surtitre: "Nouveauté" }, { usage: "recrutement", surtitre: "On recrute" },
]

function Vignette({ modeleId, usage, faits, identite, retouches, format = "story", largeur = 150 }: { modeleId: string; usage: Usage; faits: Record<string, string>; identite: Identite; retouches?: Retouches; format?: FormatId; largeur?: number }) {
  const m = modele(modeleId, usage)
  if (!m) return null
  return (
    <div aria-hidden style={{ borderRadius: 6, overflow: "hidden", boxShadow: "0 6px 24px rgba(0,0,0,0.3)", width: largeur, flexShrink: 0 }}>
      <RenduScene scene={sceneDuProjet(m, m.formats.includes(format) ? format : m.formats[0], faits, identite, retouches)} largeur={largeur} polices={POLICES_APERCU} />
    </div>
  )
}

const titreCreation = (c: { usage: Usage; faits: Record<string, string> }) => titreDuProjet(c)

export function StudioAccueil(props: {
  demo?: boolean
  creations?: CreationVue[]
  taches?: TacheVue[]
  preferences?: Preferences
  destinataireBrut?: string
  emailDuCompte?: string
  pages?: { id: string; titre: string }[]
  envois?: { id: string; statut: string; destinataire: string; cree_le: string }[]
  pageSuivie?: string | null
  rappels?: RappelActif[]
  /** Le jour du commerce (AAAA-MM-JJ), décidé au rendu serveur : jamais `new Date()` côté client. */
  aujourdhui?: string
}) {
  const [onglet, setOnglet] = useState(props.demo ? "modeles" : "creations")
  const entete = (
    <PageHeader
      kicker="Studio"
      title="Vos visuels, prêts à publier"
      sub="Quand vous publiez votre page, le Studio prépare vos annonces à ses couleurs. Vous vérifiez, vous téléchargez, vous publiez."
    />
  )
  if (props.demo) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {entete}
        <div className="qd-carte" style={{ padding: 16, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <p style={{ margin: 0, flex: 1, minWidth: 220, fontSize: 14 }}>Démonstration sur un commerce fictif. Les créations enregistrées, la préparation après publication, les fichiers et le récapitulatif par e-mail sont inclus dans la formule Multi-sites.</p>
          <ButtonLink href="/upgrade?reason=studio" size="sm">Voir les formules</ButtonLink>
        </div>
        <Galerie identite={IDENTITE_DEMO} />
      </div>
    )
  }

  const creations = props.creations ?? []
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {entete}
      <Taches taches={props.taches ?? []} pageSuivie={props.pageSuivie ?? null} />
      <Tabs fill={false} items={[{ id: "creations", label: "Créations" }, { id: "creer", label: "Créer" }, { id: "modeles", label: "Modèles" }, { id: "identite", label: "Réglages" }]} value={onglet} onChange={setOnglet} />
      {onglet === "creations" && <Creations creations={creations} rappels={props.rappels ?? []} envois={props.envois ?? []} aujourdhui={props.aujourdhui ?? ""} onCreer={() => setOnglet("creer")} />}
      {onglet === "creer" && <Creer pages={props.pages ?? []} pageSuivie={props.pageSuivie ?? null} />}
      {onglet === "modeles" && <Galerie identite={creations[0]?.identite ?? IDENTITE_DEMO} preferences={props.preferences} />}
      {onglet === "identite" && props.preferences && <Identite_ preferences={props.preferences} destinataireBrut={props.destinataireBrut ?? ""} emailDuCompte={props.emailDuCompte ?? ""} identite={creations[0]?.identite ?? null} />}
    </div>
  )
}

const STATUT_ENVOI: Record<string, string> = { prepare: "préparé, pas envoyé", envoye: "envoyé", echec: "en échec", remplace: "remplacé par une publication plus récente", envoi_en_cours: "envoi en cours" }

/** La date de l'événement d'une création (soirée, fermeture, programme), pour trier ce qui presse. */
const quand = (c: CreationVue) => c.faits.date || c.faits.debut || c.faits.periode_debut || "9999"

function Creations({ creations, rappels, envois, aujourdhui, onCreer }: { creations: CreationVue[]; rappels: RappelActif[]; envois: { id: string; statut: string; destinataire: string; cree_le: string }[]; aujourdhui: string; onCreer: () => void }) {
  const router = useRouter()
  const toast = useToast()
  const [enCours, setEnCours] = useState<string | null>(null)
  // Une date (ou une heure) lue dans la page se confirme depuis la liste : elle
  // est écrite dans le titre de la ligne, sous les yeux de qui confirme.
  async function confirmer(c: CreationVue) {
    setEnCours(c.id)
    const r = await confirmerLaDate(c.id, c.version).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : "Réessayez."); return }
    const d = (c.aConfirmer ?? []).includes("date"), h = (c.aConfirmer ?? []).includes("heure")
    toast.success(d && h ? "Date et heure confirmées" : h ? "Heure confirmée" : "Date confirmée")
    router.refresh()
  }
  const confirmableIci = (c: CreationVue) => c.etat === "a_confirmer" && (!(c.aConfirmer ?? []).includes("date") || !!c.faits.date)
  const rappelDe = (id: string) => rappels.find(r => r.projetId === id)
  const passee = (c: CreationVue) => estPassee(c.usage, c.faits, aujourdhui)
  const etapes = creations
    .map(c => ({ c, e: prochaineEtape({ etat: c.etat, aConfirmer: c.aConfirmer, aFaire: c.aFaire, echecs: c.echecs, rappelAujourdhui: !!rappelDe(c.id)?.aujourdhui, passee: passee(c) }) }))
  const aFaire = etapes.filter(x => x.e).sort((a, b) => a.e!.rang - b.e!.rang || quand(a.c).localeCompare(quand(b.c)))
  // Les créations mises de côté ferment la marche, estompées. Les passées ont
  // leur tiroir, la plus récente d'abord : sans lui, chaque soirée finie
  // s'ajouterait à la grille, semaine après semaine.
  const toutes = creations.filter(c => !passee(c)).sort((a, b) => Number(a.etat === "ecarte") - Number(b.etat === "ecarte"))
  const passees = creations.filter(passee).sort((a, b) => (dernierJour(b.usage, b.faits) ?? "").localeCompare(dernierJour(a.usage, a.faits) ?? ""))
  const grille = { margin: 0, padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", gap: 12 } as const
  const carteDe = (c: CreationVue) => {
    const estPasse = passee(c)
    const etat = etiquetteDEtat(c.etat, c.aConfirmer, { passee: estPasse })
    const rappel = estPasse ? undefined : rappelDe(c.id)
    return (
      <li key={c.id} style={{ opacity: c.etat === "ecarte" || estPasse ? 0.6 : 1 }}>
        <Link href={`/dashboard/studio/${c.id}`} className="qd-carte" style={{ padding: 12, display: "flex", gap: 12, alignItems: "center", color: "var(--ink)", textDecoration: "none", height: "100%" }}>
          <Vignette modeleId={c.modeleId} usage={c.usage} faits={c.faits} identite={c.identite} retouches={c.retouches} largeur={64} />
          <span style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
            <span style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3 }}>{titreCreation(c)}</span>
            <span><Badge tone={etat.ton}>{etat.texte}</Badge></span>
            <span style={{ fontSize: 12, color: MUTED }}>
              {LIBELLE_USAGE[c.usage]}{c.sourceType === "manuel" ? " · créée à la main" : ""}
              {rappel && !rappel.aujourdhui ? ` · rappel le ${jourEcrit(rappel.echeance)}` : ""}
              {!estPasse && c.etat !== "ecarte" && !c.aFaire.length ? " · tout est publié" : ""}
            </span>
          </span>
        </Link>
      </li>
    )
  }

  if (!creations.length) {
    return (
      <div className="qd-carte" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 16 }}>Aucune création pour l&apos;instant</h2>
        <p style={{ margin: 0, fontSize: 14, color: MUTED }}>Annoncez une fermeture, vos horaires ou une soirée sur votre page, puis publiez : les visuels arrivent ici. Vous pouvez aussi en créer une à la main.</p>
        <div><Button size="sm" variant="secondary" onClick={onCreer}>Créer une annonce</Button></div>
      </div>
    )
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {aFaire.length > 0 ? (
        <div role="region" aria-labelledby="a-faire" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 id="a-faire" style={{ margin: 0, fontSize: 16 }}>À faire <span style={{ color: MUTED, fontWeight: 400 }}>· {aFaire.length}</span></h2>
          <ol className="qd-carte" style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {aFaire.map(({ c, e }, i) => (
              <li key={c.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 14px", borderTop: i ? "1px solid var(--line)" : undefined, flexWrap: "wrap" }}>
                <span aria-hidden style={{ width: 8, height: 8, borderRadius: 99, flexShrink: 0, background: e!.ton === "danger" ? "var(--danger)" : e!.ton === "warning" ? "var(--warning)" : e!.ton === "success" ? "var(--success)" : "var(--muted)" }} />
                <span style={{ flex: "1 1 220px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{titreCreation(c)}</span>
                  <span style={{ fontSize: 13, color: MUTED }}>{e!.detail}{(c.aConfirmer ?? []).includes("heure") && c.faits.heure ? ` Heure lue : ${c.faits.heure}.` : ""}</span>
                </span>
                <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {confirmableIci(c) ? (
                    <>
                      <Button size="sm" variant={i === 0 ? "primary" : "secondary"} loading={enCours === c.id} disabled={!!enCours && enCours !== c.id} onClick={() => confirmer(c)}>{e!.action}</Button>
                      <ButtonLink href={`/dashboard/studio/${c.id}`} size="sm" variant="ghost">Corriger</ButtonLink>
                    </>
                  ) : (
                    <ButtonLink href={`/dashboard/studio/${c.id}`} size="sm" variant={i === 0 ? "primary" : "secondary"}>{e!.action}</ButtonLink>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <p role="status" className="qd-carte" style={{ margin: 0, padding: 14, fontSize: 14 }}>Tout est à jour : rien à confirmer, rien à publier.</p>
      )}

      {toutes.length > 0 && (
        <div role="region" aria-labelledby="toutes" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 id="toutes" style={{ margin: 0, fontSize: 16 }}>Toutes vos créations</h2>
          <ul style={grille}>{toutes.map(carteDe)}</ul>
        </div>
      )}

      {passees.length > 0 && (
        <details>
          <summary style={{ cursor: "pointer", fontSize: 14, padding: "12px 0" }}>Passées <span style={{ color: MUTED }}>· {passees.length}</span></summary>
          <ul style={{ ...grille, marginTop: 8 }}>{passees.map(carteDe)}</ul>
        </details>
      )}

      {envois.length > 0 && (
        <details style={{ fontSize: 13, color: MUTED }}>
          <summary style={{ cursor: "pointer", color: "var(--ink)", fontSize: 14, padding: "12px 0" }}>Récapitulatifs par e-mail</summary>
          {envois.map(e => (
            <p key={e.id} style={{ margin: "6px 0 0" }}>{new Date(e.cree_le).toLocaleDateString("fr-FR", { timeZone: FUSEAU_DEFAUT })} · {e.destinataire} · {STATUT_ENVOI[e.statut] ?? e.statut}</p>
          ))}
        </details>
      )}
    </div>
  )
}

function Taches({ taches, pageSuivie }: { taches: TacheVue[]; pageSuivie: string | null }) {
  const router = useRouter()
  const toast = useToast()
  const [enCours, setEnCours] = useState<string | null>(null)
  const pertinentes = taches.filter(t => t.changements.some(c => USAGES_ACTIFS.includes(c.usage)))
  const suivieEnAttente = pageSuivie && !pertinentes.some(t => t.pageId === pageSuivie)
  if (!pertinentes.length && !suivieEnAttente) return null
  async function confirmer(id: string) {
    setEnCours(id)
    const r = await confirmerProposition(id).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : "Réessayez."); return }
    router.refresh()
  }
  const decrire = (c: Changement) => {
    if (c.usage === "fermeture") {
      const f = c.apres ?? c.avant
      const p = f ? periodeEcrite(f.debut, f.fin) : ""
      return c.genre === "ajout" ? `Fermeture ajoutée : ${p}` : c.genre === "modification" ? `Fermeture corrigée : ${p}` : `Fermeture retirée : ${p}`
    }
    if (c.usage === "soiree") {
      const s = c.apres ?? c.avant
      const nom = s?.titre || "Soirée"
      return ({ ajout: `Soirée ajoutée : ${nom}`, modification: `Soirée modifiée : ${nom}`, annulation: `Soirée annulée : ${nom}`, report: `Soirée reportée : ${nom}`, suppression: `Soirée retirée de la page : ${nom}` } as Record<string, string>)[c.genre] ?? nom
    }
    if (c.usage === "horaires") return c.genre === "suppression" ? "Horaires retirés de la page" : c.genre === "ajout" ? "Horaires ajoutés" : "Horaires modifiés"
    return c.genre === "suppression" ? "Programme vidé de ses soirées" : c.genre === "ajout" ? "Nouveau programme" : "Programme actualisé"
  }
  return (
    <div role="region" aria-label="Préparations" className="qd-carte" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
      {suivieEnAttente && (
        <p role="status" style={{ margin: 0, fontSize: 14, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          Publication prise en compte. Si elle change une fermeture, vos horaires ou une soirée, la préparation apparaît ici dans quelques secondes.
          <Button size="sm" variant="ghost" onClick={() => router.refresh()}>Actualiser</Button>
        </p>
      )}
      {pertinentes.map(t => (
        <div key={t.id} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
          <span style={{ fontSize: 14 }}>{t.changements.filter(c => USAGES_ACTIFS.includes(c.usage)).map(decrire).join(" · ")}</span>
          {t.statut === "a_confirmer" ? (
            <Button size="sm" loading={enCours === t.id} onClick={() => confirmer(t.id)}>Préparer les visuels</Button>
          ) : t.statut === "en_file" || t.statut === "en_cours" ? (
            <span style={{ display: "flex", gap: 8, alignItems: "center" }}><Badge tone="neutral">Préparation en cours…</Badge><Button size="sm" variant="ghost" onClick={() => router.refresh()}>Actualiser</Button></span>
          ) : (
            <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Badge tone="warning">{t.statut === "partiel" ? "Résultat partiel" : "Échec"}</Badge>
              <Button size="sm" variant="secondary" loading={enCours === t.id} onClick={() => confirmer(t.id)}>Relancer</Button>
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

function Creer({ pages, pageSuivie }: { pages: { id: string; titre: string }[]; pageSuivie: string | null }) {
  const router = useRouter()
  const toast = useToast()
  const [page, setPage] = useState(pageSuivie && pages.some(p => p.id === pageSuivie) ? pageSuivie : pages[0]?.id ?? "")
  const [quoi, setQuoi] = useState<"fermeture" | "soirees" | "horaires">("fermeture")
  const [enCours, setEnCours] = useState<string | null>(null)
  // Un refus PAR carte : le refus de « Depuis ma page » s'affichait sous le
  // formulaire « À la main », hors de vue — on cliquait « Préparer » et « rien
  // ne changeait » (retour du 9 déc.).
  const [refus, setRefus] = useState("")
  const [refusPage, setRefusPage] = useState("")
  const [usage, setUsage] = useState<Usage>("fermeture")
  const [modeleId, setModeleId] = useState(modelesDeLUsage("fermeture")[0].id)
  const [pageMain, setPageMain] = useState(page)
  const [avecQr, setAvecQr] = useState(false)
  const depart = (u: Usage): Record<string, string> => ({ surtitre: A_LA_MAIN.find(x => x.usage === u)?.surtitre ?? "" })
  const [faits, setFaits] = useState<Record<string, string>>(depart("fermeture"))
  const changerUsage = (u: Usage) => { setUsage(u); setModeleId(modelesDeLUsage(u)[0].id); setFaits(depart(u)) }
  const m = modele(modeleId, usage)
  async function depuisLaPage() {
    setEnCours("page"); setRefusPage("")
    const r = await preparerDepuisLaPage(page, quoi).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { setRefusPage(r && !r.ok ? r.phrase : "Réessayez."); return }
    if (r.projets.length === 1) router.push(`/dashboard/studio/${r.projets[0]}`)
    else { toast.success(r.projets.length ? `${r.projets.length} créations préparées` : "Préparation lancée"); router.refresh() }
  }
  async function aLaMain(e: React.FormEvent) {
    e.preventDefault()
    setEnCours("main"); setRefus("")
    const envoi = usage === "fermeture" ? { ...faits, fin: faits.fin || faits.debut } : faits
    const r = await creerManuellement(usage, modeleId, envoi, { pageId: pageMain || null, qr: avecQr && !!pageMain }).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { setRefus(r && !r.ok ? r.phrase : "Réessayez."); return }
    router.push(`/dashboard/studio/${r.id}`)
  }
  const champ = (id: string) => ({ value: faits[id] ?? "", onChange: (e: { target: { value: string } }) => setFaits({ ...faits, [id]: e.target.value }) })
  const repris = (id: string) => !!pageMain && (id === "nom" || id === "adresse" || id === "instagram")
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 16, alignItems: "start" }}>
      <div role="region" className="qd-carte" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }} aria-labelledby="depuis-page">
        <h2 id="depuis-page" style={{ margin: 0, fontSize: 16 }}>Depuis ma page</h2>
        <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Le Studio reprend ce que votre page publiée annonce, avec ses vraies dates. Une date ou une heure lue dans un texte vous sera demandée en confirmation.</p>
        {pages.length ? (
          <>
            <Select label="Page" value={page} onChange={e => setPage(e.target.value)}>{pages.map(p => <option key={p.id} value={p.id}>{p.titre}</option>)}</Select>
            <Select label="Préparer" value={quoi} onChange={e => setQuoi(e.target.value as "fermeture" | "soirees" | "horaires")}>
              <option value="fermeture">La fermeture annoncée</option>
              <option value="horaires">Les horaires (visuel et affiche de porte)</option>
              <option value="soirees">Les soirées à venir (et leur programme)</option>
            </Select>
            {refusPage && <p role="alert" style={{ margin: 0, color: "var(--danger)", fontSize: 13 }}>{refusPage}</p>}
            <div><Button size="sm" onClick={depuisLaPage} loading={enCours === "page"} disabled={!page}>Préparer</Button></div>
          </>
        ) : <p style={{ margin: 0, fontSize: 13 }}>Aucune page publiée pour l&apos;instant.</p>}
      </div>
      <form className="qd-carte" onSubmit={aLaMain} style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }} aria-labelledby="a-la-main">
        <h2 id="a-la-main" style={{ margin: 0, fontSize: 16 }}>À la main</h2>
        <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Une annonce sans toucher à votre page. Elle ne sera pas actualisée par vos publications.</p>
        <Select label="Annonce" value={usage} onChange={e => changerUsage(e.target.value as Usage)}>
          {A_LA_MAIN.map(x => <option key={x.usage} value={x.usage}>{LIBELLE_USAGE[x.usage]}</option>)}
        </Select>
        <Select label="Modèle" value={modeleId} onChange={e => setModeleId(e.target.value)}>{modelesDeLUsage(usage).map(x => <option key={x.id} value={x.id}>{x.nom}</option>)}</Select>
        {pages.length > 0 && (
          <Select label="Aux couleurs de" value={pageMain} onChange={e => setPageMain(e.target.value)} hint="Couleurs, police, nom et adresse viennent de cette page.">
            {pages.map(p => <option key={p.id} value={p.id}>{p.titre}</option>)}
            <option value="">Aucune page</option>
          </Select>
        )}
        {/* Nom, adresse et Instagram viennent de la page choisie : on ne les redemande pas. */}
        {m?.champs.filter(c => c.id !== "mention" && c.id !== "surtitre" && !repris(c.id)).map(c => {
          const commun = { label: c.facultatif || repris(c.id) ? `${c.libelle} (facultatif)` : c.libelle, maxLength: c.max, hint: repris(c.id) ? "Laissé vide : repris de la page." : c.aide, required: !c.facultatif && !repris(c.id) && !(usage === "fermeture" && c.id === "fin"), ...champ(c.id) }
          if (c.type === "long") return <Textarea key={c.id} {...commun} rows={2} />
          if (c.type === "date") return <Input key={c.id} {...commun} type="date" min={c.id === "fin" ? faits.debut : undefined} required={commun.required} />
          return <Input key={c.id} {...commun} />
        })}
        {pageMain && m?.formats.includes("a4") && <Switch label="QR de la page sur l'affiche A4" checked={avecQr} onChange={setAvecQr} />}
        {refus && <p role="alert" style={{ margin: 0, color: "var(--danger)", fontSize: 13 }}>{refus}</p>}
        <div><Button type="submit" size="sm" loading={enCours === "main"}>Créer</Button></div>
      </form>
    </div>
  )
}

function Galerie({ identite, preferences }: { identite: Identite; preferences?: Preferences }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Chaque modèle reprend les couleurs et la police de votre page. Deux modèles par famille : un graphique, un orienté photo ou message.</p>
      {USAGES_STUDIO.map(u => (
      <div role="region" key={u} aria-labelledby={`famille-${u}`} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <h3 id={`famille-${u}`} style={{ margin: 0, fontSize: 15 }}>{LIBELLE_USAGE[u]}{USAGES_A_LA_MAIN.includes(u) ? <span style={{ fontWeight: 400, color: MUTED, fontSize: 13 }}> · à la demande</span> : null}</h3>
      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
        {MODELES.filter(m => m.usage === u).map(m => (
          <li key={m.id} className="qd-carte" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <Vignette modeleId={m.id} usage={m.usage} faits={{ ...FAITS_DEMO[m.usage], nom: identite.nom || FAITS_DEMO[m.usage].nom, instagram: identite.instagram }} identite={identite} format="story" largeur={120} />
              <Vignette modeleId={m.id} usage={m.usage} faits={{ ...FAITS_DEMO[m.usage], nom: identite.nom || FAITS_DEMO[m.usage].nom, instagram: identite.instagram }} identite={identite} format="post" largeur={120} />
            </div>
            <div>
              <h4 style={{ margin: 0, fontSize: 15 }}>{m.nom} {preferences?.modeles[m.usage] === m.id && <Badge tone="accent">Par défaut</Badge>}</h4>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: MUTED }}>{({ graphique: "Graphique", message: "Message", photo: "Photo" } as const)[m.famille]} · {m.formats.map(f => FORMATS[f].libelle).join(", ")}</p>
              <p style={{ margin: "4px 0 0", fontSize: 13 }}>{m.description}</p>
            </div>
          </li>
        ))}
      </ul>
      </div>
      ))}
    </div>
  )
}

/** Ce que fait chaque mode, dit là où on le choisit. */
const AIDE_MODE: Record<Mode, string> = {
  auto: "Prépare dès la publication (activé établissement par établissement pendant le pilote ; sinon, le Studio vous propose).",
  proposer: "Vous propose de préparer : rien ne se fait sans votre accord.",
  demande: "Ne fait rien seul : vous préparez depuis l'onglet Créer.",
}

function Identite_({ preferences, destinataireBrut, emailDuCompte, identite }: { preferences: Preferences; destinataireBrut: string; emailDuCompte: string; identite: Identite | null }) {
  const toast = useToast()
  const router = useRouter()
  const [p, setP] = useState(preferences)
  const [destinataire, setDestinataire] = useState(destinataireBrut)
  const [enCours, setEnCours] = useState(false)
  const [refus, setRefus] = useState("")
  const [etatConfirmation, setEtatConfirmation] = useState("")
  const [renvoi, setRenvoi] = useState(false)
  const modifie = JSON.stringify(p) !== JSON.stringify(preferences) || destinataire !== destinataireBrut
  async function enregistrer(e: React.FormEvent) {
    e.preventDefault()
    setEnCours(true); setRefus("")
    const r = await enregistrerPreferences({ modes: p.modes, formats: p.formats, modeles: p.modeles, destinataire, envoiAuto: p.envoiAuto, instagram: p.instagram, mentionAlcool: p.mentionAlcool }).catch(() => null)
    setEnCours(false)
    if (!r || !r.ok) { setRefus(r && !r.ok ? r.phrase : "Réessayez."); return }
    if (r.confirmation) { setEtatConfirmation(PHRASE_CONFIRMATION[r.confirmation]); toast.success("Réglages enregistrés") }
    else toast.success(r.destinataireConfirme || !destinataire ? "Réglages enregistrés" : "Réglages enregistrés. Cette adresse n'est pas encore confirmée : aucun récapitulatif n'y partira.")
    router.refresh()
  }
  async function renvoyer() {
    setRenvoi(true)
    const r = await renvoyerConfirmation().catch(() => null)
    setRenvoi(false)
    setEtatConfirmation(!r ? "Réessayez." : r.ok ? PHRASE_CONFIRMATION[r.confirmation] : r.phrase)
  }
  const enregistree = destinataireBrut.trim() !== "" && destinataire.trim().toLowerCase() === destinataireBrut.trim().toLowerCase()
  const enAttente = enregistree && !preferences.destinataireConfirme
  const formatsDe = (u: Usage) => formatsDansLOrdre([...new Set(modelesDeLUsage(u).flatMap(m => m.formats))])
  const basculer = (u: Usage, f: FormatId, v: boolean) => setP({ ...p, formats: { ...p.formats, [u]: v ? [...(p.formats[u] ?? []), f] : (p.formats[u] ?? []).filter(x => x !== f) } })
  const formats = (u: Usage) => (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: "flex", gap: "8px 16px", flexWrap: "wrap" }}>
      <legend style={{ fontSize: 13, color: MUTED, marginBottom: 6 }}>Formats préparés (au moins un)</legend>
      {formatsDe(u).map(f => {
        const actif = (p.formats[u] ?? []).includes(f)
        return <Switch key={f} label={FORMATS[f].libelle} checked={actif} disabled={actif && (p.formats[u] ?? []).length === 1} onChange={v => basculer(u, f, v)} />
      })}
    </fieldset>
  )
  const carte = { padding: 16, display: "flex", flexDirection: "column" as const, gap: 12 }
  const titre = { margin: 0, fontSize: 16 }
  const aide = { margin: 0, fontSize: 13, color: MUTED }
  return (
    <form onSubmit={enregistrer} style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 760 }}>
      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-commerce">
        <h2 id="r-commerce" style={titre}>Votre commerce</h2>
        {identite ? (
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: 4 }} aria-label="Couleurs de votre page">
              {Object.entries(identite.couleurs).map(([k, v]) => <span key={k} title={k} style={{ width: 22, height: 22, borderRadius: 6, background: v, border: "1px solid var(--line)" }} />)}
            </div>
            <span style={{ fontSize: 14 }}>{identite.nom || "Nom à compléter dans le bloc profil"}{identite.adresse ? ` · ${identite.adresse}` : ""}</span>
          </div>
        ) : <p style={aide}>Votre identité apparaîtra avec votre première création : nom, adresse, couleurs et police de votre page.</p>}
        <p style={aide}>Couleurs, police, nom et adresse viennent de votre page. Pour les changer, modifiez sa conception : vos prochaines créations suivront.</p>
        <Input label="Compte Instagram" value={p.instagram} maxLength={limite("studioInstagram")} placeholder="@votrecompte" onChange={e => setP({ ...p, instagram: e.target.value })} hint="Affiché en signature des stories et des posts." />
      </div>

      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-style">
        <h2 id="r-style" style={titre}>Style des annonces</h2>
        <div role="radiogroup" aria-label="Collection" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: 10 }}>
          {COLLECTIONS.map(c => {
            const active = collectionDes(p.modeles)?.id === c.id
            return (
              <button key={c.id} type="button" role="radio" aria-checked={active} onClick={() => setP({ ...p, modeles: { ...p.modeles, ...c.modeles } })}
                style={{ textAlign: "left", padding: 12, borderRadius: 10, cursor: "pointer", background: "transparent", color: "var(--ink)", border: active ? "2px solid var(--gold, #C9A84C)" : "1px solid var(--line)", display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                  <strong style={{ fontSize: 14 }}>{c.nom}</strong>
                  {identite && collectionConseillee(identite).id === c.id && <Badge tone="neutral">Conseillée</Badge>}
                  {active && <Badge tone="accent">Choisie</Badge>}
                </span>
                <span style={{ fontSize: 13, color: MUTED }}>{c.description}</span>
              </button>
            )
          })}
        </div>
        {!collectionDes(p.modeles) && <p style={aide}>Vos modèles mélangent les deux styles (choisis un par un ci-dessous).</p>}
      </div>

      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-quand">
        <h2 id="r-quand" style={titre}>Quand vous publiez votre page</h2>
        <p style={aide}>Pour chaque annonce que votre page peut contenir : ce que fait le Studio, et les formats qu&apos;il prépare.</p>
        {USAGES_ACTIFS.map((u, i) => (
          <div key={u} style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: i ? 12 : 0, borderTop: i ? "1px solid var(--line)" : undefined }}>
            <Select label={LIBELLE_USAGE[u]} value={p.modes[u]} onChange={e => setP({ ...p, modes: { ...p.modes, [u]: e.target.value as Mode } })} hint={AIDE_MODE[p.modes[u] as Mode]}>
              {MODES.map(m => <option key={m} value={m}>{LIBELLE_MODE[m]}</option>)}
            </Select>
            {formats(u)}
          </div>
        ))}
      </div>

      <details className="qd-carte" style={{ padding: 16 }}>
        <summary style={{ cursor: "pointer", fontSize: 15, fontWeight: 600 }}>Choisir le modèle de chaque annonce</summary>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 12 }}>
          <p style={aide}>Le style choisi plus haut règle tout d&apos;un coup. Ici, vous pouvez changer une annonce seulement.</p>
          {[...USAGES_ACTIFS, ...USAGES_A_LA_MAIN].map(u => (
            <div key={u} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Select label={LIBELLE_USAGE[u]} value={p.modeles[u]} onChange={e => setP({ ...p, modeles: { ...p.modeles, [u]: e.target.value } })}>
                {modelesDeLUsage(u).map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
              </Select>
              {USAGES_A_LA_MAIN.includes(u) && formats(u)}
            </div>
          ))}
        </div>
      </details>

      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-alcool">
        <h2 id="r-alcool" style={titre}>Annonces liées à l&apos;alcool</h2>
        <Switch label="Ajouter la mention sanitaire" checked={p.mentionAlcool} onChange={v => setP({ ...p, mentionAlcool: v })} />
        <p style={aide}>Une annonce qui parle d&apos;alcool est signalée et attend votre relecture avant d&apos;être déclarée publiée. QRowg ne vérifie pas sa conformité à la loi.</p>
      </div>

      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-recap">
        <h2 id="r-recap" style={titre}>Récapitulatif par e-mail</h2>
        <Input type="email" label="Adresse" value={destinataire} onChange={e => setDestinataire(e.target.value)} hint={destinataire && destinataire.toLowerCase() !== emailDuCompte.toLowerCase() ? "Une autre adresse que la vôtre reçoit d'abord un lien à confirmer : rien n'y part avant." : "Un seul e-mail par publication, avec les fichiers et la légende."} />
        {enregistree && (
          <p role="status" style={{ margin: 0, fontSize: 13, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {enAttente ? <Badge tone="warning">En attente de confirmation</Badge> : <Badge tone="success">Adresse confirmée</Badge>}
            {enAttente && <Button type="button" size="sm" variant="ghost" loading={renvoi} onClick={renvoyer}>Renvoyer le lien</Button>}
          </p>
        )}
        {etatConfirmation && <p role="status" style={aide}>{etatConfirmation}</p>}
        <Switch label="L'envoyer automatiquement" checked={p.envoiAuto} onChange={v => setP({ ...p, envoiAuto: v })} />
      </div>

      {refus && <p role="alert" style={{ margin: 0, color: "var(--danger)", fontSize: 13 }}>{refus}</p>}
      {/* La barre d'enregistrement n'apparaît que s'il y a quelque chose à enregistrer. */}
      {modifie && (
        <div style={{ position: "sticky", bottom: 0, zIndex: 20, padding: "10px 0 calc(10px + env(safe-area-inset-bottom))", background: "var(--bg, #0B0B0B)", borderTop: "1px solid var(--line)", display: "flex", gap: 8, justifyContent: "flex-end", alignItems: "center" }}>
          <span style={{ fontSize: 13, color: MUTED, marginRight: "auto" }}>Modifications non enregistrées</span>
          <Button type="button" size="sm" variant="ghost" onClick={() => { setP(preferences); setDestinataire(destinataireBrut); setRefus("") }}>Annuler</Button>
          <Button type="submit" size="sm" loading={enCours}>Enregistrer</Button>
        </div>
      )}
    </form>
  )
}
