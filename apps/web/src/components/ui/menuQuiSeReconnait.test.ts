// menuQuiSeReconnait.test.ts — un menu déroulant garde sa flèche (v1332).
//
// La flèche des `.ui-select` est une image de fond (globals.css, v840). Une règle
// écrite plus loin, `background: var(--field) !important`, remettait l'image à zéro :
// tous les menus de l'application (rôle d'un membre, page suivie, mode…) se
// lisaient comme des champs de texte. Aucune règle qui vise .ui-select ne doit plus
// employer le raccourci `background:` avec !important.

import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"

const css = fs.readFileSync(path.resolve(__dirname, "../../app/globals.css"), "utf8")

describe("un menu déroulant se reconnaît", () => {
  it("la flèche est dessinée sur .ui-select", () => {
    expect(css).toMatch(/\.ui-select \{ cursor: pointer; appearance: none;[^}]*background-image: url\("data:image\/svg\+xml[^"]*m6 9 6 6 6-6/)
  })

  it("aucune règle visant .ui-select ne l'efface par le raccourci `background: … !important`", () => {
    const regles = css.split("}").filter(r => /\.ui-select\b(?!-)/.test(r.split("{")[0] ?? ""))
    const fautives = regles.filter(r => /(^|[;{\s])background:\s*[^;]*!important/.test(r.split("{")[1] ?? ""))
    expect(fautives.map(r => r.trim().slice(0, 80))).toEqual([])
  })

  // v1365 : la flèche native du navigateur revenait dans chaque menu écrit à la main
  // (statistiques, domaines, réglages d'un bloc…) — 14 menus, trois dessins différents.
  it("tout menu de l'espace connecté porte le chevron commun (.ui-select ou menuDeroulant)", () => {
    const racines = [path.resolve(__dirname, "../../app/dashboard"), path.resolve(__dirname, "..")]
    const fichiers = (d: string): string[] => fs.readdirSync(d).sort().flatMap(n => {
      const p = path.join(d, n)
      if (fs.statSync(p).isDirectory()) return n === "shared-renderer" ? [] : fichiers(p)
      return /\.tsx$/.test(n) && !/\.test\./.test(n) ? [p] : []
    })
    const fautifs: string[] = []
    for (const f of racines.flatMap(fichiers)) {
      const src = fs.readFileSync(f, "utf8")
      for (const m of src.matchAll(/<select\b/g)) {
        const fin = src.indexOf("<option", m.index!)
        const balise = src.slice(m.index!, fin < 0 ? m.index! + 600 : fin)
        if (!/ui-select|menuDeroulant/.test(balise)) fautifs.push(`${path.basename(f)}:${src.slice(0, m.index!).split("\n").length}`)
      }
    }
    expect(fautifs).toEqual([])
  })

  it("menuDeroulant dessine le même chevron que .ui-select", async () => {
    const { CHEVRON_DE_MENU } = await import("./menuDeroulant")
    expect(css).toContain(CHEVRON_DE_MENU.slice(4, -1))
  })
})
