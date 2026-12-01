import { describe, it, expect, vi, beforeEach } from "vitest"

// Les redirections d'un domaine (`/api/redirects`) — les VRAIES routes, les
// quatre méthodes, jouées contre une base qui distingue les lignes : deux
// commerces, chacun son domaine vérifié, chacun ses redirections.
//
// Ce que fait cette fonction : un commerçant qui change de site garde son
// ancienne adresse vivante. `ancien-site.fr/carte` → `chez-nina.fr/la-carte`,
// en 301. C'est son référencement et ses clients qui en dépendent, et la
// redirection s'applique à chaque visite (api/domains/resolve).
//
// En la jouant (v422), trois défauts :
//
//  1. Le PATCH annonçait « Mêmes validations qu'à la création » et n'en faisait
//     pas une : il laissait poser une destination qui RAMÈNE AU DOMAINE SOURCE.
//     La création refuse cette boucle depuis toujours ; une modification la
//     posait en deux clics, et le domaine du commerçant répondait alors
//     ERR_TOO_MANY_REDIRECTS — son ancien site injoignable, par son propre
//     réglage.
//
//  2. `redirect_type: 0` traversait la garde (`if (redirect_type && …)` : zéro
//     est faux), puis `redirect_type ?? 301` le gardait tel quel — zéro n'est pas
//     nul. La base refusait la ligne au titre de sa contrainte, et le commerçant
//     recevait une erreur serveur là où un « 301 ou 302 » l'attendait.
//
//  3. Une suppression qui ne supprimait rien répondait « ok ». Le DELETE ne
//     regardait pas s'il avait touché une ligne : effacer la redirection d'un
//     autre compte (ou une déjà partie) renvoyait un succès, et l'écran la
//     retirait de la liste — jusqu'au rechargement.

const MOI = "u-nina"
const AUTRE = "u-voisin"

const banc = vi.hoisted(() => ({
  session: null as null | { id: string },
  base: {} as Record<string, Record<string, any>[]>,
  panne: false,
}))

let seq = 0
function requete(table: string) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  let op: "select" | "update" | "delete" | "upsert" = "select"
  let patch: Record<string, any> = {}
  let conflit: string[] = ["id"]
  let rendre = false
  let tri: { col: string; croissant: boolean } | null = null
  const t = () => (banc.base[table] ??= [])
  const garde = (l: Record<string, any>) => filtres.every(f => f(l))

  // La contrainte de la table : `check (redirect_type in (301, 302))`.
  const contrainte = (l: Record<string, any>) =>
    "redirect_type" in l && ![301, 302].includes(l.redirect_type)
      ? { code: "23514", message: 'new row for relation "domain_redirects" violates check constraint "domain_redirects_redirect_type_check"' }
      : null

  const executer = (): { data: any; error: any } => {
    if (banc.panne) return { data: null, error: { code: "XX000", message: "panne" } }
    if (op === "upsert") {
      // `unique(from_domain, from_path)` : une source = une destination, tous
      // comptes confondus.
      const ex = t().find(l => conflit.every(c => l[c] === patch[c]))
      if (ex) {
        // RLS « Update propre » : on ne modifie pas la ligne d'un autre compte.
        if (ex.user_id !== patch.user_id) return { data: null, error: { code: "42501", message: "new row violates row-level security policy" } }
        const mauvais = contrainte(patch)
        if (mauvais) return { data: null, error: mauvais }
        Object.assign(ex, patch)
        return { data: [{ ...ex }], error: null }
      }
      const mauvais = contrainte(patch)
      if (mauvais) return { data: null, error: mauvais }
      const l = { id: `r_${++seq}`, hit_count: 0, created_at: `2026-12-0${t().length + 1}`, ...patch }
      t().push(l)
      return { data: [{ ...l }], error: null }
    }
    if (op === "update") {
      const touchees = t().filter(garde)
      for (const l of touchees) {
        const mauvais = contrainte({ ...l, ...patch })
        if (mauvais) return { data: null, error: mauvais }
      }
      touchees.forEach(l => Object.assign(l, patch))
      return { data: touchees.map(l => ({ ...l })), error: null }
    }
    if (op === "delete") {
      const partantes = t().filter(garde)
      banc.base[table] = t().filter(l => !garde(l))
      return { data: rendre ? partantes.map(l => ({ id: l.id })) : null, error: null }
    }
    let l = t().filter(garde).map(x => ({ ...x }))
    if (tri) {
      const c = tri
      l = l.sort((a, b) => String(a[c.col]).localeCompare(String(b[c.col])) * (c.croissant ? 1 : -1))
    }
    return { data: l, error: null }
  }
  // `.single()` de PostgREST : une ligne, sinon une erreur (PGRST116).
  const une = async (exigee: boolean) => {
    const r = executer()
    if (r.error) return r
    const n = (r.data ?? []).length
    if (n !== 1) {
      return exigee
        ? { data: null, error: { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned" } }
        : { data: null, error: null }
    }
    return { data: r.data[0], error: null }
  }
  const q: any = {
    select(c?: string) { if (op === "select") { void c } else rendre = true; return q },
    update(p: Record<string, any>) { op = "update"; patch = p; return q },
    delete() { op = "delete"; return q },
    upsert(p: Record<string, any>, o?: { onConflict?: string }) { op = "upsert"; patch = p; conflit = (o?.onConflict ?? "id").split(","); return q },
    eq(c: string, v: unknown) { filtres.push(l => (l[c] ?? null) === v); return q },
    order(c: string, o?: { ascending?: boolean }) { tri = { col: c, croissant: o?.ascending !== false }; return q },
    single: () => une(true),
    maybeSingle: () => une(false),
    then(ok: any, ko: any) { return Promise.resolve(executer()).then(ok, ko) },
  }
  return q
}

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({
    auth: { getUser: async () => ({ data: { user: banc.session } }) },
    from: (t: string) => requete(t),
  }),
}))

import { GET, POST, PATCH, DELETE } from "./route"

const appel = async (methode: "GET" | "POST" | "PATCH" | "DELETE", qui: string | null, corps?: unknown) => {
  banc.session = qui ? { id: qui } : null
  const { NextRequest } = await import("next/server")
  const req = new NextRequest("http://banc.invalid/api/redirects", { method: methode === "GET" ? "GET" : methode, body: methode === "GET" ? undefined : JSON.stringify(corps ?? {}) })
  const res = methode === "GET" ? await GET() : methode === "POST" ? await POST(req) : methode === "PATCH" ? await PATCH(req) : await DELETE(req)
  let corpsRendu: any = null
  try { corpsRendu = await res.json() } catch { corpsRendu = null }
  return { statut: res.status as number, corps: corpsRendu }
}

const lignes = () => (banc.base.domain_redirects ?? []).map(l => `${l.from_domain}${l.from_path} -> ${l.to_url} (${l.redirect_type}, ${l.user_id})`).sort()

beforeEach(() => {
  banc.panne = false
  seq = 0
  banc.base = {
    domain_verifications: [
      { id: "d1", user_id: MOI, domain: "ancien-site.fr", verified: true },
      { id: "d2", user_id: MOI, domain: "pas-encore.fr", verified: false },
      { id: "d3", user_id: AUTRE, domain: "chez-le-voisin.fr", verified: true },
    ],
    domain_redirects: [
      { id: "r-moi", user_id: MOI, from_domain: "ancien-site.fr", from_path: "/carte", to_url: "https://chez-nina.fr/la-carte", redirect_type: 301, label: "La carte", enabled: true, created_at: "2026-11-01" },
      { id: "r-moi-2", user_id: MOI, from_domain: "ancien-site.fr", from_path: "/", to_url: "https://chez-nina.fr", redirect_type: 301, label: null, enabled: true, created_at: "2026-11-02" },
      { id: "r-du-voisin", user_id: AUTRE, from_domain: "chez-le-voisin.fr", from_path: "/", to_url: "https://voisin.fr", redirect_type: 302, label: null, enabled: true, created_at: "2026-11-03" },
    ],
  }
})

describe("les redirections d'un domaine — la liste", () => {
  it("sans session, rien", async () => {
    expect((await appel("GET", null)).statut).toBe(401)
  })

  it("les siennes, de la plus récente à la plus ancienne, et aucune du voisin", async () => {
    const { statut, corps } = await appel("GET", MOI)
    expect(statut).toBe(200)
    expect(corps.redirects.map((r: any) => r.id)).toEqual(["r-moi-2", "r-moi"])
  })
})

describe("les redirections d'un domaine — en créer une", () => {
  it("sans session, rien", async () => {
    expect((await appel("POST", null, { from_domain: "ancien-site.fr", to_url: "https://x.fr" })).statut).toBe(401)
  })

  it("il faut une source et une destination", async () => {
    expect((await appel("POST", MOI, { to_url: "https://x.fr" })).statut).toBe(400)
    expect((await appel("POST", MOI, { from_domain: "ancien-site.fr" })).statut).toBe(400)
  })

  it("une destination qui n'en est pas une est refusée", async () => {
    for (const to of ["//evil.example", "javascript:alert(1)", "data:text/html,<b>", "ftp://x.fr", " "]) {
      const { statut } = await appel("POST", MOI, { from_domain: "ancien-site.fr", from_path: "/promo", to_url: to })
      expect(statut, to).toBe(400)
    }
    expect(lignes(), "et rien n'est écrit").toHaveLength(3)
  })

  it("un chemin interne, lui, est une destination valide", async () => {
    const { statut, corps } = await appel("POST", MOI, { from_domain: "ancien-site.fr", from_path: "/promo", to_url: "/la-carte" })
    expect(statut).toBe(200)
    expect(corps.redirect).toMatchObject({ from_path: "/promo", to_url: "/la-carte", redirect_type: 301 })
  })

  it("le type doit être 301 ou 302 — zéro aussi est refusé, et avant la base", async () => {
    // `if (redirect_type && …)` laissait passer zéro, puis `?? 301` le gardait :
    // la base refusait la ligne, et le commerçant lisait une erreur serveur.
    for (const t of [307, 0, -1, 3011]) {
      const { statut, corps } = await appel("POST", MOI, { from_domain: "ancien-site.fr", from_path: "/promo", to_url: "https://chez-nina.fr", redirect_type: t })
      expect(statut, String(t)).toBe(400)
      expect(corps.error, String(t)).toContain("301")
    }
    expect(lignes()).toHaveLength(3)
  })

  it("le domaine source doit être à lui, et vérifié", async () => {
    const r1 = await appel("POST", MOI, { from_domain: "chez-le-voisin.fr", to_url: "https://chez-nina.fr" })
    expect(r1.statut, "le domaine d'un autre commerce").toBe(403)
    const r2 = await appel("POST", MOI, { from_domain: "pas-encore.fr", to_url: "https://chez-nina.fr" })
    expect(r2.statut, "un domaine ajouté mais pas encore vérifié").toBe(403)
    const r3 = await appel("POST", MOI, { from_domain: "jamais-vu.fr", to_url: "https://chez-nina.fr" })
    expect(r3.statut).toBe(403)
    expect(lignes()).toHaveLength(3)
  })

  it("une redirection qui ramène à sa propre source est refusée", async () => {
    for (const to of ["https://ancien-site.fr", "http://www.Ancien-Site.FR/autre-chemin"]) {
      const { statut } = await appel("POST", MOI, { from_domain: "ancien-site.fr", from_path: "/promo", to_url: to })
      expect(statut, to).toBe(400)
    }
  })

  it("la source est normalisée : casse, www, protocole, chemin sans barre oblique", async () => {
    const { corps } = await appel("POST", MOI, { from_domain: "  HTTPS://www.Ancien-Site.FR/ ", from_path: "promo", to_url: "https://chez-nina.fr", label: "  " })
    expect(corps.redirect).toMatchObject({ from_domain: "ancien-site.fr", from_path: "/promo", label: null, enabled: true })
  })

  it("réenregistrer la même source remplace la destination, sans doubler la ligne", async () => {
    await appel("POST", MOI, { from_domain: "ancien-site.fr", from_path: "/carte", to_url: "https://chez-nina.fr/nouvelle-carte", redirect_type: 302 })
    expect(lignes()).toHaveLength(3)
    expect(lignes()).toContain("ancien-site.fr/carte -> https://chez-nina.fr/nouvelle-carte (302, u-nina)")
  })
})

describe("les redirections d'un domaine — en modifier une", () => {
  it("sans session, ni sans identifiant", async () => {
    expect((await appel("PATCH", null, { id: "r-moi" })).statut).toBe(401)
    expect((await appel("PATCH", MOI, { to_url: "https://x.fr" })).statut).toBe(400)
  })

  it("la destination se change, et seule la bonne ligne bouge", async () => {
    const { statut, corps } = await appel("PATCH", MOI, { id: "r-moi", to_url: "https://chez-nina.fr/menu", enabled: false })
    expect(statut).toBe(200)
    expect(corps.redirect).toMatchObject({ id: "r-moi", to_url: "https://chez-nina.fr/menu", enabled: false })
    expect(lignes()).toContain("ancien-site.fr/ -> https://chez-nina.fr (301, u-nina)")
  })

  it("on ne déplace pas une redirection sur un autre domaine par la porte de derrière", async () => {
    await appel("PATCH", MOI, { id: "r-moi", from_domain: "chez-le-voisin.fr", user_id: AUTRE, hit_count: 9999 })
    expect(lignes()).toContain("ancien-site.fr/carte -> https://chez-nina.fr/la-carte (301, u-nina)")
  })

  it("les mêmes refus qu'à la création : type et destination", async () => {
    expect((await appel("PATCH", MOI, { id: "r-moi", redirect_type: 307 })).statut).toBe(400)
    expect((await appel("PATCH", MOI, { id: "r-moi", redirect_type: 0 })).statut).toBe(400)
    expect((await appel("PATCH", MOI, { id: "r-moi", to_url: "//evil.example" })).statut).toBe(400)
    expect((await appel("PATCH", MOI, { id: "r-moi", to_url: "javascript:alert(1)" })).statut).toBe(400)
  })

  it("… la boucle comprise : une modification ne pose pas ce que la création interdit", async () => {
    const { statut } = await appel("PATCH", MOI, { id: "r-moi", to_url: "https://www.ancien-site.fr/ailleurs" })
    expect(statut, "le domaine du commerçant répondrait ERR_TOO_MANY_REDIRECTS").toBe(400)
    expect(lignes()).toContain("ancien-site.fr/carte -> https://chez-nina.fr/la-carte (301, u-nina)")
  })

  it("la redirection d'un autre commerce : introuvable, et intacte", async () => {
    const { statut } = await appel("PATCH", MOI, { id: "r-du-voisin", to_url: "https://chez-nina.fr" })
    expect(statut, "ce n'est pas une panne du serveur : c'est introuvable").toBe(404)
    expect(lignes()).toContain("chez-le-voisin.fr/ -> https://voisin.fr (302, u-voisin)")
  })
})

describe("les redirections d'un domaine — en supprimer une", () => {
  it("sans session, ni sans identifiant", async () => {
    expect((await appel("DELETE", null, { id: "r-moi" })).statut).toBe(401)
    expect((await appel("DELETE", MOI, {})).statut).toBe(400)
  })

  it("la sienne part", async () => {
    const { statut, corps } = await appel("DELETE", MOI, { id: "r-moi" })
    expect(statut).toBe(200)
    expect(corps).toMatchObject({ ok: true })
    expect(lignes()).toHaveLength(2)
  })

  it("celle d'un autre commerce ne part pas — et on ne dit pas qu'elle est partie", async () => {
    const { statut } = await appel("DELETE", MOI, { id: "r-du-voisin" })
    expect(statut, "« ok » sur une suppression qui n'a rien supprimé").toBe(404)
    expect(lignes()).toHaveLength(3)
  })

  it("une ligne déjà partie : introuvable, pas « ok »", async () => {
    const { statut } = await appel("DELETE", MOI, { id: "r-envolee" })
    expect(statut).toBe(404)
  })
})

describe("les redirections d'un domaine — quand la base tombe", () => {
  it("une panne ne se déguise ni en succès, ni en domaine non vérifié", async () => {
    // Le POST répondait « Vous devez d'abord ajouter et vérifier ce domaine » :
    // le commerçant allait vérifier un domaine qui l'était déjà.
    banc.panne = true
    for (const [methode, corps] of [
      ["POST", { from_domain: "ancien-site.fr", to_url: "https://chez-nina.fr" }],
      ["PATCH", { id: "r-moi", to_url: "https://chez-nina.fr" }],
      ["DELETE", { id: "r-moi" }],
    ] as const) {
      const { statut } = await appel(methode, MOI, corps)
      expect(statut, methode).toBe(500)
    }
    expect(lignes(), "et la base n'a pas bougé").toHaveLength(3)
  })
})
