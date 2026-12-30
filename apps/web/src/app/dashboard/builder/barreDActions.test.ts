import { describe, it, expect } from "vitest"
import { avecBarreDActions, barreDActions } from "./barreDActions"
import { PAGE_TEMPLATES } from "./page-templates"
import { actionsDeBarre } from "./shared-renderer/models/structureEtActions"

describe("la barre « Appeler · Réserver · Itinéraire » des modèles de restauration", () => {
  it("chaque modèle de restauration l'a, et aucun autre", () => {
    for (const t of PAGE_TEMPLATES) {
      const a = (t.blocks as any[]).some(b => b.type === "sticky_bar")
      expect(a, t.key).toBe(t.group === "Restauration")
    }
  })
  it("elle arrive sans numéro ni adresse, donc invisible tant qu'ils manquent", () => {
    const b = barreDActions([{ type: "table_booking" }])
    expect(actionsDeBarre(b.content!)).toEqual([])
    expect(actionsDeBarre({ ...b.content, a1_value: "01 23 45 67 89", a3_value: "12 rue de la Paix, Paris" }).map(a => a.label)).toEqual(["Appeler", "Itinéraire"])
  })
  it("« Réserver » seulement si le modèle prend des réservations", () => {
    expect(barreDActions([{ type: "table_booking" }]).content!.a2_type).toBe("reserve")
    expect(barreDActions([{ type: "profile" }]).content!.a2_type).toBe("none")
  })
  it("ne double pas une barre déjà présente, ne touche pas les autres métiers", () => {
    const deja = [{ type: "sticky_bar", content: {} }]
    expect(avecBarreDActions("Restauration", deja)).toHaveLength(1)
    expect(avecBarreDActions("Beauté & bien-être", [{ type: "profile" }])).toHaveLength(1)
  })
})
