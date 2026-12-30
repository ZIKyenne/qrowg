"use client"

// La photo d'une annonce du Studio : aucune, l'une des photos publiées de la
// page, ou une photo importée du téléphone (v521) — jamais sans l'attestation
// de droits du gérant, pour CE média.
// Sorti d'EditeurStudio.tsx (cliquet de taille des fichiers).

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/Button"
import Vignette from "@/components/Vignette"
import { ATTESTATION_PHOTO } from "@/lib/studio/projets"
import type { PageVue } from "./EditeurStudio"
import type { PlaceDePhoto } from "@/lib/studio/banque/composition"
import { IMPORT_REEL, type EtapeDImport, type ImportDePhoto } from "./importerPhoto"
import { attente } from "@/lib/reponseAttendue"
import { Coche } from "@/components/ui/Coche"

const PLACES: Record<PlaceDePhoto, string> = { haut: "En bandeau", medaillon: "En médaillon", bord: "En tête, bord à bord", plein: "En fond" }
const EFFETS = [["couleur", "En couleurs"], ["nb", "Noir et blanc"], ["teinte", "Aux couleurs du style"]] as const

const MUTED = "var(--muted)"

export function ChoixDeLaPhoto({ page, faits, fige, enCours, proposee, onProposee, choisir, places, placeDuStyle, effetDuStyle, importDePhoto = IMPORT_REEL }: {
  /** L'import depuis le téléphone ; un double au banc d'essai. */
  importDePhoto?: ImportDePhoto
  /** Les places que le style accepte, celle qu'il prend seul, et son rendu. */
  places: readonly PlaceDePhoto[]; placeDuStyle: PlaceDePhoto | null; effetDuStyle: "nb" | "teinte" | null
  page: PageVue | null; faits: Record<string, string>; fige: boolean; enCours: boolean
  proposee: string | null; onProposee: (src: string | null) => void
  choisir: (c: { photo?: string; attestation?: boolean; photoPlace?: string; photoEffet?: string }) => void
}) {
  const fichier = useRef<HTMLInputElement>(null)
  const [importees, setImportees] = useState<string[]>([])
  const [envoi, setEnvoi] = useState(false)
  /** G7 : l'étape en cours, dite à l'écran ; et de quoi annuler. */
  const [etape, setEtape] = useState<EtapeDImport | null>(null)
  const arret = useRef<AbortController | null>(null)
  const [refus, setRefus] = useState<string | null>(null)
  const [retrait, setRetrait] = useState(false)
  async function retirer(url: string) {
    if (!importDePhoto.retirer || retrait) return
    setRetrait(true); setRefus(null)
    const r = await importDePhoto.retirer(url).catch(() => null)
    setRetrait(false)
    if (!r || !r.ok) { setRefus(r ? r.phrase : "Le retrait a échoué. Réessayez."); return }
    setImportees(d => d.filter(s => s !== url))
    onProposee(null)
  }
  useEffect(() => {
    const a = attente()
    importDePhoto.precedentes().then(a.siEncoreLa((l: string[]) => setImportees(d => [...new Set([...d, ...l])])), () => {})
    return a.abandonner
  }, [importDePhoto])
  const dePage = page?.photos ?? []
  // La photo en place, si elle ne vient ni de la page ni de la liste : une importée d'un autre membre, ou plus ancienne.
  const autres = [...new Set([...(faits.photo && !dePage.includes(faits.photo) ? [faits.photo] : []), ...importees])].filter(s => !dePage.includes(s))
  const vignettes = [...dePage.map((src, i) => ({ src, nom: `Photo ${i + 1} de votre page` })), ...autres.map((src, i) => ({ src, nom: `Photo importée ${i + 1}` }))]
  async function importer(f: File | undefined) {
    if (!f || envoi) return
    setEnvoi(true); setRefus(null); setEtape("preparation")
    const c = new AbortController()
    arret.current = c
    const r = await importDePhoto.importer(f, { etape: e => { if (!c.signal.aborted) setEtape(e) }, signal: c.signal }).catch(() => null)
    // Annulé : un autre import a pu commencer depuis — la fin de celui-ci ne touche plus à l'écran.
    if (arret.current !== c) return
    arret.current = null
    setEnvoi(false); setEtape(null)
    if (r && !r.ok && r.annule) return
    if (!r || !r.ok) { setRefus(r ? r.phrase : "L'envoi n'a pas abouti. Réessayez."); return }
    setImportees(d => [r.url, ...d.filter(s => s !== r.url)])
    onProposee(r.url)
  }
  return (
    <div role="region" aria-labelledby="mp-photo" style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
      <h3 id="mp-photo" style={{ margin: 0, fontSize: 14 }}>Photo</h3>
      <div role="group" aria-label="Photo" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {vignettes.length > 0 && <Button size="sm" variant={!faits.photo ? "primary" : "ghost"} aria-pressed={!faits.photo} disabled={fige} onClick={() => choisir({ photo: "" })}>Sans photo</Button>}
            {vignettes.map(({ src, nom }) => (
              <button key={src} type="button" aria-label={nom} aria-pressed={faits.photo === src} disabled={fige || enCours} aria-expanded={proposee === src} onClick={() => faits.photo === src ? undefined : faits.photo_droits === src ? choisir({ photo: src }) : onProposee(src)}
                style={{ width: 56, height: 56, padding: 0, borderRadius: 8, overflow: "hidden", cursor: "pointer", border: faits.photo === src ? "2px solid color-mix(in srgb, var(--ink) 45%, transparent)" : "1px solid var(--line)", background: "none" }}>
                <Vignette src={src} alt="" style={{ width: 56, height: 56, objectFit: "cover" }} />
              </button>
            ))}
            <Button size="sm" variant="secondary" loading={envoi} disabled={fige || enCours} onClick={() => fichier.current?.click()}>Importer une photo</Button>
            <input ref={fichier} type="file" accept="image/*" hidden aria-label="Importer une photo depuis cet appareil" onChange={ev => { const f = ev.target.files?.[0]; ev.target.value = ""; importer(f) }} />
      </div>
      {etape && (
        <p role="status" data-etape-import={etape} style={{ margin: 0, fontSize: 13, color: MUTED, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {etape === "preparation" ? "Préparation de la photo…" : "Envoi de la photo…"}
          <Button size="sm" variant="ghost" onClick={() => { arret.current?.abort(); arret.current = null; setEtape(null); setEnvoi(false) }}>Annuler</Button>
        </p>
      )}
      {refus && <p role="alert" style={{ margin: 0, fontSize: 13, color: "var(--danger, #c0392b)" }}>{refus}</p>}
      {!faits.photo && !proposee && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>{dePage.length ? "Une photo de votre page, ou une des vôtres (téléphone ou ordinateur)." : "Une photo à vous, depuis votre téléphone ou votre ordinateur. Sans photo, l'annonce garde une mise en page complète." /* v849 : « téléphone » s'affichait sur ordinateur */}</p>}
      {faits.photo && !proposee && (() => {
        const place = (places as readonly string[]).includes(faits.photo_place) ? faits.photo_place : placeDuStyle
        const effet = faits.photo_effet === "couleur" || faits.photo_effet === "nb" || faits.photo_effet === "teinte" ? faits.photo_effet : effetDuStyle ?? "couleur"
        return (
          <>
            {places.length > 1 && (
              <div role="group" aria-label="Place de la photo" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: 13, color: MUTED, width: "100%" }}>Sa place</span>
                {places.map(pl => (
                  <Button key={pl} size="sm" variant={place === pl ? "secondary" : "ghost"} aria-pressed={place === pl} disabled={fige || enCours} onClick={() => choisir({ photoPlace: pl })}>{place === pl && <Coche />}{PLACES[pl]}</Button>
                ))}
              </div>
            )}
            <div role="group" aria-label="Rendu de la photo" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 13, color: MUTED, width: "100%" }}>Son rendu</span>
              {EFFETS.map(([id, nom]) => (
                <Button key={id} size="sm" variant={effet === id ? "secondary" : "ghost"} aria-pressed={effet === id} disabled={fige || enCours} onClick={() => choisir({ photoEffet: id })}>{effet === id && <Coche />}{nom}</Button>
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
            {/* v615 : refuser la photo proposée ne retire plus celle qui est en place. */}
            <Button size="sm" variant="ghost" onClick={() => onProposee(null)}>{faits.photo ? "Garder la photo actuelle" : "Utiliser sans photo"}</Button>
            {/* G7 : une photo importée par soi peut quitter la liste (le serveur vérifie qu'aucune annonce ne la porte). */}
            {importDePhoto.retirer && importees.includes(proposee) && <Button size="sm" variant="ghost" data-retirer-photo loading={retrait} onClick={() => retirer(proposee)}>Retirer de mes photos</Button>}
          </div>
        </div>
      )}
    </div>
  )
}
