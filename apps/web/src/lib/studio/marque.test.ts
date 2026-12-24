// L7 — sa marque en un réglage : lue, validée, posée sur ce qu'une annonce neuve ne règle pas déjà.

import { describe, it, expect } from "vitest"
import { faitsAvecLaMarque, marqueDemandee, marqueLue, MARQUE_VIDE } from "./marque"
import { preferencesLues } from "./preferences"

describe("L7 — la marque", () => {
  it("lue : colonne absente ou illisible = marque vide ; la couleur rangée en capitales", () => {
    expect(marqueLue(undefined)).toEqual(MARQUE_VIDE)
    expect(marqueLue({ accent: "pas une couleur", couleurs: "autre" })).toEqual(MARQUE_VIDE)
    expect(marqueLue({ accent: "#1f6feb", couleurs: "page" })).toEqual({ accent: "#1F6FEB", couleurs: "page" })
    expect(preferencesLues({}).marque).toEqual(MARQUE_VIDE)
    expect(preferencesLues({ marque: { accent: "#d7263d" } }).marque).toEqual({ accent: "#D7263D", couleurs: "" })
  })
  it("demandée : une couleur invalide ou un réglage inconnu est refusé, en le disant", () => {
    expect(marqueDemandee({ accent: "#ABCDEF", couleurs: "page" })).toEqual({ accent: "#ABCDEF", couleurs: "page" })
    expect(marqueDemandee({ accent: "" })).toEqual(MARQUE_VIDE)
    expect(marqueDemandee({ accent: "rouge" })).toEqual({ refus: "Cette couleur n'est pas valide." })
    expect(marqueDemandee({ couleurs: "style" })).toEqual({ refus: "Réglage de couleurs inconnu." })
    expect(marqueDemandee("x")).toEqual({ refus: "Réglage de marque illisible." })
  })
  it("posée : seulement ce que l'annonce ne règle pas, et « couleurs de la page » seulement sur un style qui a les siennes", () => {
    const m = { accent: "#1F6FEB", couleurs: "page" as const }
    expect(faitsAvecLaMarque({ titre: "Quiz" }, m, true)).toEqual({ titre: "Quiz", accent: "#1F6FEB", couleurs: "page" })
    expect(faitsAvecLaMarque({ titre: "Quiz" }, m, false)).toEqual({ titre: "Quiz", accent: "#1F6FEB" })
    expect(faitsAvecLaMarque({ titre: "Quiz", accent: "#D7263D" }, m, true)).toEqual({ titre: "Quiz", accent: "#D7263D", couleurs: "page" })
    const f = { titre: "Quiz" }
    expect(faitsAvecLaMarque(f, MARQUE_VIDE, true)).toBe(f)
    expect(faitsAvecLaMarque(f, undefined, true)).toBe(f)
  })
})
