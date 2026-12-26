"use client"

// La banque de styles du Studio (v457), regroupée PAR STYLE.
//
// Retour du 9 déc. : « les modèles actuels trop grands, on comprend rien, il
// faudrait qu'ils soient regroupés : les différents formats possibles pour un
// seul thème ». La galerie montrait chaque modèle, usage par usage, en deux
// grandes vignettes. Ici : une carte par style, ses trois formats côte à côte
// en petit ; « Voir » ouvre le style sur chacune des sept annonces ; « Choisir »
// règle d'un geste le modèle de toutes les annonces.

import { PHRASE_SANS_REPONSE } from "@/lib/studio/lectures"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Button, ButtonLink } from "@/components/ui/Button"
import { phraseDeLaPageAssortie } from "@/lib/studio/pageAssortie"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { Input } from "@/components/ui/Input"
import { useToast } from "@/components/Toast"
import { useIsMobile } from "@/lib/useIsMobile"
import { lire, ecrire } from "@/lib/memoireDuNavigateur"
import { RenduScene } from "@/lib/studio/RenduScene"
import { FORMATS, type FormatId } from "@/lib/studio/scene"
import { COLLECTIONS, collectionDes, modele, modelesDeLUsage, sceneDuProjet, type Collection } from "@/lib/studio/modeles"
import { formatsDansLOrdre } from "@/lib/studio/parcours"
import { stylesConseilles } from "@/lib/studio/banque/conseil"
import { stylesTrouves } from "@/lib/studio/banque/recherche"
import { styleDeSaisonLe } from "@/lib/studio/banque/saison"
import { LIBELLE_USAGE, USAGES_STUDIO } from "@/lib/studio/preferences"
import type { Identite } from "@/lib/studio/identite"
import type { Usage } from "@/lib/studio/changements"
import { POLICES_APERCU } from "./polices"
import { exempleDuStyle } from "@/lib/studio/banque/exemples"
import { FAITS_DEMO } from "./demo"
import { enregistrerPreferences } from "./actionsDuCompte"
import { arretDuChoix, auClavierDuChoix } from "@/components/ui/choixUnique"
import { Star } from "lucide-react"
import { favorisDevant, PHRASE_FAVORIS_PLEIN } from "@/lib/studio/favoris"
import { useFavoris } from "./useFavoris"
import type { Marque } from "@/lib/studio/marque"

const MUTED = "var(--muted)"
const VOS_COULEURS = "Vos couleurs"
const ambianceDe = (c: Collection) => c.ambiance ?? VOS_COULEURS
/** v836 (audit) : « Vos couleurs » se confondait avec « Aux couleurs de ma page » ; ce sont les styles qui n'ont pas de couleurs à eux. */
const libelleAmbiance = (a: string) => (a === VOS_COULEURS ? "Toujours à vos couleurs" : a)
const FAVORIS = "Favoris"
/** v853 : les styles choisis pour cette page (saison, actuel, conseillés), ouverts d'abord : 448 styles d'un coup, c'était trop. */
const CONSEILLES = "Pour vous"

/** L9 : l'étoile d'un style. 44 px au doigt ; pressée = gardé en favori. */
function EtoileFavori({ c, favori, onBasculer, style }: { c: Collection; favori: boolean; onBasculer: (id: string) => void; style?: React.CSSProperties }) {
  return (
    <button type="button" aria-pressed={favori} data-favori={c.id} aria-label={favori ? `Retirer ${c.nom} des favoris` : `Garder ${c.nom} en favori`} title={favori ? "Retirer des favoris" : "Garder en favori"}
      onClick={e => { e.stopPropagation(); onBasculer(c.id) }}
      style={{ ...SANS_HABIT, cursor: "pointer", width: 44, height: 44, display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: 99, color: favori ? "var(--gold, #C9A84C)" : MUTED, flexShrink: 0, ...style }}>
      <Star size={20} aria-hidden fill={favori ? "currentColor" : "none"} strokeWidth={1.75} />
    </button>
  )
}

/** Les faits d'exemple d'une annonce, signés du nom du commerce quand on le connaît ; avec un modèle, l'exemple parle du métier de son style (v576). */
export const faitsDExemple = (usage: Usage, identite: Identite, modeleId = ""): Record<string, string> => ({
  ...FAITS_DEMO[usage],
  ...exempleDuStyle(modeleId, usage),
  nom: identite.nom || FAITS_DEMO[usage].nom,
  instagram: identite.instagram || FAITS_DEMO[usage].instagram,
  logo: identite.logo,
  // Le commerce est connu mais sans adresse : rien plutôt que « Votre adresse » sous son vrai nom.
  adresse: identite.nom ? identite.adresse : FAITS_DEMO[usage].adresse,
})

/** Un aperçu exact (même scène que le fichier), à la largeur donnée. */

/**
 * I3 : un bouton sans habit, qui garde son contour de focus. `all: "unset"` en style en ligne remettait aussi
 * `outline` à zéro — la règle globale `:focus-visible` ne pouvait plus le rendre : au clavier, aucune carte ne se voyait choisie.
 */
const SANS_HABIT = { appearance: "none", background: "none", border: "none", margin: 0, padding: 0, font: "inherit", lineHeight: "inherit", letterSpacing: "inherit", color: "inherit", textAlign: "left" } as const

export function Apercu({ modeleId, usage, format, identite, faits, saisie, largeur, couleursPage = false }: { modeleId: string; usage: Usage; format: FormatId; identite: Identite; faits?: Record<string, string>; /** Ce qui est déjà écrit : posé sur l'exemple du style, champ par champ. */ saisie?: Record<string, string>; largeur: number; /** v830 : l'exemple peint aux couleurs de la page (« Aux couleurs de ma page »). */ couleursPage?: boolean }) {
  const m = modele(modeleId, usage)
  if (!m) return null
  const f = m.formats.includes(format) ? format : m.formats[0]
  return (
    <div aria-hidden style={{ borderRadius: 4, overflow: "hidden", boxShadow: "0 4px 18px rgba(0,0,0,0.35)", width: largeur, flexShrink: 0 }}>
      <RenduScene scene={sceneDuProjet(m, f, faits ?? { ...faitsDExemple(usage, identite, m.id), ...saisie, ...(couleursPage ? { couleurs: "page" } : {}) }, identite)} largeur={largeur} polices={POLICES_APERCU} />
    </div>
  )
}

/**
 * v830 : « Couleurs des styles » ou « Aux couleurs de ma page » — deux choix côte à côte, toujours visibles.
 * Le second peint TOUS les styles avec les couleurs de la page : chacun garde son décor et ses polices.
 */
export type VueDesCouleurs = "style" | "page"
const VUES_COULEURS: VueDesCouleurs[] = ["style", "page"]
export function ChoixDesCouleurs({ valeur, onChange, desactive, libelles = { style: "Couleurs des styles", page: "Aux couleurs de ma page" } }: { valeur: VueDesCouleurs; onChange: (v: VueDesCouleurs) => void; desactive?: boolean; libelles?: Record<VueDesCouleurs, string> }) {
  return (
    <div role="radiogroup" aria-label="Couleurs" data-choix-couleurs onKeyDown={desactive ? undefined : auClavierDuChoix(VUES_COULEURS, valeur, v => onChange(v as VueDesCouleurs))}
      style={{ display: "flex", padding: 3, gap: 3, borderRadius: 12, background: "rgba(255,255,255,0.05)", border: "1px solid var(--line)", alignSelf: "flex-start", maxWidth: "100%", flexWrap: "wrap" }}>
      {VUES_COULEURS.map(v => {
        const actif = valeur === v
        return (
          <button key={v} type="button" role="radio" aria-checked={actif} data-choix-id={v} tabIndex={arretDuChoix(VUES_COULEURS, valeur, v)} disabled={desactive} onClick={() => onChange(v)}
            style={{ minHeight: 40, padding: "0 14px", borderRadius: 9, border: 0, cursor: desactive ? "default" : "pointer", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", color: actif ? "#14110A" : desactive ? "var(--muted)" : "var(--ink)", background: actif ? "var(--gold, #C9A84C)" : "transparent" }}>
            {libelles[v]}
          </button>
        )
      })}
    </div>
  )
}

/** Les trois formats d'un style, côte à côte, sur l'annonce de soirée. */
export function Triptyque({ c, identite, echelle = 1 }: { c: Collection; identite: Identite; echelle?: number }) {
  const id = c.modeles.soiree ?? ""
  return (
    <div style={{ display: "flex", gap: 8 * echelle, alignItems: "flex-end", justifyContent: "center", padding: `${14 * echelle}px ${10 * echelle}px`, background: "rgba(255,255,255,0.035)", borderRadius: 10 }}>
      <Apercu modeleId={id} usage="soiree" format="story" identite={identite} largeur={Math.round(62 * echelle)} />
      <Apercu modeleId={id} usage="soiree" format="post" identite={identite} largeur={Math.round(88 * echelle)} />
      <Apercu modeleId={id} usage="soiree" format="a4" identite={identite} largeur={Math.round(76 * echelle)} />
    </div>
  )
}

/**
 * Le style de saison du jour (v565), au jour du commerce, calculé APRÈS le montage :
 * le rendu du serveur et celui du navigateur peuvent tomber de part et d'autre de minuit, et le premier rendu doit être le même des deux côtés.
 */
function useStyleDeSaison() {
  const [saison, setSaison] = useState<ReturnType<typeof styleDeSaisonLe>>(null)
  useEffect(() => { setSaison(styleDeSaisonLe(Date.now())) }, [])
  return saison
}

/**
 * `conseiller` : l'identité est celle d'une VRAIE page (pas la démo) — les
 * styles qui lui vont passent en tête, avec leur raison. `indices` : ce qui
 * nomme le commerce en plus de son nom (le titre de la page).
 */
/** v841 : une page de styles (les conseillés et le style de saison passent devant). */
const PAR_PAGE = 24

export function GalerieDesStyles({ identite, modelesActuels, peutChoisir, conseiller = false, indices = [], marque, nomDeLaPage }: { identite: Identite; modelesActuels?: Partial<Record<Usage, string>>; peutChoisir: boolean; conseiller?: boolean; indices?: readonly string[]; /** v830 : la marque enregistrée (elle dit si les annonces prennent déjà les couleurs de la page). */ marque?: Marque; /** Le titre de la page dont on montre les couleurs. */ nomDeLaPage?: string }) {
  const router = useRouter()
  const toast = useToast()
  const [filtre, setFiltreBrut] = useState<string | null>(null)
  // Le filtre survit au détail ET au retour sur l'onglet (UX §5 : ne pas l'effacer).
  // Seulement une ambiance qui existe encore : un filtre d'avant un déploiement viderait la grille.
  useEffect(() => { const f = lire("studio:filtre-styles", "onglet"); if (f && (f === FAVORIS || f === CONSEILLES || f === "Tous" || COLLECTIONS.some(c => ambianceDe(c) === f))) setFiltreBrut(f) }, [])
  const setFiltre = (f: string) => { setFiltreBrut(f); ecrire("studio:filtre-styles", f, "onglet") }
  // v556 : trente-huit styles ne se parcourent plus d'un coup d'œil — on cherche un nom, un métier, une ambiance.
  const [cherche, setCherche] = useState("")
  // v841 : 448 styles d'un bloc faisaient 52 000 px sur téléphone — on en montre une page, puis « Voir plus ».
  const [montres, setMontres] = useState(PAR_PAGE)
  useEffect(() => { setMontres(PAR_PAGE) }, [filtre, cherche])
  const enRecherche = cherche.trim() !== ""
  const [ouvert, setOuvert] = useState<Collection | null>(null)
  const [enCours, setEnCours] = useState<string | null>(null)
  // v830 : tous les styles aux couleurs de la page, d'un geste. Part du réglage enregistré ; un changement de vue reste le temps de l'onglet.
  const [vue, setVueBrute] = useState<VueDesCouleurs>(marque?.couleurs === "page" ? "page" : "style")
  useEffect(() => { const v = lire("studio:couleurs-styles", "onglet"); if (v === "page" || v === "style") setVueBrute(v) }, [])
  const setVue = (v: VueDesCouleurs) => { setVueBrute(v); ecrire("studio:couleurs-styles", v, "onglet") }
  const auxCouleursDeLaPage = vue === "page"
  // Téléphone : deux colonnes, une miniature par style (16 cartes empilées
  // faisaient 5 000 px). Le détail garde tous les formats et « Choisir ».
  const compact = useIsMobile("md")
  const actuel = modelesActuels ? collectionDes(modelesActuels) : null
  // L9 : les favoris, en tête des filtres dès qu'il y en a un ; un filtre « Favoris » vidé revient à « Tous ».
  const { favoris, basculer } = useFavoris()
  const basculerFavori = (id: string) => {
    const r = basculer(id)
    if (r.plein) toast.error(PHRASE_FAVORIS_PLEIN)
    else if (!r.garde) toast.error("Ce navigateur refuse de garder les favoris (navigation privée ?).")
  }
  // v842 : un filtre est une AMBIANCE d'au moins deux styles — « à vos couleurs » (une propriété) et les filtres d'un seul style sortent du rail.
  const ambiancesFiltrables = [...new Set(COLLECTIONS.map(ambianceDe))].filter(a => a !== VOS_COULEURS && COLLECTIONS.filter(c => ambianceDe(c) === a).length > 1)
  const conseils = conseiller ? stylesConseilles(identite, indices, 12) : []
  const raisonDe = new Map(conseils.map(c => [c.id, c.raison]))
  // v856 : le badge pour les trois meilleurs seulement — sur douze cartes, il ne signalait plus rien.
  const troisPremiers = new Set(conseils.slice(0, 3).map(c => c.id))
  // v565 : le style de la fête qui approche passe devant tout le monde, le temps de sa période.
  const saison = useStyleDeSaison()
  const pourVous = [...new Set([saison?.id, actuel?.id, ...conseils.map(c => c.id)].filter((id): id is string => !!id))].filter(id => COLLECTIONS.some(c => c.id === id))
  // Une sélection d'au moins quatre styles s'ouvre d'abord ; sinon (démo, page sans indice) tout le catalogue, comme avant.
  const avecPourVous = pourVous.length >= 4
  const filtreDemande = filtre ?? (avecPourVous ? CONSEILLES : "Tous")
  const filtreVu = (filtreDemande === FAVORIS && !favoris.length) || (filtreDemande === CONSEILLES && !avecPourVous) || (filtreDemande !== FAVORIS && filtreDemande !== CONSEILLES && filtreDemande !== "Tous" && !ambiancesFiltrables.includes(filtreDemande)) ? "Tous" : filtreDemande
  const ambiances = [...(avecPourVous ? [CONSEILLES] : []), "Tous", ...(favoris.length ? [FAVORIS] : []), ...ambiancesFiltrables]
  const rangConseil = (c: Collection) => { if (c.id === saison?.id) return -1; const i = conseils.findIndex(x => x.id === c.id); return i < 0 ? conseils.length : i }
  // Tri stable : les conseillés d'abord (dans l'ordre du conseil), le reste dans l'ordre de la banque.
  // Une recherche parcourt TOUTE la banque (le filtre d'ambiance s'efface le temps qu'elle dure) et donne son propre ordre.
  const visibles = enRecherche ? stylesTrouves(cherche, COLLECTIONS) : filtreVu === CONSEILLES ? pourVous.map(id => COLLECTIONS.find(c => c.id === id)).filter((c): c is Collection => !!c) : filtreVu === FAVORIS ? favorisDevant(COLLECTIONS.filter(c => favoris.includes(c.id)), c => c.id, favoris) : COLLECTIONS.filter(c => filtreVu === "Tous" || ambianceDe(c) === filtreVu)
    .map((c, i) => ({ c, i })).sort((a, b) => rangConseil(a.c) - rangConseil(b.c) || a.i - b.i).map(x => x.c)

  async function choisir(c: Collection) {
    setEnCours(c.id)
    // Ce qu'on voit est ce qu'on obtient : choisi « aux couleurs de ma page », le style les prend aussi sur les annonces.
    const couleursVoulues = auxCouleursDeLaPage ? "page" as const : "" as const
    const marqueAvant = marque
    const marqueChange = !!marque && marque.couleurs !== couleursVoulues
    const r = await enregistrerPreferences({ modeles: c.modeles, ...(marqueChange ? { marque: { ...marque, couleurs: couleursVoulues, ...(couleursVoulues === "page" ? { accent: "" } : {}) } } : {}) /* v845 : « ma page » et « ma couleur » s'excluent, comme dans Réglages */ }).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
    // v615 : un choix fait annonce par annonce se retrouve par « Annuler ».
    const avant = modelesActuels && Object.keys(modelesActuels).length ? modelesActuels : null
    toast.success(`Style « ${c.nom} » choisi pour vos prochaines annonces${auxCouleursDeLaPage && c.ambiance ? ", aux couleurs de votre page" : ""}`, avant ? { action: { label: "Annuler", onClick: () => { void enregistrerPreferences({ modeles: avant, ...(marqueChange && marqueAvant ? { marque: marqueAvant } : {}) }).then(x => { if (x.ok) { toast.success("Styles d'avant repris"); router.refresh() } else toast.error(x.phrase) }, () => toast.error(PHRASE_SANS_REPONSE)) } } } : undefined)
    setOuvert(null)
    router.refresh()
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {/* Pas de paragraphe d'introduction : les cartes parlent d'elles-mêmes, les
          conseillés sont en tête et portent leur badge. Une seule ligne de filtres, petits. */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <ChoixDesCouleurs valeur={vue} onChange={setVue} />
        <p role="status" style={{ margin: 0, fontSize: 13, color: MUTED }}>{auxCouleursDeLaPage
          ? `Tous les styles aux couleurs ${nomDeLaPage ? `de « ${nomDeLaPage} »` : "de votre page"} : chacun garde son décor et ses polices.`
          : "Chaque style avec ses propres couleurs. Passez sur « Aux couleurs de ma page » pour les voir tous à vos couleurs."} Ce n&apos;est qu&apos;un aperçu : rien ne change tant que vous n&apos;utilisez pas un style.</p>
      </div>
      <Input type="search" aria-label="Chercher un style" placeholder="Chercher un style ou un métier" value={cherche} onChange={e => setCherche(e.target.value)} enterKeyHint="search" autoComplete="off" />
      {enRecherche && (
        <p role="status" style={{ margin: 0, fontSize: 13, color: MUTED, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {visibles.length === 0 ? "Aucun style ne correspond. Essayez un métier (pizzeria, pub, glacier) ou une ambiance (festif, élégant)." : visibles.length === 1 ? "1 style trouvé" : `${visibles.length} styles trouvés`}
          <Button size="sm" variant="ghost" onClick={() => setCherche("")}>Voir tous les styles</Button>
        </p>
      )}
      {!enRecherche && <div role="radiogroup" aria-label="Filtrer par ambiance" onKeyDown={auClavierDuChoix(ambiances, filtreVu, setFiltre)} style={{ display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "none" }}>
        {ambiances.map(a => {
          const n = a === "Tous" ? COLLECTIONS.length : a === CONSEILLES ? pourVous.length : a === FAVORIS ? favoris.length : COLLECTIONS.filter(c => ambianceDe(c) === a).length
          const actif = filtreVu === a
          return (
            <button key={a} type="button" role="radio" aria-checked={actif} data-choix-id={a} tabIndex={arretDuChoix(ambiances, filtreVu, a)} onClick={() => setFiltre(a)}
              style={{ flexShrink: 0, minHeight: 44, padding: "0 14px", borderRadius: 99, cursor: "pointer", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", color: "var(--ink)", background: actif ? "rgba(201,168,76,0.16)" : "rgba(255,255,255,0.05)", border: actif ? "1px solid rgba(201,168,76,0.75)" : "1px solid var(--line)" }}>
              {libelleAmbiance(a)} <span style={{ color: MUTED, fontWeight: 400 }}>{n}</span>
            </button>
          )
        })}
      </div>}
      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: compact ? "repeat(2, minmax(0, 1fr))" : "repeat(auto-fill, minmax(min(100%, 240px), 1fr))", gap: compact ? 8 : 10 }}>
        {visibles.slice(0, montres).map(c => {
          const estActuel = actuel?.id === c.id
          if (compact) return (
            <li key={c.id} className="qd-carte" style={{ padding: 0, overflow: "hidden", position: "relative", outline: estActuel ? "2px solid var(--gold, #C9A84C)" : undefined }}>
              {/* v842 : l'étoile sous la vignette, à hauteur du nom (posée sur l'affiche, elle en cachait un coin). */}
              <EtoileFavori c={c} favori={favoris.includes(c.id)} onBasculer={basculerFavori} style={{ position: "absolute", bottom: 2, right: 2, zIndex: 1 }} />
              <button type="button" onClick={() => setOuvert(c)} aria-label={`Voir le style ${c.nom}`} style={{ ...SANS_HABIT, cursor: "pointer", display: "flex", flexDirection: "column", gap: 6, padding: 8, width: "100%", boxSizing: "border-box" }}>
                <span style={{ display: "flex", justifyContent: "center", padding: "6px 0", background: "rgba(255,255,255,0.035)", borderRadius: 8 }}>
                  <Apercu modeleId={c.modeles.soiree ?? ""} usage="soiree" format="post" identite={identite} largeur={118} couleursPage={auxCouleursDeLaPage} />
                </span>
                <strong style={{ fontSize: 14, paddingRight: 36 }}>{c.nom}</strong>
                <span style={{ display: "flex", gap: 4, flexWrap: "wrap", paddingRight: 36 }}>
                  {estActuel ? <Badge tone="accent">Style par défaut</Badge> : c.id === saison?.id ? <Badge tone="accent">De saison</Badge> : troisPremiers.has(c.id) ? <Badge tone="success">Conseillé</Badge> : <span data-ambiance style={{ fontSize: 13, color: "var(--muted)" }}>{libelleAmbiance(ambianceDe(c))}</span>}
                </span>
              </button>
            </li>
          )
          return (
            <li key={c.id} className="qd-carte" style={{ padding: 8, display: "flex", flexDirection: "column", gap: 8, outline: estActuel ? "2px solid var(--gold, #C9A84C)" : undefined }}>
              {/* Toute l'image ouvre le détail : plus de bouton « Voir en grand » à côté. */}
              {/* UX §5 : un format principal, le même sur toutes les cartes (le post), en grand ; les autres dans le détail. */}
              <button type="button" onClick={() => setOuvert(c)} aria-label={`Voir le style ${c.nom} sur toutes les annonces`} title="Voir le style" style={{ ...SANS_HABIT, cursor: "zoom-in", display: "block", borderRadius: 10 }}>
                {/* La tuile : la vignette est une carte cliquable, pas un bouton dessiné. */}
                <div style={{ display: "flex", justifyContent: "center", padding: "10px 0", background: "rgba(255,255,255,0.035)", borderRadius: 10 }}>
                  <Apercu modeleId={c.modeles.soiree ?? ""} usage="soiree" format="post" identite={identite} largeur={180} couleursPage={auxCouleursDeLaPage} />
                </div>
              </button>
              <div style={{ display: "flex", gap: 6, alignItems: "center", minWidth: 0, flexWrap: "wrap" }}>
                {/* Un badge long (« Chaleureux ») passait sous les boutons : le nom a sa ligne, les boutons la leur. */}
                <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0, flex: "1 0 100%" }}>
                  <span style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                    <strong style={{ fontSize: 14 }}>{c.nom}</strong>
                    {estActuel ? <Badge tone="accent">Style par défaut</Badge> : c.id === saison?.id ? <Badge tone="accent">De saison</Badge> : troisPremiers.has(c.id) ? <Badge tone="success">Conseillé</Badge> : <span data-ambiance style={{ fontSize: 13, color: "var(--muted)" }}>{libelleAmbiance(ambianceDe(c))}</span>}
                  </span>
                </span>
                {/* La raison du conseil se lit à la demande, dans le détail. */}
                <EtoileFavori c={c} favori={favoris.includes(c.id)} onBasculer={basculerFavori} />
                <Button size="sm" variant="ghost" onClick={() => setOuvert(c)} aria-label={`Voir le style ${c.nom}`} style={{ flexShrink: 0 }}>Voir le style</Button>
                {peutChoisir && !estActuel && <Button size="sm" variant="secondary" loading={enCours === c.id} disabled={!!enCours && enCours !== c.id} onClick={() => choisir(c)} style={{ flexShrink: 0 }}>Choisir</Button>}
              </div>
            </li>
          )
        })}
      </ul>
      {visibles.length > montres && (
        <div data-voir-plus-styles style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 13, color: MUTED }}>{montres} styles sur {visibles.length}</span>
          <Button variant="secondary" fullWidth={compact} onClick={() => setMontres(n => n + PAR_PAGE)}>Voir {Math.min(PAR_PAGE, visibles.length - montres)} styles de plus</Button>
        </div>
      )}
      {filtreVu === CONSEILLES && !enRecherche && (
        <div data-tout-le-catalogue style={{ display: "flex", justifyContent: "center" }}>
          <Button variant="secondary" fullWidth={compact} onClick={() => setFiltre("Tous")}>Voir tout le catalogue ({COLLECTIONS.length} styles)</Button>
        </div>
      )}
      {ouvert && (
        <DetailDuStyle c={ouvert} identite={identite} couleursPage={auxCouleursDeLaPage} onCouleurs={setVue} raison={ouvert.id === saison?.id ? saison.raison : raisonDe.get(ouvert.id)} onClose={() => setOuvert(null)}
          etoile={<EtoileFavori c={ouvert} favori={favoris.includes(ouvert.id)} onBasculer={basculerFavori} />}
          action={!peutChoisir ? <ButtonLink href="/upgrade?reason=studio">Créer avec ce style — formule Multi-sites</ButtonLink> : actuel?.id !== ouvert.id ? <Button loading={enCours === ouvert.id} onClick={() => choisir(ouvert)}>{auxCouleursDeLaPage && ouvert.ambiance ? "Utiliser à mes couleurs pour mes annonces" : "Utiliser pour mes prochaines annonces"}</Button> : <Badge tone="accent">Style par défaut</Badge>} />
      )}
    </div>
  )
}

/** Un style sur chacune des annonces, tous ses formats côte à côte. */
function DetailDuStyle({ c, identite, raison, onClose, action, etoile, couleursPage = false, onCouleurs }: { c: Collection; identite: Identite; raison?: string; onClose: () => void; action?: React.ReactNode; etoile?: React.ReactNode; couleursPage?: boolean; /** v836 : voir ce style à mes couleurs sans quitter la fenêtre. */ onCouleurs?: (v: VueDesCouleurs) => void }) {
  const [usage, setUsage] = useState<Usage>("soiree")
  const id = c.modeles[usage] ?? ""
  const m = modele(id, usage)
  const formats = m ? formatsDansLOrdre(m.formats) : []
  // UX §5 : sur téléphone, UNE prévisualisation à la fois, un sélecteur de format, puis « Choisir ce style ».
  const compact = useIsMobile("md")
  const [formatVu, setFormatVu] = useState<FormatId>("story")
  const fVu = formats.includes(formatVu) ? formatVu : formats[0]
  const largeur = (f: FormatId) => (FORMATS[f].h / FORMATS[f].w > 1.6 ? 150 : f === "a4" ? 176 : f === "paysage" ? 300 : 200)
  return (
    <Modal open onClose={onClose} maxWidth={960} title={<span>{c.nom} <span style={{ fontWeight: 400, color: MUTED, fontSize: 14 }}>· {libelleAmbiance(ambianceDe(c))}</span></span>} footer={<span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>{etoile}{action}</span>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {raison && <p style={{ margin: 0, fontSize: 13, color: "var(--success)", fontWeight: 600 }}>{raison.startsWith("De saison") ? raison : `Conseillé pour votre page · ${raison}`}</p>}
        <p style={{ margin: 0, fontSize: 13, color: MUTED }}>{c.pourQui ?? c.description}</p>
        {phraseDeLaPageAssortie(c.id, c.nom) && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>{phraseDeLaPageAssortie(c.id, c.nom)}</p>}
        {c.ambiance && onCouleurs && <ChoixDesCouleurs valeur={couleursPage ? "page" : "style"} onChange={onCouleurs} libelles={{ style: "Couleurs du style", page: "À mes couleurs" }} />}
        <span style={{ fontSize: 13, fontWeight: 600 }}>Voir l&apos;exemple pour :</span>
        <div role="group" aria-label="Annonce" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none" }}>
          {USAGES_STUDIO.map(u => <Button key={u} size="sm" variant={usage === u ? "secondary" : "ghost"} aria-pressed={usage === u} onClick={() => setUsage(u)} style={{ flexShrink: 0 }}>{LIBELLE_USAGE[u]}</Button>)}
        </div>
        {compact && fVu ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
            {formats.length > 1 && (
              <div role="group" aria-label="Format" style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                {formats.map(f => <Button key={f} size="sm" variant={fVu === f ? "secondary" : "ghost"} aria-pressed={fVu === f} onClick={() => setFormatVu(f)}>{FORMATS[f].libelle}</Button>)}
              </div>
            )}
            <Apercu modeleId={id} usage={usage} format={fVu} identite={identite} largeur={fVu === "story" || fVu === "rappel" ? 190 : 260} couleursPage={couleursPage} />
          </div>
        ) : (
        <div style={{ display: "flex", gap: 16, overflowX: "auto", paddingBottom: 8, alignItems: "flex-end" }}>
          {formats.map(f => (
            <figure key={f} style={{ margin: 0, display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
              <Apercu modeleId={id} usage={usage} format={f} identite={identite} largeur={largeur(f)} couleursPage={couleursPage} />
              <figcaption style={{ fontSize: 13, color: MUTED }}>{FORMATS[f].libelle}</figcaption>
            </figure>
          ))}
        </div>
        )}
        <p style={{ margin: 0, fontSize: 13, color: MUTED }}>{!c.ambiance ? "Aux couleurs et à la police de votre page." : couleursPage ? "Montré aux couleurs de votre page : c'est ainsi qu'il sera posé sur vos annonces." : "Couleurs du style ; chaque annonce peut prendre celles de votre page."}</p>
      </div>
    </Modal>
  )
}

/**
 * Choisir le style d'UNE annonce, en voyant chaque style avec ce contenu-là :
 * utilisé dans « Créer à la main » et dans l'éditeur d'une annonce.
 */
/** F5 (v721) : les `n` premiers styles d'une liste déjà classée ; le style en cours, s'il n'y est pas, prend la dernière place. */
export function premiersConseilles<T extends { id: string }>(classes: readonly T[], valeur: string, n: number): T[] {
  const tete = classes.slice(0, n)
  if (tete.some(m => m.id === valeur)) return tete
  const actuel = classes.find(m => m.id === valeur)
  return actuel ? [...tete.slice(0, Math.max(0, n - 1)), actuel] : tete
}

export function ChoixDuStyle({ usage, valeur, onChange, identite, faits, saisie, desactive, libelle = "Style", largeur = 60, titreMasque = false, limite }: { /** F5 (v721) : seulement les N premiers conseillés, sans recherche — le style en cours y reste. */ limite?: number; usage: Usage; valeur: string; onChange: (id: string) => void; identite: Identite; faits?: Record<string, string>; saisie?: Record<string, string>; desactive?: boolean; libelle?: string; largeur?: number; /** Le titre est déjà donné au-dessus : la légende reste pour les lecteurs d'écran. */ titreMasque?: boolean }) {
  // Le style en cours reste sous les yeux : rangé loin dans le bandeau, on ne voyait pas lequel était pris.
  const [cherche, setCherche] = useState("")
  const bandeau = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = bandeau.current?.querySelector<HTMLElement>('[aria-checked="true"]')
    const b = bandeau.current
    // Le style en cours n'est pas parmi les trouvés : la liste se relit depuis son début.
    if (b) b.scrollLeft = el ? Math.max(0, el.offsetLeft - b.offsetLeft - 8) : 0
  }, [valeur, usage, cherche])
  // Les styles qui vont avec la page d'abord ; le style en cours garde sa place dans la liste.
  const saison = useStyleDeSaison()
  // L9 : les favoris du gérant passent devant le conseil et la saison.
  const { favoris } = useFavoris()
  const ordre = [...new Set([...favoris, ...(saison ? [saison.id] : []), ...stylesConseilles(identite).map(c => c.id)])]
  const rang = (theme?: string) => { const i = theme ? ordre.indexOf(theme) : -1; return i < 0 ? ordre.length : i }
  const tous = modelesDeLUsage(usage).map((m, i) => ({ m, i })).sort((a, b) => rang(a.m.theme) - rang(b.m.theme) || a.i - b.i).map(x => x.m)
  // v559 : trente-huit vignettes à faire défiler — on cherche un nom, un métier, une ambiance (même moteur que la galerie).
  const trouves = cherche.trim() ? stylesTrouves(cherche, COLLECTIONS).map(c => c.id) : null
  const modeles = limite ? premiersConseilles(tous, valeur, limite) : trouves ? trouves.map(id => tous.find(m => m.theme === id)).filter((m): m is (typeof tous)[number] => !!m) : tous
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
      <legend style={titreMasque ? { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" } : { fontSize: 13, fontWeight: 600, marginBottom: 8 }}>{libelle}</legend>
      {!limite && tous.length > 12 && (
        <div style={{ marginBottom: 8 }}>
          <Input type="search" aria-label="Chercher un style" placeholder="Chercher un style ou un métier" value={cherche} onChange={e => setCherche(e.target.value)} enterKeyHint="search" autoComplete="off" disabled={desactive} />
          {trouves && modeles.length === 0 && <p role="status" style={{ margin: "6px 0 0", fontSize: 13, color: MUTED }}>Aucun style ne correspond. Essayez un métier (pizzeria, pub) ou une ambiance (festif, élégant).</p>}
        </div>
      )}
      <div ref={bandeau} role="radiogroup" aria-label={libelle} onKeyDown={desactive ? undefined : auClavierDuChoix(modeles.map(m => m.id), valeur, onChange)} style={{ display: "flex", gap: 10, overflowX: "auto", padding: "2px 2px 8px" }}>
        {modeles.map(m => {
          const actif = m.id === valeur
          return (
            <button key={m.id} type="button" role="radio" aria-checked={actif} disabled={desactive} data-choix-id={m.id} tabIndex={arretDuChoix(modeles.map(x => x.id), valeur, m.id)} onClick={() => onChange(m.id)}
              style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: 6, borderRadius: 10, cursor: desactive ? "default" : "pointer", background: "transparent", color: "var(--ink)", border: actif ? "2px solid var(--gold, #C9A84C)" : "1px solid var(--line)", minHeight: 44 }}>
              <Apercu modeleId={m.id} usage={usage} format="story" identite={identite} faits={faits} saisie={saisie} largeur={largeur} />
              <span style={{ fontSize: 13, maxWidth: largeur + 16, textAlign: "center", lineHeight: 1.25 }}>{m.theme && favoris.includes(m.theme) && <Star size={11} aria-label="favori" fill="currentColor" style={{ color: "var(--gold, #C9A84C)", marginRight: 3, verticalAlign: -1 }} />}{m.palette ? m.nom : `${m.nom} · vos couleurs`}</span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
