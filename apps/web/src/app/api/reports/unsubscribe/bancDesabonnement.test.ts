import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

// Le désabonnement des rapports par e-mail — la VRAIE route, l'action de la page
// et le lien écrit dans l'e-mail, joués contre une fausse base (v452).
//
// En le jouant :
//  - un simple GET désabonnait : un antivirus de messagerie qui ouvre les liens
//    coupait le rapport sans que l'abonné ait rien demandé ;
//  - l'écriture n'était pas confirmée (« désabonné » sans le savoir) ;
//  - la confirmation menait à `/unsubscribed`, une page qui n'existe pas.

const banc = vi.hoisted(() => ({
  lignes: [] as { id: string; user_id: string; frequency: string; enabled: boolean }[],
  ecritureMuette: false,
  panne: false,
  ecritures: 0,
}))

const UTIL = "11111111-2222-4333-8444-555555555555"
const AUTRE = "99999999-2222-4333-8444-555555555555"

function requete() {
  const filtres: [string, unknown][] = []
  let maj: Record<string, unknown> | null = null
  const vues = () => banc.lignes.filter(l => filtres.every(([c, v]) => (l as any)[c] === v))
  const q: any = {
    select: () => q,
    update: (v: Record<string, unknown>) => { maj = v; return q },
    eq: (c: string, v: unknown) => { filtres.push([c, v]); return q },
    maybeSingle: async () => {
      if (banc.panne) return { data: null, error: { message: "panne" } }
      const v = vues(); return { data: v[0] ?? null, error: null }
    },
    then: (res: (r: unknown) => void) => {
      if (banc.panne) return res({ data: null, error: { message: "panne" } })
      if (maj) {
        const v = banc.ecritureMuette ? [] : vues()
        v.forEach(l => Object.assign(l, maj)); banc.ecritures += v.length
        return res({ data: v.map(l => ({ id: l.id })), error: null })
      }
      return res({ data: vues(), error: null })
    },
  }
  return q
}

vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: () => requete() }) }))
const redirigeVers: string[] = []
vi.mock("next/navigation", () => ({ redirect: (u: string) => { redirigeVers.push(u); throw new Error("NEXT_REDIRECT") } }))

import { GET, POST } from "./route"
import { confirmerDesabonnement } from "@/app/desabonnement/actions"
import { abonnementDuLien, lienDeLaPage, lienUnClic, lireLeLienDeDesabonnement } from "@/lib/desabonnementDuRapport"
import { jetonDeDesabonnement } from "@/lib/secretQuiSeCompare"

const jeton = (id = "sub-hebdo") => jetonDeDesabonnement(id)
const url = (o: Record<string, string>) => `https://qrowg.com/api/reports/unsubscribe?${new URLSearchParams(o)}`
const lien = (o: Partial<Record<"user" | "freq" | "token", string>> = {}) => ({ user: UTIL, freq: "weekly", token: jeton(), ...o })
const form = (o: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f }
const actif = () => banc.lignes.find(l => l.id === "sub-hebdo")!.enabled

beforeEach(() => {
  banc.lignes = [
    { id: "sub-hebdo", user_id: UTIL, frequency: "weekly", enabled: true },
    { id: "sub-mois", user_id: UTIL, frequency: "monthly", enabled: true },
    { id: "sub-autre", user_id: AUTRE, frequency: "weekly", enabled: true },
  ]
  banc.ecritureMuette = false; banc.panne = false; banc.ecritures = 0
  redirigeVers.length = 0
})

describe("ouvrir le lien ne désabonne pas", () => {
  it("GET (antivirus, aperçu de lien) : rien n'est écrit, on mène à la page qui confirme", async () => {
    const r = await GET(new NextRequest(url(lien())))
    expect(r.status).toBe(303)
    const cible = new URL(r.headers.get("location")!)
    expect(cible.pathname).toBe("/desabonnement")
    expect(Object.fromEntries(cible.searchParams)).toEqual(lien())
    expect(banc.ecritures).toBe(0)
    expect(actif()).toBe(true)
  })

  it("GET d'un lien incomplet : 400, rien d'écrit", async () => {
    const r = await GET(new NextRequest(url({ user: UTIL, freq: "weekly" })))
    expect(r.status).toBe(400)
    expect(banc.ecritures).toBe(0)
  })

  it("la page lit l'abonnement sans l'écrire", async () => {
    const v = await abonnementDuLien({ from: () => requete() }, lireLeLienDeDesabonnement(lien())!)
    expect(v).toEqual({ ok: true, id: "sub-hebdo", freq: "weekly", actif: true })
    expect(banc.ecritures).toBe(0)
  })
})

describe("le bouton de la page désabonne, et le dit juste", () => {
  it("coupe CE rapport-là, pas l'autre ni celui d'un autre compte", async () => {
    await expect(confirmerDesabonnement(form(lien()))).rejects.toThrow("NEXT_REDIRECT")
    expect(redirigeVers).toEqual(["/desabonnement?issue=fait&freq=weekly"])
    expect(banc.lignes.map(l => [l.id, l.enabled])).toEqual([["sub-hebdo", false], ["sub-mois", true], ["sub-autre", true]])
  })

  it("une écriture que la base ne confirme pas n'est pas annoncée faite", async () => {
    banc.ecritureMuette = true
    await expect(confirmerDesabonnement(form(lien()))).rejects.toThrow("NEXT_REDIRECT")
    expect(redirigeVers).toEqual(["/desabonnement?issue=panne&freq=weekly"])
  })

  it("une base en panne : « panne », jamais « fait »", async () => {
    banc.panne = true
    await expect(confirmerDesabonnement(form(lien()))).rejects.toThrow("NEXT_REDIRECT")
    expect(redirigeVers).toEqual(["/desabonnement?issue=panne&freq=weekly"])
  })

  it("déjà désabonné : « deja », sans réécrire", async () => {
    banc.lignes[0].enabled = false
    await expect(confirmerDesabonnement(form(lien()))).rejects.toThrow("NEXT_REDIRECT")
    expect(redirigeVers).toEqual(["/desabonnement?issue=deja&freq=weekly"])
    expect(banc.ecritures).toBe(0)
  })

  it("le jeton d'un abonnement n'ouvre pas celui d'un autre compte", async () => {
    await expect(confirmerDesabonnement(form(lien({ user: AUTRE })))).rejects.toThrow("NEXT_REDIRECT")
    expect(redirigeVers[0]).toMatch(/^\/desabonnement\?issue=introuvable/)
    expect(banc.lignes.every(l => l.enabled)).toBe(true)
  })

  it("ni l'hebdomadaire celui du mois", async () => {
    await expect(confirmerDesabonnement(form(lien({ freq: "monthly" })))).rejects.toThrow("NEXT_REDIRECT")
    expect(redirigeVers[0]).toMatch(/issue=introuvable/)
    expect(banc.lignes.every(l => l.enabled)).toBe(true)
  })

  it("un formulaire trafiqué (fréquence inconnue, identifiant non UUID) n'atteint pas la base", async () => {
    for (const o of [lien({ freq: "daily" }), lien({ user: "x' or 1=1" }), lien({ token: "" })]) {
      await expect(confirmerDesabonnement(form(o))).rejects.toThrow("NEXT_REDIRECT")
    }
    expect(redirigeVers).toEqual(Array(3).fill("/desabonnement?issue=introuvable"))
    expect(banc.ecritures).toBe(0)
  })
})

describe("désabonnement « un clic » des messageries (RFC 8058)", () => {
  const post = (o: Record<string, string>) => POST(new NextRequest(url(o), { method: "POST", body: "List-Unsubscribe=One-Click", headers: { "content-type": "application/x-www-form-urlencoded" } }))

  it("POST avec le bon jeton : coupé, 200", async () => {
    const r = await post(lien())
    expect(r.status).toBe(200)
    expect(actif()).toBe(false)
  })

  it("POST avec un faux jeton : 404, rien d'écrit", async () => {
    const r = await post(lien({ token: "faux" }))
    expect(r.status).toBe(404)
    expect(banc.ecritures).toBe(0)
  })

  it("POST dont l'écriture n'est pas confirmée : 500, pas « Désabonné »", async () => {
    banc.ecritureMuette = true
    const r = await post(lien())
    expect(r.status).toBe(500)
  })
})

describe("les liens écrits dans l'e-mail", () => {
  it("le lien visible mène à la page ; l'en-tête « un clic » à la route ; tous deux se relisent", () => {
    const page = new URL(lienDeLaPage("https://qrowg.com", UTIL, "weekly", jeton()))
    const unClic = new URL(lienUnClic("https://qrowg.com", UTIL, "weekly", jeton()))
    expect(page.pathname).toBe("/desabonnement")
    expect(unClic.pathname).toBe("/api/reports/unsubscribe")
    for (const u of [page, unClic]) expect(lireLeLienDeDesabonnement(Object.fromEntries(u.searchParams))).toEqual(lien())
  })

  it("l'envoi des rapports pose les deux en-têtes et ne pointe plus vers une page absente", async () => {
    const { readFileSync } = await import("node:fs")
    const src = readFileSync(new URL("../send/route.ts", import.meta.url), "utf8")
    expect(src).toContain('"List-Unsubscribe-Post": "List-Unsubscribe=One-Click"')
    expect(src).toMatch(/lienDeLaPage\(/)
    const route = readFileSync(new URL("./route.ts", import.meta.url), "utf8")
    expect(route).not.toContain("/unsubscribed")
  })
})
