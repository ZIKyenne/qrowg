"use client"

// L'éditeur d'une création du Studio.
//
//  · Ordinateur : formats à gauche, aperçu au centre, réglages à droite.
//  · Téléphone : l'aperçu d'abord, les réglages dessous en onglets, une barre
//    d'actions collée en bas (zone sûre comprise). Toute retouche se fait par
//    boutons — déplacer, agrandir, aligner, masquer — sans glisser-déposer.
//
// Deux portées, jamais mélangées :
//  · « Infos de l'annonce » : les faits communs (dates, message, nom) — ils
//    changent TOUS les formats et la légende ;
//  · « Ce format » : la disposition du seul format ouvert.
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
import { useToast } from "@/components/Toast"
import { useIsMobile } from "@/lib/useIsMobile"
import { carteCliquable } from "@/lib/useFermetureModale"
import { ecrireJson, lireJson, oublier } from "@/lib/memoireDuNavigateur"
import { RenduScene } from "@/lib/studio/RenduScene"
import { FORMATS, controlesDeScene, type FormatId, type Retouche, type Retouches } from "@/lib/studio/scene"
import { legende, modele, modelesDeLUsage, sceneDuProjet, changerDeModele, ecransDu, jourEcrit, elementsDuFormat } from "@/lib/studio/modeles"
import { LIBELLE_SUPPORT } from "@/lib/studio/projets"
import { titreDuProjet } from "@/lib/studio/titres"
import { DecisionsDuProjet } from "./DecisionsDuProjet"
import type { Identite } from "@/lib/studio/identite"
import type { Usage } from "@/lib/studio/changements"
import { POLICES_APERCU } from "../polices"
import { enregistrerProjet, genererExport, marquerSupport, trancherConflit, changerModeleDuProjet, dupliquerProjet, choisirPhotoEtQr, type EtatProjetVu } from "../actions"

export type ProjetInitial = {
  id: string; usage: Usage; modele_id: string; identite: Identite; faits: Record<string, string>
  conflits: { champ: string; studio: string; site: string }[]; alertes: string[]; retouches: Retouches
  version: number; etat: string; source_type: string; actif: boolean
  a_confirmer: string[]; alcool: boolean; relu_version: number | null
}
export type ExportVu = { format: FormatId; ecran: number; version: number; statut: string; fichier: string | null; erreur: string | null }
export type SupportVu = { support: string; statut: string; version_publiee: number | null; a_relire: boolean; echeance: string | null }
/** Ce que la page du projet offre : ses photos publiées, son adresse, l'état de son QR. */
export type PageVue = { titre: string; photos: string[]; lien: string | null; publiee: boolean; suivi: boolean; qrAJour: boolean }

type Etat = { faits: Record<string, string>; retouches: Retouches }
const PAS = 0.01

const MUTED = "var(--muted)"
const etiquetteEtat: Record<string, { ton: "success" | "warning" | "danger" | "neutral"; texte: string }> = {
  pret: { ton: "success", texte: "Prêt" },
  conflit: { ton: "warning", texte: "À trancher" },
  a_relire: { ton: "warning", texte: "À relire" },
  source_annulee: { ton: "danger", texte: "Retiré de la page" },
  a_confirmer: { ton: "warning", texte: "Date à confirmer" },
  ecarte: { ton: "neutral", texte: "Mise de côté" },
}

export function EditeurStudio({ projet: depart, exports: exportsDepart, supports, page = null }: { projet: ProjetInitial; exports: ExportVu[]; supports: SupportVu[]; page?: PageVue | null }) {
  const toast = useToast()
  const router = useRouter()
  const mobile = useIsMobile(860)
  const m = modele(depart.modele_id, depart.usage)!
  const [serveur, setServeur] = useState<EtatProjetVu>({ version: depart.version, faits: depart.faits, retouches: depart.retouches, etat: depart.etat, conflits: depart.conflits, modele_id: depart.modele_id, a_confirmer: depart.a_confirmer, alcool: depart.alcool, relu_version: depart.relu_version, alertes: depart.alertes })
  const [local, setLocal] = useState<Etat>({ faits: depart.faits, retouches: depart.retouches })
  const [passe, setPasse] = useState<Etat[]>([])
  const [futur, setFutur] = useState<Etat[]>([])
  const [format, setFormat] = useState<FormatId>(m.formats.includes("story") ? "story" : m.formats[0])
  const [ecranVu, setEcranVu] = useState(1)
  const [vueLegende, setVueLegende] = useState(false)
  const [panneau, setPanneau] = useState<"infos" | "format" | "fichiers">("infos")
  const [selection, setSelection] = useState<string | null>(null)
  const [enCours, setEnCours] = useState<string | null>(null)
  const [refus, setRefus] = useState("")
  const [brouillon, setBrouillon] = useState<Etat | null>(null)
  const [exports, setExports] = useState(exportsDepart)
  const [versModele, setVersModele] = useState<string | null>(null)
  const cleBrouillon = `qrowg-studio-brouillon-${depart.id}`
  // Largeur d'écran mesurée après montage (jamais pendant le rendu : l'hydratation divergerait).
  const [ecran, setEcran] = useState(390)
  const [hauteur, setHauteur] = useState(760)
  useEffect(() => { const lire = () => { setEcran(window.innerWidth); setHauteur(window.innerHeight) }; lire(); window.addEventListener("resize", lire); return () => window.removeEventListener("resize", lire) }, [])
  // Les fichiers produits ailleurs (publication, autre onglet) arrivent par un rafraîchissement.
  useEffect(() => { setExports(exportsDepart) }, [exportsDepart])

  const modeleCourant = modele(serveur.modele_id, depart.usage) ?? m
  const modifie = JSON.stringify(local) !== JSON.stringify({ faits: serveur.faits, retouches: serveur.retouches })
  const ecrans = ecransDu(modeleCourant, format, local.faits)
  const ecranCourant = Math.min(ecranVu, ecrans)
  const scene = useMemo(() => sceneDuProjet(modeleCourant, format, local.faits, depart.identite, local.retouches, { ecran: ecranCourant, aConfirmer: serveur.a_confirmer }), [modeleCourant, format, local, depart.identite, ecranCourant, serveur.a_confirmer])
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
    const r = await marquerSupport(depart.id, s, statut).catch(() => null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : "Réessayez."); return }
    router.refresh()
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
  const etat = etiquetteEtat[serveur.etat] ?? etiquetteEtat.pret
  // Sur téléphone, l'aperçu tient EN ENTIER dans ~58 % de la hauteur (une story n'est plus coupée en bas).
  const largeurApercu = mobile
    ? Math.max(200, Math.floor(Math.min(360, ecran - 32, (hauteur * 0.58 * FORMATS[format].w) / FORMATS[format].h)))
    : format === "post" || format === "a4" ? 380 : 330
  const bloquantsDe = (f: FormatId, n: number) => modifie ? [] : controlesDeScene(sceneDuProjet(modeleCourant, f, serveur.faits, depart.identite, serveur.retouches, { ecran: n, aConfirmer: serveur.a_confirmer }))
    .filter(a => a.niveau === "bloquant").map(a => a.phrase)
  const elementsEditables = elementsDuFormat(modeleCourant, format, local.faits).filter(e => (e.genre === "texte" || e.genre === "photo" || e.genre === "qr") && !e.verrouille)
  const accepteUnePhoto = [false, true].some(photo => modeleCourant.formats.some(f => modeleCourant.disposition(f, undefined, { photo }).some(e => e.genre === "photo")))

  async function photoEtQr(choix: { photo?: string; qr?: boolean; papier?: "clair" | "" }) {
    setEnCours("photo-qr")
    const r = await choisirPhotoEtQr(depart.id, serveur.version, choix).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { toast.error(r && !r.ok ? r.phrase : "Réessayez."); return }
    maj(r.projet)
  }
  const copierLien = () => page?.lien && navigator.clipboard?.writeText(page.lien).then(() => toast.success("Lien copié"), () => toast.error("Copie impossible : sélectionnez le lien."))

  // ── Panneaux ───────────────────────────────────────────────────────────────
  const infos = (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Ces informations changent tous les formats et la légende. Votre page publique, elle, ne change pas.</p>
      {modeleCourant.champs.map(c => {
        const props = { label: c.libelle, hint: c.aide, value: local.faits[c.id] ?? "", maxLength: c.max, onChange: (e: { target: { value: string } }) => changer({ ...local, faits: { ...local.faits, [c.id]: e.target.value } }) }
        return c.type === "long" ? <Textarea key={c.id} {...props} rows={3} /> : <Input key={c.id} {...props} type={c.type === "date" ? "date" : "text"} />
      })}
      {modeleCourant.formats.includes("a4") && (
        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
          <Switch label="Affiche A4 sur fond blanc" checked={serveur.faits.papier === "clair"} disabled={modifie || !depart.actif || enCours === "photo-qr"} onChange={v => photoEtQr({ papier: v ? "clair" : "" })} />
          <p style={{ margin: 0, fontSize: 12, color: MUTED }}>Pour une imprimante de bureau : presque pas d&apos;encre, aucun aplat strié. Vos couleurs sont gardées, assombries juste ce qu&apos;il faut pour se lire sur blanc. Les stories et posts ne changent pas.</p>
        </div>
      )}
      <section aria-labelledby="photo-qr" style={{ borderTop: "1px solid var(--line)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        <h3 id="photo-qr" style={{ margin: 0, fontSize: 14 }}>Photo et QR</h3>
        {!page ? (
          <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Cette création n&apos;est rattachée à aucune page : la photo et le QR viennent de votre page publiée.</p>
        ) : (
          <>
            {modifie && <p style={{ margin: 0, fontSize: 12, color: MUTED }}>Enregistrez d&apos;abord vos changements.</p>}
            {accepteUnePhoto && (
              page.photos.length ? (
                <div role="radiogroup" aria-label="Photo" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Button size="sm" variant={!serveur.faits.photo ? "primary" : "ghost"} aria-pressed={!serveur.faits.photo} disabled={modifie || !depart.actif} onClick={() => photoEtQr({ photo: "" })}>Sans photo</Button>
                  {page.photos.map((src, i) => (
                    <button key={src} type="button" aria-label={`Photo ${i + 1} de votre page`} aria-pressed={serveur.faits.photo === src} disabled={modifie || !depart.actif || enCours === "photo-qr"} onClick={() => photoEtQr({ photo: src })}
                      style={{ width: 56, height: 56, padding: 0, borderRadius: 8, overflow: "hidden", cursor: "pointer", border: serveur.faits.photo === src ? "2px solid var(--gold, #C9A84C)" : "1px solid var(--line)", background: "none" }}>
                      <Vignette src={src} alt="" style={{ width: 56, height: 56, objectFit: "cover" }} />
                    </button>
                  ))}
                </div>
              ) : <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Aucune photo publiée sur votre page. Sans photo, l&apos;annonce garde une mise en page complète.</p>
            )}
            {modeleCourant.formats.includes("a4") && (
              <Switch label="QR de votre page sur l'affiche A4" checked={!!serveur.faits.qr} disabled={modifie || !depart.actif || enCours === "photo-qr" || (!serveur.faits.qr && !page.publiee)} onChange={v => photoEtQr({ qr: v })} />
            )}
            {serveur.faits.qr && !page.qrAJour && <p role="alert" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Le QR de cette création ne mène plus à votre page telle qu&apos;elle est publiée. Désactivez-le puis réactivez-le pour le mettre à jour.</p>}
            {serveur.faits.qr && page.qrAJour && <p style={{ margin: 0, fontSize: 12, color: MUTED }}>{page.suivi ? "Le QR passe par QRowg : ses scans sont comptés dans vos statistiques." : "Le QR mène directement à votre page. Créez un QR de page pour compter les scans."}</p>}
            {!page.publiee && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Publiez votre page pour pouvoir y ajouter le QR.</p>}
            {page.lien && (
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <code style={{ fontSize: 13, wordBreak: "break-all" }}>{page.lien}</code>
                <Button size="sm" variant="secondary" onClick={copierLien}>Copier le lien</Button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )

  const fleche = (label: string, r: Partial<Retouche>) => <Button size="sm" variant="secondary" disabled={!selection} onClick={() => retoucher(r)} aria-label={label}>{label}</Button>
  const ceFormat = (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Retouches du format « {FORMATS[format].libelle} » seulement. Touchez un élément de l&apos;aperçu ou choisissez-le ici.</p>
      <div role="group" aria-label="Élément à retoucher" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {elementsEditables.map(e => (
          <Button key={e.id} size="sm" variant={selection === e.id ? "primary" : "ghost"} onClick={() => setSelection(e.id)} aria-pressed={selection === e.id}>
            {e.libelle}{local.retouches[format]?.[e.id]?.masque ? " (masqué)" : ""}
          </Button>
        ))}
      </div>
      {selection && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", gap: 6 }}>
            {fleche("Monter", { dy: (retoucheCourante.dy ?? 0) - PAS })}
            {fleche("Descendre", { dy: (retoucheCourante.dy ?? 0) + PAS })}
            {fleche("Gauche", { dx: (retoucheCourante.dx ?? 0) - PAS })}
            {fleche("Droite", { dx: (retoucheCourante.dx ?? 0) + PAS })}
            {fleche("Plus petit", { echelle: Math.max(0.5, (retoucheCourante.echelle ?? 1) - 0.05) })}
            {fleche("Plus grand", { echelle: Math.min(1.8, (retoucheCourante.echelle ?? 1) + 0.05) })}
            {fleche(retoucheCourante.masque ? "Afficher" : "Masquer", { masque: !retoucheCourante.masque })}
            <Button size="sm" variant="ghost" onClick={() => retoucher(null)}>Rétablir</Button>
          </div>
          {elementsEditables.find(x => x.id === selection)?.genre === "photo" && (() => {
            const c = retoucheCourante.cadrage ?? { x: 0.5, y: 0.5 }
            const cadrer = (dx: number, dy: number) => retoucher({ cadrage: { x: Math.min(1, Math.max(0, c.x + dx)), y: Math.min(1, Math.max(0, c.y + dy)) } })
            return (
              <div role="group" aria-label="Cadrage de la photo" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", gap: 6 }}>
                <Button size="sm" variant="secondary" onClick={() => cadrer(0, -0.1)}>Voir plus haut</Button>
                <Button size="sm" variant="secondary" onClick={() => cadrer(0, 0.1)}>Voir plus bas</Button>
                <Button size="sm" variant="secondary" onClick={() => cadrer(-0.1, 0)}>Voir à gauche</Button>
                <Button size="sm" variant="secondary" onClick={() => cadrer(0.1, 0)}>Voir à droite</Button>
              </div>
            )
          })()}
          <div role="group" aria-label="Alignement" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {(["left", "center", "right"] as const).map(a => (
              <Button key={a} size="sm" variant={(retoucheCourante.align ?? "") === a ? "primary" : "ghost"} onClick={() => retoucher({ align: a })}>{a === "left" ? "À gauche" : a === "center" ? "Centré" : "À droite"}</Button>
            ))}
          </div>
        </>
      )}
      <p style={{ margin: 0, fontSize: 12, color: MUTED }}>Le cadre et les filets décoratifs sont verrouillés pour éviter un déplacement par erreur.</p>
      {modelesDeLUsage(depart.usage).length > 1 && (
        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
          <Select label="Modèle" value={versModele ?? serveur.modele_id} onChange={e => setVersModele(e.target.value === serveur.modele_id ? null : e.target.value)} disabled={modifie}>
            {modelesDeLUsage(depart.usage).map(x => <option key={x.id} value={x.id}>{x.nom}</option>)}
          </Select>
          {modifie && <p style={{ margin: 0, fontSize: 12, color: MUTED }}>Enregistrez avant de changer de modèle.</p>}
          {versModele && (() => {
            const perdues = changerDeModele(local.retouches, modele(versModele, depart.usage)!).perdues
            return (
              <div role="status" style={{ fontSize: 13 }}>
                <p style={{ margin: "0 0 8px" }}>Les informations de l&apos;annonce sont reprises telles quelles. {perdues.length ? `${perdues.length} retouche(s) de composition seront à refaire (${perdues.map(p => `${FORMATS[p.format].libelle} : ${p.element}`).join(", ")}).` : "Aucune retouche ne sera perdue."}</p>
                <div style={{ display: "flex", gap: 6 }}>
                  <Button size="sm" onClick={confirmerModele}>Changer de modèle</Button>
                  <Button size="sm" variant="ghost" onClick={() => setVersModele(null)}>Garder l&apos;actuel</Button>
                </div>
              </div>
            )
          })()}
        </div>
      )}
    </div>
  )

  const fichiers = (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {modifie && <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Enregistrez vos changements pour produire les fichiers de cette version.</p>}
      {modeleCourant.formats.flatMap(f => Array.from({ length: ecransDu(modeleCourant, f, serveur.faits) }, (_, i) => ({ f, n: i + 1, sur: ecransDu(modeleCourant, f, serveur.faits) }))).map(({ f, n, sur }) => {
        const ex = exportDe(f, n)
        const cle = `export-${f}-${n}`
        const bloquants = bloquantsDe(f, n)
        return (
          <div key={cle} style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "space-between" }}>
            <span style={{ fontSize: 14 }}>{FORMATS[f].libelle}{sur > 1 ? ` ${n}/${sur}` : ""} <span style={{ color: MUTED, fontSize: 12 }}>{FORMATS[f].sortie.toUpperCase()} · v{serveur.version}</span></span>
            {ex?.statut === "pret" ? (
              <ButtonLink size="sm" variant="secondary" href={`/api/studio/fichier?projet=${depart.id}&format=${f}&version=${serveur.version}&ecran=${n}`}>Télécharger</ButtonLink>
            ) : ex?.statut === "echec" ? (
              <Button size="sm" variant="secondary" loading={enCours === cle} disabled={modifie || !depart.actif} onClick={() => produire(f, true, n)}>Relancer</Button>
            ) : ex?.statut === "en_cours" ? (
              <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <Badge tone="neutral">Rendu en cours…</Badge>
                {/* Un rendu interrompu se reprend : le serveur refuse tant qu'il tourne vraiment (3 min). */}
                <Button size="sm" variant="ghost" loading={enCours === cle} disabled={modifie || !depart.actif} onClick={() => produire(f, true, n)}>Vérifier</Button>
              </span>
            ) : (
              <Button size="sm" variant="secondary" loading={enCours === cle} disabled={modifie || !depart.actif || bloquants.length > 0} onClick={() => produire(f, false, n)}>Produire</Button>
            )}
            {!ex && bloquants.length > 0 && !modifie && <p role="status" style={{ margin: 0, width: "100%", fontSize: 12, color: "var(--danger)" }}>À corriger avant de produire : {bloquants.join(" ")}</p>}
          </div>
        )
      })}
      {exports.filter(x => x.statut === "echec" && x.version === serveur.version).length > 1 && (
        <Button size="sm" variant="secondary" loading={enCours === "tout"} disabled={modifie || !depart.actif || (!!enCours && enCours !== "tout")} onClick={relancerTout}>Relancer tous les fichiers en échec</Button>
      )}
      {exports.some(x => x.statut === "echec" && x.version === serveur.version) && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Un format en échec ne bloque pas les autres : ceux qui sont prêts se téléchargent déjà.</p>}
      <div style={{ borderTop: "1px solid var(--line)", paddingTop: 10 }}>
        <h3 style={{ margin: "0 0 6px", fontSize: 14 }}>À publier vous-même</h3>
        {supports.map(s => (
          <div key={s.support} style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "space-between", padding: "6px 0" }}>
            <span style={{ fontSize: 14 }}>
              {LIBELLE_SUPPORT[s.support] ?? s.support}{" "}
              {s.support === "rappel" && s.statut === "a_faire" && s.echeance && <span style={{ color: MUTED, fontSize: 12 }}>à publier le {jourEcrit(s.echeance)} </span>}
              {s.statut === "publie" && <Badge tone={s.a_relire ? "warning" : "success"}>{s.a_relire ? `Publié en v${s.version_publiee} · à relire` : `Publié · v${s.version_publiee}`}</Badge>}
              {s.statut === "ecarte" && <Badge tone="neutral">Écarté</Badge>}
            </span>
            <span style={{ display: "flex", gap: 6 }}>
              {(s.statut !== "publie" || s.a_relire) && <Button size="sm" variant="secondary" onClick={() => support(s.support, "publie")}>{s.a_relire ? `Publié en v${serveur.version}` : "C'est publié"}</Button>}
              {s.statut === "a_faire" && <Button size="sm" variant="ghost" onClick={() => support(s.support, "ecarte")}>Pas ce support</Button>}
              {s.statut !== "a_faire" && !s.a_relire && <Button size="sm" variant="ghost" onClick={() => support(s.support, "a_faire")}>Remettre à faire</Button>}
            </span>
          </div>
        ))}
        <p style={{ margin: "6px 0 0", fontSize: 12, color: MUTED }}>QRowg ne publie rien à votre place. Un fichier déjà diffusé n&apos;est jamais modifié : une nouvelle version le marque « à relire ».</p>
      </div>
      <Button size="sm" variant="ghost" onClick={dupliquer} disabled={!depart.actif}>Dupliquer cette création</Button>
    </div>
  )

  const apercu = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      {vueLegende ? (
        <div style={{ width: largeurApercu, display: "flex", flexDirection: "column", gap: 8 }}>
          <Textarea label="Légende Instagram" value={texteLegende} readOnly rows={10} />
          <Button size="sm" variant="secondary" onClick={() => { navigator.clipboard?.writeText(texteLegende).then(() => toast.success("Légende copiée"), () => toast.error("Copie impossible : sélectionnez le texte.")) }}>Copier la légende</Button>
        </div>
      ) : (
        <div
          {...carteCliquable(() => setPanneau("format"))}
          aria-label={`Aperçu ${FORMATS[format].libelle} : ${titre}. Retoucher ce format`}
          onClick={e => { setPanneau("format"); const el = (e.target as HTMLElement).closest("[data-element]")?.getAttribute("data-element"); if (el && elementsEditables.some(x => x.id === el)) { setSelection(el); if (mobile) setPanneau("format") } }}
          style={{ boxShadow: "0 10px 40px rgba(0,0,0,0.35)", borderRadius: 6, overflow: "hidden", cursor: "pointer" }}
        >
          <RenduScene scene={scene} largeur={largeurApercu} polices={POLICES_APERCU} selection={selection} />
        </div>
      )}
      {!vueLegende && alertes.map(a => <p key={a.element + a.phrase} role="status" style={{ margin: 0, maxWidth: largeurApercu, fontSize: 13, color: a.niveau === "bloquant" ? "var(--danger)" : "var(--warning)" }}>{a.phrase}</p>)}
    </div>
  )

  const enColonne = !mobile && ecran >= 1180
  const choixFormat = (
    <div style={{ display: "flex", gap: 6, flexWrap: enColonne ? "wrap" : "nowrap", flexDirection: enColonne ? "column" : "row", overflowX: enColonne ? undefined : "auto" }}>
      <div role="tablist" aria-label="Format" style={{ display: "flex", gap: 6, flexDirection: enColonne ? "column" : "row" }}>
        {modeleCourant.formats.map(f => (
          <Button key={f} role="tab" aria-selected={!vueLegende && format === f} size="sm" variant={!vueLegende && format === f ? "primary" : "ghost"} onClick={() => { setVueLegende(false); setFormat(f); setSelection(null) }}>{FORMATS[f].libelle}</Button>
        ))}
        <Button role="tab" aria-selected={vueLegende} size="sm" variant={vueLegende ? "primary" : "ghost"} onClick={() => setVueLegende(true)}>Légende</Button>
      </div>
      {/* Les écrans d'un format : un groupe À CÔTÉ de la liste d'onglets, pas dedans. */}
      {!vueLegende && ecrans > 1 && (
        <div role="group" aria-label="Écran" style={{ display: "flex", gap: 4 }}>
          {Array.from({ length: ecrans }, (_, i) => <Button key={i} size="sm" variant={ecranCourant === i + 1 ? "secondary" : "ghost"} aria-pressed={ecranCourant === i + 1} onClick={() => setEcranVu(i + 1)}>{`${i + 1}/${ecrans}`}</Button>)}
        </div>
      )}
    </div>
  )

  const actions = (
    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <Button size="sm" variant="ghost" onClick={annuler} disabled={!passe.length} aria-label="Annuler la dernière modification">Annuler</Button>
      <Button size="sm" variant="ghost" onClick={retablir} disabled={!futur.length} aria-label="Rétablir">Rétablir</Button>
      <Button size="sm" onClick={enregistrer} loading={enCours === "enregistrer"} disabled={!modifie || !depart.actif}>{modifie ? "Enregistrer" : "Enregistré"}</Button>
    </div>
  )

  const bandeaux = (
    <>
      {!depart.actif && <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Votre formule n&apos;inclut plus le Studio : cette création reste consultable et ses fichiers téléchargeables, mais rien de nouveau n&apos;est produit.</p>}
      {refus && <p role="alert" style={{ margin: 0, fontSize: 13, color: "var(--danger)" }}>{refus}</p>}
      {brouillon && JSON.stringify(brouillon) !== JSON.stringify(local) && (
        <p role="status" style={{ margin: 0, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 13 }}>
          Un brouillon non enregistré existe pour cette création.
          <Button size="sm" variant="secondary" onClick={() => { changer(brouillon); setBrouillon(null) }}>Reprendre mon brouillon</Button>
          <Button size="sm" variant="ghost" onClick={() => { setBrouillon(null); oublier(cleBrouillon) }}>L&apos;oublier</Button>
        </p>
      )}
      {serveur.conflits.map(c => {
        const champ = modeleCourant.champs.find(x => x.id === c.champ)
        return (
          <div key={c.champ} role="alert" className="qd-carte" style={{ padding: "10px 12px", fontSize: 13, display: "flex", flexDirection: "column", gap: 8 }}>
            <span><strong>{champ?.libelle ?? c.champ}</strong> : votre page dit « {c.site || "vide"} », votre retouche dit « {c.studio || "vide"} ». Laquelle garder ?</span>
            <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <Button size="sm" variant="secondary" disabled={modifie || !depart.actif} onClick={() => trancher(c.champ, "site")}>Celle de la page</Button>
              <Button size="sm" variant="ghost" disabled={modifie || !depart.actif} onClick={() => trancher(c.champ, "studio")}>Ma retouche</Button>
            </span>
            {modifie && <span style={{ color: MUTED, fontSize: 12 }}>Enregistrez d&apos;abord vos changements.</span>}
          </div>
        )
      })}
      <DecisionsDuProjet projetId={depart.id} usage={depart.usage} serveur={serveur} modifie={modifie} actif={depart.actif} onMaj={maj} />
      {serveur.alertes.map(a => <p key={a} role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>{a}</p>)}
    </>
  )

  const entete = (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <Link href="/dashboard/studio" style={{ fontSize: 13, color: MUTED }}>← Mes créations</Link>
      <h1 style={{ margin: 0, fontSize: mobile ? 19 : 22, lineHeight: 1.25 }}>{titre}</h1>
      <span style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: MUTED }}>
        <Badge tone={etat.ton}>{etat.texte}</Badge> Version {serveur.version} · {modeleCourant.nom}{depart.source_type === "manuel" ? " · créée à la main" : ""}
      </span>
    </div>
  )

  if (mobile) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingBottom: "calc(76px + env(safe-area-inset-bottom))" }}>
        {entete}
        {bandeaux}
        {choixFormat}
        {apercu}
        <Tabs items={[{ id: "infos", label: "Infos de l'annonce" }, { id: "format", label: "Ce format" }, { id: "fichiers", label: "Fichiers" }]} value={panneau} onChange={v => setPanneau(v as typeof panneau)} />
        <div>{panneau === "infos" ? infos : panneau === "format" ? ceFormat : fichiers}</div>
        <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 40, padding: "10px 16px calc(10px + env(safe-area-inset-bottom))", background: "var(--surface-2, #121110)", borderTop: "1px solid var(--line)", display: "flex", justifyContent: "flex-end" }}>
          {actions}
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>{entete}{actions}</div>
      {bandeaux}
      {/* Trois colonnes seulement quand elles tiennent : entre 861 et ~1180 px, l'aperçu
          (330-380 px) recouvrait le panneau. En dessous, les formats passent en ligne,
          puis le panneau passe sous l'aperçu. */}
      <div style={{ display: "grid", gridTemplateColumns: ecran >= 1180 ? "150px minmax(0, 1fr) 340px" : ecran >= 1040 ? "minmax(0, 1fr) 340px" : "minmax(0, 1fr)", gap: 20, alignItems: "start" }}>
        {ecran >= 1180 ? choixFormat : <div style={{ gridColumn: "1 / -1" }}>{choixFormat}</div>}
        {apercu}
        <div className="qd-carte" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 12 }}>
          <Tabs items={[{ id: "infos", label: "Infos de l'annonce" }, { id: "format", label: "Ce format" }, { id: "fichiers", label: "Fichiers" }]} value={panneau} onChange={v => setPanneau(v as typeof panneau)} />
          {panneau === "infos" ? infos : panneau === "format" ? ceFormat : fichiers}
        </div>
      </div>
    </div>
  )
}

