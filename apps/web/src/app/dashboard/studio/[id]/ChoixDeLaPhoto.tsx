"use client"

// La photo d'une création du Studio : aucune, ou l'une des photos publiées de
// la page — jamais sans l'attestation de droits du gérant, pour CE média.
// Sorti d'EditeurStudio.tsx (cliquet de taille des fichiers).

import { Button } from "@/components/ui/Button"
import Vignette from "@/components/Vignette"
import { ATTESTATION_PHOTO } from "@/lib/studio/projets"
import type { PageVue } from "./EditeurStudio"
import type { PlaceDePhoto } from "@/lib/studio/banque/composition"

const PLACES: Record<PlaceDePhoto, string> = { haut: "En bandeau", medaillon: "En médaillon", bord: "En tête, bord à bord", plein: "En fond" }
const EFFETS = [["couleur", "En couleurs"], ["nb", "Noir et blanc"], ["teinte", "Teinte du style"]] as const

const MUTED = "var(--muted)"

export function ChoixDeLaPhoto({ page, faits, fige, enCours, proposee, onProposee, choisir, places, placeDuStyle, effetDuStyle }: {
  /** Les places que le style accepte (vide : un modèle classique, à place fixe), celle qu'il prend seul, et son rendu. */
  places: readonly PlaceDePhoto[]; placeDuStyle: PlaceDePhoto | null; effetDuStyle: "nb" | "teinte" | null
  page: PageVue | null; faits: Record<string, string>; fige: boolean; enCours: boolean
  proposee: string | null; onProposee: (src: string | null) => void
  choisir: (c: { photo?: string; attestation?: boolean; photoPlace?: string; photoEffet?: string }) => void
}) {
  return (
    <div role="region" aria-labelledby="mp-photo" style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
      <h3 id="mp-photo" style={{ margin: 0, fontSize: 14 }}>Photo</h3>
      {!page ? <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Cette création n&apos;est rattachée à aucune page : les photos viennent de votre page publiée.</p>
        : page.photos.length ? (
          <div role="radiogroup" aria-label="Photo" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button size="sm" variant={!faits.photo ? "primary" : "ghost"} aria-pressed={!faits.photo} disabled={fige} onClick={() => choisir({ photo: "" })}>Sans photo</Button>
            {page.photos.map((src, i) => (
              <button key={src} type="button" aria-label={`Photo ${i + 1} de votre page`} aria-pressed={faits.photo === src} disabled={fige || enCours} aria-expanded={proposee === src} onClick={() => faits.photo === src ? undefined : faits.photo_droits === src ? choisir({ photo: src }) : onProposee(src)}
                style={{ width: 56, height: 56, padding: 0, borderRadius: 8, overflow: "hidden", cursor: "pointer", border: faits.photo === src ? "2px solid var(--gold, #C9A84C)" : "1px solid var(--line)", background: "none" }}>
                <Vignette src={src} alt="" style={{ width: 56, height: 56, objectFit: "cover" }} />
              </button>
            ))}
          </div>
        ) : <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Aucune photo publiée sur votre page. Sans photo, l&apos;annonce garde une mise en page complète.</p>}
      {faits.photo && !proposee && (() => {
        const place = (places as readonly string[]).includes(faits.photo_place) ? faits.photo_place : placeDuStyle
        const effet = faits.photo_effet === "couleur" || faits.photo_effet === "nb" || faits.photo_effet === "teinte" ? faits.photo_effet : effetDuStyle ?? "couleur"
        return (
          <>
            {places.length > 1 && (
              <div role="group" aria-label="Place de la photo" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: 13, color: MUTED, width: "100%" }}>Sa place</span>
                {places.map(pl => (
                  <Button key={pl} size="sm" variant={place === pl ? "secondary" : "ghost"} aria-pressed={place === pl} disabled={fige || enCours} onClick={() => choisir({ photoPlace: pl })}>{place === pl ? "✓ " : ""}{PLACES[pl]}</Button>
                ))}
              </div>
            )}
            <div role="group" aria-label="Rendu de la photo" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 13, color: MUTED, width: "100%" }}>Son rendu</span>
              {EFFETS.map(([id, nom]) => (
                <Button key={id} size="sm" variant={effet === id ? "secondary" : "ghost"} aria-pressed={effet === id} disabled={fige || enCours} onClick={() => choisir({ photoEffet: id })}>{effet === id ? "✓ " : ""}{nom}</Button>
              ))}
            </div>
            <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Pour recadrer ou zoomer : « Retouches », puis touchez la photo.</p>
          </>
        )
      })()}
      {proposee && (
        <div role="group" aria-label="Droits sur la photo" className="qd-carte" style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8, fontSize: 13 }}>
          <p style={{ margin: 0 }}>{ATTESTATION_PHOTO}</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button size="sm" loading={enCours} onClick={() => choisir({ photo: proposee, attestation: true })}>J&apos;ai les droits</Button>
            <Button size="sm" variant="ghost" onClick={() => { onProposee(null); if (faits.photo) choisir({ photo: "" }) }}>Utiliser sans photo</Button>
          </div>
        </div>
      )}
    </div>
  )
}
