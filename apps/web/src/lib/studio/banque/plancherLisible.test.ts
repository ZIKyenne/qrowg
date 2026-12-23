import { describe, expect, it } from "vitest"
import { THEMES } from "./index"
import { couleursDuModele, modele, textesDesFaits } from "../modeles"
import { composer, corpsLu, type Scene, type FormatId } from "../scene"
import { identiteDeLaPage } from "../identite"
import { jeuChoisi } from "../libertes"
import { jeuDeLaPage } from "../typo"
import { USAGES_STUDIO } from "../preferences"
import { MENTION_ALCOOL } from "../projets"
import { DENSE_V529 } from "../annoncesDEssai.test-aide"
import { PERTE_DU_TITRE_MAX, PLANCHER_INFO } from "./composition"
import { FORMAT_IDS } from "../scene"

// H5 — UN PLANCHER DE LISIBILITÉ, VÉRIFIÉ PAR UN BANC. Chaque composition est faite avec et sans le plancher
// (24 px ramenés à 1080, hors titre) : celle qui a le plancher n'est gardée que si le titre n'y perd pas plus de 5 %.

const PROG: Record<string, string> = { titre: "Programme des fêtes de fin d'année", nombre: "4", message: "Réservation conseillée au comptoir.", mention: MENTION_ALCOOL }
;["Beaujolais nouveau", "Quiz musical géant", "Karaoké des années 80", "Concert acoustique"].forEach((t, i) => Object.assign(PROG, { [`e${i + 1}_date`]: `2026-12-${String(i * 3 + 2).padStart(2, "0")}`, [`e${i + 1}_titre`]: t, [`e${i + 1}_heure`]: "21h", [`e${i + 1}_statut`]: "prevue" }))
const DENSE: Record<string, Record<string, string>> = {
  fermeture: { surtitre: "Fermeture exceptionnelle pour travaux", debut: "2026-12-24", fin: "2027-01-02", reouverture: "2027-01-05", message: "Toute l'équipe vous souhaite de très belles fêtes de fin d'année et vous retrouve avec une nouvelle carte !" },
  soiree: { surtitre: "Soirée spéciale", titre: "Soirée champagne, huîtres et DJ set jusqu'au bout de la nuit", date: "2026-12-19", heure: "21h", description: "Bulles, DJ set et ambiance feutrée. Tenue chic conseillée, places limitées.", prix: "Entrée 15 € avec une coupe", lieu: "Dans la cave voûtée", statut: "prevue", mention: MENTION_ALCOOL },
  programme: PROG,
  plat: { surtitre: "Plat du jour", titre: "Blanquette de veau à l'ancienne, riz pilaf et légumes glacés", description: "Mijotée depuis ce matin, servie avec une salade de saison et le pain de la boulangerie voisine.", prix: "14,50 € · entrée + plat 18 €", quand: "Du lundi au vendredi, le midi" },
  cocktail: { surtitre: "Cocktail du mois", titre: "Spritz rouge à l'orange sanguine et au romarin", description: "Bitter, prosecco, orange sanguine pressée, romarin frais et une pointe de poivre.", prix: "9 € · 6 € à l'happy hour", mention: MENTION_ALCOOL },
  recrutement: { surtitre: "On recrute", titre: "Serveur ou serveuse en salle", contrat: "CDI · 35 h · week-ends tournants", debut: "Dès janvier", description: "Service du soir du mercredi au samedi, deux jours de repos consécutifs. Bonne humeur exigée.", contact: "CV au comptoir ou par message" },
  ...DENSE_V529,
}
const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const PIED = new Set(["nom", "signature", "mention", "adresse", "qr_phrase"])
const FORMATS_DU_BANC: FormatId[] = ["post", "story"]

/** Ce qui s'affiche vraiment : la scène composée (corps ajustés à leur boîte), ramenée à 1080. */
function mesure(s: Scene) {
  const cote = Math.min(s.w, s.h)
  const textes = s.elements.filter(e => e.genre === "texte" && e.lignes.length)
  const titre = textes.find(e => e.id === "titre")
  const infos = textes.filter(e => e.id !== "titre" && !PIED.has(e.id)).map(e => corpsLu(e, cote))
  return { titre: titre ? corpsLu(titre, cote) : null, sous: infos.filter(px => px < PLANCHER_INFO - 0.5).length }
}

describe("H5 — le plancher de lisibilité", () => {
  it("80 styles × annonces denses (post, story) : le titre ne perd jamais plus de 5 %, et bien moins d'informations passent sous 24 px", () => {
    let sousAvant = 0, sousApres = 0, changees = 0
    for (const t of THEMES) for (const u of USAGES_STUDIO) {
      const m = modele(`${t.id}-${u}`, u)!
      const jeu = DENSE[u]
      if (!jeu) continue
      const fx = { ...jeu, nom: "Le Comptoir des Amis", adresse: "12 rue de Vesle, Reims" }
      const textes = textesDesFaits(u, fx)
      const encre = couleursDuModele(m, fx, RF), polices = jeuChoisi(m.polices ?? jeuDeLaPage(RF.police), undefined)
      const scene = (f: FormatId, sansPlancher: boolean) => composer(f, m.disposition(f, undefined, { textes, police: RF.police, sansPlancher }), textes, encre, {}, polices)
      for (const f of FORMATS_DU_BANC.filter(x => m.formats.includes(x))) {
        const avec = mesure(scene(f, false))
        const sans = mesure(scene(f, true))
        sousAvant += sans.sous; sousApres += avec.sous
        if (avec.sous !== sans.sous) changees++
        if (avec.titre !== null && sans.titre !== null) expect(avec.titre, `${m.id}/${f}`).toBeGreaterThanOrEqual(sans.titre * (1 - PERTE_DU_TITRE_MAX) - 0.01)
      }
    }
    expect(changees, "le plancher agit").toBeGreaterThan(100)
    expect(sousApres, `${sousApres} informations sous 24 px avec le plancher, ${sousAvant} sans`).toBeLessThan(sousAvant * 0.6)
  }, 600_000)

  it("listes (programme, menu) : les colonnes montent au plancher elles aussi, sans rien coûter au titre", () => {
    const compte: Record<string, { avec: number; sans: number }> = {}
    for (const t of THEMES) for (const u of ["programme", "menu"] as const) {
      const m = modele(`${t.id}-${u}`, u), jeu = DENSE[u]
      if (!m || !jeu) continue
      const fx = { ...jeu, nom: "Le Comptoir des Amis" }
      const textes = textesDesFaits(u, fx)
      const encre = couleursDuModele(m, fx, RF), polices = jeuChoisi(m.polices ?? jeuDeLaPage(RF.police), undefined)
      const scene = (f: FormatId, sansPlancher: boolean) => composer(f, m.disposition(f, undefined, { textes, police: RF.police, sansPlancher }), textes, encre, {}, polices)
      for (const f of FORMATS_DU_BANC.filter(x => m.formats.includes(x))) {
        const avec = mesure(scene(f, false)), sans = mesure(scene(f, true))
        const c = (compte[u] ??= { avec: 0, sans: 0 }); c.avec += avec.sous; c.sans += sans.sous
        if (avec.titre !== null && sans.titre !== null) expect(avec.titre, `${m.id}/${f}`).toBeGreaterThanOrEqual(sans.titre * (1 - PERTE_DU_TITRE_MAX) - 0.01)
      }
    }
    // Mesuré le 23 déc. (v654) : programme 404 → 0, menu 241 → 60 (168 avec les informations seules).
    expect(compte.programme.avec, JSON.stringify(compte)).toBe(0)
    expect(compte.menu.avec, JSON.stringify(compte)).toBeLessThan(compte.menu.sans * 0.4)
  }, 600_000)

  // M6 (v677) — LE BANC DE LISIBILITÉ DES VISUELS, en cliquet : tous les formats (pas seulement post et story),
  // 80 styles × annonces denses ; par format, le nombre d'informations utiles sous 24 px (ramenés à 1080) ne
  // peut que BAISSER. Mesuré le 23 déc. 2026. Ne jamais relever un plafond pour faire passer : s'il remonte,
  // une composition a rétréci une information, et c'est ce que ce banc existe pour dire. Le carré est le
  // gisement (le plus petit côté, le plus de texte par pixel).
  it("cliquet par format : les informations sous 24 px ne remontent jamais", () => {
    const PLAFONDS: Record<string, number> = { story: 88, rappel: 0, post: 62, a4: 82, carre: 447, paysage: 122 }
    const compte: Record<string, number> = {}
    for (const t of THEMES) for (const u of USAGES_STUDIO) {
      const m = modele(`${t.id}-${u}`, u), jeu = DENSE[u]
      if (!m || !jeu) continue
      const fx = { ...jeu, nom: "Le Comptoir des Amis", adresse: "12 rue de Vesle, Reims" }
      const textes = textesDesFaits(u, fx)
      const encre = couleursDuModele(m, fx, RF), polices = jeuChoisi(m.polices ?? jeuDeLaPage(RF.police), undefined)
      for (const f of FORMAT_IDS.filter(x => m.formats.includes(x))) {
        compte[f] = (compte[f] ?? 0) + mesure(composer(f, m.disposition(f, undefined, { textes, police: RF.police }), textes, encre, {}, polices)).sous
      }
    }
    expect(Object.keys(compte).sort(), "un format nouveau doit recevoir son plafond ici").toEqual(Object.keys(PLAFONDS).sort())
    for (const [f, n] of Object.entries(compte)) expect(n, `${f} : ${n} informations sous 24 px (plafond ${PLAFONDS[f]})`).toBeLessThanOrEqual(PLAFONDS[f])
  }, 600_000)
})
