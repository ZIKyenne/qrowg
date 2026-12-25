// Cahier Studio §6 (11 déc.) : sur « Trilogie de whisky », la date rouge ressortait peu sur le fond
// sombre, le nom du commerce et la mention sanitaire étaient minuscules au téléphone. Mesuré ici sur
// la scène commune à l'aperçu et aux fichiers, pour TOUS les modèles et tous les formats.
import { describe, expect, it } from "vitest"
import { MODELES, sceneDuProjet, type FaitsProjet } from "./modeles"
import { FORMATS, INFOS_CLES, lisibles, seuilDeLecture, teintesSous, type ElementPose, type FormatId } from "./scene"
import { rapportContraste } from "@/lib/contrasteQr"
import { FAITS, IDENTITE } from "@/app/e2e-harness/studio/fixtures"

const FORMATS_ECRAN: FormatId[] = ["story", "post", "rappel"]
const faitsPour = (usage: string): FaitsProjet =>
  usage === "programme" ? FAITS.programme : { ...FAITS.s3, heure: "21:00", prix: "12 €", titre: usage === "soiree" ? FAITS.s3.titre : "Burger maison", reouverture: "2027-01-02" }
const scenes = () => MODELES.flatMap(m => (["story", "post", "rappel", "a4"] as FormatId[]).flatMap(f => {
  try { return [{ m, f, s: sceneDuProjet(m, f, faitsPour(m.usage), IDENTITE) }] } catch { return [] }
}))
// 360 px : la largeur d'un visuel affiché sur un téléphone.
const affiche = (taille: number, f: FormatId) => (taille * 360) / FORMATS[f].w

describe("les informations clés se lisent sur le fond réel", () => {
  it("date, heure, prix : jamais le seuil « grand texte »", () => {
    for (const id of INFOS_CLES) expect(seuilDeLecture({ id, taille: 200, poids: 600 }, 1080)).toBe(4.5)
    expect(seuilDeLecture({ id: "titre", taille: 200, poids: 600 }, 1080)).toBe(3)
  })

  it("tous les modèles, tous les formats : 4,5:1 au moins, dégradés compris", () => {
    const faibles: string[] = []
    let n = 0
    for (const { m, f, s } of scenes()) s.elements.forEach((e, i) => {
      if (!INFOS_CLES.has(e.id) || !e.lignes.length) return
      const t = teintesSous(s.elements.slice(0, i), e.x + e.w / 2, e.y + e.h / 2, s.fond)
      if (!t) return
      n++
      const c = Math.min(...t.map(x => rapportContraste(e.couleur, x) ?? 0))
      if (c < 4.5) faibles.push(`${m.id}/${f}/${e.id} ${c.toFixed(2)}`)
    })
    expect(n).toBeGreaterThan(200)
    expect(faibles).toEqual([])
  }, 600_000)

  it("un dégradé sous une date : la couleur suit la teinte réelle à cet endroit", () => {
    const base: Omit<ElementPose, "id" | "genre" | "x" | "y" | "w" | "h"> = { libelle: "", lignes: [], taille: 0, interligne: 1.2, couleur: "#000", fond: null, bordure: null, epaisseur: 0, rayon: 0, align: "center", police: "corps", policeId: "inter" as ElementPose["policeId"], poids: 600, espacement: 0, verrouille: false, deborde: false }
    const ciel: ElementPose = { ...base, id: "ciel", genre: "cadre", x: 0, y: 0, w: 1000, h: 1000, degrade: "linear-gradient(180deg, rgba(255, 255, 255, 1) 0%, rgba(0, 0, 0, 1) 100%)" }
    // En haut, le dégradé est blanc ; en bas, noir.
    expect(teintesSous([ciel], 500, 0, "#808080")).toEqual(["#ffffff"])
    expect(teintesSous([ciel], 500, 1000, "#808080")).toEqual(["#000000"])
    const date = (y: number): ElementPose => ({ ...base, id: "date_phrase", genre: "texte", x: 100, y, w: 800, h: 60, lignes: ["Samedi"], taille: 50, couleur: "#F4C95D" })
    // Un jaune clair sur le haut blanc ne se lit pas : il est assombri. Sur le bas noir, il reste.
    const [, haut] = lisibles([ciel, date(20)], "#808080", 1000)
    const [, bas] = lisibles([ciel, date(900)], "#808080", 1000)
    expect(rapportContraste(haut.couleur, "#ffffff")).toBeGreaterThanOrEqual(4.5)
    expect(bas.couleur).toBe("#F4C95D")
    // Un texte ordinaire sur un dégradé reste tel que le style l'a voulu.
    const [, titre] = lisibles([ciel, { ...date(20), id: "titre" }], "#808080", 1000)
    expect(titre.couleur).toBe("#F4C95D")
  })
})

describe("le nom du commerce et la mention sanitaire se lisent sur un téléphone", () => {
  it("formats écran : nom ≥ 10 px affichés, mention ≥ 9 px et entière", () => {
    const petits: string[] = []
    for (const { m, f, s } of scenes()) {
      if (!FORMATS_ECRAN.includes(f)) continue
      for (const e of s.elements) {
        if (!e.lignes.length) continue
        if ((e.id === "nom" || e.id === "signature") && affiche(e.taille, f) < 10) petits.push(`${m.id}/${f}/${e.id} ${affiche(e.taille, f).toFixed(1)}`)
        if (e.id === "mention") {
          if (affiche(e.taille, f) < 9) petits.push(`${m.id}/${f}/mention ${affiche(e.taille, f).toFixed(1)}`)
          expect(e.lignes.join(" ").replace(/\s+/g, " ")).toBe(faitsPour(m.usage).mention)
        }
      }
    }
    expect(petits).toEqual([])
  }, 120_000)
})
