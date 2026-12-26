// C1 — LE BANC DU LEXIQUE : aucun mot retiré dans ce que l'interface du Studio donne à lire.

import { describe, it, expect } from "vitest"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import { motsRetiresDans, textesLisibles } from "./lexique"
import { FORMATS, FORMAT_IDS } from "./scene"
import { LIBELLE_SUPPORT, SUPPORTS_PAR_FORMAT } from "./projets"

const SRC = join(__dirname, "..", "..")
// La banque des styles décrit des métiers (« studios de création ») : ce ne sont pas des mots de l'outil.
const tous = (d: string): string[] => readdirSync(d).sort().flatMap(f => {
  const p = join(d, f)
  if (statSync(p).isDirectory()) return f === "banque" ? [] : tous(p)
  return /\.tsx?$/.test(f) && !/\.(test|spec)\./.test(f) && f !== "lexique.ts" ? [p] : []
})

describe("C1 — le lexique du Studio", () => {
  it("l'extracteur lit le texte et les phrases, pas le code ni les commentaires", () => {
    const src = `// une création\nconst a = "studio_supports"\nconst b = <p>Vos annonces</p>\nconst c = "Une phrase lisible"\nconst d = x > 1 && y < 2\n/* le modèle */`
    expect(textesLisibles(src)).toEqual(["Vos annonces", "Une phrase lisible"])
    expect(motsRetiresDans(`<h3>Retouches fines</h3>`)).toEqual([{ texte: "Retouches fines", dire: "Déplacer et redimensionner" }])
    expect(motsRetiresDans(`const t = \`\${n} création\${s}\``)).toHaveLength(1)
  })

  it("aucun mot retiré dans les fichiers de l'interface et les messages du Studio", () => {
    const trouves = [join(SRC, "app", "dashboard", "studio"), join(SRC, "lib", "studio")].flatMap(tous)
      .flatMap(p => motsRetiresDans(readFileSync(p, "utf8")).map(r => `${relative(SRC, p)} : « ${r.texte.slice(0, 80)} » → ${r.dire}`))
    expect(trouves).toEqual([])
  })

  it("une seule table de noms de format : FORMATS, en forme courte et longue", () => {
    for (const f of FORMAT_IDS) {
      expect(FORMATS[f].long, f).toBeTruthy()
      expect(LIBELLE_SUPPORT[SUPPORTS_PAR_FORMAT[f]], f).toBe(FORMATS[f].long)
    }
    expect(FORMATS.rappel.libelle).toBe("Story du jour J")
    expect(FORMATS.a4.libelle).toBe("Affiche")
    expect(FORMATS.paysage.long).toBe("Écran de la salle")
  })
})
