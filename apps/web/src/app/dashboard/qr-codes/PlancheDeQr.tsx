"use client"

// PlancheDeQr — plusieurs QR d'un coup, sur une planche à massicoter.
//
// ── Pourquoi ce fichier revient ───────────────────────────────────────────
//
// Un restaurant qui veut un QR par table en veut vingt, pas un. L'ancien Studio
// savait le faire (`BatchQrModal`, 175 lignes) ; v276 l'a supprimé avec le reste
// de l'ancien Studio, et le Studio compact ne l'a jamais repris. Les trois
// moteurs, eux, sont restés — purs, testés, verts, et appelés par personne :
//
//     batchQr.ts           la liste collée → des lignes {valeur, étiquette}
//     impositionLayout.ts  la grille : combien par page, et où exactement
//     printSupports.ts     les formats de planche (A4, A3, US Letter)
//
// C'est le même oubli que `/api/qr-stats` (v423) : un moteur testé prouve qu'il
// fonctionne, jamais qu'il tourne. Le relevé du 1er décembre en a trouvé six de
// cette sorte dans le Studio ; celui-ci est le plus utile au commerçant, et
// revient le premier.
//
// ── Ce qui revient, et ce qui ne revient pas ──────────────────────────────
//
// L'ancien écran offrait aussi un ZIP de fichiers séparés (un PNG par table).
// Il s'appuyait sur `jszip`, qui n'est plus une dépendance du projet. La planche
// répond mieux au besoin de toute façon — on imprime UNE feuille et on découpe —
// et elle ne demande que `jspdf`, déjà là. Le ZIP reviendra s'il est demandé.

import { useMemo, useState } from "react"
import { Modal } from "@/components/ui/Modal"
import { propsAnnonce } from "@/lib/annonceAuLecteur"
import { Printer } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { parseBatchInput, batchFilenames } from "./batchQr"
import { impositionLayout } from "./impositionLayout"
import { supportById, pageMmOf } from "./printSupports"
import { blobToDataUrl, downloadBlob } from "./qrRender"
import { fabriquerLaPlanche, fabriquerLeLot, nomDeLaPlanche, nomDuLot, phraseDeLaPlanche, phraseDuLot } from "./fabriqueDeLaPlanche"
import type { Verrou } from "./droitsDuStudio"

/** Les planches proposées, prises au catalogue des supports imprimables. */
export const PLANCHES = ["a4", "a3", "us_letter"] as const
/** Côté d'un QR sur la planche, en millimètres. */
export const TAILLES_MM = [30, 40, 50] as const
/** Marge de la page et gouttière entre deux QR (mm) — de quoi passer le massicot. */
const MARGE_MM = 10
const GOUTTIERE_MM = 5
/**
 * La taille d'un QR livré en fichier : 1024 px, de quoi tenir une affiche. Ce
 * n'est pas la planche, où la taille se déduit des millimètres imprimés — ici
 * c'est l'imprimeur qui décide de la taille finale.
 */
const pxPourFichier = 1024

type Props = {
  open: boolean
  onClose: () => void
  /** Génère le QR d'une valeur, dans le style courant, à cette taille et dans ce format. */
  genererQr: (valeur: string, taillePx: number, ext: "png" | "svg") => Promise<Blob | null>
  /** `null` quand la formule ouvre la fonction ; sinon la formule qui l'ouvre. */
  verrou: Verrou | null
  surVerrou: (v: Verrou) => void
  max?: number
}

const MUTED = "var(--muted)"
const LINE = "rgba(255,255,255,0.12)"

/**
 * L'entrée, posée dans la fenêtre « Télécharger votre QR » : c'est là que le
 * commerçant va chercher un fichier. La barre du Studio, elle, reste à trois
 * gestes — le Studio compact existe pour montrer moins.
 */
export function BoutonPlanche({ verrou, onOuvrir }: { verrou: Verrou | null; onOuvrir: () => void }) {
  return (
    <button type="button" data-planche="" onClick={onOuvrir}
      style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", minHeight: 44, marginTop: 10, padding: "10px 13px", borderRadius: 12, background: "rgba(255,255,255,0.035)", border: `1px solid ${LINE}`, color: "var(--ink)", cursor: "pointer", textAlign: "left" }}>
      <Printer size={16} color={MUTED} />
      <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700 }}>Plusieurs QR d&apos;un coup</span>
        <span style={{ fontSize: 11.5, color: MUTED }}>Une feuille à imprimer et à découper</span>
      </span>
      {verrou && <span style={{ marginLeft: "auto", fontSize: 11.5, fontWeight: 700, color: "var(--accent)", whiteSpace: "nowrap" }}>Dès {verrou.nomDuPlan}</span>}
    </button>
  )
}

export default function PlancheDeQr({ open, onClose, genererQr, verrou, surVerrou, max = 500 }: Props) {
  const [texte, setTexte] = useState("")
  const [sortie, setSortie] = useState<"planche" | "fichiers">("planche")
  const [ext, setExt] = useState<"png" | "svg">("png")
  const [tailleMm, setTailleMm] = useState<number>(40)
  const [plancheId, setPlancheId] = useState<string>("a4")
  const [traitsDeCoupe, setTraitsDeCoupe] = useState(true)
  const [occupe, setOccupe] = useState(false)
  const [fait, setFait] = useState(0)
  const [refus, setRefus] = useState("")

  const lu = useMemo(() => parseBatchInput(texte, max), [texte, max])
  const combien = lu.rows.length
  const planche = supportById(plancheId) ?? supportById("a4")!
  const pageMm = pageMmOf(planche)
  const grille = useMemo(
    () => impositionLayout({ count: combien || 1, pageW: pageMm.w, pageH: pageMm.h, cell: tailleMm, margin: MARGE_MM, gutter: GOUTTIERE_MM }),
    [combien, tailleMm, pageMm.w, pageMm.h],
  )

  if (!open) return null

  const bouton = (actif: boolean) => ({
    flex: 1, minHeight: 44, padding: "0 10px", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 700,
    // Choix neutre (v1287) : l'or reste aux actions principales.
    border: `1px solid ${actif ? "color-mix(in srgb, var(--ink) 55%, transparent)" : LINE}`,
    background: actif ? "var(--surface-2)" : "transparent",
    color: actif ? "var(--ink)" : "var(--muted)",
  })

  /** La planche composée : un PDF à imprimer et à massicoter. */
  async function fabriquerUnePlanche() {
    const { jsPDF } = await import("jspdf")
    const pdf = new jsPDF({ unit: "mm", orientation: pageMm.w > pageMm.h ? "l" : "p", format: [pageMm.w, pageMm.h] })
    let n = 0
    const r = await fabriquerLaPlanche(
      pdf,
      { lignes: lu.rows, pageMm, tailleMm, traitsDeCoupe, margeMm: MARGE_MM, gouttiereMm: GOUTTIERE_MM },
      async (valeur, px) => {
        const blob = await genererQr(valeur, px, "png")
        setFait(++n)
        return blob ? await blobToDataUrl(blob) : null
      },
    )
    if (!r.ok) return r.refus
    downloadBlob(pdf.output("blob"), nomDeLaPlanche(plancheId, combien))
    return null
  }

  /** Les fichiers séparés : ce qu'un imprimeur demande, un QR par fichier. */
  async function fabriquerDesFichiers() {
    const JSZip = (await import("jszip")).default
    const zip = new JSZip()
    let n = 0
    const r = await fabriquerLeLot(
      zip,
      lu.rows,
      batchFilenames(lu.rows, ext),
      async valeur => {
        // Un SVG n'a pas de résolution : sa taille n'est qu'une boîte de départ.
        const blob = await genererQr(valeur, pxPourFichier, ext)
        setFait(++n)
        return blob
      },
    )
    if (!r.ok) return r.refus
    downloadBlob(await zip.generateAsync({ type: "blob" }), nomDuLot(combien))
    return null
  }

  async function generer() {
    if (verrou) { surVerrou(verrou); return }
    if (combien === 0 || occupe) return
    setOccupe(true); setFait(0); setRefus("")
    try {
      const refusDit = sortie === "planche" ? await fabriquerUnePlanche() : await fabriquerDesFichiers()
      if (refusDit) { setRefus(refusDit); return }
      onClose()
    } catch {
      setRefus(sortie === "planche"
        ? "La planche n'a pas pu être fabriquée. Réessayez dans un instant."
        : "L'archive n'a pas pu être fabriquée. Réessayez dans un instant.")
    } finally { setOccupe(false) }
  }

  return (
    <Modal open={open} onClose={occupe ? () => {} : onClose} title="Plusieurs QR d'un coup" maxWidth={520}
      footer={<>
        <Button variant="ghost" onClick={onClose} disabled={occupe}>Annuler</Button>
        <Button variant="primary" onClick={generer} loading={occupe} disabled={combien === 0}>
          {occupe
            ? `Dessin ${fait}/${combien}…`
            : sortie === "planche" ? `Télécharger la feuille (${combien})` : `Télécharger les fichiers (${combien})`}
        </Button>
      </>}>
      <p style={{ margin: "0 0 10px", lineHeight: 1.6, fontSize: 13.5 }}>
        Une adresse par ligne. Après une virgule, le nom de la table ou du support :{" "}
        <code style={{ color: "var(--ink)" }}>https://…, Table 1</code>. Chaque QR reprend
        le <strong>style de celui que vous venez de régler</strong>.
      </p>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
        <label className="cible-doigt" style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44, padding: "0 12px", borderRadius: 10, border: `1px solid ${LINE}`, background: "rgba(255,255,255,0.04)", color: "var(--ink)", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
          Importer un fichier (.csv)
          <input type="file" accept=".csv,.txt,text/csv,text/plain" style={{ display: "none" }}
            onChange={async e => { const f = e.target.files?.[0]; if (f) { try { setTexte(await f.text()) } catch {} } e.target.value = "" }} />
        </label>
        <span style={{ color: MUTED, fontSize: 11 }}>ou collez votre liste ci-dessous</span>
      </div>

      <textarea
        value={texte}
        onChange={e => setTexte(e.target.value)}
        aria-label="La liste des adresses, une par ligne"
        placeholder={"https://exemple.com/t1, Table 1\nhttps://exemple.com/t2, Table 2\nhttps://exemple.com/t3, Table 3"}
        rows={7}
        className="ui-textarea qz-liste"
      />

      {/* Deux sorties, deux besoins : imprimer soi-même, ou confier à un imprimeur. */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
        <span style={{ color: MUTED, fontSize: 12.5, minWidth: 58 }}>Sortie</span>
        <button type="button" aria-pressed={sortie === "planche"} onClick={() => setSortie("planche")} style={bouton(sortie === "planche")}>Une feuille à découper</button>
        <button type="button" aria-pressed={sortie === "fichiers"} onClick={() => setSortie("fichiers")} style={bouton(sortie === "fichiers")}>Des fichiers (ZIP)</button>
      </div>

      {sortie === "planche" ? (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
            <span style={{ color: MUTED, fontSize: 12.5, minWidth: 58 }}>Feuille</span>
            {PLANCHES.map(id => (
              <button key={id} type="button" aria-pressed={plancheId === id} onClick={() => setPlancheId(id)} style={bouton(plancheId === id)}>
                {supportById(id)?.label ?? id}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
            <span style={{ color: MUTED, fontSize: 12.5, minWidth: 58 }}>Taille</span>
            {TAILLES_MM.map(s => (
              <button key={s} type="button" aria-pressed={tailleMm === s} onClick={() => setTailleMm(s)} style={bouton(tailleMm === s)}>{s} mm</button>
            ))}
          </div>

          <label className="cible-doigt" style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, minHeight: 44, cursor: "pointer", color: "var(--ink)", fontSize: 13 }}>
            <input type="checkbox" checked={traitsDeCoupe} onChange={e => setTraitsDeCoupe(e.target.checked)} style={{ accentColor: "var(--accent)", width: 18, height: 18, flexShrink: 0 }} />
            Traits de coupe autour de chaque QR
          </label>
        </>
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
          <span style={{ color: MUTED, fontSize: 12.5, minWidth: 58 }}>Format</span>
          <button type="button" aria-pressed={ext === "png"} onClick={() => setExt("png")} style={bouton(ext === "png")}>PNG</button>
          <button type="button" aria-pressed={ext === "svg"} onClick={() => setExt("svg")} style={bouton(ext === "svg")}>SVG (vectoriel)</button>
        </div>
      )}

      <p style={{ color: MUTED, fontSize: 12, margin: "10px 0 0", lineHeight: 1.5 }}>
        {sortie === "planche"
          ? phraseDeLaPlanche(combien, grille.perPage, grille.pages, planche.label)
          : phraseDuLot(combien, ext)}
        {lu.truncated && ` Limité à ${max} : le reste de la liste est ignoré.`}
        {verrou && ` ${verrou.phrase}`}
      </p>

      {refus && (
        <p {...propsAnnonce("erreur")} style={{ color: "var(--danger)", fontSize: 12.5, margin: "8px 0 0", lineHeight: 1.5 }}>{refus}</p>
      )}
    </Modal>
  )
}
