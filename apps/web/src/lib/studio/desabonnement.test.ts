import { describe, expect, it } from "vitest"
import { empreinteDeDesabonnement, lienDeDesabonnement, lienReconnu, lienUnClic, lireLeLien } from "./desabonnement"

// Le lien « Ne plus recevoir ces e-mails » du récapitulatif (v538). Les règles
// jouées contre une base (retrait de l'adresse, messages retenus) sont au banc
// du moteur ; ici, ce que le lien porte et ce qu'il reconnaît.

const SECRET = "secret-de-test"
const COMPTE = "3f1c2b4a-0000-4000-8000-000000000001"

describe("le lien d'arrêt du récapitulatif", () => {
  it("ne porte pas l'adresse, et se relit", () => {
    const lien = lienDeDesabonnement("https://qrowg.test/", COMPTE, "Associe@Example.com", SECRET)!
    expect(lien.startsWith("https://qrowg.test/auth/destinataire/arret?")).toBe(true)
    expect(lien.toLowerCase()).not.toContain("associe")
    const l = lireLeLien(Object.fromEntries(new URL(lien).searchParams))!
    expect(l.compte).toBe(COMPTE)
    expect(lienReconnu(l, "associe@example.com", SECRET)).toBe(true)
  })

  it("le lien « un clic » porte la même empreinte, vers la route", () => {
    const a = new URL(lienDeDesabonnement("https://qrowg.test", COMPTE, "a@example.com", SECRET)!)
    const b = new URL(lienUnClic("https://qrowg.test", COMPTE, "a@example.com", SECRET)!)
    expect(b.pathname).toBe("/api/studio/desabonnement")
    expect(b.search).toBe(a.search)
  })

  it("sans secret, sans adresse ou avec un compte mal formé : pas de lien", () => {
    expect(lienDeDesabonnement("https://qrowg.test", COMPTE, "a@example.com", "")).toBeNull()
    expect(lienDeDesabonnement("https://qrowg.test", COMPTE, "a@example.com", undefined)).toBeNull()
    expect(lienDeDesabonnement("https://qrowg.test", COMPTE, " ", SECRET)).toBeNull()
    expect(lienUnClic("https://qrowg.test", "compte avec espace", "a@example.com", SECRET)).toBeNull()
  })

  it("la casse de l'adresse ne change pas l'empreinte ; une autre adresse, un autre compte ou un autre secret, si", () => {
    const e = empreinteDeDesabonnement(COMPTE, "a@example.com", SECRET)
    expect(empreinteDeDesabonnement(COMPTE, " A@Example.COM ", SECRET)).toBe(e)
    expect(empreinteDeDesabonnement(COMPTE, "b@example.com", SECRET)).not.toBe(e)
    expect(empreinteDeDesabonnement(COMPTE.replace(/1$/, "2"), "a@example.com", SECRET)).not.toBe(e)
    expect(empreinteDeDesabonnement(COMPTE, "a@example.com", "autre")).not.toBe(e)
  })

  it("un lien n'est reconnu que pour l'adresse enregistrée", () => {
    const l = { compte: COMPTE, jeton: empreinteDeDesabonnement(COMPTE, "a@example.com", SECRET) }
    expect(lienReconnu(l, "a@example.com", SECRET)).toBe(true)
    expect(lienReconnu(l, "b@example.com", SECRET)).toBe(false)
    expect(lienReconnu(l, null, SECRET)).toBe(false)
    expect(lienReconnu(l, "a@example.com", "")).toBe(false)
    // L'empreinte de la confirmation d'adresse n'ouvre pas le désabonnement.
    expect(lienReconnu({ compte: COMPTE, jeton: "x".repeat(43) }, "a@example.com", SECRET)).toBe(false)
  })

  it("des paramètres qui ne ressemblent à rien ne se lisent pas", () => {
    expect(lireLeLien({})).toBeNull()
    expect(lireLeLien({ u: COMPTE, j: "court" })).toBeNull()
    expect(lireLeLien({ u: "a b", j: "x".repeat(43) })).toBeNull()
    expect(lireLeLien({ u: [COMPTE], j: "x".repeat(43) })).toBeNull()
  })
})
