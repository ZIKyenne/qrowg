// @vitest-environment jsdom
//
// Les erreurs qu'aucun écran d'erreur ne voit : seules celles de notre code
// partent, chacune une fois, et au plus SIGNALEMENTS_PAR_CHARGEMENT par chargement.
import { afterEach, describe, expect, it, vi } from "vitest"
import { ecouterErreursNonRattrapees, erreurASignaler, SIGNALEMENTS_PAR_CHARGEMENT, vientDeNotreCode } from "./rapporterErreur"

const O = "https://qrowg.com"
const NOTRE = `${O}/_next/static/chunks/app.js`

describe("vientDeNotreCode", () => {
  it("le fichier décide quand il est connu", () => {
    expect(vientDeNotreCode(O, NOTRE)).toBe(true)
    expect(vientDeNotreCode(O, "chrome-extension://abc/content.js", `at ${NOTRE}:1:1`)).toBe(false)
    expect(vientDeNotreCode(O, "https://autre.com/_next/x.js")).toBe(false)
  })
  it("sinon la pile", () => {
    expect(vientDeNotreCode(O, undefined, `TypeError\n    at f (${NOTRE}:3:9)`)).toBe(true)
    expect(vientDeNotreCode(O, undefined, "at moz-extension://x/y.js")).toBe(false)
    expect(vientDeNotreCode(O)).toBe(false)
  })
})

describe("erreurASignaler", () => {
  it("erreur de notre fichier : nom et message", () => {
    const e = new TypeError("x is undefined")
    expect(erreurASignaler({ kind: "error", filename: NOTRE, error: e, message: "Uncaught TypeError" }, O)).toEqual({ name: "TypeError", message: "x is undefined" })
  })
  it("« Script error. » sans fichier ni pile : rien", () => {
    expect(erreurASignaler({ kind: "error", message: "Script error.", filename: "" }, O)).toBeNull()
  })
  it("rejet : seulement une erreur dont la pile est la nôtre", () => {
    const e = new Error("échec"); e.stack = `Error: échec\n    at g (${NOTRE}:1:1)`
    expect(erreurASignaler({ kind: "rejet", reason: e }, O)).toEqual({ name: "Error", message: "échec" })
    expect(erreurASignaler({ kind: "rejet", reason: "texte" }, O)).toBeNull()
    expect(erreurASignaler({ kind: "rejet", reason: undefined }, O)).toBeNull()
    expect(erreurASignaler({ kind: "rejet", reason: { stack: `at ${NOTRE}:1:1` } }, O)).toBeNull()
    const tiers = new Error("tiers"); tiers.stack = "at https://cdn.tiers.com/a.js:1:1"
    expect(erreurASignaler({ kind: "rejet", reason: tiers }, O)).toBeNull()
  })
})

describe("ecouterErreursNonRattrapees (fenêtre réelle)", () => {
  let retirer = () => {}
  afterEach(() => retirer())
  const notreFichier = () => `${window.location.origin}/_next/static/chunks/page.js`
  const lancer = (message: string, filename = notreFichier()) =>
    window.dispatchEvent(new ErrorEvent("error", { message, filename, error: Object.assign(new Error(message), { name: "TypeError" }) }))

  it("signale une erreur de notre code, avec le genre", () => {
    const envoyer = vi.fn()
    retirer = ecouterErreursNonRattrapees("non-rattrapee", envoyer)
    lancer("boum")
    expect(envoyer).toHaveBeenCalledWith({ name: "TypeError", message: "boum" }, "non-rattrapee")
  })
  it("ignore une extension", () => {
    const envoyer = vi.fn()
    retirer = ecouterErreursNonRattrapees("non-rattrapee", envoyer)
    lancer("boum", "chrome-extension://abc/x.js")
    expect(envoyer).not.toHaveBeenCalled()
  })
  it("une fois par message, plafond par chargement", () => {
    const envoyer = vi.fn()
    retirer = ecouterErreursNonRattrapees("non-rattrapee", envoyer)
    lancer("même"); lancer("même")
    expect(envoyer).toHaveBeenCalledTimes(1)
    for (let i = 0; i < 20; i++) lancer(`n${i}`)
    expect(envoyer).toHaveBeenCalledTimes(SIGNALEMENTS_PAR_CHARGEMENT)
  })
  it("retirée, elle n'écoute plus", () => {
    const envoyer = vi.fn()
    ecouterErreursNonRattrapees("non-rattrapee", envoyer)()
    // Sans aucun écouteur, Vitest prendrait l'erreur simulée pour une vraie.
    const avaler = (ev: Event) => ev.preventDefault()
    window.addEventListener("error", avaler)
    retirer = () => window.removeEventListener("error", avaler)
    lancer("après")
    expect(envoyer).not.toHaveBeenCalled()
  })
})
