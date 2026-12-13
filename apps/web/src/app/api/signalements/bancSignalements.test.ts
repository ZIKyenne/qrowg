import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

// Vague 2, point 6 — « Signaler ce contenu », joué sur les VRAIES routes :
// le dépôt public (/api/signalements) et la modération (/api/admin/signalements),
// contre une fausse base qui retient les écritures.

const banc = vi.hoisted(() => {
  process.env.ADMIN_EMAILS = "admin@qrowg.com"
  process.env.RESEND_API_KEY = "re_banc"
  process.env.NEXT_PUBLIC_APP_URL = "https://qrowg.com"
  return {
    base: {} as Record<string, Record<string, any>[]>,
    session: null as null | { id: string; email: string },
    debitRefuse: new Set<string>(),
    debits: [] as [string, number, number][],
    pannes: new Set<string>(),          // « table.op » refusées
    absentes: new Set<string>(),        // tables pas encore créées
    envois: [] as { to: string[]; subject: string; html: string }[],
    oublies: [] as string[],
    revalides: [] as string[],
  }
})

function requete(table: string) {
  const filtres: [string, unknown][] = []
  let op: "select" | "insert" | "update" = "select", charge: any = null, retour = false
  const t = () => (banc.base[table] ??= [])
  const executer = () => {
    if (banc.absentes.has(table)) return { data: null, error: { code: "42P01", message: `relation ${table} does not exist` } }
    if (banc.pannes.has(`${table}.${op}`)) return { data: null, error: { code: "XX000", message: "panne" } }
    if (op === "insert") { t().push({ id: `s_${t().length + 1}`, statut: "nouveau", cree_le: "2026-12-13T10:00:00Z", ...charge }); return { data: null, error: null } }
    const ls = t().filter(l => filtres.every(([c, v]) => l[c] === v))
    if (op === "update") { ls.forEach(l => Object.assign(l, charge)); return { data: retour ? ls.map(l => ({ id: l.id })) : null, error: null } }
    return { data: ls.map(l => ({ ...l })), error: null }
  }
  const une = async () => { const r = executer(); return { ...r, data: r.data?.[0] ?? null } }
  const q: any = {
    select() { if (op !== "select") retour = true; return q },
    insert(p: any) { op = "insert"; charge = p; return q },
    update(p: any) { op = "update"; charge = p; return q },
    eq(c: string, v: unknown) { filtres.push([c, v]); return q },
    order() { return q }, limit() { return q },
    maybeSingle: une, single: une,
    then(ok: any, ko: any) { return Promise.resolve(executer()).then(ok, ko) },
  }
  return q
}

vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({ from: (t: string) => requete(t) }),
  createServerSupabaseClient: async () => ({ auth: { getUser: async () => ({ data: { user: banc.session } }) } }),
}))
vi.mock("@/lib/rateLimit", () => ({
  rateLimit: async (cle: string, n: number, ms: number) => { banc.debits.push([cle, n, ms]); return !banc.debitRefuse.has(cle.split(":")[0] + ":" + (cle.split(":")[1] === "total" ? "total" : "ip")) },
  ipOf: () => "1.2.3.4",
}))
vi.mock("@/lib/appelQuiNAttendPas", () => ({
  fetchBorne: async (_u: string, init: any) => { const m = JSON.parse(init.body); banc.envois.push({ to: m.to, subject: m.subject, html: m.html }); return new Response("{}", { status: 200 }) },
}))
vi.mock("@/lib/derniereDestination", () => ({ oublierDestination: async (c: string) => { banc.oublies.push(c) } }))
vi.mock("next/cache", () => ({ revalidatePath: (p: string) => { banc.revalides.push(p) } }))

import { POST as deposer } from "./route"
import { GET as lister, POST as moderer } from "../admin/signalements/route"

const poster = (corps: unknown) => deposer(new NextRequest("https://qrowg.com/api/signalements", {
  method: "POST", headers: { "content-type": "application/json" }, body: typeof corps === "string" ? corps : JSON.stringify(corps),
}))
const agir = (corps: unknown) => moderer(new NextRequest("https://qrowg.com/api/admin/signalements", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corps),
}))
const signalements = () => banc.base.signalements ?? []
const ID = (n: number) => `00000000-0000-4000-8000-00000000000${n}`
const ADMIN = { id: "u_admin", email: "admin@qrowg.com" }

beforeEach(() => {
  banc.session = null
  banc.debitRefuse = new Set(); banc.debits = []; banc.pannes = new Set(); banc.absentes = new Set()
  banc.envois = []; banc.oublies = []; banc.revalides = []
  banc.base = {
    pages: [{ id: "p1", slug: "fausse-banque", status: "published" }, { id: "p2", slug: "le-comptoir", status: "published" }],
    qr_codes: [{ id: "q1", short_code: "table-4" }],
    instant_qrs: [{ id: "i1", short_code: "promo" }],
    signalements: [],
  }
})

describe("déposer un signalement", () => {
  it("une page qui existe : enregistré, et les administrateurs sont prévenus — URGENT pour un hameçonnage", async () => {
    const r = await poster({ cible: "page", reference: "fausse-banque", motif: "hameconnage", details: "Demande mon code de carte", contact: "temoin@exemple.fr" })
    expect(r.status).toBe(201)
    expect(signalements()).toHaveLength(1)
    expect(signalements()[0]).toMatchObject({ cible: "page", reference: "fausse-banque", motif: "hameconnage", details: "Demande mon code de carte", contact: "temoin@exemple.fr" })
    expect(banc.envois).toHaveLength(1)
    expect(banc.envois[0].to).toEqual(["admin@qrowg.com"])
    expect(banc.envois[0].subject).toMatch(/^URGENT/)
    expect(banc.envois[0].html).toContain("https://qrowg.com/fausse-banque")
    expect(banc.envois[0].html).toContain("/dashboard/signalements")
  })

  it("un QR de page ou un QR de lien se signalent aussi", async () => {
    expect((await poster({ cible: "qr", reference: "table-4", motif: "autre", details: "Mène ailleurs" })).status).toBe(201)
    expect((await poster({ cible: "qr", reference: "promo", motif: "arnaque" })).status).toBe(201)
    expect(signalements().map(s => s.reference)).toEqual(["table-4", "promo"])
  })

  it("ce qui n'existe pas ici : 404, rien d'écrit, personne de prévenu (pas un relais de spam)", async () => {
    expect((await poster({ cible: "page", reference: "nulle-part", motif: "arnaque" })).status).toBe(404)
    expect((await poster({ cible: "qr", reference: "inconnu", motif: "arnaque" })).status).toBe(404)
    expect(signalements()).toEqual([])
    expect(banc.envois).toEqual([])
  })

  it("corps illisible, cible ou motif inconnus, « autre » sans détail : 400, rien d'écrit", async () => {
    for (const corps of ["{pas du json", { cible: "page", reference: "fausse-banque" }, { cible: "site", reference: "x", motif: "arnaque" },
      { cible: "page", reference: "../etc", motif: "arnaque" }, { cible: "page", reference: "fausse-banque", motif: "autre" }]) {
      expect((await poster(corps)).status, JSON.stringify(corps)).toBe(400)
    }
    expect(signalements()).toEqual([])
  })

  it("débit borné par adresse et au total : 429, rien d'écrit", async () => {
    banc.debitRefuse.add("signalement:ip")
    expect((await poster({ cible: "page", reference: "fausse-banque", motif: "arnaque" })).status).toBe(429)
    banc.debitRefuse = new Set(["signalement:total"])
    expect((await poster({ cible: "page", reference: "fausse-banque", motif: "arnaque" })).status).toBe(429)
    expect(signalements()).toEqual([])
  })

  it("les bornes elles-mêmes : 5 par adresse en 10 min, 100 en tout par heure", async () => {
    await poster({ cible: "page", reference: "fausse-banque", motif: "arnaque" })
    expect(banc.debits.filter(([c]) => c.startsWith("signalement:"))).toEqual([
      ["signalement:1.2.3.4", 5, 10 * 60_000],
      ["signalement:total", 100, 60 * 60_000],
    ])
  })

  it("table pas encore créée (migration à venir) : le signalement part quand même aux administrateurs", async () => {
    banc.absentes.add("signalements")
    expect((await poster({ cible: "page", reference: "fausse-banque", motif: "arnaque" })).status).toBe(201)
    expect(banc.envois).toHaveLength(1)
  })

  it("une base qui refuse n'est pas « enregistré » : 503", async () => {
    banc.pannes.add("signalements.insert")
    expect((await poster({ cible: "page", reference: "fausse-banque", motif: "arnaque" })).status).toBe(503)
    banc.pannes = new Set(["pages.select"])
    expect((await poster({ cible: "page", reference: "fausse-banque", motif: "arnaque" })).status).toBe(503)
  })
})

describe("modérer", () => {
  const deposerTrois = () => {
    banc.base.signalements.push(
      { id: ID(1), cible: "page", reference: "fausse-banque", motif: "hameconnage", statut: "nouveau" },
      { id: ID(2), cible: "page", reference: "fausse-banque", motif: "arnaque", statut: "nouveau" },
      { id: ID(3), cible: "page", reference: "le-comptoir", motif: "autre", statut: "nouveau" },
    )
  }

  it("qui n'est pas administrateur : 404, la route n'avoue rien, rien ne bouge", async () => {
    deposerTrois()
    banc.session = { id: "u_x", email: "commercant@exemple.fr" }
    expect((await lister()).status).toBe(404)
    expect((await agir({ id: ID(1), action: "suspendre" })).status).toBe(404)
    banc.session = null
    expect((await agir({ id: ID(1), action: "suspendre" })).status).toBe(404)
    expect(banc.base.pages[0].suspendu_le).toBeUndefined()
  })

  it("suspendre une page : elle est suspendue, revalidée, et les signalements ouverts sur elle se ferment — pas les autres", async () => {
    deposerTrois(); banc.session = ADMIN
    const r = await agir({ id: ID(1), action: "suspendre" })
    expect(r.status).toBe(200)
    expect(banc.base.pages[0].suspendu_le).toBeTruthy()
    expect(banc.base.pages[1].suspendu_le).toBeUndefined()
    expect(banc.revalides).toEqual(["/fausse-banque"])
    expect(signalements().map(s => s.statut)).toEqual(["suspendu", "suspendu", "nouveau"])
  })

  it("suspendre un QR : le QR (ou le lien) est suspendu, et son secours de panne est oublié", async () => {
    banc.session = ADMIN
    banc.base.signalements.push({ id: ID(4), cible: "qr", reference: "promo", motif: "arnaque", statut: "nouveau" })
    expect((await agir({ id: ID(4), action: "suspendre" })).status).toBe(200)
    expect(banc.base.instant_qrs[0].suspendu_le).toBeTruthy()
    expect(banc.base.qr_codes[0].suspendu_le).toBeUndefined()
    expect(banc.oublies).toEqual(["promo"])
  })

  it("rétablir lève la suspension ; classer ne suspend rien", async () => {
    deposerTrois(); banc.session = ADMIN
    await agir({ id: ID(1), action: "suspendre" })
    expect((await agir({ id: ID(1), action: "retablir" })).status).toBe(200)
    expect(banc.base.pages[0].suspendu_le).toBeNull()
    expect(signalements().map(x => x.statut)).toEqual(["classe", "classe", "nouveau"])
    expect((await agir({ id: ID(3), action: "classer" })).status).toBe(200)
    expect(banc.base.pages[1].suspendu_le).toBeUndefined()
    expect(signalements()[2].statut).toBe("classe")
  })

  it("une décision déjà prise ne se rejoue pas : suspendre laisse un signalement classé, rétablir laisse un signalement arrivé depuis", async () => {
    deposerTrois(); banc.session = ADMIN
    banc.base.signalements[1].statut = "classe"
    await agir({ id: ID(1), action: "suspendre" })
    expect(signalements().map(x => x.statut)).toEqual(["suspendu", "classe", "nouveau"])
    banc.base.signalements.push({ id: ID(6), cible: "page", reference: "fausse-banque", motif: "arnaque", statut: "nouveau" })
    await agir({ id: ID(1), action: "retablir" })
    expect(signalements().map(x => x.statut)).toEqual(["classe", "classe", "nouveau", "nouveau"])
  })

  it("cible disparue : 409, et le signalement reste ouvert", async () => {
    banc.session = ADMIN
    banc.base.signalements.push({ id: ID(5), cible: "page", reference: "supprimee", motif: "arnaque", statut: "nouveau" })
    expect((await agir({ id: ID(5), action: "suspendre" })).status).toBe(409)
    expect(signalements()[0].statut).toBe("nouveau")
  })

  it("demande illisible : 400 ; signalement inconnu : 404", async () => {
    banc.session = ADMIN
    expect((await agir({ id: "pas-un-uuid", action: "suspendre" })).status).toBe(400)
    expect((await agir({ id: ID(1), action: "effacer" })).status).toBe(400)
    expect((await agir({ id: ID(9), action: "suspendre" })).status).toBe(404)
  })

  it("l'administrateur lit la liste", async () => {
    deposerTrois(); banc.session = ADMIN
    const r = await lister()
    expect(r.status).toBe(200)
    expect((await r.json()).signalements).toHaveLength(3)
  })
})
