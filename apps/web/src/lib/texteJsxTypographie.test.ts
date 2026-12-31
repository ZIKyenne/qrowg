// Le texte écrit EN DUR dans les pages publiques passe lui aussi par typoFr.
//
// Relevé du 31 décembre : 86 phrases des pages publiques étaient écrites
// directement dans le JSX (« Mot de passe oublié ? », « Exemple : … »). typoFr
// corrigeait les variables, pas ce texte-là : sur téléphone, un « ? » ou un
// « : » tombait seul en début de ligne. Les phrases sont maintenant confiées à
// typoFr au point de rendu ; cette garde lit le JSX (avec le compilateur, pour
// ne jamais confondre le texte avec un `a ? b : c` du code) et refuse qu'une
// nouvelle phrase s'écrive sans.
import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"
import ts from "typescript"

const APP = path.join(__dirname, "..", "app")
const DOSSIERS = ["auth", "bars-et-restaurants", "contact", "creer", "examples", "features", "generateur-qr-code",
  "generateur-qr-code-wifi", "guides", "homeSections", "legal", "outils", "privacy", "qr-code", "security",
  "signaler", "terms", "upgrade", "desabonnement"]

function fichiers(): string[] {
  const out: string[] = []
  const marcher = (d: string) => {
    for (const n of fs.readdirSync(d).sort()) {
      const p = path.join(d, n)
      if (fs.statSync(p).isDirectory()) marcher(p)
      else if (n.endsWith(".tsx") && !n.includes(".test.")) out.push(p)
    }
  }
  for (const d of DOSSIERS) marcher(path.join(APP, d))
  return out
}

// Ce que typoFr corrige et qu'une espace ordinaire casse.
const FAUTE = /[^\s;!?(«] [;!?](?=\s|$)|[^\s:\d] :(?=\s|$)|« | »|\d [€%]/

describe("le texte JSX des pages publiques passe par typoFr", () => {
  it("aucune phrase en dur ne garde une espace qui casse", () => {
    const fautes: string[] = []
    for (const f of fichiers()) {
      const src = fs.readFileSync(f, "utf8")
      const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
      const visiter = (n: ts.Node) => {
        if (n.kind === ts.SyntaxKind.JsxText) {
          const texte = n.getText(sf).replace(/\s+/g, " ")
          if (FAUTE.test(texte)) fautes.push(`${path.relative(APP, f)} : « ${texte.trim().slice(0, 60)} »`)
        }
        ts.forEachChild(n, visiter)
      }
      visiter(sf)
    }
    expect(fautes, "écrire {typoFr(\"…\")} au lieu du texte nu").toEqual([])
  })

  it("le balayage voit bien des fichiers et du texte — sinon il ne prouve rien", () => {
    const liste = fichiers()
    expect(liste.length).toBeGreaterThan(40)
    const avecTypo = liste.filter(f => fs.readFileSync(f, "utf8").includes("typoFr(")).length
    expect(avecTypo).toBeGreaterThan(25)
  })
})
