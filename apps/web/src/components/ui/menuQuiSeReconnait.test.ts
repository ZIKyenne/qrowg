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
})
