import { describe, expect, it } from "vitest"
import { entonnoirParSemaine, lundiDe } from "./entonnoir"

const l = (nom: string, projet_id: string, cree_le: string) => ({ nom, user_id: "u", projet_id, cree_le })

describe("M3 — le parcours, semaine par semaine", () => {
  it("le lundi se lit à l'heure française : dimanche 23 h 30 à Paris est encore la semaine finissante", () => {
    expect(lundiDe(new Date("2026-12-23T10:00:00Z"))).toBe("2026-12-21")
    expect(lundiDe(new Date("2026-12-20T22:30:00Z"))).toBe("2026-12-14")
    expect(lundiDe(new Date("2026-12-20T23:30:00Z"))).toBe("2026-12-21")
  })
  it("une création entre dans la semaine de son premier visuel ; téléchargée et déclarée publiée ensuite, elle y reste", () => {
    const lignes = [
      l("export_reussi", "a", "2026-12-08T09:00:00Z"), l("export_reussi", "a", "2026-12-16T09:00:00Z"),
      l("fichier_recupere", "a", "2026-12-16T10:00:00Z"), l("publication_declaree", "a", "2026-12-17T10:00:00Z"),
      l("export_reussi", "b", "2026-12-15T09:00:00Z"), l("fichier_recupere", "b", "2026-12-15T09:30:00Z"),
      l("export_reussi", "c", "2026-12-22T09:00:00Z"),
      l("export_reussi", "vieux", "2026-10-01T09:00:00Z"),
    ]
    expect(entonnoirParSemaine(lignes, new Date("2026-12-23T12:00:00Z"))).toEqual([
      { semaine: "2026-11-30", preparees: 0, telechargees: 0, publiees: 0 },
      { semaine: "2026-12-07", preparees: 1, telechargees: 1, publiees: 1 },
      { semaine: "2026-12-14", preparees: 1, telechargees: 1, publiees: 0 },
      { semaine: "2026-12-21", preparees: 1, telechargees: 0, publiees: 0 },
    ])
  })
})
