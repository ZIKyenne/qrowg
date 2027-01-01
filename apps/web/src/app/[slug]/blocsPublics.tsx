"use client"
// blocsPublics.tsx — Ce qui reste de la page publiée d'avant le rendu unique :
// l'animation d'entrée des blocs, la frontière d'erreur par bloc, la table des
// réseaux et les largeurs d'image partagées.
//
// v1547 — sept composants (FAQ, horaires, galerie, annonce, avatar, bouton
// Copier…) n'avaient plus aucun appelant : les blocs publiés sont ceux du moteur
// commun (shared-renderer). Ils recevaient pourtant encore des réparations —
// la croix de l'annonce à 44 px n'existait que dans la copie morte. Retirés.
import { useEffect, useState, useRef, Component } from "react"
import { sizesGrille } from "../dashboard/builder/shared-renderer/models/horairesGalerieReseaux"
import { SOCIAL_NETWORKS_MAP } from "../dashboard/builder/types"

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Repli : sans IntersectionObserver (ou en cas d'echec), on affiche le contenu
    // immediatement -> jamais de bloc invisible de facon permanente (accessibilite).
    if (typeof IntersectionObserver === "undefined") { setInView(true); return }
    try {
      const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect() } }, { threshold })
      obs.observe(el)
      return () => obs.disconnect()
    } catch { setInView(true) }
  }, [])
  return { ref, inView }
}

// ── Frontière d'erreur par bloc : isole un rendu de bloc qui planterait ──────
// (contenu malformé) pour éviter l'écran blanc — le bloc fautif disparaît, le
// reste de la page s'affiche normalement.
export class BlockBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  constructor(props: { children: React.ReactNode }) { super(props); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(err: unknown) { if (typeof console !== "undefined") console.error("[QRowg] Bloc ignoré (erreur de rendu) :", err) }
  render() { return this.state.failed ? null : this.props.children }
}

// ── Animated Block Wrapper ───────────────────────────────────────────────────
export function AnimatedBlock({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const { ref, inView } = useInView()
  return (
    <div ref={ref} className={inView ? "qf-ab qf-ab-in" : "qf-ab"} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

// ── Social Networks ──────────────────────────────────────────────────────────
// Réseaux : map dérivée de l'éditeur (source unique) + repli pour d'éventuelles clés legacy.
export const SOCIAL_NETWORKS: Record<string, { icon: string; color: string; label: string }> = {
  website: { icon: "🌐", color: "#C9A84C", label: "Site web" },
  ...SOCIAL_NETWORKS_MAP,
}

// ── Galerie publique avec lightbox plein écran (clic pour agrandir + navigation) ──
/**
 * Largeur d'affichage d'une image qui occupe toute la largeur du contenu.
 *
 * La page publiée ne dépasse jamais 520 px. Sans cette indication, le
 * navigateur suppose la pleine largeur de l'écran et prend la plus grosse
 * variante disponible — une photo de 1600 px là où 828 suffisent.
 */
export const SIZES_PLEINE = "(max-width: 520px) 100vw, 520px"

/** Idem pour une image posée dans une grille de deux colonnes. */
export const SIZES_DEMI = "(max-width: 520px) 50vw, 260px"

// Largeur d'affichage d'une vignette de galerie : definie une seule fois, dans
// le modele pur du bloc, pour que les deux renderers la partagent.
export { sizesGrille }

