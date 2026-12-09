import { describe, it, expect, vi, beforeEach, afterAll } from "vitest"
import { NextRequest } from "next/server"

// L'envoi manuel de l'e-mail de bienvenue d'abonnement (`/api/emails/subscription`)
// — la VRAIE route, contre un faux Resend qui note ce qu'on lui confie (v455).
// Ce qu'elle promet : rien ne part sans le secret interne, ni sans destinataire
// et formule ; un refus de Resend n'est pas un succès.

const banc = vi.hoisted(() => {
  vi.stubEnv("CRON_SECRET", "secret-banc")
  vi.stubEnv("RESEND_API_KEY", "re_banc")
  return { envois: [] as Record<string, unknown>[], refus: false }
})
afterAll(() => { vi.unstubAllEnvs() })

vi.mock("resend", () => ({
  Resend: class {
    emails = {
      send: async (m: Record<string, unknown>) => {
        banc.envois.push(m)
        return banc.refus ? { data: null, error: { message: "refus" } } : { data: { id: "em_1" }, error: null }
      },
    }
  },
}))

import { POST } from "./route"

const appel = (corps: unknown, jeton: string | null = "secret-banc") =>
  POST(new NextRequest("https://qrowg.com/api/emails/subscription", {
    method: "POST",
    headers: jeton ? { "x-internal-token": jeton } : {},
    body: typeof corps === "string" ? corps : JSON.stringify(corps),
  }))

beforeEach(() => { banc.envois = []; banc.refus = false })

describe("e-mail de bienvenue d'abonnement (envoi manuel)", () => {
  it("avec le secret : l'e-mail part au destinataire, avec un sujet, du HTML et une version texte", async () => {
    const r = await appel({ email: "client@exemple.fr", name: "Ana", plan: "starter", billing: "monthly" })
    expect(r.status).toBe(200)
    expect(await r.json()).toEqual({ success: true, id: "em_1" })
    expect(banc.envois).toHaveLength(1)
    const m = banc.envois[0]
    expect(m.to).toBe("client@exemple.fr")
    expect(typeof m.subject).toBe("string")
    expect(String(m.html)).toContain("<")
    expect(String(m.text).length).toBeGreaterThan(0)
  })

  it("sans le secret, ou avec un faux : 401, rien ne part", async () => {
    expect((await appel({ email: "a@b.fr", plan: "starter" }, null)).status).toBe(401)
    expect((await appel({ email: "a@b.fr", plan: "starter" }, "secret-banX")).status).toBe(401)
    expect(banc.envois).toEqual([])
  })

  it("sans adresse ou sans formule, ou corps illisible : 400, rien ne part", async () => {
    for (const c of [{ plan: "starter" }, { email: "pas-une-adresse", plan: "starter" }, { email: "a@b.fr" }, "pas du json"]) {
      expect((await appel(c)).status, JSON.stringify(c)).toBe(400)
    }
    expect(banc.envois).toEqual([])
  })

  it("Resend refuse : 502, pas un succès", async () => {
    banc.refus = true
    expect((await appel({ email: "a@b.fr", plan: "starter" })).status).toBe(502)
  })
})
