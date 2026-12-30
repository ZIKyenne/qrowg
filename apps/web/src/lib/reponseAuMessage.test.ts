import { describe, it, expect } from "vitest"
import { nettoyerReponse, peutRepondre, sujetDeLaReponse, htmlDeLaReponse, reponsesParMessage, reponsesDuMessage, REPONSE_MAX, CITATION_MAX } from "./reponseAuMessage"

describe("nettoyerReponse", () => {
  it("refuse le vide et ce qui n'est pas du texte", () => {
    expect(nettoyerReponse("   \n ").ok).toBe(false)
    expect(nettoyerReponse(undefined).ok).toBe(false)
    expect(nettoyerReponse(42).ok).toBe(false)
  })
  it("garde les retours à la ligne, resserre les blancs en trop, retire les caractères de contrôle", () => {
    const r = nettoyerReponse("  Bonjour\r\n\r\n\r\n\r\nC'est noté\u0007 pour 20 h.  ")
    expect(r).toEqual({ ok: true, texte: "Bonjour\n\nC'est noté pour 20 h." })
  })
  it("refuse au-delà de la limite au lieu de couper", () => {
    expect(nettoyerReponse("a".repeat(REPONSE_MAX)).ok).toBe(true)
    const r = nettoyerReponse("a".repeat(REPONSE_MAX + 1))
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.erreur).toMatch(/2\s?000/)
  })
})

describe("peutRepondre", () => {
  it("seulement avec une adresse valable", () => {
    expect(peutRepondre({ email: "client@exemple.fr" })).toBe(true)
    expect(peutRepondre({ email: "pas une adresse" })).toBe(false)
    expect(peutRepondre({ email: null })).toBe(false)
  })
})

describe("sujetDeLaReponse", () => {
  it("nomme la page et l'objet, sur une ligne", () => {
    expect(sujetDeLaReponse("Le Bistrot", "reservation")).toBe("Le Bistrot : réponse à votre réservation")
    expect(sujetDeLaReponse("Le\r\nBistrot", "form")).toBe("Le Bistrot : réponse à votre message")
    expect(sujetDeLaReponse("", "quote")).toBe("Réponse à votre demande de devis")
  })
})

describe("htmlDeLaReponse", () => {
  const html = htmlDeLaReponse({ nomDeLaPage: "Bar & Co", prenom: "<b>Élodie</b>", texte: "Merci !\n\nÀ <i>samedi</i>.", messageInitial: "Une table pour 4 ?" })
  it("échappe tout ce qui vient d'une saisie", () => {
    expect(html).not.toContain("<b>Élodie</b>")
    expect(html).not.toContain("<i>samedi</i>")
    expect(html).toContain("&lt;b&gt;")
    expect(html).toContain("Bar &amp; Co")
  })
  it("cite le message du client, borné", () => {
    expect(html).toContain("Une table pour 4")
    const long = htmlDeLaReponse({ nomDeLaPage: "X", texte: "ok", messageInitial: "z".repeat(CITATION_MAX + 50) })
    expect(long).toContain("z".repeat(CITATION_MAX) + "…")
    expect(long).not.toContain("z".repeat(CITATION_MAX + 1))
  })
  it("ne propose pas de gérer des notifications à quelqu'un qui n'a pas de compte", () => {
    expect(html).not.toContain("Gérer les notifications")
    expect(html).toMatch(/répondez simplement à cet e-mail/i)
  })
})

describe("fil des réponses", () => {
  const reps = [
    { id: "2", lead_id: "a", corps: "deux", created_at: "2026-12-30T10:00:00Z" },
    { id: "1", lead_id: "a", corps: "un", created_at: "2026-12-30T09:00:00Z" },
    { id: "3", lead_id: "b", corps: "autre", created_at: "2026-12-30T08:00:00Z" },
  ]
  it("regroupe par message, dans l'ordre d'envoi", () => {
    const m = reponsesParMessage(reps)
    expect(m.get("a")!.map(r => r.id)).toEqual(["1", "2"])
    expect(m.get("b")!.map(r => r.id)).toEqual(["3"])
    expect(reponsesDuMessage("a", reps).map(r => r.id)).toEqual(["1", "2"])
  })
})
