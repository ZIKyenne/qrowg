import { describe, it, expect, vi, beforeEach } from "vitest"

// L'export de ses données (`GET /api/account/export`) — la VRAIE route, jouée
// contre une base qui distingue les lignes : DEUX comptes voisins, chacun avec
// ses pages, ses QR, ses messages, ses mesures.
//
// La liste de ce qu'un compte possède était déjà gardée (lib/donneesDuCompte,
// lib/rendreCeQuOnGarde.test.ts) : vingt-sept tables jugées, les écartées avec
// leur raison. Mais la route, elle, n'avait jamais été APPELÉE. Personne n'avait
// regardé ce que le fichier contient vraiment.
//
// En la jouant (v420), deux choses :
//
//  1. `instant_qrs.password_hash` partait DANS LE FICHIER. C'est l'empreinte
//     scrypt (« sel:hash », cf lib/linkPassword) du mot de passe qui protège un
//     QR de lien. Le fichier d'export est téléchargé, envoyé par e-mail, posé
//     dans un Drive : l'empreinte d'un mot de passe court — « menu2026 » — se
//     casse hors ligne. Le registre écrit la règle depuis le début, pour les
//     clés d'API : « un secret n'est pas une donnée à rendre […] jamais son
//     empreinte ». Elle valait pour une table sur vingt-trois.
//
//  2. La route savait lire TROIS formes de rattachement (`id`, `user_id`,
//     `page_id`) sur les six que le type déclare. Une table rattachée par
//     `qr_code_id`, `instant_qr_id` ou `revendique_par` tombait hors de la
//     chaîne de `if` et partait en `select("*").limit(50000)` — SANS FILTRE,
//     c'est-à-dire la table entière, les lignes des autres comptes comprises
//     (la RLS seule entre elle et le fichier). Aucune table exportée n'était
//     dans ce cas aujourd'hui : le piège attendait la prochaine.

const MOI = "u-nina"
const AUTRE = "u-voisin"
const CARTE = "p-carte"
const AFFICHE = "p-affiche"
const CHEZ_LAUTRE = "p-du-voisin"

const banc = vi.hoisted(() => ({
  base: {} as Record<string, Record<string, any>[]>,
  session: null as null | { id: string; email: string; created_at: string },
  tablesEnPlus: [] as any[],
  gonflee: null as string | null,
  lectures: [] as { table: string; filtres: string[] }[],
}))

function requete(table: string) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  const vus: string[] = []
  let plafond = Infinity
  let tri: { col: string; croissant: boolean } | null = null
  const executer = () => {
    banc.lectures.push({ table, filtres: [...vus] })
    if (banc.gonflee === table) {
      // Une table d'événements d'un gros commerce : plus de lignes que le plafond.
      const n = Number.isFinite(plafond) ? plafond : 60_000
      return { data: Array.from({ length: n }, (_, i) => ({ id: `e${i}`, page_id: CARTE })), error: null }
    }
    let l = (banc.base[table] ?? []).filter(x => filtres.every(f => f(x))).map(x => ({ ...x }))
    if (tri) {
      const t = tri
      l = l.sort((a, b) => String(a[t.col]).localeCompare(String(b[t.col])) * (t.croissant ? 1 : -1))
    }
    if (Number.isFinite(plafond)) l = l.slice(0, plafond)
    return { data: l, error: null }
  }
  const q: any = {
    select() { return q },
    eq(c: string, v: unknown) { vus.push(`eq:${c}`); filtres.push(l => l[c] === v); return q },
    in(c: string, vs: unknown[]) { vus.push(`in:${c}`); filtres.push(l => (vs as unknown[]).includes(l[c])); return q },
    limit(n: number) { plafond = n; return q },
    order(c: string, o?: { ascending?: boolean }) { tri = { col: c, croissant: o?.ascending !== false }; return q },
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

// Fidèle par défaut : `tablesEnPlus` est vide, la liste rendue est la vraie.
// Elle sert à poser une table rattachée autrement, pour voir si la route la
// filtre — sans toucher au registre du produit.
vi.mock("@/lib/donneesDuCompte", async (orig) => {
  const vrai = await orig<typeof import("@/lib/donneesDuCompte")>()
  return { ...vrai, tablesAExporter: () => [...vrai.tablesAExporter(), ...banc.tablesEnPlus] }
})

import { GET } from "./route"
import { DONNEES_DU_COMPTE, PLAFOND_PAR_TABLE } from "@/lib/donneesDuCompte"

const VRAIES = DONNEES_DU_COMPTE.filter(t => !t.raisonDAbsence)

const telecharger = async () => {
  const r = await GET()
  const txt = await r.text()
  return { r, txt, json: r.status === 200 ? JSON.parse(txt) : null }
}
const ids = (v: any) => (v as { id: string }[]).map(l => l.id)

beforeEach(() => {
  banc.session = { id: MOI, email: "nina@chez-nina.fr", created_at: "2026-01-01T09:00:00.000Z" }
  banc.tablesEnPlus = []
  banc.gonflee = null
  banc.lectures = []
  banc.base = {
    profiles: [
      { id: MOI, email: "nina@chez-nina.fr", username: "chez-nina", plan: "pro", stripe_customer_id: "cus_NINA" },
      { id: AUTRE, email: "voisin@example.com", username: "le-voisin", plan: "free", stripe_customer_id: "cus_VOISIN" },
    ],
    pages: [
      { id: AFFICHE, user_id: MOI, slug: "affiche", created_at: "2026-02-02T10:00:00Z" },
      { id: CARTE, user_id: MOI, slug: "chez-nina", created_at: "2026-01-05T10:00:00Z" },
      { id: CHEZ_LAUTRE, user_id: AUTRE, slug: "le-voisin", created_at: "2026-01-02T10:00:00Z" },
    ],
    blocks: [{ id: "bloc-menu", page_id: CARTE }, { id: "bloc-du-voisin", page_id: CHEZ_LAUTRE }],
    qr_codes: [
      { id: "qr-table-4", user_id: MOI, short_code: "table-4", page_id: CARTE },
      { id: "qr-du-voisin", user_id: AUTRE, short_code: "chez-lui" },
    ],
    instant_qrs: [
      { id: "lien-wifi", user_id: MOI, kind: "wifi", password_hash: "c2VsLWEtbW9p:3f9c0e", target: "WIFI:S=Nina;" },
      { id: "lien-du-voisin", user_id: AUTRE, kind: "link", password_hash: "sel-voisin:aaaa" },
    ],
    leads: [
      { id: "msg-client", page_id: CARTE, email: "client@example.com", message: "Vous livrez ?" },
      { id: "msg-du-voisin", page_id: CHEZ_LAUTRE, email: "qqn@example.com" },
    ],
    scans: [{ id: "scan-moi", page_id: CARTE, ip_hash: "a".repeat(64) }, { id: "scan-du-voisin", page_id: CHEZ_LAUTRE }],
    page_views: [{ id: "vue-moi", page_id: CARTE }, { id: "vue-du-voisin", page_id: CHEZ_LAUTRE }],
    block_clicks: [{ id: "clic-moi", page_id: CARTE }, { id: "clic-du-voisin", page_id: CHEZ_LAUTRE }],
    page_events: [{ id: "lecture-moi", page_id: CARTE }, { id: "lecture-du-voisin", page_id: CHEZ_LAUTRE }],
    instant_scan_events: [{ id: "scan-lien-moi", user_id: MOI }, { id: "scan-lien-du-voisin", user_id: AUTRE }],
    conversion_goals: [{ id: "objectif-moi", user_id: MOI, label: "Réservations" }, { id: "objectif-du-voisin", user_id: AUTRE }],
    report_subscriptions: [{ id: "rapport-moi", user_id: MOI }, { id: "rapport-du-voisin", user_id: AUTRE }],
    domain_verifications: [{ id: "dom-moi", user_id: MOI, domain: "chez-nina.fr" }, { id: "dom-du-voisin", user_id: AUTRE }],
    domain_redirects: [{ id: "red-moi", user_id: MOI }, { id: "red-du-voisin", user_id: AUTRE }],
    domain_routes: [{ id: "route-moi", user_id: MOI }, { id: "route-du-voisin", user_id: AUTRE }],
    print_presets: [{ id: "planche-moi", user_id: MOI }, { id: "planche-du-voisin", user_id: AUTRE }],
    print_brand_kit: [{ id: "charte-moi", user_id: MOI }, { id: "charte-du-voisin", user_id: AUTRE }],
    activity_logs: [{ id: "journal-moi", user_id: MOI }, { id: "journal-du-voisin", user_id: AUTRE }],
    api_usage: [{ id: "conso-moi", user_id: MOI }, { id: "conso-du-voisin", user_id: AUTRE }],
    api_keys: [
      { id: "cle-caisse", user_id: MOI, name: "Caisse", key_preview: "qrk_live_…c4f2", key_hash: "7b1d-EMPREINTE-DE-MA-CLE" },
      { id: "cle-du-voisin", user_id: AUTRE, key_hash: "empreinte-du-voisin" },
    ],
    subscriptions: [
      { id: "abo-moi", user_id: MOI, plan: "pro", stripe_customer_id: "cus_NINA", stripe_subscription_id: "sub_NINA" },
      { id: "abo-du-voisin", user_id: AUTRE },
    ],
    team_members: [{ id: "equipe-moi", user_id: MOI, role: "owner" }, { id: "equipe-du-voisin", user_id: AUTRE }],
  }
})

describe("l'export de ses données — qui a le droit", () => {
  it("sans session, rien ne part et rien n'est même lu", async () => {
    banc.session = null
    const { r, json, txt } = await telecharger()
    expect(r.status).toBe(401)
    expect(json).toBeNull()
    expect(txt).toContain("Non authentifié")
    expect(banc.lectures, "la base ne doit pas être ouverte avant de savoir qui demande").toEqual([])
  })

  it("avec session, le fichier se télécharge, daté du jour du commerce, jamais en cache", async () => {
    const { r } = await telecharger()
    expect(r.status).toBe(200)
    expect(r.headers.get("content-type")).toContain("application/json")
    expect(r.headers.get("content-type")).toContain("utf-8")
    expect(r.headers.get("content-disposition")).toMatch(/^attachment; filename="qrowg-export-\d{4}-\d{2}-\d{2}\.json"$/)
    expect(r.headers.get("cache-control"), "un export est personnel : il ne se met pas en cache").toBe("no-store")
  })
})

describe("l'export de ses données — les siennes, et seulement les siennes", () => {
  it("le fichier entier ne mentionne pas une seule fois le compte voisin", async () => {
    const { txt } = await telecharger()
    expect(txt).not.toContain(AUTRE)
    expect(txt).not.toContain("du-voisin")
    expect(txt).not.toContain("voisin@example.com")
  })

  it("ses pages, dans l'ordre où il les a créées", async () => {
    const { json } = await telecharger()
    expect(ids(json.pages)).toEqual([CARTE, AFFICHE])
  })

  it("le contenu de SES pages, pas celui des pages d'un autre", async () => {
    const { json } = await telecharger()
    expect(ids(json.blocks)).toEqual(["bloc-menu"])
    expect(ids(json.leads)).toEqual(["msg-client"])
    expect(ids(json.scans)).toEqual(["scan-moi"])
    expect(ids(json.page_views)).toEqual(["vue-moi"])
    expect(ids(json.block_clicks)).toEqual(["clic-moi"])
    expect(ids(json.page_events)).toEqual(["lecture-moi"])
  })

  it("ce qui lui est rattaché directement, pareil", async () => {
    const { json } = await telecharger()
    expect(ids(json.qr_codes)).toEqual(["qr-table-4"])
    expect(ids(json.instant_qrs)).toEqual(["lien-wifi"])
    expect(ids(json.conversion_goals)).toEqual(["objectif-moi"])
    expect(ids(json.domain_verifications)).toEqual(["dom-moi"])
    expect(ids(json.team_members)).toEqual(["equipe-moi"])
    expect(ids(json.activity_logs)).toEqual(["journal-moi"])
  })

  it("un compte sans aucune page repart avec des tableaux vides, pas avec tout", async () => {
    banc.base.pages = banc.base.pages.filter(p => p.user_id !== MOI)
    const { json } = await telecharger()
    expect(json.pages).toEqual([])
    for (const t of ["blocks", "leads", "scans", "page_views", "block_clicks", "page_events"]) {
      expect(json[t], t).toEqual([])
      expect(banc.lectures.some(l => l.table === t), `${t} n'avait même pas besoin d'être lue`).toBe(false)
    }
  })

  it("aucune table n'est lue sans filtre", async () => {
    await telecharger()
    const sansFiltre = banc.lectures.filter(l => l.filtres.length === 0).map(l => l.table)
    expect(sansFiltre, "une lecture sans filtre rend la table ENTIÈRE, les lignes des autres comprises").toEqual([])
  })

  it("et une table rattachée par le QR, pas par la page, est filtrée elle aussi", async () => {
    banc.tablesEnPlus = [{ table: "etiquettes_de_qr", quoi: "Les étiquettes de vos QR", rattachement: { par: "qr_code_id" } }]
    banc.base.etiquettes_de_qr = [
      { id: "etiquette-moi", qr_code_id: "qr-table-4" },
      { id: "etiquette-du-voisin", qr_code_id: "qr-du-voisin" },
    ]
    const { json, txt } = await telecharger()
    expect(ids(json.etiquettes_de_qr)).toEqual(["etiquette-moi"])
    expect(txt).not.toContain("etiquette-du-voisin")
  })

  it("comme une table rattachée au QR de lien", async () => {
    banc.tablesEnPlus = [{ table: "ouvertures_de_lien", quoi: "Les ouvertures de vos liens", rattachement: { par: "instant_qr_id" } }]
    banc.base.ouvertures_de_lien = [
      { id: "ouverture-moi", instant_qr_id: "lien-wifi" },
      { id: "ouverture-du-voisin", instant_qr_id: "lien-du-voisin" },
    ]
    const { json } = await telecharger()
    expect(ids(json.ouvertures_de_lien)).toEqual(["ouverture-moi"])
  })

  it("et une table rattachée par une colonne que personne ne connaît repart VIDE, pas entière", async () => {
    // Inatteignable par le type (le juge a un `never` pour ça), donc forcé ici.
    // C'était le comportement d'avant pour la moitié des formes déclarées : hors
    // de la chaîne de `if`, la table partait en entier.
    banc.tablesEnPlus = [{ table: "table_inventee", quoi: "Une table d'après-demain", rattachement: { par: "colonne_inconnue" } }]
    banc.base.table_inventee = [{ id: "a-moi", colonne_inconnue: MOI }, { id: "pas-a-moi", colonne_inconnue: AUTRE }]
    const { json } = await telecharger()
    expect(json.table_inventee, "rien plutôt que tout").toEqual([])
    expect(banc.lectures.some(l => l.table === "table_inventee"), "elle n'est même pas interrogée").toBe(false)
  })

  it("et une table rattachée par un aperçu revendiqué", async () => {
    banc.tablesEnPlus = [{ table: "apercus_repris", quoi: "Les propositions que vous avez reprises", rattachement: { par: "revendique_par" } }]
    banc.base.apercus_repris = [
      { id: "apercu-moi", revendique_par: MOI },
      { id: "apercu-du-voisin", revendique_par: AUTRE },
    ]
    const { json } = await telecharger()
    expect(ids(json.apercus_repris)).toEqual(["apercu-moi"])
  })
})

describe("l'export de ses données — ce qui ne se rend pas", () => {
  it("l'empreinte d'une clé d'API ne repart pas dans un fichier", async () => {
    const { json, txt } = await telecharger()
    expect(json.api_keys[0], "le reste de la clé est bien rendu").toMatchObject({ name: "Caisse", key_preview: "qrk_live_…c4f2" })
    expect(json.api_keys[0]).not.toHaveProperty("key_hash")
    expect(txt).not.toContain("EMPREINTE-DE-MA-CLE")
  })

  it("ni l'empreinte du mot de passe qui protège un QR de lien", async () => {
    // Un fichier d'export se télécharge, s'envoie, se dépose dans un Drive.
    // L'empreinte scrypt d'un mot de passe court se casse hors ligne, et c'est
    // le mot de passe d'un lien du commerçant.
    const { json, txt } = await telecharger()
    expect(json.instant_qrs[0], "le QR lui-même est bien rendu").toMatchObject({ id: "lien-wifi", kind: "wifi" })
    expect(json.instant_qrs[0]).not.toHaveProperty("password_hash")
    expect(txt).not.toContain("3f9c0e")
  })

  it("ni l'empreinte de l'adresse IP de ses visiteurs", async () => {
    // Elle n'ouvre aucune porte, mais ce n'est pas une donnée du commerçant :
    // c'est un identifiant stable de ses clients, qui permet de recouper leurs
    // passages d'une page à l'autre. Tout le reste de la mesure reste là.
    const { json, txt } = await telecharger()
    expect(json.scans[0], "le scan lui-même est bien rendu").toMatchObject({ id: "scan-moi", page_id: CARTE })
    expect(json.scans[0]).not.toHaveProperty("ip_hash")
    expect(txt).not.toContain("a".repeat(64))
  })

  it("ni les identifiants Stripe — ni dans l'abonnement, ni dans le profil", async () => {
    const { json, txt } = await telecharger()
    expect(json.subscriptions[0]).not.toHaveProperty("stripe_subscription_id")
    expect(json.subscriptions[0]).not.toHaveProperty("stripe_customer_id")
    expect(json.profile, "le profil porte le même identifiant client : le masquer d'un côté seulement ne masque rien").not.toHaveProperty("stripe_customer_id")
    expect(txt).not.toContain("cus_NINA")
    expect(txt).not.toContain("sub_NINA")
  })

  it("et le fichier DIT ce qu'il ne contient pas, avec la raison", async () => {
    const { json } = await telecharger()
    const ecartees = json.non_exporte as { quoi: string; raison: string }[]
    expect(ecartees.length).toBeGreaterThan(5)
    for (const e of ecartees) expect(e.raison.length, e.quoi).toBeGreaterThan(40)
    expect(ecartees.map(e => e.quoi).join(" | ")).toContain("prospects")
  })
})

describe("l'export de ses données — la forme du fichier", () => {
  it("le profil est une ligne, pas un tableau d'une ligne", async () => {
    const { json } = await telecharger()
    expect(json.profile).toMatchObject({ id: MOI, username: "chez-nina" })
    expect(json, "`profiles` ne doit pas rester en double à côté de `profile`").not.toHaveProperty("profiles")
  })

  it("il porte sa version, sa date et le compte qui l'a demandé", async () => {
    const { json } = await telecharger()
    expect(json.export_version).toBe(2)
    expect(json.generated_at).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    expect(json.account).toEqual({ id: MOI, email: "nina@chez-nina.fr", created_at: "2026-01-01T09:00:00.000Z" })
  })

  it("et chaque table que le registre promet se retrouve dans le fichier", async () => {
    const { json } = await telecharger()
    const manquantes = VRAIES.map(t => t.table).filter(t => t !== "profiles" && !(t in json))
    expect(manquantes, "le registre la liste, le fichier ne la contient pas").toEqual([])
  })

  it("il s'ouvre dans un éditeur : indenté, pas sur une seule ligne", async () => {
    const { txt } = await telecharger()
    expect(txt.split("\n").length).toBeGreaterThan(20)
  })
})

describe("l'export de ses données — le plafond", () => {
  it("rien de coupé, rien à dire", async () => {
    const { json } = await telecharger()
    expect(json).not.toHaveProperty("note")
  })

  it("une table coupée au plafond le dit, et le dit avec son nom", async () => {
    banc.gonflee = "page_events"
    const { json } = await telecharger()
    expect(json.page_events).toHaveLength(PLAFOND_PAR_TABLE)
    expect(json.note).toContain("Le détail de lecture de vos pages")
    expect(json.note).toContain(PLAFOND_PAR_TABLE.toLocaleString("fr-FR"))
    expect(json.scans, "les autres tables ne sont pas signalées").toHaveLength(1)
  })
})
