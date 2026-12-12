import { describe, it, expect, vi, afterEach } from "vitest"
import { urlDeLaCaisse, urlDuPortail, phraseDeLaCaisse, REPLI_PAIEMENT, REPLI_PORTAIL, RefusDeLaCaisse } from "./caisse"
import { USER_MESSAGES } from "@/app/dashboard/builder/builderErrors"

// La caisse JOUÉE : ce que la page reçoit pour chaque réponse possible des
// routes /api/stripe/checkout et /api/stripe/portal (remplace les citations de
// paiement.test.ts et checkoutDoublon.test.ts sur l'écran).

type Reponse = { statut: number; corps?: unknown; html?: string } | "reseau"
const appels: { url: string; corps: unknown }[] = []
function serveur(routes: Record<string, Reponse>) {
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    appels.push({ url, corps: init?.body ? JSON.parse(String(init.body)) : null })
    const r = routes[url]
    if (!r || r === "reseau") throw new TypeError("Failed to fetch")
    const texte = r.html ?? JSON.stringify(r.corps ?? {})
    return new Response(texte, { status: r.statut, headers: { "Content-Type": r.html ? "text/html" : "application/json" } })
  }))
}
const demande = { plan: "pro", annual: true, userId: "u1" }
const echec = async (p: Promise<unknown>) => { try { await p } catch (e) { return e } throw new Error("aurait dû échouer") }

afterEach(() => { vi.unstubAllGlobals(); appels.length = 0 })

describe("payer", () => {
  it("la caisse rend l'adresse de paiement, et transmet plan et périodicité", async () => {
    serveur({ "/api/stripe/checkout": { statut: 200, corps: { url: "https://checkout.stripe.com/c/1" } } })
    expect(await urlDeLaCaisse(demande)).toBe("https://checkout.stripe.com/c/1")
    expect(appels).toEqual([{ url: "/api/stripe/checkout", corps: demande }])
  })

  it("un abonné n'ouvre pas une seconde caisse : il reçoit l'adresse du PORTAIL", async () => {
    serveur({
      "/api/stripe/checkout": { statut: 409, corps: { error: "Vous avez déjà un abonnement en cours.", portal: true } },
      "/api/stripe/portal": { statut: 200, corps: { url: "https://billing.stripe.com/p/1" } },
    })
    expect(await urlDeLaCaisse(demande)).toBe("https://billing.stripe.com/p/1")
    expect(appels.map(a => a.url)).toEqual(["/api/stripe/checkout", "/api/stripe/portal"])
  })

  it("…et si le portail refuse, l'erreur le dit (le bouton ne reste pas sur « Ouverture… »)", async () => {
    serveur({
      "/api/stripe/checkout": { statut: 409, corps: { portal: true } },
      "/api/stripe/portal": { statut: 500, corps: {} },
    })
    const e = await echec(urlDeLaCaisse(demande))
    expect(e).toBeInstanceOf(RefusDeLaCaisse)
    expect(phraseDeLaCaisse(e, REPLI_PAIEMENT)).not.toBe(REPLI_PAIEMENT)
  })
})

describe("un refus se lit, jamais une exception technique", () => {
  it("la phrase écrite par la route est rendue telle quelle", async () => {
    serveur({ "/api/stripe/checkout": { statut: 503, corps: { error: "Ce tarif n'est pas encore disponible." } } })
    expect(phraseDeLaCaisse(await echec(urlDeLaCaisse(demande)), "x")).toBe("Ce tarif n'est pas encore disponible.")
  })

  it("réseau coupé : « connexion » en français, pas « Failed to fetch »", async () => {
    serveur({ "/api/stripe/checkout": "reseau" })
    const phrase = phraseDeLaCaisse(await echec(urlDeLaCaisse(demande)), "x")
    expect(phrase).toBe(USER_MESSAGES.NETWORK)
    expect(phrase).not.toMatch(/fetch/i)
  })

  it("page d'erreur HTML (délai dépassé) : pas de « Unexpected token »", async () => {
    serveur({ "/api/stripe/checkout": { statut: 504, html: "<!DOCTYPE html><h1>Gateway Timeout</h1>" } })
    const phrase = phraseDeLaCaisse(await echec(urlDeLaCaisse(demande)), "x")
    expect(phrase).not.toMatch(/token|JSON|<|Timeout/i)
    expect(phrase.length).toBeGreaterThan(10)
  })

  it("un 400 sans phrase : la phrase de l'écran", async () => {
    serveur({ "/api/stripe/checkout": { statut: 400, corps: {} } })
    expect(phraseDeLaCaisse(await echec(urlDeLaCaisse(demande)), "x")).toBe(REPLI_PAIEMENT)
  })

  it("un 200 sans adresse n'est pas un succès", async () => {
    serveur({ "/api/stripe/checkout": { statut: 200, corps: {} } })
    expect(await echec(urlDeLaCaisse(demande))).toBeInstanceOf(RefusDeLaCaisse)
  })

  it("une adresse accompagnée d'une erreur ou d'un statut d'échec n'envoie pas payer", async () => {
    serveur({ "/api/stripe/checkout": { statut: 200, corps: { url: "https://checkout.stripe.com/c/2", error: "Ce plan n'existe plus." } } })
    expect(phraseDeLaCaisse(await echec(urlDeLaCaisse(demande)), "x")).toBe("Ce plan n'existe plus.")
    serveur({ "/api/stripe/checkout": { statut: 500, corps: { url: "https://checkout.stripe.com/c/3" } } })
    expect(await echec(urlDeLaCaisse(demande))).toBeInstanceOf(RefusDeLaCaisse)
  })

  it("une exception étrangère à la caisse n'affiche jamais son texte", () => {
    expect(phraseDeLaCaisse(new TypeError("Cannot read properties of undefined"), REPLI_PAIEMENT)).toBe(REPLI_PAIEMENT)
    expect(phraseDeLaCaisse("n'importe quoi", REPLI_PAIEMENT)).toBe(REPLI_PAIEMENT)
  })
})

describe("gérer l'abonnement", () => {
  it("le portail rend son adresse", async () => {
    serveur({ "/api/stripe/portal": { statut: 200, corps: { url: "https://billing.stripe.com/p/2" } } })
    expect(await urlDuPortail()).toBe("https://billing.stripe.com/p/2")
  })
  it("portail refusé sans phrase : la phrase du portail", async () => {
    serveur({ "/api/stripe/portal": { statut: 400, corps: {} } })
    expect(phraseDeLaCaisse(await echec(urlDuPortail()), "x")).toBe(REPLI_PORTAIL)
  })
})
