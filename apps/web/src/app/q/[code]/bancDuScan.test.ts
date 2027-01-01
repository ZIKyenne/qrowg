import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

// LE scan — `/q/<code>`, la route que traverse chaque client du commerçant, et
// la seule dont dépendent toutes les autres. Jouée contre une fausse base qui
// DISTINGUE LES LIGNES : deux QR, deux codes, deux destinations.
//
// Elle était déjà jouée (qrRobuste, vague 3), mais sur une base dont `eq()` ne
// filtrait rien : elle rendait la même ligne quel que soit le code demandé. Tout
// ce qui dépend d'un filtre — « ce code-ci », « cette page-là », « ce membre
// d'équipe » — était donc invisible. Les trois autres fichiers de tests de cette
// route lisent son TEXTE.
//
// En la jouant (v419) :
//  - une destination renvoyée vers une page NON PUBLIÉE redirigeait quand même :
//    le client arrivait sur le 404 générique du site au lieu du mur « Bientôt en
//    ligne » qui porte le nom du commerce et son numéro de téléphone. Tout le
//    travail de ./joindreLeCommerce était contourné par ce chemin ;
//  - le repli qui relit le slug (quand la jointure manque) ne revérifiait pas la
//    publication du tout.

const banc = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://banc.supabase.co"
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "cle-anon"
  process.env.SUPABASE_SERVICE_ROLE_KEY = "cle-de-service-assez-longue-pour-saler"
  process.env.NEXT_PUBLIC_APP_URL = "https://qrowg.com"
  return {
    base: {} as Record<string, Record<string, any>[]>,
    session: null as null | { id: string },
    apres: [] as (() => unknown)[],
    rpc: [] as { nom: string; args: any }[],
    rpcEnPanne: false,
    pannes: new Set<string>(),
    sansJointure: false,
    alertes: [] as { code: string; cause: string; secours: boolean }[],
  }
})

const PAGE = "page-publiee", BROUILLON = "page-brouillon"
const MOI = "u_proprio", EQUIPIER = "u_equipier", CLIENT = "u_client"
let seq = 0

// ── La fausse base, qui sait filtrer ─────────────────────────────────────────
function requete(table: string) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  let op: "select" | "insert" | "update" = "select"
  let colonnes = "", charge: any = null, lignes: Record<string, any>[] = [], limite = Infinity
  const t = () => (banc.base[table] ??= [])
  const garde = (l: Record<string, any>) => filtres.every(f => f(l))

  // La jointure `pages(slug, status, title, team_id)` du select initial.
  const projeter = (l: Record<string, any>) => {
    if (table !== "qr_codes" || !colonnes.includes("pages(")) return { ...l }
    if (banc.sansJointure) return { ...l }
    const p = (banc.base.pages ?? []).find(x => x.id === l.page_id)
    return { ...l, pages: p ? { slug: p.slug, status: p.status, title: p.title, team_id: p.team_id } : null }
  }

  const executer = (): { data: any; error: any } => {
    if (banc.pannes.has(table)) return { data: null, error: { code: "57014", message: `${table} injoignable` } }
    if (op === "insert") {
      t().push(...lignes.map(l => ({ id: `${table}_${++seq}`, ...l })))
      return { data: null, error: null }
    }
    if (op === "update") {
      t().filter(garde).forEach(l => Object.assign(l, charge))
      return { data: null, error: null }
    }
    return { data: t().filter(garde).slice(0, limite).map(projeter), error: null }
  }
  const une = async () => { const r = executer(); return { ...r, data: r.data?.[0] ?? null } }
  const q: any = {
    select(c?: string) { colonnes = c ?? ""; return q },
    insert(p: any) { op = "insert"; lignes = Array.isArray(p) ? p : [p]; return q },
    update(p: any) { op = "update"; charge = p; return q },
    eq(c: string, v: unknown) { filtres.push(l => l[c] === v); return q },
    order() { return q },
    limit(n: number) { limite = n; return q },
    maybeSingle: une, single: une,
    then(ok: any, ko: any) { return Promise.resolve(executer()).then(ok, ko) },
  }
  return q
}

vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: (t: string) => requete(t),
    rpc: async (nom: string, args: any) => {
      banc.rpc.push({ nom, args })
      return { error: banc.rpcEnPanne ? { message: "fonction absente" } : null }
    },
  }),
}))
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getUser: async () => ({ data: { user: banc.session } }) } }),
}))
// `after()` diffère le travail APRÈS la réponse : ici on le garde pour le jouer
// quand on veut, sinon rien de ce qui compte un scan ne serait observable.
vi.mock("next/server", async (orig) => ({
  ...(await orig<typeof import("next/server")>()),
  after: (fn: () => unknown) => { banc.apres.push(fn) },
}))
vi.mock("@/lib/alerteRedirection", () => ({
  signalerPanneDuQr: async (p: any) => { banc.alertes.push(p) },
}))

import { GET, POST } from "./route"
import { hashLinkPassword } from "@/lib/linkPassword"

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1"

type Opts = { ip?: string; ua?: string; connecte?: boolean; pays?: string }
let ip = 0
type Envoi = { method?: string; body?: BodyInit; headers?: Record<string, string> }
const requeteDe = (chemin: string, o: Opts, init?: Envoi) => {
  const h: Record<string, string> = {
    "x-forwarded-for": o.ip ?? `10.1.0.${++ip}`,
    "user-agent": o.ua ?? IPHONE,
  }
  if (o.pays) h["x-vercel-ip-country"] = o.pays
  if (o.connecte) h.cookie = "sb-banc-auth-token=jeton"
  return new NextRequest(`https://qrowg.com${chemin}`, { ...init, headers: { ...h, ...(init?.headers ?? {}) } })
}

/** Un scan. `apres: true` joue aussi le travail différé (le comptage). */
const scanner = async (code: string, o: Opts & { params?: string; apres?: boolean } = {}) => {
  const chemin = `/q/${code}${o.params ?? ""}`
  const r = await GET(requeteDe(chemin, o), { params: Promise.resolve({ code }) })
  if (o.apres !== false) for (const f of banc.apres.splice(0)) await f()
  return {
    statut: r.status,
    vers: r.headers.get("location"),
    entetes: r.headers,
    html: r.headers.get("content-type")?.includes("html") ? await r.text() : "",
  }
}

/** Le formulaire du mot de passe. */
const deverrouiller = async (code: string, pw: string, o: Opts = {}) => {
  const corps = new URLSearchParams({ pw })
  const r = await POST(requeteDe(`/q/${code}`, o, {
    method: "POST", body: corps, headers: { "content-type": "application/x-www-form-urlencoded" },
  }), { params: Promise.resolve({ code }) })
  for (const f of banc.apres.splice(0)) await f()
  return { statut: r.status, vers: r.headers.get("location"), html: r.headers.get("content-type")?.includes("html") ? await r.text() : "" }
}

const scans = () => banc.base.scans ?? []
const evenementsDeLien = () => banc.base.instant_scan_events ?? []
const qrEnBase = (code: string) => (banc.base.qr_codes ?? []).find(q => q.short_code === code)
const lienEnBase = (code: string) => (banc.base.instant_qrs ?? []).find(q => q.short_code === code)

beforeEach(() => {
  banc.session = null
  banc.apres = []
  banc.rpc = []
  banc.rpcEnPanne = false
  banc.pannes = new Set()
  banc.sansJointure = false
  banc.alertes = []
  banc.base = {
    pages: [
      { id: PAGE, user_id: MOI, team_id: "eq1", slug: "le-comptoir", status: "published", title: "Le Comptoir" },
      { id: BROUILLON, user_id: MOI, team_id: "eq1", slug: "la-nouvelle-carte", status: "draft", title: "La nouvelle carte" },
    ],
    qr_codes: [
      { id: "qr_table", short_code: "table-4", user_id: MOI, page_id: PAGE, status: "active", dest_override: null, expires_at: null, pause_message: null },
      { id: "qr_vitrine", short_code: "vitrine", user_id: MOI, page_id: PAGE, status: "active", dest_override: { type: "url", value: "https://le-comptoir.fr/menu" }, expires_at: null, pause_message: null },
    ],
    blocks: [
      { id: "b1", page_id: PAGE, type: "call_button", is_visible: true, position: 1, content: { phone: "01 23 45 67 89" } },
    ],
    team_members: [{ id: "tm1", team_id: "eq1", user_id: EQUIPIER }],
    instant_qrs: [],
    scans: [],
    instant_scan_events: [],
  }
})

// ── La redirection, code par code ────────────────────────────────────────────
describe("un scan qui aboutit", () => {
  it("mène à la page du QR, avec le code du support dans l'adresse", async () => {
    const r = await scanner("table-4")
    expect(r.statut).toBe(302)
    expect(r.vers).toBe("https://qrowg.com/le-comptoir?s=table-4")
  })

  it("chaque code mène à SA destination — deux QR ne se confondent pas", async () => {
    expect((await scanner("table-4")).vers).toBe("https://qrowg.com/le-comptoir?s=table-4")
    expect((await scanner("vitrine")).vers).toBe("https://le-comptoir.fr/menu")
  })

  it("n'est jamais mis en cache : un QR imprimé doit pouvoir changer de destination", async () => {
    const r = await scanner("table-4")
    expect(r.entetes.get("cache-control")).toContain("no-store")
  })

  it("compte un scan, avec le pays, l'appareil et le QR", async () => {
    await scanner("table-4", { pays: "FR" })
    expect(scans()).toHaveLength(1)
    expect(scans()[0]).toMatchObject({ qr_code_id: "qr_table", page_id: PAGE, device: "mobile", country: "FR" })
  })

  it("ne stocke jamais l'adresse IP en clair", async () => {
    await scanner("table-4", { ip: "81.250.12.34" })
    const brut = JSON.stringify(scans()[0])
    expect(brut).not.toContain("81.250.12.34")
    expect(scans()[0].ip_hash).toMatch(/^[0-9a-f]{64}$/)
  })

  it("retient les paramètres de campagne de l'adresse scannée", async () => {
    await scanner("table-4", { params: "?utm_source=flyer&utm_campaign=noel&utm_medium=print" })
    expect(scans()[0]).toMatchObject({ utm_source: "flyer", utm_campaign: "noel", utm_medium: "print" })
  })
})

// ── Une destination renvoyée ─────────────────────────────────────────────────
describe("une destination renvoyée par le commerçant", () => {
  const renvoyer = (dest: unknown) => { qrEnBase("table-4")!.dest_override = dest }

  it("vers un lien, un téléphone, un e-mail : chacun son schéma", async () => {
    for (const [o, attendu] of [
      [{ type: "url", value: "https://autre.fr/carte" }, "https://autre.fr/carte"],
      [{ type: "phone", value: "0123456789" }, "tel:0123456789"],
      [{ type: "email", value: "bonjour@le-comptoir.fr" }, "mailto:bonjour@le-comptoir.fr"],
    ] as const) {
      renvoyer(o)
      expect((await scanner("table-4")).vers, JSON.stringify(o)).toBe(attendu)
    }
  })

  it("vers une autre page : le client y arrive, avec le code du support", async () => {
    renvoyer({ type: "page", value: PAGE })
    expect((await scanner("table-4")).vers).toBe("https://qrowg.com/le-comptoir?s=table-4")
  })

  it("vers une page NON PUBLIÉE : le mur du commerce, pas le 404 du site (défaut v419)", async () => {
    // Le défaut. Le commerçant renvoie son QR vers sa prochaine carte, encore en
    // brouillon — ou dépublie celle vers laquelle il l'avait renvoyé. Le client
    // devant la vitrine recevait le 404 générique de qrowg.com : pas le nom du
    // commerce, pas son numéro, rien. Tout ./joindreLeCommerce contourné.
    renvoyer({ type: "page", value: BROUILLON })
    const r = await scanner("table-4")
    expect(r.statut).toBe(404)
    expect(r.html).toContain("pas encore en ligne")
    expect(r.html).toContain("Le Comptoir")
    expect(r.html).toContain("tel:")           // le numéro que porte la page
    expect(r.vers).toBeNull()
    expect(scans()).toHaveLength(0)            // un scan qui échoue n'est pas un scan
  })

  it("vers une page publiée puis dépubliée : le mur aussi, sans toucher au QR", async () => {
    renvoyer({ type: "page", value: PAGE })
    banc.base.pages.find(p => p.id === PAGE)!.status = "draft"
    expect((await scanner("table-4")).statut).toBe(404)
    expect(qrEnBase("table-4")!.status).toBe("active")
  })

  it("en aperçu, le propriétaire voit quand même sa page non publiée", async () => {
    renvoyer({ type: "page", value: BROUILLON })
    const r = await scanner("table-4", { params: "?preview" })
    expect(r.vers).toBe("https://qrowg.com/la-nouvelle-carte?s=table-4")
    expect(scans()).toHaveLength(0)             // un aperçu n'est pas un client
  })

  it("vers une page qui n'existe plus : on retombe sur la page du QR", async () => {
    renvoyer({ type: "page", value: "page-supprimee" })
    expect((await scanner("table-4")).vers).toBe("https://qrowg.com/le-comptoir?s=table-4")
  })
})

// ── Le repli quand la jointure manque ────────────────────────────────────────
describe("quand la jointure ne revient pas", () => {
  it("le slug est relu — et la publication revérifiée (défaut v419)", async () => {
    // Ce repli existe parce qu'une colonne peut manquer en production. Il
    // relisait le slug sans jamais regarder le statut : une page en brouillon
    // redirigeait, par ce chemin, vers le 404 du site.
    banc.sansJointure = true
    expect((await scanner("table-4")).vers).toBe("https://qrowg.com/le-comptoir?s=table-4")

    banc.base.pages.find(p => p.id === PAGE)!.status = "draft"
    const r = await scanner("table-4")
    expect(r.statut).toBe(404)
    expect(r.html).toContain("pas encore en ligne")
  })
})

// ── Les murs ─────────────────────────────────────────────────────────────────
describe("quand le scan n'aboutit pas", () => {
  it("code inconnu : « Code inconnu » en 404", async () => {
    const r = await scanner("jamais-imprime")
    expect(r.statut).toBe(404)
    expect(r.html).toContain("ne correspond à aucune page")
    expect(scans()).toHaveLength(0)
  })

  it("QR en pause : 503, le message du commerçant, et son numéro", async () => {
    Object.assign(qrEnBase("table-4")!, { status: "paused", pause_message: "Fermé jusqu'au 5 janvier." })
    const r = await scanner("table-4")
    expect(r.statut).toBe(503)
    expect(r.html).toContain("Fermé jusqu&#39;au 5 janvier.")
    expect(r.html).toContain("tel:")
    expect(scans()).toHaveLength(0)
  })

  it("QR expiré ou archivé : 410", async () => {
    for (const st of ["expired", "archived"]) {
      qrEnBase("table-4")!.status = st
      expect((await scanner("table-4")).statut, st).toBe(410)
    }
  })

  it("une date d'expiration passée expire le QR en base, une fois", async () => {
    Object.assign(qrEnBase("table-4")!, { expires_at: "2020-01-01T00:00:00Z" })
    const r = await scanner("table-4")
    expect(r.statut).toBe(410)
    expect(qrEnBase("table-4")!.status).toBe("expired")
  })

  it("page du QR en brouillon : le mur, sauf en aperçu", async () => {
    banc.base.pages.find(p => p.id === PAGE)!.status = "draft"
    expect((await scanner("table-4")).statut).toBe(404)
    expect((await scanner("table-4", { params: "?preview" })).vers).toBe("https://qrowg.com/le-comptoir?s=table-4")
  })

  it("aucun de ces écrans n'est indexable — un mur ne doit pas porter le nom du commerce sur Google", async () => {
    qrEnBase("table-4")!.status = "paused"
    const r = await scanner("table-4")
    expect(r.entetes.get("x-robots-tag")).toBe("noindex, nofollow")
    expect(r.entetes.get("cache-control")).toContain("no-store")
  })

  it("la redirection, elle, ne porte aucun en-tête de non-indexation", async () => {
    // Elle doit rester explorable : un lien vers un QR transmet sa valeur à la
    // destination.
    expect((await scanner("table-4")).entetes.get("x-robots-tag")).toBeNull()
  })
})

// ── Qui ne compte pas ────────────────────────────────────────────────────────
describe("qui n'est pas un client", () => {
  it("le commerçant qui scanne son propre QR", async () => {
    banc.session = { id: MOI }
    const r = await scanner("table-4", { connecte: true })
    expect(r.vers).toBe("https://qrowg.com/le-comptoir?s=table-4")   // il arrive bien
    expect(scans()).toHaveLength(0)                                   // mais il ne compte pas
  })

  it("un membre de son équipe non plus", async () => {
    banc.session = { id: EQUIPIER }
    await scanner("table-4", { connecte: true })
    expect(scans()).toHaveLength(0)
  })

  it("un client qui a par ailleurs un compte QRowg compte, lui", async () => {
    banc.session = { id: CLIENT }
    await scanner("table-4", { connecte: true })
    expect(scans()).toHaveLength(1)
  })

  it("un robot : il est redirigé, il n'est pas compté", async () => {
    for (const ua of ["Mozilla/5.0 (compatible; Googlebot/2.1)", "WhatsApp/2.23", "facebookexternalhit/1.1"]) {
      const r = await scanner("table-4", { ua })
      expect(r.vers, ua).toBe("https://qrowg.com/le-comptoir?s=table-4")
    }
    expect(scans()).toHaveLength(0)
  })

  it("au-delà de 20 scans par minute pour un même code et une même adresse", async () => {
    for (let i = 0; i < 25; i++) await scanner("table-4", { ip: "7.7.7.1" })
    expect(scans()).toHaveLength(20)
  })
})

// ── Les QR de lien (instant_qrs) ─────────────────────────────────────────────
describe("un QR de lien", () => {
  const poser = (l: Record<string, any>) => {
    banc.base.instant_qrs.push({
      id: `i_${l.short_code}`, user_id: MOI, dynamic: true, status: "active",
      expires_at: null, total_scans: 3, password_hash: null, ...l,
    })
  }

  it("mène à son lien, et compte le scan dans la base", async () => {
    poser({ short_code: "promo", kind: "link", dest_url: "https://exemple.fr/promo" })
    const r = await scanner("promo")
    expect(r.vers).toBe("https://exemple.fr/promo")
    expect(banc.rpc).toEqual([{ nom: "increment_scan_lien", args: { p_id: "i_promo" } }])
    expect(evenementsDeLien()[0]).toMatchObject({ instant_qr_id: "i_promo", device: "mobile" })
  })

  it("si la fonction d'incrément manque, l'ancienne écriture prend le relais", async () => {
    banc.rpcEnPanne = true
    poser({ short_code: "promo", kind: "link", dest_url: "https://exemple.fr/promo" })
    await scanner("promo")
    expect(lienEnBase("promo")!.total_scans).toBe(4)
  })

  it("appel et e-mail gardent leur schéma", async () => {
    poser({ short_code: "appel", kind: "phone", dest_url: "tel:+33102030405" })
    poser({ short_code: "ecrire", kind: "email", dest_url: "mailto:bonjour@exemple.fr" })
    expect((await scanner("appel")).vers).toBe("tel:+33102030405")
    expect((await scanner("ecrire")).vers).toBe("mailto:bonjour@exemple.fr")
  })

  it("une note s'affiche, échappée", async () => {
    poser({ short_code: "note", kind: "text", dest_url: "Ouvert <b>dimanche</b>" })
    const r = await scanner("note")
    expect(r.statut).toBe(200)
    expect(r.html).toContain("&lt;b&gt;dimanche&lt;/b&gt;")
    expect(r.html).not.toContain("<b>dimanche</b>")
  })

  it("un Wi-Fi rend son réseau et son mot de passe lisibles", async () => {
    poser({ short_code: "wifi", kind: "wifi", dest_url: "WIFI:S:Le Comptoir;T:WPA;P:cafe2026;;" })
    const r = await scanner("wifi")
    expect(r.html).toContain("Le Comptoir")
    expect(r.html).toContain("cafe2026")
    expect(r.html).toContain("WPA")
  })

  it("un Wi-Fi dont le nom contient un point-virgule échappé reste lisible", async () => {
    poser({ short_code: "wifi2", kind: "wifi", dest_url: "WIFI:S:Chez\\;Nous;T:WPA;P:abc;;" })
    expect((await scanner("wifi2")).html).toContain("Chez;Nous")
  })

  it("un contact se télécharge en carte de visite", async () => {
    poser({ short_code: "carte", kind: "contact", dest_url: "BEGIN:VCARD\nFN:Paul\nEND:VCARD" })
    const r = await scanner("carte")
    expect(r.html).toContain('download="contact.vcf"')
    expect(r.html).toContain("data:text/vcard")
  })

  it("en pause ou expiré : le mur, et aucun scan", async () => {
    poser({ short_code: "pause", kind: "link", dest_url: "https://x.fr", status: "paused" })
    poser({ short_code: "fini", kind: "link", dest_url: "https://x.fr", status: "expired" })
    expect((await scanner("pause")).statut).toBe(503)
    expect((await scanner("fini")).statut).toBe(410)
    expect(banc.rpc).toEqual([])
  })

  it("une date passée l'expire en base", async () => {
    poser({ short_code: "hier", kind: "link", dest_url: "https://x.fr", expires_at: "2020-01-01T00:00:00Z" })
    expect((await scanner("hier")).statut).toBe(410)
    expect(lienEnBase("hier")!.status).toBe("expired")
  })

  it("un QR de lien STATIQUE n'est pas résolu ici : son contenu est dans le QR", async () => {
    poser({ short_code: "statique", kind: "link", dest_url: "https://x.fr", dynamic: false })
    expect((await scanner("statique")).statut).toBe(404)
  })
})

// ── Le mot de passe ──────────────────────────────────────────────────────────
describe("un lien protégé par mot de passe", () => {
  beforeEach(() => {
    banc.base.instant_qrs.push({
      id: "i_prive", short_code: "prive", user_id: MOI, dynamic: true, kind: "link",
      dest_url: "https://exemple.fr/prive", status: "active", expires_at: null,
      total_scans: 0, password_hash: hashLinkPassword("ouvre-toi"),
    })
  })

  it("demande le mot de passe, et ne laisse rien filtrer de la destination", async () => {
    const r = await scanner("prive")
    expect(r.statut).toBe(401)
    expect(r.html).toContain("Mot de passe requis")
    expect(r.html).not.toContain("exemple.fr/prive")
    expect(banc.rpc).toEqual([])
  })

  it("le bon mot de passe ouvre — par une page-relais, jamais par une redirection", async () => {
    // Une redirection après l'envoi d'un formulaire est annulée en silence par
    // Safari et Chrome (`form-action 'self'`) : le bon mot de passe donnait le
    // même écran vide qu'un mauvais.
    const r = await deverrouiller("prive", "ouvre-toi")
    expect(r.statut).toBe(200)
    expect(r.vers).toBeNull()
    expect(r.html).toContain("https://exemple.fr/prive")
    expect(r.html).toContain("Lien déverrouillé")
    expect(banc.rpc).toHaveLength(1)
  })

  it("le mauvais mot de passe le dit, et ne compte pas de scan", async () => {
    const r = await deverrouiller("prive", "au-hasard")
    expect(r.statut).toBe(401)
    expect(r.html).toContain("Mot de passe incorrect")
    expect(banc.rpc).toEqual([])
  })

  it("cinq essais par quart d'heure, puis on patiente", async () => {
    const o = { ip: "7.7.7.9" }
    for (let i = 0; i < 5; i++) expect((await deverrouiller("prive", `essai${i}`, o)).statut).toBe(401)
    const r = await deverrouiller("prive", "essai6", o)
    expect(r.statut).toBe(429)
    expect(r.html).toContain("Trop d")
  })

  it("un mot de passe démesuré est refusé sans être comparé", async () => {
    expect((await deverrouiller("prive", "a".repeat(200))).statut).toBe(429)
  })

  it("le mot de passe dans l'adresse ne déverrouille rien", async () => {
    // Il y passait, autrefois : donc dans l'historique du navigateur et les
    // journaux du serveur.
    const r = await scanner("prive", { params: "?pw=ouvre-toi" })
    expect(r.statut).toBe(401)
    expect(r.html).toContain("Mot de passe requis")
  })
})

// ── Une panne ────────────────────────────────────────────────────────────────
describe("quand la base ne répond pas", () => {
  it("ce n'est pas un « code inconnu » : « Indisponible », temporaire, et l'alerte part", async () => {
    // Un code jamais servi avec succès : la mémoire du secours est celle du
    // module (lib/derniereDestination) et survit d'un test à l'autre, comme
    // elle survit d'un scan à l'autre sur une instance chaude.
    banc.base.qr_codes.push({ id: "qr_neuf", short_code: "jamais-servi", user_id: MOI, page_id: PAGE, status: "active", dest_override: null, expires_at: null, pause_message: null })
    banc.pannes.add("qr_codes")
    const r = await scanner("jamais-servi")
    expect(r.statut).toBe(503)
    expect(r.entetes.get("retry-after")).toBe("30")
    expect(r.html).not.toContain("ne correspond à aucune page")
    expect(banc.alertes[0]).toMatchObject({ code: "jamais-servi", secours: false })
  })

  it("la dernière destination connue sert de secours au scan suivant", async () => {
    await scanner("table-4")
    banc.pannes.add("qr_codes")
    const r = await scanner("table-4")
    expect(r.statut).toBe(302)
    expect(r.vers).toBe("https://qrowg.com/le-comptoir?s=table-4")
    expect(banc.alertes[0]).toMatchObject({ secours: true })
  })

  it("un code vide renvoie à l'accueil, sans rien chercher", async () => {
    const r = await GET(requeteDe("/q/", {}), { params: Promise.resolve({ code: "" }) })
    expect(r.status).toBe(302)
    expect(r.headers.get("location")).toContain("/")
  })
})

// ── Vague 2, point 6 : un contenu suspendu après un signalement ─────────────
describe("un QR suspendu par la modération", () => {
  it("QR de page : 451, « Contenu suspendu », sans le nom ni le numéro du commerce, et rien ne compte", async () => {
    Object.assign(qrEnBase("table-4")!, { suspendu_le: "2026-12-13T10:00:00Z" })
    const r = await scanner("table-4")
    expect(r.statut).toBe(451)
    expect(r.vers).toBeNull()
    expect(r.html).toContain("Contenu suspendu")
    expect(r.html).not.toContain("Le Comptoir")
    expect(r.html).not.toContain("01 23 45 67 89")
    expect(r.entetes.get("x-robots-tag")).toContain("noindex")
    expect(scans()).toHaveLength(0)
  })

  it("même son lien forcé ne s'ouvre plus, ni pour l'aperçu du propriétaire", async () => {
    Object.assign(qrEnBase("vitrine")!, { suspendu_le: "2026-12-13T10:00:00Z" })
    expect((await scanner("vitrine")).statut).toBe(451)
    expect((await scanner("vitrine", { params: "?preview=1" })).statut).toBe(451)
  })

  it("QR de lien : 451 avant le mot de passe, sans compter le scan", async () => {
    banc.base.instant_qrs.push({ id: "i_x", short_code: "promo", user_id: MOI, dynamic: true, status: "active", kind: "link",
      dest_url: "https://faux-site.example/connexion", expires_at: null, total_scans: 0, password_hash: "h", suspendu_le: "2026-12-13T10:00:00Z" })
    const r = await scanner("promo")
    expect(r.statut).toBe(451)
    expect(r.html).toContain("Contenu suspendu")
    expect(r.html).not.toContain("faux-site")
    expect(evenementsDeLien()).toHaveLength(0)
  })

  it("non suspendu : la colonne absente (migration à venir) ne change rien", async () => {
    expect(qrEnBase("table-4")).not.toHaveProperty("suspendu_le")
    expect((await scanner("table-4")).vers).toBe("https://qrowg.com/le-comptoir?s=table-4")
  })
})

describe("les coordonnées du mur viennent de la page en ligne (D1-B)", () => {
  const version = { title: "Le Comptoir en ligne", blocks: [
    { id: "b2", type: "call_button", is_visible: false, position: 0, content: { phone: "07 00 00 00 00" } },
    { id: "b1", type: "call_button", is_visible: true, position: 1, content: { phone: "09 88 77 66 55" } },
  ] }
  it("numéro publié, jamais celui du brouillon ni d'un bloc masqué", async () => {
    Object.assign(banc.base.pages[0], { version_publiee: version })
    Object.assign(qrEnBase("table-4")!, { status: "paused" })
    const { html } = await scanner("table-4")
    expect(html).toMatch(/tel:\+?0988776655|tel:\+33988776655/)
    expect(html).toContain("Le Comptoir en ligne")
    expect(html).not.toContain("0123456789")
    expect(html).not.toContain("0700000000")
  })
  it("page hors ligne : son ancienne version ne ressort pas", async () => {
    Object.assign(banc.base.pages[0], { version_publiee: version, status: "draft" })
    Object.assign(qrEnBase("table-4")!, { status: "paused" })
    expect((await scanner("table-4")).html).not.toContain("0988776655")
  })
})

describe("« Signaler ce QR » sous les murs", () => {
  it("sous un mur d'un QR connu : le lien mène au formulaire, pour ce code", async () => {
    Object.assign(qrEnBase("table-4")!, { status: "paused" })
    expect((await scanner("table-4")).html).toContain('href="https://qrowg.com/signaler?qr=table-4"')
    Object.assign(qrEnBase("table-4")!, { status: "active", suspendu_le: "2026-12-13T10:00:00Z" })
    expect((await scanner("table-4")).html).toContain("signaler?qr=table-4")
  })

  it("pas sous « code inconnu » : il n'y a rien à signaler", async () => {
    expect((await scanner("jamais-imprime")).html).not.toContain("signaler")
  })
})
