import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

// L'e-mail de bienvenue et le parrainage par Google — les VRAIS chemins :
// l'action d'inscription, le retour /auth/callback (lien de confirmation ou
// Google), et la route /api/emails/welcome qu'ils appellent. Les appels
// internes (`fetchBorne`) sont branchés sur la vraie route ; Resend est simulé
// avec sa règle d'idempotence (même clé = un seul envoi) ; la base des
// parrainages peut refuser une écriture (v416).
//
// En le jouant (v416) :
//  - une inscription À CONFIRMER ne recevait jamais la bienvenue : l'action la
//    retient (pas de session) et le retour la refusait (« pas un compte neuf »,
//    la confirmation arrivant des minutes après l'inscription) ;
//  - aucune clé anti-doublon : un retour rechargé, ou les deux chemins, doublaient l'e-mail ;
//  - corps illisible ou adresse non textuelle : 500 ;
//  - parrainage Google : `referred_by` posé AVANT l'insertion, erreurs non lues —
//    une insertion refusée laissait un filleul « parrainé » sans parrainage ;
//    et l'échec du parrainage empêchait la bienvenue.

const banc = vi.hoisted(() => ({
  envois: [] as { to: string; sujet: string; cle?: string; html: string }[],
  clesVues: new Set<string>(),
  resendEnPanne: false,
  utilisateur: null as any,
  echangeOk: true,
  inscription: null as any,
  base: {} as Record<string, Record<string, any>[]>,
  refus: new Set<string>(),
  redirige: "",
}))

vi.mock("resend", () => ({
  Resend: class {
    emails = {
      send: async (m: any, o?: { idempotencyKey?: string }) => {
        if (banc.resendEnPanne) return { data: null, error: { message: "refusé" } }
        // Resend : une clé déjà vue (24 h) ne repart pas.
        if (o?.idempotencyKey && banc.clesVues.has(o.idempotencyKey)) return { data: { id: "e" }, error: null }
        if (o?.idempotencyKey) banc.clesVues.add(o.idempotencyKey)
        banc.envois.push({ to: m.to, sujet: m.subject, cle: o?.idempotencyKey, html: m.html })
        return { data: { id: "e" }, error: null }
      },
    }
  },
}))

// Les appels internes vont à la vraie route de bienvenue.
vi.mock("@/lib/appelQuiNAttendPas", () => ({
  fetchBorne: async (url: string, init: any) => {
    if (!String(url).endsWith("/api/emails/welcome")) throw new Error("appel inattendu " + url)
    const { POST } = await import("../api/emails/welcome/route")
    return POST(new NextRequest(url, init))
  },
}))

function requete(table: string) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  let op: "select" | "insert" | "update" = "select", charge: any = null
  const t = () => (banc.base[table] ??= [])
  const executer = () => {
    if (banc.refus.has(`${table}:${op}`)) return { data: null, error: { code: "42501", message: "refusé" } }
    if (op === "insert") { t().push({ id: `r${t().length + 1}`, ...charge }); return { data: null, error: null } }
    const ls = t().filter(l => filtres.every(f => f(l)))
    if (op === "update") { ls.forEach(l => Object.assign(l, charge)); return { data: null, error: null } }
    return { data: ls, error: null }
  }
  const q: any = {
    select() { return q },
    insert(p: any) { op = "insert"; charge = p; return q },
    update(p: any) { op = "update"; charge = p; return q },
    eq(c: string, v: unknown) { filtres.push(l => l[c] === v); return q },
    maybeSingle: async () => { const r = executer(); return { ...r, data: r.data?.[0] ?? null } },
    then(ok: any, ko: any) { return Promise.resolve(executer()).then(ok, ko) },
  }
  return q
}
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({
    auth: {
      exchangeCodeForSession: async () => ({ error: banc.echangeOk ? null : { message: "code" } }),
      getUser: async () => ({ data: { user: banc.utilisateur } }),
    },
  }),
  createAdminClient: () => ({ from: (t: string) => requete(t) }),
}))

vi.mock("next/headers", () => ({ cookies: async () => ({ getAll: () => [], set: () => {} }) }))
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { signUp: async () => banc.inscription } }),
}))
vi.mock("next/navigation", () => ({ redirect: (u: string) => { banc.redirige = u; throw new Error("REDIRECT") } }))
vi.mock("@/lib/motDePasseCompromisServeur", () => ({ doitEtreRefuse: async () => ({ refuse: false, occurrences: 0 }) }))

import { GET as retour } from "./callback/route"
import { signUp } from "./actions"
import { POST as bienvenue } from "../api/emails/welcome/route"

const T0 = Date.parse("2026-11-28T10:00:00Z")
const iso = (ms: number) => new Date(T0 + ms).toISOString()
const compte = (o: Record<string, any> = {}) => ({
  id: "u_neuf", email: "neuf@exemple.fr", user_metadata: {},
  created_at: iso(0), last_sign_in_at: iso(1_000), email_confirmed_at: iso(500), ...o,
})
const revenir = (flow?: "oauth", cookie?: string) => retour(new NextRequest(
  `https://qrowg.com/auth/callback?code=abc${flow ? "&flow=oauth" : ""}`,
  cookie ? { headers: { cookie: `qrowg_ref=${cookie}` } } : undefined,
))
const inscrire = async (email = "neuf@exemple.fr") => {
  const f = new FormData(); f.set("email", email); f.set("password", "un-mot-de-passe-solide")
  await signUp(f).catch(e => { if (e.message !== "REDIRECT") throw e })
}

beforeEach(() => {
  process.env.CRON_SECRET = "secret-du-banc"
  process.env.RESEND_API_KEY = "re_banc"
  process.env.NEXT_PUBLIC_APP_URL = "https://qrowg.com"
  banc.envois = []; banc.clesVues = new Set(); banc.resendEnPanne = false
  banc.utilisateur = compte(); banc.echangeOk = true; banc.refus = new Set(); banc.redirige = ""
  banc.inscription = { data: { session: { a: 1 }, user: { identities: [{}] } }, error: null }
  banc.base = { profiles: [{ id: "u_parrain", ref_code: "parrain1", referred_by: null }, { id: "u_neuf", ref_code: "neuf1", referred_by: null }], referrals: [] }
  vi.spyOn(console, "error").mockImplementation(() => {})
})

describe("la bienvenue part une fois, et à tout nouvel inscrit", () => {
  it("inscription sans confirmation : l'action l'envoie, à la bonne adresse", async () => {
    await inscrire()
    expect(banc.envois.map(e => [e.to, e.sujet])).toEqual([["neuf@exemple.fr", "Bienvenue sur QRowg !"]])
    expect(banc.redirige).toBe("/dashboard/onboarding")
  })

  it("inscription À CONFIRMER : rien à l'inscription, la bienvenue au clic sur le lien, des heures après", async () => {
    banc.inscription = { data: { session: null, user: { identities: [{}] } }, error: null }
    await inscrire()
    expect(banc.envois).toEqual([])
    banc.utilisateur = compte({ email_confirmed_at: iso(3 * 3600_000), last_sign_in_at: iso(3 * 3600_000 + 800) })
    await revenir()
    expect(banc.envois.map(e => e.to)).toEqual(["neuf@exemple.fr"])
  })

  it("une connexion ultérieure par lien (mot de passe oublié) ne la renvoie pas", async () => {
    banc.utilisateur = compte({ email_confirmed_at: iso(1_000), last_sign_in_at: iso(5 * 86400_000) })
    await revenir()
    banc.utilisateur = compte({ email_confirmed_at: iso(3600_000), last_sign_in_at: iso(2 * 86400_000) })
    await revenir()
    expect(banc.envois).toEqual([])
  })

  it("compte Google neuf : la bienvenue part au retour, avec son prénom", async () => {
    banc.utilisateur = compte({ user_metadata: { given_name: "Léa" } })
    await revenir("oauth")
    expect(banc.envois).toHaveLength(1)
    expect(banc.envois[0].html).toContain("Bonjour<strong style=\"color:#F5F0E8;\">&nbsp;Léa</strong>")
  })

  it("un retour rechargé, ou les deux chemins, ne la doublent pas", async () => {
    await inscrire()
    await revenir()
    await revenir()
    expect(banc.envois).toHaveLength(1)
    expect(banc.envois[0].cle).toBe("bienvenue/neuf@exemple.fr")
  })

  it("la même adresse tapée en majuscules reste la même personne", async () => {
    await inscrire("Neuf@Exemple.fr")
    await revenir()
    expect(banc.envois).toHaveLength(1)
  })

  it("un nom fourni est échappé", async () => {
    const r = await bienvenue(new NextRequest("https://qrowg.com/api/emails/welcome", {
      method: "POST", headers: { "x-internal-token": "secret-du-banc", "content-type": "application/json" },
      body: JSON.stringify({ email: "a@b.fr", name: "<script>x</script>" }),
    }))
    expect(r.status).toBe(200)
    expect(banc.envois[0].html).not.toContain("<script>")
    expect(banc.envois[0].html).toContain("&lt;script&gt;")
  })
})

describe("la route de bienvenue ne relaie rien pour personne", () => {
  const appeler = (corps: unknown, jeton = "secret-du-banc") => bienvenue(new NextRequest("https://qrowg.com/api/emails/welcome", {
    method: "POST", headers: { "x-internal-token": jeton, "content-type": "application/json" },
    body: typeof corps === "string" ? corps : JSON.stringify(corps),
  }))

  it("sans le secret : 401, rien n'est envoyé", async () => {
    expect((await appeler({ email: "a@b.fr" }, "faux")).status).toBe(401)
    expect(banc.envois).toEqual([])
  })

  it("corps illisible ou adresse qui n'est pas du texte : 400, pas 500", async () => {
    for (const c of ["pas du json", { email: 42 }, { email: ["a@b.fr"] }, {}, { email: "sans-arobase" }]) {
      expect((await appeler(c)).status).toBe(400)
    }
    expect(banc.envois).toEqual([])
  })

  it("un envoi refusé se dit : 502", async () => {
    banc.resendEnPanne = true
    expect((await appeler({ email: "a@b.fr" })).status).toBe(502)
  })
})

describe("le parrainage par Google", () => {
  it("un code valable crée le parrainage et note le parrain", async () => {
    await revenir("oauth", "Parrain1")
    expect(banc.base.referrals).toMatchObject([{ referrer_id: "u_parrain", referred_id: "u_neuf", status: "pending" }])
    expect(banc.base.profiles.find(p => p.id === "u_neuf")!.referred_by).toBe("u_parrain")
  })

  it("un parrainage refusé ne laisse pas un filleul « parrainé », et la bienvenue part quand même", async () => {
    banc.refus.add("referrals:insert")
    await revenir("oauth", "parrain1")
    expect(banc.base.profiles.find(p => p.id === "u_neuf")!.referred_by).toBeNull()
    expect(banc.envois).toHaveLength(1)
  })

  it("ni soi-même, ni deux fois, ni un compte déjà ancien", async () => {
    await revenir("oauth", "neuf1")
    expect(banc.base.referrals).toEqual([])
    await revenir("oauth", "parrain1")
    await revenir("oauth", "parrain1")
    expect(banc.base.referrals).toHaveLength(1)
    banc.base.referrals = []; banc.base.profiles.find(p => p.id === "u_neuf")!.referred_by = null
    banc.utilisateur = compte({ last_sign_in_at: iso(86400_000) })
    await revenir("oauth", "parrain1")
    expect(banc.base.referrals).toEqual([])
  })

  it("le cookie de parrainage est effacé, et un code refusé ramène à la connexion", async () => {
    const r = await revenir("oauth", "parrain1")
    expect(r.headers.get("set-cookie")).toMatch(/qrowg_ref=;/)
    banc.echangeOk = false
    const ko = await revenir("oauth")
    expect(ko.headers.get("location")).toBe("https://qrowg.com/auth/login?error=google")
    expect(banc.envois).toHaveLength(1)
  })
})
