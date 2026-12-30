// pointsDeSuspension.test.ts — « … », pas « ... » (v1334-1335).
//
// 149 textes d'aide (placeholders des champs, conseils des blocs) écrivaient trois
// points ; 37 autres le caractère « … ». Le mélange se voit d'un champ à l'autre.

import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"

const RACINE = path.resolve(__dirname, "..")

function sources(): string[] {
  const out: string[] = []
  ;(function walk(d: string) {
    for (const n of fs.readdirSync(d).sort()) {
      const p = path.join(d, n)
      if (fs.statSync(p).isDirectory()) { if (n !== "e2e-harness" && n !== "node_modules") walk(p) }
      else if (/\.tsx?$/.test(n) && !/\.test\./.test(n)) out.push(p)
    }
  })(RACINE)
  return out
}

describe("points de suspension typographiques", () => {
  it("aucun placeholder ni conseil ne finit par trois points", () => {
    const re = /(placeholder[:=] ?"|hint: ?")[^"]*\.\.\."/
    const fautifs: string[] = []
    for (const f of sources()) {
      fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => {
        if (re.test(l)) fautifs.push(`${path.relative(RACINE, f).split(path.sep).join("/")}:${i + 1}`)
      })
    }
    expect(fautifs).toEqual([])
  })
})
