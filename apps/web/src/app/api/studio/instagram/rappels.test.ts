import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { createHmac } from "crypto"

// Les deux rappels de Meta, joués sur les vraies routes (v544). La base est un
// témoin : on vérifie surtout qu'elle n'est JAMAIS touchée sans signature, et
// que tout reste fermé tant que la publication directe est éteinte.

vi.mock("server-only", () => ({}))
vi.mock("@/lib/erreursProd", () => ({ signalerErreur: async () => "comptee" }))
vi.mock("@/lib/emailFrom", () => ({ EMAIL_FROM: "QRowg <test@example.com>" }))
vi.mock("@/lib/rateLimit", () => ({ rateLimit: async () => true, ipOf: () => "ip" }))
const touchee: string[] = []
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      const q: any = { select: () => q, update: () => q, delete: () => { touchee.push(`${table}:delete`); return q }, eq: () => q, neq: () => q,
        then: (ok: (r: any) => void) => { touchee.push(table); ok({ data: [{ user_id: "u1" }], error: null }) } }
      return q
    },
  }),
}))

import { POST as retrait } from "./retrait/route"
import { POST as suppression } from "./suppression/route"

const signer = (secret: string) => {
  const corps = Buffer.from(JSON.stringify({ algorithm: "HMAC-SHA256", issued_at: Math.floor(Date.now() / 1000), user_id: "17841400000000017" })).toString("base64url")
  return `${createHmac("sha256", secret).update(corps).digest("base64url")}.${corps}`
}
const appel = (chemin: string, signee?: string) => {
  const corps = new URLSearchParams(signee ? { signed_request: signee } : {})
  return new Request(`https://qrowg.test/api/studio/instagram/${chemin}`, { method: "POST", body: corps, headers: { "content-type": "application/x-www-form-urlencoded" } })
}
const ouvrir = () => { vi.stubEnv("STUDIO_PUBLICATION", "1"); vi.stubEnv("INSTAGRAM_APP_ID", "app"); vi.stubEnv("INSTAGRAM_APP_SECRET", "secret-app"); vi.stubEnv("STUDIO_SECRET", "secret-studio"); vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://qrowg.test") }

beforeEach(() => { touchee.length = 0; vi.stubEnv("STUDIO_PUBLICATION", ""); vi.stubEnv("META_APP_SECRET", "") })
afterEach(() => vi.unstubAllEnvs())

describe("les rappels de Meta", () => {
  it("éteints : 404, même avec une demande bien signée, et la base n'est pas touchée", async () => {
    vi.stubEnv("INSTAGRAM_APP_SECRET", "secret-app"); vi.stubEnv("STUDIO_SECRET", "secret-studio"); vi.stubEnv("INSTAGRAM_APP_ID", "app")
    expect((await retrait(appel("retrait", signer("secret-app")))).status).toBe(404)
    expect((await suppression(appel("suppression", signer("secret-app")))).status).toBe(404)
    expect(touchee).toEqual([])
  })
  it("ouverts, sans signature ou avec celle d'un autre : 400, et la base n'est pas touchée", async () => {
    ouvrir()
    for (const s of [undefined, "abc", signer("pirate")]) {
      expect((await retrait(appel("retrait", s))).status).toBe(400)
      expect((await suppression(appel("suppression", s))).status).toBe(400)
    }
    expect(touchee).toEqual([])
  })
  it("le retrait bien signé efface le jeton", async () => {
    ouvrir()
    const r = await retrait(appel("retrait", signer("secret-app")))
    expect(r.status).toBe(200)
    expect(touchee).toContain("studio_comptes_sociaux:delete")
    expect(touchee).not.toContain("studio_publications")
  })
  it("la suppression bien signée rend l'adresse de suivi et un code, sans rien dire du compte", async () => {
    ouvrir()
    const r = await suppression(appel("suppression", signer("secret-app")))
    expect(r.status).toBe(200)
    const j = await r.json()
    expect(j.url).toBe("https://qrowg.test/privacy#instagram")
    expect(j.confirmation_code).toMatch(/^[0-9a-f]{20}$/)
    expect(JSON.stringify(j)).not.toContain("17841400000000017")
    expect(touchee).toContain("studio_publications")
    expect(touchee).toContain("studio_comptes_sociaux:delete")
  })
  it("le secret de l'application Meta, s'il est posé, signe aussi", async () => {
    ouvrir(); vi.stubEnv("META_APP_SECRET", "secret-meta")
    expect((await retrait(appel("retrait", signer("secret-meta")))).status).toBe(200)
  })
})
