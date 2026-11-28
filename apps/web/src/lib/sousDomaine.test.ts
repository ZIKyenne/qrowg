import { describe, it, expect } from "vitest"
import { readFileSync } from "fs"
import { join } from "path"
import { verifierNom, NOMS_RESERVES } from "./sousDomaine"
import { LIMITES } from "./limitesDeSaisie"

describe("la règle d'un nom d'utilisateur (= sous-domaine)", () => {
  it("accepte un nom ordinaire, en minuscules et sans espaces", () => {
    expect(verifierNom("  Chez-Paul ")).toEqual({ ok: true, nom: "chez-paul" })
    expect(verifierNom("abc")).toEqual({ ok: true, nom: "abc" })
    expect(verifierNom("le_bistrot-2")).toEqual({ ok: true, nom: "le_bistrot-2" })
  })

  it("refuse ce qui n'est pas du texte, sans lever", () => {
    for (const v of [undefined, null, 42, {}, [], "", "   "]) expect(verifierNom(v).ok).toBe(false)
  })

  it("borne la longueur à celle de la table des limites", () => {
    expect(verifierNom("ab").ok).toBe(false)
    expect(verifierNom("a".repeat(LIMITES.sousDomaine)).ok).toBe(true)
    const trop = verifierNom("a".repeat(LIMITES.sousDomaine + 1))
    expect(trop).toEqual({ ok: false, raison: `Maximum ${LIMITES.sousDomaine} caractères` })
  })

  it("un tiret ou un souligné ne commence ni ne finit un nom", () => {
    for (const v of ["-abc", "abc-", "_abc", "abc_", "a.b", "a b", "été"]) expect(verifierNom(v).ok, v).toBe(false)
  })

  it("aucun nom réservé, quelle que soit la casse", () => {
    for (const n of ["admin", "Support", "BILLING", "www", "api"]) {
      expect(verifierNom(n)).toEqual({ ok: false, raison: "Ce nom est réservé" })
    }
  })
})

describe("la base applique la même liste que l'appli", () => {
  const sql = readFileSync(join(__dirname, "../../../../supabase/migrations/20261128130000_nom_utilisateur_reserve.sql"), "utf8")
  const bloc = /<> all \(array\[([\s\S]*?)\]\)/.exec(sql)

  it("mêmes noms réservés des deux côtés", () => {
    expect(bloc, "la contrainte porte une liste").toBeTruthy()
    const enBase = [...bloc![1].matchAll(/'([^']+)'/g)].map(m => m[1]).sort()
    expect(enBase).toEqual([...NOMS_RESERVES].sort())
  })

  it("même forme : chaque verdict de l'appli est celui de la base", () => {
    const forme = new RegExp(/username ~ '([^']+)'/.exec(sql)![1])
    for (const v of ["abc", "chez-paul", "a_b", "-abc", "abc_", "ab", "a".repeat(30), "a".repeat(31), "Abc"]) {
      const appli = verifierNom(v)
      expect(appli.ok && appli.nom === v, v).toBe(forme.test(v) && !NOMS_RESERVES.has(v))
    }
  })
})
