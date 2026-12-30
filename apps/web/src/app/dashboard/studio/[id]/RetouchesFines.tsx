"use client"

// Retouches fines d'une annonce du Studio : déplacer, agrandir, masquer,
// aligner ou recadrer un élément, sur un format. Sorti d'EditeurStudio.tsx
// (cliquet de taille des fichiers) ; l'état reste chez l'éditeur.

import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { useToast } from "@/components/Toast"
import { FORMATS, type Element, type FormatId, type Retouche, type Retouches } from "@/lib/studio/scene"
import { appliquerAussiA, idsDesElements } from "@/lib/studio/modeles"
import type { Modele } from "@/lib/studio/gabarit"
import { Coche } from "@/components/ui/Coche"

const MUTED = "var(--muted)"
const PAS = 0.01

export function RetouchesFines({ format, ouvert, onOuvert, elements, selection, onSelection, retouches, retoucheCourante, retoucher, modele, onRetouches }: {
  format: FormatId; ouvert: boolean; onOuvert: (v: boolean) => void
  elements: Element[]; selection: string | null; onSelection: (id: string | null) => void
  retouches: Retouches; retoucheCourante: Retouche; retoucher: (r: Partial<Retouche> | null) => void
  modele: Modele; onRetouches: (r: Retouches) => void
}) {
  const toast = useToast()
  // Cahier du 11 déc. (§2) : l'élément choisi d'abord ; la liste complète (une
  // dizaine de boutons) s'ouvre à la demande. L'aperçu se touche toujours.
  const [liste, setListe] = useState(false)
  const choisi = elements.find(e => e.id === selection)
  const etiquette = (e: Element) => `${e.libelle}${retouches[format]?.[e.id]?.masque ? " (masqué)" : ""}`
  const fleche = (label: string, r: Partial<Retouche>) => <Button size="sm" variant="secondary" disabled={!selection} onClick={() => retoucher(r)} aria-label={label}>{label}</Button>
  return (
      // v850 : même rangée que « Style » et « Plus de réglages » (titre à gauche, bouton à droite), plus un <summary> à part
      <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
          <h3 id="mp-retouches" style={{ margin: 0, fontSize: 14 }}>Déplacer et redimensionner <span style={{ fontWeight: 400, color: MUTED }}>· {FORMATS[format].libelle}</span></h3>
          <Button size="sm" variant="secondary" data-retouches-fines aria-expanded={ouvert} aria-controls="mp-retouches-corps" onClick={() => onOuvert(!ouvert)}>{ouvert ? "Replier" : "Ouvrir"}</Button>
        </div>
        {!ouvert && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Ou touchez directement un élément dans l&apos;aperçu.</p>}
      <div id="mp-retouches-corps" hidden={!ouvert} role="region" aria-labelledby="mp-element" style={{ display: ouvert ? "flex" : "none", flexDirection: "column", gap: 10 }}>
        <p id="mp-element" style={{ margin: 0, fontSize: 13, color: MUTED }}>Touchez un élément dans l&apos;aperçu, puis glissez-le ; tirez son point doré pour l&apos;agrandir. Sur la photo : glissez pour recadrer, écartez deux doigts pour zoomer. Ces retouches valent pour ce format seulement.</p>
        {choisi && !liste ? (
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ fontSize: 14 }}>Élément : <strong>{etiquette(choisi)}</strong></span>
            <Button size="sm" variant="ghost" onClick={() => setListe(true)}>Choisir un élément</Button>
          </div>
        ) : (
          <div role="group" aria-label="Élément à retoucher" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {elements.map(e => (
              <Button key={e.id} size="sm" variant={selection === e.id ? "secondary" : "ghost"} onClick={() => { onSelection(e.id); setListe(false) }} aria-pressed={selection === e.id}>
                {selection === e.id && <Coche />}{etiquette(e)}
              </Button>
            ))}
          </div>
        )}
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
              if (!autre || !modele.formats.includes(autre) || !retouches[format]?.[selection]) return null
              const suivant = appliquerAussiA(retouches, format, autre, selection, idsDesElements(modele, autre))
              if (!suivant) return null
              return <div><Button size="sm" variant="ghost" onClick={() => { onRetouches(suivant); toast.success(autre === "post" ? "Appliqué aussi au post" : "Appliqué aussi à la story") }}>{autre === "post" ? "Appliquer aussi au post" : "Appliquer aussi à la story"}</Button></div>
            })()}
            {elements.find(x => x.id === selection)?.genre === "photo" && (() => {
              const c = retoucheCourante.cadrage ?? { x: 0.5, y: 0.5 }
              const zoom = c.zoom ?? 1
              const cadrer = (dx: number, dy: number, dz = 0) => retoucher({ cadrage: { x: Math.min(1, Math.max(0, c.x + dx)), y: Math.min(1, Math.max(0, c.y + dy)), zoom: Math.round(Math.min(3, Math.max(1, zoom + dz)) * 100) / 100 } })
              return (
                <div role="group" aria-label="Cadrage de la photo" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", gap: 8 }}>
                  <Button size="sm" variant="secondary" onClick={() => cadrer(0, -0.1)}>Voir plus haut</Button>
                  <Button size="sm" variant="secondary" onClick={() => cadrer(0, 0.1)}>Voir plus bas</Button>
                  <Button size="sm" variant="secondary" onClick={() => cadrer(-0.1, 0)}>Voir à gauche</Button>
                  <Button size="sm" variant="secondary" onClick={() => cadrer(0.1, 0)}>Voir à droite</Button>
                  <Button size="sm" variant="secondary" disabled={zoom >= 3} onClick={() => cadrer(0, 0, 0.25)}>Zoomer</Button>
                  <Button size="sm" variant="secondary" disabled={zoom <= 1} onClick={() => cadrer(0, 0, -0.25)}>Dézoomer</Button>
                </div>
              )
            })()}
            <div role="group" aria-label="Alignement" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(["left", "center", "right"] as const).map(a => (
                <Button key={a} size="sm" variant={(retoucheCourante.align ?? "") === a ? "secondary" : "ghost"} aria-pressed={(retoucheCourante.align ?? "") === a} onClick={() => retoucher({ align: a })}>{(retoucheCourante.align ?? "") === a && <Coche />}{a === "left" ? "À gauche" : a === "center" ? "Centré" : "À droite"}</Button>
              ))}
            </div>
          </>
        )}
      </div>
      </div>
  )
}
