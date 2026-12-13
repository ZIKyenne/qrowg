import { describe, it, expect } from "vitest"
import { validerSignalement, lienDeSignalement, adresseDeLaCible, estUrgent, MOTIFS, DETAILS_MAX, CONTACT_MAX } from "./signalement"
import { sujetDuSignalement, corpsDuSignalement } from "./alerteDeSignalement"

describe("ce qu'on accepte d'un visiteur", () => {
  const ok = { cible: "page", reference: "le-comptoir", motif: "arnaque" }

  it("un signalement complet, nettoyé et borné", () => {
    const v = validerSignalement({ ...ok, details: "  Demande\u0000 ma carte  ", contact: "a@b.fr", inconnu: 1 })
    expect(v).toEqual({ ok: true, signalement: { cible: "page", reference: "le-comptoir", motif: "arnaque", details: "Demande ma carte", contact: "a@b.fr" } })
    const long = validerSignalement({ ...ok, details: "x".repeat(5000), contact: "y".repeat(500) })
    expect(long.ok && long.signalement.details!.length).toBe(DETAILS_MAX)
    expect(long.ok && long.signalement.contact!.length).toBe(CONTACT_MAX)
  })

  it("seule une référence d'ici passe : ni chemin, ni adresse, ni balise", () => {
    for (const reference of ["../etc", "a/b", "https://evil.example", "<script>", "", " ", "x".repeat(121), "-debut"]) {
      expect(validerSignalement({ ...ok, reference }).ok, reference).toBe(false)
    }
    expect(validerSignalement({ ...ok, cible: "qr", reference: "Table_4-b" }).ok).toBe(true)
  })

  it("motif connu obligatoire ; « autre » exige quelques mots", () => {
    expect(validerSignalement({ ...ok, motif: "toString" })).toEqual({ ok: false, erreur: "Choisissez un motif." })
    expect(validerSignalement({ ...ok, motif: undefined }).ok).toBe(false)
    expect(validerSignalement({ ...ok, motif: "autre", details: "   " }).ok).toBe(false)
    expect(validerSignalement({ ...ok, motif: "autre", details: "Mène ailleurs" }).ok).toBe(true)
    expect(Object.keys(MOTIFS)).toEqual(["hameconnage", "arnaque", "illicite", "droits", "autre"])
  })

  it("ni objet, ni cible connue : refusé", () => {
    for (const c of [null, "texte", 3, { ...ok, cible: "site" }]) expect(validerSignalement(c).ok).toBe(false)
  })
})

describe("liens et alerte", () => {
  it("le lien du formulaire et l'adresse de la cible", () => {
    expect(lienDeSignalement("page", "le-comptoir")).toBe("/signaler?page=le-comptoir")
    expect(lienDeSignalement("qr", "table 4")).toBe("/signaler?qr=table%204")
    expect(adresseDeLaCible({ cible: "qr", reference: "table-4" }, "https://qrowg.com")).toBe("https://qrowg.com/q/table-4")
  })

  it("l'alerte échappe ce que le visiteur a écrit, et dit l'urgence", () => {
    const s = { cible: "page" as const, reference: "x", motif: "hameconnage" as const, details: "<img src=x onerror=alert(1)>", contact: "<b>moi</b>" }
    const html = corpsDuSignalement(s, "https://qrowg.com")
    expect(html).not.toContain("<img src=x")
    expect(html).not.toContain("<b>moi</b>")
    expect(sujetDuSignalement(s)).toMatch(/^URGENT/)
    expect(estUrgent("droits")).toBe(false)
    expect(sujetDuSignalement({ ...s, motif: "droits" })).not.toMatch(/URGENT/)
  })
})
