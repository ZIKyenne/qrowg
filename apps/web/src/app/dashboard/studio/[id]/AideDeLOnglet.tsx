"use client"
// AideDeLOnglet.tsx — C9 (v668) : une aide en contexte, pas un manuel. Un « ? » à côté des onglets de
// l'éditeur ouvre trois lignes sur l'onglet ouvert : à quoi il sert, le geste le plus courant, le raccourci.
// L'aide du clavier n'existait que sous l'aperçu, et seulement un élément choisi.
import { useState } from "react"
import { LienGeste } from "./LienGeste"
import { Button } from "@/components/ui/Button"
import { ArrowRight, CircleHelp } from "lucide-react"

export type OngletDeLEditeur = "publier" | "texte" | "mise_en_page"

export const AIDE_DES_ONGLETS: Record<OngletDeLEditeur, { nom: string; sert: string; geste: string; raccourci: string }> = {
  publier: {
    nom: "Publier",
    sert: "Vos visuels prêts, format par format, et ce qui reste à publier.",
    geste: "Télécharger ou partager un visuel, puis le cocher une fois publié.",
    raccourci: "Ctrl+S enregistre (⌘+S sur Mac).",
  },
  texte: {
    nom: "Texte",
    sert: "Ce que dit l'annonce : titre, date, prix, texte. Le même texte sert à tous les formats.",
    geste: "Touchez un texte de l'aperçu : le curseur va dans son champ.",
    raccourci: "Ctrl+Z annule, Ctrl+Maj+Z rétablit (⌘ sur Mac).",
  },
  mise_en_page: {
    nom: "Style",
    sert: "L'allure de l'annonce : le style, la photo, les couleurs, la place de chaque élément.",
    geste: "Touchez un élément de l'aperçu, puis faites-le glisser ; sa poignée change sa taille.",
    raccourci: "Les flèches déplacent l'élément choisi (Maj pour aller plus vite), + et − changent sa taille, Échap le lâche.",
  },
}

export function AideDeLOnglet({ onglet }: { onglet: OngletDeLEditeur }) {
  const [ouverte, setOuverte] = useState(false)
  const a = AIDE_DES_ONGLETS[onglet]
  return (
    <div data-aide-onglet style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {/* v831 : à quoi sert l'onglet se lit SANS ouvrir l'aide ; l'icône d'aide garde le geste et le clavier. */}
      <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
        <p data-sert-onglet style={{ margin: 0, fontSize: 13, color: "var(--muted)", flex: 1, minWidth: 0 }}>{a.sert}</p>
        <LienGeste discret aria-expanded={ouverte} aria-controls="aide-de-l-onglet" aria-label={`Aide : onglet ${a.nom}`} onClick={() => setOuverte(o => !o)} style={{ flexShrink: 0, minWidth: 44, minHeight: 44, display: "inline-flex", alignItems: "center", justifyContent: "center" /* v841 : cible de 44 px */ }}>
          {ouverte ? "Fermer l'aide" : <CircleHelp size={18} aria-hidden />}
        </LienGeste>
      </div>
      {ouverte && (
        <ul id="aide-de-l-onglet" role="note" aria-label={`Aide de l'onglet ${a.nom}`} style={{ margin: 0, padding: "8px 12px", listStyle: "none", display: "flex", flexDirection: "column", gap: 4, fontSize: 13, background: "rgba(255,255,255,0.035)", borderRadius: 9 }}>
          <li><strong style={{ fontWeight: 600 }}>À quoi il sert</strong> : {a.sert}</li>
          <li><strong style={{ fontWeight: 600 }}>Le geste courant</strong> : {a.geste}</li>
          <li><strong style={{ fontWeight: 600 }}>Au clavier</strong> : {a.raccourci}</li>
        </ul>
      )}
    </div>
  )
}

/**
 * v831 : savoir où l'on va. Au bas de « Texte » et de « Style », un bouton mène à l'étape d'après
 * (Texte → Style → Publier) ; « Publier » est la dernière, il n'en a pas.
 */
export const ETAPE_SUIVANTE: Partial<Record<OngletDeLEditeur, { vers: OngletDeLEditeur; libelle: string }>> = {
  texte: { vers: "mise_en_page", libelle: "Étape suivante : le style" },
  mise_en_page: { vers: "publier", libelle: "Étape suivante : publier" },
}

export function EtapeSuivante({ onglet, onAller }: { onglet: OngletDeLEditeur; onAller: (o: OngletDeLEditeur) => void }) {
  const suite = ETAPE_SUIVANTE[onglet]
  if (!suite) return null
  return (
    <div data-etape-suivante style={{ borderTop: "1px solid var(--line)", paddingTop: 12, display: "flex", justifyContent: "flex-end" }}>
      <Button size="sm" variant="secondary" rightIcon={<ArrowRight size={15} aria-hidden />} onClick={() => { onAller(suite.vers); requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-panneau-studio]")?.scrollIntoView?.({ block: "start", behavior: "smooth" })) }}>
        {suite.libelle}
      </Button>
    </div>
  )
}
