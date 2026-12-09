import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

// Statistiques détaillées d'un lien dynamique (`/api/qr-instant/stats`) — la
// VRAIE route, contre une fausse base qui COUPE chaque réponse à 1 000 lignes,
// comme le plafond « Max rows » du projet (v453).
//
// En la jouant : `.limit(5000)` ne passait pas ce plafond. Au-delà de 1 000
// scans en 30 jours, les jours les plus anciens disparaissaient sans un mot et
// le total affiché était faux.

const PLAFOND = 1000
const banc = vi.hoisted(() => ({
  user: "moi" as string | null,
  plan: "pro",
  scans: [] as { id: number; instant_qr_id: string; user_id: string; scanned_at: string; device: string; country: string }[],
  panne: false,
}))

function requete(table: string) {
  const filtres: ((l: any) => boolean)[] = []
  let ordre: [string, boolean][] = [], borne: [number, number] | null = null
  const lignes = () => {
    const src: any[] = table === "profiles" ? [{ id: "moi", plan: banc.plan }, { id: "autre", plan: "free" }] : banc.scans
    let v = src.filter(l => filtres.every(f => f(l)))
    v = [...v].sort((a, b) => { for (const [c, asc] of ordre) { if (a[c] !== b[c]) return (a[c] < b[c] ? -1 : 1) * (asc ? 1 : -1) } return 0 })
    const [de, a] = borne ?? [0, Infinity]
    return v.slice(de, Math.min(a + 1, de + PLAFOND))        // le plafond du projet
  }
  const q: any = {
    select: () => q,
    eq: (c: string, val: unknown) => { filtres.push(l => l[c] === val); return q },
    gte: (c: string, val: string) => { filtres.push(l => l[c] >= val); return q },
    order: (c: string, o?: { ascending?: boolean }) => { ordre.push([c, o?.ascending !== false]); return q },
    range: (de: number, a: number) => { borne = [de, a]; return q },
    limit: (n: number) => { borne = [0, n - 1]; return q },
    single: async () => ({ data: lignes()[0] ?? null, error: null }),
    then: (res: (r: unknown) => void) => res(banc.panne ? { data: null, error: { message: "panne" } } : { data: lignes(), error: null }),
  }
  return q
}

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({
    auth: { getUser: async () => ({ data: { user: banc.user ? { id: banc.user } : null } }) },
    from: (t: string) => requete(t),
  }),
}))

import { GET } from "./route"

const appel = (id = "qr1") => GET(new NextRequest(`https://qrowg.com/api/qr-instant/stats?id=${id}`))
const JOUR = 86400000

/** n scans, répartis sur les `jours` derniers jours (le plus ancien d'abord). */
function scans(n: number, jours: number, o: Partial<{ qr: string; user: string }> = {}) {
  const maintenant = Date.now()
  return Array.from({ length: n }, (_, i) => ({
    id: banc.scans.length + i + 1, instant_qr_id: o.qr ?? "qr1", user_id: o.user ?? "moi",
    scanned_at: new Date(maintenant - (jours - 0.5) * JOUR + (i * (jours - 1) * JOUR) / n).toISOString(),
    device: i % 2 ? "mobile" : "desktop", country: "FR",
  }))
}

beforeEach(() => { banc.user = "moi"; banc.plan = "pro"; banc.scans = []; banc.panne = false })

describe("statistiques détaillées d'un lien", () => {
  it("2 500 scans en 30 jours : tous comptés, malgré le plafond de 1 000 par réponse", async () => {
    banc.scans = scans(2500, 30)
    const r = await (await appel()).json()
    expect(r.detailed).toBe(true)
    expect(r.total).toBe(2500)
  })

  it("seuls CE lien et SES scans comptent", async () => {
    banc.scans = [...scans(30, 10), ...scans(7, 10, { qr: "qr2" }), ...scans(5, 10, { user: "autre" })]
    const r = await (await appel()).json()
    expect(r.total).toBe(30)
  })

  it("une lecture qui échoue ne s'affiche pas comme « 0 scan »", async () => {
    banc.scans = scans(10, 5); banc.panne = true
    const r = await appel()
    expect(r.status).toBe(503)
  })

  it("formule sans statistiques détaillées : on le dit, sans rien lire", async () => {
    banc.plan = "free"; banc.scans = scans(10, 5)
    expect(await (await appel()).json()).toEqual({ detailed: false })
  })

  it("sans session : 401 ; sans id : 400", async () => {
    expect((await appel("")).status).toBe(400)
    banc.user = null
    expect((await appel()).status).toBe(401)
  })
})
