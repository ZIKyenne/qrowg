// ApercuDuPoint.tsx — la vignette d'une forme de point du QR Studio (v871).
/**
 * v871 — La forme des points DESSINÉE, au trait de l'interface : les émojis (🔵 🟦 🟧) donnaient des couleurs
 * que le QR n'aura jamais. Quatre points 2 × 2, dans la couleur du texte.
 */
export function ApercuDuPoint({ id }: { id: string }) {
  const forme = (x: number, y: number) => {
    const k = `${x}-${y}`
    if (id === "rounded" || id === "dot") return <circle key={k} cx={x + 3} cy={y + 3} r={id === "dot" ? 2.2 : 3} />
    if (id === "softSquare") return <rect key={k} x={x} y={y} width={6} height={6} rx={1.8} />
    if (id === "pixel") return <rect key={k} x={x + 0.6} y={y + 0.6} width={4.8} height={4.8} />
    if (id === "minimal") return <rect key={k} x={x + 1.5} y={y + 1.5} width={3} height={3} />
    // v931 : les deux formes qu'on ne voyait pas dessinaient un carré plein (repli).
    if (id === "neon") return <rect key={k} x={x} y={y} width={6} height={6} rx={2.6} />  // très arrondi (extra-rounded)
    if (id === "luxury") return <path key={k} d={`M${x + 2.4} ${y}H${x + 6}V${y + 3.6}A2.4 2.4 0 0 1 ${x + 3.6} ${y + 6}H${x}V${y + 2.4}A2.4 2.4 0 0 1 ${x + 2.4} ${y}Z`} />  // « classy » : deux coins opposés arrondis
    return <rect key={k} x={x} y={y} width={6} height={6} />
  }
  return <svg aria-hidden width={16} height={16} viewBox="0 0 14 14" fill="currentColor">{[[0, 0], [8, 0], [0, 8], [8, 8]].map(([x, y]) => forme(x, y))}</svg>
}

/** Le repère d'un coin (l'œil du QR), dessiné : cadre extérieur et centre plein, selon la forme choisie. */
export function ApercuDuCoin({ id }: { id: string }) {
  const rond = id === "circle"
  const arrondi = id === "rounded" || id === "luxury" ? 3 : 0  // v931 : même cadre « extra-rounded » pour les deux
  if (id === "diamond") return <svg aria-hidden width={16} height={16} viewBox="0 0 14 14"><path d="M7 1 13 7 7 13 1 7Z" fill="none" stroke="currentColor" strokeWidth={1.6} /><path d="M7 4.5 9.5 7 7 9.5 4.5 7Z" fill="currentColor" /></svg>
  if (id === "minimal") return <svg aria-hidden width={16} height={16} viewBox="0 0 14 14"><rect x={4} y={4} width={6} height={6} fill="none" stroke="currentColor" strokeWidth={1.2} /><rect x={6} y={6} width={2} height={2} fill="currentColor" /></svg>
  return (
    <svg aria-hidden width={16} height={16} viewBox="0 0 14 14">
      {rond ? <circle cx={7} cy={7} r={5.6} fill="none" stroke="currentColor" strokeWidth={1.6} /> : <rect x={1.4} y={1.4} width={11.2} height={11.2} rx={arrondi} fill="none" stroke="currentColor" strokeWidth={1.6} />}
      {/* v931 : « Luxe » = cadre arrondi et centre ROND (mapCornerDotType), comme le moteur le dessine. */}
      {rond || id === "luxury" ? <circle cx={7} cy={7} r={2.4} fill="currentColor" /> : <rect x={4.6} y={4.6} width={4.8} height={4.8} rx={arrondi / 2} fill="currentColor" />}
    </svg>
  )
}
