import { describe, it, expect, vi, beforeEach } from "vitest"

// « Ce qui reste actif si je repasse au gratuit » (`/api/abonnement/garde`) — la
// VRAIE route, GET et PUT, jouée contre une base qui distingue les lignes : deux
// commerces, et pour chacun des QR actifs, en pause, et un lien en essai.
//
// Ce réglage décide, le jour où l'abonnement s'arrête, QUEL QR imprimé continue
// de mener quelque part. C'est la réponse à la plainte d'origine (audit UX v2,
// 23 nov.) : « le commerçant découvrait après coup que le QR de sa vitrine ne
// menait plus nulle part ». La règle pure était gardée (lib/gardeAuRetour) ; la
// route, jamais appelée.
//
// En la jouant (v421), deux défauts :
//
//  1. Un PUT refusé avait DÉJÀ modifié la base. La route efface l'ancien choix,
//     puis pose le nouveau, table après table. Un seul identifiant introuvable —
//     un QR supprimé depuis que l'écran a chargé sa liste, un identifiant d'un
//     autre compte — et elle répondait 404 après l'effacement. L'écran affichait
//     « Le choix n'a pas pu être enregistré », le commerçant croyait son ancien
//     choix intact : il n'en avait plus AUCUN. À l'échéance, le webhook éteignait
//     alors les QR les plus récents « sans préavis ni choix », c'est-à-dire
//     exactement ce que ce réglage existe pour éviter.
//
//  2. Le PUT acceptait ce que le GET n'offre pas. La liste ne propose que les QR
//     actifs et permanents (un essai expire seul, une pause choisie reste une
//     pause) ; l'enregistrement, lui, ne vérifiait que la propriété. Marquer un
//     lien en essai consommait la seule place du plan gratuit — et le QR de la
//     vitrine, lui, passait en pause.

const MOI = "u-nina"
const AUTRE = "u-voisin"

const banc = vi.hoisted(() => ({
  session: null as null | { id: string },
  base: {} as Record<string, Record<string, any>[]>,
  colonneAbsente: false,
  panne: false,
}))

function requete(table: string) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  let op: "select" | "update" = "select"
  let patch: Record<string, any> = {}
  let colonnes = "*"
  let rendre = false
  const t = () => (banc.base[table] ??= [])
  const garde = (l: Record<string, any>) => filtres.every(f => f(l))
  const embarquer = (l: Record<string, any>) => {
    const r: Record<string, any> = { ...l }
    if (colonnes.includes("pages(")) r.pages = (banc.base.pages ?? []).find(p => p.id === l.page_id) ?? null
    return r
  }
  const executer = (): { data: any; error: any } => {
    // La colonne `keep_on_downgrade` manque tant que la migration n'est pas
    // passée : PostgREST répond 42703, et la route doit le dire sans rien casser.
    if (banc.colonneAbsente) return { data: null, error: { code: "42703", message: 'column "keep_on_downgrade" does not exist' } }
    if (banc.panne) return { data: null, error: { code: "XX000", message: "panne" } }
    if (op === "update") {
      const touchees = t().filter(garde)
      touchees.forEach(l => Object.assign(l, patch))
      return { data: rendre ? touchees.map(l => ({ id: l.id })) : null, error: null }
    }
    return { data: t().filter(garde).map(embarquer), error: null }
  }
  const q: any = {
    select(c?: string) { if (op === "select") colonnes = c ?? "*"; else rendre = true; return q },
    update(p: Record<string, any>) { op = "update"; patch = p; return q },
    eq(c: string, v: unknown) { filtres.push(l => (l[c] ?? null) === v); return q },
    in(c: string, vs: unknown[]) { filtres.push(l => (vs as unknown[]).includes(l[c])); return q },
    order() { return q },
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

import { GET, PUT } from "./route"
import { placesAuRetour } from "@/lib/gardeAuRetour"

const U = (n: number) => `0000000${n}-aaaa-4bbb-8ccc-dddddddddddd`.slice(-36)
const LIEN_ACTIF = U(1)
const LIEN_ESSAI = U(2)
const LIEN_EN_PAUSE = U(3)
const LIEN_DU_VOISIN = U(4)
const QR_VITRINE = U(5)
const QR_TABLE = U(6)
const QR_EN_PAUSE = U(7)
const QR_DU_VOISIN = U(8)
const JAMAIS_VU = U(9)

const appel = async (methode: "GET" | "PUT", qui: string | null, corps?: unknown) => {
  banc.session = qui ? { id: qui } : null
  const { NextRequest } = await import("next/server")
  const res = methode === "GET"
    ? await GET()
    : await PUT(new NextRequest("http://banc.invalid/api/abonnement/garde", { method: "PUT", body: JSON.stringify(corps ?? {}) }))
  return { statut: res.status as number, corps: await res.json() as any }
}

/** Ce que la base retient : qui est marqué « gardé », tous comptes confondus. */
const gardes = () => [
  ...(banc.base.instant_qrs ?? []).filter(l => l.keep_on_downgrade).map(l => l.id),
  ...(banc.base.qr_codes ?? []).filter(l => l.keep_on_downgrade).map(l => l.id),
].sort()

beforeEach(() => {
  banc.colonneAbsente = false
  banc.panne = false
  banc.base = {
    pages: [
      { id: "p-vitrine", user_id: MOI, title: "La carte" },
      { id: "p-table", user_id: MOI, title: "Les desserts" },
      { id: "p-voisin", user_id: AUTRE, title: "Chez le voisin" },
    ],
    instant_qrs: [
      { id: LIEN_ACTIF, user_id: MOI, dynamic: true, label: "Carte du jour", dest_url: "https://chez-nina.fr/carte", status: "active", expires_at: null, keep_on_downgrade: true, created_at: "1" },
      { id: LIEN_ESSAI, user_id: MOI, dynamic: true, label: "Essai", dest_url: "https://chez-nina.fr/essai", status: "active", expires_at: "2027-01-01T00:00:00Z", keep_on_downgrade: false, created_at: "2" },
      { id: LIEN_EN_PAUSE, user_id: MOI, dynamic: true, label: "Ancien menu", dest_url: "https://chez-nina.fr/vieux", status: "paused", expires_at: null, keep_on_downgrade: false, created_at: "3" },
      { id: LIEN_DU_VOISIN, user_id: AUTRE, dynamic: true, label: "Chez lui", dest_url: "https://voisin.fr", status: "active", expires_at: null, keep_on_downgrade: true, created_at: "4" },
    ],
    qr_codes: [
      { id: QR_VITRINE, user_id: MOI, page_id: "p-vitrine", label: "Vitrine", status: "active", keep_on_downgrade: true, created_at: "1" },
      { id: QR_TABLE, user_id: MOI, page_id: "p-table", label: null, status: null, keep_on_downgrade: false, created_at: "2" },
      { id: QR_EN_PAUSE, user_id: MOI, page_id: "p-vitrine", label: "Flyer de l'été", status: "paused", keep_on_downgrade: false, created_at: "3" },
      { id: QR_DU_VOISIN, user_id: AUTRE, page_id: "p-voisin", label: "Son flyer", status: "active", keep_on_downgrade: true, created_at: "4" },
    ],
  }
})

describe("ce qui reste actif au retour — la liste", () => {
  it("sans session, rien", async () => {
    const { statut } = await appel("GET", null)
    expect(statut).toBe(401)
  })

  it("ne propose que ce qui tourne vraiment : ni l'essai, ni la pause", async () => {
    const { statut, corps } = await appel("GET", MOI)
    expect(statut).toBe(200)
    expect(corps.disponible).toBe(true)
    expect(corps.liens.map((l: any) => l.id), "un essai expire seul, une pause choisie reste une pause").toEqual([LIEN_ACTIF])
    expect(corps.pages.map((p: any) => p.id), "un QR sans statut est un QR actif (les anciens)").toEqual([QR_VITRINE, QR_TABLE])
  })

  it("et jamais ce qui appartient au commerce voisin", async () => {
    const { corps } = await appel("GET", MOI)
    expect(JSON.stringify(corps)).not.toContain("voisin")
  })

  it("elle dit le choix déjà fait, et combien de places le gratuit couvre", async () => {
    const { corps } = await appel("GET", MOI)
    expect(corps.places).toEqual(placesAuRetour())
    expect(corps.liens.find((l: any) => l.id === LIEN_ACTIF).garde).toBe(true)
    expect(corps.pages.find((p: any) => p.id === QR_TABLE).garde).toBe(false)
  })

  it("un QR de page se nomme par sa page, et garde son étiquette en détail", async () => {
    const { corps } = await appel("GET", MOI)
    expect(corps.pages.find((p: any) => p.id === QR_VITRINE)).toMatchObject({ nom: "La carte", detail: "Vitrine" })
    expect(corps.pages.find((p: any) => p.id === QR_TABLE), "sans étiquette, pas de second ligne vide").toMatchObject({ nom: "Les desserts", detail: null })
  })

  it("tant que la colonne manque en base, le réglage se dit indisponible — il ne plante pas", async () => {
    banc.colonneAbsente = true
    const { statut, corps } = await appel("GET", MOI)
    expect(statut).toBe(200)
    expect(corps).toMatchObject({ disponible: false, liens: [], pages: [] })
    expect(corps.places).toEqual(placesAuRetour())
  })
})

describe("ce qui reste actif au retour — l'enregistrement", () => {
  it("sans session, rien", async () => {
    const { statut } = await appel("PUT", null, { liens: [LIEN_ACTIF], pages: [] })
    expect(statut).toBe(401)
    expect(gardes(), "et la base n'a pas bougé").toEqual([LIEN_ACTIF, LIEN_DU_VOISIN, QR_DU_VOISIN, QR_VITRINE].sort())
  })

  it("le choix s'enregistre, et remplace le précédent", async () => {
    const { statut, corps } = await appel("PUT", MOI, { liens: [], pages: [QR_TABLE] })
    expect(statut).toBe(200)
    expect(corps).toMatchObject({ ok: true, liens: [], pages: [QR_TABLE] })
    expect(gardes()).toEqual([LIEN_DU_VOISIN, QR_DU_VOISIN, QR_TABLE].sort())
  })

  it("il se borne à ce que le plan gratuit couvre, et dit ce qu'il a retenu", async () => {
    const places = placesAuRetour()
    const { corps } = await appel("PUT", MOI, { liens: [LIEN_ACTIF], pages: [QR_VITRINE, QR_TABLE] })
    expect(corps.pages.length, "pas plus de places que le gratuit n'en donne").toBe(places.pages)
    expect(corps.pages, "le premier choisi gagne, comme à la bascule").toEqual([QR_VITRINE])
  })

  it("ce qui n'est pas un identifiant est ignoré sans bruit", async () => {
    const { statut, corps } = await appel("PUT", MOI, { liens: ["", 42, null, "pas-un-uuid"], pages: "des pages" })
    expect(statut).toBe(200)
    expect(corps).toMatchObject({ liens: [], pages: [] })
    expect(gardes(), "le choix est bien vidé, puisque c'est ce qui a été demandé").toEqual([LIEN_DU_VOISIN, QR_DU_VOISIN].sort())
  })

  it("le QR d'un autre commerce : refusé, et RIEN n'est touché", async () => {
    const avant = gardes()
    const { statut, corps } = await appel("PUT", MOI, { liens: [LIEN_DU_VOISIN], pages: [QR_TABLE] })
    expect(statut).toBe(404)
    expect(corps.error).toBeTruthy()
    expect(gardes(), "un refus qui a déjà effacé l'ancien choix laisse le compte SANS choix").toEqual(avant)
  })

  it("un QR disparu depuis que l'écran a chargé sa liste : refusé, et RIEN n'est touché", async () => {
    const avant = gardes()
    const { statut } = await appel("PUT", MOI, { liens: [JAMAIS_VU], pages: [] })
    expect(statut).toBe(404)
    expect(gardes()).toEqual(avant)
  })

  it("un lien en essai ne prend pas la place du QR de la vitrine", async () => {
    // Il n'est pas dans la liste : il expire de lui-même. Marqué, il consommait
    // la seule place du plan gratuit.
    const avant = gardes()
    const { statut } = await appel("PUT", MOI, { liens: [LIEN_ESSAI], pages: [] })
    expect(statut).toBe(404)
    expect(gardes()).toEqual(avant)
  })

  it("ni un QR déjà en pause", async () => {
    const avant = gardes()
    const { statut } = await appel("PUT", MOI, { liens: [], pages: [QR_EN_PAUSE] })
    expect(statut).toBe(404)
    expect(gardes()).toEqual(avant)
  })

  it("tant que la colonne manque en base, l'enregistrement le dit et ne touche à rien", async () => {
    banc.colonneAbsente = true
    const { statut, corps } = await appel("PUT", MOI, { liens: [LIEN_ACTIF], pages: [] })
    expect(statut).toBe(503)
    expect(corps.error).toContain("pas encore disponible")
  })

  it("une panne de la base ne se déguise pas en succès", async () => {
    banc.panne = true
    const { statut } = await appel("PUT", MOI, { liens: [LIEN_ACTIF], pages: [] })
    expect(statut).toBe(500)
  })
})
