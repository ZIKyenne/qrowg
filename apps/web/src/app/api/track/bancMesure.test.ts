import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { NextRequest } from "next/server"

// La mesure — /api/track, la route qui écrit TOUS les chiffres que voit le
// commerçant : une visite, un clic, un bloc regardé. Jouée contre une fausse
// base, le vrai limiteur de débit (repli mémoire) et un Resend intercepté.
//
// Elle était la plus lue et la moins jouée du produit : six fichiers de tests
// relisaient son TEXTE (`expect(route).toContain(...)`) pour prouver qu'une
// ligne existe. Une ligne qui existe n'est pas un chiffre qui arrive — c'est
// précisément ainsi qu'un filtre sur un enum avait mis les statistiques à zéro
// pendant deux mois sans qu'aucun test ne bronche.
//
// Ce qu'on regarde ici n'est jamais la réponse HTTP (elle vaut « ok » presque
// toujours, exprès, pour ne rien apprendre à qui sonde) mais ce qui est ÉCRIT
// EN BASE après l'appel.

const banc = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://banc.supabase.co"
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "cle-anon"
  process.env.SUPABASE_SERVICE_ROLE_KEY = "cle-service"
  process.env.RESEND_API_KEY = "cle-resend"
  return {
    session: null as null | { id: string },
    base: {} as Record<string, Record<string, any>[]>,
    echecs: [] as ((table: string, ligne: any) => any)[],
    courriers: [] as { to: unknown; subject: unknown }[],
  }
})

const PAGE = "11111111-1111-4111-8111-111111111111"
const AUTREPAGE = "22222222-2222-4222-8222-222222222222"
const MOI = "u_proprietaire", CLIENT = "u_client", EQUIPIER = "u_equipier"
let seq = 0

// ── La fausse base ────────────────────────────────────────────────────────────
// Assez de Supabase pour cette route : select/insert/update, les filtres qu'elle
// utilise, et un `insert().select("id")` qui rend l'identifiant écrit (l'alerte
// « premier scan » s'en sert pour savoir si c'est bien elle qui a écrit).
function requete(table: string) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  const ordres: [string, boolean][] = []
  let op: "select" | "insert" | "update" = "select"
  let lignes: Record<string, any>[] = [], charge: any = null, limite = Infinity
  const t = () => (banc.base[table] ??= [])
  const garde = (l: Record<string, any>) => filtres.every(f => f(l))
  const executer = (): { data: any; error: any } => {
    if (op === "insert") {
      for (const l of lignes) for (const e of banc.echecs) { const err = e(table, l); if (err) return { data: null, error: err } }
      const faites = lignes.map(l => ({
        id: `${table}_${++seq}`,
        // Les colonnes que le schema laisse a NULL : la fausse base les pose,
        // sinon une attribution absente serait `undefined` et non `null`.
        ...(table === "page_views" ? { qr_source: null, viewed_at: new Date(Date.now() + ++seq).toISOString() } : {}),
        ...(table === "block_clicks" ? { qr_source: null } : {}),
        ...l,
      }))
      t().push(...faites)
      return { data: faites, error: null }
    }
    if (op === "update") {
      const ls = t().filter(garde)
      ls.forEach(l => Object.assign(l, charge))
      return { data: null, error: null }
    }
    let ls = t().filter(garde)
    for (const [c, asc] of [...ordres].reverse())
      ls = [...ls].sort((a, b) => (a[c] < b[c] ? -1 : a[c] > b[c] ? 1 : 0) * (asc ? 1 : -1))
    return { data: ls.slice(0, limite), error: null }
  }
  const une = async () => {
    const r = executer()
    if (r.error) return r
    return { ...r, data: r.data?.[0] ?? null }
  }
  const q: any = {
    select() { return q },
    insert(p: any) { op = "insert"; lignes = Array.isArray(p) ? p : [p]; return q },
    update(p: any) { op = "update"; charge = p; return q },
    eq(c: string, v: unknown) { filtres.push(l => l[c] === v); return q },
    in(c: string, vs: readonly unknown[]) { filtres.push(l => vs.includes(l[c])); return q },
    order(c: string, o?: { ascending?: boolean }) { ordres.push([c, o?.ascending ?? true]); return q },
    limit(n: number) { limite = n; return q },
    maybeSingle: une, single: une,
    then(ok: any, ko: any) { return Promise.resolve(executer()).then(ok, ko) },
  }
  return q
}

vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ from: requete }) }))
vi.mock("@supabase/ssr", () => ({
  // Le visiteur ordinaire n'a aucun cookie Qrowg : `utilisateurDesCookies` rend
  // null sans jamais arriver ici. Avec un cookie, c'est la session du banc.
  createServerClient: () => ({ auth: { getUser: async () => ({ data: { user: banc.session } }) } }),
}))

import { POST as suivre } from "./route"
import { SUJET_PREMIER_SCAN } from "@/lib/premierScan"
import { KIND_SIGNATURE } from "@/lib/signatureQrowg"

// ── L'appel, tel qu'un navigateur le fait ─────────────────────────────────────
// `ip` change à chaque test : le limiteur de débit joué est le VRAI (repli
// mémoire), et ses compteurs survivent d'un test à l'autre.
let ip = 0
type Opts = { ip?: string; referer?: string; ua?: string; pays?: string; connecte?: boolean }
const appel = (corps: unknown, o: Opts = {}) => {
  const h: Record<string, string> = {
    "content-type": "application/json",
    "x-forwarded-for": o.ip ?? `10.0.0.${++ip}`,
    "user-agent": o.ua ?? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
  }
  if (o.referer) h.referer = o.referer
  if (o.pays) h["x-vercel-ip-country"] = o.pays
  if (o.connecte) h.cookie = "sb-banc-auth-token=jeton"
  return suivre(new NextRequest("https://qrowg.com/api/track", {
    method: "POST", headers: h,
    body: typeof corps === "string" ? corps : JSON.stringify(corps),
  }))
}

const vues = () => banc.base.page_views ?? []
const clics = () => banc.base.block_clicks ?? []
const evenements = () => banc.base.page_events ?? []
const compteur = () => (banc.base.pages ?? []).find(p => p.id === PAGE)?.total_views

beforeEach(() => {
  banc.session = null
  banc.echecs = []
  banc.courriers = []
  banc.base = {
    pages: [
      { id: PAGE, user_id: MOI, team_id: "eq1", status: "published", title: "La carte", total_views: 7 },
      { id: AUTREPAGE, user_id: CLIENT, team_id: null, status: "published", title: "Ailleurs", total_views: 0 },
    ],
    qr_codes: [
      { id: "qr1", short_code: "tablier", page_id: PAGE, dest_override: null },
      { id: "qr2", short_code: "ailleurs", page_id: AUTREPAGE, dest_override: null },
      { id: "qr3", short_code: "renvoi", page_id: AUTREPAGE, dest_override: { type: "page", value: PAGE } },
    ],
    profiles: [{ id: MOI, email: "patron@exemple.fr", full_name: "Pat", preferences: {} }],
    team_members: [{ id: "tm1", team_id: "eq1", user_id: EQUIPIER }],
    page_views: [], block_clicks: [], page_events: [],
  }
  vi.stubGlobal("fetch", vi.fn(async (url: any, init: any) => {
    if (String(url).includes("api.resend.com")) {
      banc.courriers.push(JSON.parse(String(init?.body)))
      return new Response("{}", { status: 200 })
    }
    throw new Error(`appel réseau non prévu : ${url}`)
  }))
})
afterEach(() => vi.unstubAllGlobals())

// ── Une visite ordinaire ──────────────────────────────────────────────────────
describe("une visite", () => {
  it("écrit une ligne, et c'est le SERVEUR qui décide de la source et de l'appareil", async () => {
    await appel({ type: "view", pageId: PAGE, source: "instagram", device: "mobile", session_id: "s1", referrer: "https://instagram.com/x" }, { pays: "fr" })
    expect(vues()).toHaveLength(1)
    expect(vues()[0]).toMatchObject({ page_id: PAGE, source: "instagram", device: "mobile", session_id: "s1", country: "FR", qr_source: null })
  })

  it("compte la visite dans le chiffre de la page", async () => {
    await appel({ type: "view", pageId: PAGE })
    expect(compteur()).toBe(8)
  })

  it("une source inventée devient « direct » plutôt que d'entrer brute en base", async () => {
    await appel({ type: "view", pageId: PAGE, source: "<script>", device: "frigo" })
    expect(vues()[0]).toMatchObject({ source: "direct", device: "unknown" })
  })

  it("« qr_scan » revendiqué sans preuve est écrit « direct » — et ne prévient personne", async () => {
    // L'identifiant de la page est dans le HTML public : il suffisait de le
    // relever et de poster `source: "qr_scan"` pour fabriquer un scan, et le
    // premier appel envoyait « Votre premier scan » au commerçant.
    await appel({ type: "view", pageId: PAGE, source: "qr_scan" })
    expect(vues()[0]).toMatchObject({ source: "direct", qr_source: null })
    expect(banc.courriers).toHaveLength(0)
  })

  it("un support annoncé dans le corps n'est pas une preuve, même s'il existe", async () => {
    // LE défaut de ce lot. Le code d'un support est imprimé sur l'affiche et
    // reste dans l'URL après chaque scan ; l'identifiant de la page est dans le
    // HTML public. Avec les deux, cet appel s'inscrivait autant de scans qu'il
    // voulait sous le support de son choix — et le premier déclenchait
    // « Votre premier scan sur QRowg » chez le commerçant.
    for (let i = 0; i < 3; i++) await appel({ type: "view", pageId: PAGE, qrSource: "tablier" })
    expect(vues().map(v => [v.source, v.qr_source])).toEqual([["direct", null], ["direct", null], ["direct", null]])
    expect(banc.courriers).toHaveLength(0)
  })

  it("un clic non plus : son support se lit dans l'URL, pas dans le corps", async () => {
    await appel({ type: "click", pageId: PAGE, clickTarget: "tel:+33", qrSource: "tablier" })
    expect(clics()[0].qr_source).toBeNull()
  })

  it("un identifiant de page qui n'est pas un identifiant : refusé", async () => {
    for (const p of [undefined, "", "la-carte", PAGE + "x", 42]) {
      expect((await appel({ type: "view", pageId: p })).status, String(p)).toBe(400)
    }
    expect(vues()).toHaveLength(0)
  })

  it("un corps illisible ou un type inconnu : refusé, rien écrit", async () => {
    expect((await appel("{pas du json")).status).toBe(400)
    expect((await appel({ type: "vuue", pageId: PAGE })).status).toBe(400)
    expect(vues()).toHaveLength(0)
  })
})

// ── Un scan prouvé ────────────────────────────────────────────────────────────
describe("un scan", () => {
  const DEPUIS_LE_TABLIER = "https://qrowg.com/la-carte?s=tablier"

  it("le code porté par l'URL de la page attribue la visite à son support", async () => {
    await appel({ type: "view", pageId: PAGE, source: "direct" }, { referer: DEPUIS_LE_TABLIER })
    expect(vues()[0]).toMatchObject({ source: "qr_scan", qr_source: "tablier" })
  })

  it("une destination renvoyée vers une autre page compte pour la page d'arrivée", async () => {
    await appel({ type: "view", pageId: PAGE }, { referer: "https://qrowg.com/la-carte?s=renvoi" })
    expect(vues()[0]).toMatchObject({ source: "qr_scan", qr_source: "renvoi" })
  })

  it("un code qui mène ailleurs, ou qui n'existe pas, n'attribue rien", async () => {
    for (const code of ["ailleurs", "jamais-cree"]) {
      banc.base.page_views = []
      await appel({ type: "view", pageId: PAGE }, { referer: `https://qrowg.com/la-carte?s=${code}` })
      expect(vues()[0], code).toMatchObject({ source: "direct", qr_source: null })
    }
  })

  it("le tout premier scan prévient le commerçant, et lui seul", async () => {
    await appel({ type: "view", pageId: PAGE }, { referer: DEPUIS_LE_TABLIER })
    expect(banc.courriers).toHaveLength(1)
    expect(banc.courriers[0]).toMatchObject({ to: ["patron@exemple.fr"], subject: SUJET_PREMIER_SCAN })
  })

  it("le deuxième scan ne renvoie rien — le commerçant n'est pas notifié à chaque client", async () => {
    await appel({ type: "view", pageId: PAGE }, { referer: DEPUIS_LE_TABLIER })
    await appel({ type: "view", pageId: PAGE }, { referer: DEPUIS_LE_TABLIER })
    expect(vues()).toHaveLength(2)
    expect(banc.courriers).toHaveLength(1)
  })

  it("l'alerte coupée dans les réglages ne part pas, mais la visite est quand même comptée", async () => {
    banc.base.profiles[0].preferences = { scan_alert: false }
    await appel({ type: "view", pageId: PAGE }, { referer: DEPUIS_LE_TABLIER })
    expect(vues()).toHaveLength(1)
    expect(banc.courriers).toHaveLength(0)
  })

  it("le compteur de la page ne monte PAS : le déclencheur du schéma l'a fait sur `scans`", async () => {
    await appel({ type: "view", pageId: PAGE }, { referer: DEPUIS_LE_TABLIER })
    expect(compteur()).toBe(7)
  })

  it("MESURÉ, PAS RÉSOLU : un lien partagé après un scan échappe au compteur", async () => {
    // Le visiteur scanne, puis envoie l'adresse de son navigateur à un ami :
    // elle porte encore `?s=tablier`. Pour la mesure, l'ami arrive donc « par le
    // support » — défendable, le lien vient bien de là — mais aucune redirection
    // /q/[code] n'a eu lieu, donc aucune ligne dans `scans`, donc le déclencheur
    // n'a rien incrémenté. Et cette route s'abstient, croyant qu'il l'a fait.
    //
    // Résultat : ces visites manquent à `pages.total_views`, le chiffre que le
    // commerçant voit en premier. Même chose au-delà de 20 scans/minute pour un
    // même code et une même IP, que la redirection cesse d'enregistrer.
    //
    // Ce test ne valide pas ce comportement : il le CHIFFRE, pour que la
    // correction (une marque posée par la redirection, ou un compteur qui cesse
    // de dépendre d'une autre table) se décide sur une mesure et pas au doigt
    // mouillé. Voir le relevé dans lib/compteursDePage.
    for (let i = 0; i < 4; i++) await appel({ type: "view", pageId: PAGE }, { referer: DEPUIS_LE_TABLIER })
    expect(vues()).toHaveLength(4)
    expect(vues().every(v => v.source === "qr_scan")).toBe(true)
    expect(compteur()).toBe(7)
  })

  it("un e-mail impossible ne fait pas perdre la visite", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("Resend injoignable") }))
    await appel({ type: "view", pageId: PAGE }, { referer: DEPUIS_LE_TABLIER })
    expect(vues()).toHaveLength(1)
  })
})

// ── Ce qui ne doit rien écrire ────────────────────────────────────────────────
describe("ce qui ne compte pas", () => {
  it("le commerçant sur sa propre page : ni visite, ni clic, ni bloc regardé", async () => {
    banc.session = { id: MOI }
    await appel({ type: "view", pageId: PAGE }, { connecte: true })
    await appel({ type: "click", pageId: PAGE, clickTarget: "tel:+33" }, { connecte: true })
    await appel({ type: "events", pageId: PAGE, rows: [{ kind: "scroll", ref: "50" }] }, { connecte: true })
    expect([vues().length, clics().length, evenements().length, compteur()]).toEqual([0, 0, 0, 7])
  })

  it("un membre de son équipe non plus", async () => {
    banc.session = { id: EQUIPIER }
    await appel({ type: "view", pageId: PAGE }, { connecte: true })
    expect(vues()).toHaveLength(0)
  })

  it("un client connecté à son propre compte QRowg compte, lui", async () => {
    banc.session = { id: CLIENT }
    await appel({ type: "view", pageId: PAGE }, { connecte: true })
    expect(vues()).toHaveLength(1)
  })

  it("un robot qui exécute le script de la page n'est pas un visiteur", async () => {
    for (const ua of ["Mozilla/5.0 (compatible; Googlebot/2.1)", "WhatsApp/2.23", "HeadlessChrome/120"]) {
      await appel({ type: "view", pageId: PAGE }, { ua })
      await appel({ type: "click", pageId: PAGE, clickTarget: "x" }, { ua })
    }
    expect([vues().length, clics().length, compteur()]).toEqual([0, 0, 7])
  })

  it("une page en brouillon, ou qui n'existe plus, n'enregistre rien", async () => {
    banc.base.pages[0].status = "draft"
    await appel({ type: "view", pageId: PAGE })
    await appel({ type: "view", pageId: "33333333-3333-4333-8333-333333333333" })
    expect(vues()).toHaveLength(0)
  })
})

// ── Les clics ─────────────────────────────────────────────────────────────────
describe("un clic", () => {
  it("écrit sa cible, son bloc et son support", async () => {
    await appel({ type: "click", pageId: PAGE, blockId: "b7", clickTarget: "tel:+33102030405" },
      { referer: "https://qrowg.com/la-carte?s=tablier" })
    expect(clics()[0]).toMatchObject({ page_id: PAGE, block_id: "b7", click_target: "tel:+33102030405", qr_source: "tablier" })
  })

  it("sur un bloc retiré du brouillon mais encore en ligne : compté, avec son support, sans le bloc (D1-B)", async () => {
    banc.echecs.push((t, l) => t === "block_clicks" && l.block_id ? { code: "23503", message: "violates foreign key constraint" } : null)
    await appel({ type: "click", pageId: PAGE, blockId: "b_retire", clickTarget: "tel:+33102030405" },
      { referer: "https://qrowg.com/la-carte?s=tablier" })
    expect(clics()).toHaveLength(1)
    expect(clics()[0]).toMatchObject({ page_id: PAGE, block_id: null, click_target: "tel:+33102030405", qr_source: "tablier" })
  })

  it("une base sans la colonne du support garde le clic et son bloc ; une base en panne n'écrit rien", async () => {
    banc.echecs.push((t, l) => t === "block_clicks" && "qr_source" in l ? { code: "PGRST204", message: "qr_source" } : null)
    await appel({ type: "click", pageId: PAGE, blockId: "b7", clickTarget: "x" }, { referer: "https://qrowg.com/la-carte?s=tablier" })
    expect(clics()).toHaveLength(1)
    expect(clics()[0]).toMatchObject({ block_id: "b7", qr_source: null })
    banc.echecs.push(t => t === "block_clicks" ? { code: "XX000", message: "panne" } : null)
    await appel({ type: "click", pageId: PAGE, blockId: "b7", clickTarget: "y" })
    expect(clics()).toHaveLength(1)
  })

  it("un clic sans cible n'est pas un clic", async () => {
    await appel({ type: "click", pageId: PAGE, blockId: "b7" })
    await appel({ type: "click", pageId: PAGE, clickTarget: "" })
    expect(clics()).toHaveLength(0)
  })

  it("une cible interminable est coupée, pas refusée", async () => {
    await appel({ type: "click", pageId: PAGE, clickTarget: "https://x.fr/" + "a".repeat(900) })
    expect(clics()[0].click_target).toHaveLength(500)
  })
})

// ── Les blocs regardés ────────────────────────────────────────────────────────
describe("les événements d'engagement", () => {
  const envoyer = (rows: unknown[]) => appel({ type: "events", pageId: PAGE, rows })

  it("les genres que le produit sait lire passent, les autres tombent", async () => {
    await envoyer([
      { kind: "scroll", ref: "50" },
      { kind: "impression", ref: "b1" },
      { kind: "tap", ref: "b1", x: 0.5, y: 0.25 },
      { kind: "dwell", ref: "b1", value: 12 },
      { kind: KIND_SIGNATURE, ref: "pied" },
      { kind: "achat", ref: "b1" },
      { kind: "delete", ref: "b1" },
      null,
    ])
    expect(evenements().map(e => e.kind)).toEqual(["scroll", "impression", "tap", "dwell", KIND_SIGNATURE])
  })

  it("un lot démesuré est coupé à 80 lignes", async () => {
    await envoyer(Array.from({ length: 300 }, (_, i) => ({ kind: "impression", ref: `b${i}` })))
    expect(evenements()).toHaveLength(80)
  })

  it("une durée absurde est bornée, pas crue", async () => {
    await envoyer([{ kind: "dwell", ref: "b1", value: -5 }, { kind: "dwell", ref: "b2", value: 99999999 }, { kind: "dwell", ref: "b3", value: "longtemps" }])
    expect(evenements().map(e => e.value)).toEqual([0, 86400, 0])
  })

  it("un tap hors du cadre est ramené dans le cadre", async () => {
    await envoyer([{ kind: "tap", ref: "b1", x: 42, y: -3 }, { kind: "tap", ref: "b2", x: 0.1234, y: 0.9 }])
    expect(evenements().map(e => [e.x, e.y])).toEqual([[0, 0], [0.123, 0.9]])
  })

  it("une référence absente ne vide pas la ligne", async () => {
    await envoyer([{ kind: "impression" }, { kind: "impression", ref: "" }])
    expect(evenements().map(e => e.ref)).toEqual(["-", "-"])
  })
})

// ── Les limites ───────────────────────────────────────────────────────────────
describe("les limites de débit", () => {
  it("au-delà de 20 visites par minute sur une même page, la même IP n'écrit plus", async () => {
    for (let i = 0; i < 25; i++) await appel({ type: "view", pageId: PAGE }, { ip: "9.9.9.1" })
    expect(vues()).toHaveLength(20)
    expect(compteur()).toBe(27)
  })

  it("au-delà de 60 appels par minute, la même IP est refusée tout court", async () => {
    let refus = 0
    for (let i = 0; i < 70; i++) if ((await appel({ type: "click", pageId: PAGE, clickTarget: "x" }, { ip: "9.9.9.2" })).status === 429) refus++
    expect(refus).toBe(10)
    expect(clics()).toHaveLength(60)
  })

  it("un lot d'événements par page est plafonné à 10 par minute", async () => {
    for (let i = 0; i < 14; i++) await appel({ type: "events", pageId: PAGE, rows: [{ kind: "impression", ref: `b${i}` }] }, { ip: "9.9.9.3" })
    expect(evenements()).toHaveLength(10)
  })
})

// ── Une écriture qui échoue ───────────────────────────────────────────────────
describe("quand la base refuse", () => {
  // La contrainte de `page_events` refusait le type `badge` : aucun clic sur la
  // signature enregistré pendant des mois, et rien ne l'a dit (14 déc.).
  it("un événement ou un clic refusé est signalé, sans que le visiteur le sache", async () => {
    const journal = vi.spyOn(console, "error").mockImplementation(() => {})
    banc.echecs = [table => table === "pages" ? null : { code: "23514", message: "violates check constraint" }]
    const r1 = await appel({ type: "events", pageId: PAGE, rows: [{ kind: "badge", ref: "-" }] })
    const r2 = await appel({ type: "click", pageId: PAGE, clickTarget: "tel:+33" })
    const dit = journal.mock.calls.map(c => String(c[0])).filter(l => l.startsWith("[ERREUR]"))
    journal.mockRestore()
    expect([r1.status, r2.status]).toEqual([200, 200])
    expect(dit.some(l => l.includes("page_events") && l.includes("23514"))).toBe(true)
    expect(dit.some(l => l.includes("block_clicks"))).toBe(true)
  })

  it("une visite non écrite ne fait pas monter le compteur de la page", async () => {
    banc.echecs = [(table) => table === "page_views" ? { code: "23503", message: "refus" } : null]
    await appel({ type: "view", pageId: PAGE })
    expect([vues().length, compteur()]).toEqual([0, 7])
  })

  it("une visite non écrite ne prévient pas d'un premier scan", async () => {
    banc.echecs = [(table) => table === "page_views" ? { code: "23503", message: "refus" } : null]
    await appel({ type: "view", pageId: PAGE }, { referer: "https://qrowg.com/la-carte?s=tablier" })
    expect(banc.courriers).toHaveLength(0)
  })

  it("une colonne d'attribution absente ne fait pas perdre la visite", async () => {
    // Le repli du lot « funnel par support » : si `qr_source` n'existe pas
    // encore en base, l'insertion est rejouée SANS — la mesure ne casse jamais.
    banc.echecs = [(table, l) => table === "page_views" && "qr_source" in l
      ? { code: "42703", message: `column "qr_source" does not exist` } : null]
    await appel({ type: "view", pageId: PAGE }, { referer: "https://qrowg.com/la-carte?s=tablier" })
    // La visite reste, l'attribution est perdue : le bon ordre des sacrifices.
    expect(vues()).toHaveLength(1)
    expect(vues()[0]).toMatchObject({ source: "qr_scan", qr_source: null })
  })
})
