// pasDEmojiDansLesBlocs — lot v1126.
//
// v1121-v1122 ont retiré des blocs les émojis que le PRODUIT posait de lui-même
// sur la page d'un commerçant : 🎟️ en tête de billetterie, 💿 à la place d'une
// pochette manquante, « 📅 » devant une date, « 🔥 Populaire » ajouté d'office à
// une étiquette. Ils sont devenus des pictogrammes au trait (lucide), qui
// prennent la couleur du thème au lieu de celle d'Apple ou de Google.
//
// Cette garde tient la frontière : un émoji écrit EN DUR comme texte d'un
// élément (`>🎟️<`, `>📅 {date}`) ne revient pas dans un bloc. Les émojis que le
// commerçant choisit lui-même (champ « icône » d'une statistique, d'un lien)
// passent par ses données et restent les siens : ils ne sont pas écrits ici.

import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"

const BLOCS = path.resolve(__dirname, "blocks")
const PICTO = /[\u{1F300}-\u{1FAFF}\u{2728}\u{2B50}\u{26A1}\u{23F0}\u{23F3}]/u
/** Un émoji posé comme texte d'un élément JSX : `>🎟️<` ou `>📅 {date}`. */
const EN_DUR = new RegExp(`>\\s*${PICTO.source}`, "u")

function fichiers(d: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const p = path.join(d, e.name)
    if (e.isDirectory()) fichiers(p, out)
    else if (e.name.endsWith(".tsx") && !e.name.includes(".test.")) out.push(p)
  }
  return out
}

describe("pas d'émoji écrit en dur dans les blocs de la page publiée", () => {
  it("aucun `>émoji` dans le rendu d'un bloc", () => {
    const fautes: string[] = []
    for (const abs of fichiers(BLOCS)) {
      const rel = path.relative(BLOCS, abs).split(path.sep).join("/")
      fs.readFileSync(abs, "utf8").split("\n").forEach((l, i) => {
        const t = l.trim()
        if (t.startsWith("//") || t.startsWith("*") || t.startsWith("{/*")) return
        if (EN_DUR.test(l)) fautes.push(`${rel}:${i + 1}`)
      })
    }
    expect(fautes, "un pictogramme lucide (couleur du thème) plutôt qu'un émoji").toEqual([])
  })

  it("la garde voit bien un émoji en dur (contre-épreuve)", () => {
    expect(EN_DUR.test('<span style={{ fontSize: 30 }}>🎟️</span>')).toBe(true)
    expect(EN_DUR.test('<p>📅 {date}</p>')).toBe(true)
    expect(EN_DUR.test('<Ticket aria-hidden size={24} />')).toBe(false)
  })
})
