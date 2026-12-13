import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { typeDuClic, BLOC_RETIRE } from "./clicSansBloc"

// Garde de classe : la réponse de Resend se lit. `envoyerEmail` la lit pour tous ;
// un envoi direct doit la garder (`const { error } = await …emails.send(`).
// Les comportements sont joués : contact/bancContact, team/bancEquipe, stripe/bancWebhook.

const SRC = path.join(__dirname, "..")
function fichiers(d = SRC): string[] {
  return fs.readdirSync(d).sort().flatMap(n => {
    const p = path.join(d, n)
    return fs.statSync(p).isDirectory() ? fichiers(p) : /\.tsx?$/.test(n) && !/\.test\./.test(n) ? [p] : []
  })
}

describe("un envoi dont personne ne lit la réponse", () => {
  it("n'existe plus", () => {
    let vus = 0
    const fautes: string[] = []
    for (const f of fichiers()) for (const ligne of fs.readFileSync(f, "utf8").split("\n")) {
      if (!ligne.includes(".emails.send(") || /^\s*(\/\/|\*)/.test(ligne)) continue
      vus++
      if (!/(=|return)\s*await\s/.test(ligne)) fautes.push(path.relative(SRC, f))
    }
    expect(vus, "le balayage voit bien des envois").toBeGreaterThan(4)
    expect(fautes).toEqual([])
  })
})

describe("le type d'un clic", () => {
  it("le bloc, « retiré » quand il n'existe plus, le repli historique quand il est illisible", () => {
    expect(typeDuClic({ block_id: "b1", blocks: { type: "whatsapp" } })).toBe("whatsapp")
    expect(typeDuClic({ block_id: null, blocks: null })).toBe(BLOC_RETIRE)
    expect(typeDuClic({ block_id: "b1", blocks: null })).toBe("cta_button")
  })
})
