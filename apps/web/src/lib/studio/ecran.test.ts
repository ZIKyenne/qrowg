import { describe, expect, it } from "vitest"
import { ANNONCES_MAX, annoncesDeLEcran, creationsDeLEcran, empreinteDeLEcran, lienDeLEcran, lienReconnu, lireLeLien, scenesAGarder, type CreationDEcran } from "./ecran"

// La boucle pour l'écran de la salle (v540) : qui ouvre l'adresse, et ce qui défile.

const SECRET = "secret-de-test"
const COMPTE = "3f1c2b4a-0000-4000-8000-000000000001"
const AUJOURDHUI = "2026-12-17"

const c = (id: string, usage: string, faits: Record<string, string>, plus: Partial<CreationDEcran> = {}): CreationDEcran =>
  ({ id, usage: usage as never, faits, etat: "pret", version: 1, conflits: [], a_confirmer: [], alcool: false, relu_version: null, ...plus })

describe("l'adresse de l'écran", () => {
  it("se signe, se relit, et ne s'ouvre qu'avec la bonne empreinte", () => {
    const lien = lienDeLEcran("https://qrowg.test/", COMPTE, SECRET)!
    expect(lien.startsWith("https://qrowg.test/auth/ecran?")).toBe(true)
    const l = lireLeLien(Object.fromEntries(new URL(lien).searchParams))!
    expect(l.compte).toBe(COMPTE)
    expect(lienReconnu(l, SECRET)).toBe(true)
    expect(lienReconnu(l, "autre-secret")).toBe(false)
    expect(lienReconnu(l, "")).toBe(false)
    // L'empreinte d'un compte n'ouvre pas l'écran d'un autre.
    expect(lienReconnu({ compte: COMPTE.replace(/1$/, "2"), jeton: l.jeton }, SECRET)).toBe(false)
  })

  it("sans secret ou avec un compte mal formé : pas d'adresse ; des paramètres quelconques ne se lisent pas", () => {
    expect(lienDeLEcran("https://qrowg.test", COMPTE, undefined)).toBeNull()
    expect(lienDeLEcran("https://qrowg.test", COMPTE, "")).toBeNull()
    expect(lienDeLEcran("https://qrowg.test", "a b", SECRET)).toBeNull()
    expect(lireLeLien({})).toBeNull()
    expect(lireLeLien({ u: COMPTE, j: "court" })).toBeNull()
    expect(lireLeLien({ u: [COMPTE], j: empreinteDeLEcran(COMPTE, SECRET) })).toBeNull()
  })

  it("n'ouvre ni le désabonnement ni la confirmation : chaque lien a sa propre empreinte", async () => {
    const { empreinteDeDesabonnement } = await import("./desabonnement")
    expect(empreinteDeLEcran(COMPTE, SECRET)).not.toBe(empreinteDeDesabonnement(COMPTE, "", SECRET))
  })
})

describe("ce qui défile sur l'écran", () => {
  const tout = new Set(["s1", "s2", "f1", "h1", "p1", "x"])

  it("seulement ce que le gérant a déclaré publié", () => {
    const projets = [c("s1", "soiree", { date: "2026-12-19" }), c("s2", "soiree", { date: "2026-12-20" })]
    expect(annoncesDeLEcran(projets, new Set(["s2"]), AUJOURDHUI).map(p => p.id)).toEqual(["s2"])
    expect(annoncesDeLEcran(projets, new Set(), AUJOURDHUI)).toEqual([])
  })

  it("une annonce passée sort ; celle du jour même reste", () => {
    const projets = [c("s1", "soiree", { date: "2026-12-16" }), c("s2", "soiree", { date: AUJOURDHUI }), c("f1", "fermeture", { debut: "2026-12-10", fin: "2026-12-16" })]
    expect(annoncesDeLEcran(projets, tout, AUJOURDHUI).map(p => p.id)).toEqual(["s2"])
  })

  it("rien qui attende une décision : mise de côté, retirée de la page, désaccord, à confirmer, alcool non relu", () => {
    const d = { date: "2026-12-19" }
    const projets = [
      c("s1", "soiree", d, { etat: "ecarte" }),
      c("s2", "soiree", d, { etat: "source_annulee" }),
      c("f1", "soiree", d, { conflits: [{ champ: "date" }] }),
      c("h1", "soiree", d, { a_confirmer: ["date"] }),
      c("p1", "soiree", d, { alcool: true, relu_version: null }),
      c("x", "soiree", d, { alcool: true, relu_version: 1 }),
    ]
    expect(annoncesDeLEcran(projets, tout, AUJOURDHUI).map(p => p.id)).toEqual(["x"])
  })

  it("l'ordre : ce qui arrive le plus tôt d'abord, puis les annonces sans date ; douze au plus", () => {
    const projets = [c("h1", "horaires", {}), c("s2", "soiree", { date: "2026-12-24" }), c("s1", "soiree", { date: "2026-12-19" }), c("f1", "fermeture", { debut: "2026-12-20", fin: "2026-12-22" })]
    expect(annoncesDeLEcran(projets, tout, AUJOURDHUI).map(p => p.id)).toEqual(["s1", "f1", "s2", "h1"])
    const beaucoup = Array.from({ length: 20 }, (_, i) => c(`n${i}`, "horaires", {}))
    expect(annoncesDeLEcran(beaucoup, new Set(beaucoup.map(p => p.id)), AUJOURDHUI)).toHaveLength(ANNONCES_MAX)
  })

  it("sans jour du commerce valide : rien (on ne devine pas la date)", () => {
    expect(annoncesDeLEcran([c("h1", "horaires", {})], tout, "")).toEqual([])
  })
})

describe("la lecture pour un compte", () => {
  const base = (plan: string, enPanne: string[] = [], supportsEnPlus: Record<string, unknown>[] = []) => {
    const tables: Record<string, Record<string, unknown>[]> = {
      profiles: [{ id: COMPTE, plan }, { id: "autre", plan: "business" }],
      studio_projets: [
        { ...c("s1", "soiree", { date: "2026-12-19" }), user_id: COMPTE, modele_id: "m", maj_le: "2026-12-10" },
        { ...c("s9", "soiree", { date: "2026-12-19" }), user_id: "autre", modele_id: "m", maj_le: "2026-12-11" },
      ],
      studio_supports: [{ projet_id: "s1", user_id: COMPTE, statut: "publie" }, { projet_id: "s9", user_id: "autre", statut: "publie" }, ...supportsEnPlus],
    }
    return { from: (t: string) => {
      const filtres: ((l: Record<string, unknown>) => boolean)[] = []
      const q: Record<string, unknown> = {
        select: () => q, order: () => q, limit: () => q,
        eq: (k: string, v: unknown) => { filtres.push(l => l[k] === v); return q },
        // Comme la vraie base : une lecture ratée ne lève pas, elle rend `data: null` et une erreur.
        maybeSingle: async () => enPanne.includes(t) ? { data: null, error: { message: "panne" } } : { data: tables[t].filter(l => filtres.every(f => f(l)))[0] ?? null, error: null },
        then: (ok: (r: unknown) => unknown) => Promise.resolve(enPanne.includes(t) ? { data: null, error: { message: "panne" } } : { data: tables[t].filter(l => filtres.every(f => f(l))), error: null }).then(ok),
      }
      return q
    } }
  }

  it("ne rend que les annonces de CE compte", async () => {
    expect((await creationsDeLEcran(base("business"), COMPTE, AUJOURDHUI))!.map(p => p.id)).toEqual(["s1"])
  })

  it("L11 : publiée en story mais retirée de l'écran de la salle, l'annonce n'y passe plus", async () => {
    expect((await creationsDeLEcran(base("business", [], [{ projet_id: "s1", user_id: COMPTE, support: "ecran", statut: "ecarte" }]), COMPTE, AUJOURDHUI))!.map(p => p.id)).toEqual([])
  })

  it("formule sans Studio : null, l'écran le dit", async () => {
    expect(await creationsDeLEcran(base("starter"), COMPTE, AUJOURDHUI)).toBeNull()
  })

  it("une lecture ratée LÈVE (v592) : ni « aucune annonce », ni « formule sans Studio » sur une panne", async () => {
    for (const table of ["profiles", "studio_projets", "studio_supports"]) await expect(creationsDeLEcran(base("business", [table]), COMPTE, AUJOURDHUI), table).rejects.toThrow(/lecture/)
  })

  it("en panne, l'écran garde ce qu'il montrait ; une lecture réussie le remplace, même vide", () => {
    expect(scenesAGarder(["a", "b"], [], true)).toEqual(["a", "b"])
    expect(scenesAGarder(["a", "b"], ["c"], false)).toEqual(["c"])
    // Une soirée passée sort bien de l'écran quand la lecture a réussi.
    expect(scenesAGarder(["a", "b"], [], false)).toEqual([])
    // Première ouverture en panne : rien à garder, l'écran d'attente.
    expect(scenesAGarder([], [], true)).toEqual([])
  })
})

describe("L11 — la boucle réglable", () => {
  it("une annonce dont le visuel « Écran de la salle » est écarté est en pause : elle sort de la boucle", () => {
    const projets = [c("s1", "soiree", { date: "2026-12-19" }), c("h1", "horaires", {})]
    const tout = new Set(["s1", "h1"])
    expect(annoncesDeLEcran(projets, tout, AUJOURDHUI, ANNONCES_MAX, new Set(["s1"])).map(p => p.id)).toEqual(["h1"])
  })
  it("la durée réglée : 8, 12 ou 20 s ; toute autre valeur, ou rien (colonne absente), donne 12 s", async () => {
    const { secondesLues, secondesDeLEcran, SECONDES_PAR_ANNONCE } = await import("./ecran")
    expect(secondesLues({ secondes: 20 })).toBe(20)
    expect(secondesLues({ secondes: 7 })).toBe(SECONDES_PAR_ANNONCE)
    expect(secondesLues(undefined)).toBe(12)
    const lu = (r: unknown) => ({ from: () => { const q: Record<string, unknown> = { select: () => q, eq: () => q, maybeSingle: async () => r }; return q } })
    expect(await secondesDeLEcran(lu({ data: { ecran: { secondes: 8 } }, error: null }), "c")).toBe(8)
    expect(await secondesDeLEcran(lu({ data: null, error: { message: "colonne absente" } }), "c")).toBe(12)
    expect(await secondesDeLEcran({ from: () => { throw new Error("panne") } }, "c")).toBe(12)
  })
})
