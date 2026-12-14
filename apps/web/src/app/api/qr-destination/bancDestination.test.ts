import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

// La destination d'un QR imprimé — la VRAIE route (changer, rétablir, revenir à
// sa page), contre une fausse base qui filtre, et qui peut ignorer une écriture
// comme le fait la RLS : zéro ligne, aucune erreur (v507).
//
// En la jouant : « revenir à sa page » répondait toujours « c'est fait ». Le QR
// collé sur la table continuait de mener ailleurs, et l'écran disait l'inverse.

const banc = vi.hoisted(() => ({
  session: null as null | { id: string },
  base: {} as Record<string, Record<string, any>[]>,
  ecriture: "ok" as "ok" | "ignorée" | "refusée",
}))

function requete(table: string) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  let charge: Record<string, any> | null = null
  const executer = () => {
    const ls = (banc.base[table] ?? []).filter(l => filtres.every(f => f(l)))
    if (!charge) return { data: ls.map(l => ({ ...l })), error: null }
    if (banc.ecriture === "refusée") return { data: null, error: { message: "refusé" } }
    if (banc.ecriture === "ignorée") return { data: [], error: null }
    ls.forEach(l => Object.assign(l, charge))
    return { data: ls.map(l => ({ ...l })), error: null }
  }
  // PostgREST : `.single()` sur zéro ligne est une erreur ; `.maybeSingle()`, non.
  const une = (stricte: boolean) => async () => {
    const r = executer(), l = r.data?.[0] ?? null
    return { data: l, error: r.error ?? (stricte && !l ? { code: "PGRST116", message: "aucune ligne" } : null) }
  }
  const q: any = {
    select() { return q },
    update(p: Record<string, any>) { charge = p; return q },
    eq(c: string, v: unknown) { filtres.push(l => l[c] === v); return q },
    single: une(true), maybeSingle: une(false),
    then(ok: any, ko: any) { return Promise.resolve(executer()).then(ok, ko) },
  }
  return q
}
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({ auth: { getUser: async () => ({ data: { user: banc.session } }) }, from: (t: string) => requete(t) }),
}))

import { POST, PATCH, DELETE } from "./route"

const MOI = "u_moi", QR = "qr_1", PAGE = "p_1"
const AILLEURS = { type: "url", value: "https://ailleurs.fr", url: "https://ailleurs.fr", label: null }
const appel = async (m: "POST" | "PATCH" | "DELETE", corps: unknown) => {
  const r = await { POST, PATCH, DELETE }[m](new NextRequest("https://qrowg.com/api/qr-destination", { method: m, body: JSON.stringify(corps) }))
  return { statut: r.status, corps: await r.json() }
}
const qr = () => banc.base.qr_codes[0]

beforeEach(() => {
  banc.session = { id: MOI }
  banc.ecriture = "ok"
  banc.base = {
    qr_codes: [{ id: QR, user_id: MOI, page_id: PAGE, dest_override: AILLEURS, dest_history: [] }],
    pages: [{ id: PAGE, user_id: MOI, title: "Ma page" }, { id: "22222222-2222-4222-8222-222222222222", user_id: "u_autre", title: "Sa page" }],
  }
  vi.spyOn(console, "error").mockImplementation(() => {})
})

describe("revenir à sa page", () => {
  it("la redirection part, et reste dans l'historique", async () => {
    expect((await appel("DELETE", { qr_id: QR })).statut).toBe(200)
    expect(qr()).toMatchObject({ dest_override: null, dest_history: [AILLEURS] })
  })

  it("la base refuse ou ignore l'écriture : jamais « c'est fait »", async () => {
    for (const [etat, statut] of [["refusée", 500], ["ignorée", 404]] as const) {
      banc.ecriture = etat
      const r = await appel("DELETE", { qr_id: QR })
      expect(r.statut, etat).toBe(statut)
      expect(r.corps.error, etat).toContain("n'a pas pu être retirée")
      expect(qr().dest_override, etat).toEqual(AILLEURS)
    }
  })

  it("le QR d'un autre : introuvable", async () => {
    banc.session = { id: "u_autre" }
    expect((await appel("DELETE", { qr_id: QR })).statut).toBe(404)
    expect(qr().dest_override).toEqual(AILLEURS)
  })
})

describe("changer et rétablir", () => {
  it("changer range l'ancienne destination ; une écriture ignorée n'est pas annoncée", async () => {
    expect((await appel("POST", { qr_id: QR, type: "url", value: "https://menu.fr" })).statut).toBe(200)
    expect(qr().dest_override).toMatchObject({ type: "url", value: "https://menu.fr" })
    expect(qr().dest_history).toEqual([AILLEURS])
    banc.ecriture = "ignorée"
    expect((await appel("POST", { qr_id: QR, type: "url", value: "https://autre.fr" })).statut).toBeGreaterThanOrEqual(400)
  })

  it("jamais vers la page d'un autre compte", async () => {
    expect((await appel("POST", { qr_id: QR, type: "page", value: "22222222-2222-4222-8222-222222222222" })).statut).toBe(404)
    expect(qr().dest_override).toEqual(AILLEURS)
  })

  it("rétablir une entrée échange les deux ; une écriture refusée ou ignorée se dit", async () => {
    const menu = { type: "url", value: "https://menu.fr", url: "https://menu.fr", label: null }
    qr().dest_history = [menu]
    for (const [etat, statut] of [["refusée", 500], ["ignorée", 404]] as const) {
      banc.ecriture = etat
      expect((await appel("PATCH", { qr_id: QR, index: 0 })).statut, etat).toBe(statut)
    }
    banc.ecriture = "ok"
    expect((await appel("PATCH", { qr_id: QR, index: 0 })).statut).toBe(200)
    expect(qr()).toMatchObject({ dest_override: menu, dest_history: [AILLEURS] })
  })
})
