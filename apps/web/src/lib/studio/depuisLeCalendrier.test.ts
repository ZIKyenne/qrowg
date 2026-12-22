import { describe, expect, it } from "vitest"
import { champsPreremplis, demandeVide, lienVersCreer, lireLaDemande } from "./depuisLeCalendrier"
import { CHAMPS_DE } from "./champs"

const lire = (lien: string, aujourdhui = "2026-12-22") => lireLaDemande(new URLSearchParams(lien.split("?")[1]), aujourdhui)

describe("E3 — le calendrier sert à créer", () => {
  it("le lien d'un rendez-vous porte la date, le nom et le style, et se relit tel quel", () => {
    const lien = lienVersCreer({ date: "2026-12-25", nom: "Noël", style: "noel" })
    expect(lien.startsWith("/dashboard/studio?onglet=creer&")).toBe(true)
    expect(lire(lien)).toEqual({ date: "2026-12-25", nom: "Noël", style: "noel" })
    expect(lire(lienVersCreer({ date: "2026-12-30" }))).toEqual({ date: "2026-12-30", nom: null, style: null })
  })

  it("une date passée, inventée ou mal écrite est ignorée ; sans jour du commerce, pas de borne", () => {
    expect(lire("x?date=2026-12-21").date).toBeNull()
    expect(lire("x?date=2027-02-30").date).toBeNull()
    expect(lire("x?date=25/12/2026").date).toBeNull()
    expect(lire("x?date=2026-12-22").date).toBe("2026-12-22")
    expect(lire("x?date=2020-01-01", "").date).toBe("2020-01-01")
  })

  it("un style hors de la forme attendue est ignoré ; le nom est borné et ses espaces resserrés", () => {
    expect(lire("x?style=<script>").style).toBeNull()
    expect(lire(`x?nom=${encodeURIComponent("  Fête   de la musique ")}`).nom).toBe("Fête de la musique")
    expect(Array.from(lire(`x?nom=${"é".repeat(200)}`).nom!).length).toBe(60)
    expect(demandeVide(lireLaDemande(new URLSearchParams(""), "2026-12-22"))).toBe(true)
    expect(demandeVide(lireLaDemande(null, "2026-12-22"))).toBe(true)
  })

  it("la date va dans le premier champ de date du type, le nom dans son titre ; rien de tapé n'est écrasé", () => {
    const d = { date: "2026-12-25", nom: "Noël", style: "noel" }
    expect(champsPreremplis(CHAMPS_DE.soiree, d)).toEqual({ date: "2026-12-25", titre: "Noël" })
    expect(champsPreremplis(CHAMPS_DE.fermeture, d)).toMatchObject({ debut: "2026-12-25" })
    expect(champsPreremplis(CHAMPS_DE.fermeture, d)).not.toHaveProperty("fin")
    expect(champsPreremplis(CHAMPS_DE.soiree, d, { titre: "Mon réveillon" })).toEqual({ date: "2026-12-25" })
    expect(champsPreremplis(CHAMPS_DE.soiree, { date: null, nom: null, style: "noel" })).toEqual({})
  })
})
