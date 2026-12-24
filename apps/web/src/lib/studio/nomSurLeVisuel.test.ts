import { describe, it, expect } from "vitest"
import { MODELES, sceneDuProjet, textesDesFaits, legende } from "./modeles"
import { faitsAvecLaMarque, marqueDemandee, marqueLue, marqueVide } from "./marque"
import type { Identite } from "./identite"

// LE NOM SUR LE VISUEL (revue du 24 déc.) : « il ne doit pas y avoir mon enseigne partout ». L'enseigne et le compte
// Instagram ne s'écrivent sur l'image que si le gérant le demande — pour une annonce (onglet Style) ou pour toutes
// ses annonces neuves (réglage « Mon nom sur chaque visuel »). La légende, elle, reste à lui.
const ID: Identite = { nom: "Le Comptoir d'essai", adresse: "Reims", instagram: "@lecomptoirdessai", logo: "", photo: "", police: "serif", couleurs: { fond: "#0B0B0B", surface: "#1A1A1A", texte: "#F2E8D5", primaire: "#C8102E", accent: "#E0B95B", discret: "#BDB4A4" } }
const FAITS = { titre: "Soirée jazz", nom: ID.nom, adresse: "Reims", instagram: ID.instagram, qr: "https://qrowg.com/q/t" }
const ecrit = (s: ReturnType<typeof sceneDuProjet>) => s.elements.flatMap(e => e.lignes ?? []).join(" ")

describe("le nom sur le visuel", () => {
  it("par défaut, aucun visuel ne porte l'enseigne ni le compte, dans aucun style ni format ; la phrase du QR non plus", () => {
    let vus = 0
    for (const m of MODELES.filter((_, i) => i % 7 === 0)) for (const f of m.formats) {
      const t = ecrit(sceneDuProjet(m, f, FAITS, ID))
      expect(t, `${m.id}/${f}`).not.toMatch(/Comptoir d'essai|@lecomptoirdessai|Reims/i)
      vus++
    }
    expect(vus).toBeGreaterThan(50)
    expect(textesDesFaits("soiree", FAITS).qr_phrase).toBe("Scannez pour retrouver notre page")
  })

  it("demandé (« signer: oui »), le nom revient en bas du visuel", () => {
    const t = textesDesFaits("soiree", { ...FAITS, signer: "oui" })
    expect(t.signature).toMatch(/^Le Comptoir d'essai\s+·\s+@lecomptoirdessai$/)
    expect(t.qr_phrase).toBe("Scannez pour retrouver Le Comptoir d'essai")
    const m = MODELES.find(x => x.usage === "soiree" && x.formats.includes("post"))!
    expect(ecrit(sceneDuProjet(m, "post", { ...FAITS, signer: "oui" }, ID))).toMatch(/Comptoir d'essai/)
    const a4 = MODELES.find(x => x.usage === "soiree" && x.formats.includes("a4"))!
    expect(ecrit(sceneDuProjet(a4, "a4", { ...FAITS, qr: "", signer: "oui" }, ID))).toMatch(/Reims/)
    expect(ecrit(sceneDuProjet(a4, "a4", { ...FAITS, qr: "" }, ID))).not.toMatch(/Reims/)
  })

  it("la légende Instagram n'est pas touchée : le nom et l'adresse restent au pied", () => {
    expect(legende("soiree", FAITS)).toMatch(/Le Comptoir d'essai · Reims/)
  })

  it("le réglage du compte : lu, demandé, posé sur une annonce neuve sans écraser son choix", () => {
    expect(marqueLue({ signer: "oui" })).toEqual({ accent: "", couleurs: "", signer: "oui" })
    expect(marqueLue({ signer: "peut-être" })).toEqual({ accent: "", couleurs: "" })
    expect(marqueDemandee({ accent: "", couleurs: "", signer: "oui" })).toEqual({ accent: "", couleurs: "", signer: "oui" })
    expect(marqueDemandee({ signer: "toujours" })).toEqual({ refus: "Réglage du nom inconnu." })
    expect(marqueVide({ accent: "", couleurs: "", signer: "oui" })).toBe(false)
    expect(faitsAvecLaMarque({ titre: "x" }, { accent: "", couleurs: "", signer: "oui" }, true)).toEqual({ titre: "x", signer: "oui" })
    expect(faitsAvecLaMarque({ titre: "x" }, { accent: "", couleurs: "" }, true)).toEqual({ titre: "x" })
  })
})
