import { describe, it, expect } from "vitest"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

/**
 * v1373 — Une flèche ou une coche d'interface est une icône au trait (lucide),
 * pas un caractère tapé. « ← », « › », « ✓ » se dessinent avec la police du
 * moment : épaisseur, taille et alignement changent d'un écran à l'autre, et
 * ils jurent à côté des icônes (v1366-1372 : retour de l'éditeur mobile, toasts,
 * calendrier du Studio, repli des panneaux, boutons de la vitrine…).
 *
 * Restent permis : le séparateur du fil d'Ariane (« Groupe › Écran », du texte),
 * les blocs de la page publique (budget de poids, leurs propres règles) et le
 * texte courant (« A → Z », une phrase).
 */
const RACINE = join(__dirname, "..")
const EXCLUS = ["shared-renderer", "e2e-harness", "[slug]", "homeSectionsRetirees"]
/** v1460 — aussi ⋯ (menu), ↶ ↷ (annuler/rétablir), ↺ ↻, ◎ (recentrer) : l'éditeur mobile les tapait encore. */
const GLYPHE_SEUL = />\s*[‹›←→↑↓✓✔✗✕×▾▴▸▲▼▶↔↕↳⤢⤡⋯↶↷↺↻◎]\s*</
/** v1464 — la croix « × » des boutons Fermer (toasts, bandeaux, volets de l'atelier), et le glyphe seul sur
 *  sa ligne entre deux balises (`<button …>⏎ × ⏎</button>`, le « + » entre deux blocs, le « ? » des raccourcis). */
const GLYPHE_SUR_SA_LIGNE = /^\s*[×✕+?⋯]\s*$/
/** v1380 — le même glyphe posé par une expression : `{ok ? "✓" : "✕"}` (tarifs de la vitrine). */
const GLYPHE_EN_CHAINE = /[?:]\s*"[‹›←→↑↓✓✔✗✕▾▴▸▲▼▶↔↕↳⤢⤡]"/
/** v1381 — la flèche collée à un libellé, en fin (« Lire le guide → ») ou en tête (« ← Studio »). */
const FLECHE_COLLEE = /[\wÀ-ÿ…»)}]\s+[→›↗]\s*(<|$)|(>|^)\s*[←‹]\s+[\wÀ-ÿ]|"[←‹] [\wÀ-ÿ]+"/
/** v1383 — la coche tapée dans un message (« Enregistré ✓ », `✓ ${phrase}`) : l'icône se pose d'après l'état, pas d'après le texte. */
const COCHE_DANS_UN_MESSAGE = /\s[✓✔][`"']|[`"']\s?[✓✔]\s/
/** v1415 — le triangle ou la flèche posé devant un libellé (« ▾ Replier », « ▶ Rejouer », « ↳ /page »,
 *  « ↑ en haut », « + Ajouter un logo ») ou derrière (« Centrer ↔ ») : le menu des photos, le guide du Studio, l'atelier. */
const PUCE_COLLEE = /(>|"|^)\s*[▾▸▴▲▼▶↳↑↓↔↕↺↻⋯]\s+[\wÀ-ÿ<{]|[\wÀ-ÿ]\s+[↔↕]\s*(<|")|(>|")\s*[+＋] [A-ZÀ-Ý][a-zà-ÿ]/
const PERMIS = ["qd-fil-racine", '{ id: "fluid", icon: "↔" }']  // fil d'Ariane ; clé d'icône (IconeDeBloc), jamais affichée
// (« hint={qrDx » retiré v1411 : « vers la gauche », en mots)  // fil d'Ariane ; « ← gauche / droite → » = une direction, du texte

function fichiers(d: string): string[] {
  return readdirSync(d).sort().flatMap(n => {
    const p = join(d, n)
    if (statSync(p).isDirectory()) return EXCLUS.includes(n) ? [] : fichiers(p)
    return /\.tsx$/.test(n) && !/\.test\./.test(n) && !EXCLUS.some(e => n.startsWith(e)) ? [p] : []
  })
}

describe("flèches et coches en icônes", () => {
  it("aucun élément ne contient une flèche ou une coche tapée seule", () => {
    const fautifs: string[] = []
    for (const f of [...fichiers(join(RACINE, "app")), ...fichiers(join(RACINE, "components"))]) {
      readFileSync(f, "utf8").split("\n").forEach((l, i) => {
        if (!/^\s*(\/\/|\*|\{\/\*)/.test(l) && (GLYPHE_SEUL.test(l) || GLYPHE_SUR_SA_LIGNE.test(l) || GLYPHE_EN_CHAINE.test(l) || FLECHE_COLLEE.test(l) || COCHE_DANS_UN_MESSAGE.test(l) || PUCE_COLLEE.test(l)) && !PERMIS.some(p => l.includes(p))) fautifs.push(`${relative(RACINE, f)}:${i + 1}`)
      })
    }
    expect(fautifs).toEqual([])
  })

  // v1460 — le même glyphe posé par une feuille de style (`content: "▸"`, doré, devant les sections repliables du Studio).
  it("aucune feuille de style ne tape un triangle, une flèche ou une coche en `content`", () => {
    const css = ["app/globals.css"].map(f => [f, readFileSync(join(RACINE, f), "utf8")] as const)
    const fautifs = css.flatMap(([f, t]) => t.split("\n").map((l, i) => /content:\s*["'][‹›←→↑↓✓✔✗✕▾▴▸▲▼▶⋯]/.test(l) ? `${f}:${i + 1}` : null).filter(Boolean))
    expect(fautifs).toEqual([])
  })
})
