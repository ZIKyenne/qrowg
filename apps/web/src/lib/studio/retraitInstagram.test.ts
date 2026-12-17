import { describe, it, expect } from "vitest"
import { createHmac } from "crypto"
import { AGE_MAX_MS, adresseDeSuivi, codeDeSuivi, lireLaDemande, retirerDepuisInstagram } from "./retraitInstagram"

// Le retrait demandé depuis Instagram (v544). La demande signée est fabriquée ici
// comme la documentation de Meta la décrit : aucun appel réel, aucune demande
// réelle n'a été vue.

const SECRET = "secret-app", AUTRE = "secret-meta"
const T = new Date("2026-12-17T10:00:00Z")
const signer = (charge: unknown, secret = SECRET) => {
  const corps = Buffer.from(typeof charge === "string" ? charge : JSON.stringify(charge)).toString("base64url")
  return `${createHmac("sha256", secret).update(corps).digest("base64url")}.${corps}`
}
const charge = (plus: Record<string, unknown> = {}) => ({ algorithm: "HMAC-SHA256", issued_at: Math.floor(T.getTime() / 1000) - 60, user_id: "17841400000000001", ...plus })

describe("lire la demande signée", () => {
  it("une demande signée par notre secret donne le compte", () => {
    expect(lireLaDemande(signer(charge()), [SECRET], T)).toEqual({ compteId: "17841400000000001", emiseLe: T.getTime() - 60_000 })
  })
  it("l'un ou l'autre des deux secrets de l'application convient", () => {
    expect(lireLaDemande(signer(charge(), AUTRE), [SECRET, AUTRE], T)?.compteId).toBe("17841400000000001")
    expect(lireLaDemande(signer(charge(), AUTRE), [SECRET, undefined], T)).toBeNull()
  })
  it("une signature d'un autre secret, ou un corps retouché, est refusée", () => {
    expect(lireLaDemande(signer(charge(), "pirate"), [SECRET], T)).toBeNull()
    const [sig] = signer(charge()).split(".")
    const autreCorps = Buffer.from(JSON.stringify(charge({ user_id: "999" }))).toString("base64url")
    expect(lireLaDemande(`${sig}.${autreCorps}`, [SECRET], T)).toBeNull()
  })
  it("sans secret posé, rien ne passe (un secret vide ne signe rien)", () => {
    expect(lireLaDemande(signer(charge(), ""), [undefined, ""], T)).toBeNull()
  })
  it("une demande rejouée le lendemain, ou datée du futur, est refusée", () => {
    const vieille = charge({ issued_at: Math.floor((T.getTime() - AGE_MAX_MS - 1000) / 1000) })
    expect(lireLaDemande(signer(vieille), [SECRET], T)).toBeNull()
    expect(lireLaDemande(signer(charge({ issued_at: Math.floor(T.getTime() / 1000) + 3600 })), [SECRET], T)).toBeNull()
  })
  it("mal formée : vide, sans point, pas du JSON, autre algorithme, compte absent ou non numérique", () => {
    for (const s of [null, "", "abc", ".abc", "a b.c", signer("pas du json"), signer(charge({ algorithm: "none" })), signer(charge({ user_id: undefined })), signer(charge({ user_id: "1; drop" })), signer("null")])
      expect(lireLaDemande(s, [SECRET], T), String(s)).toBeNull()
  })
  it("un identifiant numérique est lu comme un texte", () => {
    expect(lireLaDemande(signer(charge({ user_id: 218471 })), [SECRET], T)?.compteId).toBe("218471")
  })
})

describe("le suivi rendu à Meta", () => {
  it("le code est alphanumérique, stable, et ne contient pas le compte", () => {
    const d = { compteId: "17841400000000001", emiseLe: 1 }
    const c = codeDeSuivi(d, "s")
    expect(c).toMatch(/^[0-9a-f]{20}$/)
    expect(codeDeSuivi(d, "s")).toBe(c)
    expect(codeDeSuivi({ ...d, compteId: "2" }, "s")).not.toBe(c)
    expect(codeDeSuivi(d, "autre")).not.toBe(c)
    expect(c).not.toContain("17841400000000001")
  })
  it("l'adresse de suivi mène à la politique de confidentialité", () => {
    expect(adresseDeSuivi("https://qrowg.test/")).toBe("https://qrowg.test/privacy#instagram")
  })
})

// Une base qui distingue les lignes : chaque filtre compte.
function fausseBase(init: Record<string, Record<string, any>[]>, panne?: string) {
  const base = structuredClone(init)
  const from = (table: string) => {
    const filtres: ((l: Record<string, any>) => boolean)[] = []
    let op = "select", patch: any = null
    const q: any = {
      select: () => q, update: (p: any) => { op = "update"; patch = p; return q }, delete: () => { op = "delete"; return q },
      eq: (c: string, v: unknown) => { filtres.push(l => l[c] === v); return q },
      neq: (c: string, v: unknown) => { filtres.push(l => l[c] !== v); return q },
      then: (ok: (r: any) => void) => {
        if (panne === `${table}:${op}`) return ok({ data: null, error: { message: "panne" } })
        const vus = (base[table] ?? []).filter(l => filtres.every(f => f(l)))
        if (op === "update") vus.forEach(l => Object.assign(l, patch))
        if (op === "delete") base[table] = base[table].filter(l => !vus.includes(l))
        ok({ data: vus, error: null })
      },
    }
    return q
  }
  return { base, admin: { from } }
}
const depart = () => ({
  studio_comptes_sociaux: [
    { user_id: "u1", reseau: "instagram", compte_id: "111", jeton: "v1.x" },
    { user_id: "u2", reseau: "instagram", compte_id: "222", jeton: "v1.y" },
  ],
  studio_publications: [
    { id: "p1", user_id: "u1", reseau: "instagram", statut: "publie", conteneur_id: "c1", media_id: "m1" },
    { id: "p2", user_id: "u1", reseau: "instagram", statut: "en_cours", conteneur_id: "c2", media_id: null },
    { id: "p3", user_id: "u2", reseau: "instagram", statut: "publie", conteneur_id: "c3", media_id: "m3" },
  ],
})

describe("retirer depuis Instagram", () => {
  it("le retrait d'autorisation efface le jeton de ce compte, et de lui seul", async () => {
    const { base, admin } = fausseBase(depart())
    expect(await retirerDepuisInstagram(admin, "111", false)).toEqual({ ok: true, comptes: 1 })
    expect(base.studio_comptes_sociaux.map(l => l.user_id)).toEqual(["u2"])
    expect(base.studio_publications.find(l => l.id === "p1")!.media_id).toBe("m1")
  })
  it("la suppression efface aussi les identifiants Instagram des publications, sans toucher à l'autre compte", async () => {
    const { base, admin } = fausseBase(depart())
    expect(await retirerDepuisInstagram(admin, "111", true)).toEqual({ ok: true, comptes: 1 })
    expect(base.studio_publications.find(l => l.id === "p1")).toMatchObject({ statut: "publie", conteneur_id: null, media_id: null })
    expect(base.studio_publications.find(l => l.id === "p3")).toMatchObject({ conteneur_id: "c3", media_id: "m3" })
    expect(base.studio_comptes_sociaux.map(l => l.user_id)).toEqual(["u2"])
  })
  it("un envoi interrompu garde son conteneur : une reprise ne publiera pas deux fois", async () => {
    const { base, admin } = fausseBase(depart())
    await retirerDepuisInstagram(admin, "111", true)
    expect(base.studio_publications.find(l => l.id === "p2")!.conteneur_id).toBe("c2")
  })
  it("un compte inconnu : rien n'est touché, et ce n'est pas une panne", async () => {
    const { base, admin } = fausseBase(depart())
    expect(await retirerDepuisInstagram(admin, "999", true)).toEqual({ ok: true, comptes: 0 })
    expect(base).toEqual(depart())
  })
  it("une panne se dit, à la lecture comme à l'écriture, et le jeton n'est pas dit effacé", async () => {
    for (const p of ["studio_comptes_sociaux:select", "studio_publications:update", "studio_comptes_sociaux:delete"]) {
      const { admin } = fausseBase(depart(), p)
      expect(await retirerDepuisInstagram(admin, "111", true), p).toEqual({ ok: false })
    }
  })
})
