// L10 — le lien à relire : signé pour UNE annonce et une date de fin, sept jours, rien sans secret.

import { describe, it, expect } from "vitest"
import { annonceARelire, empreinteDeLApercu, etatDuLien, JOURS_DU_LIEN, lienDApercu, lireLeLienDApercu } from "./apercuPartage"

const SECRET = "secret-de-test"
const P = "3f1c2b4a-0000-4000-8000-0000000000aa"
const AUTRE = "3f1c2b4a-0000-4000-8000-0000000000bb"
const T0 = Date.UTC(2026, 11, 24, 12)
const lu = (url: string) => lireLeLienDApercu(Object.fromEntries(new URL(url).searchParams))!

describe("L10 — le lien", () => {
  it("aller-retour : valable sept jours, puis périmé", () => {
    const url = lienDApercu("https://qrowg.test/", P, SECRET, T0)!
    expect(url).toMatch(/^https:\/\/qrowg\.test\/auth\/apercu\?p=/)
    const l = lu(url)
    expect(l.projet).toBe(P)
    expect(etatDuLien(l, SECRET, T0)).toBe("valable")
    expect(etatDuLien(l, SECRET, T0 + (JOURS_DU_LIEN * 86_400 - 60) * 1000)).toBe("valable")
    expect(etatDuLien(l, SECRET, T0 + (JOURS_DU_LIEN * 86_400 + 1) * 1000)).toBe("perime")
  })
  it("une autre annonce, une fin repoussée, un autre secret : invalide", () => {
    const l = lu(lienDApercu("https://qrowg.test", P, SECRET, T0)!)
    expect(etatDuLien({ ...l, projet: AUTRE }, SECRET, T0)).toBe("invalide")
    expect(etatDuLien({ ...l, expire: l.expire + 86_400 }, SECRET, T0)).toBe("invalide")
    expect(etatDuLien(l, "autre-secret", T0)).toBe("invalide")
    expect(etatDuLien(l, "", T0)).toBe("invalide")
    // Même bien signée, une fin plus lointaine que la vie d'un lien n'a pas été donnée par le serveur.
    const loin = Math.floor(T0 / 1000) + 365 * 86_400
    expect(etatDuLien({ projet: P, expire: loin, jeton: empreinteDeLApercu(P, loin, SECRET) }, SECRET, T0)).toBe("invalide")
  })
  it("sans secret ou sans identifiant lisible : pas de lien ; des paramètres bancals ne se lisent pas", () => {
    expect(lienDApercu("https://qrowg.test", P, undefined, T0)).toBeNull()
    expect(lienDApercu("https://qrowg.test", "s2", SECRET, T0)).toBeNull()
    expect(lireLeLienDApercu({})).toBeNull()
    expect(lireLeLienDApercu({ p: P, e: "abc", j: "x".repeat(43) })).toBeNull()
    expect(lireLeLienDApercu({ p: "../x", e: "1798000000", j: "x".repeat(43) })).toBeNull()
  })
})

describe("L10 — la lecture", () => {
  const base = (plan: string, panne = "") => ({ from: (t: string) => {
    const q: Record<string, unknown> = {
      select: () => q, eq: () => q,
      maybeSingle: async () => t === panne ? { data: null, error: { message: "panne" } }
        : t === "studio_projets" ? { data: { id: P, user_id: "u1", usage: "soiree", faits: { titre: "Quiz" }, modele_id: "m", identite: null, retouches: null, a_confirmer: [] }, error: null }
        : { data: { plan }, error: null },
    }
    return q
  } })
  it("rend l'annonce sans son propriétaire ; formule sans Studio : null ; une panne lève", async () => {
    const a = await annonceARelire(base("business"), P)
    expect(a).toMatchObject({ id: P, usage: "soiree" })
    expect(a).not.toHaveProperty("user_id")
    expect(await annonceARelire(base("free"), P)).toBeNull()
    await expect(annonceARelire(base("business", "studio_projets"), P)).rejects.toThrow(/lecture/)
  })
})
