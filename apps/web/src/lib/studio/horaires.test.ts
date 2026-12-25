import { describe, it, expect } from "vitest"

// Horaires permanents : un visuel et une affiche de porte quand les horaires
// CHANGENT pour un client — jamais pour une virgule ou un tiret.

import { horairesDuBloc } from "./faits"
import { lignesHoraires, empreinteDuJour } from "./horaires"
import { comparerHoraires } from "./changements"
import { faitsDeHoraires, faitsDuChangement, baseDuNom } from "./projets"
import { MODELES, legende, modele, sceneDuProjet } from "./modeles"
import { controlesDeScene } from "./scene"
import { titreDuProjet } from "./titres"
import type { Identite } from "./identite"

const RF: Identite = { nom: "The Red Fish", adresse: "Reims", instagram: "@theredfish", logo: "", photo: "", police: "serif", couleurs: { fond: "#0B0B0B", surface: "#1A1A1A", texte: "#F2E8D5", primaire: "#C8102E", accent: "#E0B95B", discret: "#BDB4A4" } }
const BOUL: Identite = { nom: "Fournil des Halles", adresse: "Place du Marché", instagram: "@fournil", logo: "", photo: "", police: "sans", couleurs: { fond: "#F7F1E6", surface: "#EFE5D3", texte: "#3B2A1E", primaire: "#9C4A1A", accent: "#7A5A1E", discret: "#6E5B4A" } }
const BLOC = { mode: "Jour par jour", mon: "Fermé", tue: "11h - 00h00", wed: "11h - 00h00", thu: "11h - 00h00", fri: "11h - 2h00", sat: "10h - 2h00", sun: "11h - 22h00" }
const h = (c: Record<string, string>) => horairesDuBloc(c)!

describe("horaires : les lignes de l'affiche", () => {
  it("lundi d'abord, jours identiques et consécutifs regroupés, texte de la page gardé", () => {
    expect(lignesHoraires(h(BLOC))).toEqual([
      { jours: "Lundi", heures: "Fermé" },
      { jours: "Du mardi au jeudi", heures: "11h - 00h00" },
      { jours: "Vendredi", heures: "11h - 2h00" },
      { jours: "Samedi", heures: "10h - 2h00" },
      { jours: "Dimanche", heures: "11h - 22h00" },
    ])
    expect(lignesHoraires(h({ ...BLOC, sat: "11h - 2h00" })).find(l => l.jours === "Vendredi et samedi")?.heures).toBe("11h - 2h00")
  })

  it("l'affiche dit ce que la page affiche : jour par jour, un jour vide se lit « Fermé » ; en mode semaine, un jour absent n'apparaît pas", () => {
    const l = lignesHoraires(h({ ...BLOC, wed: "" }))
    expect(l.find(x => x.jours === "Mercredi")?.heures).toBe("Fermé")
    expect(lignesHoraires(h({ mon_fri: "9h - 18h", saturday: "10h - 12h" }))).toEqual([
      { jours: "Du lundi au vendredi", heures: "9h - 18h" },
      { jours: "Samedi", heures: "10h - 12h" },
    ])
    expect(horairesDuBloc({ mode: "Jour par jour" }), "un bloc vide ne fabrique pas sept « Fermé »").toBeNull()
    expect(lignesHoraires(null)).toEqual([])
  })

  it("« ❌ » s'écrit « Fermé » sur l'affiche et vaut « fermé » : le remplacer par « Fermé » ne produit rien", () => {
    expect(lignesHoraires(h({ ...BLOC, mon: "❌" }))[0]).toEqual({ jours: "Lundi", heures: "Fermé" })
    expect(comparerHoraires(h({ ...BLOC, mon: "❌" }), h(BLOC))).toEqual([])
    expect(empreinteDuJour("Sur réservation")).toBe("surreservation")
    expect(empreinteDuJour("☎")).toBe("☎")
  })

  it("même empreinte pour une même plage écrite autrement ; « Fermé » reconnu", () => {
    expect(empreinteDuJour("11h - 23h")).toBe(empreinteDuJour("11h–23h"))
    expect(empreinteDuJour("11h - 23h")).toBe(empreinteDuJour("11:00 - 23:00"))
    expect(empreinteDuJour("Fermé")).toBe("ferme")
    expect(empreinteDuJour("11h - 23h")).not.toBe(empreinteDuJour("11h - 22h"))
  })
})

describe("horaires : ce qui produit un pack", () => {
  it("ponctuation ou écriture d'une même plage : aucun changement", () => {
    expect(comparerHoraires(h(BLOC), h({ ...BLOC, tue: "11h – 00h00", sun: "11h-22h00", mon: "fermé" }))).toEqual([])
  })

  it("une plage qui change : UN changement, qui nomme le jour", () => {
    const c = comparerHoraires(h(BLOC), h({ ...BLOC, sun: "11h - 20h" }))
    expect(c).toHaveLength(1)
    expect(c[0]).toMatchObject({ usage: "horaires", genre: "modification" })
    expect(c[0].champs.length).toBeGreaterThan(0)
  })

  it("les faits : lignes, note de la page, pas de date d'effet inventée", () => {
    const f = faitsDeHoraires({ ...h(BLOC), note: "Cuisine jusqu'à 22h." }, RF)
    expect(f).toMatchObject({ surtitre: "Nos horaires", nombre: "5", note: "Cuisine jusqu'à 22h.", date_effet: "", h2_jours: "Du mardi au jeudi", h6_jours: "", nom: "The Red Fish" })
    expect(faitsDuChangement({ usage: "horaires", cle: "horaires", genre: "ajout", avant: null, apres: h(BLOC), champs: [] } as any, RF)).toMatchObject({ h1_jours: "Lundi" })
  })

  it("date d'effet : invisible si vide, dite partout si donnée (visuel, légende, titre, nom de fichier)", () => {
    const f = faitsDeHoraires(h(BLOC), RF)
    const m = modele("encadree-horaires", "horaires")!
    const lignes = (x: Record<string, string>) => sceneDuProjet(m, "post", x, RF).elements.flatMap(e => e.lignes).join(" ")
    expect(lignes(f)).not.toMatch(/partir du/)
    expect(legende("horaires", f)).not.toMatch(/partir du/)
    expect(baseDuNom({ usage: "horaires", faits: f })).toBe("horaires")
    expect(titreDuProjet({ usage: "horaires", faits: f })).toBe("Nos horaires")
    const avec = { ...f, date_effet: "2027-01-05" }
    expect(lignes(avec)).toMatch(/À partir du .*5 janvier/)
    expect(legende("horaires", avec)).toMatch(/À partir du .*5 janvier/)
    expect(baseDuNom({ usage: "horaires", faits: avec })).toBe("horaires-5-janvier")
    expect(titreDuProjet({ usage: "horaires", faits: avec })).toMatch(/à partir du .*5 janvier/)
  })

  it("légende : une ligne par groupe de jours, sans triple saut de ligne", () => {
    const l = legende("horaires", faitsDeHoraires(h(BLOC), RF))
    expect(l).toContain("Du mardi au jeudi : 11h - 00h00")
    expect(l).toContain("Lundi : Fermé")
    expect(l).not.toMatch(/\n{3,}/)
  })

  it("semaine pleine de jours tous différents, note longue : rien ne sort du cadre — deux identités", () => {
    const touts = { mon: "8h - 12h", tue: "8h - 13h", wed: "8h - 14h", thu: "8h - 15h", fri: "8h - 16h, 18h - 23h30", sat: "9h - 12h30, 15h - 19h30", sun: "Fermé" }
    const f: Record<string, string> = { ...faitsDeHoraires({ ...h(touts), note: "Cuisine ouverte jusqu'à 22h, service en terrasse dès les beaux jours, privatisation possible sur demande." }, RF), date_effet: "2027-01-05", message: "Merci de votre fidélité, à très vite !" }
    expect(f.nombre).toBe("7")
    for (const id of [RF, BOUL]) for (const m of MODELES.filter(x => x.usage === "horaires")) for (const fo of m.formats) {
      const s = sceneDuProjet(m, fo, { ...f, nom: "Le Comptoir des Amis de la Place du Marché", qr: fo === "a4" ? "https://qrowg.com/q/abc" : "" }, id)
      expect(controlesDeScene(s).filter(a => a.niveau === "bloquant" || fo === "story"), `${id.nom}/${m.id}/${fo}`).toEqual([])
      expect(s.elements.flatMap(e => e.lignes).join(" ").toLowerCase(), `${m.id}/${fo}`).toContain("lundi") // certains styles écrivent les jours en capitales
    }
  }, 600_000)
})
