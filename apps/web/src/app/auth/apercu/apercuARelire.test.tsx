// L10 — la page de l'aperçu à relire : les refus en clair, puis la planche de l'annonce.

import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"

const P = "3f1c2b4a-0000-4000-8000-0000000000aa"
const lecture = vi.hoisted(() => ({ projet: null as Record<string, unknown> | null, plan: "business" }))
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("@/lib/studio/socle", () => ({ signaler: vi.fn(async () => {}) }))
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: (t: string) => {
  const q: Record<string, unknown> = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: t === "studio_projets" ? lecture.projet : { plan: lecture.plan }, error: null }) }
  return q
} }) }))

import PageApercu from "./page"
import { lienDApercu } from "@/lib/studio/apercuPartage"

const ouvrir = async (q: Record<string, string>) => renderToStaticMarkup(await PageApercu({ searchParams: Promise.resolve(q) })).replace(/&#x27;/g, "'")
const params = (url: string) => Object.fromEntries(new URL(url).searchParams)

beforeEach(() => { process.env.STUDIO_SECRET = "secret-de-test"; lecture.projet = null; lecture.plan = "business" })

describe("L10 — la page", () => {
  it("lien invalide ou périmé : dit tel quel", async () => {
    expect(await ouvrir({})).toMatch(/Lien d.aperçu invalide/)
    const vieux = params(lienDApercu("https://x.test", P, "secret-de-test", Date.now() - 8 * 86_400_000)!)
    expect(await ouvrir(vieux)).toMatch(/Ce lien a expiré/)
  })
  it("annonce supprimée ou formule sans Studio : plus disponible", async () => {
    const q = params(lienDApercu("https://x.test", P, "secret-de-test", Date.now())!)
    expect(await ouvrir(q)).toMatch(/n.est plus disponible/)
    lecture.projet = { id: P, user_id: "u1", usage: "soiree", faits: { titre: "Nuit Flamenco", date: "2026-12-31" }, modele_id: "encadree-soiree", identite: null, retouches: null, a_confirmer: [] }
    lecture.plan = "free"
    expect(await ouvrir(q)).toMatch(/n.est plus disponible/)
  })
  it("valable : le titre de l'annonce, « Pas encore publié », et la date de fin du lien", async () => {
    lecture.projet = { id: P, user_id: "u1", usage: "soiree", faits: { titre: "Nuit Flamenco", date: "2026-12-31", nom: "Le Comptoir" }, modele_id: "encadree-soiree", identite: { nom: "Le Comptoir" }, retouches: null, a_confirmer: [] }
    const html = await ouvrir(params(lienDApercu("https://x.test", P, "secret-de-test", Date.now())!))
    expect(html).toMatch(/Aperçu à relire · Le Comptoir/)
    expect(html).toMatch(/Nuit Flamenco/)
    expect(html).toMatch(/Pas encore publié/)
    expect(html).toMatch(/valable jusqu.au/)
  })
})
