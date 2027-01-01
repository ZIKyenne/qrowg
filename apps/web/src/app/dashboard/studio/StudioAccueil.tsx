"use client"

// Accueil du Studio : Créations (À faire, puis toutes) · Créer · Modèles · Réglages.
// En démonstration (formule sans Studio) : la galerie et un aperçu sur un
// commerce fictif, rien n'est enregistré.

import { PageHeader } from "@/components/ui/PageHeader"
import { PHRASE_SANS_REPONSE } from "@/lib/studio/lectures"
import { causeDeLEchec, CAUSE_INCONNUE } from "@/lib/studio/causeDEchec"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button, ButtonLink } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Tabs, proprietesDuPanneau } from "@/components/ui/Tabs"
import { useToast } from "@/components/Toast"
import { RenduScene } from "@/lib/studio/RenduScene"
import { type FormatId, type Retouches } from "@/lib/studio/scene"
import { modele, modelesDeLUsage, periodeEcrite, sceneDuProjet, jourEcrit, jourCourt } from "@/lib/studio/modeles"
import { photoAAttester, type RappelActif } from "@/lib/studio/projets"
import { aVenir, resumeDeLaSemaine, dernierJour, echeanceCourte, estPassee, etiquetteDEtat, lienDEtape, prochaineEtape } from "@/lib/studio/parcours"
import { titreDuProjet } from "@/lib/studio/titres"
import { LIBELLE_USAGE, USAGES_ACTIFS, type Preferences } from "@/lib/studio/preferences"
import type { Identite } from "@/lib/studio/identite"
import type { Changement, Usage } from "@/lib/studio/changements"
import { POLICES_APERCU } from "./polices"
import { IDENTITE_DEMO } from "./demo"
import { PHRASE_DE_L_ESSAI } from "@/lib/studio/acces"
import { GalerieDesStyles, Apercu } from "./GalerieDesStyles"
import { GuideDuStudio, RouvrirLeGuide, ToutCeQueFaitLeStudio, useGuideOuvert } from "./GuideDuStudio"
import { PHRASE_DES_ONGLETS, type OngletDeLAccueil } from "@/lib/studio/guideDuStudio"
import { ReglagesDuStudio } from "./ReglagesDuStudio"
import { lire, ecrire } from "@/lib/memoireDuNavigateur"
import { FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"
import { GererLaCreation } from "./GererLaCreation"
import { enSerie } from "@/lib/studio/serie"
import { dupliquerProjet, confirmerLaDate } from "./actions"
import { aUneDate, memeJourApres } from "@/lib/studio/gestion"
import { MoreHorizontal, Repeat } from "lucide-react"
import { confirmerProposition } from "./actionsDuCompte"
import { Creer } from "./CreerUneAnnonce"
import { CalendrierDuMois } from "./CalendrierDuMois"
import { joursDeLaCreation, type Manque } from "@/lib/studio/calendrier"
import { pastilles, phraseDuResultat, rechercheActive, retrouver, RECHERCHE_VIDE, SEUIL_DE_RECHERCHE, type Recherche } from "@/lib/studio/retrouver"

/** I1 : le panneau que commandent les onglets. */
const PANNEAU_ACCUEIL = "studio-accueil-panneau"

/** La couleur de « à vérifier », la même que le losange du calendrier (`.studio-cal__marque--bloque`). */
const A_VERIFIER = "#F0883E"

export type CreationVue = {
  id: string; usage: Usage; faits: Record<string, string>; version: number; etat: string; majLe: string; identite: Identite
  modeleId: string; retouches: Retouches; sourceType: string; pageId: string | null; aFaire: string[]
  /** Faits lus dans la page, à confirmer (« date », « heure »). */
  aConfirmer?: string[]
  /** Fichiers de la version courante en échec. */
  echecs?: number
  /** Supports dont le fichier de la version courante est prêt. */
  prets?: string[]
  /** Supports publiés dont le visuel est devenu ancien, et la différence de date si elle existe. */
  aRelire?: string[]
  changementDeDate?: string | null
  /** A7 : le gérant ne suit plus cette annonce venue de la page. */
  nonSuivie?: boolean
}
export type TacheVue = { id: string; pageId: string; statut: string; changements: Changement[]; majLe: string; erreur: string | null; /** « calendrier » : née de la date, pas d'une publication (v536). */ origine?: string }

const MUTED = "var(--muted)"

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
  /** v622 (E7) : propriétaire ou administrateur — le seul qui voit « Supprimer ». */
  peutSupprimer?: boolean
  /** v543 : publication directe ouverte — le compte Instagram relié (null = aucun) ; absent = fermée. */
  instagram?: { compte: { nom: string; expireLe: string; expire: boolean } | null } | null
  /** v541 : le compte est en essai — ses annonces à lui, fichiers en filigrane. */
  essai?: boolean
  /** K3 : « Il reste N jours d'essai, M annonces à créer. » — calculé au serveur. */
  decompteEssai?: string
  creations?: CreationVue[]
  /** E2 : d'autres créations, plus anciennes, existent au-delà des 60 montrées. */
  plusAnciennes?: boolean
  taches?: TacheVue[]
  preferences?: Preferences
  destinataireBrut?: string
  emailDuCompte?: string
  /** P1.7 : sans `STUDIO_ENVOI=1`, aucun e-mail ne part — ses réglages se cachent. */
  envoiDisponible?: boolean
  /** F5 (v721) : six styles conseillés sous l'annonce, derrière `STUDIO_STYLE_EN_CREANT=1`. */
  styleEnCreant?: boolean
  /** v540 : l'adresse de la boucle pour l'écran du bar (null sans secret serveur). */
  ecran?: string | null
  /** C8 : « Préparer à la publication » n'agit que pour les comptes du pilote. */
  autoOuvert?: boolean
  pages?: { id: string; titre: string }[]
  envois?: { id: string; statut: string; destinataire: string; cree_le: string }[]
  pageSuivie?: string | null
  rappels?: RappelActif[]
  /** P2.2 : stories d'annonce prévues (même forme que les rappels). */
  annonces?: RappelActif[]
  /** v535 : ce que les pages annoncent (soirée datée, fermeture) et qui n'a pas d'annonce au Studio. */
  manques?: Manque[]
  /** Le jour du commerce (AAAA-MM-JJ), décidé au rendu serveur : jamais `new Date()` côté client. */
  aujourdhui?: string
  /** La page suivie (sinon la dernière publiée), lue côté serveur : son identité sert aux aperçus et au conseil de styles. */
  pageDeReference?: { identite: Identite; titre: string } | null
  /** Chaque page publiée et ses couleurs (6 au plus) : les aperçus suivent la page choisie. */
  identitesDesPages?: { id: string; titre: string; identite: Identite }[]
}) {
  const [onglet, setOnglet] = useState(props.demo ? "creer" : "creations")
  // LES ONGLETS GARDENT LEUR ÉTAT (v605). Chaque onglet se montait sous condition : aller voir un style depuis
  // « Créer » vidait le formulaire, « Changer de style » depuis les Réglages jetait les réglages non enregistrés.
  // Un onglet de saisie reste donc monté une fois ouvert, simplement masqué (jamais monté avant sa première visite).
  const ouverts = useRef(new Set<string>())
  ouverts.current.add(onglet)
  const garde = (id: string) => ouverts.current.has(id)
  const pagesId = props.identitesDesPages ?? []
  // E5 : le sélecteur de l'en-tête propose TOUTES les pages publiées (« Créer » en proposait jusqu'à 50, l'en-tête
  // seulement les 6 dont les couleurs sont lues) — c'est désormais le seul, et « Créer » le suit.
  const choixDePages: { id: string; titre: string }[] = props.pages?.length ? props.pages : pagesId
  const [pageVue, setPageVue] = useState(pagesId[0]?.id ?? choixDePages[0]?.id ?? "")
  // Retour depuis l'éditeur : l'onglet et la page choisie sont retrouvés (le temps de l'onglet du navigateur),
  // seulement s'ils sont encore valables ; sinon, le départ sûr (Créations, première page).
  useEffect(() => {
    if (props.demo) return
    // Un lien explicite (?page=, posé après une publication) fait foi : sa page, sur Créations
    // où attend la tâche à valider — jamais la page ou l'onglet retenus d'une visite précédente.
    if (props.pageSuivie && choixDePages.some(x => x.id === props.pageSuivie)) {
      ecrire("studio:page", props.pageSuivie, "onglet")
      ecrire("studio:onglet", "creations", "onglet")
      return
    }
    // Stockage indisponible : `lire` rend null, départ par défaut.
    const o = lire("studio:onglet", "onglet"), pg = lire("studio:page", "onglet")
    if (o && ["creations", "creer", "modeles", "identite"].includes(o)) setOnglet(o)
    if (pg && choixDePages.some(x => x.id === pg)) setPageVue(pg)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Un lien explicite vers un onglet (« Une annonce (Studio) » de la feuille Créer) l'ouvre, même déjà sur place.
  const ongletDemande = useSearchParams()?.get("onglet")
  useEffect(() => {
    if (props.demo || !ongletDemande || !["creations", "creer", "modeles", "identite"].includes(ongletDemande)) return
    setOnglet(ongletDemande); ecrire("studio:onglet", ongletDemande, "onglet")
  }, [ongletDemande, props.demo])
  // Écrit au geste (pas dans un effet : en développement, React rejoue les effets et l'écrasait).
  const retenir = (cle: string, v: string) => { if (!props.demo) ecrire(cle, v, "onglet") }
  const changerOnglet = (v: string) => { setOnglet(v); retenir("studio:onglet", v) }
  // En-tête court : le fil d'Ariane dit déjà « Studio » ; l'explication vit dans
  // l'écran vide et la démonstration, pas au-dessus de chaque onglet.
  // v1412 : « Comment ça marche ? » dans l'en-tête, à côté de la page — il flottait
  // seul sur sa ligne entre le titre et les onglets.
  const guide = useGuideOuvert(false)
  const avecGuide = !props.demo && (props.creations?.length ?? 0) > 0
  const entete = (
    // v1358 : l'en-tête commun (24 px), la page source à la place des actions.
    <PageHeader title="Studio" gap={0} actions={<>
      {/* UX §3 : la page source se lit dès l'entrée (sélecteur s'il y en a plusieurs). */}
      {choixDePages.length <= 1 && (choixDePages[0]?.titre ?? props.pageDeReference?.titre) && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Page : <strong style={{ color: "var(--ink)" }}>{choixDePages[0]?.titre ?? props.pageDeReference?.titre}</strong></p>}
      {choixDePages.length > 1 && (
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: MUTED }}>
          Page
          <select aria-label="Page" className="ui-select ui-select--ajuste" value={pageVue} onChange={e => choisirPage(e.target.value)}>
            {choixDePages.map(p => <option key={p.id} value={p.id}>{p.titre}</option>)}
          </select>
        </label>
      )}
      {avecGuide && guide.ouvert === false && <RouvrirLeGuide onOuvrir={() => guide.basculer(true)} />}
    </>} />
  )
  if (props.demo) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {entete}
        <div className="qd-carte" style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <p style={{ margin: 0, flex: 1, minWidth: 220, fontSize: 14 }}>Démonstration sur un commerce fictif. Les annonces enregistrées, la préparation après publication, les fichiers et le récapitulatif par e-mail sont inclus dans la formule Établissement.</p>
          <ButtonLink href="/upgrade?reason=studio" size="sm">Voir les formules</ButtonLink>
        </div>
        {/* On essaie avant d'acheter : le vrai « Créer », sur un commerce fictif, rien n'est enregistré. */}
        <GuideDuStudio onAller={setOnglet} ongletsOuverts={["creer", "modeles"]} ouvertParDefaut />
        <Tabs fill={false} label="Studio" panneau={PANNEAU_ACCUEIL} items={[{ id: "creer", label: "Créer" }, { id: "modeles", label: "Styles" }]} value={onglet} onChange={setOnglet} />
        <p data-phrase-onglet style={{ margin: 0, fontSize: 13, color: MUTED }}>{PHRASE_DES_ONGLETS[onglet === "creer" ? "creer" : "modeles"]}</p>
        <div {...proprietesDuPanneau(PANNEAU_ACCUEIL, onglet === "creer" ? "creer" : "modeles")} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {garde("creer") && <div hidden={onglet !== "creer"} data-onglet="creer"><Creer demo pages={[]} pageSuivie={null} identite={IDENTITE_DEMO} /></div>}
        {onglet !== "creer" && <GalerieDesStyles identite={IDENTITE_DEMO} peutChoisir={false} />}
        </div>
      </div>
    )
  }

  // Cahier §5 : le choix « Page » vaut pour ce qu'on voit — les annonces et préparations de CETTE page
  // (une annonce sans page, ou d'une page hors du choix, reste visible partout : rien ne disparaît).
  const plusieursPages = choixDePages.length > 1
  const deLaPage = (id: string | null) => !plusieursPages || !id || id === pageVue || !choixDePages.some(x => x.id === id)
  const toutes = props.creations ?? []
  const creations = toutes.filter(c => deLaPage(c.pageId))
  const ailleurs = plusieursPages ? choixDePages.filter(x => x.id !== pageVue).map(x => ({ ...x, n: toutes.filter(c => c.pageId === x.id).length })).filter(x => x.n) : []
  const choisirPage = (id: string) => { setPageVue(id); retenir("studio:page", id) }
  const choisie = choixDePages.find(p => p.id === pageVue)
  // Une page dont les couleurs n'ont pas été lues (au-delà des six premières) : les couleurs de la page de référence.
  const couleursChoisies = pagesId.find(p => p.id === pageVue)?.identite ?? props.pageDeReference?.identite ?? null
  const ref = choisie && couleursChoisies ? { identite: couleursChoisies, titre: choisie.titre } : props.pageDeReference ?? null
  const identite = ref?.identite ?? creations[0]?.identite ?? null
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {entete}
      {props.essai && (
        <div className="qd-carte" data-essai style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <p style={{ margin: 0, flex: 1, minWidth: 220, fontSize: 14 }}>{props.decompteEssai && <strong data-decompte>{props.decompteEssai} </strong>}{PHRASE_DE_L_ESSAI}</p>
          <ButtonLink href="/upgrade?reason=studio" size="sm">Voir la formule Établissement</ButtonLink>
        </div>
      )}
      {avecGuide && <GuideDuStudio onAller={changerOnglet} envoi={!!props.envoiDisponible} etat={guide} />}
      <Tabs fill={false} label="Studio" panneau={PANNEAU_ACCUEIL} items={[{ id: "creations", label: "Annonces" }, { id: "creer", label: "Créer" }, { id: "modeles", label: "Styles" }, { id: "identite", label: "Réglages" }]} value={onglet} onChange={changerOnglet} />
      {PHRASE_DES_ONGLETS[onglet as OngletDeLAccueil] && <p data-phrase-onglet style={{ margin: 0, fontSize: 13, color: MUTED }}>{PHRASE_DES_ONGLETS[onglet as OngletDeLAccueil]}</p>}
      <div {...proprietesDuPanneau(PANNEAU_ACCUEIL, onglet)} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {onglet === "creations" && ailleurs.length > 0 && (
        <p role="note" style={{ margin: 0, fontSize: 13, color: MUTED, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          Créations de « {choisie?.titre} » seulement. Ailleurs :
          {ailleurs.map(x => <button key={x.id} type="button" className="da-btn-link" style={{ minHeight: 44 }} onClick={() => choisirPage(x.id)}>{x.titre} · {x.n}</button>)}
        </p>
      )}
      {onglet === "creations" && <Creations suivi={<Taches taches={(props.taches ?? []).filter(t => deLaPage(t.pageId))} pageSuivie={props.pageSuivie ?? null} />} creations={creations} rappels={props.rappels ?? []} annonces={props.annonces ?? []} manques={props.manques ?? []} envois={props.envois ?? []} aujourdhui={props.aujourdhui ?? ""} onCreer={() => changerOnglet("creer")} onStyles={() => changerOnglet("modeles")} identite={identite ?? IDENTITE_DEMO} modeleSoiree={props.preferences?.modeles?.soiree} plusAnciennes={!!props.plusAnciennes} envoiDisponible={!!props.envoiDisponible} peutSupprimer={props.peutSupprimer ?? true} />}
      {garde("creer") && <div hidden={onglet !== "creer"} data-onglet="creer"><Creer pages={props.pages ?? []} pageSuivie={choisie?.id ?? props.pageSuivie ?? null} pageChoisie={pageVue} onChoisirPage={choisirPage} identite={identite ?? IDENTITE_DEMO} identitesDesPages={pagesId} modelesParDefaut={props.preferences?.modeles} creations={creations} aujourdhui={props.aujourdhui ?? ""} styleEnCreant={!!props.styleEnCreant} /></div>}
      {onglet === "modeles" && <GalerieDesStyles identite={identite ?? IDENTITE_DEMO} conseiller={!!identite} indices={ref ? [ref.titre] : []} modelesActuels={props.preferences?.modeles} peutChoisir={!!props.preferences} marque={props.preferences?.marque} nomDeLaPage={ref?.titre} />}
      {garde("identite") && props.preferences && <div hidden={onglet !== "identite"} data-onglet="identite"><ReglagesDuStudio preferences={props.preferences} destinataireBrut={props.destinataireBrut ?? ""} emailDuCompte={props.emailDuCompte ?? ""} envoiDisponible={!!props.envoiDisponible} autoOuvert={!!props.autoOuvert} ecran={props.ecran ?? null} instagram={props.instagram ?? null} identite={identite} identitesDesPages={pagesId} onVoirStyles={() => changerOnglet("modeles")} /></div>}
      </div>
    </div>
  )
}

const STATUT_ENVOI: Record<string, string> = { prepare: "préparé, pas envoyé", envoye: "envoyé", echec: "en échec", remplace: "remplacé par une publication plus récente", envoi_en_cours: "envoi en cours", regroupe: "partira demain matin, groupé avec les autres" }

/** La date de l'événement d'une annonce (soirée, fermeture, programme), pour trier ce qui presse. */
const quand = (c: CreationVue) => c.faits.date || c.faits.debut || c.faits.periode_debut || "9999"

function Creations({ suivi, creations, rappels, annonces = [], manques = [], envois, aujourdhui, onCreer, onStyles, identite, modeleSoiree, envoiDisponible = false, peutSupprimer = true, plusAnciennes = false }: { plusAnciennes?: boolean; peutSupprimer?: boolean; suivi?: React.ReactNode; envoiDisponible?: boolean; annonces?: RappelActif[]; manques?: Manque[]; creations: CreationVue[]; rappels: RappelActif[]; envois: { id: string; statut: string; destinataire: string; cree_le: string }[]; aujourdhui: string; onCreer: () => void; onStyles: () => void; identite: Identite; modeleSoiree?: string }) {
  const router = useRouter()
  const toast = useToast()
  const [enCours, setEnCours] = useState<string | null>(null)
  // UX §3 : la date se vérifie DANS l'éditeur, devant le visuel et l'extrait de la page
  // (« Vérifier la date » y met le focus sur la confirmation) — plus de confirmation à l'aveugle d'ici.
  // Le titre d'une ligne : le nom, puis la date courte qui distingue deux annonces.
  // Gérer une annonce depuis la liste (v527) : renommer, dupliquer, supprimer.
  const [geree, setGeree] = useState<CreationVue | null>(null)
  // L4 : une annonce passée se refait d'un toucher, pour le même jour de la semaine qui vient.
  const [refaite, setRefaite] = useState<string | null>(null)
  const refaire = async (c: CreationVue, date: string) => {
    if (refaite) return
    setRefaite(c.id)
    const r = await dupliquerProjet(c.id, date).catch(() => null)
    setRefaite(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
    toast.success(`Annonce refaite pour le ${jourEcrit(date)} : relisez-la avant de publier`)
    router.push(`/dashboard/studio/${r.id}`)
  }
  // E2 : retrouver une annonce — un mot, un type, un état (lib/studio/retrouver, pur).
  const [recherche, setRecherche] = useState<Recherche>(RECHERCHE_VIDE)
  const boutonGerer = (c: CreationVue, style?: React.CSSProperties) => (
    <button type="button" data-gerer={c.id} aria-label={`Gérer « ${titreCreation(c)} »`} title="Renommer, dupliquer, mettre de côté, supprimer" onClick={() => setGeree(c)}
      style={{ width: 44, height: 44, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", background: "none", border: 0, borderRadius: 8, color: MUTED, lineHeight: 1, cursor: "pointer", ...style }}>
      <MoreHorizontal size={18} aria-hidden />
    </button>
  )
  const fenetreDeGestion = geree && (
    <GererLaCreation creation={{ id: geree.id, usage: geree.usage, faits: geree.faits, version: geree.version, modele_id: geree.modeleId, retouches: geree.retouches, identite: geree.identite, sourceType: geree.sourceType, nonSuivie: geree.nonSuivie }} peutSupprimer={peutSupprimer}
      onFermer={() => setGeree(null)}
      onRenomme={n => { toast.success(n ? "Annonce renommée" : "Nom automatique repris"); setGeree(null); router.refresh() }}
      onDuplique={id => router.push(`/dashboard/studio/${id}`)}
      onSerie={oui => { toast.success(oui ? "Elle reviendra chaque semaine" : "Série arrêtée"); router.refresh() }}
      onSupprime={() => { toast.success("Annonce supprimée"); setGeree(null); router.refresh() }}
      miseDeCote={{ deCote: geree.etat === "ecarte", onChange: d => { toast.success(d ? "Annonce mise de côté" : "Annonce reprise"); setGeree(null); router.refresh() } }} />
  )
  const titreCourt = (c: CreationVue) => c.faits.intitule?.trim() ? titreCreation(c) : c.usage === "soiree" && c.faits.date ? `${c.faits.titre || "Soirée"} · ${jourCourt(c.faits.date)}` : titreCreation(c)
  const rappelDe = (id: string) => rappels.find(r => r.projetId === id)
  const annonceDe = (id: string) => annonces.find(r => r.projetId === id)
  const passee = (c: CreationVue) => estPassee(c.usage, c.faits, aujourdhui)
  const etapes = creations
    .map(c => ({ c, e: prochaineEtape({ etat: c.etat, aConfirmer: c.aConfirmer, aFaire: c.aFaire, aRelire: c.aRelire, changementDeDate: c.changementDeDate, echecs: c.echecs, prets: c.prets, rappelAujourdhui: !!rappelDe(c.id)?.aujourdhui, annonceAujourdhui: !!annonceDe(c.id)?.aujourdhui, annonceDuCalendrier: !!annonceDe(c.id)?.auto, passee: passee(c), photoAAttester: photoAAttester(c.faits) }) }))
  const aFaire = etapes.filter(x => x.e).sort((a, b) => a.e!.rang - b.e!.rang || quand(a.c).localeCompare(quand(b.c)))
  // v864 : les annonces qui n'attendent QUE la confirmation d'une date lue sur la page (date valide).
  const datesLues0 = aFaire.filter(x => x.c.etat !== "ecarte" && (x.c.aConfirmer ?? []).some(f => f === "date" || f === "heure") && /^\d{4}-\d{2}-\d{2}$/.test(x.c.faits.date ?? ""))
  const groupees = datesLues0.length > 1 ? new Set(datesLues0.map(x => x.c.id)) : new Set<string>()
  // Groupées, elles quittent « À faire » : la même annonce n'apparaît pas deux fois.
  const aFaireListe = aFaire.filter(x => !groupees.has(x.c.id))
  const datesLues = datesLues0.length > 1 ? datesLues0.map(x => x.c) : []
  const confirmerLesDates = async () => {
    if (enCours) return
    setEnCours("dates")
    let faites = 0
    for (const c of datesLues) {
      const r = await confirmerLaDate(c.id, c.version).catch(() => null)
      if (r && r.ok) faites++
    }
    setEnCours(null)
    if (faites === datesLues.length) toast.success(`${faites} dates confirmées`)
    else toast.error(`${faites} sur ${datesLues.length} dates confirmées : ouvrez les autres annonces pour les vérifier.`)
    router.refresh()
  }
  // Les annonces mises de côté ferment la marche, estompées. Les passées ont
  // leur tiroir, la plus récente d'abord : sans lui, chaque soirée finie
  // s'ajouterait à la grille, semaine après semaine.
  // Ce qui est « À faire » n'est pas répété dessous : chaque annonce apparaissait deux fois.
  const enTete = new Set(aFaire.map(x => x.c.id))
  const toutes = creations.filter(c => !passee(c) && !enTete.has(c.id)).sort((a, b) => Number(a.etat === "ecarte") - Number(b.etat === "ecarte"))
  const passees = creations.filter(passee).sort((a, b) => (dernierJour(b.usage, b.faits) ?? "").localeCompare(dernierJour(a.usage, a.faits) ?? ""))
  const grille = { margin: 0, padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 250px), 1fr))", gap: 8 } as const
  const carteDe = (c: CreationVue) => {
    const estPasse = passee(c)
    const etat = etiquetteDEtat(c.etat, c.aConfirmer, { passee: estPasse, toutPublie: !c.aFaire.length })
    const rappel = estPasse ? undefined : rappelDe(c.id)
    return (
      <li key={c.id} style={{ position: "relative" }}>
        <Link href={`/dashboard/studio/${c.id}`} className="qd-carte" style={{ padding: "8px 44px 8px 8px", display: "flex", gap: 10, alignItems: "center", color: "var(--ink)", textDecoration: "none", height: "100%" }}>
          {/* I5 : passée ou mise de côté, seule la vignette s'estompe — le texte garde son contraste. */}
          <span data-estompee={c.etat === "ecarte" || estPasse || undefined} style={{ display: "flex", opacity: c.etat === "ecarte" || estPasse ? 0.5 : 1 }}><Vignette modeleId={c.modeleId} usage={c.usage} faits={c.faits} identite={c.identite} retouches={c.retouches} largeur={52} /></span>
          <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            <span style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3 }}>{titreCreation(c)}</span>
            <span><Badge tone={etat.ton}>{etat.texte}</Badge></span>
            <span style={{ fontSize: 13, color: MUTED }}>
              {LIBELLE_USAGE[c.usage]}{c.sourceType === "manuel" ? " · saisie à la main" : ""}{enSerie(c.faits) ? <span data-en-serie> · chaque semaine</span> : null}
              {(() => { const a = estPasse ? undefined : annonceDe(c.id); return a && !a.aujourdhui && c.aFaire.includes("story") ? ` · story le ${jourEcrit(a.echeance)}` : "" })()}
              {rappel && !rappel.aujourdhui ? ` · rappel le ${jourEcrit(rappel.echeance)}` : ""}
            </span>
          </span>
        </Link>
        {boutonGerer(c, { position: "absolute", top: 0, right: 0 })}
        {(() => {
          const d = estPasse && aUneDate(c.usage) && c.faits.date ? memeJourApres(c.faits.date, aujourdhui ?? "") : null
          if (!d) return null
          return (
            <button type="button" data-refaire={c.id} aria-label={`Refaire « ${titreCreation(c)} » pour le ${jourEcrit(d)}`} title={`Refaire pour le ${jourEcrit(d)}`} disabled={!!refaite} aria-busy={refaite === c.id || undefined} onClick={() => void refaire(c, d)}
              style={{ position: "absolute", bottom: 0, right: 0, width: 44, height: 44, display: "inline-flex", alignItems: "center", justifyContent: "center", background: "none", border: 0, borderRadius: 8, color: "var(--gold, #C9A84C)", cursor: refaite ? "progress" : "pointer" }}>
              <Repeat size={18} aria-hidden />
            </button>
          )
        })()}
      </li>
    )
  }

  if (!creations.length) {
    // Premier écran d'un abonné : ce que fait le Studio, en trois temps, et à
    // quoi ressemblera SON annonce (son style, ses couleurs) — pas une phrase seule.
    const exemple = modeleSoiree && modele(modeleSoiree, "soiree") ? modeleSoiree : modelesDeLUsage("soiree")[0].id
    const soireesSansAnnonce = manques.filter(m => m.quoi === "soirees")
    const etapes = [
      ["Créer une annonce", "Ajoutez une soirée, une fermeture, vos horaires à votre page puis publiez votre page : le Studio prépare l'annonce. Ou écrivez-la vous-même."],
      ["Choisir son style", "Story, post et affiche A4, à votre style, avec les vraies dates de votre page."],
      ["Publier", "Téléchargez, publiez sur Instagram ou imprimez, puis cochez : le Studio suit ce qui reste à faire."],
    ]
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {suivi}
      <div className="qd-carte" style={{ padding: 16, display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Vos premières annonces arrivent ici</h2>
          {/* C3 (v667) : la page annonce déjà des soirées sans visuel — c'est par là qu'on commence. */}
          {soireesSansAnnonce.length > 0 && (
            <p role="note" data-soirees-de-la-page style={{ margin: 0, fontSize: 14, display: "flex", gap: "4px 10px", alignItems: "center", flexWrap: "wrap" }}>
              <span>{soireesSansAnnonce.length === 1 ? `Votre page annonce déjà « ${soireesSansAnnonce[0].titre} ».` : `Votre page annonce déjà ${soireesSansAnnonce.length} soirées, dont « ${soireesSansAnnonce[0].titre} ».`}</span>
              <Button size="sm" onClick={onCreer}>{soireesSansAnnonce.length === 1 ? "Préparer son annonce" : "Préparer leurs annonces"}</Button>
            </p>
          )}
          <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
            {etapes.map(([t, d], i) => (
              <li key={t} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span aria-hidden style={{ width: 26, height: 26, borderRadius: 99, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, background: "var(--surface-2, rgba(255,255,255,0.08))", border: "1px solid var(--line-strong, rgba(255,255,255,0.14))", color: "var(--ink)" }}>{i + 1}</span>
                <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <strong style={{ fontSize: 14 }}>{t}</strong>
                  <span style={{ fontSize: 13, color: MUTED, lineHeight: 1.45 }}>{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button size="sm" onClick={onCreer}>Créer une annonce</Button>
            <Button size="sm" variant="ghost" onClick={onStyles}>Voir les styles</Button>
          </div>
          <ToutCeQueFaitLeStudio envoi={envoiDisponible} />
        </div>
        <figure style={{ margin: "0 auto", display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
          <div aria-hidden style={{ display: "flex", gap: 8, alignItems: "flex-end", padding: 14, background: "rgba(255,255,255,0.035)", borderRadius: 12 }}>
            <Apercu modeleId={exemple} usage="soiree" format="story" identite={identite} largeur={78} />
            <Apercu modeleId={exemple} usage="soiree" format="post" identite={identite} largeur={112} />
            <Apercu modeleId={exemple} usage="soiree" format="a4" identite={identite} largeur={96} />
          </div>
          <figcaption style={{ fontSize: 13, color: MUTED }}>Exemple d&apos;une soirée, à votre style</figcaption>
        </figure>
      </div>
      </div>
    )
  }

  // Vue d'ensemble : les prochains jours, dans l'ordre, et où en est chacun.
  const frise = aVenir(creations, aujourdhui)
  // v535 : le calendrier du mois. Il ne s'affiche que s'il a quelque chose de daté à montrer.
  const duCalendrier = creations.map(c => ({ id: c.id, usage: c.usage, titre: c.faits.intitule?.trim() || (c.usage === "fermeture" ? "Fermeture" : c.faits.titre || LIBELLE_USAGE[c.usage]), faits: c.faits, etat: c.etat, aFaire: c.aFaire }))
  const echeances = [...rappels.map(r => ({ projetId: r.projetId, support: "rappel" as const, jour: r.echeance })), ...annonces.map(r => ({ projetId: r.projetId, support: "story" as const, jour: r.echeance }))]
  const calendrierUtile = !!aujourdhui && (manques.length > 0 || echeances.length > 0 || creations.some(c => c.etat !== "ecarte" && joursDeLaCreation(c.usage, c.faits).length > 0))
  const semaine = resumeDeLaSemaine(creations, aujourdhui)
  const pointDe = (c: CreationVue) => c.etat !== "pret" ? A_VERIFIER : c.aFaire.length ? "var(--muted)" : "var(--success)"
  const etatCourt = (c: CreationVue) => c.etat !== "pret" ? etiquetteDEtat(c.etat, c.aConfirmer).texte : c.aFaire.length ? "À publier" : "Tout publié"
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {semaine && (
        // 30 déc. : en gras, collée au cadre des dates, la ligne se lisait comme SON titre
        // (« Cette semaine · 2 soirées » au-dessus de « 3 dates », dont une la semaine suivante).
        <p role="status" style={{ margin: "0 0 4px", fontSize: 14, color: MUTED }}>{semaine}</p>
      )}
      {datesLues.length > 0 && (
        // v864 : plusieurs dates lues sur la page, confirmées d'un geste. Chaque date est ÉCRITE
        // en toutes lettres à côté de son annonce (UX §3 : jamais de confirmation à l'aveugle) ;
        // la vérification une à une, devant le visuel, reste dans la liste « À faire ».
        <div role="group" aria-labelledby="dates-lues" data-dates-groupees className="qd-carte" style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
          <span id="dates-lues" style={{ fontSize: 14, fontWeight: 600 }}>{datesLues.length} dates trouvées sur votre page</span>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, display: "flex", flexDirection: "column", gap: 2 }}>
            {datesLues0.map(({ c, e }) => <li key={c.id}><strong style={{ fontWeight: 600 }}>{c.faits.titre?.trim() || titreCreation(c)}</strong> : <Link href={lienDEtape(c.id, e)} title="Revoir cette annonce" style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}>{jourEcrit(c.faits.date)}{c.faits.heure ? ` à ${c.faits.heure}` : ""}</Link></li>)}
          </ul>
          <div><Button size="sm" variant="primary" loading={enCours === "dates"} disabled={!!enCours} onClick={confirmerLesDates}>{`Confirmer les ${datesLues.length} dates`}</Button></div>
        </div>
      )}
      {aFaireListe.length > 0 ? (
        <div role="region" aria-labelledby="a-faire" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h2 id="a-faire" style={{ margin: 0, fontSize: 15 }}>À faire <span style={{ color: MUTED, fontWeight: 400 }}>· {aFaireListe.length}</span></h2>
          <ol className="qd-carte" style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {aFaireListe.map(({ c, e }, i) => (
              <li key={c.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "8px 12px", borderTop: i ? "1px solid var(--line)" : undefined, flexWrap: "wrap" }}>
                <Link href={lienDEtape(c.id, e)} tabIndex={-1} aria-hidden style={{ flexShrink: 0, lineHeight: 0 }}>
                  <Vignette modeleId={c.modeleId} usage={c.usage} faits={c.faits} identite={c.identite} retouches={c.retouches} largeur={44} />
                </Link>
                {/* Cahier §3 : l'action à droite quand la largeur le permet (dès ~390 px), dessous sinon — jamais rétrécie. */}
                <span style={{ flex: "1 1 140px", minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                  <Link href={lienDEtape(c.id, e)} title={titreCreation(c)} style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", textDecoration: "none", display: "block", padding: "14px 0", margin: "-14px 0" /* cible de 44 px sans épaissir la ligne */ }}>{titreCourt(c)}</Link>
                  <span style={{ fontSize: 13, color: MUTED, display: "flex", gap: 6, alignItems: "baseline" }}>
                    {/* v854 : « à vérifier » porte le même losange orange que dans le calendrier (un point jaune s'y lisait « à publier »). */}
                    <span aria-hidden data-marque-tache={e!.ton} style={{ width: 7, height: 7, borderRadius: e!.ton === "warning" ? 2 : 99, transform: e!.ton === "warning" ? "rotate(45deg)" : undefined, flexShrink: 0, alignSelf: "center", background: e!.ton === "danger" ? "var(--danger)" : e!.ton === "warning" ? A_VERIFIER : e!.ton === "success" ? "var(--success)" : "var(--muted)" }} />
                    <span>{e!.detail}</span>
                  </span>
                </span>
                <span style={{ display: "flex", gap: 8, flexWrap: "wrap", marginLeft: "auto" }}>
                  {/* Un seul bouton : le geste qui règle la raison ; la première ligne seule est dorée. */}
                  <ButtonLink href={lienDEtape(c.id, e)} size="sm" variant={i === 0 && !datesLues.length ? "primary" : "secondary"}>{e!.action}</ButtonLink>
                  {boutonGerer(c)}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : datesLues.length ? null : (
        <p role="status" className="qd-carte" style={{ margin: 0, padding: "10px 12px", fontSize: 14 }}>Tout est à jour : rien à confirmer, rien à publier.</p>
      )}
      {/* Le suivi d'arrière-plan (préparations après publication) vient APRÈS ce qui se règle d'un geste. */}
      {suivi}
      {/* v835 : la frise répétait « À faire » et le calendrier ; elle ne reste que sans calendrier. */}
      {frise.length > 1 && !calendrierUtile && (
        <nav aria-labelledby="a-venir" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {/* P1.7 : la frise dit d'abord la prochaine soirée, en clair. */}
          <h2 id="a-venir" style={{ margin: 0, fontSize: 15 }}>À venir{(() => {
            const s = frise.find(x => x.c.usage === "soiree")
            return s ? <span style={{ color: MUTED, fontWeight: 400 }}> · Prochaine soirée · {jourEcrit(s.jour).split(" ")[0]} {jourCourt(s.jour).split(" ").slice(1).join(" ")}</span> : null
          })()}</h2>
          <ol style={{ margin: 0, padding: "0 0 4px", listStyle: "none", display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "thin" }}>
            {frise.map(({ c, jour, dans }) => (
              <li key={c.id} style={{ flex: "0 0 auto" }}>
                <Link href={`/dashboard/studio/${c.id}`} className="qd-carte" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", textAlign: "left", gap: 2, padding: "7px 10px", width: 172, color: "var(--ink)", textDecoration: "none" }}>
                  <span style={{ fontSize: 13, display: "flex", gap: 6, alignItems: "baseline" }}>
                    <strong style={{ color: dans <= 1 ? "var(--gold, #C9A84C)" : "var(--ink)" }}>{echeanceCourte(dans)}</strong>
                    <span style={{ color: MUTED }}>{jourCourt(jour)}</span>
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.usage === "fermeture" ? "Fermeture" : (c.faits.titre || LIBELLE_USAGE[c.usage])}</span>
                  <span style={{ fontSize: 13, color: MUTED, display: "flex", gap: 5, alignItems: "center" }}>
                    <span aria-hidden style={{ width: 7, height: 7, borderRadius: c.etat !== "pret" ? 2 : 99, transform: c.etat !== "pret" ? "rotate(45deg)" : undefined, background: pointDe(c) }} />{etatCourt(c)}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {calendrierUtile && <CalendrierDuMois creations={duCalendrier} echeances={echeances} manques={manques} aujourdhui={aujourdhui} />}

      {creations.length >= SEUIL_DE_RECHERCHE && (() => {
        const choix = pastilles(creations)
        const pastille = (cle: string, actif: boolean, texte: string, n: number, basculer: () => void) => (
          <button key={cle} type="button" className="studio-pastille" aria-pressed={actif} onClick={basculer}>{texte} · {n}</button>
        )
        return (
          <div role="search" aria-label="Retrouver une annonce" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <input type="search" inputMode="search" enterKeyHint="search" className="studio-recherche" aria-label="Rechercher une annonce" placeholder="Rechercher : un nom, un mot de l'annonce…"
              value={recherche.texte} onChange={ev => { const texte = ev.target.value; setRecherche(r => ({ ...r, texte })) }} />
            {choix.types.length > 1 && <div role="group" aria-label="Filtrer par type" className="studio-pastilles">
              {choix.types.map(t => pastille(t.usage, recherche.usage === t.usage, t.libelle, t.n, () => setRecherche(r => ({ ...r, usage: r.usage === t.usage ? null : t.usage }))))}
            </div>}
            {choix.etats.length > 1 && <div role="group" aria-label="Filtrer par état" className="studio-pastilles">
              {choix.etats.map(e => pastille(e.etat, recherche.etat === e.etat, e.libelle, e.n, () => setRecherche(r => ({ ...r, etat: r.etat === e.etat ? null : e.etat }))))}
            </div>}
          </div>
        )
      })()}
      {plusAnciennes && <p data-plus-anciennes style={{ margin: 0, fontSize: 13, color: MUTED }}>Les 60 annonces les plus récentes sont affichées. <Link href="/dashboard/studio?tout=1" style={{ color: "var(--gold, #C9A84C)", display: "inline-flex", alignItems: "center", minHeight: 44 }}>Tout afficher</Link></p>}

      {rechercheActive(recherche) && (() => {
        const trouvees = retrouver(creations, recherche)
        return (
          <div role="region" aria-labelledby="resultats" data-resultats style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <h2 id="resultats" style={{ margin: 0, fontSize: 15 }}>Résultats</h2>
            <p style={{ margin: 0, fontSize: 13, color: MUTED, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <span role="status">{phraseDuResultat(trouvees.length, creations.length)}</span>
              <Button size="sm" variant="ghost" onClick={() => setRecherche(RECHERCHE_VIDE)}>Tout revoir</Button>
            </p>
            {trouvees.length > 0 && <ul style={grille}>{trouvees.map(carteDe)}</ul>}
          </div>
        )
      })()}

      {!rechercheActive(recherche) && toutes.length > 0 && (
        <div role="region" aria-labelledby="toutes" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h2 id="toutes" style={{ margin: 0, fontSize: 15 }}>{aFaire.length ? "Vos autres annonces" : "Vos annonces"}</h2>
          <ul style={grille}>{toutes.map(carteDe)}</ul>
        </div>
      )}

      {!rechercheActive(recherche) && passees.length > 0 && (
        <details>
          <summary className="studio-pli" style={{ cursor: "pointer", fontSize: 14, padding: "4px 0" }}>Passées <span style={{ color: MUTED }}>· {passees.length}</span></summary>
          <ul style={{ ...grille, marginTop: 8 }}>{passees.map(carteDe)}</ul>
        </details>
      )}

      {envois.length > 0 && envoiDisponible && (
        <details style={{ fontSize: 13, color: MUTED }}>
          <summary className="studio-pli" style={{ cursor: "pointer", color: "var(--ink)", fontSize: 14, padding: "4px 0" }}>Récapitulatifs par e-mail</summary>
          {envois.map(e => (
            <p key={e.id} style={{ margin: "6px 0 0" }}>{new Date(e.cree_le).toLocaleDateString("fr-FR", { timeZone: FUSEAU_DEFAUT })} · {e.destinataire} · {STATUT_ENVOI[e.statut] ?? e.statut}</p>
          ))}
        </details>
      )}
      {fenetreDeGestion}
    </div>
  )
}

/** Combien de fois l'accueil se relit seul (toutes les 5 s) avant de rendre la main : deux minutes. */
const RELECTURES_MAX = 24

function Taches({ taches, pageSuivie }: { taches: TacheVue[]; pageSuivie: string | null }) {
  const router = useRouter()
  const toast = useToast()
  const [enCours, setEnCours] = useState<string | null>(null)
  /** E6 : les tâches relancées depuis cet écran — un échec qui revient après une relance ouvre une issue. */
  const [relancees, setRelancees] = useState<ReadonlySet<string>>(() => new Set())
  const pertinentes = taches.filter(t => t.changements.some(c => USAGES_ACTIFS.includes(c.usage)))
  const suivieEnAttente = pageSuivie && !pertinentes.some(t => t.pageId === pageSuivie)
  // Tant qu'une préparation tourne (ou qu'une publication vient d'arriver), la page se
  // relit seule toutes les 5 s, deux minutes au plus : plus de bouton « Actualiser ».
  const attendre = !!suivieEnAttente || pertinentes.some(t => t.statut === "en_file" || t.statut === "en_cours")
  // PLUS LONG QUE PRÉVU (v598) : passé ce délai la relecture s'arrête — l'écran le dit et rend la main, au lieu de
  // laisser « En cours… » affiché sans fin et sans bouton.
  const [tropLong, setTropLong] = useState(false)
  const [tour, setTour] = useState(0) // « Actualiser » rouvre deux minutes de relecture
  useEffect(() => {
    if (!attendre) { setTropLong(false); return }
    let n = 0
    const id = window.setInterval(() => { if (++n > RELECTURES_MAX) { window.clearInterval(id); setTropLong(true) } else router.refresh() }, 5000)
    return () => window.clearInterval(id)
  }, [attendre, router, tour])
  if (!pertinentes.length && !suivieEnAttente) return null
  async function confirmer(id: string, relance = false) {
    if (relance) setRelancees(r => new Set(r).add(id))
    setEnCours(id)
    const r = await confirmerProposition(id).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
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
    if (c.usage === "menu") {
      const n = c.apres?.plats.length ?? 0
      return `Ardoise du jour ${c.genre === "ajout" ? "écrite" : "réécrite"} : ${n} plat${n > 1 ? "s" : ""}`
    }
    if (c.usage === "plat") {
      const nom = (c.apres ?? c.avant)?.nom || "Produit"
      return c.genre === "ajout" ? `Nouveau à la carte : ${nom}` : c.genre === "suppression" ? `Retiré de la carte : ${nom}` : c.champs.includes("prix") ? `Prix changé : ${nom}` : `Produit corrigé : ${nom}`
    }
    if (c.usage === "horaires") return c.genre === "suppression" ? "Horaires retirés de la page" : c.genre === "ajout" ? "Horaires ajoutés" : "Horaires modifiés"
    if (c.usage === "programme" && c.genre === "ajout" && c.apres?.periode.type === "mois") {
      const n = c.apres.soirees.filter(s => s.statut !== "annulee").length
      return `Programme de ${jourEcrit(c.apres.periode.debut).split(" ").slice(2).join(" ")} : ${n} soirée${n > 1 ? "s" : ""}`
    }
    return c.genre === "suppression" ? "Programme vidé de ses soirées" : c.genre === "ajout" ? "Nouveau programme" : "Programme actualisé"
  }
  // Ce qui demande un geste passe devant ce qui tourne tout seul.
  const rangDe = (t: TacheVue) => (t.statut === "a_confirmer" ? 0 : t.statut === "en_file" || t.statut === "en_cours" ? 2 : 1)
  // Une ligne = une publication : ce qui a changé, puis où en est la préparation, dit en clair.
  const etatDe = (t: TacheVue): { phrase: string; ton: string } =>
    t.statut === "a_confirmer" ? { phrase: "Le Studio peut préparer les visuels : rien ne se fait sans votre accord.", ton: "var(--gold, #C9A84C)" }
      : t.statut === "en_file" || t.statut === "en_cours" ? { phrase: "Préparation en cours : les visuels arrivent dans « À faire » dans un instant.", ton: "var(--muted)" }
      : t.statut === "partiel" ? { phrase: `Une partie des visuels n'a pas pu être préparée. ${causeDeLEchec(t.erreur)}`, ton: "var(--warning)" }
      // v855 : plus de « Cause inconnue » affiché tel quel — ce qui s'est passé, puis quoi faire.
      : { phrase: `Les visuels n'ont pas pu être préparés (rien n'a été envoyé). ${causeDeLEchec(t.erreur) === CAUSE_INCONNUE ? "Réessayez ; si cela se reproduit, écrivez-nous." : causeDeLEchec(t.erreur)}`, ton: "var(--danger)" }
  // I4 : une seule annonce pour toute la liste, et elle ne parle que si le compte change —
  // pas une par ligne, relue à chaque actualisation.
  const compte = (f: (t: TacheVue) => boolean) => pertinentes.filter(f).length
  const resume = [
    [compte(t => t.statut === "a_confirmer"), "à confirmer"] as const,
    [compte(t => t.statut === "en_file" || t.statut === "en_cours"), "en préparation"] as const,
    [compte(t => t.statut !== "a_confirmer" && t.statut !== "en_file" && t.statut !== "en_cours"), "en échec"] as const,
  ].filter(([n]) => n > 0).map(([n, etat]) => `${n} ${etat}`).join(" · ")
  return (
    <div role="region" aria-labelledby="apres-publication" className="qd-carte" style={{ padding: 0, overflow: "hidden" }}>
      <h2 id="apres-publication" style={{ margin: 0, padding: "10px 12px 0", fontSize: 15 }}>{pertinentes.length > 0 && pertinentes.every(t => t.origine === "calendrier") && !suivieEnAttente ? "Le mois prochain approche" : "Votre page a changé"}</h2>
      <p role="status" className="sr-only" data-resume-taches>{resume}</p>
      {suivieEnAttente && (
        <p role="status" style={{ margin: 0, padding: "6px 12px 10px", fontSize: 13, color: MUTED }}>
          Publication prise en compte : si elle touche une fermeture, vos horaires ou une soirée, la préparation apparaît ici.
        </p>
      )}
      {tropLong && attendre && (
        <p role="status" data-trop-long style={{ margin: 0, padding: "6px 12px 10px", fontSize: 13, color: MUTED, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          C&apos;est plus long que prévu. La préparation continue de son côté : rien n&apos;est perdu.
          <Button size="sm" variant="secondary" onClick={() => { setTropLong(false); setTour(t => t + 1); router.refresh() }}>Actualiser</Button>
        </p>
      )}
      <ul style={{ margin: "6px 0 0", padding: 0, listStyle: "none" }}>
        {[...pertinentes].sort((a, b) => rangDe(a) - rangDe(b)).map(t => {
          const e = etatDe(t)
          return (
            <li key={t.id} style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between", padding: "8px 12px", borderTop: "1px solid var(--line)" }}>
              <span style={{ flex: "1 1 260px", minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                {/* v841 : un changement par ligne (« Soirée ajoutée · Horaires modifiés » tenait deux événements en un titre). */}
                <span style={{ fontSize: 14, fontWeight: 600, display: "flex", flexDirection: "column", gap: 2 }}>{t.changements.filter(c => USAGES_ACTIFS.includes(c.usage)).map(decrire).map((d, k) => <span key={k}>{d}</span>)}</span>
                <span style={{ fontSize: 13, color: MUTED, display: "flex", gap: 6, alignItems: "baseline" }}>
                  <span aria-hidden style={{ width: 7, height: 7, borderRadius: 99, flexShrink: 0, alignSelf: "center", background: e.ton }} />
                  {e.phrase}
                </span>
              </span>
              {/* v841 : l'or plein appartient à la première ligne de « À faire » — ici, un contour (deux ors se faisaient concurrence). */}
              {t.statut === "a_confirmer" ? (
                <Button size="sm" variant="secondary" loading={enCours === t.id} onClick={() => confirmer(t.id)}>Préparer les visuels</Button>
              ) : t.statut === "en_file" || t.statut === "en_cours" ? (
                <Badge tone="neutral">En cours…</Badge>
              ) : (
                <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  {/* E6 : relancé puis encore en échec — le même bouton ne suffit plus, une personne répond. */}
                  {relancees.has(t.id) && enCours !== t.id && <a data-ecrivez-nous className="da-btn-link" href="/contact" style={{ fontSize: 13 }}>Toujours en échec ? Écrivez-nous</a>}
                  <Button size="sm" variant="secondary" loading={enCours === t.id} onClick={() => confirmer(t.id, true)}>Réessayer</Button>
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
