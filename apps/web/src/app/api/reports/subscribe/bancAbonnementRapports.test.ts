import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

// Vague 4 pt 7 — la route d'abonnement aux rapports, jouée (elle n'était que
// citée dans reglagesNotifications.test.ts). Elle décide à quelle adresse un
// e-mail signé QRowg partira chaque semaine : c'est une porte d'envoi.
//
// Défauts trouvés en la jouant (13 déc.) :
//  - sans `enabled` dans le corps, le contrôle du plan était sauté et la base
//    posait son défaut (true) : un compte gratuit s'abonnait en l'omettant ;
//  - l'adresse venait de `profiles.email`, que l'utilisateur peut réécrire ;
//  - un corps illisible répondait 500.

const banc = vi.hoisted(() => ({
  utilisateur: null as null | { id: string; email?: string },
  base: {} as Record<string, Record<string, any>[]>,
}))

function requete(table: string) {
  const filtres: [string, unknown][] = []
  let op: "select" | "upsert" = "select", charge: Record<string, any> = {}, conflit = ""
  const t = () => (banc.base[table] ??= [])
  const executer = () => {
    if (op === "upsert") {
      const cles = conflit.split(",")
      const ex = t().find(l => cles.every(c => l[c] === charge[c]))
      // Défaut de la vraie colonne : `enabled boolean not null default true`.
      const ligne = ex ? Object.assign(ex, charge) : (t().push({ id: `r${t().length + 1}`, enabled: true, ...charge }), t()[t().length - 1])
      return { data: [{ ...ligne }], error: null }
    }
    return { data: t().filter(l => filtres.every(([c, v]) => l[c] === v)).map(l => ({ ...l })), error: null }
  }
  const une = async () => { const r = executer(); return { ...r, data: r.data?.[0] ?? null } }
  const q: any = {
    select() { return q },
    upsert(p: Record<string, any>, o?: { onConflict?: string }) {
      op = "upsert"; conflit = o?.onConflict ?? "id"
      // Comme PostgREST : une clé absente du JSON n'est pas envoyée, la base pose son défaut.
      charge = JSON.parse(JSON.stringify(p)); return q
    },
    eq(c: string, v: unknown) { filtres.push([c, v]); return q },
    single: une, maybeSingle: une,
    then(ok: any, ko: any) { return Promise.resolve(executer()).then(ok, ko) },
  }
  return q
}
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({
    auth: { getUser: async () => ({ data: { user: banc.utilisateur }, error: null }) },
    from: (t: string) => requete(t),
  }),
}))

import { POST, GET } from "./route"

const poster = (corps: unknown) => POST(new NextRequest("https://qrowg.com/api/reports/subscribe", {
  method: "POST", body: typeof corps === "string" ? corps : JSON.stringify(corps), headers: { "content-type": "application/json" },
}))
const lignes = () => banc.base.report_subscriptions ?? []

beforeEach(() => {
  banc.utilisateur = { id: "u1", email: "connexion@commerce.fr" }
  // `profiles.email` réécrit par l'utilisateur : la route ne doit pas le suivre.
  banc.base = { profiles: [{ id: "u1", plan: "pro", email: "victime@ailleurs.fr" }], report_subscriptions: [] }
  vi.spyOn(console, "error").mockImplementation(() => {})
})

describe("POST /api/reports/subscribe", () => {
  it("sans session : 401, rien d'écrit", async () => {
    banc.utilisateur = null
    expect((await poster({ frequency: "weekly", enabled: true })).status).toBe(401)
    expect(lignes()).toEqual([])
  })

  it("l'adresse est celle de la connexion — ni celle du corps, ni celle du profil", async () => {
    const r = await poster({ frequency: "weekly", enabled: true, email: "autre@ailleurs.fr" })
    expect(r.status).toBe(200)
    expect(lignes()).toHaveLength(1)
    expect(lignes()[0]).toMatchObject({ user_id: "u1", email: "connexion@commerce.fr", frequency: "weekly", enabled: true })
  })

  it("un compte dont le plan n'inclut pas les rapports : 403, rien d'écrit", async () => {
    banc.base.profiles[0].plan = "free"
    const r = await poster({ frequency: "weekly", enabled: true })
    expect(r.status).toBe(403)
    expect((await r.json()).error).toMatch(/inclus dès la formule/)
    expect(lignes()).toEqual([])
  })

  it("…et il ne s'abonne pas non plus en omettant `enabled` (la base poserait true)", async () => {
    banc.base.profiles[0].plan = "free"
    for (const corps of [{ frequency: "weekly" }, { frequency: "weekly", enabled: "oui" }, { frequency: "weekly", enabled: 1 }]) {
      expect((await poster(corps)).status, JSON.stringify(corps)).toBe(400)
    }
    expect(lignes()).toEqual([])
  })

  it("se désabonner reste permis sans le plan", async () => {
    banc.base.profiles[0].plan = "free"
    banc.base.report_subscriptions.push({ id: "r1", user_id: "u1", email: "connexion@commerce.fr", frequency: "weekly", enabled: true })
    expect((await poster({ frequency: "weekly", enabled: false })).status).toBe(200)
    expect(lignes()).toHaveLength(1)
    expect(lignes()[0].enabled).toBe(false)
  })

  it("une fréquence inconnue ou un corps illisible : 400, pas 500", async () => {
    expect((await poster({ frequency: "daily", enabled: true })).status).toBe(400)
    expect((await poster("{pas du json")).status).toBe(400)
    expect(lignes()).toEqual([])
  })

  it("une ligne par fréquence : se réabonner met à jour, ne double pas", async () => {
    await poster({ frequency: "weekly", enabled: true })
    await poster({ frequency: "weekly", enabled: false })
    await poster({ frequency: "monthly", enabled: true })
    expect(lignes().map(l => [l.frequency, l.enabled])).toEqual([["weekly", false], ["monthly", true]])
  })
})

describe("GET /api/reports/subscribe", () => {
  it("ne rend que les abonnements du compte", async () => {
    banc.base.report_subscriptions.push(
      { id: "r1", user_id: "u1", frequency: "weekly", enabled: true, email: "connexion@commerce.fr" },
      { id: "r2", user_id: "u2", frequency: "weekly", enabled: true, email: "voisin@commerce.fr" },
    )
    const { subscriptions } = await (await GET(new NextRequest("https://qrowg.com/api/reports/subscribe"))).json()
    expect(subscriptions.map((s: { id: string }) => s.id)).toEqual(["r1"])
  })

  it("sans session : 401", async () => {
    banc.utilisateur = null
    expect((await GET(new NextRequest("https://qrowg.com/api/reports/subscribe"))).status).toBe(401)
  })
})
