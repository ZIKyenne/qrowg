import { describe, it, expect } from "vitest"

// La banque de styles (v457) : chaque style × chaque annonce × chaque format,
// avec des faits DENSES (nom à rallonge, titres longs, sept jours d'horaires,
// programme plein) puis CREUX (rien de facultatif). Rien ne doit sortir du
// cadre ni être coupé, rien sous l'interface d'Instagram en story, le QR de
// l'affiche ne touche aucun texte, aucune couleur n'est une adresse.

import { THEMES, themeDe } from "./index"
import { MODELES, MODELES_THEMES, COLLECTIONS, collectionDes, modele, sceneDuProjet, ecransDu } from "../modeles"
import { controlesDeScene, lisibles, seuilDeLecture, type FormatId } from "../scene"
import { identiteDeLaPage } from "../identite"
import { MENTION_ALCOOL } from "../projets"
import { USAGES_STUDIO } from "../preferences"
import { rapportContraste } from "@/lib/contrasteQr"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const NOM = "Le Comptoir des Amis de la Place du Marché"
const QR = "https://qrowg.com/q/abc123"

const PROG: Record<string, string> = { titre: "Programme des fêtes de fin d'année", nombre: "8", message: "Réservation conseillée au comptoir.", mention: MENTION_ALCOOL }
const NOMS = ["Beaujolais nouveau", "Quiz musical géant", "Karaoké des années 80", "Soirée champagne et huîtres", "Concert acoustique", "Réveillon de la Saint-Sylvestre", "Blind test", "Tournoi de fléchettes"]
NOMS.forEach((t, i) => Object.assign(PROG, { [`e${i + 1}_date`]: `2026-12-${String(i * 3 + 2).padStart(2, "0")}`, [`e${i + 1}_titre`]: t, [`e${i + 1}_heure`]: "21h", [`e${i + 1}_statut`]: i === 2 ? "annulee" : "prevue" }))

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]
const HOR: Record<string, string> = { surtitre: "Nos nouveaux horaires", nombre: "7", date_effet: "2027-01-05", note: "Cuisine ouverte jusqu'à 22h, service en terrasse dès les beaux jours.", message: "Merci de votre fidélité !" }
JOURS.forEach((j, i) => Object.assign(HOR, { [`h${i + 1}_jours`]: j, [`h${i + 1}_heures`]: i === 6 ? "Fermé" : "11h30 – 14h30, 18h30 – 23h30" }))

const DENSE: Record<string, Record<string, string>> = {
  fermeture: { surtitre: "Fermeture exceptionnelle pour travaux", debut: "2026-12-24", fin: "2027-01-02", reouverture: "2027-01-05", message: "Toute l'équipe vous souhaite de très belles fêtes de fin d'année et vous retrouve avec une nouvelle carte !" },
  soiree: { surtitre: "Soirée spéciale", titre: "Soirée champagne, huîtres et DJ set jusqu'au bout de la nuit", date: "2026-12-19", heure: "21h", description: "Bulles, DJ set et ambiance feutrée. Tenue chic conseillée, places limitées.", prix: "Entrée 15 € avec une coupe", lieu: "Dans la cave voûtée", statut: "prevue", mention: MENTION_ALCOOL },
  programme: PROG,
  horaires: HOR,
  plat: { surtitre: "Plat du jour", titre: "Blanquette de veau à l'ancienne, riz pilaf et légumes glacés", description: "Mijotée depuis ce matin, servie avec une salade de saison et le pain de la boulangerie voisine.", prix: "14,50 € · entrée + plat 18 €", quand: "Du lundi au vendredi, le midi" },
  cocktail: { surtitre: "Cocktail du mois", titre: "Spritz rouge à l'orange sanguine et au romarin", description: "Bitter, prosecco, orange sanguine pressée, romarin frais et une pointe de poivre.", prix: "9 € · 6 € à l'happy hour", mention: MENTION_ALCOOL },
  recrutement: { surtitre: "On recrute", titre: "Serveur ou serveuse en salle", contrat: "CDI · 35 h · week-ends tournants", debut: "Dès janvier", description: "Service du soir du mercredi au samedi, deux jours de repos consécutifs. Bonne humeur exigée.", contact: "CV au comptoir ou par message" },
}
const CREUX: Record<string, Record<string, string>> = {
  fermeture: { debut: "2026-12-24", fin: "2026-12-24" },
  soiree: { titre: "Quiz", date: "2026-12-19" },
  programme: { nombre: "1", e1_date: "2026-12-05", e1_titre: "Quiz" },
  horaires: { nombre: "1", h1_jours: "Tous les jours", h1_heures: "8h – 20h" },
  plat: { titre: "Croque-monsieur" },
  cocktail: { titre: "Mojito" },
  recrutement: { titre: "Plongeur" },
}

const faits = (usage: string, f: FormatId, base: Record<string, string>) => ({ ...base, nom: NOM, adresse: "12 rue de Vesle, 51100 Reims", instagram: "@lecomptoirdesamisdelaplace", qr: f === "a4" ? QR : "" })
const chevauche = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

describe("banque de styles", () => {
  it("chaque style existe pour chaque annonce, aux identifiants stables `<style>-<annonce>`", () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(14)
    expect(new Set(THEMES.map(t => t.id)).size).toBe(THEMES.length)
    for (const t of THEMES) for (const u of USAGES_STUDIO) {
      const m = modele(`${t.id}-${u}`, u)
      expect(m?.theme, `${t.id}-${u}`).toBe(t.id)
      expect(m!.formats, `${t.id}-${u}`).toEqual(expect.arrayContaining(["story", "post", "a4"]))
    }
    expect(MODELES_THEMES).toHaveLength(THEMES.length * USAGES_STUDIO.length)
    expect(new Set(MODELES.map(m => m.id)).size).toBe(MODELES.length)
    expect(themeDe("neon")?.nom).toBeTruthy()
    expect(themeDe("inconnu")).toBeNull()
  })

  it("une collection par style, retrouvée depuis ses modèles ; les deux classiques restent en tête", () => {
    expect(COLLECTIONS.slice(0, 2).map(c => c.id)).toEqual(["encadree", "directe"])
    for (const t of THEMES) {
      const c = COLLECTIONS.find(x => x.id === t.id)!
      expect(c.ambiance).toBe(t.ambiance)
      expect(collectionDes(c.modeles)?.id).toBe(t.id)
    }
  })

  // Mesuré le 11 déc. : l'accent des styles écrivait jours, dates, signature et
  // mention sanitaire entre 2,75 et 4,4 ; l'heure d'un programme « Affiche » en
  // rouge sur son soleil rouge (1,0). La scène partagée corrige ; ici, on vérifie
  // que plus rien ne reste à corriger, palette du style comme couleurs de la page.
  it("lisibilité : chaque texte tient son seuil sur ce qui est sous lui, dans tous les modèles", () => {
    const SNACK = identiteDeLaPage({ title: "Snack", theme: { bg: "#C8102E", text: "#FFFFFF", primary: "#FFD23F", accent: "#FFD23F", muted: "#FFD6D6" } }, [])
    for (const m of MODELES) for (const f of m.formats as FormatId[]) for (const id of [RF, SNACK]) for (const couleurs of [undefined, "page"]) {
      const fx = { ...faits(m.usage, f, DENSE[m.usage] ?? {}), ...(couleurs ? { couleurs } : {}) }
      for (let e = 1; e <= ecransDu(m, f, fx); e++) {
        const s = sceneDuProjet(m, f, fx, id, {}, { ecran: e } as never)
        expect(lisibles(s.elements, s.fond, s.w), `${m.id}/${f}/${couleurs ?? "style"}`).toEqual(s.elements)
      }
    }
  })

  it("lisibilité : l'heure d'un programme « Affiche » ne se perd plus dans le soleil ; la mention sanitaire se lit comme un petit texte", () => {
    const m = modele("affiche-programme", "programme")!
    // Un programme court : la première heure tombe dans le disque du décor.
    const s = sceneDuProjet(m, "post", faits("programme", "post", { nombre: "2", e1_date: "2026-12-05", e1_titre: "Quiz", e1_heure: "21h", e2_date: "2026-12-12", e2_titre: "Karaoké", e2_heure: "21h" }), RF)
    const heure = s.elements.find(x => x.id === "l1_info")!
    const soleil = s.elements.find(x => x.id === "d_soleil")!
    expect(rapportContraste(heure.couleur, soleil.fond!) ?? 0).toBeGreaterThanOrEqual(seuilDeLecture(heure, s.w))
    for (const t of THEMES) for (const f of ["story", "post", "a4"] as const) {
      const sc = sceneDuProjet(modele(`${t.id}-soiree`, "soiree")!, f, faits("soiree", f, DENSE.soiree), RF)
      const mention = sc.elements.find(x => x.id === "mention")
      if (mention?.lignes.length) expect(seuilDeLecture(mention, sc.w), `${t.id}/${f}`).toBe(4.5)
    }
  })

  for (const t of THEMES) {
    it(`${t.nom} : dense puis creux, tous formats, tous écrans — rien de coupé, rien hors cadre, rien sous Instagram`, () => {
      for (const u of USAGES_STUDIO) {
        const m = modele(`${t.id}-${u}`, u)!
        for (const f of m.formats) for (const [nomJeu, jeu] of [["dense", DENSE[u]], ["creux", CREUX[u]]] as const) {
          const fx = faits(u, f, jeu)
          for (let e = 1; e <= ecransDu(m, f, fx); e++) {
            const s = sceneDuProjet(m, f, fx, RF, {}, { ecran: e })
            const ctx = `${m.id}/${f}/${nomJeu}/écran ${e}`
            const alertes = controlesDeScene(s).filter(a => a.niveau === "bloquant" || f === "story" || f === "rappel")
            expect(alertes, ctx).toEqual([])
            // Identifiants uniques : une retouche vise un seul élément.
            const ids = s.elements.map(x => x.id)
            expect(new Set(ids).size, ctx).toBe(ids.length)
            // Aucune couleur n'est une adresse (satori téléchargerait `url(…)`).
            expect(JSON.stringify(s), ctx).not.toMatch(/url\(/i)
            // Le QR de l'affiche ne touche aucun texte.
            const qr = s.elements.find(x => x.genre === "qr")
            if (qr) for (const x of s.elements) if (x.genre === "texte" && x.lignes.length) expect(chevauche(qr, x), `${ctx} : QR × ${x.id}`).toBe(false)
            // Aucune ligne vide affichée, aucun « undefined ».
            expect(s.elements.flatMap(x => x.lignes).join(" "), ctx).not.toMatch(/undefined|null|NaN/)
          }
        }
      }
    })

    it(`${t.nom} : le texte principal se lit sur le fond du style`, () => {
      const m = modele(`${t.id}-soiree`, "soiree")!
      for (const f of ["story", "post", "a4"] as const) {
        const s = sceneDuProjet(m, f, faits("soiree", f, DENSE.soiree), RF)
        const i = s.elements.findIndex(x => x.id === "titre")
        const titre = s.elements[i]
        // Ce qui est VRAIMENT sous le titre : la dernière forme pleine posée avant lui qui le recouvre (le ticket de « Billet »), sinon le fond.
        const cx = titre.x + titre.w / 2, cy = titre.y + titre.h / 2
        const dessous = s.elements.slice(0, i).filter(x => x.genre !== "texte" && x.fond && !x.degrade && (x.opacite ?? 1) === 1 && x.x <= cx && cx <= x.x + x.w && x.y <= cy && cy <= x.y + x.h).pop()
        expect(rapportContraste(titre.couleur, titre.fond ?? dessous?.fond ?? s.fond) ?? 0, `${m.id}/${f}`).toBeGreaterThanOrEqual(3)
      }
    })

    it(`${t.nom} : « couleurs de ma page » remplace la palette du style par celle de la page`, () => {
      const m = modele(`${t.id}-plat`, "plat")!
      const page = sceneDuProjet(m, "post", { ...faits("plat", "post", DENSE.plat), couleurs: "page" }, RF)
      expect(page.fond.toUpperCase()).toBe(RF.couleurs.fond.toUpperCase())
      const style = sceneDuProjet(m, "post", faits("plat", "post", DENSE.plat), RF)
      expect(style.fond.toUpperCase()).toBe(t.palette.fond.toUpperCase())
    })
  }
})

// ── Le logo du commerce (v514) ───────────────────────────────────────────────
describe("le logo du commerce", () => {
  const LOGO = "https://exemple.supabase.co/storage/v1/object/public/page-assets/u/logo.png"

  it("tous les modèles, tous les formats : le logo est posé une fois, dans le cadre, hors d'Instagram, sans toucher un texte ni le QR", () => {
    for (const m of MODELES) for (const f of m.formats as FormatId[]) for (const [nomJeu, jeu] of [["dense", DENSE[m.usage]], ["creux", CREUX[m.usage]]] as const) {
      const fx = { ...faits(m.usage, f, jeu ?? {}), logo: LOGO }
      for (let e = 1; e <= ecransDu(m, f, fx); e++) {
        const s = sceneDuProjet(m, f, fx, RF, {}, { ecran: e })
        const ctx = `${m.id}/${f}/${nomJeu}/écran ${e}`
        const logos = s.elements.filter(x => x.id === "logo")
        expect(logos.length, ctx).toBe(1)
        const l = logos[0]
        expect(l.photo?.src, ctx).toBe(LOGO)
        expect(Math.abs(l.w - l.h), ctx).toBeLessThan(1.5)
        expect(l.x >= 0 && l.y >= 0 && l.x + l.w <= s.w && l.y + l.h <= s.h, ctx).toBe(true)
        if (f === "story" || f === "rappel") expect(l.y >= 0.13 * s.h && l.y + l.h <= 0.82 * s.h, `${ctx} : logo sous Instagram`).toBe(true)
        for (const x of s.elements) if ((x.genre === "texte" && x.lignes.length) || x.genre === "qr") {
          const hT = x.genre === "texte" ? x.lignes.length * x.taille * x.interligne : x.h
          const boite = { x: x.x, y: x.y + Math.max(0, (x.h - hT) / 2), w: x.w, h: hT }
          expect(chevauche(l, boite), `${ctx} : logo × ${x.id}`).toBe(false)
        }
        expect(controlesDeScene(s).filter(a => a.niveau === "bloquant"), ctx).toEqual([])
      }
    }
  })

  it("sans logo, rien n'est posé à sa place ; la photo choisie n'est pas montrée deux fois", () => {
    const m = modele("palace-soiree", "soiree")!
    const sans = sceneDuProjet(m, "post", faits("soiree", "post", DENSE.soiree), RF)
    expect(sans.elements.some(x => x.id === "logo")).toBe(false)
    const double = sceneDuProjet(m, "post", { ...faits("soiree", "post", DENSE.soiree), logo: LOGO, photo: LOGO }, RF)
    expect(double.elements.some(x => x.id === "logo")).toBe(false)
  })
})
