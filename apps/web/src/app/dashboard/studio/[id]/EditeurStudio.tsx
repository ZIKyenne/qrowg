"use client"

// L'éditeur d'une création du Studio, rangé dans l'ordre de ce que vient y
// faire le gérant :
//  · « Avant de publier » (en tête, s'il y a lieu) : ce qui bloque — une date
//    ou une heure lue dans la page, une relecture alcool, une soirée retirée ;
//  · « Publier » (panneau ouvert d'office) : chaque support, son fichier à
//    télécharger, puis « c'est publié » ; la légende à copier ;
//  · « Texte » : les faits communs — ils changent TOUS les formats et la
//    légende (signature et mention repliées) ;
//  · « Mise en page » : fond de l'affiche, QR, photo, retouches du seul format
//    ouvert, modèle.
// Ordinateur : aperçu collant à gauche, panneau à droite. Téléphone : l'aperçu,
// puis le panneau ; la barre d'enregistrement n'apparaît que s'il y a quelque
// chose à enregistrer. Toute retouche se fait par boutons, sans glisser-déposer.
// L'aperçu est calculé par `composer` (lib/studio/scene), comme les fichiers :
// ce qu'on voit ici est ce que le serveur produira.

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button, ButtonLink } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Input, Textarea, Select } from "@/components/ui/Input"
import { Switch } from "@/components/ui/Switch"
import Vignette from "@/components/Vignette"
import { Tabs } from "@/components/ui/Tabs"
import { Modal } from "@/components/ui/Modal"
import { useToast } from "@/components/Toast"
import { useIsMobile } from "@/lib/useIsMobile"
import { carteCliquable } from "@/lib/useFermetureModale"
import { ecrireJson, lireJson, oublier } from "@/lib/memoireDuNavigateur"
import { RenduScene } from "@/lib/studio/RenduScene"
import { FORMATS, controlesDeScene, type FormatId, type Retouche, type Retouches } from "@/lib/studio/scene"
import { appliquerAussiA, idsDesElements, legende, modele, modelesDeLUsage, sceneDuProjet, changerDeModele, ecransDu, jourEcrit, elementsDuFormat } from "@/lib/studio/modeles"
import { ATTESTATION_PHOTO, echeanceDeStoryValable, photoAAttester, SUPPORTS_PAR_FORMAT, type Projet } from "@/lib/studio/projets"
import { echeanceDeLAnnonce, estPassee, etiquetteDEtat, formatsDansLOrdre, nomDuFormat, ouvrirLaMiseAJour } from "@/lib/studio/parcours"
import { titreDuProjet } from "@/lib/studio/titres"
import { DecisionsDuProjet } from "./DecisionsDuProjet"
import { rappelIcs } from "@/lib/studio/agenda"
import type { Identite } from "@/lib/studio/identite"
import type { Usage } from "@/lib/studio/changements"
import { POLICES_APERCU } from "../polices"
import { ChoixDuStyle } from "../GalerieDesStyles"
import { declarerAlcool, prevoirLaStory, enregistrerProjet, genererExport, marquerSupport, trancherConflit, changerModeleDuProjet, dupliquerProjet, choisirPhotoEtQr, type EtatProjetVu } from "../actions"

export type ProjetInitial = {
  id: string; usage: Usage; modele_id: string; identite: Identite; faits: Record<string, string>
  conflits: { champ: string; studio: string; site: string }[]; alertes: string[]; retouches: Retouches
  version: number; etat: string; source_type: string; actif: boolean
  a_confirmer: string[]; alcool: boolean; relu_version: number | null
}
export type ExportVu = { format: FormatId; ecran: number; version: number; statut: string; fichier: string | null; erreur: string | null; telecharge_le?: string | null }
export type SupportVu = { support: string; statut: string; version_publiee: number | null; a_relire: boolean; echeance: string | null }
/** Ce que la page du projet offre : ses photos publiées, son adresse, l'état de son QR. */
export type PageVue = { titre: string; photos: string[]; lien: string | null; publiee: boolean; suivi: boolean; qrAJour: boolean }

type Etat = { faits: Record<string, string>; retouches: Retouches }
const PAS = 0.01

const MUTED = "var(--muted)"
export function EditeurStudio({ projet: depart, exports: exportsDepart, supports, page = null, aujourdhui = "", ecartsPublies = {} }: { projet: ProjetInitial; exports: ExportVu[]; supports: SupportVu[]; page?: PageVue | null; /** P1.4 : par support diffusé puis changé, ce qui a bougé depuis. */ ecartsPublies?: Record<string, string[]>; /** Jour du commerce, décidé au rendu serveur. */ aujourdhui?: string }) {
  const toast = useToast()
  const router = useRouter()
  const mobile = useIsMobile(860)
  const m = modele(depart.modele_id, depart.usage)!
  const [serveur, setServeur] = useState<EtatProjetVu>({ version: depart.version, faits: depart.faits, retouches: depart.retouches, etat: depart.etat, conflits: depart.conflits, modele_id: depart.modele_id, a_confirmer: depart.a_confirmer, alcool: depart.alcool, relu_version: depart.relu_version, alertes: depart.alertes })
  const [local, setLocal] = useState<Etat>({ faits: depart.faits, retouches: depart.retouches })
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
  const [exports, setExports] = useState(exportsDepart)
  const [versModele, setVersModele] = useState<string | null>(null)
  // P0.1 : la photo choisie attend l'attestation de droits avant d'entrer dans la création.
  const [photoProposee, setPhotoProposee] = useState<string | null>(null)
  // P1.2 : partage impossible sur cet appareil → on dit quoi faire, sous le fichier concerné.
  const [repliPartage, setRepliPartage] = useState<string | null>(null)
  // UX §4 : un fichier récupéré (téléchargé ou partagé) fait passer « C'est publié » au premier plan.
  const [recuperes, setRecuperes] = useState<Set<string>>(() => new Set())
  const recuperer = (f: FormatId, n: number) => setRecuperes(x => new Set(x).add(`${f}-${n}`))
  const [agrandi, setAgrandi] = useState(false)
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
    let n = 0
    const viser = () => {
      const el = document.querySelector<HTMLElement>(`[data-cible="${CSS.escape(cible)}"]`)
      if (!el) { if (++n < 10) requestAnimationFrame(viser); return }
      const d = el.closest("details"); if (d) d.open = true
      el.scrollIntoView({ block: "center" })
      el.querySelector<HTMLElement>("button:not([disabled]), a[href]")?.focus({ preventScroll: true })
    }
    requestAnimationFrame(viser)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Les fichiers produits ailleurs (publication, autre onglet) arrivent par un rafraîchissement.
  useEffect(() => { setExports(exportsDepart) }, [exportsDepart])

  const modeleCourant = modele(serveur.modele_id, depart.usage) ?? m
  // Un style essayé se voit tout de suite dans l'aperçu, avant de le prendre.
  const modeleVu = (versModele && modele(versModele, depart.usage)) || modeleCourant
  const modifie = JSON.stringify(local) !== JSON.stringify({ faits: serveur.faits, retouches: serveur.retouches })
  const ecrans = ecransDu(modeleVu, format, local.faits)
  const ecranCourant = Math.min(ecranVu, ecrans)
  const scene = useMemo(() => sceneDuProjet(modeleVu, format, local.faits, depart.identite, versModele ? {} : local.retouches, { ecran: ecranCourant, aConfirmer: serveur.a_confirmer }), [modeleVu, versModele, format, local, depart.identite, ecranCourant, serveur.a_confirmer])
  const alertes = useMemo(() => controlesDeScene(scene), [scene])
  const texteLegende = legende(depart.usage, local.faits, serveur.a_confirmer)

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

  function changer(suivant: Etat) {
    setPasse(p => [...p.slice(-49), local])
    setFutur([])
    setLocal(suivant)
  }
  const annuler = () => { const p = passe[passe.length - 1]; if (!p) return; setFutur(f => [local, ...f]); setPasse(passe.slice(0, -1)); setLocal(p) }
  const retablir = () => { const f = futur[0]; if (!f) return; setPasse(p => [...p, local]); setFutur(futur.slice(1)); setLocal(f) }

  const retoucheCourante: Retouche = (selection && local.retouches[format]?.[selection]) || {}
  function retoucher(r: Partial<Retouche> | null) {
    if (!selection) return
    const parFormat = { ...(local.retouches[format] ?? {}) }
    if (r === null) delete parFormat[selection]
    else parFormat[selection] = { ...retoucheCourante, ...r }
    changer({ ...local, retouches: { ...local.retouches, [format]: parFormat } })
  }

  async function enregistrer() {
    setEnCours("enregistrer"); setRefus("")
    const r = await enregistrerProjet(depart.id, serveur.version, { faits: local.faits, retouches: local.retouches })
      .catch(() => ({ ok: false as const, phrase: "L'enregistrement a échoué. Vérifiez votre connexion puis réessayez." }))
    setEnCours(null)
    if (!r.ok) {
      setRefus(r.phrase)
      if ("conflit" in r && r.conflit) {
        // Version distante restituée ; le travail local reste récupérable.
        setBrouillon(local)
        setServeur(r.conflit)
        setLocal({ faits: r.conflit.faits, retouches: r.conflit.retouches })
      }
      return
    }
    setServeur(r.projet); setLocal({ faits: r.projet.faits, retouches: r.projet.retouches }); setBrouillon(null)
    toast.success(`Version ${r.projet.version} enregistrée`)
    router.refresh()
  }

  async function produire(f: FormatId, relancer: boolean, n = 1) {
    setEnCours(`export-${f}-${n}`)
    const r = await genererExport(depart.id, f, relancer, n).catch(() => ({ ok: false as const, phrase: "Le fichier n'a pas pu être produit. Réessayez." }))
    setEnCours(null)
    if (!r.ok) { toast.error(r.phrase); return }
    setExports(xs => [...xs.filter(x => !(x.format === f && x.version === serveur.version && (x.ecran ?? 1) === n)), { format: f, ecran: n, version: serveur.version, statut: r.export.statut, fichier: r.export.fichier, erreur: r.export.erreur ?? null }])
    if (r.export.statut === "echec") toast.error("Ce format n'a pas pu être produit. Les autres fichiers restent disponibles.")
  }

  // Tous les fichiers en échec de cette version, l'un après l'autre (le serveur borne les rendus).
  async function relancerTout() {
    const enEchec = exports.filter(x => x.statut === "echec" && x.version === serveur.version)
    if (!enEchec.length) return
    setEnCours("tout")
    let ko = 0
    for (const x of enEchec) {
      const n = x.ecran ?? 1
      const r = await genererExport(depart.id, x.format, true, n).catch(() => null)
      if (!r || !r.ok) { ko++; if (r && !r.ok) { toast.error(r.phrase); break } continue }
      if (r.export.statut !== "pret") ko++
      setExports(xs => [...xs.filter(y => !(y.format === x.format && y.version === serveur.version && (y.ecran ?? 1) === n)), { format: x.format, ecran: n, version: serveur.version, statut: r.export.statut, fichier: r.export.fichier, erreur: r.export.erreur ?? null }])
    }
    setEnCours(null)
    if (ko) toast.error(`${ko} fichier(s) n'ont pas pu être produits. Réessayez dans un instant.`)
    else toast.success("Tous les fichiers sont prêts")
  }

  async function trancher(champ: string, choix: "studio" | "site") {
    const r = await trancherConflit(depart.id, serveur.version, champ, choix).catch(() => null)
    if (!r || !r.ok) { toast.error(r?.phrase ?? "Réessayez."); return }
    setServeur(r.projet); setLocal({ faits: r.projet.faits, retouches: r.projet.retouches })
  }

  async function support(s: string, statut: "publie" | "ecarte" | "a_faire") {
    // La version VUE part avec la déclaration : si la création a changé entre-temps, le serveur refuse.
    const r = await marquerSupport(depart.id, s, statut, statut === "publie" ? serveur.version : undefined).catch(() => null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : "Réessayez."); return }
    router.refresh()
  }

  async function prevoirStory(jour: string | null) {
    setEnCours("prevoir")
    const r = await prevoirLaStory(depart.id, jour).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : "Réessayez."); return }
    setPrevoir(false)
    toast.success(jour ? `Story prévue le ${jourEcrit(jour)}` : "Jour retiré")
    router.refresh()
  }

  async function declarer() {
    setEnCours("alcool")
    const r = await declarerAlcool(depart.id, serveur.version).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : "Réessayez."); return }
    maj(r.projet)
    toast.success("Mention sanitaire ajoutée : relisez cette version")
  }

  async function confirmerModele() {
    if (!versModele) return
    const r = await changerModeleDuProjet(depart.id, serveur.version, versModele).catch(() => null)
    setVersModele(null)
    if (!r || !r.ok) { toast.error(r?.phrase ?? "Réessayez."); return }
    setServeur(r.projet); setLocal({ faits: r.projet.faits, retouches: r.projet.retouches })
  }

  async function dupliquer() {
    const r = await dupliquerProjet(depart.id).catch(() => null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : "Réessayez."); return }
    router.push(`/dashboard/studio/${r.id}`)
  }

  const exportDe = (f: FormatId, n = 1) => exports.find(x => x.format === f && x.version === serveur.version && (x.ecran ?? 1) === n)
  const titre = titreDuProjet({ usage: depart.usage, faits: local.faits })
  const maj = (p: EtatProjetVu) => { setServeur(p); setLocal({ faits: p.faits, retouches: p.retouches }); router.refresh() }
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
    : Math.floor(Math.min(format === "post" || format === "a4" ? 420 : 340, ((hauteur - 140) * FORMATS[format].w) / FORMATS[format].h))
  const bloquantsDe = (f: FormatId, n: number) => modifie ? [] : controlesDeScene(sceneDuProjet(modeleCourant, f, serveur.faits, depart.identite, serveur.retouches, { ecran: n, aConfirmer: serveur.a_confirmer }))
    .filter(a => a.niveau === "bloquant").map(a => a.phrase)
  const elementsEditables = elementsDuFormat(modeleCourant, format, local.faits).filter(e => (e.genre === "texte" || e.genre === "photo" || e.genre === "qr") && !e.verrouille)
  const accepteUnePhoto = [false, true].some(photo => modeleCourant.formats.some(f => modeleCourant.disposition(f, undefined, { photo }).some(e => e.genre === "photo")))

  async function photoEtQr(choix: { photo?: string; qr?: boolean; papier?: "clair" | ""; couleurs?: "page" | ""; attestation?: boolean }) {
    setEnCours("photo-qr")
    const r = await choisirPhotoEtQr(depart.id, serveur.version, choix).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : "Réessayez."); return }
    if (choix.photo !== undefined) setPhotoProposee(null)
    maj(r.projet)
  }
  const copierLien = () => page?.lien && navigator.clipboard?.writeText(page.lien).then(() => toast.success("Lien copié"), () => toast.error("Copie impossible : sélectionnez le lien."))

  // ── Panneaux ───────────────────────────────────────────────────────────────
  // Les champs secondaires (signature, mention) se replient : ils sont repris de
  // la page et changent rarement. Les champs de l'annonce restent devant.
  const SECONDAIRES = new Set(["nom", "adresse", "instagram", "mention"])
  const champ = (c: (typeof modeleCourant.champs)[number]) => {
    const props = { label: c.libelle, hint: c.aide, value: local.faits[c.id] ?? "", maxLength: c.max, onChange: (e: { target: { value: string } }) => changer({ ...local, faits: { ...local.faits, [c.id]: e.target.value } }) }
    return c.type === "long" ? <Textarea key={c.id} {...props} rows={3} /> : <Input key={c.id} {...props} type={c.type === "date" ? "date" : "text"} />
  }
  const secondaires = modeleCourant.champs.filter(c => SECONDAIRES.has(c.id))
  const secondaireEnConflit = serveur.conflits.some(c => SECONDAIRES.has(c.champ))
  const texte = (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {depart.usage === "programme" && (
        <p role="note" className="qd-carte" style={{ margin: 0, padding: "10px 12px", fontSize: 13 }}>
          Les soirées viennent de votre page : modifiez-la puis publiez, le programme suit.
        </p>
      )}
      {modeleCourant.champs.filter(c => !SECONDAIRES.has(c.id)).map(champ)}
      {/* P0.1 : le repérage peut manquer (photo de bouteilles, nom de cocktail inconnu) ; la déclaration ne se retire pas. */}
      {!serveur.alcool && modeleCourant.champs.some(c => c.id === "mention") && (
        <Button size="sm" variant="ghost" disabled={modifie || !depart.actif} loading={enCours === "alcool"} onClick={declarer}>Cette annonce concerne de l&apos;alcool</Button>
      )}
      {secondaires.length > 0 && (
        <details open={secondaireEnConflit} style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
          <summary style={{ cursor: "pointer", fontSize: 14, fontWeight: 600 }}>Signature{secondaires.some(c => c.id === "mention") ? " et mention sanitaire" : ""}</summary>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>{secondaires.map(champ)}</div>
        </details>
      )}
    </div>
  )

  const fleche = (label: string, r: Partial<Retouche>) => <Button size="sm" variant="secondary" disabled={!selection} onClick={() => retoucher(r)} aria-label={label}>{label}</Button>
  const miseEnPage = (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {modelesDeLUsage(depart.usage).length > 1 && (
        <div role="region" aria-labelledby="mp-modele" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h3 id="mp-modele" style={{ margin: 0, fontSize: 14 }}>Style de cette création</h3>
          <ChoixDuStyle libelle="Styles" titreMasque largeur={64} usage={depart.usage} valeur={versModele ?? serveur.modele_id} onChange={id => setVersModele(id === serveur.modele_id ? null : id)} identite={depart.identite} faits={serveur.faits} desactive={modifie} />
          {modifie && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Enregistrez avant de changer de modèle.</p>}
          {versModele && (() => {
            const perdues = changerDeModele(local.retouches, modele(versModele, depart.usage)!).perdues
            return (
              <div role="status" style={{ fontSize: 13 }}>
                <p style={{ margin: "0 0 8px" }}>Le texte est repris tel quel. {perdues.length ? `${perdues.length} retouche(s) de mise en page seront à refaire.` : "Aucune retouche ne sera perdue."}</p>
                <div style={{ display: "flex", gap: 8 }}>
                  <Button size="sm" onClick={confirmerModele}>Prendre ce style</Button>
                  <Button size="sm" variant="ghost" onClick={() => setVersModele(null)}>Garder l&apos;actuel</Button>
                </div>
              </div>
            )
          })()}
        </div>
      )}
      {modeleCourant.palette && (
        <div role="region" aria-labelledby="mp-couleurs" style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
          <h3 id="mp-couleurs" style={{ margin: 0, fontSize: 14 }}>Couleurs</h3>
          <Switch label="Prendre les couleurs de ma page" checked={serveur.faits.couleurs === "page"} disabled={modifie || !depart.actif || enCours === "photo-qr"} onChange={v => photoEtQr({ couleurs: v ? "page" : "" })} />
          <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Le style « {modeleCourant.nom} » garde son décor et ses polices ; seules les couleurs changent.</p>
        </div>
      )}
      {modeleCourant.formats.includes("a4") && (
        <div role="region" aria-labelledby="mp-affiche" style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
          <h3 id="mp-affiche" style={{ margin: 0, fontSize: 14 }}>Affiche imprimée</h3>
          <Switch label="Fond blanc (imprimante de bureau)" checked={serveur.faits.papier === "clair"} disabled={modifie || !depart.actif || enCours === "photo-qr"} onChange={v => photoEtQr({ papier: v ? "clair" : "" })} />
          <p style={{ margin: 0, fontSize: 12, color: MUTED }}>Peu d&apos;encre, vos couleurs assombries pour rester lisibles.</p>
          {page && <Switch label="QR de votre page en bas de l'affiche" checked={!!serveur.faits.qr} disabled={modifie || !depart.actif || enCours === "photo-qr" || (!serveur.faits.qr && !page.publiee)} onChange={v => photoEtQr({ qr: v })} />}
          {page && serveur.faits.qr && !page.qrAJour && <p role="alert" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Ce QR ne mène plus à votre page telle qu&apos;elle est publiée. Désactivez-le puis réactivez-le pour le mettre à jour.</p>}
          {page && serveur.faits.qr && page.qrAJour && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>{page.suivi ? "Le QR passe par QRowg : ses scans sont comptés dans vos statistiques." : "Le QR mène directement à votre page. Créez un QR de page pour compter les scans."}</p>}
          {page && !page.publiee && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Publiez votre page pour pouvoir y ajouter le QR.</p>}
        </div>
      )}
      {accepteUnePhoto && (
        <div role="region" aria-labelledby="mp-photo" style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
          <h3 id="mp-photo" style={{ margin: 0, fontSize: 14 }}>Photo</h3>
          {!page ? <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Cette création n&apos;est rattachée à aucune page : les photos viennent de votre page publiée.</p>
            : page.photos.length ? (
              <div role="radiogroup" aria-label="Photo" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Button size="sm" variant={!serveur.faits.photo ? "primary" : "ghost"} aria-pressed={!serveur.faits.photo} disabled={modifie || !depart.actif} onClick={() => photoEtQr({ photo: "" })}>Sans photo</Button>
                {page.photos.map((src, i) => (
                  <button key={src} type="button" aria-label={`Photo ${i + 1} de votre page`} aria-pressed={serveur.faits.photo === src} disabled={modifie || !depart.actif || enCours === "photo-qr"} aria-expanded={photoProposee === src} onClick={() => serveur.faits.photo === src ? undefined : serveur.faits.photo_droits === src ? photoEtQr({ photo: src }) : setPhotoProposee(src)}
                    style={{ width: 56, height: 56, padding: 0, borderRadius: 8, overflow: "hidden", cursor: "pointer", border: serveur.faits.photo === src ? "2px solid var(--gold, #C9A84C)" : "1px solid var(--line)", background: "none" }}>
                    <Vignette src={src} alt="" style={{ width: 56, height: 56, objectFit: "cover" }} />
                  </button>
                ))}
              </div>
            ) : <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Aucune photo publiée sur votre page. Sans photo, l&apos;annonce garde une mise en page complète.</p>}
          {photoProposee && (
            <div role="group" aria-label="Droits sur la photo" className="qd-carte" style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8, fontSize: 13 }}>
              <p style={{ margin: 0 }}>{ATTESTATION_PHOTO}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Button size="sm" loading={enCours === "photo-qr"} onClick={() => photoEtQr({ photo: photoProposee, attestation: true })}>J&apos;ai les droits</Button>
                <Button size="sm" variant="ghost" onClick={() => { setPhotoProposee(null); if (serveur.faits.photo) photoEtQr({ photo: "" }) }}>Utiliser sans photo</Button>
              </div>
            </div>
          )}
        </div>
      )}
      {modifie && (modeleCourant.formats.includes("a4") || accepteUnePhoto) && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Enregistrez d&apos;abord vos changements pour choisir la photo, le QR ou le fond.</p>}
      <details open={fines} onToggle={e => setFines((e.currentTarget as HTMLDetailsElement).open)} style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
        <summary style={{ cursor: "pointer", fontSize: 14, fontWeight: 600, minHeight: 32 }}>Retouches fines · {FORMATS[format].libelle}</summary>
      <div role="region" aria-labelledby="mp-element" style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
        <p id="mp-element" style={{ margin: 0, fontSize: 13, color: MUTED }}>Déplacer, agrandir ou masquer un élément, sur ce format seulement. Touchez-le dans l&apos;aperçu ou choisissez-le ici.</p>
        <div role="group" aria-label="Élément à retoucher" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {elementsEditables.map(e => (
            <Button key={e.id} size="sm" variant={selection === e.id ? "primary" : "ghost"} onClick={() => setSelection(e.id)} aria-pressed={selection === e.id}>
              {e.libelle}{local.retouches[format]?.[e.id]?.masque ? " (masqué)" : ""}
            </Button>
          ))}
        </div>
        {selection && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", gap: 8 }}>
              {fleche("Monter", { dy: (retoucheCourante.dy ?? 0) - PAS })}
              {fleche("Descendre", { dy: (retoucheCourante.dy ?? 0) + PAS })}
              {fleche("Gauche", { dx: (retoucheCourante.dx ?? 0) - PAS })}
              {fleche("Droite", { dx: (retoucheCourante.dx ?? 0) + PAS })}
              {fleche("Plus petit", { echelle: Math.max(0.5, (retoucheCourante.echelle ?? 1) - 0.05) })}
              {fleche("Plus grand", { echelle: Math.min(1.8, (retoucheCourante.echelle ?? 1) + 0.05) })}
              {fleche(retoucheCourante.masque ? "Afficher" : "Masquer", { masque: !retoucheCourante.masque })}
              <Button size="sm" variant="ghost" onClick={() => retoucher(null)}>Rétablir</Button>
            </div>
            {/* P2 : une retouche de story vaut souvent pour le post (et inversement) — taille, masque, alignement. */}
            {(() => {
              const autre: FormatId | null = format === "story" ? "post" : format === "post" ? "story" : null
              if (!autre || !modeleCourant.formats.includes(autre) || !local.retouches[format]?.[selection]) return null
              const suivant = appliquerAussiA(local.retouches, format, autre, selection, idsDesElements(modeleCourant, autre))
              if (!suivant) return null
              return <div><Button size="sm" variant="ghost" onClick={() => { changer({ ...local, retouches: suivant }); toast.success(autre === "post" ? "Appliqué aussi au post" : "Appliqué aussi à la story") }}>{autre === "post" ? "Appliquer aussi au post" : "Appliquer aussi à la story"}</Button></div>
            })()}
            {elementsEditables.find(x => x.id === selection)?.genre === "photo" && (() => {
              const c = retoucheCourante.cadrage ?? { x: 0.5, y: 0.5 }
              const cadrer = (dx: number, dy: number) => retoucher({ cadrage: { x: Math.min(1, Math.max(0, c.x + dx)), y: Math.min(1, Math.max(0, c.y + dy)) } })
              return (
                <div role="group" aria-label="Cadrage de la photo" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", gap: 8 }}>
                  <Button size="sm" variant="secondary" onClick={() => cadrer(0, -0.1)}>Voir plus haut</Button>
                  <Button size="sm" variant="secondary" onClick={() => cadrer(0, 0.1)}>Voir plus bas</Button>
                  <Button size="sm" variant="secondary" onClick={() => cadrer(-0.1, 0)}>Voir à gauche</Button>
                  <Button size="sm" variant="secondary" onClick={() => cadrer(0.1, 0)}>Voir à droite</Button>
                </div>
              )
            })()}
            <div role="group" aria-label="Alignement" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(["left", "center", "right"] as const).map(a => (
                <Button key={a} size="sm" variant={(retoucheCourante.align ?? "") === a ? "primary" : "ghost"} onClick={() => retoucher({ align: a })}>{a === "left" ? "À gauche" : a === "center" ? "Centré" : "À droite"}</Button>
              ))}
            </div>
          </>
        )}
      </div>
      </details>
      <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
        <Button size="sm" variant="ghost" onClick={dupliquer} disabled={!depart.actif}>Dupliquer cette création</Button>
      </div>
    </div>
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
  async function preparerManquants() {
    setEnCours("manquants")
    let ko = 0
    for (const { f, n } of manquants) {
      const r = await genererExport(depart.id, f, false, n).catch(() => null)
      if (!r || !r.ok) { ko++; if (r && !r.ok) { toast.error(r.phrase); break } continue }
      if (r.export.statut !== "pret") ko++
      setExports(xs => [...xs.filter(y => !(y.format === f && y.version === serveur.version && (y.ecran ?? 1) === n)), { format: f, ecran: n, version: serveur.version, statut: r.export.statut, fichier: r.export.fichier, erreur: r.export.erreur ?? null }])
    }
    setEnCours(null)
    if (ko) toast.error(`${ko} fichier(s) n'ont pas pu être préparés. Réessayez dans un instant.`)
    else toast.success("Tous les fichiers sont prêts")
  }
  // P1.7 : le numéro de version ne parle que s'il y a eu un avant (déjà publié, ou à relire).
  const versionUtile = serveur.version > 1 && (supports.some(x => x.statut === "publie") || (serveur.alcool && serveur.relu_version !== serveur.version))
  const bloque = serveur.etat === "a_confirmer" || serveur.etat === "a_relire" || serveur.etat === "conflit" || serveur.etat === "source_annulee" || photoAAttester(serveur.faits)
  // Feuille de partage du téléphone, fichier joint ; la légende part dans le presse-papiers
  // (Instagram n'accepte pas de texte avec une image partagée).
  async function partager(f: FormatId, n: number) {
    setEnCours(`partage-${f}-${n}`); setRepliPartage(null)
    try {
      const r = await fetch(`/api/studio/fichier?projet=${depart.id}&format=${f}&version=${serveur.version}&ecran=${n}&via=partage${depuis}`)
      if (!r.ok) throw new Error()
      const b = await r.blob()
      const ext = FORMATS[f].sortie === "pdf" ? "pdf" : "png"
      const fichier = new File([b], `${nomDuFormat(f).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${ext}`, { type: b.type || (ext === "pdf" ? "application/pdf" : "image/png") })
      await navigator.clipboard?.writeText(texteLegende).catch(() => {})
      if (navigator.canShare && !navigator.canShare({ files: [fichier] })) throw new Error("fichiers")
      await navigator.share({ files: [fichier], title: titre })
      recuperer(f, n)
      toast.success("Légende copiée : collez-la sous la publication")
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
  const publier = (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {modifie && <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Enregistrez vos changements : les fichiers suivront cette nouvelle version.</p>}
      {passee && <p role="status" style={{ margin: 0, fontSize: 13, color: MUTED }}>{depart.usage === "soiree" ? "Cette soirée est passée" : depart.usage === "fermeture" ? "Cette fermeture est terminée" : "Cette période est terminée"} : plus rien à publier. {bloque ? "Ses fichiers n'ont jamais été validés : ils restent fermés." : "Les fichiers restent téléchargeables."}</p>}
      {(serveur.etat === "source_annulee" || serveur.faits.statut === "annulee" || serveur.faits.statut === "reportee") && supports.some(x => x.statut === "publie") && !passee && (
        <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Les visuels déjà diffusés restent à retirer.</p>
      )}
      {bloque && !modifie && !passee && <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Réglez d&apos;abord « Avant de publier », en haut : les fichiers se téléchargent ensuite. L&apos;aperçu reste là pour vérifier.</p>}
      {suivis.length > 0 && !passee && (
        <div role="status" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 14 }}>{publies === suivis.length ? <strong>Tout est publié</strong> : <><strong>{publies} support{publies > 1 ? "s" : ""} sur {suivis.length}</strong> <span style={{ color: MUTED }}>terminé{publies > 1 ? "s" : ""}</span></>}</span>
          <span aria-hidden style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <span style={{ display: "block", height: "100%", width: `${Math.round((publies / suivis.length) * 100)}%`, background: "var(--success)", transition: "width .3s" }} />
          </span>
        </div>
      )}
      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column" }}>
        {formatsVus.map((f, i) => {
          const s = supportDe(f)
          const sur = ecransDu(modeleCourant, f, serveur.faits)
          // UX §4 : sur le support ACTIF (celui de l'aperçu), UNE action dorée — celle de l'étape où il en est :
          // préparer → réessayer → partager (sinon télécharger) → « C'est publié » une fois le fichier récupéré.
          // Les autres supports gardent leurs gestes, sans or. Déclarer reste un geste explicite.
          const actif = format === f
          const aDeclarer = !!s && !passee && (s.statut !== "publie" || s.a_relire)
          const recupere = (n: number) => recuperes.has(`${f}-${n}`) || !!exportDe(f, n)?.telecharge_le
          const primaireDe = (n: number): "preparer" | "reessayer" | "partager" | "telecharger" | "publie" | null => {
            if (!actif || passee || modifie) return null
            const ex = exportDe(f, n)
            if (!ex) return bloquantsDe(f, n).length ? null : "preparer"
            if (ex.statut === "echec") return "reessayer"
            if (ex.statut !== "pret" || bloque) return null
            if (!recupere(n)) return partageable ? "partager" : "telecharger"
            return aDeclarer && sur === 1 ? "publie" : null
          }
          const toutRecupere = Array.from({ length: sur }, (_, k) => k + 1).every(recupere)
          // Le déclarer publié (ou revenir en arrière).
          const actionPublie = (doree: boolean) => s && !passee ? (
            aDeclarer
              ? <Button size="sm" variant={doree ? "primary" : s.a_relire ? "secondary" : "ghost"} disabled={bloque || modifie} onClick={() => support(s.support, "publie")}>{s.a_relire ? `J'ai publié la version ${serveur.version}` : f === "a4" ? "C'est affiché" : "C'est publié"}</Button>
              : <Button size="sm" variant="ghost" onClick={() => support(s.support, "a_faire")}>Annuler</Button>
          ) : null
          return (
            <li key={f} data-cible={`format:${f}`} style={{ display: "flex", gap: 10, padding: "8px 0", borderTop: i ? "1px solid var(--line)" : undefined, alignItems: "flex-start" }}>
              {/* La vignette du fichier : un clic le montre en grand dans l'aperçu. */}
              <button type="button" onClick={() => { setFormat(f); setSelection(null) }} aria-label={`Voir « ${nomDuFormat(f)} » dans l'aperçu`} aria-pressed={format === f}
                style={{ flexShrink: 0, width: 56, display: "flex", justifyContent: "center", padding: 0, lineHeight: 0, cursor: "pointer", background: "none", borderRadius: 5, overflow: "hidden", border: format === f ? "2px solid var(--gold, #C9A84C)" : "2px solid transparent" }}>
                <RenduScene scene={sceneDuProjet(modeleCourant, f, serveur.faits, depart.identite, serveur.retouches, { ecran: 1, aConfirmer: serveur.a_confirmer })} largeur={f === "story" || f === "rappel" ? 40 : 52} polices={POLICES_APERCU} />
              </button>
              <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{nomDuFormat(f)}</span>
                {s?.statut === "publie" && <Badge tone={s.a_relire || serveur.etat === "source_annulee" ? "warning" : "success"}>{serveur.etat === "source_annulee" ? "Publié · à retirer" : s.a_relire ? "Publié · ancienne version" : "Publié"}</Badge>}
                {s?.statut === "ecarte" && <Badge tone="neutral">Pas publié</Badge>}
                {/* Choix rare : un lien discret plutôt qu'un troisième bouton par fichier. */}
                {s && !passee && s.statut === "a_faire" && (
                  <button type="button" onClick={() => support(s.support, "ecarte")}
                    style={{ marginLeft: "auto", minHeight: 32, padding: "0 2px", border: 0, background: "none", cursor: "pointer", fontSize: 12, color: MUTED, textDecoration: "underline", textUnderlineOffset: 3 }}>
                    Je ne le publie pas
                  </button>
                )}
              </div>
              {/* P1.4 : diffusé puis changé — ce qui a bougé, et la version à rediffuser. */}
              {s?.statut === "publie" && s.a_relire && !passee && (
                <span role="status" style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12.5, marginTop: -2 }}>
                  {(ecartsPublies[s.support] ?? []).map(l => <span key={l} style={{ color: "var(--warning)" }}>{l}</span>)}
                  <button type="button" onClick={() => { setFormat(f); setSelection(null); document.querySelector("[data-apercu-studio]")?.scrollIntoView({ block: "center", behavior: "smooth" }) }}
                    style={{ alignSelf: "flex-start", minHeight: 28, padding: "0 2px", border: 0, background: "none", cursor: "pointer", fontSize: 12.5, color: "var(--gold, #C9A84C)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                    {ouvrirLaMiseAJour(s.support)}
                  </button>
                </span>
              )}
              {/* P1.6 : sur la ligne de l'affiche, le fond blanc à portée et le geste d'après. */}
              {f === "a4" && !passee && (
                <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 12, color: MUTED, marginTop: -4 }}>
                  <button type="button" role="switch" aria-checked={serveur.faits.papier === "clair"} disabled={modifie || !depart.actif || enCours === "photo-qr"} onClick={() => photoEtQr({ papier: serveur.faits.papier === "clair" ? "" : "clair" })}
                    style={{ minHeight: 28, padding: "0 8px", borderRadius: 99, cursor: "pointer", fontSize: 12, color: serveur.faits.papier === "clair" ? "var(--ink)" : MUTED, background: serveur.faits.papier === "clair" ? "rgba(201,168,76,0.14)" : "transparent", border: serveur.faits.papier === "clair" ? "1px solid rgba(201,168,76,0.55)" : "1px dashed var(--line)" }}>
                    {serveur.faits.papier === "clair" ? "✓ " : ""}Fond blanc
                  </button>
                  Imprimez en A4, puis testez le QR.
                </span>
              )}
              {/* P2.2 : « Prévoir pour… » — le jour où publier la story d'annonce, choisi par le gérant. */}
              {s?.support === "story" && s.statut === "a_faire" && depart.usage === "soiree" && !passee && !bloque && (() => {
                const prevue = echeanceDeStoryValable(s.echeance, { usage: depart.usage, faits: serveur.faits, a_confirmer: serveur.a_confirmer, etat: serveur.etat as Projet["etat"] }, aujourdhui)
                const lien = { minHeight: 28, padding: "0 2px", border: 0, background: "none", cursor: "pointer", fontSize: 12, textDecoration: "underline", textUnderlineOffset: 3 } as const
                if (prevoir) return (
                  <span role="group" aria-label="Prévoir la story d'annonce" style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
                    <Input type="date" label="Prévoir pour le" value={jourPrevu} min={aujourdhui} max={serveur.faits.date} onChange={e => setJourPrevu(e.target.value)} />
                    <Button size="sm" variant="secondary" disabled={!jourPrevu} loading={enCours === "prevoir"} onClick={() => prevoirStory(jourPrevu)}>Enregistrer</Button>
                    <Button size="sm" variant="ghost" onClick={() => setPrevoir(false)}>Annuler</Button>
                  </span>
                )
                return (
                  <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 12, color: MUTED, marginTop: -4 }}>
                    {prevue ? <>{prevue === aujourdhui ? "À publier aujourd'hui" : `À publier le ${jourEcrit(prevue)}`}
                      {prevue !== aujourdhui && <button type="button" onClick={() => rappelerDansLAgenda(prevue, "annonce")} style={{ ...lien, color: "var(--gold, #C9A84C)" }}>Ajouter à mon agenda</button>}
                      <button type="button" onClick={() => { setJourPrevu(prevue); setPrevoir(true) }} style={{ ...lien, color: MUTED }}>Changer</button>
                      <button type="button" disabled={enCours === "prevoir"} onClick={() => prevoirStory(null)} style={{ ...lien, color: MUTED }}>Retirer</button>
                    </> : <>
                      {s.echeance && <span style={{ color: "var(--warning)" }}>Le jour prévu ne convient plus.</span>}
                      <button type="button" onClick={() => { setJourPrevu(echeanceDeLAnnonce(serveur.faits.date, aujourdhui) ?? aujourdhui); setPrevoir(true) }} style={{ ...lien, color: "var(--gold, #C9A84C)" }}>Prévoir pour…</button>
                    </>}
                  </span>
                )
              })()}
              {/* L'échéance du rappel sur sa ligne, avec de quoi ne pas l'oublier. */}
              {s?.support === "rappel" && s.statut === "a_faire" && s.echeance && (
                <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 12, color: MUTED, marginTop: -4 }}>
                  À publier le {jourEcrit(s.echeance)}
                  {!passee && !bloque && (
                    <button type="button" onClick={() => rappelerDansLAgenda(s.echeance!)}
                      style={{ minHeight: 28, padding: "0 2px", border: 0, background: "none", cursor: "pointer", fontSize: 12, color: "var(--gold, #C9A84C)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                      Me le rappeler
                    </button>
                  )}
                </span>
              )}
              {Array.from({ length: sur }, (_, k) => k + 1).map(n => {
                const ex = exportDe(f, n)
                const cle = `export-${f}-${n}`
                const bloquants = bloquantsDe(f, n)
                const primaire = primaireDe(n)
                return (
                  <div key={cle} style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {(sur > 1 || FORMATS[f].sortie === "pdf") && <span style={{ fontSize: 12, color: MUTED }}>{sur > 1 ? `Écran ${n}/${sur}` : "PDF"}</span>}
                    {ex?.statut === "pret" ? (
                      <>
                        {bloque
                          ? <Button size="sm" variant="secondary" disabled title="Réglez d'abord « Avant de publier »">Télécharger</Button>
                          : <ButtonLink size="sm" variant={primaire === "telecharger" ? "primary" : "secondary"} onClick={() => recuperer(f, n)} href={`/api/studio/fichier?projet=${depart.id}&format=${f}&version=${serveur.version}&ecran=${n}${depuis}`}>Télécharger</ButtonLink>}
                        {partageable && !bloque && <Button size="sm" variant={primaire === "partager" ? "primary" : "ghost"} loading={enCours === `partage-${f}-${n}`} onClick={() => partager(f, n)}>Partager</Button>}
                        {repliPartage === `${f}-${n}` && !bloque && (
                          <span role="status" style={{ width: "100%", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 13 }}>
                            Téléchargez l&apos;image, puis ouvrez Instagram.
                            <ButtonLink size="sm" variant="ghost" onClick={() => recuperer(f, n)} href={`/api/studio/fichier?projet=${depart.id}&format=${f}&version=${serveur.version}&ecran=${n}${depuis}`}>Télécharger l&apos;image</ButtonLink>
                          </span>
                        )}
                      </>
                    ) : ex?.statut === "echec" ? (
                      <span data-cible="echec" style={{ display: "contents" }}><Badge tone="warning">Échec</Badge><Button size="sm" variant={primaire === "reessayer" ? "primary" : "secondary"} loading={enCours === cle} disabled={modifie || !depart.actif || plusAnnoncee} onClick={() => produire(f, true, n)}>Réessayer</Button></span>
                    ) : ex?.statut === "en_cours" ? (
                      <><Badge tone="neutral">En cours…</Badge>{/* Un rendu interrompu se reprend : le serveur refuse tant qu'il tourne vraiment (3 min). */}<Button size="sm" variant="ghost" loading={enCours === cle} disabled={modifie || !depart.actif || plusAnnoncee} onClick={() => produire(f, true, n)}>Vérifier</Button></>
                    ) : plusAnnoncee ? null : (
                      <Button size="sm" variant={primaire === "preparer" ? "primary" : "secondary"} loading={enCours === cle} disabled={modifie || !depart.actif || bloquants.length > 0} onClick={() => produire(f, false, n)}>{enCours === cle ? "Préparation en cours…" : "Préparer le fichier"}</Button>
                    )}
                    {sur === 1 && actionPublie(primaire === "publie")}
                    {!ex && bloquants.length > 0 && !modifie && <p role="status" style={{ margin: 0, width: "100%", fontSize: 13, color: "var(--danger)" }}>À corriger d&apos;abord : {bloquants.join(" ")}</p>}
                  </div>
                )
              })}
              {sur > 1 && s && !passee && <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{actionPublie(actif && toutRecupere && aDeclarer && !bloque && !modifie)}</div>}
              </div>
            </li>
          )
        })}
      </ul>
      {/* UX §4 : les gestes groupés, ensemble et sous le support actif — ils ne lui font plus concurrence. */}
      {((manquants.length > 0 && depart.actif) || (prets > 1 && !modifie && !bloque) || (enEchec.length > 1 && !plusAnnoncee)) && (
        <div role="group" aria-labelledby="tous-les-fichiers" style={{ borderTop: "1px solid var(--line)", paddingTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
          <h3 id="tous-les-fichiers" style={{ margin: 0, fontSize: 14 }}>Tous les fichiers</h3>
          {manquants.length > 0 && depart.actif && (
            <Button variant="secondary" fullWidth loading={enCours === "manquants"} disabled={!!enCours && enCours !== "manquants"} onClick={preparerManquants}>
              {enCours === "manquants" ? "Préparation en cours…" : manquants.length > 1 ? `Préparer les ${manquants.length} fichiers manquants` : "Préparer le fichier manquant"}
            </Button>
          )}
          {enEchec.length > 1 && !plusAnnoncee && (
            <Button variant="secondary" fullWidth loading={enCours === "tout"} disabled={modifie || !depart.actif || (!!enCours && enCours !== "tout")} onClick={relancerTout}>Réessayer les {enEchec.length} fichiers en échec</Button>
          )}
          {/* Tout d'un coup : un .zip des fichiers prêts et la légende. */}
          {prets > 1 && !modifie && !bloque && (
            <ButtonLink href={`/api/studio/pack?projet=${depart.id}${depuis}`} variant="ghost" fullWidth onClick={() => exports.filter(x => x.statut === "pret" && x.version === serveur.version).forEach(x => recuperer(x.format, x.ecran ?? 1))}>
              {prets === attendus ? `Tout télécharger (${prets} fichiers + légende)` : `Télécharger les ${prets} prêts + légende`}
            </ButtonLink>
          )}
        </div>
      )}
      <div role="region" aria-labelledby="legende" style={{ borderTop: "1px solid var(--line)", paddingTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <h3 id="legende" style={{ margin: 0, fontSize: 14 }}>Légende Instagram</h3>
          <Button size="sm" variant="secondary" onClick={() => { navigator.clipboard?.writeText(texteLegende).then(() => toast.success("Légende copiée"), () => toast.error("Copie impossible : sélectionnez le texte.")) }}>Copier la légende</Button>
        </div>
        <Textarea aria-labelledby="legende" value={texteLegende} readOnly rows={4} />
      </div>
    </div>
  )

  // Les formats, toujours dans le même ordre ; les écrans d'un programme à côté, pas dedans.
  const choixFormat = (
    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "center", maxWidth: "100%" }}>
      <div role="tablist" aria-label="Format" style={{ display: "flex", gap: 8, overflowX: "auto", maxWidth: "100%", padding: 2 }}>
        {formatsVus.map(f => (
          <Button key={f} role="tab" aria-selected={format === f} size="sm" variant={format === f ? "primary" : "ghost"} onClick={() => { setFormat(f); setSelection(null) }} style={{ flexShrink: 0 }}>{FORMATS[f].libelle}</Button>
        ))}
      </div>
      {ecrans > 1 && (
        <div role="group" aria-label="Écran" style={{ display: "flex", gap: 8 }}>
          {Array.from({ length: ecrans }, (_, i) => <Button key={i} size="sm" variant={ecranCourant === i + 1 ? "secondary" : "ghost"} aria-pressed={ecranCourant === i + 1} onClick={() => setEcranVu(i + 1)}>{`${i + 1}/${ecrans}`}</Button>)}
        </div>
      )}
    </div>
  )

  const apercu = (
    <div data-apercu-studio style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, position: mobile ? undefined : "sticky", top: 16 }}>
      {choixFormat}
      <div
        {...carteCliquable(() => setPanneau("mise_en_page"))}
        aria-label={`Aperçu ${FORMATS[format].libelle} : ${titre}. Retoucher ce format`}
        onClick={e => { setPanneau("mise_en_page"); const el = (e.target as HTMLElement).closest("[data-element]")?.getAttribute("data-element"); if (el && elementsEditables.some(x => x.id === el)) { setSelection(el); setFines(true) } }}
        style={{ boxShadow: "0 10px 40px rgba(0,0,0,0.35)", borderRadius: 6, overflow: "hidden", cursor: "pointer", position: "relative" }}
      >
        <RenduScene scene={scene} largeur={largeurApercu} polices={POLICES_APERCU} selection={selection} />
        {zones && FORMATS[format].zoneHaut > 0 && (["haut", "bas"] as const).map(z => (
          <span key={z} aria-hidden style={{ position: "absolute", left: 0, right: 0, [z === "haut" ? "top" : "bottom"]: 0, height: `${(z === "haut" ? FORMATS[format].zoneHaut : FORMATS[format].zoneBas) * 100}%`, background: "repeating-linear-gradient(45deg, rgba(220,60,60,0.28) 0 8px, rgba(220,60,60,0.12) 8px 16px)", borderTop: z === "bas" ? "1px dashed rgba(255,120,120,0.9)" : undefined, borderBottom: z === "haut" ? "1px dashed rgba(255,120,120,0.9)" : undefined, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#fff", textShadow: "0 1px 2px #000", pointerEvents: "none" }}>
            {z === "haut" ? "Pseudo, barre de progression" : "Barre de réponse"}
          </span>
        ))}
      </div>
      {/* UX §4 : relire le visuel ENTIER (au toucher ou au clavier) ; la fermeture rend le focus au bouton. */}
      <button type="button" onClick={() => setAgrandi(true)} aria-haspopup="dialog"
        style={{ minHeight: 44, padding: "0 10px", border: "1px solid var(--line)", borderRadius: 8, background: "transparent", cursor: "pointer", fontSize: 13, color: "var(--ink)" }}>
        Agrandir l&apos;aperçu
      </button>
      {/* Sous l'aperçu, discret : parmi les formats, on le prenait pour un format de plus. */}
      {FORMATS[format].zoneHaut > 0 && (
        <button type="button" aria-pressed={zones} onClick={() => setZones(z => !z)}
          style={{ minHeight: 30, padding: "0 4px", border: 0, background: "none", cursor: "pointer", fontSize: 12.5, color: zones ? "var(--gold, #C9A84C)" : MUTED, textDecoration: "underline", textUnderlineOffset: 3 }}>
          {zones ? "Masquer les zones Instagram" : "Voir les zones Instagram"}
        </button>
      )}
      {versModele && <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--gold, #C9A84C)", textAlign: "center" }}>Essai du style « {modeleVu.nom} » : prenez-le ou gardez l&apos;actuel dans l&apos;onglet Style.</p>}
      {alertes.map(a => <p key={a.element + a.phrase} role="status" style={{ margin: 0, maxWidth: largeurApercu, fontSize: 13, color: a.niveau === "bloquant" ? "var(--danger)" : "var(--warning)" }}>{a.phrase}</p>)}
    </div>
  )

  // La fenêtre « Agrandir l'aperçu » : le visuel entier, aux proportions du format, sans recadrage.
  const largeurAgrandie = Math.max(160, Math.floor(Math.min(mobile ? ecran - 32 : 560, ((hauteur - (mobile ? 170 : 200)) * FORMATS[format].w) / FORMATS[format].h)))
  const fenetreAgrandie = (
    <Modal open={agrandi} onClose={() => setAgrandi(false)} title={`${FORMATS[format].libelle}${ecrans > 1 ? ` · écran ${ecranCourant}/${ecrans}` : ""}`} maxWidth={largeurAgrandie + 48}
      footer={mobile ? undefined : <Button variant="secondary" fullWidth onClick={() => setAgrandi(false)}>Fermer</Button>}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <RenduScene scene={scene} largeur={largeurAgrandie} polices={POLICES_APERCU} />
      </div>
    </Modal>
  )

  const onglets = [{ id: "publier", label: "Publier" }, { id: "texte", label: "Texte" }, { id: "mise_en_page", label: "Style" }]
  const contenuPanneau = panneau === "publier" ? publier : panneau === "texte" ? texte : miseEnPage

  // Annuler / Rétablir / Enregistrer n'apparaissent que s'il y a quelque chose à défaire ou à enregistrer.
  const actions = (modifie || passe.length > 0 || futur.length > 0) ? (
    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>
      <Button size="sm" variant="ghost" onClick={annuler} disabled={!passe.length} aria-label="Annuler la dernière modification">Annuler</Button>
      <Button size="sm" variant="ghost" onClick={retablir} disabled={!futur.length} aria-label="Rétablir">Rétablir</Button>
      <Button size="sm" onClick={enregistrer} loading={enCours === "enregistrer"} disabled={!modifie || !depart.actif}>{modifie ? "Enregistrer" : "Enregistré"}</Button>
    </div>
  ) : null

  const bandeaux = (
    <>
      {!depart.actif && <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Votre formule n&apos;inclut plus le Studio : cette création reste consultable et ses fichiers téléchargeables, mais rien de nouveau n&apos;est produit.</p>}
      {refus && <p role="alert" style={{ margin: 0, fontSize: 13, color: "var(--danger)" }}>{refus}</p>}
      {brouillon && JSON.stringify(brouillon) !== JSON.stringify(local) && (
        <p role="status" style={{ margin: 0, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 13 }}>
          Des changements non enregistrés existent pour cette création.
          <Button size="sm" variant="secondary" onClick={() => { changer(brouillon); setBrouillon(null) }}>Les reprendre</Button>
          <Button size="sm" variant="ghost" onClick={() => { setBrouillon(null); oublier(cleBrouillon) }}>Les oublier</Button>
        </p>
      )}
      {!passee && serveur.conflits.map((c, i) => {
        const ch = modeleCourant.champs.find(x => x.id === c.champ)
        return (
          <div key={c.champ} role="alert" data-cible={i === 0 ? "conflit" : undefined} className="qd-carte" style={{ padding: "10px 12px", fontSize: 13, display: "flex", flexDirection: "column", gap: 8 }}>
            <span><strong>Choisir quel texte garder · {ch?.libelle ?? c.champ}</strong> : votre page dit « {c.site || "vide"} », votre correction dit « {c.studio || "vide"} ».</span>
            <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Button size="sm" variant="secondary" disabled={modifie || !depart.actif} onClick={() => trancher(c.champ, "site")}>Garder le texte de la page</Button>
              <Button size="sm" variant="ghost" disabled={modifie || !depart.actif} onClick={() => trancher(c.champ, "studio")}>Garder ma correction</Button>
            </span>
            {modifie && <span style={{ color: MUTED, fontSize: 13 }}>Enregistrez d&apos;abord vos changements.</span>}
          </div>
        )
      })}
      {!passee && <DecisionsDuProjet projetId={depart.id} usage={depart.usage} serveur={serveur} modifie={modifie} actif={depart.actif} onMaj={maj} onCorriger={() => { setPanneau("texte"); requestAnimationFrame(() => (document.querySelector<HTMLInputElement>('[data-panneau-studio] input[type="date"]'))?.focus()) }} />}
      {serveur.alertes.map(a => <p key={a} role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>{a}</p>)}
    </>
  )

  const entete = (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
      <Link href="/dashboard/studio" style={{ fontSize: 13, color: MUTED, textDecoration: "none" }}>← Studio</Link>
      <h1 style={{ margin: 0, fontSize: mobile ? 20 : 24, lineHeight: 1.25 }}>{titre}</h1>
      <span style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: MUTED, flexWrap: "wrap" }}>
        <Badge tone={etat.ton}>{etat.texte}</Badge>
        <span>{modeleCourant.nom}{versionUtile ? ` · version ${serveur.version}` : ""}{depart.source_type === "manuel" ? " · créée à la main" : ""}</span>
      </span>
      {page?.titre && <span style={{ fontSize: 13, color: MUTED }}>Page : <strong style={{ color: "var(--ink)", fontWeight: 600 }}>{page.titre}</strong></span>}
    </div>
  )

  if (mobile) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingBottom: actions ? "calc(76px + env(safe-area-inset-bottom))" : undefined }}>
        {entete}
        {bandeaux}
        {/* UX §4 : onglets, puis le format actif (aperçu compact), puis la liste des supports. */}
        <Tabs items={onglets} value={panneau} onChange={v => setPanneau(v as typeof panneau)} />
        {apercu}
        <div data-panneau-studio>{contenuPanneau}</div>
        {fenetreAgrandie}
        {actions && (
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
          <Tabs items={onglets} value={panneau} onChange={v => setPanneau(v as typeof panneau)} />
          {contenuPanneau}
        </div>
      </div>
      {fenetreAgrandie}
    </div>
  )
}
