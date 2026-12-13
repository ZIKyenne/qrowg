import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

// Le nom d'utilisateur, qui est aussi un sous-domaine — les VRAIES routes :
// disponibilité et réservation (/api/subdomain), libération, vérification de
// l'écran Profil (/api/account/username-libre) et résolution publique
// (/api/subdomain/resolve). Contre une fausse base qui applique la RLS (le
// client de session ne voit que SA ligne de profiles, la clé de service tout),
// l'index unique `profiles_username_key`, et qui peut refuser une lecture (v415).
//
// En le jouant (v415) :
//  - corps illisible ou nom qui n'est pas du texte : 500 ;
//  - une lecture de disponibilité refusée laissait écrire à l'aveugle ;
//  - libérer un nom répondait « ok » sans que rien soit écrit ;
//  - l'écran Profil acceptait « admin », « support »… (la liste n'était que dans
//    la route), et « -abc » ;
//  - la résolution d'un nom en majuscules ne trouvait rien, une base en panne
//    affichait « associé à aucun compte », et à vues égales la page servie
//    changeait au hasard.
//
// Depuis v417, le VRAI middleware est joué avec, parce que le moteur n'avait
// aucune porte d'entrée : `nom.qrowg.com` était en NXDOMAIN et `qrowg.com/@nom`
// en 404, alors que deux écrans affichaient ces adresses comme cliquables.

const banc = vi.hoisted(() => ({
  session: null as null | { id: string },
  base: {} as Record<string, Record<string, any>[]>,
  enPanne: new Set<string>(),
  sansEcriture: false,
  avantEcriture: null as null | (() => void),
  // Les clés de débit demandées, et celles que le limiteur refuse.
  debit: [] as string[],
  debitRefuse: false,
}))

vi.mock("@/lib/rateLimit", () => ({
  rateLimit: async (cle: string) => { banc.debit.push(cle); return !banc.debitRefuse },
  ipOf: () => "1.2.3.4",
}))

function requete(table: string, moi: string | null) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  const ordres: [string, boolean][] = []
  let op: "select" | "update" = "select", charge: any = null, retour = false, limite = Infinity
  const t = () => (banc.base[table] ??= [])
  const visible = (l: Record<string, any>) => moi === null ? true : table === "profiles" ? l.id === moi
    : table === "pages" ? l.user_id === moi || l.status === "published" : l.user_id === moi
  const garde = (l: Record<string, any>) => visible(l) && filtres.every(f => f(l))
  const executer = () => {
    if (banc.enPanne.has(`${table}:${op}`)) return { data: null, error: { code: "57014", message: "panne" } }
    if (op === "update") {
      banc.avantEcriture?.(); banc.avantEcriture = null
      const ls = banc.sansEcriture ? [] : t().filter(garde)
      if (table === "profiles" && charge.username != null &&
          t().some(x => !ls.includes(x) && x.username === charge.username)) return { data: null, error: { code: "23505", message: "profiles_username_key" } }
      ls.forEach(l => Object.assign(l, charge))
      return { data: retour ? ls.map(l => ({ ...l })) : null, error: null }
    }
    let ls = t().filter(garde)
    for (const [c, asc] of [...ordres].reverse()) ls = [...ls].sort((a, b) => (a[c] < b[c] ? -1 : a[c] > b[c] ? 1 : 0) * (asc ? 1 : -1))
    return { data: ls.slice(0, limite), error: null }
  }
  const une = (stricte: boolean) => async () => {
    const r = executer(); if (r.error) return r
    const n = r.data?.length ?? 0
    if (n > 1 || (stricte && n === 0)) return { data: null, error: { code: "PGRST116", message: "lignes" } }
    return { ...r, data: r.data?.[0] ?? null }
  }
  const q: any = {
    select() { if (op !== "select") retour = true; return q },
    update(p: any) { op = "update"; charge = p; return q },
    eq(c: string, v: unknown) { filtres.push(l => v !== null && l[c] === v); return q },
    neq(c: string, v: unknown) { filtres.push(l => l[c] !== v); return q },
    order(c: string, o?: { ascending?: boolean }) { ordres.push([c, o?.ascending ?? true]); return q },
    limit(n: number) { limite = n; return q },
    maybeSingle: une(false), single: une(true),
    then(ok: any, ko: any) { return Promise.resolve(executer()).then(ok, ko) },
  }
  return q
}
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({
    auth: { getUser: async () => ({ data: { user: banc.session } }) },
    from: (t: string) => requete(t, banc.session?.id ?? "anon"),
  }),
  createAdminClient: () => ({ from: (t: string) => requete(t, null) }),
}))

import { GET as disponible, POST as reserver, DELETE as liberer } from "./route"
import { GET as resoudre } from "./resolve/route"
import { GET as nomLibre } from "../account/username-libre/route"
import { middleware } from "@/middleware"

const MOI = "u_moi", AUTRE = "u_autre"
const demander = async (nom: string) => (await disponible(new NextRequest(`https://qrowg.com/api/subdomain?username=${encodeURIComponent(nom)}`))).json()
const poser = (corps: unknown) => reserver(new NextRequest("https://qrowg.com/api/subdomain", {
  method: "POST", headers: { "content-type": "application/json" }, body: typeof corps === "string" ? corps : JSON.stringify(corps),
}))
const profil = (id: string) => banc.base.profiles.find(p => p.id === id)!
const visiter = async (nom: string) => {
  const r = await resoudre(new NextRequest(`https://qrowg.com/api/subdomain/resolve?username=${encodeURIComponent(nom)}`))
  return { statut: r.status, vers: r.headers.get("location"), texte: r.status === 404 ? await r.text() : "" }
}

beforeEach(() => {
  banc.session = { id: MOI }
  banc.enPanne = new Set()
  banc.sansEcriture = false
  banc.avantEcriture = null
  banc.debit = []
  banc.debitRefuse = false
  banc.base = {
    profiles: [{ id: MOI, username: null }, { id: AUTRE, username: "chez-autre" }],
    pages: [],
  }
  vi.spyOn(console, "error").mockImplementation(() => {})
})

describe("réserver son sous-domaine", () => {
  it("un nom libre se réserve, en minuscules", async () => {
    const r = await poser({ username: "  Chez-Moi " })
    expect(r.status).toBe(200)
    expect(await r.json()).toMatchObject({ ok: true, username: "chez-moi", subdomain: "chez-moi.qrowg.com" })
    expect(profil(MOI).username).toBe("chez-moi")
  })

  it("le nom d'un autre compte est annoncé pris, et refusé", async () => {
    expect(await demander("chez-autre")).toMatchObject({ available: false, reason: "Ce sous-domaine est déjà pris" })
    expect((await poser({ username: "chez-autre" })).status).toBe(409)
    expect(profil(MOI).username).toBeNull()
  })

  it("son propre nom est reconnu comme le sien, et se réenregistre sans conflit", async () => {
    profil(MOI).username = "chez-moi"
    expect(await demander("chez-moi")).toMatchObject({ available: false, isOwn: true })
    expect((await poser({ username: "Chez-Moi" })).status).toBe(200)
  })

  it("un nom réservé ou mal formé est refusé, sans rien écrire", async () => {
    for (const n of ["admin", "support", "-abc", "ab"]) {
      expect((await poser({ username: n })).status, n).toBe(400)
      expect((await demander(n)).available, n).toBe(false)
    }
    expect(profil(MOI).username).toBeNull()
  })

  it("un corps illisible ou un nom qui n'est pas du texte : 400, pas 500", async () => {
    for (const c of ["pas du json", { username: 42 }, { username: ["chez-moi"] }, {}]) {
      expect((await poser(c)).status).toBe(400)
    }
  })

  it("une vérification refusée par la base n'est pas « libre » : rien n'est écrit", async () => {
    banc.enPanne.add("profiles:select")
    expect((await poser({ username: "chez-moi" })).status).toBe(500)
    expect(profil(MOI).username).toBeNull()
    expect((await disponible(new NextRequest("https://qrowg.com/api/subdomain?username=chez-moi"))).status).toBe(500)
  })

  it("pris entre la vérification et l'écriture : l'index tranche, 409", async () => {
    banc.avantEcriture = () => { profil(AUTRE).username = "chez-moi" }
    const r = await poser({ username: "chez-moi" })
    expect(r.status).toBe(409)
    expect((await r.json()).error).toBe("Ce sous-domaine vient d'être pris")
    expect(profil(MOI).username).toBeNull()
  })

  it("la vérification de disponibilité est bornée en débit, comme celle de l'écran Profil", async () => {
    banc.debitRefuse = true
    const r = await disponible(new NextRequest("https://qrowg.com/api/subdomain?username=chez-autre"))
    expect(r.status).toBe(429)
    expect(JSON.stringify(await r.json())).not.toContain(AUTRE)
    expect(banc.debit).toEqual(["subdomain:1.2.3.4"])
  })

  it("sans session : 401", async () => {
    banc.session = null
    expect((await poser({ username: "chez-moi" })).status).toBe(401)
    expect((await liberer()).status).toBe(401)
    expect((await disponible(new NextRequest("https://qrowg.com/api/subdomain?username=chez-autre"))).status).toBe(401)
    expect(banc.debit).toEqual([])
  })
})

describe("libérer son sous-domaine", () => {
  it("libérer efface le nom, qui redevient disponible pour un autre", async () => {
    profil(MOI).username = "chez-moi"
    expect((await liberer()).status).toBe(200)
    expect(profil(MOI).username).toBeNull()
    banc.session = { id: AUTRE }
    expect((await poser({ username: "chez-moi" })).status).toBe(200)
  })

  it("une libération que la base n'a pas écrite ne dit pas « ok »", async () => {
    profil(MOI).username = "chez-moi"
    banc.sansEcriture = true
    const r = await liberer()
    expect(r.status).toBe(404)
    expect(profil(MOI).username).toBe("chez-moi")
  })
})

describe("l'écran Profil vérifie avec la même règle", () => {
  const libre = async (u: string) => {
    const r = await nomLibre(new NextRequest(`https://qrowg.com/api/account/username-libre?u=${encodeURIComponent(u)}`))
    return { statut: r.status, corps: await r.json() }
  }

  it("un nom réservé est refusé et la raison est dite", async () => {
    expect(await libre("admin")).toEqual({ statut: 400, corps: { error: "Ce nom est réservé" } })
    expect((await libre("-abc")).statut).toBe(400)
  })

  it("libre, pris, ou le sien — un booléen, jamais l'identifiant", async () => {
    expect(await libre("chez-moi")).toEqual({ statut: 200, corps: { libre: true } })
    expect(await libre("chez-autre")).toEqual({ statut: 200, corps: { libre: false } })
    profil(MOI).username = "chez-moi"
    expect(await libre("Chez-Moi")).toEqual({ statut: 200, corps: { libre: true } })
  })

  it("sans session : 401, et la question n'atteint ni le limiteur ni la base", async () => {
    banc.session = null
    banc.enPanne = new Set(["profiles"])          // une lecture répondrait 500
    expect((await libre("chez-autre")).statut).toBe(401)
    expect(banc.debit).toEqual([])
  })

  it("débit borné par adresse : au-delà, 429 — on n'énumère pas les noms à la chaîne", async () => {
    banc.debitRefuse = true
    expect(await libre("chez-autre")).toEqual({ statut: 429, corps: { error: "Trop de vérifications" } })
    expect(banc.debit).toEqual(["username:1.2.3.4"])
  })
})

describe("ce que voit le visiteur de nom.qrowg.com", () => {
  beforeEach(() => {
    banc.base.pages.push(
      { id: "p2", user_id: AUTRE, slug: "la-carte", status: "published", total_views: 0, created_at: "2026-11-02" },
      { id: "p1", user_id: AUTRE, slug: "accueil", status: "published", total_views: 0, created_at: "2026-11-01" },
      { id: "p3", user_id: AUTRE, slug: "brouillon", status: "draft", total_views: 99, created_at: "2026-10-01" },
    )
  })

  it("à vues égales, toujours la même page : la plus ancienne en ligne", async () => {
    expect((await visiter("chez-autre")).vers).toBe("https://qrowg.com/accueil")
    banc.base.pages.reverse()
    expect((await visiter("chez-autre")).vers).toBe("https://qrowg.com/accueil")
  })

  it("la page la plus vue l'emporte, jamais un brouillon", async () => {
    banc.base.pages.find(p => p.id === "p2")!.total_views = 5
    expect((await visiter("chez-autre")).vers).toBe("https://qrowg.com/la-carte")
  })

  it("un nom en majuscules trouve son compte", async () => {
    expect((await visiter("Chez-Autre")).vers).toBe("https://qrowg.com/accueil")
  })

  it("une base en panne ne dit pas « associé à aucun compte »", async () => {
    banc.enPanne.add("profiles:select")
    const v = await visiter("chez-autre")
    expect(v.statut).toBe(503)
  })

  it("un nom inconnu ou réservé : la page « introuvable », nom échappé", async () => {
    const v = await visiter("<b>x</b>")
    expect(v.statut).toBe(404)
    expect(v.texte).toContain("&lt;b&gt;")
    // Un nom réservé pris avant la règle (l'écran Profil le permettait) ne sert rien.
    banc.base.profiles.push({ id: "u_ancien", username: "admin" })
    banc.base.pages.push({ id: "p9", user_id: "u_ancien", slug: "piege", status: "published", total_views: 9, created_at: "2026-01-01" })
    expect((await visiter("admin")).statut).toBe(404)
  })

  it("un compte sans page en ligne : « Aucune page publiée »", async () => {
    banc.base.pages = banc.base.pages.filter(p => p.status !== "published")
    const v = await visiter("chez-autre")
    expect(v.statut).toBe(404)
    expect(v.texte).toContain("Aucune page publiée")
  })
})

// ── Les deux portes du moteur (v417) ──────────────────────────────────────
//
// Jouées à travers le VRAI middleware : on lui donne un hôte et un chemin, on
// regarde vers quoi il réécrit, puis on sert cette cible avec la vraie route.
// C'est le seul moyen de prouver qu'une adresse répond — le moteur, lui,
// répondait déjà très bien à personne.
describe("les deux portes mènent au même moteur", () => {
  const reecriture = async (hote: string, chemin: string) => {
    const r = await middleware(new NextRequest(`https://${hote}${chemin}`, { headers: { host: hote } }))
    const cible = r.headers.get("x-middleware-rewrite")
    return cible ? new URL(cible) : null
  }

  const servir = async (cible: URL) => {
    const r = await resoudre(new NextRequest(cible.toString()))
    return { statut: r.status, vers: r.headers.get("location"), texte: r.status === 404 ? await r.text() : "" }
  }

  beforeEach(() => {
    banc.base.pages.push(
      { id: "p1", user_id: AUTRE, slug: "la-carte", status: "published", total_views: 7, created_at: "2026-11-01" },
    )
  })

  it("qrowg.com/@nom arrive au moteur et sert la page — c'était un 404", async () => {
    const cible = await reecriture("qrowg.com", "/@chez-autre")
    expect(cible).toBeTruthy()
    expect(cible!.pathname).toBe("/api/subdomain/resolve")
    expect(cible!.searchParams.get("username")).toBe("chez-autre")
    expect(cible!.searchParams.get("forme")).toBe("chemin")
    expect(await servir(cible!)).toMatchObject({ vers: "https://qrowg.com/la-carte" })
  })

  it("le sous-domaine, le jour où le DNS existera, sert exactement la même page", async () => {
    const parSousDomaine = await reecriture("chez-autre.qrowg.com", "/")
    const parChemin      = await reecriture("qrowg.com", "/@chez-autre")
    expect(parSousDomaine!.searchParams.get("forme")).toBe("sousDomaine")
    expect((await servir(parSousDomaine!)).vers).toBe((await servir(parChemin!)).vers)
  })

  it("introuvable : la page nomme l'adresse réellement tapée, pas l'autre", async () => {
    const parChemin = await servir((await reecriture("qrowg.com", "/@inconnu"))!)
    expect(parChemin.statut).toBe(404)
    expect(parChemin.texte).toContain("qrowg.com/@inconnu")
    expect(parChemin.texte).not.toContain("inconnu.qrowg.com")

    const parSousDomaine = await servir((await reecriture("inconnu.qrowg.com", "/"))!)
    expect(parSousDomaine.texte).toContain("inconnu.qrowg.com")
    expect(parSousDomaine.texte).not.toContain("qrowg.com/@inconnu")
  })

  it("le nom reste échappé dans la page introuvable, par les deux portes", async () => {
    const v = await servir((await reecriture("qrowg.com", "/@%3Cb%3E"))!)
    expect(v.statut).toBe(404)
    expect(v.texte).toContain("&lt;b&gt;")
    expect(v.texte).not.toContain("<b>x")
  })

  it("la porte n'avale pas le site : un chemin ordinaire ne va PAS au moteur", async () => {
    // Le contre-exemple du lot. Sans lui, une porte trop large servirait la
    // page principale d'un compte à qui demandait `/guides`.
    for (const c of ["/", "/la-carte", "/guides", "/examples", "/q/abc", "/a@b", "/@", "/@chez-autre/carte"]) {
      expect(await reecriture("qrowg.com", c), c).toBeFalsy()
    }
  })

  it("sur le domaine d'un client, /@nom ne résout aucun nom QRowg", async () => {
    // `@nom` est l'espace de noms de QRowg. Sur `carte-du-chef.fr`, c'est au
    // résolveur de domaines de répondre — sinon le nom d'un compte QRowg
    // s'afficherait sous l'enseigne de quelqu'un d'autre.
    const cible = await reecriture("carte-du-chef.fr", "/@chez-autre")
    expect(cible!.pathname).toBe("/api/domains/resolve")
  })
})
