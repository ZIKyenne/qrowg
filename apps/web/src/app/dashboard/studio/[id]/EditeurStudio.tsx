"use client"

// L'éditeur d'une annonce du Studio, rangé dans l'ordre de ce que vient y
// faire le gérant :
//  · « Avant de publier » (en tête, s'il y a lieu) : ce qui bloque — une date
//    ou une heure lue dans la page, une relecture alcool, une soirée retirée ;
//  · « Publier » (panneau ouvert d'office) : chaque support, son fichier à
//    télécharger, puis « c'est publié » ; la légende à copier ;
//  · « Texte » : les faits communs — ils changent TOUS les formats et la
//    légende (signature et mention repliées) ;
//  · « Style » (PanneauStyle) : style, couleurs et photo pour tous les formats,
//    l'affiche imprimée sur l'A4 seulement, retouches du format ouvert.
// Ordinateur : aperçu collant à gauche, panneau à droite. Téléphone : l'aperçu,
// puis le panneau ; la barre d'enregistrement n'apparaît que s'il y a quelque
// chose à enregistrer. Toute retouche se fait par boutons, sans glisser-déposer.
// L'aperçu est calculé par `composer` (lib/studio/scene), comme les fichiers :
// ce qu'on voit ici est ce que le serveur produira.

import { PHRASE_SANS_REPONSE } from "@/lib/studio/lectures"
import { attenteDeLEnregistrement, ceQuiDiffere, phraseDuBrouillon } from "@/lib/studio/sauvegarde"
import { attente } from "@/lib/reponseAttendue"
import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button, ButtonLink } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Input, Textarea } from "@/components/ui/Input"
import { Tabs, auClavierDesOnglets, proprietesDuPanneau } from "@/components/ui/Tabs"
import { Modal } from "@/components/ui/Modal"
import { uneFenetreEstOuverte } from "@/components/ui/fenetreOuverte"
import { useToast } from "@/components/Toast"
import { useIsMobile } from "@/lib/useIsMobile"
import { carteCliquable } from "@/lib/useFermetureModale"
import { ApercuTactile } from "./ApercuTactile"
import { bordsCaches } from "@/lib/studio/defilement"
import { ecrireJson, lireJson, oublier } from "@/lib/memoireDuNavigateur"
import { RenduScene } from "@/lib/studio/RenduScene"
import { avecFiligrane } from "@/lib/studio/filigrane"
import { PHRASE_DE_L_ESSAI } from "@/lib/studio/acces"
import { FORMATS, controlesDeScene, conseilsDeLisibilite, type FormatId, type Retouche, type Retouches } from "@/lib/studio/scene"
import { modele, sceneDuProjet, ecransDu, jourEcrit, elementsDuFormat } from "@/lib/studio/modeles"
import { rangeesDeLaPlanche } from "@/lib/studio/planche"
import { EnSituation, largeurDuVisuel } from "./EnSituation"
import { photoAAttester, SUPPORTS_PAR_FORMAT } from "@/lib/studio/projets"
import { blocageDeLaCreation, estPassee, etiquetteDEtat, formatsDansLOrdre, motsDuPartage, nomDuFormat } from "@/lib/studio/parcours"
import { titreDuProjet } from "@/lib/studio/titres"
import { faitsRenommes } from "@/lib/studio/gestion"
import { commandeDe, estUnChamp, memeGeste, memeSaisie, retoucheApres } from "@/lib/studio/raccourcis"
import { GererLaCreation, type GestesDeGestion } from "../GererLaCreation"
import { faitsEnSerie } from "@/lib/studio/serie"
import { DecisionsDuProjet } from "./DecisionsDuProjet"
import { LegendeDuProjet } from "./LegendeDuProjet"
import { PanneauPublier } from "./PanneauPublier"
import { LienGeste } from "./LienGeste"
import { AideDeLOnglet, EtapeSuivante } from "./AideDeLOnglet"

/** C3 : le bandeau « pour commencer » a été refermé sur ce navigateur. */
const CLE_DU_GUIDE = "studio:guide-vu"
import { legendeFinale } from "@/lib/studio/legendePerso"
import { PanneauStyle } from "./PanneauStyle"
import { rappelIcs } from "@/lib/studio/agenda"
import type { Identite } from "@/lib/studio/identite"
import type { Usage } from "@/lib/studio/changements"
import { libelleDuChamp, rangees, resteDuChamp } from "@/lib/studio/champs"
import { POLICES_APERCU } from "../polices"
import { declarerAlcool, prevoirLaStory, genererExport, marquerSupport, trancherConflit, changerModeleDuProjet, choisirPhotoEtQr, lienDeRelecture, type EtatProjetVu } from "../actions"
import { useSauvegardeAuto } from "./useSauvegardeAuto"
import { useFichiers, usePreparationAuto } from "./useFichiers"

/** I1 : le panneau que commandent les onglets. */
const PANNEAU_STUDIO = "studio-panneau"

export type ProjetInitial = {
  id: string; usage: Usage; modele_id: string; identite: Identite; faits: Record<string, string>
  conflits: { champ: string; studio: string; site: string }[]; alertes: string[]; retouches: Retouches
  version: number; etat: string; source_type: string; actif: boolean; /** v541 : essai — aperçu et fichiers en filigrane (lib/studio/acces). */ essai?: boolean
  /** v543 : le compte Instagram relié et ce qui est déjà parti pour cette version (« support-écran ») ; null = publication directe fermée ou aucun compte. */
  instagram?: { nom: string; publiees: string[] } | null
  a_confirmer: string[]; alcool: boolean; relu_version: number | null
}
export type ExportVu = { format: FormatId; ecran: number; version: number; statut: string; fichier: string | null; erreur: string | null; telecharge_le?: string | null }
export type SupportVu = { support: string; statut: string; version_publiee: number | null; a_relire: boolean; echeance: string | null }
/** Ce que la page du projet offre : ses photos publiées, son adresse, l'état de son QR. */
export type PageVue = { titre: string; photos: string[]; lien: string | null; publiee: boolean; suivi: boolean; qrAJour: boolean }

/** Ce que l'éditeur tient et que « Annuler » sait défaire : textes, retouches, et le style (v523). */
type Etat = { faits: Record<string, string>; retouches: Retouches; modele_id?: string }
const etatDe = (p: { faits: Record<string, string>; retouches: Retouches; modele_id: string }): Etat => ({ faits: p.faits, retouches: p.retouches, modele_id: p.modele_id })

const MUTED = "var(--muted)"
export function EditeurStudio({ peutSupprimer = true, projet: depart, exports: exportsDepart, supports, page = null, aujourdhui = "", ecartsPublies = {}, affiche = null, qrAffiche = null, importDePhoto, gestesDeGestion, gesteInstagram }: { /** K2 : le QR propre à l'affiche, quand le fichier A4 le porte — l'aperçu montre le même. */ qrAffiche?: string | null; /** v622 (E7) : propriétaire ou administrateur — le seul qui voit « Supprimer ». */ peutSupprimer?: boolean; /** v543 : double du geste de publication, au banc d'essai. */ gesteInstagram?: import("./PublierSurInstagram").GesteDePublication; /** v539 : « Cette affiche a son propre QR : N scans… », écrit par le serveur. */ affiche?: string | null; /** Double de l'import de photo, au banc d'essai. */ importDePhoto?: import("./importerPhoto").ImportDePhoto; /** Double des gestes de gestion (renommer, supprimer, versions), au banc d'essai. */ gestesDeGestion?: GestesDeGestion; projet: ProjetInitial; exports: ExportVu[]; supports: SupportVu[]; page?: PageVue | null; /** P1.4 : par support diffusé puis changé, ce qui a bougé depuis. */ ecartsPublies?: Record<string, string[]>; /** Jour du commerce, décidé au rendu serveur. */ aujourdhui?: string }) {
  const toast = useToast()
  const router = useRouter()
  const mobile = useIsMobile(860)
  const m = modele(depart.modele_id, depart.usage)!
  const [serveur, setServeur] = useState<EtatProjetVu>({ version: depart.version, faits: depart.faits, retouches: depart.retouches, etat: depart.etat, conflits: depart.conflits, modele_id: depart.modele_id, a_confirmer: depart.a_confirmer, alcool: depart.alcool, relu_version: depart.relu_version, alertes: depart.alertes })
  const [local, setLocal] = useState<Etat>(etatDe(depart))
  const [passe, setPasse] = useState<Etat[]>([])
  const [futur, setFutur] = useState<Etat[]>([])
  const [format, setFormat] = useState<FormatId>(formatsDansLOrdre(m.formats)[0])
  const [ecranVu, setEcranVu] = useState(1)
  const [panneau, setPanneau] = useState<"publier" | "texte" | "mise_en_page">("publier")
  const [selection, setSelection] = useState<string | null>(null)
  const [fines, setFines] = useState(false)
  // Les bandes qu'Instagram recouvre (pseudo, barre de réponse) : visibles à la demande.
  const [zones, setZones] = useState(false)
  // Partage direct du fichier (feuille de partage du téléphone → Instagram, WhatsApp…).
  const [partageable, setPartageable] = useState(false)
  useEffect(() => {
    try { setPartageable(typeof navigator !== "undefined" && !!navigator.canShare && navigator.canShare({ files: [new File([""], "t.png", { type: "image/png" })] })) } catch { setPartageable(false) }
  }, [])
  const [enCours, setEnCours] = useState<string | null>(null)
  const [refus, setRefus] = useState("")
  const [brouillon, setBrouillon] = useState<Etat | null>(null)
  const [versModele, setVersModele] = useState<string | null>(null)
  // P0.1 : la photo choisie attend l'attestation de droits avant d'entrer dans la création.
  const [photoProposee, setPhotoProposee] = useState<string | null>(null)
  // P1.2 : partage impossible sur cet appareil → on dit quoi faire, sous le fichier concerné.
  const [repliPartage, setRepliPartage] = useState<string | null>(null)
  // UX §4 : un fichier récupéré (téléchargé ou partagé) fait passer « C'est publié » au premier plan.
  const [recuperes, setRecuperes] = useState<Set<string>>(() => new Set())
  // Par VERSION : le fichier d'avant une correction ne compte pas pour la nouvelle.
  const recuperer = (f: FormatId, n: number) => setRecuperes(x => new Set(x).add(`${serveur.version}-${f}-${n}`))
  const [agrandi, setAgrandi] = useState(false)
  // L1 : tous les visuels d'un coup, à la même hauteur.
  const [planche, setPlanche] = useState(false)
  // L2 : le visuel agrandi, en situation (téléphone, fil, mur, écran) ou nu.
  const [enSituation, setEnSituation] = useState(false)
  // L6 : le visuel agrandi se zoome (1×, 2×, 3×), et se défile dans sa fenêtre.
  const [zoom, setZoom] = useState(1)
  // L3 : pendant l'essai d'un style, les deux côte à côte sur la même annonce.
  const [comparer, setComparer] = useState(false)
  // L10 : le lien à relire, une fois demandé (montré si ni le partage ni la copie n'ont abouti).
  const [lienARelire, setLienARelire] = useState<string | null>(null)
  async function envoyerARelire() {
    if (enCours) return
    setEnCours("relire")
    const r = await lienDeRelecture(depart.id).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
    const texte = `Tu peux relire « ${titre} » avant que je publie ?`
    try {
      if (typeof navigator.share === "function") { await navigator.share({ title: titre, text: texte, url: r.lien }); return }
    } catch (e) { if ((e as { name?: string })?.name === "AbortError") return }
    try { await navigator.clipboard.writeText(r.lien); toast.success(`Lien copié : valable ${r.jours} jours, sans compte.`); setLienARelire(null) }
    catch { setLienARelire(r.lien) }
  }
  // P2.2 : « Prévoir pour… » ouvert, et le jour en cours de choix.
  const [prevoir, setPrevoir] = useState(false)
  const [jourPrevu, setJourPrevu] = useState("")
  const cleBrouillon = `qrowg-studio-brouillon-${depart.id}`
  // Largeur d'écran mesurée après montage (jamais pendant le rendu : l'hydratation divergerait).
  const [ecran, setEcran] = useState(390)
  const [hauteur, setHauteur] = useState(760)
  useEffect(() => { const lire = () => { setEcran(window.innerWidth); setHauteur(window.innerHeight) }; lire(); window.addEventListener("resize", lire); return () => window.removeEventListener("resize", lire) }, [])
  // Mesure seulement : arrivé par le raccourci « À faire » ? Transmis aux téléchargements, rien d'autre.
  const [depuis, setDepuis] = useState("")
  useEffect(() => { if (new URLSearchParams(window.location.search).get("depuis") === "afaire") setDepuis("&depuis=afaire") }, [])
  // P1.1 : « À faire » ouvre la création SUR ce qui bloque (?ouvrir=date|alcool|photo|conflit|retrait|echec)
  // ou sur le support à publier (?ouvrir=format:rappel) : la ligne est dépliée, montrée, son bouton a le focus.
  useEffect(() => {
    const cible = new URLSearchParams(window.location.search).get("ouvrir")
    if (!cible) return
    if (cible.startsWith("format:")) {
      const f = cible.slice(7) as FormatId
      if (!m.formats.includes(f)) return
      setFormat(f); setPanneau("publier")
    } else if (cible === "echec") setPanneau("publier")
    allerA(cible)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Mène à une rangée (data-cible) : son volet ouvert, montrée au centre, le focus sur
  // son action principale (sinon son premier bouton actif) — sans ouvrir de clavier.
  function allerA(cible: string) {
    let n = 0
    const viser = () => {
      const el = document.querySelector<HTMLElement>(`[data-cible="${CSS.escape(cible)}"]`)
      if (!el) { if (++n < 10) requestAnimationFrame(viser); return }
      const d = el.closest("details"); if (d) d.open = true
      el.scrollIntoView({ block: "center" })
      ;(el.querySelector<HTMLElement>("[data-action-principale]") ?? el.querySelector<HTMLElement>("button:not([disabled]), a[href]"))?.focus({ preventScroll: true })
    }
    requestAnimationFrame(viser)
  }
  // Clavier du téléphone ouvert (la zone visible rétrécit) : la barre collante s'efface,
  // elle couvrirait le champ en cours de saisie ; elle revient clavier fermé.
  const [clavier, setClavier] = useState(false)
  // C3 : la première visite dit quoi faire, en trois temps ; refermé, le bandeau ne revient plus (mémoire du navigateur).
  const [guide, setGuide] = useState(false)
  useEffect(() => { if (depart.actif && !lireJson(CLE_DU_GUIDE, false)) setGuide(true) }, [depart.actif])
  const fermerLeGuide = () => { setGuide(false); ecrireJson(CLE_DU_GUIDE, true) }
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const lire = () => setClavier(vv.height < window.innerHeight * 0.75)
    lire(); vv.addEventListener("resize", lire)
    return () => vv.removeEventListener("resize", lire)
  }, [])
  // Les fichiers produits ailleurs (publication, autre onglet) arrivent par un rafraîchissement.

  const modeleCourant = modele(serveur.modele_id, depart.usage) ?? m
  // Un style essayé se voit tout de suite dans l'aperçu, avant de le prendre.
  const modeleVu = (versModele && modele(versModele, depart.usage)) || modeleCourant
  // Enregistrement automatique (v523) : voir useSauvegardeAuto.
  const { enregistrer, modifie, sauvegarde, enEchec: nonEnregistre, partirApres, enDepart } = useSauvegardeAuto({
    projetId: depart.id, local, serveur, actif: depart.actif, suspendu: !!versModele,
    onEnvoi: (enCoursMaintenant, manuel) => { if (enCoursMaintenant) setRefus(""); if (manuel) setEnCours(enCoursMaintenant ? "enregistrer" : null) },
    // Conflit : la version distante est restituée ; le travail local reste récupérable.
    onRefus: (phrase, envoye, conflit) => { setRefus(phrase); if (conflit) { setBrouillon(envoye); setServeur(conflit); setLocal(etatDe(conflit)) } },
    onAccepte: (projet, cleEnvoyee, manuel) => {
      setServeur(projet); setBrouillon(null)
      setLocal(l => JSON.stringify(l) === cleEnvoyee ? etatDe(projet) : l)
      if (manuel) toast.success("Enregistré") // C5 : le numéro de version reste dans « Versions… »
      router.refresh()
    },
  })
  // D6 : clavier ouvert, la barre du bas — où se lit l'état — est effacée, et l'alerte de refus est en haut, hors
  // de vue. Un refus ou un échec d'enregistrement se dit alors aussi par un toast, lisible par-dessus le clavier.
  useEffect(() => { if (clavier && refus) toast.error(refus) }, [clavier, refus]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (clavier && nonEnregistre && !refus) toast.error("Non enregistré : le Studio réessaie seul dès que le réseau répond.") }, [clavier && nonEnregistre]) // eslint-disable-line react-hooks/exhaustive-deps
  const ecrans = ecransDu(modeleVu, format, local.faits)
  const ecranCourant = Math.min(ecranVu, ecrans)
  // K2 : l'aperçu de l'affiche porte le QR que portera le fichier (celui du tirage), pas celui de la page.
  const faitsVus = useMemo(() => (format === "a4" && qrAffiche && local.faits.qr ? { ...local.faits, qr: qrAffiche } : local.faits), [format, qrAffiche, local.faits])
  const scene = useMemo(() => sceneDuProjet(modeleVu, format, faitsVus, depart.identite, versModele ? {} : local.retouches, { ecran: ecranCourant, aConfirmer: serveur.a_confirmer }), [modeleVu, versModele, format, local, faitsVus, depart.identite, ecranCourant, serveur.a_confirmer])
  // v541 : en essai, l'aperçu porte le filigrane du fichier (même fonction que le serveur).
  const sceneVue = useMemo(() => (depart.essai ? avecFiligrane(scene) : scene), [scene, depart.essai])
  // H6 : les conseils de lisibilité suivent les contrôles (ils ne bloquent rien).
  const alertes = useMemo(() => [...controlesDeScene(scene), ...conseilsDeLisibilite(scene)], [scene])
  const texteLegende = legendeFinale(depart.usage, local.faits, serveur.a_confirmer).texte

  // Brouillon local récupérable (onglet fermé, conflit d'édition). Il est LU
  // avant que l'écriture ne s'arme : au montage, rien n'est encore modifié, et
  // l'écriture l'effaçait avant qu'on ait pu le proposer.
  const brouillonLu = useRef(false)
  useEffect(() => {
    const b = lireJson<Etat | null>(cleBrouillon, null)
    if (b && typeof b === "object" && b.faits && b.retouches) setBrouillon(b)
    brouillonLu.current = true
  }, [cleBrouillon])
  useEffect(() => {
    if (!brouillonLu.current) return
    if (modifie) ecrireJson(cleBrouillon, local)
    else if (!brouillon) oublier(cleBrouillon)
  }, [local, modifie, cleBrouillon, brouillon])
  useEffect(() => {
    const avant = (e: BeforeUnloadEvent) => { if (modifie) { e.preventDefault(); e.returnValue = "" } }
    window.addEventListener("beforeunload", avant)
    return () => window.removeEventListener("beforeunload", avant)
  }, [modifie])

  /** La saisie en cours (v610) : les frappes d'un même champ, sans pause, font un seul cran d'« Annuler ». */
  const derniereSaisie = useRef<{ id: string; t: number } | null>(null)
  function changer(suivant: Etat, champ?: string) {
    const t = Date.now()
    const suite = !!champ && memeSaisie(derniereSaisie.current, champ, t)
    derniereSaisie.current = champ ? { id: champ, t } : null
    if (!suite) setPasse(p => [...p.slice(-49), local])
    setFutur([])
    setLocal(suivant)
  }
  /** Un changement que le serveur vient d'écrire (style, photo, QR, fond…) entre aussi dans l'historique. */
  const dansLHistoire = () => { derniereSaisie.current = null; setPasse(p => [...p.slice(-49), local]); setFutur([]) }
  const annuler = () => { const p = passe[passe.length - 1]; if (!p) return; derniereSaisie.current = null; setFutur(f => [local, ...f]); setPasse(passe.slice(0, -1)); setLocal(p) }
  const retablir = () => { const f = futur[0]; if (!f) return; derniereSaisie.current = null; setPasse(p => [...p, local]); setFutur(futur.slice(1)); setLocal(f) }

  const retoucheCourante: Retouche = (selection && local.retouches[format]?.[selection]) || {}
  function retoucher(r: Partial<Retouche> | null) {
    if (!selection) return
    const parFormat = { ...(local.retouches[format] ?? {}) }
    if (r === null) delete parFormat[selection]
    else parFormat[selection] = { ...retoucheCourante, ...r }
    changer({ ...local, retouches: { ...local.retouches, [format]: parFormat } })
  }

  /** Un geste sur l'aperçu : son premier mouvement entre dans l'historique, les suivants le prolongent. */
  function retoucherDuDoigt(id: string, r: Retouche, debut: boolean) {
    const suivant = { ...local, retouches: { ...local.retouches, [format]: { ...(local.retouches[format] ?? {}), [id]: r } } }
    if (debut) changer(suivant); else setLocal(suivant)
  }


  // Raccourcis clavier (v528) : Ctrl+S, Ctrl+Z, Ctrl+Maj+Z ; sur l'élément choisi, les flèches
  // le déplacent (Maj : plus vite), + et − changent sa taille, Échap le lâche. Voir raccourcis.ts.
  const dernierGeste = useRef<{ id: string; quoi: string; t: number } | null>(null)
  const surTouche = useRef<(e: KeyboardEvent) => void>(() => {})
  surTouche.current = e => {
    const c = commandeDe({ key: e.key, ctrl: e.ctrlKey, meta: e.metaKey, shift: e.shiftKey, alt: e.altKey, dansUnChamp: estUnChamp(document.activeElement), fenetreOuverte: uneFenetreEstOuverte(), selection: !!selection && !versModele && panneau === "mise_en_page" })
    if (!c) return
    e.preventDefault()
    if (c.quoi === "enregistrer") { if (modifie && depart.actif) void enregistrer() }
    else if (c.quoi === "annuler") annuler()
    else if (c.quoi === "retablir") retablir()
    else if (c.quoi === "lacher") setSelection(null)
    else if (selection) {
      const pose = scene.elements.find(x => x.id === selection)
      const t = Date.now()
      retoucherDuDoigt(selection, retoucheApres(local.retouches[format]?.[selection] ?? {}, c, FORMATS[format], pose?.genre === "photo" ? { w: pose.w, h: pose.h } : undefined), !memeGeste(dernierGeste.current, selection, c.quoi, t))
      dernierGeste.current = { id: selection, quoi: c.quoi, t }
    }
  }
  useEffect(() => { const f = (e: KeyboardEvent) => surTouche.current(e); window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f) }, [])

  // Les fichiers : un par un, tous d'un coup, ou tout seuls (v524) — voir useFichiers.
  const { exports, prepa, pause, produire, preparer } = useFichiers({ projetId: depart.id, exportsDepart, version: serveur.version, toast, onEnCours: setEnCours })
  const relancerTout = () => preparer(exports.filter(x => x.statut === "echec" && x.version === serveur.version).map(x => ({ f: x.format, n: x.ecran ?? 1 })), { relancer: true })

  // UN GESTE À LA FOIS (v604) : sans attente, deux touchers envoyaient deux fois la même décision.
  const gesteEnVol = useRef(false)
  async function trancher(champ: string, choix: "studio" | "site") {
    if (gesteEnVol.current) return
    gesteEnVol.current = true; setEnCours(`conflit-${champ}-${choix}`)
    const r = await trancherConflit(depart.id, serveur.version, champ, choix).catch(() => null)
    gesteEnVol.current = false; setEnCours(null)
    if (!r || !r.ok) { toast.error(r?.phrase ?? PHRASE_SANS_REPONSE); return }
    setServeur(r.projet); setLocal(etatDe(r.projet))
  }

  async function support(s: string, statut: "publie" | "ecarte" | "a_faire") {
    // La version VUE part avec la déclaration : si la création a changé entre-temps, le serveur refuse.
    if (gesteEnVol.current) return
    gesteEnVol.current = true; setEnCours(`support-${s}-${statut}`)
    const r = await marquerSupport(depart.id, s, statut, statut === "publie" ? serveur.version : undefined).catch(() => null)
    gesteEnVol.current = false; setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
    router.refresh()
  }

  async function prevoirStory(jour: string | null) {
    setEnCours("prevoir")
    const r = await prevoirLaStory(depart.id, jour).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
    setPrevoir(false)
    toast.success(jour ? `Story prévue le ${jourEcrit(jour)}` : "Jour retiré")
    router.refresh()
  }

  // DIRE CE QUE LA DÉCLARATION ENTRAÎNE (v614) : elle agissait au premier clic et ne se retire pas.
  const [questionAlcool, setQuestionAlcool] = useState(false)
  async function declarer() {
    setEnCours("alcool")
    const r = await declarerAlcool(depart.id, serveur.version).catch(() => null)
    setEnCours(null)
    setQuestionAlcool(false)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
    maj(r.projet)
    toast.success("Mention sanitaire ajoutée : relisez cette version")
  }

  async function confirmerModele(): Promise<boolean> {
    if (!versModele || gesteEnVol.current) return false
    // LE TEXTE EN ATTENTE SURVIT AU STYLE (v609). Pendant l'essai d'un style l'enregistrement est suspendu, mais
    // l'onglet Texte reste ouvert : ce qu'on y tapait était remplacé par l'état du serveur au moment de prendre le
    // style. Le texte modifié est gardé ; il part à l'enregistrement suivant, sur la nouvelle version.
    const texteEnAttente = JSON.stringify(local.faits) !== JSON.stringify(serveur.faits)
    gesteEnVol.current = true; setEnCours("modele")
    const r = await changerModeleDuProjet(depart.id, serveur.version, versModele).catch(() => null)
    gesteEnVol.current = false; setEnCours(null)
    setVersModele(null)
    if (!r || !r.ok) { toast.error(r?.phrase ?? PHRASE_SANS_REPONSE); return false }
    dansLHistoire()
    setServeur(r.projet); setLocal(l => (texteEnAttente ? { ...etatDe(r.projet), faits: l.faits } : etatDe(r.projet)))
    return true
  }

  // L'ESSAI D'UN STYLE NE QUITTE PAS L'ONGLET STYLE (v613). Ouvert, il colorait le grand aperçu de « Publier »
  // pendant que les fichiers restaient dans l'ancien style. Quitter l'onglet pose la question ; tout autre
  // chemin vers un autre onglet (« Corriger », « Résoudre ») clôt l'essai sans rien changer.
  const [questionDuStyle, setQuestionDuStyle] = useState<"publier" | "texte" | null>(null)
  function changerDOnglet(v: typeof panneau) {
    if (versModele && v !== "mise_en_page") { setQuestionDuStyle(v); return }
    setPanneau(v)
  }
  async function trancherLeStyle(prendre: boolean) {
    const vers = questionDuStyle
    if (!vers) return
    if (prendre && !(await confirmerModele())) { setQuestionDuStyle(null); return }
    if (!prendre) setVersModele(null)
    setQuestionDuStyle(null); setPanneau(vers)
  }
  // I7 : la sélection ne survit pas à l'onglet — les flèches déplaçaient un élément qu'on ne voyait plus.
  useEffect(() => { if (panneau !== "mise_en_page") { setVersModele(null); setSelection(null) } }, [panneau])

  const exportDe = (f: FormatId, n = 1) => exports.find(x => x.format === f && x.version === serveur.version && (x.ecran ?? 1) === n)
  const titre = titreDuProjet({ usage: depart.usage, faits: local.faits })
  const maj = (p: EtatProjetVu) => { setServeur(p); setLocal(etatDe(p)); router.refresh() }
  // Gérer la création (v527) : le nom ne passe pas par l'enregistrement — il se pose des deux côtés à la fois.
  const [gestion, setGestion] = useState(false)
  const fenetreDeGestion = gestion && (
    <GererLaCreation gestes={gestesDeGestion} actif={depart.actif} peutSupprimer={peutSupprimer} onFermer={() => setGestion(false)}
      creation={{ id: depart.id, usage: depart.usage, faits: serveur.faits, version: serveur.version, modele_id: serveur.modele_id, retouches: serveur.retouches, identite: depart.identite, sourceType: depart.source_type }}
      onRenomme={n => { setServeur(s => ({ ...s, faits: faitsRenommes(s.faits, n) })); setLocal(l => ({ ...l, faits: faitsRenommes(l.faits, n) })); toast.success(n ? "Annonce renommée" : "Nom automatique repris"); router.refresh() }}
      onDuplique={id => router.push(`/dashboard/studio/${id}`)}
      onSupprime={() => { toast.success("Annonce supprimée"); router.push("/dashboard/studio") }}
      onSerie={oui => { const f = (x: Record<string, string>) => faitsEnSerie(x, oui); setServeur(s => ({ ...s, faits: f(s.faits) })); setLocal(l => ({ ...l, faits: f(l.faits) })); toast.success(oui ? "Elle reviendra chaque semaine" : "Série arrêtée") }}
      retour={{ empeche: modifie || sauvegarde ? "Vos dernières modifications ne sont pas encore enregistrées : attendez un instant." : undefined, onRevenu: p => { maj(p); toast.success("L'ancienne version est reprise") } }} />
  )
  // Passée : sa date est derrière nous (celle ENREGISTRÉE, pas le brouillon).
  // Plus rien à confirmer ni à publier ; les fichiers restent téléchargeables.
  const passee = estPassee(depart.usage, serveur.faits, aujourdhui)
  const etat = etiquetteDEtat(serveur.etat, serveur.a_confirmer, { passee })
  // Sur téléphone, l'aperçu tient en entier dans ~46 % de la hauteur : les réglages restent à portée de pouce.
  // Sur ordinateur, il tient dans la fenêtre (il reste collé pendant qu'on fait défiler le panneau).
  // UX §4 : sur téléphone, l'aperçu est COMPACT (≈ 30 % de la hauteur) pour ne pas repousser le premier
  // geste de publication ; « Agrandir l'aperçu » montre le visuel entier. Dans Style, on touche les éléments : plus grand.
  const largeurApercu = mobile
    ? Math.max(120, Math.floor(Math.min(340, ecran - 32, (hauteur * (panneau === "mise_en_page" ? 0.46 : 0.3) * FORMATS[format].w) / FORMATS[format].h)))
    : Math.floor(Math.min(format === "paysage" ? 620 : format === "post" || format === "a4" || format === "carre" ? 420 : 340, ((hauteur - 140) * FORMATS[format].w) / FORMATS[format].h))
  const bloquantsDe = (f: FormatId, n: number) => modifie ? [] : controlesDeScene(sceneDuProjet(modeleCourant, f, serveur.faits, depart.identite, serveur.retouches, { ecran: n, aConfirmer: serveur.a_confirmer }))
    .filter(a => a.niveau === "bloquant").map(a => a.phrase)
  const elementsEditables = elementsDuFormat(modeleCourant, format, local.faits).filter(e => (e.genre === "texte" || e.genre === "photo" || e.genre === "qr" || e.genre === "dessin") && !e.verrouille)
  const accepteUnePhoto = [false, true].some(photo => modeleCourant.formats.some(f => modeleCourant.disposition(f, undefined, { photo }).some(e => e.genre === "photo")))

  async function photoEtQr(choix: { photo?: string; qr?: boolean; papier?: "clair" | ""; couleurs?: "page" | ""; attestation?: boolean; logo?: boolean }) {
    setEnCours("photo-qr")
    const r = await choisirPhotoEtQr(depart.id, serveur.version, choix).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
    if (choix.photo !== undefined) setPhotoProposee(null)
    dansLHistoire()
    maj(r.projet)
  }

  // ── Panneaux ───────────────────────────────────────────────────────────────
  // Les champs secondaires (signature, mention) se replient : ils sont repris de
  // la page et changent rarement. Les champs de l'annonce restent devant.
  const SECONDAIRES = new Set(["nom", "adresse", "instagram", "mention"])
  const champ = (c: (typeof modeleCourant.champs)[number]) => {
    // v837 (audit) : une date fait toujours 10 signes — « Limite atteinte : 10 signes » s'affichait sous chaque date remplie.
    const valeur = local.faits[c.id] ?? "", reste = c.type === "date" ? null : resteDuChamp(valeur, c.max)
    const props = { "data-champ": c.id, label: libelleDuChamp(c), hint: reste ? (c.aide ? <>{c.aide} <b data-reste style={{ fontWeight: 600 }}>{reste}</b></> : <b data-reste style={{ fontWeight: 600 }}>{reste}</b>) : c.aide, value: valeur, maxLength: c.max, readOnly: !depart.actif, onChange: (e: { target: { value: string } }) => changer({ ...local, faits: { ...local.faits, [c.id]: e.target.value } }, c.id) }
    return c.type === "long" ? <Textarea key={c.id} {...props} rows={3} /> : <Input key={c.id} {...props} type={c.type === "date" ? "date" : "text"} />
  }
  // v848 : un ancien champ vide ne se montre plus (« Message » fondu dans « Texte sous le titre »).
  const champsVus = modeleCourant.champs.filter(c => !c.ancien || !!String(local.faits[c.id] ?? "").trim())
  const secondaires = champsVus.filter(c => SECONDAIRES.has(c.id))
  const secondaireEnConflit = serveur.conflits.some(c => SECONDAIRES.has(c.champ))
  const texte = (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {depart.usage === "programme" && (
        <p role="note" className="qd-carte" style={{ margin: 0, padding: "10px 12px", fontSize: 13 }}>
          Les soirées viennent de votre page : modifiez-la puis publiez, le programme suit.
        </p>
      )}
      {rangees(champsVus.filter(c => !SECONDAIRES.has(c.id))).map(r => Array.isArray(r)
        ? <div key={r[0].id} data-rangee style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 104px", gap: 8, alignItems: "start" }}>{champ(r[0])}{champ(r[1])}</div>
        : champ(r))}
      {/* P0.1 : le repérage peut manquer (photo de bouteilles, nom de cocktail inconnu) ; la déclaration ne se retire pas. */}
      {/* v841 : alcool repéré, la mention est déjà sur l'aperçu — le bouton « concerne de l'alcool » laissait croire le contraire. */}
      {!serveur.alcool && !(local.faits.mention ?? "").trim() && modeleCourant.champs.some(c => c.id === "mention") && (
        <Button size="sm" variant="ghost" disabled={modifie || !depart.actif} onClick={() => setQuestionAlcool(true)} aria-haspopup="dialog">Cette annonce concerne de l&apos;alcool</Button>
      )}
      {/* v838 : la déclaration ne se retire pas ; le bouton disparaissait sans trace — l'état se lit. */}
      {(serveur.alcool || !!(local.faits.mention ?? "").trim()) && modeleCourant.champs.some(c => c.id === "mention") && (
        <p role="note" data-alcool-declare style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>
          <span aria-hidden="true" style={{ color: "var(--success, #3fb950)" }}>✓ </span>Annonce liée à l&apos;alcool : la mention sanitaire figure sur les visuels et dans la légende.
        </p>
      )}
      {secondaires.length > 0 && (
        <details open={secondaireEnConflit} style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
          <summary className="studio-pli" style={{ cursor: "pointer", fontSize: 14, fontWeight: 600, padding: "12px 0" }}>Signature{secondaires.some(c => c.id === "mention") ? " et mention sanitaire" : ""}</summary>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>{secondaires.map(champ)}</div>
        </details>
      )}
    </div>
  )

  const miseEnPage = (
    <PanneauStyle usage={depart.usage} actif={depart.actif} identite={depart.identite} page={page} faits={serveur.faits} modeleId={modeleCourant.id} modeleCourant={modeleCourant} modifie={modifie} nonEnregistre={nonEnregistre}
      format={format} onFormat={f => { setFormat(f); setSelection(null) }} versModele={versModele} onVersModele={setVersModele} confirmerModele={confirmerModele} modeleEnCours={enCours === "modele"}
      enCoursPhotoQr={enCours === "photo-qr"} photoEtQr={photoEtQr} importDePhoto={importDePhoto} accepteUnePhoto={accepteUnePhoto} photoProposee={photoProposee} onPhotoProposee={setPhotoProposee}
      fines={fines} onFines={setFines} elements={elementsEditables} selection={selection} onSelection={setSelection}
      retouches={local.retouches} retoucheCourante={retoucheCourante} retoucher={retoucher} onRetouches={r => changer({ ...local, retouches: r })} faitsLocaux={local.faits} onFaits={faits => changer({ ...local, faits })} />
  )

  // Publier : une ligne par support, son fichier dessous — télécharger puis dire « c'est publié ».
  const formatsVus = formatsDansLOrdre(modeleCourant.formats)
  const supportDe = (f: FormatId) => supports.find(s => s.support === SUPPORTS_PAR_FORMAT[f])
  const enEchec = exports.filter(x => x.statut === "echec" && x.version === serveur.version)
  // Avancement : ce qui reste à diffuser, sans compter ce qu'on a choisi de ne pas publier.
  const suivis = formatsVus.map(supportDe).filter((x): x is SupportVu => !!x && x.statut !== "ecarte")
  const publies = suivis.filter(x => x.statut === "publie" && !x.a_relire).length
  const attendus = formatsVus.reduce((n, f) => n + ecransDu(modeleCourant, f, serveur.faits), 0)
  const prets = exports.filter(x => x.statut === "pret" && x.version === serveur.version).length
  // Jamais produits (ni prêts, ni en cours, ni en échec — l'échec a son « Relancer ») et sans alerte bloquante.
  // Retirée de la page ou mise de côté : rien ne se prépare (le serveur le refuse aussi).
  const plusAnnoncee = serveur.etat === "source_annulee" || serveur.etat === "ecarte"
  const manquants = modifie || plusAnnoncee ? [] : formatsVus.flatMap(f => Array.from({ length: ecransDu(modeleCourant, f, serveur.faits) }, (_, k) => ({ f, n: k + 1 })))
    .filter(({ f, n }) => !exportDe(f, n) && bloquantsDe(f, n).length === 0)
  const preparerManquants = () => preparer(manquants)
  // Tout seuls : onglet « Publier » ouvert, création enregistrée, rien d'autre en route.
  usePreparationAuto({ manquants, version: serveur.version, preparer, permis: depart.actif && panneau === "publier" && !modifie && !sauvegarde && !enCours && !passee })
  // P1.7 : le numéro de version ne parle que s'il y a eu un avant (déjà publié, ou à relire).
  const bloque = serveur.etat === "a_confirmer" || serveur.etat === "a_relire" || serveur.etat === "conflit" || serveur.etat === "source_annulee" || photoAAttester(serveur.faits)
  // Cahier du 11 déc. (§1) : le geste qui rouvre les fichiers, posé là où l'on voulait
  // télécharger. Réglé, on passe au point suivant ; plus rien, retour au support d'où l'on venait.
  const blocage = passee ? null : blocageDeLaCreation({ etat: serveur.etat, aConfirmer: serveur.a_confirmer, version: serveur.version, photoAAttester: photoAAttester(serveur.faits), usage: depart.usage })
  const retourA = useRef<FormatId | null>(null)
  const resoudre = () => { if (!blocage) return; retourA.current = format; allerA(blocage.cible) }
  const cibleDuBlocage = blocage?.cible ?? ""
  useEffect(() => {
    const f = retourA.current
    if (!f) return
    if (cibleDuBlocage) { allerA(cibleDuBlocage); return }
    retourA.current = null
    setPanneau("publier"); setFormat(f); setSelection(null)
    allerA(`format:${f}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cibleDuBlocage, serveur.version])
  // Feuille de partage du téléphone, fichier joint ; la légende part dans le presse-papiers
  // (Instagram n'accepte pas de texte avec une image partagée).
  const fichierDe = (f: FormatId, b: Blob) => {
    const ext = FORMATS[f].sortie === "pdf" ? "pdf" : "png"
    return new File([b], `${nomDuFormat(f).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${ext}`, { type: b.type || (ext === "pdf" ? "application/pdf" : "image/png") })
  }
  // D4 : les fichiers prêts du format affiché, pris d'avance (sans être comptés) quand on peut partager. Sur iPhone,
  // la feuille de partage n'accepte que l'autorisation d'un toucher RÉCENT : télécharger d'abord la faisait expirer.
  const prepartage = useRef(new Map<string, File>())
  const cleDuPartage = (f: FormatId, n: number) => `${f}-${n}-${serveur.version}`
  const ecransPrets = exports.filter(x => x.format === format && x.version === serveur.version && x.statut === "pret").map(x => x.ecran ?? 1).join(",")
  useEffect(() => {
    if (!partageable || panneau !== "publier" || bloque || !ecransPrets) return
    const a = attente()
    for (const n of ecransPrets.split(",").map(Number)) {
      const cle = cleDuPartage(format, n)
      if (prepartage.current.has(cle)) continue
      fetch(`/api/studio/fichier?projet=${depart.id}&format=${format}&version=${serveur.version}&ecran=${n}&precharge=1`)
        .then(r => (r.ok ? r.blob() : null)).then(a.siEncoreLa((b: Blob | null) => { if (b) prepartage.current.set(cle, fichierDe(format, b)) })).catch(() => {})
    }
    return a.abandonner
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partageable, panneau, bloque, format, ecransPrets, serveur.version])
  async function partager(f: FormatId, n: number) {
    setEnCours(`partage-${f}-${n}`); setRepliPartage(null)
    try {
      const pret = prepartage.current.get(cleDuPartage(f, n))
      const mots = motsDuPartage(f)
      let fichier: File
      if (pret) {
        // Rien n'est attendu avant la feuille : la légende part au presse-papiers en même temps, et le partage est
        // compté à part (sans renvoyer le fichier).
        fichier = pret
        if (mots.legende) navigator.clipboard?.writeText(texteLegende).catch(() => {})
        fetch(`/api/studio/fichier?projet=${depart.id}&format=${f}&version=${serveur.version}&ecran=${n}&via=partage&noter=1${depuis}`).catch(() => {})
      } else {
        const r = await fetch(`/api/studio/fichier?projet=${depart.id}&format=${f}&version=${serveur.version}&ecran=${n}&via=partage${depuis}`)
        if (!r.ok) throw new Error()
        fichier = fichierDe(f, await r.blob())
        if (mots.legende) await navigator.clipboard?.writeText(texteLegende).catch(() => {})
      }
      if (navigator.canShare && !navigator.canShare({ files: [fichier] })) throw new Error("fichiers")
      await navigator.share({ files: [fichier], title: titre })
      recuperer(f, n)
      toast.success(mots.reussi)
    } catch (e) {
      // Annulé par la personne : rien à dire. Sinon, le geste qui marche partout.
      if (!(e instanceof DOMException && e.name === "AbortError")) setRepliPartage(`${f}-${n}`)
    } finally { setEnCours(null) }
  }
  // « Me le rappeler » : l'agenda du téléphone sonne le jour J (fichier .ics fait ici, rien n'est envoyé).
  function rappelerDansLAgenda(jour: string, quoi: "rappel" | "annonce" = "rappel") {
    const ics = rappelIcs({ uid: `${depart.id}-${quoi}-${jour}`, titre, jour, annonce: quoi === "annonce", lien: `${location.origin}/dashboard/studio/${depart.id}?ouvrir=${encodeURIComponent(quoi === "annonce" ? "format:story" : "format:rappel")}`, maintenant: new Date() })
    if (!ics) { toast.error("Date illisible : corrigez-la dans l'onglet Texte."); return }
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }))
    const a = document.createElement("a")
    a.href = url; a.download = `${quoi}-${jour}.ics`
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success(quoi === "annonce" ? `Ouvrez le fichier : l'agenda vous préviendra le ${jourEcrit(jour)} à 11 h` : "Ouvrez le fichier : l'agenda vous préviendra le jour J à 11 h")
  }
  const publier = <PanneauPublier affiche={affiche} gesteInstagram={gesteInstagram} {...{ serveur, depart, enCours, modifie, nonEnregistre, passee, bloque, prepa, pause, plusAnnoncee, aujourdhui, publies, prets, suivis, manquants, blocage, support, setSelection, setPrevoir, setJourPrevu, setFormat, recuperer, produire, jourPrevu, format, exportDe, enEchec, depuis, resoudre, rappelerDansLAgenda, prevoirStory, partageable, modeleCourant, bloquantsDe, supports, supportDe, repliPartage, relancerTout, recuperes, prevoir, preparerManquants, photoEtQr, partager, formatsVus, ecartsPublies, attendus, exports }} legende={<LegendeDuProjet usage={depart.usage} faits={local.faits} aConfirmer={serveur.a_confirmer} alcool={serveur.alcool} modifiable={depart.actif && !passee} onChange={faits => changer({ ...local, faits })} />} />

  // Les formats, toujours dans le même ordre ; les écrans d'un programme à côté, pas dedans.
  // D5 : le format choisi est ramené en vue, et le bord qui cache encore des formats s'estompe.
  const rangeeDesFormats = useRef<HTMLDivElement>(null)
  const [bords, setBords] = useState({ gauche: false, droite: false })
  const mesurerLesBords = () => { const r = rangeeDesFormats.current; if (r) setBords(b => { const n = bordsCaches(r.scrollLeft, r.clientWidth, r.scrollWidth); return n.gauche === b.gauche && n.droite === b.droite ? b : n }) }
  useEffect(() => {
    rangeeDesFormats.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView?.({ block: "nearest", inline: "nearest" })
    mesurerLesBords()
    window.addEventListener("resize", mesurerLesBords)
    return () => window.removeEventListener("resize", mesurerLesBords)
  }, [format, formatsVus.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const choixFormat = (
    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "center", maxWidth: "100%" }}>
      <div role="tablist" aria-label="Format" ref={rangeeDesFormats} className="studio-formats" data-bord-gauche={bords.gauche || undefined} data-bord-droite={bords.droite || undefined} onScroll={mesurerLesBords} onKeyDown={auClavierDesOnglets(formatsVus, format, f => { setFormat(f as typeof format); setSelection(null) })} style={{ display: "flex", gap: 8, overflowX: "auto", maxWidth: "100%", padding: 2 }}>
        {formatsVus.map(f => (
          <Button key={f} role="tab" data-onglet-id={f} tabIndex={format === f || !formatsVus.includes(format) && f === formatsVus[0] ? 0 : -1} aria-selected={format === f} size="sm" variant={format === f ? "primary" : "ghost"} onClick={() => { setFormat(f); setSelection(null) }} style={{ flexShrink: 0 }}>{FORMATS[f].libelle}</Button>
        ))}
      </div>
      {ecrans > 1 && (
        <div role="group" aria-label="Écran" style={{ display: "flex", gap: 8 }}>
          {Array.from({ length: ecrans }, (_, i) => <Button key={i} size="sm" variant={ecranCourant === i + 1 ? "secondary" : "ghost"} aria-pressed={ecranCourant === i + 1} onClick={() => setEcranVu(i + 1)}>{`${i + 1}/${ecrans}`}</Button>)}
        </div>
      )}
    </div>
  )

  // D2 : toucher l'aperçu fait ce que promet l'onglet ouvert — Style retouche l'élément, Texte va à son champ,
  // Publier agrandit. Avant, tout toucher basculait sur Style et ouvrait les retouches : la page sautait.
  const toucherLApercu = (cible: HTMLElement | null) => {
    const el = cible?.closest("[data-element]")?.getAttribute("data-element") ?? null
    if (panneau === "mise_en_page") {
      if (el && elementsEditables.some(x => x.id === el)) { setSelection(el); setFines(true) } else if (!cible?.closest("[data-prise]")) setSelection(null) /* toucher à côté lâche l'élément (v528) */
      return
    }
    const id = panneau === "texte" && el ? (scene.elements.find(x => x.id === el) as { champ?: string } | undefined)?.champ ?? el : undefined
    const saisie = id ? document.querySelector<HTMLElement>(`[data-panneau-studio] [data-champ="${CSS.escape(id)}"]`) : null
    if (saisie) { const replie = saisie.closest("details"); if (replie) replie.open = true; saisie.focus(); return }
    setAgrandi(true)
  }

  const apercu = (
    <div data-apercu-studio style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, position: mobile ? undefined : "sticky", top: 16 }}>
      {choixFormat}
      <div
        {...carteCliquable(() => { if (panneau !== "mise_en_page") setAgrandi(true) })}
        aria-label={`Aperçu ${FORMATS[format].libelle} : ${titre}. ${panneau === "mise_en_page" ? "Retoucher ce format" : "Agrandir"}`}
        data-geste-apercu={panneau === "mise_en_page" ? "retoucher" : panneau === "texte" ? "aller-au-champ" : "agrandir"}
        onClick={e => toucherLApercu(e.target as HTMLElement)}
        style={{ boxShadow: "0 10px 40px rgba(0,0,0,0.35)", borderRadius: 6, overflow: "hidden", cursor: "pointer", position: "relative" }}
      >
        <ApercuTactile scene={sceneVue} largeur={largeurApercu} polices={POLICES_APERCU} selection={selection} editables={versModele || !depart.actif || panneau !== "mise_en_page" ? [] : elementsEditables.map(x => x.id)}
          retouches={local.retouches[format] ?? {}} onSelection={setSelection} onGeste={retoucherDuDoigt} onTerminer={() => setSelection(null)} />
        {zones && FORMATS[format].zoneHaut > 0 && (["haut", "bas"] as const).map(z => (
          <span key={z} aria-hidden style={{ position: "absolute", left: 0, right: 0, [z === "haut" ? "top" : "bottom"]: 0, height: `${(z === "haut" ? FORMATS[format].zoneHaut : FORMATS[format].zoneBas) * 100}%`, background: "repeating-linear-gradient(45deg, rgba(220,60,60,0.28) 0 8px, rgba(220,60,60,0.12) 8px 16px)", borderTop: z === "bas" ? "1px dashed rgba(255,120,120,0.9)" : undefined, borderBottom: z === "haut" ? "1px dashed rgba(255,120,120,0.9)" : undefined, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#fff", textShadow: "0 1px 2px #000", pointerEvents: "none" }}>
            {z === "haut" ? "Pseudo, barre de progression" : "Barre de réponse"}
          </span>
        ))}
      </div>
      {/* UX §4 : relire le visuel ENTIER (au toucher ou au clavier) ; la fermeture rend le focus au bouton. */}
      <span style={{ display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "center" }}>
        <Button variant="ghost" size="sm" onClick={() => setAgrandi(true)} aria-haspopup="dialog" aria-label="Agrandir l'aperçu">{mobile ? "Agrandir" : "Agrandir l'aperçu"}</Button>
        {formatsDansLOrdre(modeleVu.formats).length > 1 && <Button variant="ghost" size="sm" onClick={() => setPlanche(true)} aria-haspopup="dialog" data-voir-planche aria-label="Voir tous les visuels">{mobile ? "Tous les visuels" : "Voir tous les visuels"}</Button>}
        {/* v846 : les trois gestes de l'aperçu sur UNE ligne, de même allure (un lien souligné en plus, dessous, faisait une troisième façon). */}
        {FORMATS[format].zoneHaut > 0 && <Button variant="ghost" size="sm" aria-pressed={zones} onClick={() => setZones(z => !z)}>{zones ? (mobile ? "Masquer les zones" : "Masquer les zones Instagram") : (mobile ? "Zones Insta" : "Zones Instagram")}</Button>}
      </span>
      {selection && !mobile && !versModele && <p data-aide-clavier style={{ margin: 0, fontSize: 13, color: MUTED, textAlign: "center" }}>Au clavier : les flèches déplacent (Maj pour aller plus vite), + et − changent la taille, Échap lâche l&apos;élément.</p>}
      {versModele && <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--gold, #C9A84C)", textAlign: "center" }}>Essai du style « {modeleVu.nom} » : prenez-le ou gardez l&apos;actuel dans l&apos;onglet Style.</p>}
      {versModele && <Button size="sm" variant="secondary" onClick={() => setComparer(true)} aria-haspopup="dialog" data-comparer>Comparer avec l&apos;actuel</Button>}
      {alertes.map(a => <p key={a.element + a.phrase} role="status" style={{ margin: 0, maxWidth: largeurApercu, fontSize: 13, color: a.niveau === "bloquant" ? "var(--danger)" : "var(--warning)" }}>{a.phrase}</p>)}
    </div>
  )

  // La fenêtre « Agrandir l'aperçu » : le visuel entier, aux proportions du format, sans recadrage.
  const largeurAgrandie = Math.max(160, Math.floor(Math.min(mobile ? ecran - 32 : format === "paysage" ? 900 : 560, ((hauteur - (mobile ? 170 : 200)) * FORMATS[format].w) / FORMATS[format].h)))
  const fenetreAgrandie = (
    <Modal open={agrandi} onClose={() => setAgrandi(false)} title={`${FORMATS[format].libelle}${ecrans > 1 ? ` · écran ${ecranCourant}/${ecrans}` : ""}`} maxWidth={largeurAgrandie + 48}
      footer={mobile ? undefined : <Button variant="secondary" fullWidth onClick={() => setAgrandi(false)}>Fermer</Button>}>
      {(formatsVus.length > 1 || ecrans > 1) && (
        <div role="group" aria-label="Visuel affiché" style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", marginBottom: 10 }}>
          {formatsVus.map(f => <Button key={f} size="sm" variant={format === f ? "secondary" : "ghost"} aria-pressed={format === f} onClick={() => { setFormat(f); setSelection(null) }}>{FORMATS[f].libelle}</Button>)}
          {ecrans > 1 && Array.from({ length: ecrans }, (_, i) => <Button key={`e${i}`} size="sm" variant={ecranCourant === i + 1 ? "secondary" : "ghost"} aria-pressed={ecranCourant === i + 1} aria-label={`Écran ${i + 1} sur ${ecrans}`} onClick={() => setEcranVu(i + 1)}>{`${i + 1}/${ecrans}`}</Button>)}
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>
        <span style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", alignItems: "center" }}>
          <Button size="sm" variant={enSituation ? "secondary" : "ghost"} aria-pressed={enSituation} data-en-situation onClick={() => { setEnSituation(v => !v); setZoom(1) }}>Voir en situation</Button>
          {!enSituation && <span role="group" aria-label="Zoom" style={{ display: "flex", gap: 4 }}>
            {[1, 2, 3].map(z => <Button key={z} size="sm" variant={zoom === z ? "secondary" : "ghost"} aria-pressed={zoom === z} data-zoom={z} onClick={() => setZoom(z)}>{`${z}×`}</Button>)}
          </span>}
          {(() => {
            // L6 : le fichier prêt de ce visuel se récupère d'ici, sans repasser par l'onglet Publier.
            const ex = exportDe(format, ecranCourant)
            if (ex?.statut !== "pret" || bloque || modifie) return null
            return <>
              <ButtonLink size="sm" variant="secondary" data-agrandi-telecharger onClick={() => recuperer(format, ecranCourant)} href={`/api/studio/fichier?projet=${depart.id}&format=${format}&version=${serveur.version}&ecran=${ecranCourant}${depuis}`}>Télécharger</ButtonLink>
              {partageable && <Button size="sm" variant="ghost" loading={enCours === `partage-${format}-${ecranCourant}`} onClick={() => partager(format, ecranCourant)}>Partager</Button>}
            </>
          })()}
        </span>
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        {enSituation
          ? <EnSituation format={format} nom={depart.identite.instagram || depart.identite.nom} largeur={largeurAgrandie}><RenduScene scene={sceneVue} largeur={largeurDuVisuel(format, largeurAgrandie)} polices={POLICES_APERCU} /></EnSituation>
          : zoom > 1
            ? <div data-zoom-vue style={{ width: largeurAgrandie, maxHeight: Math.round(largeurAgrandie * FORMATS[format].h / FORMATS[format].w), overflow: "auto", overscrollBehavior: "contain", borderRadius: 4 }}
                onDoubleClick={() => setZoom(1)}><RenduScene scene={sceneVue} largeur={largeurAgrandie * zoom} polices={POLICES_APERCU} /></div>
            : <div onDoubleClick={() => setZoom(2)} style={{ cursor: "zoom-in" }}><RenduScene scene={sceneVue} largeur={largeurAgrandie} polices={POLICES_APERCU} /></div>}
      </div>
    </Modal>
  )

  // L1 : la planche. Chaque format à la même hauteur ; toucher un visuel l'ouvre en grand.
  const largeurPlanche = mobile ? ecran - 32 : Math.min(1180, ecran - 96)
  const fenetrePlanche = planche && (
    <Modal open onClose={() => { setPlanche(false); setLienARelire(null) }} title="Tous les visuels" maxWidth={largeurPlanche + 48}
      footer={<span style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end", width: "100%" }}>
        {depart.actif && !depart.essai && <Button variant="secondary" data-envoyer-a-relire loading={enCours === "relire"} disabled={modifie} title={modifie ? "Enregistrement en cours" : undefined} onClick={() => void envoyerARelire()}>Envoyer à relire</Button>}
        {!mobile && <Button variant="ghost" onClick={() => setPlanche(false)}>Fermer</Button>}
      </span>}>
      {lienARelire && <Input label="Lien à envoyer (7 jours, sans compte)" readOnly value={lienARelire} onFocus={e => e.currentTarget.select()} data-lien-a-relire />}
      <div data-planche style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
        {rangeesDeLaPlanche(formatsDansLOrdre(modeleVu.formats).map(f => ({ format: f, w: FORMATS[f].w, h: FORMATS[f].h })), largeurPlanche, mobile ? 300 : Math.max(220, Math.min(440, hauteur - 300))).map((rangee, i) => (
          <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-end", justifyContent: "center" }}>
            {rangee.map(({ format: f, largeur }) => (
              <figure key={f} style={{ margin: 0, display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
                <button type="button" data-planche-format={f} aria-label={`${FORMATS[f].libelle} : voir en grand`} onClick={() => { setFormat(f); setSelection(null); setPlanche(false); setAgrandi(true) }}
                  style={{ appearance: "none", border: "none", padding: 0, margin: 0, background: "none", cursor: "zoom-in", display: "block" }}>
                  {/* v841 : l'arrondi et l'ombre sur la vignette, pas sur le bouton (une image cliquable n'est pas un bouton dessiné à la main). */}
                  <span style={{ display: "block", borderRadius: 6, overflow: "hidden", boxShadow: "0 6px 24px rgba(0,0,0,0.35)" }}>
                    <RenduScene scene={sceneDuProjet(modeleVu, f, f === "a4" && qrAffiche && local.faits.qr ? { ...local.faits, qr: qrAffiche } : local.faits, depart.identite, versModele ? {} : local.retouches, { ecran: 1, aConfirmer: serveur.a_confirmer })} largeur={largeur} polices={POLICES_APERCU} />
                  </span>
                </button>
                <figcaption style={{ fontSize: 13, color: MUTED }}>{FORMATS[f].libelle}{ecransDu(modeleVu, f, local.faits) > 1 ? ` · écran 1/${ecransDu(modeleVu, f, local.faits)}` : ""}</figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
    </Modal>
  )

  const nomEssaye = versModele ? (modele(versModele, depart.usage)?.nom ?? "") : ""
  // L3 : l'actuel (avec ses retouches) à gauche, l'essai à droite, au même format, à la même taille.
  const largeurComparee = (() => {
    const W = mobile ? ecran - 32 : Math.min(960, ecran - 96)
    const parLargeur = Math.floor((W - 12) / 2)
    const parHauteur = Math.floor(((hauteur - (mobile ? 230 : 280)) * FORMATS[format].w) / FORMATS[format].h)
    return Math.max(100, Math.min(parLargeur, parHauteur))
  })()
  const fenetreComparee = comparer && versModele && (
    <Modal open onClose={() => setComparer(false)} title={`L'actuel ou « ${nomEssaye} » ?`} maxWidth={largeurComparee * 2 + 12 + 48}
      footer={<span style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap", width: "100%" }}>
        <Button variant="ghost" disabled={enCours === "modele"} onClick={() => { setVersModele(null); setComparer(false) }}>Garder l&apos;actuel</Button>
        <Button data-prendre-compare loading={enCours === "modele"} onClick={() => { void confirmerModele().then(() => setComparer(false)) }}>Prendre ce style</Button>
      </span>}>
      <div data-comparaison style={{ display: "flex", gap: 12, justifyContent: "center", alignItems: "flex-start" }}>
        {[{ cle: "actuel", nom: `Actuel · ${modeleCourant.nom}`, scene: sceneDuProjet(modeleCourant, modeleCourant.formats.includes(format) ? format : modeleCourant.formats[0], faitsVus, depart.identite, local.retouches, { ecran: ecranCourant, aConfirmer: serveur.a_confirmer }) },
          { cle: "essai", nom: `Essai · ${nomEssaye}`, scene }].map(x => (
          <figure key={x.cle} data-compare={x.cle} style={{ margin: 0, display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
            <div style={{ borderRadius: 6, overflow: "hidden", boxShadow: "0 6px 24px rgba(0,0,0,0.35)" }}><RenduScene scene={x.scene} largeur={largeurComparee} polices={POLICES_APERCU} /></div>
            <figcaption style={{ fontSize: 13, color: x.cle === "essai" ? "var(--gold, #C9A84C)" : MUTED, textAlign: "center" }}>{x.nom}</figcaption>
          </figure>
        ))}
      </div>
    </Modal>
  )
  const fenetreDuStyle = (
    <Modal open={!!questionDuStyle} onClose={() => { if (enCours !== "modele") setQuestionDuStyle(null) }} title={`Garder le style « ${nomEssaye} » ?`}
      footer={<>
        <Button variant="ghost" disabled={enCours === "modele"} onClick={() => trancherLeStyle(false)}>Garder l&apos;actuel</Button>
        <Button data-prendre-le-style loading={enCours === "modele"} onClick={() => trancherLeStyle(true)}>Prendre ce style</Button>
      </>}>
      <p data-question-style style={{ margin: 0 }}>Vous essayez « {nomEssaye} » : les fichiers sont encore dans le style « {modeleCourant.nom} ». Prenez-le pour qu&apos;ils suivent, ou gardez l&apos;actuel. Fermez cette fenêtre pour continuer l&apos;essai.</p>
    </Modal>
  )
  const fenetreAlcool = (
    <Modal open={questionAlcool} onClose={() => { if (enCours !== "alcool") setQuestionAlcool(false) }} title="Cette annonce concerne de l'alcool ?"
      footer={<>
        <Button variant="ghost" disabled={enCours === "alcool"} onClick={() => setQuestionAlcool(false)}>Annuler</Button>
        <Button data-declarer-alcool loading={enCours === "alcool"} onClick={declarer}>Oui, elle en parle</Button>
      </>}>
      <ul data-question-alcool style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6 }}>
        <li>La mention sanitaire obligatoire s&apos;ajoute sur le visuel.</li>
        <li>Après chaque modification, vous relirez l&apos;annonce avant de pouvoir la publier.</li>
        <li>Cette déclaration ne se retire pas.</li>
      </ul>
    </Modal>
  )
  // v831 : les onglets dans l'ordre des étapes (1. le texte, 2. le style, 3. publier), comme le guide au-dessus et le bouton
  // « Étape suivante » ; une annonce prête s'ouvre toujours sur « Publier ».
  const onglets = [{ id: "texte", label: "Texte" }, { id: "mise_en_page", label: "Style" }, { id: "publier", label: "Publier" }]
  const contenuPanneau = panneau === "publier" ? publier : panneau === "texte" ? texte : miseEnPage

  // Annuler / Rétablir / Enregistrer n'apparaissent que s'il y a quelque chose à défaire ou à enregistrer.
  const actions = (modifie || passe.length > 0 || futur.length > 0) ? (
    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>
      <span role="status" data-sauvegarde style={{ fontSize: 13, color: nonEnregistre ? "var(--danger)" : MUTED }}>{!modifie ? "Enregistré" : sauvegarde ? "Enregistrement…" : nonEnregistre ? "Non enregistré" : "Modifié"}</span>
      <Button size="sm" variant="ghost" onClick={annuler} disabled={!passe.length} aria-label="Annuler la dernière modification" aria-keyshortcuts="Control+Z Meta+Z" title="Annuler (Ctrl+Z)">Annuler</Button>
      <Button size="sm" variant="ghost" onClick={retablir} disabled={!futur.length} aria-label="Rétablir" aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y" title="Rétablir (Ctrl+Maj+Z)">Rétablir</Button>
      <Button size="sm" onClick={() => enregistrer()} loading={enCours === "enregistrer"} disabled={!modifie || !depart.actif} aria-keyshortcuts="Control+S Meta+S" title="Enregistrer (Ctrl+S)">{modifie ? "Enregistrer" : "Enregistré"}</Button>
    </div>
  ) : null

  const bandeaux = (
    <>
      {guide && (
        <div role="note" aria-label="Pour commencer" data-guide className="qd-carte" style={{ padding: "6px 12px", display: "flex", gap: "4px 12px", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", fontSize: 13 }}>
          <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", gap: "4px 14px", flexWrap: "wrap" }}>
            <li>1. Texte : vérifiez ce que dit l&apos;annonce</li><li>2. Style : son allure</li><li>3. Publier : récupérez vos visuels</li>
          </ol>
          <LienGeste onClick={fermerLeGuide}>Compris</LienGeste>
        </div>
      )}
      {depart.essai && depart.actif && <p role="note" data-essai style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>{PHRASE_DE_L_ESSAI} <a className="da-btn-link" href="/upgrade?reason=studio">Voir la formule</a></p>}
      {!depart.actif && <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Votre formule n&apos;inclut plus le Studio : cette annonce reste consultable et ses fichiers téléchargeables, mais rien de nouveau n&apos;est produit et elle ne se modifie plus. <a className="da-btn-link" href="/upgrade?reason=studio">Voir la formule</a></p>}
      {refus && <p role="alert" style={{ margin: 0, fontSize: 13, color: "var(--danger)" }}>{refus}</p>}
      {brouillon && JSON.stringify(brouillon) !== JSON.stringify(local) && (
        <p role="status" style={{ margin: 0, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 13 }}>
          <span data-brouillon>{phraseDuBrouillon(ceQuiDiffere({ ...brouillon, modele_id: brouillon.modele_id ?? serveur.modele_id }, { ...local, modele_id: local.modele_id ?? serveur.modele_id }, Object.fromEntries(modeleCourant.champs.map(c => [c.id, c.libelle]))))}</span>
          <Button size="sm" variant="secondary" onClick={() => { changer({ ...brouillon, modele_id: brouillon.modele_id ?? serveur.modele_id }); setBrouillon(null) }}>Les reprendre</Button>
          <Button size="sm" variant="ghost" onClick={() => { setBrouillon(null); oublier(cleBrouillon) }}>Les oublier</Button>
        </p>
      )}
      {!passee && serveur.conflits.map((c, i) => {
        const ch = modeleCourant.champs.find(x => x.id === c.champ)
        return (
          <div key={c.champ} role="alert" data-cible={i === 0 ? "conflit" : undefined} className="qd-carte" style={{ padding: "10px 12px", fontSize: 13, display: "flex", flexDirection: "column", gap: 8 }}>
            <span><strong>Choisir quel texte garder · {ch?.libelle ?? c.champ}</strong> : votre page dit « {c.site || "vide"} », votre correction dit « {c.studio || "vide"} ».</span>
            <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Button size="sm" variant="secondary" disabled={modifie || !depart.actif} loading={enCours === `conflit-${c.champ}-site`} onClick={() => trancher(c.champ, "site")}>Garder le texte de la page</Button>
              <Button size="sm" variant="ghost" disabled={modifie || !depart.actif} loading={enCours === `conflit-${c.champ}-studio`} onClick={() => trancher(c.champ, "studio")}>Garder ma correction</Button>
            </span>
            {modifie && <span style={{ color: MUTED, fontSize: 13 }}>{attenteDeLEnregistrement(nonEnregistre)}</span>}
          </div>
        )
      })}
      {!passee && <DecisionsDuProjet projetId={depart.id} usage={depart.usage} serveur={serveur} modifie={modifie} nonEnregistre={nonEnregistre} actif={depart.actif} onMaj={maj} onVoir={() => setAgrandi(true)} onCorriger={() => { setPanneau("texte"); requestAnimationFrame(() => (document.querySelector<HTMLInputElement>('[data-panneau-studio] input[type="date"]'))?.focus()) }} />}
      {serveur.alertes.map(a => <p key={a} role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>{a}</p>)}
    </>
  )

  const entete = (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
      {/* v841 : le retour et « Gérer » sur une seule ligne, la page dans la ligne d'état — l'en-tête mobile prenait 370 px. */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" /* v848 : collé au retour — en « space-between », il flottait au milieu sur grand écran */ }}>
      {/* B2 : le retour attend que tout soit enregistré (useSauvegardeAuto.partirApres). */}
      <Link href="/dashboard/studio" data-retour-studio aria-busy={enDepart || undefined}
        onClick={ev => { if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return; ev.preventDefault(); partirApres(() => router.push("/dashboard/studio")) }}
        style={{ fontSize: 13, color: MUTED, textDecoration: "none", minHeight: 44, display: "inline-flex", alignItems: "center", alignSelf: "flex-start" }}>{enDepart ? "Enregistrement, puis retour au Studio…" : "← Studio"}</Link>
        <Button size="sm" variant="ghost" data-gerer onClick={() => setGestion(true)} aria-label="Gérer : renommer, dupliquer, versions">
          <span aria-hidden>⋯ </span>Gérer
        </Button>
      </div>
      <h1 style={{ margin: 0, fontSize: mobile ? 20 : 24, lineHeight: 1.25 }}>{titre}</h1>
      <span style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: MUTED, flexWrap: "wrap" }}>
        <Badge tone={etat.ton}>{etat.texte}</Badge>
        <span>Style {modeleCourant.nom}{depart.source_type === "manuel" ? " · saisie à la main" : ""}{page?.titre ? <> · page <strong style={{ color: "var(--ink)", fontWeight: 600 }}>{page.titre}</strong></> : null}</span>
      </span>
      {fenetreDeGestion}
    </div>
  )

  if (mobile) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingBottom: actions ? "calc(76px + env(safe-area-inset-bottom))" : undefined }}>
        {entete}
        {bandeaux}
        {/* UX §4 : onglets, puis le format actif (aperçu compact), puis la liste des supports. */}
        <Tabs label="Réglages de l'annonce" panneau={PANNEAU_STUDIO} items={onglets} value={panneau} onChange={v => changerDOnglet(v as typeof panneau)} />
        <AideDeLOnglet onglet={panneau} />
        {apercu}
        <div data-panneau-studio {...proprietesDuPanneau(PANNEAU_STUDIO, panneau)}>{contenuPanneau}<EtapeSuivante onglet={panneau} onAller={changerDOnglet} /></div>
        {fenetreAgrandie}
        {fenetrePlanche}
        {fenetreComparee}
        {fenetreDuStyle}
        {fenetreAlcool}
        {actions && !clavier && (
          <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 40, padding: "10px 16px calc(10px + env(safe-area-inset-bottom))", background: "var(--surface-2, #121110)", borderTop: "1px solid var(--line)" }}>
            {actions}
          </div>
        )}
      </div>
    )
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>{entete}{actions}</div>
      {bandeaux}
      {/* Deux colonnes dès qu'elles tiennent : l'aperçu (collant) à gauche, le panneau à droite. */}
      <div style={{ display: "grid", gridTemplateColumns: ecran >= 1000 ? "minmax(0, 11fr) minmax(400px, 9fr)" : "minmax(0, 1fr)", gap: 18, alignItems: "start" }}>
        {apercu}
        <div data-panneau-studio className="qd-carte" style={{ padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
          <Tabs label="Réglages de l'annonce" panneau={PANNEAU_STUDIO} items={onglets} value={panneau} onChange={v => changerDOnglet(v as typeof panneau)} />
        <AideDeLOnglet onglet={panneau} />
          <div {...proprietesDuPanneau(PANNEAU_STUDIO, panneau)} style={{ display: "flex", flexDirection: "column", gap: 10 }}>{contenuPanneau}<EtapeSuivante onglet={panneau} onAller={changerDOnglet} /></div>
        </div>
      </div>
      {fenetreAgrandie}
      {fenetrePlanche}
      {fenetreComparee}
      {fenetreDuStyle}
      {fenetreAlcool}
    </div>
  )
}
