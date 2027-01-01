import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { prixAffiche, prixAfficheDouble, euroEspace } from "./prixAffiche"
import { sansCommentaires } from "./codeSeul"
import { INSECABLE, FINE } from "./typographieFr"

// Vague 2 (revue du 23 nov.) : « 12.00€ » et « 20.00 » sans devise, sur une vraie
// carte en production. Un prix de carte s'affiche « 12,00 € ».

const N = INSECABLE, F = FINE

describe("un montant net s'affiche « 12,00 € »", () => {
  it("les relevés de production", () => {
    expect(prixAffiche("12.00€")).toBe(`12,00${N}€`)
    expect(prixAffiche("20.00")).toBe(`20,00${N}€`)
  })
  it("toutes les façons d'écrire un même prix donnent la même chose", () => {
    for (const v of ["12", "12 €", "12€", "12,00 €", "12.00", "12,0", " 12 EUR ", "12 euros", "012"])
      expect(prixAffiche(v), v).toBe(`12,00${N}€`)
    expect(prixAffiche("8,5")).toBe(`8,50${N}€`)
    expect(prixAffiche("8.50 €")).toBe(`8,50${N}€`)
    expect(prixAffiche("1250")).toBe(`1${F}250,00${N}€`)
  })
})

describe("tout le reste est rendu tel quel : on ne devine pas", () => {
  it.each([
    "Prix du marché", "5 / 9", "18 € (15 € le midi)", "+1 €", "+1,50 €", "$12", "12 CHF", "£8",
    "À partir de 9 €", "12,5,0", "12.345", "Offert",
  ])("%s", v => expect(prixAffiche(v)).toBe(v.trim()))
  it("vide ou absent : rien", () => {
    expect(prixAffiche("")).toBe("")
    expect(prixAffiche(undefined)).toBe("")
    expect(prixAffiche(12 as never)).toBe("")
  })
})

describe("les six affichages de prix de carte passent par prixAffiche", () => {
  const lire = (p: string) => sansCommentaires(readFileSync(join(__dirname, "../app/dashboard/builder/shared-renderer", p), "utf8"))
  it.each([
    ["primitives/MenuItemList.tsx", 2],
    ["blocks/carte_illustree/PublicCarteIllustree.tsx", 3],
    ["blocks/carte_boissons/index.tsx", 2],
    ["blocks/happy_hour/index.tsx", 2],
    ["blocks/plat_du_jour/index.tsx", 1],
  ] as const)("%s", (p, n) => {
    expect((lire(p).match(/prixAffiche\(/g) ?? []).length, p).toBe(n)
  })
})

describe("prixAfficheDouble — verre / bouteille dans Ma carte", () => {
  it("met chaque montant en forme, comme un prix seul", () => {
    expect(prixAfficheDouble("6 € / 26 €")).toBe(`${prixAffiche("6")} / ${prixAffiche("26")}`)
    expect(prixAfficheDouble("5 €")).toBe(prixAffiche("5 €"))
  })
  it("laisse tel quel ce qui n'est pas un montant net", () => {
    expect(prixAfficheDouble("Prix du marché / 26")).toBe(`Prix du marché / ${prixAffiche("26")}`)
    expect(prixAfficheDouble(undefined)).toBe("")
  })
})

describe("espace avant l'euro dans un prix écrit en texte (1er janv. 2027)", () => {
  const N = "\u00A0"
  it("« à partir de 45€ » → « à partir de 45 € »", () => {
    expect(prixAffiche("à partir de 45€")).toBe(`à partir de 45${N}€`)
    expect(prixAffiche("29€/mois")).toBe(`29${N}€/mois`)
    expect(prixAffiche("18 € (15 € le midi)")).toBe("18 € (15 € le midi)")   // une espace tapée reste
  })
})

describe("euroEspace : offres d'abonnement", () => {
  it("pose l'espace sans ajouter de décimales", () => {
    expect(euroEspace("9€")).toBe("9\u00A0€")
    expect(euroEspace("Gratuit")).toBe("Gratuit")
  })
})

describe("prestations : les centimes seulement s'ils existent", () => {
  const o = { centimes: "si-besoin" as const }
  it("180 → 180 €, 12,5 → 12,50 €, 1400€ → 1 400 €", () => {
    expect(prixAffiche("180", o)).toBe(`180${N}€`)
    expect(prixAffiche("12,5", o)).toBe(`12,50${N}€`)
    expect(prixAffiche("1400€", o)).toBe(`1${F}400${N}€`)
  })
})
