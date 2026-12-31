import { describe, it, expect, vi, beforeEach, afterAll } from "vitest"
import { NextRequest } from "next/server"

// Le formulaire /contact — la VRAIE route. La question n'est pas « répond-elle
// 200 ? » (elle le faisait toujours) mais : le message est-il arrivé quelque part,
// et sinon, le visiteur le sait-il ?

const banc = vi.hoisted(() => ({
  envoyes: [] as { to: string; subject: string; html: string; replyTo?: string }[],
  resend: "ok" as "ok" | "refuse" | "leve",
  ranges: [] as Record<string, unknown>[],
  baseRefuse: false,
  limite: false,
  signales: [] as { message: string; lieu: string }[],
}))
vi.mock("resend", () => ({
  Resend: class { emails = { send: async (m: any) => {
    if (banc.resend === "leve") throw new Error("réseau coupé")
    if (banc.resend === "refuse") return { data: null, error: { message: "Invalid `reply_to` field" } }
    banc.envoyes.push(m); return { data: { id: "e1" }, error: null }
  } } },
}))
vi.mock("@/lib/erreursProd", () => ({ signalerErreur: async (e: any) => { banc.signales.push(e); return "comptee" } }))
vi.mock("@/lib/rateLimit", () => ({ rateLimit: async () => !banc.limite, ipOf: () => "203.0.113.9" }))
// La table n'est ouverte qu'à la clé de service : la session du visiteur y est refusée.
vi.mock("@/lib/supabase/server", () => {
  const client = (service: boolean) => ({ from: (t: string) => ({ insert: async (l: any) => {
    if (!service || banc.baseRefuse || t !== "contact_messages") return { error: { message: "new row violates row-level security policy" } }
    banc.ranges.push(l); return { error: null }
  } }) })
  return { createAdminClient: () => client(true), createServerSupabaseClient: async () => client(false) }
})

import { POST } from "./route"

const MESSAGE = { name: "Jeanne", email: "Jeanne@Exemple.fr", subject: "Support technique", message: "Bonjour, mon QR ne s'ouvre plus.", website: "" }
const envoyer = async (corps: unknown) => {
  const r = await POST(new NextRequest("https://qrowg.com/api/contact", { method: "POST", body: typeof corps === "string" ? corps : JSON.stringify(corps) }))
  return { statut: r.status, corps: await r.json() }
}

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "re_banc"); vi.stubEnv("CONTACT_EMAIL", "equipe@qrowg.com")
  Object.assign(banc, { envoyes: [], resend: "ok", ranges: [], baseRefuse: false, limite: false, signales: [] })
  vi.spyOn(console, "error").mockImplementation(() => {}); vi.spyOn(console, "warn").mockImplementation(() => {})
})
afterAll(() => { vi.unstubAllEnvs() })

describe("un message arrive, ou le visiteur le sait", () => {
  it("l'e-mail part : envoyé, et aucune copie des coordonnées n'est gardée en base", async () => {
    expect(await envoyer(MESSAGE)).toEqual({ statut: 200, corps: { success: true } })
    expect(banc.envoyes).toHaveLength(1)
    expect(banc.envoyes[0]).toMatchObject({ to: "equipe@qrowg.com", replyTo: "jeanne@exemple.fr", subject: "[Contact] Support technique" })
    expect(banc.envoyes[0].html).toContain("mon QR ne s&#39;ouvre plus")
    expect(banc.ranges).toEqual([])
  })

  for (const resend of ["refuse", "leve"] as const)
    it(`l'e-mail ne part pas (${resend}) : le message est rangé, sans adresse IP, et l'incident signalé`, async () => {
      banc.resend = resend
      expect((await envoyer(MESSAGE)).statut).toBe(200)
      expect(banc.ranges).toEqual([{ name: "Jeanne", email: "jeanne@exemple.fr", subject: "Support technique", message: MESSAGE.message }])
      expect(banc.signales).toHaveLength(1)
      expect(banc.signales[0].lieu).toBe("/api/contact")
    })

  it("ni l'e-mail ni la base : on ne dit pas « envoyé », on donne une autre porte", async () => {
    banc.resend = "refuse"; banc.baseRefuse = true
    const r = await envoyer(MESSAGE)
    expect(r.statut).toBe(502)
    expect(r.corps.success).toBeUndefined()
    expect(r.corps.error).toContain("qrowg.supp@gmail.com")
  })

  it("sans destinataire configuré : rangé aussi", async () => {
    vi.stubEnv("CONTACT_EMAIL", "")
    expect((await envoyer(MESSAGE)).statut).toBe(200)
    expect(banc.envoyes).toEqual([])
    expect(banc.ranges).toHaveLength(1)
  })
})

describe("ce qui est refusé, ou inerte", () => {
  it("champs absents, mal typés, trop courts ou trop longs : 400, rien ne part", async () => {
    for (const faux of [{ name: "J" }, { name: {} }, { email: "a, b@x.fr" }, { email: "a@b.fr?bcc=c@d.fr" }, { subject: "" }, { message: "court" }, { message: "m".repeat(2001) }, { message: 12 }])
      expect((await envoyer({ ...MESSAGE, ...faux })).statut, JSON.stringify(faux).slice(0, 40)).toBe(400)
    for (const illisible of ["{pas du json", "null", '"texte"']) expect((await envoyer(illisible)).statut).toBe(400)
    expect([...banc.envoyes, ...banc.ranges]).toEqual([])
  })

  it("trop de messages : 429 ; un robot (champ caché) : « ok », et rien ne part", async () => {
    expect(await envoyer({ ...MESSAGE, website: "http://spam" })).toEqual({ statut: 200, corps: { success: true } })
    banc.limite = true
    expect((await envoyer(MESSAGE)).statut).toBe(429)
    expect([...banc.envoyes, ...banc.ranges]).toEqual([])
  })

  it("ce que le visiteur tape n'est jamais du HTML, aperçu compris ; le sujet tient sur une ligne", async () => {
    const hostile = '</div><a href="http://mechant.tld">ici</a>'
    await envoyer({ ...MESSAGE, name: hostile, subject: "Aide\r\nBcc: pirate@y.fr", message: hostile + " bonjour" })
    expect(banc.envoyes[0].html).not.toContain('<a href="http://mechant.tld"')
    expect(banc.envoyes[0].subject).not.toMatch(/[\r\n]/)
  })
})
