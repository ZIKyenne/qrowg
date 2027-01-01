"use client"

// L'onglet « Créer » de l'accueil du Studio : choisir l'annonce, la prendre
// dans la page publiée ou l'écrire à la main, avec l'aperçu à côté. Sorti de
// StudioAccueil en v528 (finition), sans changement de comportement.

import { estPassee, saisiePourLApercu } from "@/lib/studio/parcours"
import { PHRASE_SANS_REPONSE } from "@/lib/studio/lectures"
import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { champsPreremplis, demandeVide, lireLaDemande } from "@/lib/studio/depuisLeCalendrier"
import { Button, ButtonLink } from "@/components/ui/Button"
import { Input, Textarea, Select } from "@/components/ui/Input"
import { Switch } from "@/components/ui/Switch"
import { Modal } from "@/components/ui/Modal"
import { useToast } from "@/components/Toast"
import { FORMATS, type FormatId } from "@/lib/studio/scene"
import { modele, modelesDeLUsage, jourCourt } from "@/lib/studio/modeles"
import { dernierBrouillon, formatsDansLOrdre } from "@/lib/studio/parcours"
import { LIBELLE_USAGE } from "@/lib/studio/preferences"
import type { Identite } from "@/lib/studio/identite"
import type { Usage } from "@/lib/studio/changements"
import { CHAMPS_VIDES, rangees, resteDuChamp } from "@/lib/studio/champs"
import { ChoixDuStyle, Apercu } from "./GalerieDesStyles"
import { useIsMobile } from "@/lib/useIsMobile"
import { attente } from "@/lib/reponseAttendue"
import { ecrire } from "@/lib/memoireDuNavigateur"
import { creerManuellement, preparerDepuisLaPage, soireesDeMaPage } from "./actionsDuCompte"
import { IMPORT_REEL, type ImportDePhoto } from "./[id]/importerPhoto"
import { AVEC_PHOTO } from "@/lib/studio/banque/lignesDuContenu"
import { ATTESTATION_PHOTO } from "@/lib/studio/projets"
import Vignette from "@/components/Vignette"
import type { CreationVue } from "./StudioAccueil"
import { arretDuChoix, auClavierDuChoix } from "@/components/ui/choixUnique"
import { propsAnnonce } from "@/lib/annonceAuLecteur"

const MUTED = "var(--muted)"

/** Ce qu'on peut créer à la main, et l'étiquette proposée d'office. */
const A_LA_MAIN: { usage: Usage; surtitre: string }[] = [
  { usage: "fermeture", surtitre: "Fermeture exceptionnelle" }, { usage: "soiree", surtitre: "Soirée" },
  { usage: "plat", surtitre: "Plat du jour" }, { usage: "cocktail", surtitre: "Nouveauté" }, { usage: "recrutement", surtitre: "On recrute" },
  { usage: "promo", surtitre: "Happy hour" }, { usage: "menu", surtitre: "Menu du jour" }, { usage: "match", surtitre: "Match en direct" },
  { usage: "avis", surtitre: "Avis client" }, { usage: "concours", surtitre: "Jeu concours" }, { usage: "privatisation", surtitre: "Privatisation" },
  { usage: "annonce", surtitre: "Information" },
]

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
  { usage: "menu", dit: "Plusieurs plats, leurs prix", main: true },
  { usage: "promo", dit: "Une offre, ses jours, ses heures", main: true },
  { usage: "match", dit: "L'affiche, la date, l'heure", main: true },
  { usage: "concours", dit: "Le lot, comment participer", main: true },
  { usage: "privatisation", dit: "Louer la salle, réserver", main: true },
  { usage: "avis", dit: "Un vrai avis reçu, cité", main: true },
  { usage: "recrutement", dit: "Serveur, barman, cuisinier…", main: true },
  { usage: "annonce", dit: "Tout le reste, à votre façon", main: true },
]

/** Les aides des champs parlent de la page d'où vient l'annonce : écrite à la main, elles n'ont pas de sens. */
const aideALaMain = (aide?: string) => (aide && !/\bpage\b/i.test(aide) ? aide : undefined)

/** Ce que « Depuis ma page » va chercher, dit avant le clic. */
const CE_QUE_LA_PAGE_DONNE: Record<string, string> = {
  fermeture: "La fermeture annoncée sur votre page, avec ses vraies dates.",
  soirees: "Chaque soirée datée de votre page devient une annonce, et le programme du mois les regroupe.",
  horaires: "Les horaires affichés sur votre page, en visuel et en affiche de porte.",
}

/** F2 (v619) : ce que « Préparer toutes les soirées » va faire, dit avant de le faire. */
export function phraseDeToutesLesSoirees(n: number, deja: number): string {
  const dont = deja === 0 ? "" : deja === n ? " (toutes ont déjà leur annonce)" : ` (dont ${deja} déjà ${deja > 1 ? "préparées" : "préparée"})`
  return `Le Studio va préparer une annonce pour chacune des ${n} soirées de votre page${dont}, et le programme du mois quand un mois en compte plusieurs.`
}

export function Creer({ styleEnCreant = false, pages, pageSuivie, pageChoisie, onChoisirPage, identite: identiteParDefaut, identitesDesPages = [], modelesParDefaut, demo = false, creations = [], aujourdhui = "", importDePhoto = IMPORT_REEL }: { /** F6 (v749) : double de l'import de photo, au banc d'essai. */ importDePhoto?: ImportDePhoto; /** F5 (v721, drapeau `STUDIO_STYLE_EN_CREANT`) : six styles conseillés visibles sans rien ouvrir. */ styleEnCreant?: boolean; /** v618 : le jour du commerce, décidé au rendu serveur — une date passée prévient. */ aujourdhui?: string;
  /** E5 : la page choisie dans l'en-tête du Studio, qui fait foi — « Créer » la suit, et la change avec elle. */
  pageChoisie?: string; onChoisirPage?: (id: string) => void;  /** P2 : pour reprendre la dernière annonce du même genre. */ creations?: CreationVue[]; pages: { id: string; titre: string }[]; pageSuivie: string | null; identite: Identite; identitesDesPages?: { id: string; identite: Identite }[]; modelesParDefaut?: Partial<Record<Usage, string>>; /** Formule sans Studio : on essaie, rien n'est enregistré. */ demo?: boolean }) {
  const router = useRouter()
  const toast = useToast()
  const compact = useIsMobile(900)
  // E5 : UN SEUL SÉLECTEUR DE PAGE. Celui de l'en-tête fait foi quand il existe (`onChoisirPage`) : « Créer »
  // gardait sa propre page, choisie au montage, et ne suivait plus l'en-tête (les deux pouvaient différer).
  const pilotee = !!onChoisirPage
  const [pageLocale, setPageLocale] = useState(pageSuivie && pages.some(p => p.id === pageSuivie) ? pageSuivie : pages[0]?.id ?? "")
  /** « Aucune page », en saisie à la main seulement : l'annonce sans les couleurs d'une page. */
  const [aucunePage, setAucunePage] = useState(false)
  // D7 : sur téléphone, l'aperçu est sous tout le formulaire — on tapait sans voir. Une vignette collante le montre
  // et s'ouvre en feuille ; elle s'efface quand l'aperçu lui-même est à l'écran.
  const [feuille, setFeuille] = useState(false)
  const [apercuEnVue, setApercuEnVue] = useState(false)
  const observateur = useRef<IntersectionObserver | null>(null)
  const refApercu = useCallback((el: HTMLDivElement | null) => {
    observateur.current?.disconnect(); observateur.current = null
    if (!el || typeof IntersectionObserver === "undefined") return
    observateur.current = new IntersectionObserver(([e]) => setApercuEnVue(!!e?.isIntersecting), { threshold: 0.3 })
    observateur.current.observe(el)
  }, [])
  // v841 : tant que les tuiles « Que voulez-vous annoncer ? » sont à l'écran, la vignette n'y flotte pas (elle masquait « Horaires »).
  const [tuilesEnVue, setTuilesEnVue] = useState(false)
  const observateurTuiles = useRef<IntersectionObserver | null>(null)
  const refTuiles = useCallback((el: HTMLDivElement | null) => {
    observateurTuiles.current?.disconnect(); observateurTuiles.current = null
    if (!el || typeof IntersectionObserver === "undefined") return
    observateurTuiles.current = new IntersectionObserver(([e]) => setTuilesEnVue(!!e?.isIntersecting), { threshold: 0 })
    observateurTuiles.current.observe(el)
  }, [])
  const pageDuHaut = pageChoisie && pages.some(p => p.id === pageChoisie) ? pageChoisie : pages[0]?.id ?? ""
  const [enCours, setEnCours] = useState<string | null>(null)
  // Un refus affiché SOUS le bouton qui l'a provoqué : ailleurs, on cliquait
  // « Préparer » et « rien ne changeait » (retour du 9 déc.).
  const [refus, setRefus] = useState("")
  // F6 (v749) : « partir d'une photo » — importée du téléphone, posée sur l'annonce dès sa création.
  const [photo, setPhoto] = useState("")
  const [droits, setDroits] = useState(false)
  const [importEnCours, setImportEnCours] = useState(false)
  const [refusPhoto, setRefusPhoto] = useState("")
  const fichierPhoto = useRef<HTMLInputElement>(null)
  const [usage, setUsage] = useState<Usage>("soiree")
  // I2 : l'ordre des tuiles à l'écran (celles de la page, puis celles à saisir), que suivent les flèches.
  const ORDRE_DES_ANNONCES = [...ANNONCES.filter(a => a.page), ...ANNONCES.filter(a => !a.page)].map(a => a.usage as string)
  const SOURCES = ["page", "main"]
  const annonce = ANNONCES.find(a => a.usage === usage)!
  // Depuis la page quand elle sait le faire (les vraies dates, tenues à jour) ; sinon à la main.
  // v569 / E3 : un lien du calendrier (un jour libre, « Noël — créer l'annonce ») arrive avec sa date, son nom, son style.
  // Il ouvre la saisie à la main : c'est là que le style se choisit (une annonce tirée de la page prend le style des réglages).
  const demande = lireLaDemande(useSearchParams(), aujourdhui)
  const cleDemande = demandeVide(demande) ? "" : `${demande.date}|${demande.nom}|${demande.style}`
  const [source, setSource] = useState<"page" | "main">(pages.length && !cleDemande ? "page" : "main")
  const sourceEffective: "page" | "main" = !annonce.page || !pages.length ? "main" : !annonce.main ? "page" : source
  const page = sourceEffective === "main" && aucunePage ? "" : pilotee ? pageDuHaut : pageLocale
  const choisirPage = (v: string) => {
    if (!v) { setAucunePage(true); return }
    setAucunePage(false)
    if (pilotee) onChoisirPage!(v)
    else setPageLocale(v)
  }
  // L'aperçu prend les couleurs de la page choisie ici (il gardait celles de la première).
  const identite = identitesDesPages.find(p => p.id === page)?.identite ?? identiteParDefaut
  // Le style habituel du type ; celui d'un lien du calendrier ne vaut que pour le type ouvert avec lui (E3).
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
  // Cahier §4 : changer de type ne jette rien — la saisie de chaque type est gardée
  // le temps de la visite, et revient si l'on y retourne.
  const saisies = useRef<Partial<Record<Usage, Record<string, string>>>>({})
  const [styleOuvert, setStyleOuvert] = useState(false)
  // E3 : la demande du calendrier est posée UNE fois dans le type en cours (date, nom, style ; rien de tapé n'est
  // écrasé), puis retirée de l'adresse — le style d'une fête ne suit plus les types choisis ensuite. Suivie alors
  // que l'onglet est déjà ouvert, elle est prise sans recharger.
  useEffect(() => {
    if (!cleDemande) return
    const id = demande.style ? modelesDeLUsage(usage).find(x => x.theme === demande.style)?.id : undefined
    if (id) setModeleId(id)
    setSource("main")
    const champs = modele(id ?? modeleId, usage)?.champs ?? []
    setFaits(f => ({ ...f, ...champsPreremplis(champs, demande, f) }))
    router.replace("/dashboard/studio?onglet=creer", { scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleDemande])
  const choisir = (u: Usage) => {
    if (u === usage) return
    saisies.current[usage] = faits
    setUsage(u); setModeleId(modeleDe(u)); setFaits(saisies.current[u] ?? depart(u)); setRefus(""); setStyleOuvert(false)
    // Le début du formulaire, s'il est hors de vue — sans focus (le clavier ne s'ouvre pas tout seul).
    if (compact) requestAnimationFrame(() => document.getElementById("creer-annonce")?.scrollIntoView({ block: "start", behavior: "smooth" }))
  }
  const m = modele(modeleId, usage)
  const sansPage = !demo && !pages.length
  const formats = m ? formatsDansLOrdre(m.formats) : []
  const formatVu = formats.includes(format) ? format : formats[0]

  // P1.5 : les soirées de la page, pour en préparer UNE (ou ouvrir celle qui existe déjà).
  const [soirees, setSoirees] = useState<{ cle: string; titre: string; date: string; projetId: string | null }[]>([])
  // Mesure : du moment où la liste s'affiche au choix (une durée, aucun contenu).
  const listeVueA = useRef<number | null>(null)
  const voirSoirees = !demo && usage === "soiree" && sourceEffective === "page" && !!page
  const [lectureSoirees, setLectureSoirees] = useState(false)
  // v619 (F1) : ce que la lecture a donné — « ok » (liste, même vide) ou « echec » (dit, au lieu d'être avalé).
  const [soireesLues, setSoireesLues] = useState<"ok" | "echec" | null>(null)
  const [relire, setRelire] = useState(0)
  // v619 (F2) : « Préparer toutes les soirées » dit d'abord ce qu'elle va faire.
  const [toutesDemandees, setToutesDemandees] = useState(false)
  useEffect(() => {
    // Page changée : la liste de l'ancienne page disparaît tout de suite (on ne lit jamais
    // les soirées de l'une sous le nom de l'autre) ; une réponse en retard se tait.
    setSoirees([]); setSoireesLues(null); setToutesDemandees(false)
    if (!voirSoirees) { setLectureSoirees(false); return }
    setLectureSoirees(true)
    const a = attente()
    soireesDeMaPage(page).then(a.siEncoreLa(r => { setSoirees(r && r.ok ? r.soirees : []); setSoireesLues(r && r.ok ? "ok" : "echec"); setLectureSoirees(false); listeVueA.current = Date.now() }), a.siEncoreLa(() => { setSoirees([]); setSoireesLues("echec"); setLectureSoirees(false) }))
    return a.abandonner
  }, [voirSoirees, page, relire])
  // APRÈS UNE CRÉATION (v595) : l'onglet retenu devient « Créations ». « ← Studio » ramenait sur ce formulaire,
  // vide, et la nouvelle annonce n'était pas à l'écran.
  function ouvrirLAnnonce(id: string) {
    if (!demo) ecrire("studio:onglet", "creations", "onglet")
    router.push(`/dashboard/studio/${id}`)
  }
  async function cetteSoiree(cle: string) {
    setEnCours(`soiree-${cle}`); setRefus("")
    const r = await preparerDepuisLaPage(page, "soirees", cle, listeVueA.current ? Date.now() - listeVueA.current : undefined).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { setRefus(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
    if (r.projets[0]) ouvrirLAnnonce(r.projets[0])
  }
  async function depuisLaPage() {
    if (!annonce.page) return
    setEnCours("page"); setRefus("")
    const r = await preparerDepuisLaPage(page, annonce.page).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { setRefus(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
    setToutesDemandees(false)
    if (r.projets.length === 1) ouvrirLAnnonce(r.projets[0])
    else { toast.success(r.projets.length ? `${r.projets.length} annonces préparées : elles sont dans « Annonces »` : "Préparation lancée"); router.refresh(); if (voirSoirees) setRelire(n => n + 1) }
  }
  async function aLaMain(e: React.FormEvent) {
    e.preventDefault()
    if (demo) return
    setEnCours("main"); setRefus("")
    const envoi = usage === "fermeture" ? { ...faits, fin: faits.fin || faits.debut } : faits
    const avecPhoto = !!photo && AVEC_PHOTO.includes(usage)
    if (avecPhoto && !droits) { setEnCours(null); setRefus("Confirmez vos droits sur la photo, ou retirez-la."); return }
    const r = await creerManuellement(usage, modeleId, envoi, { pageId: page || null, qr: avecQr && !!page, ...(avecPhoto ? { photo, attestation: true } : {}) }).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { setRefus(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
    ouvrirLAnnonce(r.id)
  }
  async function importerLaPhoto(f: File | undefined) {
    if (!f) return
    setImportEnCours(true); setRefusPhoto("")
    const r = await importDePhoto.importer(f).catch(() => null)
    setImportEnCours(false)
    if (!r) { setRefusPhoto(PHRASE_SANS_REPONSE); return }
    if (!r.ok) { if (!r.annule) setRefusPhoto(r.phrase); return }
    setPhoto(r.url); setDroits(false)
  }
  const champ = (id: string) => ({ value: faits[id] ?? "", onChange: (e: { target: { value: string } }) => setFaits({ ...faits, [id]: e.target.value }) })
  const repris = (id: string) => !!page && (id === "nom" || id === "adresse" || id === "instagram")
  type ChampDuModele = NonNullable<typeof m>["champs"][number]
  const SIGNATURE = new Set(["nom", "adresse", "instagram"])
  const visibles = (m?.champs ?? []).filter(c => c.id !== "mention" && c.id !== "surtitre" && !c.ancien && !repris(c.id)) // v848 : pas d'ancien champ à la création
  const annonceVisible = visibles.filter(c => !SIGNATURE.has(c.id))
  const signature = visibles.filter(c => SIGNATURE.has(c.id))
  // Un champ requis replié bloquerait l'envoi sans qu'on le voie : on rouvre si l'un d'eux est vide.
  const signatureAFaire = signature.some(c => !c.facultatif && !(faits[c.id] ?? "").trim())
  const rendreChamp = (c: ChampDuModele) => {
    const commun = { label: c.libelle /* v850 : « (facultatif) » dit une fois, en tête (CHAMPS_VIDES) */, maxLength: c.max, hint: repris(c.id) ? "Laissé vide : repris de la page." : [aideALaMain(c.aide), c.type === "date" ? null : resteDuChamp(faits[c.id] ?? "", c.max)].filter(Boolean).join(" ") || undefined, required: !c.facultatif && !repris(c.id) && !(usage === "fermeture" && c.id === "fin"), ...champ(c.id) }
    if (c.type === "long") return <Textarea key={c.id} {...commun} rows={2} />
    if (c.type === "date") return <Input key={c.id} {...commun} type="date" min={c.id === "fin" ? faits.debut : undefined} required={commun.required} />
    return <Input key={c.id} {...commun} />
  }
  // L'aperçu montre ce qu'on écrit ; un champ encore vide garde son exemple — celui du style regardé (v576).
  // v606 : dès qu'on écrit, un champ facultatif laissé vide quitte l'aperçu — il ne sera pas dans le fichier.
  const { saisie, commence } = saisiePourLApercu(faits, annonceVisible)
  // Les deux sections sont visibles ensemble : des pastilles 1 et 2 n'y disaient rien (cahier §4).
  const titreEtape = (texte: string, id?: string) => <h2 id={id} style={{ margin: 0, fontSize: 16 }}>{texte}</h2>

  // Depuis la page, l'en-tête choisit déjà : pas de second sélecteur, la page est dite. À la main, « Aux couleurs de »
  // garde « Aucune page » et change aussi l'en-tête — les deux ne divergent plus.
  const choixDePage = pages.length > 1 && !(pilotee && sourceEffective === "page") && (
    <Select label={sourceEffective === "page" ? "Depuis la page" : "Aux couleurs de"} value={page} onChange={e => choisirPage(e.target.value)} hint={sourceEffective === "main" ? "Couleurs, police, nom et adresse viennent de cette page." : undefined}>
      {pages.map(p => <option key={p.id} value={p.id}>{p.titre}</option>)}
      {sourceEffective === "main" && <option value="">Aucune page</option>}
    </Select>
  )

  const haute = formatVu === "story" || formatVu === "rappel"
  const vueApercu = (dansLaFeuille: boolean) => m && formatVu && (
    <div {...(dansLaFeuille ? {} : { id: "apercu-creer", tabIndex: -1, "aria-label": "Aperçu", ref: refApercu })} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, position: compact ? undefined : "sticky", top: 16, outline: "none" }}>
      <div role="group" aria-label="Format de l'aperçu" style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        {formats.map(f => <Button key={f} size="sm" variant={formatVu === f ? "secondary" : "ghost"} aria-pressed={formatVu === f} onClick={() => setFormat(f)}>{FORMATS[f].libelle}</Button>)}
      </div>
      <Apercu modeleId={m.id} usage={usage} format={formatVu} identite={identite} saisie={photo && AVEC_PHOTO.includes(usage) ? { ...saisie, photo } : saisie} largeur={dansLaFeuille ? (haute ? 220 : 300) : compact ? (haute ? 150 : 220) : (haute ? 250 : 320)} />
      <p style={{ margin: 0, fontSize: 13, color: MUTED, textAlign: "center", maxWidth: 300 }}>
        {sourceEffective === "page" || !annonce.main ? "Exemple : le Studio y mettra ce que dit votre page." : commence ? "Aperçu de votre annonce. Un champ obligatoire encore vide garde son exemple." : "Exemple du style : écrivez, l'aperçu suit."}
      </p>
    </div>
  )
  const apercu = vueApercu(false)

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div ref={refTuiles} role="region" aria-labelledby="creer-quoi" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {titreEtape("Que voulez-vous annoncer ?", "creer-quoi")}
        {/* UX §5 : deux familles, sans étape de plus — ce que le Studio lit dans la page, ce qu'on écrit soi-même.
            Un type connecté garde « J'écris moi-même » à l'étape 2. */}
        <div role="radiogroup" aria-label="Annonce" onKeyDown={auClavierDuChoix(ORDRE_DES_ANNONCES, usage, u => choisir(u as Usage))} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {([["Préparées depuis votre page", ANNONCES.filter(a => a.page)], ["À écrire vous-même", ANNONCES.filter(a => !a.page)]] as const).map(([groupe, liste]) => (
          <div key={groupe} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 13, color: MUTED, fontWeight: 600 }}>{groupe}{groupe === "Préparées depuis votre page" ? (sansPage ? " · une page publiée d'abord" : " · le Studio lit votre page et remplit pour vous") : " · vous remplissez quelques champs"}</span>
          <div style={{ display: "grid", gridTemplateColumns: compact ? "repeat(2, minmax(0, 1fr))" : "repeat(4, minmax(0, 1fr))", gap: 8 }}>
          {liste.map(a => {
            const actif = a.usage === usage
            // F3 (v620) : sans page publiée, ce qui ne vit que de la page est grisé, avec la raison (toujours touchable : l'explication s'ouvre).
            const grise = sansPage && !a.main
            return (
              <button key={a.usage} type="button" role="radio" aria-checked={actif} data-choix-id={a.usage} tabIndex={arretDuChoix(ORDRE_DES_ANNONCES, usage, a.usage)} onClick={() => choisir(a.usage)}
                style={{ textAlign: "left", padding: compact ? "8px 10px" : "10px 12px", minHeight: compact ? 44 : 64, borderRadius: 12, cursor: "pointer", color: "var(--ink)", background: actif ? "var(--surface-2)" : "transparent", border: actif ? "2px solid color-mix(in srgb, var(--ink) 45%, transparent)" : grise ? "1px dashed var(--line)" : "1px solid var(--line)", display: "flex", flexDirection: "column", justifyContent: "center", gap: 3 }}
                data-sans-page={grise || undefined}>
                <strong style={{ fontSize: compact ? 13 : 14, lineHeight: 1.25, ...(grise && !actif ? { color: MUTED, fontWeight: 600 } : {}) }}>{LIBELLE_USAGE[a.usage]}</strong>
                {!compact && <span style={{ fontSize: 13, color: MUTED, lineHeight: 1.35 }}>{grise ? "Demande une page publiée." : a.dit}</span>}
              </button>
            )
          })}
          </div>
          </div>
          ))}
        </div>
        {/* Téléphone : la description de la seule tuile choisie (sept descriptions remplissaient l'écran). */}
        {compact && <p style={{ margin: 0, fontSize: 13, color: MUTED }}><strong style={{ color: "var(--ink)", fontWeight: 600 }}>{LIBELLE_USAGE[usage]}</strong> · {ANNONCES.find(a => a.usage === usage)?.dit}</p>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: compact ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(280px, 360px)", gap: 16, alignItems: "start" }}>
        <div id="creer-annonce" className="qd-carte" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10, minWidth: 0, scrollMarginTop: 12 }}>
          {/* v838 : la tuile disait déjà « préparée depuis votre page » ; l'interrupteur parle la même langue que les groupes. */}
          {titreEtape(`${annonce.page && annonce.main && pages.length > 0 ? "Qui remplit ?" : "Votre annonce"} · ${LIBELLE_USAGE[usage]}`)}
          {/* Téléphone : le formulaire d'abord (l'action reste à portée), l'aperçu juste dessous, à un geste. */}
          {compact && apercu && (
            <button type="button" className="da-btn-link" onClick={() => { const el = document.getElementById("apercu-creer"); el?.scrollIntoView({ block: "start", behavior: "smooth" }); el?.focus({ preventScroll: true }) }}
              style={{ alignSelf: "flex-start", minHeight: 44 }}>
              Voir l&apos;aperçu
            </button>
          )}
          {annonce.page && annonce.main && pages.length > 0 && (
            <div role="radiogroup" aria-label="Source de l'annonce" onKeyDown={auClavierDuChoix(SOURCES, sourceEffective, v => { setSource(v as "page" | "main"); setRefus("") })} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 4, borderRadius: 12, background: "rgba(255,255,255,0.04)" }}>
              {([["page", "Le Studio lit ma page"], ["main", "J'écris moi-même"]] as const).map(([v, l]) => (
                <button key={v} type="button" role="radio" aria-checked={sourceEffective === v} data-choix-id={v} tabIndex={arretDuChoix(SOURCES, sourceEffective, v)} onClick={() => { setSource(v); setRefus("") }}
                  style={{ padding: "10px 8px", minHeight: 44, borderRadius: 9, cursor: "pointer", fontSize: 14, fontWeight: 600, color: "var(--ink)", background: sourceEffective === v ? "var(--surface-2)" : "transparent", border: sourceEffective === v ? "1px solid color-mix(in srgb, var(--ink) 45%, transparent)" : "1px solid transparent" }}>{l}</button>
              ))}
            </div>
          )}

          {!annonce.main && !pages.length ? (
            // Horaires et programme se LISENT sur la page : sans page publiée, rien à écrire ici.
            <>
              <p style={{ margin: 0, fontSize: 14 }}>{CE_QUE_LA_PAGE_DONNE[annonce.page!]}</p>
              <p style={{ margin: 0, fontSize: 13, color: MUTED }}>{demo ? "Avec la formule Établissement, le Studio les reprend de votre page publiée et les tient à jour à chaque publication." : "Publiez d'abord votre page : le Studio les reprendra et les tiendra à jour à chaque publication."}</p>
              {demo ? <div><ButtonLink href="/upgrade?reason=studio">Voir la formule Établissement</ButtonLink></div> : <div><ButtonLink href="/dashboard/pages" variant="secondary">Aller à Mes pages</ButtonLink></div>}
            </>
          ) : sourceEffective === "page" ? (
            <>
              <p style={{ margin: 0, fontSize: 14 }}>{CE_QUE_LA_PAGE_DONNE[annonce.page!]}</p>
              <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Elle suivra chaque publication de votre page.</p>
              {choixDePage}
              {(pages.length === 1 || pilotee) && <p data-page-lue style={{ margin: 0, fontSize: 13, color: MUTED }}>Page : <strong style={{ color: "var(--ink)" }}>{pages.find(p => p.id === page)?.titre ?? pages[0]?.titre}</strong>{pilotee && pages.length > 1 ? ", à changer en haut du Studio" : ""}</p>}
              {lectureSoirees && <p role="status" style={{ margin: 0, fontSize: 13, color: MUTED }}>Lecture des soirées de « {pages.find(p => p.id === page)?.titre ?? "votre page"} »…</p>}
              {soirees.length > 0 && (
                <ul aria-label="Soirées de votre page" style={{ margin: 0, padding: 0, listStyle: "none", borderTop: "1px solid var(--line)" }}>
                  {soirees.map(x => (
                    <li key={x.cle} style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
                      <span style={{ fontSize: 14, minWidth: 0 }}><strong>{x.titre}</strong>{x.date ? <span style={{ color: MUTED }}> · {jourCourt(x.date)}</span> : null}</span>
                      {x.projetId
                        ? <ButtonLink size="sm" variant="ghost" href={`/dashboard/studio/${x.projetId}`}>Ouvrir l'annonce</ButtonLink>
                        : <Button size="sm" variant="secondary" loading={enCours === `soiree-${x.cle}`} disabled={!!enCours} onClick={() => cetteSoiree(x.cle)}>Préparer cette soirée</Button>}
                    </li>
                  ))}
                </ul>
              )}
              {voirSoirees && soireesLues === "echec" && (
                <p {...propsAnnonce("erreur")} data-lecture-ratee style={{ margin: 0, color: "var(--danger)", fontSize: 13, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  {/* v918 : dire la cause probable et le geste (« Relire » seul ne disait rien). */}
                  La lecture des soirées de votre page n&apos;a pas abouti : connexion coupée ou serveur occupé. Réessayez dans un instant.
                  <Button size="sm" variant="secondary" onClick={() => setRelire(n => n + 1)}>Réessayer</Button>
                  {/* Le choix « J'écris moi-même » est déjà juste au-dessus quand il existe : pas de doublon (26 déc.). */}
                  {!(annonce.page && annonce.main && pages.length > 0) && annonce.main && <Button size="sm" variant="ghost" onClick={() => { setSource("main"); setRefus("") }}>J&apos;écris moi-même</Button>}
                </p>
              )}
              {refus && <p {...propsAnnonce("erreur")} style={{ margin: 0, color: "var(--danger)", fontSize: 13 }}>{refus}</p>}
              {voirSoirees && soireesLues === "ok" && soirees.length === 0 ? (
                // F1 : rien à préparer — le bouton doré échouait avec un long message.
                <div {...propsAnnonce("info")} data-aucune-soiree style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 14 }}>
                  <span>Aucune soirée datée à venir sur votre page.</span>
                  <span style={{ fontSize: 13, color: MUTED }}>Ajoutez-la avec sa date dans votre page puis publiez, ou écrivez l&apos;annonce ici.</span>
                  <div><Button onClick={() => { setSource("main"); setRefus("") }}>J&apos;écris moi-même</Button></div>
                </div>
              ) : voirSoirees && soirees.length > 1 && toutesDemandees ? (
                <div role="group" aria-label="Préparer toutes les soirées" data-toutes-les-soirees className="qd-carte" style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8, fontSize: 13 }}>
                  <span>{phraseDeToutesLesSoirees(soirees.length, soirees.filter(x => x.projetId).length)}</span>
                  <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <Button size="sm" onClick={depuisLaPage} loading={enCours === "page"}>{`Préparer les ${soirees.length} soirées`}</Button>
                    <Button size="sm" variant="ghost" disabled={enCours === "page"} onClick={() => setToutesDemandees(false)}>Annuler</Button>
                  </span>
                </div>
              ) : voirSoirees && soireesLues === "echec" ? null : (
                // v862 : après une lecture ratée, deux issues claires (Relire, écrire soi-même)
                // au lieu d'un bouton doré qui relançait la même lecture.
                <div><Button onClick={soirees.length > 1 && voirSoirees ? () => setToutesDemandees(true) : depuisLaPage} loading={enCours === "page"} disabled={!page || !!enCours}>{soirees.length > 1 ? "Préparer toutes les soirées" : "Préparer depuis ma page"}</Button></div>
              )}
            </>
          ) : (
            <form onSubmit={aLaMain} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <p data-champs-vides style={{ margin: 0, fontSize: 13, color: MUTED }}>{CHAMPS_VIDES}</p>
              {/* P2 : repartir de la dernière annonce du même genre (texte seulement, jamais la date). */}
              {(() => {
                const brouillon = !demo && m ? dernierBrouillon(creations, usage, m.champs.map(c => c.id), page) : null
                if (!brouillon) return null
                if (Object.entries(brouillon).every(([k, v]) => faits[k] === v)) return <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Vérifiez le titre, le prix et la date.</p>
                return <div><Button type="button" size="sm" variant="ghost" onClick={() => {
                  // v615 : ce qui était déjà tapé se retrouve par « Annuler » (seuls les champs repris reviennent).
                  const avant = Object.fromEntries(Object.keys(brouillon).map(k => [k, faits[k] ?? ""]))
                  const tape = Object.values(avant).some(v => v.trim())
                  setFaits({ ...faits, ...brouillon })
                  if (tape) toast.info("Dernière annonce reprise", { action: { label: "Annuler", onClick: () => setFaits(f => ({ ...f, ...avant })) } })
                }}>Reprendre votre dernière annonce</Button></div>
              })()}
              {!demo && !pages.length && annonce.page && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Publiez une page pour que le Studio reprenne cette annonce tout seul. En attendant, écrivez-la ici.</p>}
              {/* Nom, adresse et Instagram viennent de la page choisie : on ne les redemande pas. */}
              {rangees(annonceVisible).map(r => Array.isArray(r)
        ? <div key={r[0].id} data-rangee style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 132px", gap: 8, alignItems: "start" }}>{rendreChamp(r[0])}{rendreChamp(r[1])}</div>
        : rendreChamp(r))}
              {!demo && AVEC_PHOTO.includes(usage) && (
                <div data-partir-photo style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>Photo</span>
                  {photo ? (
                    <>
                      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                        <Vignette src={photo} alt="La photo choisie" style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 6 }} />
                        <Button type="button" size="sm" variant="ghost" data-retirer-la-photo onClick={() => { setPhoto(""); setDroits(false) }}>Retirer la photo</Button>
                      </div>
                      <Switch label={ATTESTATION_PHOTO} checked={droits} onChange={setDroits} />
                    </>
                  ) : (
                    <>
                      <p style={{ margin: 0, fontSize: 13, color: MUTED, lineHeight: 1.5 }}>Le plat, la salle, l&apos;affiche du concert : prise avec votre téléphone, elle va sur l&apos;annonce.</p>
                      <div><Button type="button" size="sm" variant="secondary" data-partir-d-une-photo loading={importEnCours} onClick={() => fichierPhoto.current?.click()}>Partir d&apos;une photo</Button></div>
                    </>
                  )}
                  <input ref={fichierPhoto} type="file" accept="image/*" hidden aria-label="Choisir une photo sur cet appareil" onChange={ev => { const f = ev.target.files?.[0]; ev.target.value = ""; void importerLaPhoto(f) }} />
                  {refusPhoto && <p role="alert" style={{ margin: 0, color: "var(--danger)", fontSize: 13 }}>{refusPhoto}</p>}
                </div>
              )}
              {/* Cahier §4 : le style vient APRÈS ce qu'on annonce — celui par défaut, changeable ici. */}
              {m && modelesDeLUsage(usage).length > 1 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
                    <span style={{ fontSize: 14 }}>Style : <strong>{m.nom}</strong></span>
                    <Button type="button" size="sm" variant="secondary" aria-expanded={styleOuvert} aria-controls="creer-styles" onClick={() => setStyleOuvert(o => !o)}>{styleOuvert ? "Fermer les styles" : styleEnCreant ? "Tous les styles" : "Changer de style"}</Button>
                  </div>
                  {styleEnCreant && !styleOuvert && <div data-styles-conseilles><ChoixDuStyle usage={usage} valeur={modeleId} onChange={setModeleId} identite={identite} saisie={saisie} largeur={60} limite={6} libelle="Styles conseillés" titreMasque /></div>}
                  {styleOuvert && <div id="creer-styles"><ChoixDuStyle usage={usage} valeur={modeleId} onChange={setModeleId} identite={identite} saisie={saisie} largeur={68} /></div>}
                </div>
              )}
              {/* Sans page, la signature se tape ; elle passe après l'annonce, repliée une fois remplie. */}
              {signature.length > 0 && (
                <details open={signatureOuverte || signatureAFaire} onToggle={e => setSignatureOuverte((e.currentTarget as HTMLDetailsElement).open)} style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                  <summary className="studio-pli" style={{ cursor: "pointer", fontSize: 14, fontWeight: 600, minHeight: 32 }}>Signature{faits.nom ? ` · ${faits.nom}` : ""}</summary>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 10 }}>{signature.map(rendreChamp)}</div>
                </details>
              )}
              {choixDePage}
              {page && m?.formats.includes("a4") && <Switch label="QR de la page sur l'affiche A4" checked={avecQr} onChange={setAvecQr} />}
              {!demo && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Votre page publique ne change pas, et cette annonce ne suivra pas ses publications.</p>}
              {/* v618 : une soirée datée d'hier partait sans un mot dans le tiroir « Passées ». */}
              {!demo && estPassee(usage, faits, aujourdhui) && <p role="status" data-date-passee style={{ margin: 0, color: "var(--warning)", fontSize: 13 }}>Cette date est déjà passée : l&apos;annonce sera rangée avec les annonces passées. Vérifiez la date si elle est à venir.</p>}
              {refus && <p {...propsAnnonce("erreur")} style={{ margin: 0, color: "var(--danger)", fontSize: 13 }}>{refus}</p>}
              {demo ? (
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <ButtonLink href="/upgrade?reason=studio" variant="secondary">Enregistrer et publier : formule Établissement</ButtonLink>
                  <span style={{ fontSize: 13, color: MUTED }}>Essai sur un commerce fictif : rien n&apos;est enregistré.</span>
                </div>
              ) : <div><Button type="submit" loading={enCours === "main"}>Créer l&apos;annonce</Button></div>}
            </form>
          )}
        </div>
        {apercu}
      </div>
      {compact && apercu && !apercuEnVue && !tuilesEnVue && !feuille && (
        <button type="button" data-vignette-apercu aria-label="Agrandir l'aperçu" aria-haspopup="dialog" onClick={() => setFeuille(true)}
          style={{ position: "fixed", right: 12, bottom: "calc(12px + env(safe-area-inset-bottom))", zIndex: 30, padding: 4, minWidth: 44, minHeight: 44, border: "1px solid var(--line)", borderRadius: 9, background: "var(--surface-2, #121110)", boxShadow: "0 6px 24px rgba(0,0,0,.45)", cursor: "pointer" }}>
          <span aria-hidden style={{ display: "block", pointerEvents: "none" }}><Apercu modeleId={m!.id} usage={usage} format={formatVu!} identite={identite} saisie={saisie} largeur={haute ? 56 : 76} /></span>
        </button>
      )}
      {compact && <Modal open={feuille && !!apercu} onClose={() => setFeuille(false)} title="Aperçu">{vueApercu(true)}</Modal>}
    </div>
  )
}
