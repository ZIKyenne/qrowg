"use client"

// La légende Instagram, modifiable (v525). Sortie d'EditeurStudio.tsx (cliquet
// de taille des fichiers). Elle fait partie de l'annonce : elle s'enregistre
// toute seule, s'annule comme le reste, et c'est elle qui part dans le .zip,
// l'e-mail récapitulatif et le partage. Les règles (périmée, mention sanitaire,
// variantes) sont dans lib/studio/legendePerso.

import { useRef } from "react"
import { Button } from "@/components/ui/Button"
import { Textarea } from "@/components/ui/Input"
import { useToast } from "@/components/Toast"
import type { Usage } from "@/lib/studio/changements"
import { aLeMotDiese, basculerMotDiese, faitsAvecLegende, legendeFinale, LEGENDE_MAX, motsDiese, variantes } from "@/lib/studio/legendePerso"
import { Coche } from "@/components/ui/Coche"
import { Plus } from "lucide-react"

const PASTILLE = { minHeight: 44, padding: "4px 14px", borderRadius: 999, borderWidth: 1, borderStyle: "solid", borderColor: "var(--line)", background: "transparent", color: "inherit", fontSize: 13, cursor: "pointer" } as const
/** v849 : l'état « dans la légende » se lit (or, coche). */
const ACTIVE = { borderColor: "color-mix(in srgb, var(--ink) 45%, transparent)", background: "var(--surface-2)", color: "var(--ink)", fontWeight: 600 } as const

export function LegendeDuProjet({ usage, faits, aConfirmer, alcool, modifiable, onChange }: {
  usage: Usage; faits: Record<string, string>; aConfirmer: readonly string[]; alcool: boolean
  /** Faux : formule inactive ou annonce passée — la légende se lit et se copie, c'est tout. */
  modifiable: boolean
  onChange: (faits: Record<string, string>) => void
}) {
  const toast = useToast()
  const f = legendeFinale(usage, faits, aConfirmer)
  // Ce que le gérant a sous les doigts : sa légende (même périmée, pour la reprendre), sinon la proposée.
  const saisie = f.personnalisee ? faits.legende ?? "" : f.proposee
  const ecrire = (texte: string) => onChange(faitsAvecLegende(usage, faits, texte, aConfirmer))
  // UNE LÉGENDE ÉCRITE À LA MAIN NE DISPARAÎT PAS D'UN TOUCHER (v615) : la remplacer offre « Annuler ».
  // Le retour part de l'état du moment (la référence), pas de celui du toucher : rien d'autre n'est défait.
  const derniers = useRef(faits); derniers.current = faits
  function remplacer(texte: string) {
    const avant = faits.legende ?? ""
    ecrire(texte)
    if (f.personnalisee && avant.trim() && avant !== texte) toast.info("Légende remplacée", { action: { label: "Annuler", onClick: () => onChange(faitsAvecLegende(usage, derniers.current, avant, aConfirmer)) } })
  }
  const departs = variantes(usage, faits, aConfirmer, alcool)
  const mots = motsDiese(usage, faits)
  return (
    <div role="region" aria-labelledby="legende" data-legende={f.perimee ? "perimee" : f.personnalisee ? "perso" : "proposee"} style={{ borderTop: "1px solid var(--line)", paddingTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <h3 id="legende" style={{ margin: 0, fontSize: 14 }}>Légende Instagram</h3>
        <Button size="sm" variant="secondary" onClick={() => { navigator.clipboard?.writeText(f.texte).then(() => toast.success("Légende copiée"), () => toast.error("Copie impossible : sélectionnez le texte.")) }}>Copier la légende</Button>
      </div>
      {f.perimee && (
        <div role="status" style={{ fontSize: 13, lineHeight: 1.45, padding: "8px 10px", borderRadius: 8, border: "1px solid var(--line)" }}>
          L'annonce a changé depuis que vous avez écrit cette légende. Tant que vous ne l'avez pas reprise, c'est la légende proposée qui est copiée et envoyée.
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
            <Button size="sm" variant="secondary" onClick={() => ecrire(faits.legende ?? "")}>Ma légende est toujours juste</Button>
            <Button size="sm" variant="secondary" onClick={() => remplacer("")}>Prendre la légende proposée</Button>
          </div>
        </div>
      )}
      <Textarea aria-labelledby="legende" value={saisie} readOnly={!modifiable} rows={Math.min(14, Math.max(6, saisie.split("\n").length + 2)) /* v842 : la légende entière, mention sanitaire comprise */} maxLength={LEGENDE_MAX} onChange={e => ecrire(e.target.value)} />
      {modifiable && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13, color: "var(--muted)" }}>
            <span>{f.personnalisee ? "Votre légende." : "Légende proposée : modifiez-la librement."}{faits.mention && f.personnalisee && !f.perimee && !saisie.includes(faits.mention.trim()) ? " La mention sanitaire est ajoutée à la fin." : ""}</span>
            <span style={{ whiteSpace: "nowrap" }}><span aria-hidden>{saisie.length} / {LEGENDE_MAX}</span><span className="sr-only">{saisie.length} signes sur {LEGENDE_MAX}</span></span>
          </div>
          <div role="group" aria-label="Repartir d'une légende proposée" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 13, color: "var(--muted)" }}>Repartir de :</span>
            {/* v849 : le modèle en cours se voit (on cliquait à l'aveugle) ; modifiée à la main, aucun n'est coché. */}
            {departs.map(v => { const actif = saisie.trim() === v.texte.trim(); return <button key={v.id} type="button" data-variante={v.id} aria-pressed={actif} style={{ ...PASTILLE, ...(actif ? ACTIVE : {}) }} onClick={() => remplacer(v.texte)}>{actif && <Coche />}{v.nom}</button> })}
          </div>
          <div role="group" aria-label="Mots-dièse" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {mots.map(m => {
              const mis = aLeMotDiese(saisie, m)
              return <button key={m} type="button" aria-pressed={mis} data-mot={m} style={{ ...PASTILLE, ...(mis ? ACTIVE : {}) }} onClick={() => ecrire(basculerMotDiese(saisie, m))}>{mis ? <Coche /> : <Plus size={13} strokeWidth={2.4} aria-hidden style={{ marginRight: 5, verticalAlign: "-2px" }} />}{m}</button>
            })}
          </div>
        </>
      )}
    </div>
  )
}
