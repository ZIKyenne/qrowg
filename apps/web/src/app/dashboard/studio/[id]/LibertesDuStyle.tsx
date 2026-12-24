"use client"

// Les libertés de base (v526), dans l'onglet « Style » : la police du titre
// parmi celles du style, et une couleur d'accent. Ce sont des faits de la
// création comme un texte : l'aperçu suit tout de suite, l'éditeur enregistre
// seul, « Annuler » y revient. Les règles sont dans lib/studio/libertes
// (le texte libre, lui, est un champ de l'onglet « Texte »).
// Le nom sur le visuel (revue du 24 déc.) : l'enseigne et le compte Instagram ne
// s'écrivent sur l'image que si le gérant le choisit ici (fait `signer`).

import { useState } from "react"
import type { Modele } from "@/lib/studio/gabarit"
import type { Identite } from "@/lib/studio/identite"
import { couleursSures } from "@/lib/studio/scene"
import { jeuDeLaPage } from "@/lib/studio/typo"
import { accentPossible, couleurPropre, nuancesProposees, policesDuTitre } from "@/lib/studio/libertes"
import { nomsDesPastilles } from "@/lib/studio/nomDeCouleur"
import { POLICES_APERCU } from "../polices"
import { arretDuChoix, auClavierDuChoix } from "@/components/ui/choixUnique"

const MUTED = "var(--muted)"
const section = { display: "flex", flexDirection: "column" as const, gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }
const choix = (mis: boolean) => ({ minHeight: 44, padding: "6px 14px", borderRadius: 10, borderWidth: mis ? 2 : 1, borderStyle: "solid", borderColor: mis ? "currentColor" : "var(--line)", background: "transparent", color: "inherit", cursor: "pointer" }) as const
const pastille = (c: string, mis: boolean) => ({ width: 44, height: 44, borderRadius: 999, background: c, borderWidth: 2, borderStyle: "solid", borderColor: mis ? "currentColor" : "var(--line)", outline: mis ? "2px solid currentColor" : "none", outlineOffset: 2, cursor: "pointer", padding: 0, color: "inherit" }) as const

export function LibertesDuStyle({ modele: m, identite, faits, onFaits, fige }: {
  modele: Modele; identite: Identite; faits: Record<string, string>; onFaits: (faits: Record<string, string>) => void
  /** Formule inactive, ou un essai de style à l'écran. */
  fige: boolean
}) {
  const polices = policesDuTitre(m.polices ?? jeuDeLaPage(identite.police))
  // Le fond sur lequel l'accent doit se détacher : celui du style, ou celui de la page s'il en prend les couleurs.
  const base = couleursSures(m.palette && faits.couleurs !== "page" ? m.palette : identite.couleurs)
  const nuances = nuancesProposees(base.fond, identite.couleurs)
  const noms = nomsDesPastilles(nuances)
  const accent = couleurPropre(faits.accent)
  const ignoree = !!accent && !accentPossible(accent, base.fond)
  const nom = [faits.nom || identite.nom, faits.instagram || identite.instagram].map(v => (v ?? "").trim()).filter(Boolean).join(" · ")
  const signe = faits.signer === "oui"
  // Une couleur de la roue trop proche du fond : elle n'est pas prise, et on le dit.
  const [refusee, setRefusee] = useState(false)
  const regler = (cle: "police_titre" | "accent" | "signer", v: string) => {
    setRefusee(false)
    const { [cle]: _, ...reste } = faits
    onFaits(v ? { ...reste, [cle]: v } : reste)
  }
  return (
    <>
      {polices.length > 1 && (
        <div role="radiogroup" aria-labelledby="mp-police" data-liberte="police" onKeyDown={fige ? undefined : auClavierDuChoix(polices.map(p => p.voix), faits.police_titre ?? "", v => regler("police_titre", v))} style={section}>
          <h3 id="mp-police" style={{ margin: 0, fontSize: 14 }}>Police du titre <span style={{ fontWeight: 400, color: MUTED }}>· tous les formats</span></h3>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {polices.map(p => {
              const mis = (faits.police_titre ?? "") === p.voix
              return <button key={p.voix} type="button" role="radio" aria-checked={mis} disabled={fige} data-voix={p.voix || "style"} data-choix-id={p.voix} tabIndex={arretDuChoix(polices.map(x => x.voix), faits.police_titre ?? "", p.voix)} onClick={() => regler("police_titre", p.voix)}
                style={{ ...choix(mis), fontFamily: POLICES_APERCU[p.police], fontSize: 18 }}>{p.nom}</button>
            })}
          </div>
          <p style={{ margin: 0, fontSize: 13, color: MUTED }}>La police du titre se choisit parmi celles du style « {m.nom} ».</p>
        </div>
      )}
      {nom && (
        <div role="radiogroup" aria-labelledby="mp-signer" data-liberte="signer" onKeyDown={fige ? undefined : auClavierDuChoix(["", "oui"], signe ? "oui" : "", v => regler("signer", v))} style={section}>
          <h3 id="mp-signer" style={{ margin: 0, fontSize: 14 }}>Nom sur le visuel <span style={{ fontWeight: 400, color: MUTED }}>· tous les formats</span></h3>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" role="radio" aria-checked={!signe} disabled={fige} data-signer="non" data-choix-id="" tabIndex={arretDuChoix(["", "oui"], signe ? "oui" : "", "")} onClick={() => regler("signer", "")} style={{ ...choix(!signe), fontSize: 14 }}>Sans</button>
            <button type="button" role="radio" aria-checked={signe} disabled={fige} data-signer="oui" data-choix-id="oui" tabIndex={arretDuChoix(["", "oui"], signe ? "oui" : "", "oui")} onClick={() => regler("signer", "oui")} style={{ ...choix(signe), fontSize: 14 }}>Avec « {nom} »</button>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Par défaut, votre enseigne et votre compte ne sont pas écrits sur l&apos;image. Ajoutez-les pour une affiche posée ailleurs que chez vous.</p>
        </div>
      )}
      <div role="group" aria-labelledby="mp-accent" data-liberte="accent" style={section}>
        <h3 id="mp-accent" style={{ margin: 0, fontSize: 14 }}>Couleur principale <span style={{ fontWeight: 400, color: MUTED }}>· tous les formats</span></h3>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <button type="button" aria-pressed={!accent} disabled={fige} data-accent="style" onClick={() => regler("accent", "")} style={{ ...choix(!accent), display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
            <span aria-hidden style={{ width: 18, height: 18, borderRadius: 999, background: base.primaire, border: "1px solid var(--line)" }} />Celle du style
          </button>
          {nuances.map((c, i) => <button key={c} type="button" aria-pressed={accent === c} aria-label={noms[i]} disabled={fige} data-accent={c} onClick={() => regler("accent", c)} style={pastille(c, accent === c)} />)}
          <label style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44, fontSize: 14 }}>
            <input type="color" aria-label="Une autre couleur" disabled={fige} value={accent ?? base.primaire} data-accent="autre"
              onChange={e => { const c = couleurPropre(e.target.value); if (c && accentPossible(c, base.fond)) regler("accent", c); else setRefusee(true) }} style={{ width: 44, height: 44, padding: 0, border: "none", background: "transparent", cursor: "pointer" }} />
            Une autre
          </label>
        </div>
        {refusee && <p role="alert" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Cette couleur se confond avec le fond de ce style : elle n&apos;a pas été prise.</p>}
        {ignoree
          ? <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Votre couleur se confond avec le fond de ce style : c&apos;est celle du style qui est utilisée. Choisissez-en une autre.</p>
          : <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Elle remplace la couleur vive du style. Une couleur trop proche du fond n&apos;est pas proposée ; le texte reste toujours lisible.</p>}
      </div>
    </>
  )
}
