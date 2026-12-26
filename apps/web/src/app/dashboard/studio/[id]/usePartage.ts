"use client"
// usePartage.ts — partager le fichier d'une annonce depuis l'éditeur du Studio : la feuille de partage du téléphone
// (Instagram, WhatsApp…), les fichiers pris d'avance pour l'iPhone, et le rappel dans l'agenda. Sorti
// d'EditeurStudio.tsx (plafond de 800 lignes, v868) sans rien changer au comportement.

import { useEffect, useRef, useState } from "react"
import { FORMATS, type FormatId } from "@/lib/studio/scene"
import { jourEcrit } from "@/lib/studio/modeles"
import { motsDuPartage, nomDuFormat } from "@/lib/studio/parcours"
import { attente } from "@/lib/reponseAttendue"
import { rappelIcs } from "@/lib/studio/agenda"
import { bordsCaches } from "@/lib/studio/defilement"

type Toast = { success: (m: string) => void; error: (m: string) => void }
type ExportPartage = { format: string; version: number; statut: string; ecran?: number | null }

export function usePartage({ projetId, version, format, actif, exports, texteLegende, titre, depuis, setEnCours, recuperer, toast }: {
  projetId: string; version: number; format: FormatId; actif: boolean; exports: ExportPartage[]; texteLegende: string; titre: string; depuis: string
  setEnCours: (v: string | null) => void; recuperer: (f: FormatId, n: number) => void; toast: Toast
}) {
  // Partage direct du fichier (feuille de partage du téléphone → Instagram, WhatsApp…).
  const [partageable, setPartageable] = useState(false)
  useEffect(() => {
    try { setPartageable(typeof navigator !== "undefined" && !!navigator.canShare && navigator.canShare({ files: [new File([""], "t.png", { type: "image/png" })] })) } catch { setPartageable(false) }
  }, [])
  // P1.2 : partage impossible sur cet appareil → on dit quoi faire, sous le fichier concerné.
  const [repliPartage, setRepliPartage] = useState<string | null>(null)
  // Feuille de partage du téléphone, fichier joint ; la légende part dans le presse-papiers
  // (Instagram n'accepte pas de texte avec une image partagée).
  const fichierDe = (f: FormatId, b: Blob) => {
    const ext = FORMATS[f].sortie === "pdf" ? "pdf" : "png"
    return new File([b], `${nomDuFormat(f).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${ext}`, { type: b.type || (ext === "pdf" ? "application/pdf" : "image/png") })
  }
  // D4 : les fichiers prêts du format affiché, pris d'avance (sans être comptés) quand on peut partager. Sur iPhone,
  // la feuille de partage n'accepte que l'autorisation d'un toucher RÉCENT : télécharger d'abord la faisait expirer.
  const prepartage = useRef(new Map<string, File>())
  const cleDuPartage = (f: FormatId, n: number) => `${f}-${n}-${version}`
  const ecransPrets = exports.filter(x => x.format === format && x.version === version && x.statut === "pret").map(x => x.ecran ?? 1).join(",")
  useEffect(() => {
    if (!partageable || !actif || !ecransPrets) return
    const a = attente()
    for (const n of ecransPrets.split(",").map(Number)) {
      const cle = cleDuPartage(format, n)
      if (prepartage.current.has(cle)) continue
      fetch(`/api/studio/fichier?projet=${projetId}&format=${format}&version=${version}&ecran=${n}&precharge=1`)
        .then(r => (r.ok ? r.blob() : null)).then(a.siEncoreLa((b: Blob | null) => { if (b) prepartage.current.set(cle, fichierDe(format, b)) })).catch(() => {})
    }
    return a.abandonner
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partageable, actif, format, ecransPrets, version])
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
        fetch(`/api/studio/fichier?projet=${projetId}&format=${f}&version=${version}&ecran=${n}&via=partage&noter=1${depuis}`).catch(() => {})
      } else {
        const r = await fetch(`/api/studio/fichier?projet=${projetId}&format=${f}&version=${version}&ecran=${n}&via=partage${depuis}`)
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
    const ics = rappelIcs({ uid: `${projetId}-${quoi}-${jour}`, titre, jour, annonce: quoi === "annonce", lien: `${location.origin}/dashboard/studio/${projetId}?ouvrir=${encodeURIComponent(quoi === "annonce" ? "format:story" : "format:rappel")}`, maintenant: new Date() })
    if (!ics) { toast.error("Date illisible : corrigez-la dans l'onglet Texte."); return }
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }))
    const a = document.createElement("a")
    a.href = url; a.download = `${quoi}-${jour}.ics`
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success(quoi === "annonce" ? `Ouvrez le fichier : l'agenda vous préviendra le ${jourEcrit(jour)} à 11 h` : "Ouvrez le fichier : l'agenda vous préviendra le jour J à 11 h")
  }
  return { partageable, repliPartage, partager, rappelerDansLAgenda }
}

/** D5 : le format choisi est ramené en vue, et le bord de la rangée qui cache encore des formats s'estompe. */
export function useBordsDeLaRangee(format: string, nombre: number) {
  const rangeeDesFormats = useRef<HTMLDivElement>(null)
  const [bords, setBords] = useState({ gauche: false, droite: false })
  const mesurerLesBords = () => { const r = rangeeDesFormats.current; if (r) setBords(b => { const n = bordsCaches(r.scrollLeft, r.clientWidth, r.scrollWidth); return n.gauche === b.gauche && n.droite === b.droite ? b : n }) }
  useEffect(() => {
    rangeeDesFormats.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView?.({ block: "nearest", inline: "nearest" })
    mesurerLesBords()
    window.addEventListener("resize", mesurerLesBords)
    return () => window.removeEventListener("resize", mesurerLesBords)
  }, [format, nombre]) // eslint-disable-line react-hooks/exhaustive-deps
  return { rangeeDesFormats, bords, mesurerLesBords }
}
