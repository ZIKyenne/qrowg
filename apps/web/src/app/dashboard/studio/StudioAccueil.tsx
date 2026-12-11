"use client"

// Accueil du Studio : Créations (À faire, puis toutes) · Créer · Modèles · Réglages.
// En démonstration (formule sans Studio) : la galerie et un aperçu sur un
// commerce fictif, rien n'est enregistré.

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button, ButtonLink } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Input, Textarea, Select } from "@/components/ui/Input"
import { Switch } from "@/components/ui/Switch"
import { Tabs } from "@/components/ui/Tabs"
import { useToast } from "@/components/Toast"
import { RenduScene } from "@/lib/studio/RenduScene"
import { FORMATS, type FormatId, type Retouches } from "@/lib/studio/scene"
import { modele, modelesDeLUsage, periodeEcrite, sceneDuProjet, jourEcrit, collectionDes, jourCourt } from "@/lib/studio/modeles"
import { photoAAttester, type RappelActif } from "@/lib/studio/projets"
import { aVenir, dernierBrouillon, resumeDeLaSemaine, dernierJour, echeanceCourte, estPassee, etiquetteDEtat, formatsDansLOrdre, lienDEtape, prochaineEtape } from "@/lib/studio/parcours"
import { titreDuProjet } from "@/lib/studio/titres"
import { LIBELLE_MODE, LIBELLE_USAGE, MODES, USAGES_ACTIFS, USAGES_A_LA_MAIN, type Mode, type Preferences } from "@/lib/studio/preferences"
import type { Identite } from "@/lib/studio/identite"
import type { Changement, Usage } from "@/lib/studio/changements"
import { POLICES_APERCU } from "./polices"
import { IDENTITE_DEMO } from "./demo"
import { GalerieDesStyles, ChoixDuStyle, Apercu, Triptyque, faitsDExemple } from "./GalerieDesStyles"
import { useIsMobile } from "@/lib/useIsMobile"
import { FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"
import { limite } from "@/lib/limitesDeSaisie"
import { confirmerProposition, creerManuellement, enregistrerPreferences, preparerDepuisLaPage, renvoyerConfirmation, soireesDeMaPage, type ConfirmationDemandee } from "./actions"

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
  /** Supports publiés dont le visuel est devenu ancien, et la différence de date si elle existe. */
  aRelire?: string[]
  changementDeDate?: string | null
}
export type TacheVue = { id: string; pageId: string; statut: string; changements: Changement[]; majLe: string; erreur: string | null }

const MUTED = "var(--muted)"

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
  /** P1.7 : sans `STUDIO_ENVOI=1`, aucun e-mail ne part — ses réglages se cachent. */
  envoiDisponible?: boolean
  pages?: { id: string; titre: string }[]
  envois?: { id: string; statut: string; destinataire: string; cree_le: string }[]
  pageSuivie?: string | null
  rappels?: RappelActif[]
  /** P2.2 : stories d'annonce prévues (même forme que les rappels). */
  annonces?: RappelActif[]
  /** Le jour du commerce (AAAA-MM-JJ), décidé au rendu serveur : jamais `new Date()` côté client. */
  aujourdhui?: string
  /** La page suivie (sinon la dernière publiée), lue côté serveur : son identité sert aux aperçus et au conseil de styles. */
  pageDeReference?: { identite: Identite; titre: string } | null
  /** Chaque page publiée et ses couleurs (6 au plus) : les aperçus suivent la page choisie. */
  identitesDesPages?: { id: string; titre: string; identite: Identite }[]
}) {
  const [onglet, setOnglet] = useState(props.demo ? "creer" : "creations")
  const pagesId = props.identitesDesPages ?? []
  const [pageVue, setPageVue] = useState(pagesId[0]?.id ?? "")
  // Retour depuis l'éditeur : l'onglet et la page choisie sont retrouvés (le temps de l'onglet du navigateur),
  // seulement s'ils sont encore valables ; sinon, le départ sûr (Créations, première page).
  useEffect(() => {
    if (props.demo) return
    try {
      const o = sessionStorage.getItem("studio:onglet"), pg = sessionStorage.getItem("studio:page")
      if (o && ["creations", "creer", "modeles", "identite"].includes(o)) setOnglet(o)
      if (pg && pagesId.some(x => x.id === pg)) setPageVue(pg)
    } catch { /* stockage indisponible : départ par défaut */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Écrit au geste (pas dans un effet : en développement, React rejoue les effets et l'écrasait).
  const retenir = (cle: string, v: string) => { if (!props.demo) try { sessionStorage.setItem(cle, v) } catch { /* rien */ } }
  const changerOnglet = (v: string) => { setOnglet(v); retenir("studio:onglet", v) }
  // En-tête court : le fil d'Ariane dit déjà « Studio » ; l'explication vit dans
  // l'écran vide et la démonstration, pas au-dessus de chaque onglet.
  const entete = (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <h1 style={{ margin: 0, fontSize: 22, lineHeight: 1.2 }}>Studio</h1>
        <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Vos annonces prêtes à publier, à vos couleurs.</p>
      </div>
      {/* UX §3 : la page source se lit dès l'entrée (sélecteur s'il y en a plusieurs). */}
      {pagesId.length <= 1 && (pagesId[0]?.titre ?? props.pageDeReference?.titre) && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Page : <strong style={{ color: "var(--ink)" }}>{pagesId[0]?.titre ?? props.pageDeReference?.titre}</strong></p>}
      {pagesId.length > 1 && (
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: MUTED }}>
          Page
          <select aria-label="Page" value={pageVue} onChange={e => { setPageVue(e.target.value); retenir("studio:page", e.target.value) }} style={{ minHeight: 36, padding: "0 10px", borderRadius: 8, background: "var(--surface-2, #121110)", color: "var(--ink)", border: "1px solid var(--line)", fontSize: 13 }}>
            {pagesId.map(p => <option key={p.id} value={p.id}>{p.titre}</option>)}
          </select>
        </label>
      )}
    </div>
  )
  if (props.demo) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {entete}
        <div className="qd-carte" style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <p style={{ margin: 0, flex: 1, minWidth: 220, fontSize: 14 }}>Démonstration sur un commerce fictif. Les créations enregistrées, la préparation après publication, les fichiers et le récapitulatif par e-mail sont inclus dans la formule Multi-sites.</p>
          <ButtonLink href="/upgrade?reason=studio" size="sm">Voir les formules</ButtonLink>
        </div>
        {/* On essaie avant d'acheter : le vrai « Créer », sur un commerce fictif, rien n'est enregistré. */}
        <Tabs fill={false} items={[{ id: "creer", label: "Essayer" }, { id: "modeles", label: "Les styles" }]} value={onglet} onChange={setOnglet} />
        {onglet === "creer" ? <Creer demo pages={[]} pageSuivie={null} identite={IDENTITE_DEMO} /> : <GalerieDesStyles identite={IDENTITE_DEMO} peutChoisir={false} />}
      </div>
    )
  }

  const creations = props.creations ?? []
  const choisie = pagesId.find(p => p.id === pageVue)
  const ref = choisie ? { identite: choisie.identite, titre: choisie.titre } : props.pageDeReference ?? null
  const identite = ref?.identite ?? creations[0]?.identite ?? null
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {entete}
      <Tabs fill={false} items={[{ id: "creations", label: "Créations" }, { id: "creer", label: "Créer" }, { id: "modeles", label: "Modèles" }, { id: "identite", label: "Réglages" }]} value={onglet} onChange={changerOnglet} />
      {onglet === "creations" && <Creations suivi={<Taches taches={props.taches ?? []} pageSuivie={props.pageSuivie ?? null} />} creations={creations} rappels={props.rappels ?? []} annonces={props.annonces ?? []} envois={props.envois ?? []} aujourdhui={props.aujourdhui ?? ""} onCreer={() => changerOnglet("creer")} onStyles={() => changerOnglet("modeles")} identite={identite ?? IDENTITE_DEMO} modeleSoiree={props.preferences?.modeles?.soiree} envoiDisponible={!!props.envoiDisponible} />}
      {onglet === "creer" && <Creer pages={props.pages ?? []} pageSuivie={choisie?.id ?? props.pageSuivie ?? null} identite={identite ?? IDENTITE_DEMO} identitesDesPages={pagesId} modelesParDefaut={props.preferences?.modeles} creations={creations} />}
      {onglet === "modeles" && <GalerieDesStyles identite={identite ?? IDENTITE_DEMO} conseiller={!!identite} indices={ref ? [ref.titre] : []} modelesActuels={props.preferences?.modeles} peutChoisir={!!props.preferences} />}
      {onglet === "identite" && props.preferences && <Identite_ preferences={props.preferences} destinataireBrut={props.destinataireBrut ?? ""} emailDuCompte={props.emailDuCompte ?? ""} envoiDisponible={!!props.envoiDisponible} identite={identite} identitesDesPages={pagesId} onVoirStyles={() => changerOnglet("modeles")} />}
    </div>
  )
}

const STATUT_ENVOI: Record<string, string> = { prepare: "préparé, pas envoyé", envoye: "envoyé", echec: "en échec", remplace: "remplacé par une publication plus récente", envoi_en_cours: "envoi en cours" }

/** La date de l'événement d'une création (soirée, fermeture, programme), pour trier ce qui presse. */
const quand = (c: CreationVue) => c.faits.date || c.faits.debut || c.faits.periode_debut || "9999"

function Creations({ suivi, creations, rappels, annonces = [], envois, aujourdhui, onCreer, onStyles, identite, modeleSoiree, envoiDisponible = false }: { suivi?: React.ReactNode; envoiDisponible?: boolean; annonces?: RappelActif[]; creations: CreationVue[]; rappels: RappelActif[]; envois: { id: string; statut: string; destinataire: string; cree_le: string }[]; aujourdhui: string; onCreer: () => void; onStyles: () => void; identite: Identite; modeleSoiree?: string }) {
  const router = useRouter()
  const toast = useToast()
  const [enCours, setEnCours] = useState<string | null>(null)
  // UX §3 : la date se vérifie DANS l'éditeur, devant le visuel et l'extrait de la page
  // (« Vérifier la date » y met le focus sur la confirmation) — plus de confirmation à l'aveugle d'ici.
  // Le titre d'une ligne : le nom, puis la date courte qui distingue deux annonces.
  const titreCourt = (c: CreationVue) => c.usage === "soiree" && c.faits.date ? `${c.faits.titre || "Soirée"} · ${jourCourt(c.faits.date)}` : titreCreation(c)
  const rappelDe = (id: string) => rappels.find(r => r.projetId === id)
  const annonceDe = (id: string) => annonces.find(r => r.projetId === id)
  const passee = (c: CreationVue) => estPassee(c.usage, c.faits, aujourdhui)
  const etapes = creations
    .map(c => ({ c, e: prochaineEtape({ etat: c.etat, aConfirmer: c.aConfirmer, aFaire: c.aFaire, aRelire: c.aRelire, changementDeDate: c.changementDeDate, echecs: c.echecs, rappelAujourdhui: !!rappelDe(c.id)?.aujourdhui, annonceAujourdhui: !!annonceDe(c.id)?.aujourdhui, passee: passee(c), photoAAttester: photoAAttester(c.faits) }) }))
  const aFaire = etapes.filter(x => x.e).sort((a, b) => a.e!.rang - b.e!.rang || quand(a.c).localeCompare(quand(b.c)))
  // Les créations mises de côté ferment la marche, estompées. Les passées ont
  // leur tiroir, la plus récente d'abord : sans lui, chaque soirée finie
  // s'ajouterait à la grille, semaine après semaine.
  // Ce qui est « À faire » n'est pas répété dessous : chaque création apparaissait deux fois.
  const enTete = new Set(aFaire.map(x => x.c.id))
  const toutes = creations.filter(c => !passee(c) && !enTete.has(c.id)).sort((a, b) => Number(a.etat === "ecarte") - Number(b.etat === "ecarte"))
  const passees = creations.filter(passee).sort((a, b) => (dernierJour(b.usage, b.faits) ?? "").localeCompare(dernierJour(a.usage, a.faits) ?? ""))
  const grille = { margin: 0, padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 250px), 1fr))", gap: 8 } as const
  const carteDe = (c: CreationVue) => {
    const estPasse = passee(c)
    const etat = etiquetteDEtat(c.etat, c.aConfirmer, { passee: estPasse })
    const rappel = estPasse ? undefined : rappelDe(c.id)
    return (
      <li key={c.id} style={{ opacity: c.etat === "ecarte" || estPasse ? 0.6 : 1 }}>
        <Link href={`/dashboard/studio/${c.id}`} className="qd-carte" style={{ padding: 8, display: "flex", gap: 10, alignItems: "center", color: "var(--ink)", textDecoration: "none", height: "100%" }}>
          <Vignette modeleId={c.modeleId} usage={c.usage} faits={c.faits} identite={c.identite} retouches={c.retouches} largeur={52} />
          <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            <span style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3 }}>{titreCreation(c)}</span>
            <span><Badge tone={etat.ton}>{etat.texte}</Badge></span>
            <span style={{ fontSize: 12, color: MUTED }}>
              {LIBELLE_USAGE[c.usage]}{c.sourceType === "manuel" ? " · créée à la main" : ""}
              {(() => { const a = estPasse ? undefined : annonceDe(c.id); return a && !a.aujourdhui && c.aFaire.includes("story") ? ` · story le ${jourEcrit(a.echeance)}` : "" })()}
              {rappel && !rappel.aujourdhui ? ` · rappel le ${jourEcrit(rappel.echeance)}` : ""}
              {!estPasse && c.etat !== "ecarte" && !c.aFaire.length ? " · tout est publié" : ""}
            </span>
          </span>
        </Link>
      </li>
    )
  }

  if (!creations.length) {
    // Premier écran d'un abonné : ce que fait le Studio, en trois temps, et à
    // quoi ressemblera SON annonce (son style, ses couleurs) — pas une phrase seule.
    const exemple = modeleSoiree && modele(modeleSoiree, "soiree") ? modeleSoiree : modelesDeLUsage("soiree")[0].id
    const etapes = [
      ["Annoncez sur votre page", "Une soirée, une fermeture, vos horaires : ajoutez-les à votre page, puis publiez."],
      ["Le Studio prépare vos visuels", "Story, post et affiche A4, à votre style, avec les vraies dates de votre page."],
      ["Vous publiez", "Téléchargez, publiez sur Instagram ou imprimez, puis cochez : le Studio suit ce qui reste à faire."],
    ]
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {suivi}
      <div className="qd-carte" style={{ padding: 16, display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Vos premières annonces arrivent ici</h2>
          <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
            {etapes.map(([t, d], i) => (
              <li key={t} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span aria-hidden style={{ width: 26, height: 26, borderRadius: 99, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, background: "var(--gold, #C9A84C)", color: "#111" }}>{i + 1}</span>
                <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <strong style={{ fontSize: 14 }}>{t}</strong>
                  <span style={{ fontSize: 13, color: MUTED, lineHeight: 1.45 }}>{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button size="sm" onClick={onCreer}>Créer une annonce maintenant</Button>
            <Button size="sm" variant="ghost" onClick={onStyles}>Voir les styles</Button>
          </div>
        </div>
        <figure style={{ margin: "0 auto", display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
          <div aria-hidden style={{ display: "flex", gap: 8, alignItems: "flex-end", padding: 14, background: "rgba(255,255,255,0.035)", borderRadius: 12 }}>
            <Apercu modeleId={exemple} usage="soiree" format="story" identite={identite} largeur={78} />
            <Apercu modeleId={exemple} usage="soiree" format="post" identite={identite} largeur={112} />
            <Apercu modeleId={exemple} usage="soiree" format="a4" identite={identite} largeur={96} />
          </div>
          <figcaption style={{ fontSize: 12, color: MUTED }}>Exemple d&apos;une soirée, à votre style</figcaption>
        </figure>
      </div>
      </div>
    )
  }

  // Vue d'ensemble : les prochains jours, dans l'ordre, et où en est chacun.
  const frise = aVenir(creations, aujourdhui)
  const semaine = resumeDeLaSemaine(creations, aujourdhui)
  const pointDe = (c: CreationVue) => c.etat !== "pret" ? "var(--warning)" : c.aFaire.length ? "var(--muted)" : "var(--success)"
  const etatCourt = (c: CreationVue) => c.etat !== "pret" ? etiquetteDEtat(c.etat, c.aConfirmer).texte : c.aFaire.length ? "À publier" : "Tout publié"
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {semaine && (
        <p role="status" style={{ margin: 0, fontSize: 14, fontWeight: 600, display: "flex", gap: 10, alignItems: "baseline", flexWrap: "wrap" }}>
          {semaine}
          {aFaire[0] && <Link href={lienDEtape(aFaire[0].c.id, aFaire[0].e)} style={{ fontSize: 13, fontWeight: 400, color: "var(--gold, #C9A84C)" }}>Ouvrir la prochaine action</Link>}
        </p>
      )}
      {aFaire.length > 0 ? (
        <div role="region" aria-labelledby="a-faire" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h2 id="a-faire" style={{ margin: 0, fontSize: 15 }}>À faire <span style={{ color: MUTED, fontWeight: 400 }}>· {aFaire.length}</span></h2>
          <ol className="qd-carte" style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {aFaire.map(({ c, e }, i) => (
              <li key={c.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "8px 12px", borderTop: i ? "1px solid var(--line)" : undefined, flexWrap: "wrap" }}>
                <Link href={lienDEtape(c.id, e)} tabIndex={-1} aria-hidden style={{ flexShrink: 0, lineHeight: 0 }}>
                  <Vignette modeleId={c.modeleId} usage={c.usage} faits={c.faits} identite={c.identite} retouches={c.retouches} largeur={40} />
                </Link>
                <span style={{ flex: "1 1 220px", minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                  <Link href={lienDEtape(c.id, e)} title={titreCreation(c)} style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", textDecoration: "none" }}>{titreCourt(c)}</Link>
                  <span style={{ fontSize: 13, color: MUTED, display: "flex", gap: 6, alignItems: "baseline" }}>
                    <span aria-hidden style={{ width: 7, height: 7, borderRadius: 99, flexShrink: 0, alignSelf: "center", background: e!.ton === "danger" ? "var(--danger)" : e!.ton === "warning" ? "var(--warning)" : e!.ton === "success" ? "var(--success)" : "var(--muted)" }} />
                    <span>{e!.detail}</span>
                  </span>
                </span>
                <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {/* Un seul bouton : le geste qui règle la raison ; la première ligne seule est dorée. */}
                  <ButtonLink href={lienDEtape(c.id, e)} size="sm" variant={i === 0 ? "primary" : "secondary"}>{e!.action}</ButtonLink>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <p role="status" className="qd-carte" style={{ margin: 0, padding: "10px 12px", fontSize: 14 }}>Tout est à jour : rien à confirmer, rien à publier.</p>
      )}
      {/* Le suivi d'arrière-plan (préparations après publication) vient APRÈS ce qui se règle d'un geste. */}
      {suivi}
      {frise.length > 1 && (
        <nav aria-labelledby="a-venir" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {/* P1.7 : la frise dit d'abord la prochaine soirée, en clair. */}
          <h2 id="a-venir" style={{ margin: 0, fontSize: 15 }}>À venir{(() => {
            const s = frise.find(x => x.c.usage === "soiree")
            return s ? <span style={{ color: MUTED, fontWeight: 400 }}> · Prochaine soirée · {jourEcrit(s.jour).split(" ")[0]} {jourCourt(s.jour).split(" ").slice(1).join(" ")}</span> : null
          })()}</h2>
          <ol style={{ margin: 0, padding: "0 0 4px", listStyle: "none", display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "thin" }}>
            {frise.map(({ c, jour, dans }) => (
              <li key={c.id} style={{ flex: "0 0 auto" }}>
                <Link href={`/dashboard/studio/${c.id}`} className="qd-carte" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", textAlign: "left", gap: 2, padding: "7px 10px", width: 172, color: "var(--ink)", textDecoration: "none" }}>
                  <span style={{ fontSize: 12, display: "flex", gap: 6, alignItems: "baseline" }}>
                    <strong style={{ color: dans <= 1 ? "var(--gold, #C9A84C)" : "var(--ink)" }}>{echeanceCourte(dans)}</strong>
                    <span style={{ color: MUTED }}>{jourCourt(jour)}</span>
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.usage === "fermeture" ? "Fermeture" : (c.faits.titre || LIBELLE_USAGE[c.usage])}</span>
                  <span style={{ fontSize: 12, color: MUTED, display: "flex", gap: 5, alignItems: "center" }}>
                    <span aria-hidden style={{ width: 7, height: 7, borderRadius: 99, background: pointDe(c) }} />{etatCourt(c)}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {toutes.length > 0 && (
        <div role="region" aria-labelledby="toutes" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h2 id="toutes" style={{ margin: 0, fontSize: 15 }}>{aFaire.length ? "Prêtes ou publiées" : "Vos créations"}</h2>
          <ul style={grille}>{toutes.map(carteDe)}</ul>
        </div>
      )}

      {passees.length > 0 && (
        <details>
          <summary style={{ cursor: "pointer", fontSize: 14, padding: "4px 0" }}>Passées <span style={{ color: MUTED }}>· {passees.length}</span></summary>
          <ul style={{ ...grille, marginTop: 8 }}>{passees.map(carteDe)}</ul>
        </details>
      )}

      {envois.length > 0 && envoiDisponible && (
        <details style={{ fontSize: 13, color: MUTED }}>
          <summary style={{ cursor: "pointer", color: "var(--ink)", fontSize: 14, padding: "4px 0" }}>Récapitulatifs par e-mail</summary>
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
  // Tant qu'une préparation tourne (ou qu'une publication vient d'arriver), la page se
  // relit seule toutes les 5 s, deux minutes au plus : plus de bouton « Actualiser ».
  const attendre = !!suivieEnAttente || pertinentes.some(t => t.statut === "en_file" || t.statut === "en_cours")
  useEffect(() => {
    if (!attendre) return
    let n = 0
    const id = window.setInterval(() => { if (++n > 24) window.clearInterval(id); else router.refresh() }, 5000)
    return () => window.clearInterval(id)
  }, [attendre, router])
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
  // Ce qui demande un geste passe devant ce qui tourne tout seul.
  const rangDe = (t: TacheVue) => (t.statut === "a_confirmer" ? 0 : t.statut === "en_file" || t.statut === "en_cours" ? 2 : 1)
  // Une ligne = une publication : ce qui a changé, puis où en est la préparation, dit en clair.
  const etatDe = (t: TacheVue): { phrase: string; ton: string } =>
    t.statut === "a_confirmer" ? { phrase: "Le Studio peut préparer les visuels : rien ne se fait sans votre accord.", ton: "var(--gold, #C9A84C)" }
      : t.statut === "en_file" || t.statut === "en_cours" ? { phrase: "Préparation en cours : les visuels arrivent dans « À faire » dans un instant.", ton: "var(--muted)" }
      : t.statut === "partiel" ? { phrase: "Une partie des visuels n'a pas pu être préparée. Relancez pour compléter.", ton: "var(--warning)" }
      : { phrase: "La préparation a échoué. Relancez : rien n'a été envoyé.", ton: "var(--warning)" }
  return (
    <div role="region" aria-labelledby="apres-publication" className="qd-carte" style={{ padding: 0, overflow: "hidden" }}>
      <h2 id="apres-publication" style={{ margin: 0, padding: "10px 12px 0", fontSize: 15 }}>Après votre publication</h2>
      {suivieEnAttente && (
        <p role="status" style={{ margin: 0, padding: "6px 12px 10px", fontSize: 13, color: MUTED }}>
          Publication prise en compte : si elle touche une fermeture, vos horaires ou une soirée, la préparation apparaît ici.
        </p>
      )}
      <ul style={{ margin: "6px 0 0", padding: 0, listStyle: "none" }}>
        {[...pertinentes].sort((a, b) => rangDe(a) - rangDe(b)).map((t, i, triees) => {
          const e = etatDe(t)
          const premiereAction = triees.findIndex(x => x.statut === "a_confirmer") === i
          return (
            <li key={t.id} style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between", padding: "8px 12px", borderTop: "1px solid var(--line)" }}>
              <span style={{ flex: "1 1 260px", minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{t.changements.filter(c => USAGES_ACTIFS.includes(c.usage)).map(decrire).join(" · ")}</span>
                <span role="status" style={{ fontSize: 13, color: MUTED, display: "flex", gap: 6, alignItems: "baseline" }}>
                  <span aria-hidden style={{ width: 7, height: 7, borderRadius: 99, flexShrink: 0, alignSelf: "center", background: e.ton }} />
                  {e.phrase}
                </span>
              </span>
              {t.statut === "a_confirmer" ? (
                <Button size="sm" variant={premiereAction ? "primary" : "secondary"} loading={enCours === t.id} onClick={() => confirmer(t.id)}>Préparer les visuels</Button>
              ) : t.statut === "en_file" || t.statut === "en_cours" ? (
                <Badge tone="neutral">En cours…</Badge>
              ) : (
                <Button size="sm" variant="secondary" loading={enCours === t.id} onClick={() => confirmer(t.id)}>Relancer</Button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/**
 * Ce qu'on peut annoncer, dans l'ordre où un commerce y pense. `page` : ce que
 * le Studio sait relire dans la page publiée (`preparerDepuisLaPage`) ;
 * `main` : ce qu'on peut écrire soi-même (`creerManuellement`).
 */
const ANNONCES: { usage: Usage; dit: string; page?: "fermeture" | "soirees" | "horaires"; main: boolean }[] = [
  { usage: "soiree", dit: "Un concert, un DJ, une dégustation", page: "soirees", main: true },
  { usage: "fermeture", dit: "Congés, travaux, jour férié", page: "fermeture", main: true },
  { usage: "programme", dit: "Toutes les soirées à venir", page: "soirees", main: false },
  { usage: "horaires", dit: "Pour Instagram et la porte", page: "horaires", main: false },
  { usage: "plat", dit: "Le plat, la formule, l'ardoise", main: true },
  { usage: "cocktail", dit: "Une nouvelle carte, un produit", main: true },
  { usage: "recrutement", dit: "Serveur, barman, cuisinier…", main: true },
]

/** Les aides des champs parlent de la page d'où vient l'annonce : écrite à la main, elles n'ont pas de sens. */
const aideALaMain = (aide?: string) => (aide && !/\bpage\b/i.test(aide) ? aide : undefined)

/** Ce que « Depuis ma page » va chercher, dit avant le clic. */
const CE_QUE_LA_PAGE_DONNE: Record<string, string> = {
  fermeture: "La fermeture annoncée sur votre page, avec ses vraies dates.",
  soirees: "Chaque soirée datée de votre page devient une annonce, et le programme du mois les regroupe.",
  horaires: "Les horaires affichés sur votre page, en visuel et en affiche de porte.",
}

function Creer({ pages, pageSuivie, identite: identiteParDefaut, identitesDesPages = [], modelesParDefaut, demo = false, creations = [] }: { /** P2 : pour reprendre la dernière annonce du même genre. */ creations?: CreationVue[]; pages: { id: string; titre: string }[]; pageSuivie: string | null; identite: Identite; identitesDesPages?: { id: string; identite: Identite }[]; modelesParDefaut?: Partial<Record<Usage, string>>; /** Formule sans Studio : on essaie, rien n'est enregistré. */ demo?: boolean }) {
  const router = useRouter()
  const toast = useToast()
  const compact = useIsMobile(900)
  const [page, setPage] = useState(pageSuivie && pages.some(p => p.id === pageSuivie) ? pageSuivie : pages[0]?.id ?? "")
  // L'aperçu prend les couleurs de la page choisie ici (il gardait celles de la première).
  const identite = identitesDesPages.find(p => p.id === page)?.identite ?? identiteParDefaut
  const [enCours, setEnCours] = useState<string | null>(null)
  // Un refus affiché SOUS le bouton qui l'a provoqué : ailleurs, on cliquait
  // « Préparer » et « rien ne changeait » (retour du 9 déc.).
  const [refus, setRefus] = useState("")
  const [usage, setUsage] = useState<Usage>("soiree")
  const annonce = ANNONCES.find(a => a.usage === usage)!
  // Depuis la page quand elle sait le faire (les vraies dates, tenues à jour) ; sinon à la main.
  const [source, setSource] = useState<"page" | "main">(pages.length ? "page" : "main")
  const sourceEffective: "page" | "main" = !annonce.page || !pages.length ? "main" : !annonce.main ? "page" : source
  const modeleDe = (u: Usage) => {
    const prefere = modelesParDefaut?.[u]
    return prefere && modele(prefere, u) ? prefere : modelesDeLUsage(u)[0].id
  }
  const [modeleId, setModeleId] = useState(modeleDe("soiree"))
  const [avecQr, setAvecQr] = useState(false)
  const depart = (u: Usage): Record<string, string> => ({ surtitre: A_LA_MAIN.find(x => x.usage === u)?.surtitre ?? "" })
  const [faits, setFaits] = useState<Record<string, string>>(depart("soiree"))
  const [format, setFormat] = useState<FormatId>("story")
  const [signatureOuverte, setSignatureOuverte] = useState(true)
  const choisir = (u: Usage) => { setUsage(u); setModeleId(modeleDe(u)); setFaits(depart(u)); setRefus("") }
  const m = modele(modeleId, usage)
  const formats = m ? formatsDansLOrdre(m.formats) : []
  const formatVu = formats.includes(format) ? format : formats[0]

  // P1.5 : les soirées de la page, pour en préparer UNE (ou ouvrir celle qui existe déjà).
  const [soirees, setSoirees] = useState<{ cle: string; titre: string; date: string; projetId: string | null }[]>([])
  // Mesure : du moment où la liste s'affiche au choix (une durée, aucun contenu).
  const listeVueA = useRef<number | null>(null)
  const voirSoirees = !demo && usage === "soiree" && sourceEffective === "page" && !!page
  useEffect(() => {
    if (!voirSoirees) { setSoirees([]); return }
    let vivant = true
    soireesDeMaPage(page).then(r => { if (vivant) { setSoirees(r && r.ok ? r.soirees : []); listeVueA.current = Date.now() } }, () => { if (vivant) setSoirees([]) })
    return () => { vivant = false }
  }, [voirSoirees, page])
  async function cetteSoiree(cle: string) {
    setEnCours(`soiree-${cle}`); setRefus("")
    const r = await preparerDepuisLaPage(page, "soirees", cle, listeVueA.current ? Date.now() - listeVueA.current : undefined).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { setRefus(r && !r.ok ? r.phrase : "Réessayez."); return }
    if (r.projets[0]) router.push(`/dashboard/studio/${r.projets[0]}`)
  }
  async function depuisLaPage() {
    if (!annonce.page) return
    setEnCours("page"); setRefus("")
    const r = await preparerDepuisLaPage(page, annonce.page).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { setRefus(r && !r.ok ? r.phrase : "Réessayez."); return }
    if (r.projets.length === 1) router.push(`/dashboard/studio/${r.projets[0]}`)
    else { toast.success(r.projets.length ? `${r.projets.length} créations préparées : elles sont dans « Créations »` : "Préparation lancée"); router.refresh() }
  }
  async function aLaMain(e: React.FormEvent) {
    e.preventDefault()
    if (demo) return
    setEnCours("main"); setRefus("")
    const envoi = usage === "fermeture" ? { ...faits, fin: faits.fin || faits.debut } : faits
    const r = await creerManuellement(usage, modeleId, envoi, { pageId: page || null, qr: avecQr && !!page }).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { setRefus(r && !r.ok ? r.phrase : "Réessayez."); return }
    router.push(`/dashboard/studio/${r.id}`)
  }
  const champ = (id: string) => ({ value: faits[id] ?? "", onChange: (e: { target: { value: string } }) => setFaits({ ...faits, [id]: e.target.value }) })
  const repris = (id: string) => !!page && (id === "nom" || id === "adresse" || id === "instagram")
  type ChampDuModele = NonNullable<typeof m>["champs"][number]
  const SIGNATURE = new Set(["nom", "adresse", "instagram"])
  const visibles = (m?.champs ?? []).filter(c => c.id !== "mention" && c.id !== "surtitre" && !repris(c.id))
  const annonceVisible = visibles.filter(c => !SIGNATURE.has(c.id))
  const signature = visibles.filter(c => SIGNATURE.has(c.id))
  // Un champ requis replié bloquerait l'envoi sans qu'on le voie : on rouvre si l'un d'eux est vide.
  const signatureAFaire = signature.some(c => !c.facultatif && !(faits[c.id] ?? "").trim())
  const rendreChamp = (c: ChampDuModele) => {
    const commun = { label: c.facultatif || repris(c.id) ? `${c.libelle} (facultatif)` : c.libelle, maxLength: c.max, hint: repris(c.id) ? "Laissé vide : repris de la page." : aideALaMain(c.aide), required: !c.facultatif && !repris(c.id) && !(usage === "fermeture" && c.id === "fin"), ...champ(c.id) }
    if (c.type === "long") return <Textarea key={c.id} {...commun} rows={2} />
    if (c.type === "date") return <Input key={c.id} {...commun} type="date" min={c.id === "fin" ? faits.debut : undefined} required={commun.required} />
    return <Input key={c.id} {...commun} />
  }
  // L'aperçu montre ce qu'on écrit ; un champ encore vide garde son exemple.
  const faitsVus = { ...faitsDExemple(usage, identite), ...Object.fromEntries(Object.entries(faits).filter(([, v]) => v.trim())) }
  const titreEtape = (n: number, texte: string) => (
    <h2 style={{ margin: 0, fontSize: 16, display: "flex", gap: 10, alignItems: "center" }}>
      <span aria-hidden style={{ width: 24, height: 24, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13, background: "var(--gold, #C9A84C)", color: "#111", flexShrink: 0 }}>{n}</span>
      {texte}
    </h2>
  )

  const choixDePage = pages.length > 1 && (
    <Select label={sourceEffective === "page" ? "Depuis la page" : "Aux couleurs de"} value={page} onChange={e => setPage(e.target.value)} hint={sourceEffective === "main" ? "Couleurs, police, nom et adresse viennent de cette page." : undefined}>
      {pages.map(p => <option key={p.id} value={p.id}>{p.titre}</option>)}
      {sourceEffective === "main" && <option value="">Aucune page</option>}
    </Select>
  )

  const apercu = m && formatVu && (
    <div id="apercu-creer" tabIndex={-1} aria-label="Aperçu" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, position: compact ? undefined : "sticky", top: 16, outline: "none" }}>
      <div role="group" aria-label="Format de l'aperçu" style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {formats.map(f => <Button key={f} size="sm" variant={formatVu === f ? "secondary" : "ghost"} aria-pressed={formatVu === f} onClick={() => setFormat(f)}>{FORMATS[f].libelle}</Button>)}
      </div>
      <Apercu modeleId={m.id} usage={usage} format={formatVu} identite={identite} faits={faitsVus} largeur={compact ? (formatVu === "story" || formatVu === "rappel" ? 150 : 220) : (formatVu === "story" || formatVu === "rappel" ? 250 : 320)} />
      <p style={{ margin: 0, fontSize: 12, color: MUTED, textAlign: "center", maxWidth: 300 }}>
        {sourceEffective === "page" || !annonce.main ? "Exemple : le Studio y mettra ce que dit votre page." : "Aperçu exact du fichier. Un champ vide garde son exemple."}
      </p>
    </div>
  )

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div role="region" aria-labelledby="creer-quoi" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <span id="creer-quoi">{titreEtape(1, "Que voulez-vous annoncer ?")}</span>
        {/* UX §5 : deux familles, sans étape de plus — ce que le Studio lit dans la page, ce qu'on écrit soi-même.
            Un type connecté garde « Saisir l'annonce » à l'étape 2. */}
        <div role="radiogroup" aria-label="Annonce" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {([["Depuis votre page", ANNONCES.filter(a => a.page)], ["À saisir", ANNONCES.filter(a => !a.page)]] as const).map(([groupe, liste]) => (
          <div key={groupe} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 12.5, color: MUTED, fontWeight: 600 }}>{groupe}</span>
          <div style={{ display: "grid", gridTemplateColumns: compact ? "repeat(2, minmax(0, 1fr))" : "repeat(4, minmax(0, 1fr))", gap: 8 }}>
          {liste.map(a => {
            const actif = a.usage === usage
            return (
              <button key={a.usage} type="button" role="radio" aria-checked={actif} onClick={() => choisir(a.usage)}
                style={{ textAlign: "left", padding: compact ? "8px 10px" : "10px 12px", minHeight: compact ? 44 : 64, borderRadius: 12, cursor: "pointer", color: "var(--ink)", background: actif ? "rgba(201,168,76,0.10)" : "transparent", border: actif ? "2px solid var(--gold, #C9A84C)" : "1px solid var(--line)", display: "flex", flexDirection: "column", justifyContent: "center", gap: 3 }}>
                <strong style={{ fontSize: compact ? 13 : 14, lineHeight: 1.25 }}>{LIBELLE_USAGE[a.usage]}</strong>
                {!compact && <span style={{ fontSize: 12, color: MUTED, lineHeight: 1.35 }}>{a.dit}</span>}
              </button>
            )
          })}
          </div>
          </div>
          ))}
        </div>
        {/* Téléphone : la description de la seule tuile choisie (sept descriptions remplissaient l'écran). */}
        {compact && <p style={{ margin: 0, fontSize: 12.5, color: MUTED }}>{ANNONCES.find(a => a.usage === usage)?.dit}</p>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: compact ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(280px, 360px)", gap: 16, alignItems: "start" }}>
        <div className="qd-carte" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
          {titreEtape(2, `${sourceEffective === "page" || !annonce.main ? "D'où vient l'annonce ?" : "Votre annonce"} · ${LIBELLE_USAGE[usage]}`)}
          {/* Téléphone : le formulaire d'abord (l'action reste à portée), l'aperçu juste dessous, à un geste. */}
          {compact && apercu && (
            <button type="button" onClick={() => { const el = document.getElementById("apercu-creer"); el?.scrollIntoView({ block: "start", behavior: "smooth" }); el?.focus({ preventScroll: true }) }}
              style={{ alignSelf: "flex-start", minHeight: 44, padding: "0 2px", border: 0, background: "none", cursor: "pointer", fontSize: 13, color: "var(--gold, #C9A84C)", textDecoration: "underline", textUnderlineOffset: 3 }}>
              Voir l&apos;aperçu
            </button>
          )}
          {annonce.page && annonce.main && pages.length > 0 && (
            <div role="radiogroup" aria-label="Source de l'annonce" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, padding: 4, borderRadius: 12, background: "rgba(255,255,255,0.04)" }}>
              {([["page", "Depuis ma page"], ["main", "Saisir l'annonce"]] as const).map(([v, l]) => (
                <button key={v} type="button" role="radio" aria-checked={sourceEffective === v} onClick={() => { setSource(v); setRefus("") }}
                  style={{ padding: "10px 8px", minHeight: 44, borderRadius: 9, cursor: "pointer", fontSize: 14, fontWeight: 600, color: "var(--ink)", background: sourceEffective === v ? "rgba(201,168,76,0.16)" : "transparent", border: sourceEffective === v ? "1px solid rgba(201,168,76,0.7)" : "1px solid transparent" }}>{l}</button>
              ))}
            </div>
          )}

          {!annonce.main && !pages.length ? (
            // Horaires et programme se LISENT sur la page : sans page publiée, rien à écrire ici.
            <>
              <p style={{ margin: 0, fontSize: 14 }}>{CE_QUE_LA_PAGE_DONNE[annonce.page!]}</p>
              <p style={{ margin: 0, fontSize: 13, color: MUTED }}>{demo ? "Avec Multi-sites, le Studio les reprend de votre page publiée et les tient à jour à chaque publication." : "Publiez d'abord votre page : le Studio les reprendra et les tiendra à jour à chaque publication."}</p>
              {demo && <div><ButtonLink href="/upgrade?reason=studio">Voir la formule Multi-sites</ButtonLink></div>}
            </>
          ) : sourceEffective === "page" ? (
            <>
              <p style={{ margin: 0, fontSize: 14 }}>{CE_QUE_LA_PAGE_DONNE[annonce.page!]}</p>
              <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Elle suivra chaque publication de votre page.</p>
              {choixDePage}
              {pages.length === 1 && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Page : <strong style={{ color: "var(--ink)" }}>{pages[0].titre}</strong></p>}
              {soirees.length > 0 && (
                <ul aria-label="Soirées de votre page" style={{ margin: 0, padding: 0, listStyle: "none", borderTop: "1px solid var(--line)" }}>
                  {soirees.map(x => (
                    <li key={x.cle} style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
                      <span style={{ fontSize: 14, minWidth: 0 }}><strong>{x.titre}</strong>{x.date ? <span style={{ color: MUTED }}> · {jourCourt(x.date)}</span> : null}</span>
                      {x.projetId
                        ? <ButtonLink size="sm" variant="ghost" href={`/dashboard/studio/${x.projetId}`}>Ouvrir la création</ButtonLink>
                        : <Button size="sm" variant="secondary" loading={enCours === `soiree-${x.cle}`} disabled={!!enCours} onClick={() => cetteSoiree(x.cle)}>Préparer cette soirée</Button>}
                    </li>
                  ))}
                </ul>
              )}
              {refus && <p role="alert" style={{ margin: 0, color: "var(--danger)", fontSize: 13 }}>{refus}</p>}
              <div><Button onClick={depuisLaPage} loading={enCours === "page"} disabled={!page}>{soirees.length > 1 ? "Préparer toutes les soirées" : "Préparer depuis ma page"}</Button></div>
            </>
          ) : (
            <form onSubmit={aLaMain} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* P2 : repartir de la dernière annonce du même genre (texte seulement, jamais la date). */}
              {(() => {
                const brouillon = !demo && m ? dernierBrouillon(creations, usage, m.champs.map(c => c.id), page) : null
                if (!brouillon) return null
                if (Object.entries(brouillon).every(([k, v]) => faits[k] === v)) return <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Vérifiez le titre, le prix et la date.</p>
                return <div><Button type="button" size="sm" variant="ghost" onClick={() => setFaits({ ...faits, ...brouillon })}>Reprendre votre dernière annonce</Button></div>
              })()}
              {!demo && !pages.length && annonce.page && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Publiez une page pour que le Studio reprenne cette annonce tout seul. En attendant, écrivez-la ici.</p>}
              <ChoixDuStyle usage={usage} valeur={modeleId} onChange={setModeleId} identite={identite} faits={faitsVus} largeur={68} />
              {/* Nom, adresse et Instagram viennent de la page choisie : on ne les redemande pas. */}
              {annonceVisible.map(rendreChamp)}
              {/* Sans page, la signature se tape ; elle passe après l'annonce, repliée une fois remplie. */}
              {signature.length > 0 && (
                <details open={signatureOuverte || signatureAFaire} onToggle={e => setSignatureOuverte((e.currentTarget as HTMLDetailsElement).open)} style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                  <summary style={{ cursor: "pointer", fontSize: 14, fontWeight: 600, minHeight: 32 }}>Signature{faits.nom ? ` · ${faits.nom}` : ""}</summary>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 10 }}>{signature.map(rendreChamp)}</div>
                </details>
              )}
              {choixDePage}
              {page && m?.formats.includes("a4") && <Switch label="QR de la page sur l'affiche A4" checked={avecQr} onChange={setAvecQr} />}
              {!demo && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Votre page publique ne change pas, et cette annonce ne suivra pas ses publications.</p>}
              {refus && <p role="alert" style={{ margin: 0, color: "var(--danger)", fontSize: 13 }}>{refus}</p>}
              {demo ? (
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <ButtonLink href="/upgrade?reason=studio">Créer mes annonces avec Multi-sites</ButtonLink>
                  <span style={{ fontSize: 13, color: MUTED }}>Essai sur un commerce fictif : rien n&apos;est enregistré.</span>
                </div>
              ) : <div><Button type="submit" loading={enCours === "main"}>Créer l&apos;annonce</Button></div>}
            </form>
          )}
        </div>
        {apercu}
      </div>
    </div>
  )
}

/** Ce que fait chaque mode, dit là où on le choisit. */
// Dit UNE fois sous le tableau (elle se répétait sous chaque annonce).
const AIDE_MODE: Record<Mode, string> = {
  auto: "prépare dès la publication (pendant le pilote, seulement si activé pour vous)",
  proposer: "vous le propose, rien sans votre accord",
  demande: "ne fait rien seul, vous créez depuis Créer",
}

function Identite_({ preferences, destinataireBrut, emailDuCompte, envoiDisponible, identite, identitesDesPages = [], onVoirStyles }: { preferences: Preferences; destinataireBrut: string; emailDuCompte: string; envoiDisponible: boolean; identite: Identite | null; identitesDesPages?: { id: string; titre: string; identite: Identite }[]; onVoirStyles: () => void }) {
  const toast = useToast()
  const router = useRouter()
  const [p, setP] = useState(preferences)
  const [destinataire, setDestinataire] = useState(destinataireBrut)
  const [enCours, setEnCours] = useState(false)
  const [refus, setRefus] = useState("")
  const [etatConfirmation, setEtatConfirmation] = useState("")
  const [renvoi, setRenvoi] = useState(false)
  // UX §5 : téléphone = un résumé par annonce qui s'ouvre ; bureau = un tableau aligné.
  const etroit = useIsMobile("md")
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
  // Formats en pastilles cochables (des interrupteurs pleine taille doublaient la hauteur).
  const formats = (u: Usage) => (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: "flex", gap: 4, flexWrap: "wrap" }}>
      <legend className="sr-only">Formats préparés · {LIBELLE_USAGE[u]}</legend>
      {formatsDe(u).map(f => {
        const actif = (p.formats[u] ?? []).includes(f)
        const seul = actif && (p.formats[u] ?? []).length === 1
        return (
          <button key={f} type="button" role="checkbox" aria-checked={actif} disabled={seul} title={seul ? "Au moins un format" : undefined} onClick={() => basculer(u, f, !actif)}
            style={{ minHeight: 30, padding: "0 10px", borderRadius: 99, fontSize: 12.5, fontWeight: 600, cursor: seul ? "default" : "pointer", color: actif ? "var(--ink)" : MUTED, background: actif ? "rgba(201,168,76,0.14)" : "transparent", border: actif ? "1px solid rgba(201,168,76,0.55)" : "1px dashed var(--line)", textDecoration: actif ? "none" : "line-through" }}>
            {actif ? "✓ " : ""}{FORMATS[f].libelle}
          </button>
        )
      })}
    </fieldset>
  )
  const carte = { padding: 14, display: "flex", flexDirection: "column" as const, gap: 10 }
  const titre = { margin: 0, fontSize: 15 }
  // Une ligne par page publiée : chaque page habille ses propres annonces.
  const commerces = identitesDesPages.length ? identitesDesPages.map(x => ({ cle: x.id, identite: x.identite })) : identite ? [{ cle: "seule", identite }] : []
  const aide = { margin: 0, fontSize: 13, color: MUTED }
  return (
    <form onSubmit={enregistrer} style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 1040 }}>
      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-commerce">
        <h2 id="r-commerce" style={titre}>{commerces.length > 1 ? `Vos pages (${commerces.length})` : "Votre page"}</h2>
        {commerces.length ? (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
            {commerces.map(({ cle, identite: id }) => (
              <li key={cle} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ display: "flex", gap: 3 }} aria-label="Couleurs de la page">
                  {Object.entries(id.couleurs).map(([k, v]) => <span key={k} title={k} style={{ width: 16, height: 16, borderRadius: 4, background: v, border: "1px solid var(--line)" }} />)}
                </span>
                <span style={{ fontSize: 14 }}>{id.nom || "Nom à compléter dans le bloc profil"}{id.adresse ? <span style={{ color: MUTED }}> · {id.adresse}</span> : null}</span>
              </li>
            ))}
          </ul>
        ) : <p style={aide}>Apparaît avec votre première page publiée.</p>}
        <p style={aide}>Repris de {commerces.length > 1 ? "chaque page" : "votre page"} : modifiez-la, vos prochaines annonces suivront.</p>
        <Input label="Compte Instagram" value={p.instagram} maxLength={limite("studioInstagram")} placeholder="@votrecompte" onChange={e => setP({ ...p, instagram: e.target.value })} hint="Affiché en signature des stories et des posts." />
      </div>

      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-style">
        <h2 id="r-style" style={titre}>Style par défaut</h2>
        <p style={aide}>Pour vos prochaines annonces. Une création déjà faite garde le sien (onglet Style de la création).</p>
        {/* Le choix du style se fait dans la galerie, en images : une seule porte
            (une liste de noms ici, avec son propre « conseillé », contredisait la galerie). */}
        {(() => {
          const c = collectionDes(p.modeles)
          return (
            <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
              {c && <div style={{ width: 260, maxWidth: "100%" }}><Triptyque c={c} identite={identite ?? IDENTITE_DEMO} echelle={0.85} /></div>}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: "1 1 200px" }}>
                <span style={{ fontSize: 15 }}>{c ? <><strong>{c.nom}</strong> <span style={{ color: MUTED }}>· {c.ambiance ?? "aux couleurs de votre page"}</span></> : "Plusieurs styles, choisis annonce par annonce"}</span>
                <div><Button type="button" size="sm" variant="secondary" onClick={onVoirStyles}>Changer de style</Button></div>
              </div>
            </div>
          )
        })()}
      </div>

      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-quand">
        <h2 id="r-quand" style={titre}>Quand vous publiez votre page</h2>
        {(() => {
          const choixDuMode = (u: Usage, plein = false) => (
            <select aria-label={`Quand vous publiez · ${LIBELLE_USAGE[u]}`} value={p.modes[u]} onChange={e => setP({ ...p, modes: { ...p.modes, [u]: e.target.value as Mode } })}
              style={{ minHeight: 44, width: plein ? "100%" : undefined, maxWidth: "100%", padding: "0 8px", borderRadius: 8, background: "var(--surface-2, #121110)", color: "var(--ink)", border: "1px solid var(--line)", fontSize: 14 }}>
              {MODES.map(m => <option key={m} value={m}>{LIBELLE_MODE[m]}</option>)}
            </select>
          )
          // Téléphone : un résumé par annonce (« Soirée · Me proposer les visuels · 3 formats ») qui s'ouvre sur le mode et les formats.
          if (etroit) return (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {USAGES_ACTIFS.map((u, i) => {
                const n = (p.formats[u] ?? []).length
                return (
                  <details key={u} style={{ borderTop: i ? "1px solid var(--line)" : undefined }}>
                    <summary style={{ cursor: "pointer", minHeight: 44, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", fontSize: 14, listStyle: "revert" }}>
                      <strong>{LIBELLE_USAGE[u]}</strong> <span style={{ color: MUTED }}>· {LIBELLE_MODE[p.modes[u] ?? "demande"]} · {n} format{n > 1 ? "s" : ""}</span>
                    </summary>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "4px 0 12px" }}>
                      {choixDuMode(u, true)}
                      {formats(u)}
                    </div>
                  </details>
                )
              })}
            </div>
          )
          // Bureau : un tableau, colonnes alignées — l'annonce, ce que fait le Studio, les formats.
          const colonnes = "minmax(140px, 200px) minmax(220px, 260px) minmax(0, 1fr)"
          return (
            <div role="table" aria-labelledby="r-quand" style={{ display: "flex", flexDirection: "column" }}>
              <div role="row" style={{ display: "grid", gridTemplateColumns: colonnes, gap: 12, padding: "0 0 6px", fontSize: 12.5, color: MUTED, fontWeight: 600 }}>
                <span role="columnheader">Annonce</span><span role="columnheader">Ce que fait le Studio</span><span role="columnheader">Formats préparés</span>
              </div>
              {USAGES_ACTIFS.map(u => (
                <div key={u} role="row" style={{ display: "grid", gridTemplateColumns: colonnes, gap: 12, alignItems: "center", padding: "8px 0", borderTop: "1px solid var(--line)" }}>
                  <span role="rowheader" style={{ fontSize: 14, fontWeight: 600 }}>{LIBELLE_USAGE[u]}</span>
                  <span role="cell">{choixDuMode(u)}</span>
                  <span role="cell">{formats(u)}</span>
                </div>
              ))}
            </div>
          )
        })()}
        <p style={aide}>{MODES.map(m => <span key={m}><strong style={{ color: "var(--ink)", fontWeight: 600 }}>{LIBELLE_MODE[m]}</strong> : {AIDE_MODE[m]}. </span>)}</p>
      </div>

      <details className="qd-carte" style={{ padding: 14 }}>
        <summary style={{ cursor: "pointer", fontSize: 15, fontWeight: 600 }}>Choisir le modèle de chaque annonce</summary>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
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
        {/* P0.1 : plus d'interrupteur — la mention ne se retire pas. */}
        <p style={aide}>La mention sanitaire est ajoutée d&apos;office, et chaque version attend votre relecture avant téléchargement. QRowg signale ; il ne vérifie pas la conformité à la loi.</p>
      </div>

      {envoiDisponible && <div role="region" className="qd-carte" style={carte} aria-labelledby="r-recap">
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
      </div>}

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
