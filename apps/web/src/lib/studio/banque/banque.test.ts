import { describe, it, expect } from "vitest"

// La banque de styles (v457) : chaque style × chaque annonce × chaque format,
// avec des faits DENSES (nom à rallonge, titres longs, sept jours d'horaires,
// programme plein) puis CREUX (rien de facultatif). Rien ne doit sortir du
// cadre ni être coupé, rien sous l'interface d'Instagram en story, le QR de
// l'affiche ne touche aucun texte, aucune couleur n'est une adresse.

import { THEMES, themeDe } from "./index"
import { MODELES, COLLECTIONS, collectionDes, modele, sceneDuProjet, ecransDu } from "../modeles"
import { controlesDeScene, lisibles, seuilDeLecture, type FormatId } from "../scene"
import { identiteDeLaPage } from "../identite"
import { MENTION_ALCOOL } from "../projets"
import { USAGES_STUDIO } from "../preferences"
import { DENSE_V529, CREUX_V529 } from "../annoncesDEssai.test-aide"
import { rapportContraste } from "@/lib/contrasteQr"
import { stylesConseilles } from "./conseil"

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
  ...DENSE_V529,
}
const CREUX: Record<string, Record<string, string>> = {
  fermeture: { debut: "2026-12-24", fin: "2026-12-24" },
  soiree: { titre: "Quiz", date: "2026-12-19" },
  programme: { nombre: "1", e1_date: "2026-12-05", e1_titre: "Quiz" },
  horaires: { nombre: "1", h1_jours: "Tous les jours", h1_heures: "8h – 20h" },
  plat: { titre: "Croque-monsieur" },
  cocktail: { titre: "Mojito" },
  recrutement: { titre: "Plongeur" },
  ...CREUX_V529,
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
    // Depuis v520 la banque est TOUTE la galerie : il n'y a plus de modèle hors d'un style.
    expect(MODELES).toHaveLength(THEMES.length * USAGES_STUDIO.length)
    for (const m of MODELES) expect(themeDe(m.theme)?.id, m.id).toBe(m.theme)
    expect(new Set(MODELES.map(m => m.id)).size).toBe(MODELES.length)
    expect(themeDe("neon")?.nom).toBeTruthy()
    expect(themeDe("inconnu")).toBeNull()
  })

  it("une collection par style, retrouvée depuis ses modèles ; les deux styles aux couleurs de la page restent en tête", () => {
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
  // Découpé par identité et par couleurs (21 déc.) : un seul test dépassait son délai sous la charge
  // de la suite complète. Même couverture, un délai par quart.
  const SNACK = identiteDeLaPage({ title: "Snack", theme: { bg: "#C8102E", text: "#FFFFFF", primary: "#FFD23F", accent: "#FFD23F", muted: "#FFD6D6" } }, [])
  for (const [nomId, id] of [["The Red Fish", RF], ["Snack", SNACK]] as const) for (const couleurs of [undefined, "page"]) {
    it(`lisibilité : chaque texte tient son seuil sur ce qui est sous lui, dans tous les modèles — ${nomId}, couleurs ${couleurs ?? "du style"}`, () => {
      for (const m of MODELES) for (const f of m.formats as FormatId[]) {
        const fx = { ...faits(m.usage, f, DENSE[m.usage] ?? {}), ...(couleurs ? { couleurs } : {}) }
        for (let e = 1; e <= ecransDu(m, f, fx); e++) {
          const s = sceneDuProjet(m, f, fx, id, {}, { ecran: e } as never)
          expect(lisibles(s.elements, s.fond, s.w), `${m.id}/${f}/${couleurs ?? "style"}`).toEqual(s.elements)
        }
      }
    }, 600_000)
  }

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
      // Un style sans palette (« Encadrée », « Directe ») est TOUJOURS aux couleurs de la page.
      expect(style.fond.toUpperCase()).toBe((t.palette ?? RF.couleurs).fond.toUpperCase())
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
  }, 600_000)

  it("sans logo, rien n'est posé à sa place ; la photo choisie n'est pas montrée deux fois", () => {
    const m = modele("palace-soiree", "soiree")!
    const sans = sceneDuProjet(m, "post", faits("soiree", "post", DENSE.soiree), RF)
    expect(sans.elements.some(x => x.id === "logo")).toBe(false)
    const double = sceneDuProjet(m, "post", { ...faits("soiree", "post", DENSE.soiree), logo: LOGO, photo: LOGO }, RF)
    expect(double.elements.some(x => x.id === "logo")).toBe(false)
  })
})

// ── Les mises en page (v515) ─────────────────────────────────────────────────
// Avant : une seule structure pour dix-huit styles (tout empilé, le plus souvent
// centré). Chaque structure est vérifiée ici sur ce qu'elle POSE, pas sur son nom.
describe("les mises en page", () => {
  const scene = (id: string, usage: string, f: FormatId, jeu = DENSE) => sceneDuProjet(modele(`${id}-${usage}`, usage as never)!, f, faits(usage, f, jeu[usage]), RF)
  const el = (s: ReturnType<typeof scene>, id: string) => s.elements.find(x => x.id === id)!
  const basDuTexte = (x: { y: number; h: number; lignes: string[]; taille: number; interligne: number }) => x.y + (x.h + x.lignes.length * x.taille * x.interligne) / 2

  it("écartée : la tête en haut, le reste calé en bas, du vide entre les deux", () => {
    for (const f of ["story", "post", "a4"] as const) {
      const s = scene("affiche", "soiree", f, CREUX)
      // La date d'« Affiche » est une tuile (v517) : c'est elle qui est calée en bas.
      const titre = el(s, "titre"), date = el(s, "cal_fond")
      expect(date.y - basDuTexte(titre), `affiche/${f}`).toBeGreaterThan(0.06 * s.h)
      // Coupée AVANT le titre : l'étiquette reste seule en haut, le titre descend avec la suite.
      const g = scene("galerie", "soiree", f, DENSE)
      expect(el(g, "titre").y - basDuTexte(el(g, "etiquette")), `galerie/${f}`).toBeGreaterThan(0.03 * g.h)
    }
  })

  it("v545 : Néon, Palace et Plein cadre ne sont plus empilés ; Coucher de soleil met sa date en bloc ; Salon reste empilé", () => {
    for (const f of ["story", "post", "a4"] as const) {
      // Écartés sous le titre : le bloc de la date est calé en bas, loin du titre.
      for (const id of ["neon", "palace"]) {
        const s = scene(id, "soiree", f, CREUX)
        expect(el(s, "cle_fond").y - basDuTexte(el(s, "titre")), `${id}/${f}`).toBeGreaterThan(0.05 * s.h)
      }
      // Plein cadre : l'étiquette seule en haut, le titre descend avec la suite.
      const p = scene("plein-cadre", "soiree", f, DENSE)
      expect(el(p, "titre").y - basDuTexte(el(p, "etiquette")), `plein-cadre/${f}`).toBeGreaterThan(0.03 * p.h)
      // Salon reste empilé, à la demande du propriétaire (18 déc.) : pas de colonnes.
      expect(scene("salon", "soiree", f).elements.some(x => x.id === "col_filet"), `salon/${f}`).toBe(false)
      expect(el(scene("soleil", "soiree", f), "cle_fond"), `soleil/${f}`).toBeDefined()
    }
  })

  it("v545 : écartée en story, un style peut remplir davantage — le titre n'y rapetisse pas pour faire du vide", () => {
    // Néon demande 0,94 en story ; sans cela (0,84 pour toute composition écartée), le titre est plus petit.
    const avec = el(scene("neon", "soiree", "story", CREUX), "titre").taille
    const t = THEMES.find(x => x.id === "neon")!
    const garde = t.remplissageStory
    try {
      ;(t as { remplissageStory?: number }).remplissageStory = undefined
      expect(avec).toBeGreaterThan(el(scene("neon", "soiree", "story", CREUX), "titre").taille)
    } finally { (t as { remplissageStory?: number }).remplissageStory = garde }
    // Les styles écartés d'avant ne demandent rien : ils ne changent pas.
    for (const id of ["affiche", "suisse", "galerie", "riviera"]) expect(THEMES.find(x => x.id === id)!.remplissageStory, id).toBeUndefined()
  })

  it("deux colonnes : la date à gauche, le texte à droite, un filet entre les deux ; une liste reste empilée", () => {
    for (const f of ["story", "post", "a4"] as const) {
      // v548 : la soirée à date ferme pose sa tuile dans la colonne ; le plat y garde son prix en texte.
      const s = scene("editorial", "plat", f)
      const date = el(s, "prix"), texte = el(s, "description"), filet = el(s, "col_filet")
      expect(date.x + date.w, f).toBeLessThanOrEqual(filet.x)
      expect(filet.x + filet.w, f).toBeLessThanOrEqual(texte.x)
      expect(Math.abs(date.y - texte.y), f).toBeLessThan(2)
      expect(filet.w, f).toBeLessThan(0.01 * s.w)
      // Le titre garde toute la largeur.
      expect(el(s, "titre").w, f).toBeGreaterThan(date.w * 2)
    }
    expect(scene("editorial", "programme", "post").elements.some(x => x.id === "col_filet")).toBe(false)
    // Ailleurs que sur le post et l'affiche, Éditorial garde la date en phrase (choix du propriétaire, 18 déc.).
    for (const f of ["story", "carre", "paysage"] as const) {
      const s = scene("editorial", "soiree", f)
      expect(s.elements.some(x => x.id === "cal_fond"), f).toBe(false)
      expect(el(s, "date_phrase").x + el(s, "date_phrase").w, f).toBeLessThanOrEqual(el(s, "col_filet").x)
    }
    for (const f of ["post", "a4"] as const) {
      // LA TUILE DANS LA COLONNE (v548) : à gauche du filet, pas plus large que la colonne, l'heure dessous, la date dite une seule fois.
      const s = scene("editorial", "soiree", f)
      const tuile = el(s, "cal_fond"), filet = el(s, "col_filet"), heure = el(s, "cal_heure"), texte = el(s, "description")
      expect(tuile.x + tuile.w, f).toBeLessThanOrEqual(filet.x)
      expect(heure.x + heure.w, f).toBeLessThanOrEqual(filet.x)
      expect(heure.y, f).toBeGreaterThanOrEqual(tuile.y + tuile.h)
      expect(filet.x + filet.w, f).toBeLessThanOrEqual(texte.x)
      expect(filet.y + filet.h, f).toBeGreaterThanOrEqual(heure.y + heure.h - 1)
      expect(s.elements.some(x => x.id === "date_phrase"), f).toBe(false)
    }
    // Une soirée dont la date n'est pas ferme garde sa phrase, en texte, dans la colonne.
    expect(scene("editorial", "soiree", "post", { ...DENSE, soiree: { ...DENSE.soiree, date: "" , date_phrase: "Tous les jeudis" } }).elements.some(x => x.id === "cal_fond")).toBe(false)
    // Sans texte à mettre en face de la date, pas de colonne vide.
    expect(scene("editorial", "soiree", "post", CREUX).elements.some(x => x.id === "col_filet")).toBe(false)
  })

  it("la date ou le prix en bloc : le texte est dans sa boîte et s'y lit à 4,5:1", () => {
    for (const [id, usage, champ] of [["encadree", "plat", "prix"], ["suisse", "plat", "prix"], ["salon", "soiree", "date_phrase"], ["fournil", "plat", "prix"], ["retro", "soiree", "date_phrase"], ["snack", "cocktail", "prix"], ["ardoise", "plat", "prix"], ["terroir", "fermeture", "reouverture"], ["billet", "fermeture", "reouverture"]] as const) {
      for (const f of ["story", "post", "a4"] as const) {
        const s = scene(id, usage, f)
        const boite = el(s, "cle_fond"), t = el(s, champ)
        const ctx = `${id}/${usage}/${f}`
        expect(t.x >= boite.x - 1 && t.x + t.w <= boite.x + boite.w + 1 && t.y >= boite.y - 1 && t.y + t.h <= boite.y + boite.h + 1, ctx).toBe(true)
        expect(boite.x >= 0 && boite.x + boite.w <= s.w, ctx).toBe(true)
        // Encadré, le bloc n'a pas de fond : ce qui est dessous est déjà jugé par le test de lisibilité.
        if (boite.fond) expect(rapportContraste(t.couleur, boite.fond) ?? 0, ctx).toBeGreaterThanOrEqual(4.5)
      }
    }
    // Un style sans bloc n'en pose pas.
    expect(scene("editorial", "programme", "post").elements.some(x => x.id === "cle_fond")).toBe(false)
    // v546 : restent sans bloc, par choix du propriétaire (18 déc.) ou parce que la date vit dans une colonne.
    expect(THEMES.filter(t => !t.cle).map(t => t.id).sort()).toEqual(["directe", "editorial", "galerie", "gazette", "grand-cru"])
  })

  it("le titre sur sa bande : de bord à bord, le titre dedans et lisible", () => {
    for (const f of ["story", "post", "a4"] as const) {
      const s = scene("pop", "soiree", f)
      const bande = el(s, "bandeau"), titre = el(s, "titre")
      expect(bande.x, f).toBe(0)
      expect(bande.w, f).toBe(s.w)
      expect(titre.y >= bande.y && basDuTexte(titre) <= bande.y + bande.h, f).toBe(true)
      expect(rapportContraste(titre.couleur, bande.fond!) ?? 0, f).toBeGreaterThanOrEqual(3)
    }
  })

  it("la date en tête : au-dessus du titre pour une soirée, jamais pour une fermeture", () => {
    for (const id of ["billet", "grand-cru"]) {
      const s = scene(id, "soiree", "post")
      expect((s.elements.find(x => x.id === "cal_fond") ?? el(s, "date_phrase")).y, id).toBeLessThan(el(s, "titre").y)
      const fe = scene(id, "fermeture", "post")
      expect(el(fe, "reouverture").y, id).toBeGreaterThan(el(fe, "periode").y)
    }
  })

  it("les styles ne partagent plus une seule structure", () => {
    const signature = (t: (typeof THEMES)[number]) => [t.miseEnPage ?? "pile", t.coupure ?? "", t.cle?.forme ?? "", t.bandeau ? "bande" : "", t.dateEnTete ? "date" : "", t.align, t.vertical, t.photo].join("|")
    expect(new Set(THEMES.map(signature)).size).toBeGreaterThanOrEqual(14)
  })
})

// ── Les éléments graphiques (v516) ───────────────────────────────────────────
describe("les éléments graphiques", () => {
  it("un style à pictogramme en pose un seul, dans le cadre, hors d'Instagram, sans toucher un texte ; aucun quand une photo est posée", () => {
    const avec = THEMES.filter(t => t.picto)
    expect(avec.length).toBeGreaterThanOrEqual(6)
    expect(THEMES.length - avec.length).toBeGreaterThanOrEqual(6)
    for (const t of avec) for (const u of USAGES_STUDIO) {
      const m = modele(`${t.id}-${u}`, u)!
      for (const f of m.formats as FormatId[]) for (const [nomJeu, jeu] of [["dense", DENSE[u]], ["creux", CREUX[u]]] as const) {
        const s = sceneDuProjet(m, f, faits(u, f, jeu), RF)
        const ctx = `${m.id}/${f}/${nomJeu}`
        const p = s.elements.filter(x => x.id === "picto")
        expect(p.length, ctx).toBe(1)
        const d = p[0]
        expect(d.dessin?.chemin.length, ctx).toBeGreaterThan(10)
        expect(Math.abs(d.w - d.h), ctx).toBeLessThan(1.5)
        expect(d.x >= 0 && d.y >= 0 && d.x + d.w <= s.w && d.y + d.h <= s.h, ctx).toBe(true)
        if (f === "story" || f === "rappel") expect(d.y >= 0.13 * s.h && d.y + d.h <= 0.82 * s.h, `${ctx} : sous Instagram`).toBe(true)
        for (const x of s.elements) if (x.genre === "texte" && x.lignes.length) {
          const hT = x.lignes.length * x.taille * x.interligne
          expect(chevauche(d, { x: x.x, y: x.y + Math.max(0, (x.h - hT) / 2), w: x.w, h: hT }), `${ctx} : picto × ${x.id}`).toBe(false)
        }
        // Il se voit : 3:1 au moins sur ce qui est VRAIMENT sous lui (le ticket de « Billet »), sinon le fond.
        const cx = d.x + d.w / 2, cy = d.y + d.h / 2
        const dessous = s.elements.slice(0, s.elements.indexOf(d)).filter(x => x.genre !== "texte" && x.fond && !x.degrade && (x.opacite ?? 1) === 1 && x.x <= cx && cx <= x.x + x.w && x.y <= cy && cy <= x.y + x.h).pop()
        expect(rapportContraste(d.couleur, dessous?.fond ?? s.fond) ?? 0, ctx).toBeGreaterThanOrEqual(3)
      }
    }
    const photo = "https://exemple.supabase.co/storage/v1/object/public/page-assets/u/photo.jpg"
    const s = sceneDuProjet(modele("ardoise-plat", "plat")!, "post", { ...faits("plat", "post", DENSE.plat), photo }, RF)
    expect(s.elements.some(x => x.id === "picto")).toBe(false)
  }, 180_000)

  it("le pictogramme suit les mots de l'annonce", () => {
    const de = (jeu: Record<string, string>, u: "plat" | "cocktail") => sceneDuProjet(modele(`ardoise-${u}`, u)!, "post", faits(u, "post", jeu), RF).elements.find(x => x.id === "picto")!.dessin!.chemin
    expect(de({ titre: "Burger maison" }, "plat")).not.toBe(de({ titre: "Blanquette" }, "plat"))
    expect(de({ titre: "Mojito" }, "cocktail")).not.toBe(de({ titre: "Tarte aux pralines" }, "cocktail"))
  })
})

// ── Le prix et la date en vedette (v517) ─────────────────────────────────────
describe("le prix et la date en vedette", () => {
  const scene = (id: string, usage: string, f: FormatId, jeu: Record<string, string>) => sceneDuProjet(modele(`${id}-${usage}`, usage as never)!, f, faits(usage, f, jeu), RF)
  const el = (s: ReturnType<typeof scene>, id: string) => s.elements.find(x => x.id === id)

  it("macaron : un prix court tient dans un disque, son texte dedans et lisible ; un prix long retombe sur un bloc", () => {
    for (const id of ["snack", "retro", "fournil", "affiche", "pop"]) for (const f of ["story", "post", "a4"] as const) {
      const ctx = `${id}/${f}`
      const s = scene(id, "plat", f, { titre: "Croque-monsieur", prix: "9,50 €" })
      const disque = el(s, "cle_fond")!, prix = el(s, "prix")!
      // Un vrai disque : aussi haut que large, rayon de moitié.
      expect(Math.abs(disque.w - disque.h), ctx).toBeLessThan(1.5)
      expect(Math.abs(disque.rayon - disque.w / 2), ctx).toBeLessThan(1)
      // Les quatre coins du texte sont dans le disque.
      const hT = prix.lignes.length * prix.taille * prix.interligne
      const cx = disque.x + disque.w / 2, cy = disque.y + disque.h / 2
      for (const [px, py] of [[prix.x, prix.y + (prix.h - hT) / 2], [prix.x + prix.w, prix.y + (prix.h + hT) / 2]]) expect(Math.hypot(px - cx, py - cy), ctx).toBeLessThanOrEqual(disque.w / 2)
      expect(prix.deborde, ctx).toBe(false)
      expect(prix.lignes.join(" "), ctx).toContain("9,50")
      expect(rapportContraste(prix.couleur, disque.fond!) ?? 0, ctx).toBeGreaterThanOrEqual(4.5)
      // Les dents, quand le style en a, entourent le disque dans sa couleur.
      const dents = el(s, "cle_dents")
      if (dents) { expect(dents.couleur, ctx).toBe(disque.fond); expect(dents.w, ctx).toBeGreaterThan(disque.w) }
      // Un prix long : plus de disque, un bloc où tout le texte tient.
      const long = scene(id, "plat", f, DENSE.plat)
      const bloc = el(long, "cle_fond")!, p2 = el(long, "prix")!
      expect(bloc.w, ctx).toBeGreaterThan(bloc.h * 1.5)
      expect(p2.deborde, ctx).toBe(false)
      expect(el(long, "cle_dents"), ctx).toBeUndefined()
    }
    expect(THEMES.some(t => t.cle?.forme === "macaron" && t.cle.dents) && THEMES.some(t => t.cle?.forme === "macaron" && !t.cle.dents)).toBe(true)
  })

  it("bande : de bord à bord, le texte dedans", () => {
    for (const id of ["riviera", "plein-cadre"]) for (const f of ["story", "post", "a4"] as const) {
      const s = scene(id, "soiree", f, DENSE.soiree)
      const bande = el(s, "cle_fond")!, date = el(s, "date_phrase")!
      expect([bande.x, bande.w], `${id}/${f}`).toEqual([0, s.w])
      expect(date.y >= bande.y && date.y + date.h <= bande.y + bande.h + 1, `${id}/${f}`).toBe(true)
    }
  })

  it("tuile calendrier : mois, jour et jour de la semaine dans la tuile, l'heure dessous — à la place de la phrase", () => {
    for (const th of THEMES.filter(t => t.calendrier)) for (const f of ["story", "post", "a4"] as const) {
      // Un style peut réserver la tuile à certains formats (v548 : Éditorial, post et affiche).
      if (th.calendrier!.formats && !th.calendrier!.formats.includes(f)) continue
      const id = th.id, ctx = `${id}/${f}`
      const s = scene(id, "soiree", f, DENSE.soiree)
      const tuile = el(s, "cal_fond")!
      expect(Math.abs(tuile.w - tuile.h), ctx).toBeLessThan(1.5)
      expect(el(s, "cal_num")!.lignes, ctx).toEqual(["19"])
      expect(el(s, "cal_mois")!.lignes.join("").toLowerCase(), ctx).toBe("décembre")
      expect(el(s, "cal_jour")!.lignes.join("").toLowerCase(), ctx).toBe("samedi")
      for (const k of ["cal_num", "cal_mois", "cal_jour"]) {
        const x = el(s, k)!
        expect(x.deborde, `${ctx}/${k}`).toBe(false)
        expect(x.x >= tuile.x && x.x + x.w <= tuile.x + tuile.w + 1 && x.y >= tuile.y - 1 && x.y + x.h <= tuile.y + tuile.h + 1, `${ctx}/${k}`).toBe(true)
      }
      const heure = el(s, "cal_heure")!
      expect(heure.lignes.join("").toLowerCase(), ctx).toBe("21h")
      expect(heure.y, ctx).toBeGreaterThanOrEqual(tuile.y + tuile.h)
      // La date n'est pas dite deux fois.
      expect(el(s, "date_phrase"), ctx).toBeUndefined()
    }
    expect(THEMES.filter(t => t.calendrier).length).toBeGreaterThanOrEqual(3)
  })

  it("tuile calendrier : jamais pour une date qui n'est pas ferme, ni sur la story de rappel", () => {
    const m = modele("billet-soiree", "soiree")!
    const base = { titre: "Quiz", date: "2026-12-19", heure: "21h" }
    const de = (fx: Record<string, string>, ctx = {}) => sceneDuProjet(m, "post", faits("soiree", "post", fx), RF, {}, ctx as never)
    const annulee = de({ ...base, statut: "annulee" })
    expect(annulee.elements.some(x => x.id.startsWith("cal_"))).toBe(false)
    expect(annulee.elements.find(x => x.id === "date_phrase")!.lignes.join(" ")).toMatch(/Prévue le/i)
    const reportee = de({ ...base, statut: "reportee", date_initiale: "2026-12-12" })
    expect(reportee.elements.some(x => x.id.startsWith("cal_"))).toBe(false)
    expect(reportee.elements.find(x => x.id === "date_phrase")!.lignes.join(" ")).toMatch(/Nouvelle date/i)
    const aConfirmer = de(base, { aConfirmer: ["date"] })
    expect(aConfirmer.elements.some(x => x.id === "cal_num")).toBe(false)
    // Sans heure : la tuile seule, rien de vide dessous.
    const sansHeure = de({ titre: "Quiz", date: "2026-12-19" })
    expect(sansHeure.elements.some(x => x.id === "cal_num")).toBe(true)
    expect(sansHeure.elements.some(x => x.id === "cal_heure")).toBe(false)
    // Le rappel du soir dit « Ce soir » : pas de calendrier.
    const rappel = sceneDuProjet(m, "rappel", faits("soiree", "rappel", base), RF)
    expect(rappel.elements.some(x => x.id.startsWith("cal_"))).toBe(false)
  })
})

// ── La photo mise en valeur (v518) ───────────────────────────────────────────
describe("la photo mise en valeur", () => {
  const PHOTO = "https://exemple.supabase.co/storage/v1/object/public/page-assets/u/salle.jpg"
  const scene = (id: string, f: FormatId, plus: Record<string, string> = {}, jeu = DENSE) => sceneDuProjet(modele(`${id}-soiree`, "soiree")!, f, { ...faits("soiree", f, jeu.soiree), photo: PHOTO, ...plus }, RF)
  /** Une couche pleine et opaque : aplat sans dégradé, ou dégradé dont toutes les couleurs sont opaques. */
  const opaque = (x: { fond: string | null; degrade?: string; opacite?: number; genre: string }) =>
    x.genre !== "texte" && x.genre !== "dessin" && (x.opacite ?? 1) === 1 && (x.degrade ? [...x.degrade.matchAll(/rgba\([^)]*,\s*([\d.]+)\)/g)].every(m => +m[1] === 1) : !!x.fond)

  it("chaque style, chacune de ses places, tous formats : une photo, rien de coupé ni sous Instagram, et JAMAIS recouverte par un aplat du décor", async () => {
    const { placesDePhoto } = await import("./composition")
    for (const t of THEMES) for (const place of placesDePhoto(t)) for (const f of ["story", "post", "a4"] as const) for (const [nomJeu, jeu] of [["dense", DENSE], ["creux", CREUX]] as const) {
      const s = scene(t.id, f, { photo_place: place }, jeu)
      const ctx = `${t.id}/${place}/${f}/${nomJeu}`
      const photos = s.elements.filter(x => x.genre === "photo" && x.id === "photo")
      expect(photos.length, ctx).toBe(1)
      const p = photos[0], i = s.elements.indexOf(p)
      expect(controlesDeScene(s).filter(a => a.niveau === "bloquant" || f === "story"), ctx).toEqual([])
      // Ce qui est peint APRÈS la photo ne la cache pas : mesuré sur une grille de points.
      let caches = 0, total = 0
      for (let a = 0.1; a < 1; a += 0.2) for (let b = 0.1; b < 1; b += 0.2) {
        const px = p.x + p.w * a, py = p.y + p.h * b
        total++
        if (s.elements.slice(i + 1).some(x => opaque(x) && px >= x.x && px <= x.x + x.w && py >= x.y && py <= x.y + x.h)) caches++
      }
      expect(caches / total, `${ctx} : photo recouverte`).toBeLessThan(0.5)
      if (place === "bord") expect([p.x, p.y, p.w], ctx).toEqual([0, 0, s.w])
      if (place === "plein") expect([p.x, p.y, p.w, p.h], ctx).toEqual([0, 0, s.w, s.h])
      if (place === "medaillon") {
        expect(Math.abs(p.w - p.h), ctx).toBeLessThan(1.5)
        expect(Math.abs(p.rayon - p.w / 2), ctx).toBeLessThan(1)
        for (const x of s.elements) if (x.genre === "texte" && x.lignes.length) {
          const hT = x.lignes.length * x.taille * x.interligne
          expect(chevauche(p, { x: x.x, y: x.y + Math.max(0, (x.h - hT) / 2), w: x.w, h: hT }), `${ctx} : photo × ${x.id}`).toBe(false)
        }
      }
    }
  })

  it("une place que le style n'ouvre pas est ignorée : il garde la sienne", async () => {
    const { placesDePhoto } = await import("./composition")
    const billet = themeDe("billet")!
    expect(placesDePhoto(billet)).not.toContain("plein")
    const de = (plus: Record<string, string>) => { const p = scene("billet", "post", plus).elements.find(x => x.id === "photo")!; return [p.x, p.y, p.w, p.h] }
    expect(de({ photo_place: "plein" })).toEqual(de({}))
    expect(de({ photo_place: "n'importe quoi" })).toEqual(de({}))
    // Le bandeau et le médaillon restent dans les marges : permis partout.
    for (const t of THEMES) expect(placesDePhoto(t), t.id).toEqual(expect.arrayContaining(["haut", "medaillon", t.photo]))
  })

  it("le rendu : celui du style par défaut, celui du gérant s'il en choisit un", () => {
    const photo = (id: string, plus: Record<string, string> = {}) => scene(id, "post", plus).elements.find(x => x.id === "photo")!.photo!
    expect(photo("palace").nb).toBeUndefined()
    expect(photo("palace").voile).toBeUndefined()
    expect(photo("palace", { photo_effet: "nb" }).nb).toBe(true)
    expect(photo("palace", { photo_effet: "nb" }).voile).toBeUndefined()
    const teinte = photo("palace", { photo_effet: "teinte" })
    expect(teinte.nb).toBe(true)
    expect(teinte.voile).toMatch(/^rgba\(\d+, ?\d+, ?\d+, ?0\.4\)$/)
    // Suisse est en noir et blanc de lui-même ; « en couleurs » le lui retire.
    expect(photo("suisse").nb).toBe(true)
    expect(photo("suisse", { photo_effet: "couleur" }).nb).toBeUndefined()
    expect(photo("suisse", { photo_effet: "<script>" }).nb).toBe(true)
    // Un style aux couleurs de la page reçoit l'effet lui aussi.
    expect(photo("encadree", { photo_effet: "nb" }).nb).toBe(true)
  })

  it("le zoom : retenu entre 1 et 3, absent quand il vaut 1", () => {
    const m = modele("palace-soiree", "soiree")!
    const fx = { ...faits("soiree", "post", DENSE.soiree), photo: PHOTO }
    const zoom = (z: number | undefined) => sceneDuProjet(m, "post", fx, RF, { post: { photo: { cadrage: { x: 0.2, y: 0.8, ...(z === undefined ? {} : { zoom: z }) } } } }).elements.find(x => x.id === "photo")!.photo!
    expect(zoom(undefined).zoom).toBeUndefined()
    expect(zoom(1).zoom).toBeUndefined()
    expect(zoom(2).zoom).toBe(2)
    expect(zoom(99).zoom).toBe(3)
    expect([zoom(2).x, zoom(2).y]).toEqual([0.2, 0.8])
  })

  it("« Coucher de soleil » : son ciel ne cache plus la photo", () => {
    const s = scene("soleil", "post")
    const ciel = s.elements.find(x => x.id === "d_ciel")!
    expect(opaque(ciel)).toBe(false)
    // Sans photo, le ciel reste plein.
    const sans = sceneDuProjet(modele("soleil-soiree", "soiree")!, "post", faits("soiree", "post", DENSE.soiree), RF)
    expect(opaque(sans.elements.find(x => x.id === "d_ciel")!)).toBe(true)
  })
})

// ── v519 : la typographie — graisses neuves, titre en bloc, ligne accentuée ──
describe("le caractère typographique", () => {
  it("un titre mêlé tient dans sa boîte, ligne par ligne, mesuré dans la police de chaque ligne — tous styles, annonces, formats", async () => {
    const { largeurDe } = await import("../chasse")
    const { hauteurDuTexte } = await import("../scene")
    let meles = 0
    for (const t of THEMES) for (const u of USAGES_STUDIO) for (const f of ["story", "post", "a4"] as const) for (const [nomJeu, jeu] of [["dense", DENSE], ["creux", CREUX]] as const) {
      const s = sceneDuProjet(modele(`${t.id}-${u}`, u)!, f, faits(u, f, jeu[u]), RF)
      for (const e of s.elements) {
        if (e.genre !== "texte" || (!e.tailles && !e.accent)) continue
        meles++
        const ctx = `${t.id}/${u}/${f}/${nomJeu}/${e.id}`
        expect(e.lignes.length, ctx).toBeGreaterThan(1)
        if (e.tailles) expect(e.tailles.length, ctx).toBe(e.lignes.length)
        e.lignes.forEach((l, i) => {
          const corps = e.tailles?.[i] ?? e.taille
          const large = largeurDe(l, e.accent?.ligne === i ? e.accent.policeId : e.policeId, e.poids, corps, e.espacement * (corps / e.taille))
          expect(large, `${ctx} ligne ${i}`).toBeLessThanOrEqual(e.w + 1)
        })
        expect(hauteurDuTexte(e), ctx).toBeLessThanOrEqual(e.h + 1)
        expect(e.deborde, ctx).toBe(false)
      }
    }
    expect(meles).toBeGreaterThan(40)
  }, 180_000)

  it("chaque style touché a bien sa voix : bloc, italique, romain, noir, léger", () => {
    const titre = (id: string, f: FormatId = "post") => sceneDuProjet(modele(`${id}-soiree`, "soiree")!, f, faits("soiree", f, DENSE.soiree), RF).elements.find(e => e.id === "titre")!
    for (const id of ["affiche", "billet", "snack", "pop", "retro"]) {
      const e = titre(id)
      expect(e.tailles, id).toBeDefined()
      expect(Math.max(...e.tailles!) / e.taille, id).toBeLessThanOrEqual(2.001)
    }
    expect(titre("grand-cru").accent).toMatchObject({ policeId: "cormorant-i" })
    expect(titre("salon").accent).toMatchObject({ policeId: "cormorant-i" })
    expect(titre("salon").policeId).toBe("cormorant-leger")
    expect(titre("galerie").accent).toEqual({ ligne: 0, policeId: "dmserif" })
    expect(titre("suisse").policeId).toBe("dmsans-noir")
    // v547 : une ligne en italique (Palace, Éditorial, Riviera), la première en romain (Coucher de soleil).
    for (const id of ["palace", "editorial", "riviera"]) expect(titre(id).accent, id).toMatchObject({ policeId: "dmserif-i" })
    expect(titre("soleil").accent).toEqual({ ligne: 0, policeId: "dmserif" })
    // Les autres styles ne sont pas touchés — Terroir essayé en manuscrit puis remis tel quel (propriétaire, 18 déc.).
    for (const id of ["neon", "terroir", "ardoise", "fournil"]) { const e = titre(id); expect(e.tailles, id).toBeUndefined(); expect(e.accent, id).toBeUndefined() }
  })
})

// LA PETITE TUILE D'UNE LIGNE DE PROGRAMME (v549). Mesurée sur Pop, Suisse et Billet : plus haute qu'une
// ligne de texte, elle prenait 11 à 24 % au titre presque partout. Elle ne reste que là où elle ne coûte
// rien (propriétaire, 18 déc.) : Suisse, en story et sur l'affiche, jusqu'à trois soirées.
describe("la tuile dans les lignes d'un programme (v549)", () => {
  const SOIREES = [["2026-12-05", "Concert acoustique"], ["2026-12-12", "Quiz musical"], ["2026-12-19", "Soirée années 80-90"], ["2026-12-26", "Blind test"]]
  const prog = (n: number, plus: Record<string, string> = {}) => {
    const f: Record<string, string> = { titre: "Programme de décembre", nombre: String(n) }
    SOIREES.slice(0, n).forEach(([d, t], i) => Object.assign(f, { [`e${i + 1}_date`]: d, [`e${i + 1}_titre`]: t, [`e${i + 1}_heure`]: "21h", [`e${i + 1}_statut`]: "prevue" }))
    return { ...f, ...plus }
  }
  const scene = (id: string, f: FormatId, n = 3, plus: Record<string, string> = {}) => sceneDuProjet(modele(`${id}-programme`, "programme")!, f, faits("programme", f, prog(n, plus)), RF)
  const el = (s: ReturnType<typeof scene>, id: string) => s.elements.find(x => x.id === id)
  const texte = (s: ReturnType<typeof scene>, id: string) => { const e = el(s, id); return e && e.genre === "texte" ? e.lignes.join(" ") : "" }

  it("Suisse, story et affiche : la date de chaque ligne est une tuile, dite une seule fois, à gauche du nom", () => {
    for (const f of ["story", "a4"] as const) {
      const s = scene("suisse", f)
      for (const i of [1, 2, 3]) {
        const tuile = el(s, `l${i}_tuile`)!, nom = el(s, `l${i}_titre`)!
        expect(tuile, `${f} ligne ${i}`).toBeTruthy()
        expect(el(s, `l${i}_date`), `${f} ligne ${i}`).toBeUndefined()
        expect(tuile.x + tuile.w, f).toBeLessThan(nom.x)
        // Les trois morceaux de la date tiennent dans la tuile.
        for (const m of ["sem", "num", "mois"]) {
          const e = el(s, `l${i}_${m}`)!
          expect(e.x, `${f} ${m}`).toBeGreaterThanOrEqual(tuile.x)
          expect(e.x + e.w, `${f} ${m}`).toBeLessThanOrEqual(tuile.x + tuile.w + 0.01)
          expect(e.y, `${f} ${m}`).toBeGreaterThanOrEqual(tuile.y - 0.01)
          expect(e.y + e.h, `${f} ${m}`).toBeLessThanOrEqual(tuile.y + tuile.h + 0.01)
        }
      }
      expect([texte(s, "l1_sem"), texte(s, "l1_num"), texte(s, "l1_mois")].map(x => x.toLowerCase()), f).toEqual(["sam.", "5", "déc."])
      expect(texte(s, "l3_num"), f).toBe("19")
    }
  })

  it("ne coûte rien au titre : au-delà de trois lignes, et sur les autres formats, la date reste écrite", () => {
    for (const f of ["story", "a4"] as const) {
      const s = scene("suisse", f, 4)
      expect(s.elements.some(x => /^l\d+_tuile$/.test(x.id)), f).toBe(false)
      expect(texte(s, "l1_date"), f).toMatch(/5/)
    }
    for (const f of ["post", "carre", "paysage"] as const) expect(scene("suisse", f).elements.some(x => /^l\d+_tuile$/.test(x.id)), f).toBe(false)
    // Les autres styles à tuile calendrier ne la posent pas dans leurs lignes (Pop et Billet essayés puis retirés).
    for (const id of ["pop", "billet", "affiche", "editorial"]) for (const f of ["story", "post", "a4"] as const)
      expect(scene(id, f).elements.some(x => /^l\d+_tuile$/.test(x.id)), `${id} ${f}`).toBe(false)
  })

  it("une date qu'on ne sait pas lire reste un texte, sur sa ligne seulement", () => {
    const s = scene("suisse", "story", 3, { e2_date: "bientôt" })
    expect(el(s, "l2_tuile")).toBeUndefined()
    expect(el(s, "l1_tuile")).toBeTruthy()
    expect(el(s, "l3_tuile")).toBeTruthy()
  })
})

// LE PICTOGRAMME D'UNE LIGNE DE PROGRAMME (v550) : au bout de la ligne, d'après le nom de la soirée.
// Il ne prend rien au texte, et c'est tout ou rien : pas de lignes inégales (propriétaire, 18 déc.).
describe("le pictogramme dans les lignes d'un programme (v550)", () => {
  const AVEC = ["neon", "ardoise", "pop", "terroir", "retro", "billet", "riviera", "fournil", "snack", "bistrot", "tropique", "tribune", "mariniere", "chalet", "cuivre", "fiesta", "trattoria", "pub", "guinguette", "zellige", "cinema", "jardin", "noel", "reveillon", "billetdoux", "trefle", "frisson", "plage", "disco", "breizh", "arcade", "forain", "carnaval", "paques", "fanfare", "tricolore", "baviere", "primeur", "diner", "curry", "basque", "bubble", "wax", "billard", "bowling", "karaoke", "quiz", "boucher", "cacao", "cagette"]
  const prog = (noms: string[]) => {
    const f: Record<string, string> = { titre: "Programme", nombre: String(noms.length) }
    noms.forEach((t, i) => Object.assign(f, { [`e${i + 1}_date`]: `2026-12-${String(5 + i * 7).padStart(2, "0")}`, [`e${i + 1}_titre`]: t, [`e${i + 1}_heure`]: "21h", [`e${i + 1}_statut`]: "prevue" }))
    return f
  }
  const scene = (id: string, f: FormatId, noms: string[]) => sceneDuProjet(modele(`${id}-programme`, "programme")!, f, faits("programme", f, prog(noms)), RF)
  const pictos = (s: ReturnType<typeof scene>) => s.elements.filter(x => /^l\d+_picto$/.test(x.id))
  const taille = (s: ReturnType<typeof scene>, id: string) => { const e = s.elements.find(x => x.id === id); return e && e.genre === "texte" ? e.taille : 0 }

  it("les styles à pictogramme le posent au bout des lignes reconnues, sans toucher au nom ; les autres jamais", () => {
    expect(THEMES.filter(t => t.picto && t.liste === "colonnes").map(t => t.id).sort()).toEqual([...AVEC].sort())
    for (const id of AVEC) for (const f of ["story", "post", "carre", "a4"] as const) {
      const s = scene(id, f, ["Concert", "Karaoké", "Vernissage"])
      const p = pictos(s)
      expect(p.map(x => x.id), `${id} ${f}`).toEqual(["l1_picto", "l2_picto"])
      for (const e of p) {
        const i = e.id.slice(1, 2), nom = s.elements.find(x => x.id === `l${i}_titre`)!
        expect(nom.x + nom.w, `${id} ${f}`).toBeLessThanOrEqual(e.x + 0.5)
        expect(e.x + e.w, `${id} ${f}`).toBeLessThanOrEqual(s.w)
      }
      expect(new Set(p.map(x => Math.round(x.w))).size, `${id} ${f}`).toBe(1)
      // Le même programme sans mot reconnu : aucun pictogramme, et le nom à la même taille.
      const sans = scene(id, f, ["Atelier", "Lecture", "Vernissage"])
      expect(pictos(sans), `${id} ${f}`).toHaveLength(0)
      expect(taille(s, "l3_titre"), `${id} ${f}`).toBe(taille(sans, "l3_titre"))
    }
    for (const t of THEMES.filter(t => !AVEC.includes(t.id))) expect(pictos(scene(t.id, "post", ["Concert", "Karaoké", "Vernissage"])), t.id).toHaveLength(0)
  })

  it("tout ou rien : un nom reconnu trop long pour recevoir le sien, et aucune ligne n'en porte", () => {
    let vus = 0
    for (const id of AVEC) for (const f of ["story", "post", "a4"] as const) {
      const court = scene(id, f, ["Concert", "Atelier", "Vernissage"]), long = scene(id, f, ["Concert", "Grande soirée karaoké des années quatre-vingt et quatre-vingt-dix avec tous nos amis", "Vernissage"])
      expect(pictos(court).map(x => x.id), `${id} ${f}`).toEqual(["l1_picto"])
      const n = pictos(long).length
      expect([0, 2], `${id} ${f}`).toContain(n)
      if (n === 0) vus++
    }
    // Le cas « rien » se produit vraiment : sans lui, la règle ne serait pas éprouvée.
    expect(vus).toBeGreaterThan(0)
  })
})

// LA PHOTO SUR LA STORY DE RAPPEL (v551). À sa place habituelle, elle prenait 15 à 43 % à « Ce soir »
// (mesuré, 20 styles × 4 places). Elle passe donc EN FOND, sous un voile épais, sans rien prendre au
// texte — dans les seuls styles qui savent porter une photo plein cadre (propriétaire, 18 déc.).
describe("la photo en fond de la story de rappel (v551)", () => {
  const EN_FOND = ["affiche", "editorial", "galerie", "minuit", "neon", "plein-cadre", "salon", "soleil", "suisse"]
  const rappel = (id: string, plus: Record<string, string> = {}) => sceneDuProjet(modele(`${id}-soiree`, "soiree")!, "rappel", { ...faits("soiree", "rappel", DENSE.soiree), ...plus }, RF)
  const PHOTO = "https://exemple.test/photo.jpg"
  const texte = (s: ReturnType<typeof rappel>, id: string) => { const e = s.elements.find(x => x.id === id); return e && e.genre === "texte" ? `${e.taille}/${e.couleur}/${e.x}/${e.y}` : "" }

  it("neuf styles la portent en fond, sous le voile, et le texte ne bouge pas d'un pixel", () => {
    for (const id of EN_FOND) for (const place of ["", "haut", "medaillon", "bord"]) {
      const sans = rappel(id), avec = rappel(id, { photo: PHOTO, ...(place ? { photo_place: place } : {}) })
      const iP = avec.elements.findIndex(x => x.id === "photo"), iV = avec.elements.findIndex(x => x.id === "d_voile")
      const photo = avec.elements[iP]
      expect(photo, `${id} ${place}`).toBeTruthy()
      // Plein cadre, tout au fond, le voile juste au-dessus.
      expect([photo.x, photo.y, photo.w, photo.h], id).toEqual([0, 0, avec.w, avec.h])
      expect(iP, id).toBe(0)
      expect(iV, id).toBe(1)
      for (const t of ["rappel_titre", "titre", "rappel_heure", "infos"]) expect(texte(avec, t), `${id} ${t}`).toBe(texte(sans, t))
      expect(controlesDeScene(avec), id).toEqual([])
    }
  })

  it("les autres styles gardent un rappel sans photo", () => {
    expect(THEMES.filter(t => t.photo === "plein" || (t.photosPossibles ?? []).includes("plein")).map(t => t.id).sort()).toEqual(EN_FOND)
    for (const t of THEMES.filter(t => !EN_FOND.includes(t.id))) {
      const s = rappel(t.id, { photo: PHOTO })
      expect(s.elements.some(x => x.id === "photo" || x.id === "d_voile"), t.id).toBe(false)
    }
  })
})

// L'ÉCRAN 16:9 SANS PHOTO (v552) : les deux marges prennent le FOND du style, l'écran se lit d'un seul
// tenant au lieu d'un carré collé entre deux bandes. Pop (son bandeau s'arrête au bord du carré) et
// Coucher de soleil (fond en dégradé) gardent leurs marges d'avant (propriétaire, 18 déc.).
describe("les marges de l'écran 16:9 sans photo (v552)", () => {
  const AUTREMENT = ["dragee", "jardin", "moka", "pop", "soleil", "tropique", "vinyle"]
  it("tous les styles sauf deux : des marges à la couleur du fond ; sept styles au décor débordant : leur surface", () => {
    expect(THEMES.filter(t => t.ecran).map(t => t.id).sort()).toEqual(AUTREMENT)
    for (const t of THEMES) for (const usage of ["soiree", "programme"] as const) {
      const s = sceneDuProjet(modele(`${t.id}-${usage}`, usage)!, "paysage", faits(usage, "paysage", DENSE[usage]), RF)
      const marges = s.elements.filter(x => x.id === "d_marge_g" || x.id === "d_marge_d")
      // Un style au vrai décor d'écran (v573) n'a pas de marges : son décor va de bord à bord.
      if (t.decorEcran) { expect(marges, `${t.id} ${usage}`).toHaveLength(0); continue }
      expect(marges, `${t.id} ${usage}`).toHaveLength(2)
      for (const m of marges) {
        if (AUTREMENT.includes(t.id)) expect(m.fond, `${t.id} ${usage}`).not.toBe(s.fond)
        else expect(m.fond, `${t.id} ${usage}`).toBe(s.fond)
      }
      // Les deux marges encadrent le carré, sans le recouvrir : de bord à bord, la hauteur entière.
      const [g, d] = marges
      expect([g.x, g.y, g.h, Math.round(d.x + d.w), d.h], t.id).toEqual([0, 0, s.h, s.w, s.h])
      expect(Math.round(d.x - (g.x + g.w)), t.id).toBe(s.h)
    }
  })
})

// LA SUITE DE LA BANQUE (v553) : six styles de plus. Le banc du haut les éprouve comme les autres
// (chaque annonce, chaque format, faits denses et creux) ; ici, ce qui les distingue.
describe("les douze styles de la suite (v553, v554)", () => {
  const SUITE = ["bistrot", "kraft", "minuit", "tropique", "tribune", "gazette", "mariniere", "vinyle", "dragee", "chalet", "cuivre", "fiesta"]
  it("sont dans la banque, après les vingt premiers, chacun avec sa palette, son public et un nom unique", () => {
    expect(THEMES.map(t => t.id).slice(20, 32)).toEqual(SUITE)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of SUITE) {
      const t = themeDe(id)!
      expect(t.palette, id).toBeTruthy()
      expect(t.pourQui.length, id).toBeGreaterThan(10)
      expect(t.description.length, id).toBeGreaterThan(30)
      // Aucune palette de la suite ne répète le fond d'un style existant : ce sont des directions nouvelles.
      expect(THEMES.filter(x => x.palette?.fond === t.palette!.fond).map(x => x.id), id).toEqual([id])
    }
  })
  it("chacun est conseillé à au moins un métier", () => {
    const lus = ["Bistrot du coin", "Épicerie fine", "Bar à cocktails", "Rhumerie", "Le Bar des Sports", "Librairie", "Crêperie du port", "Disquaire", "Glacier", "Raclette et fondue", "Brasserie artisanale", "Bar à tapas"].map(n => stylesConseilles({ nom: n, couleurs: RF.couleurs, photo: null } as never, [n]).map(c => c.id))
    SUITE.forEach((id, i) => expect(lus[i], id).toContain(id))
  })
})

// LE DÉCOR DE L'ÉCRAN 16:9 EST CELUI DU CARRÉ (v554). Le plancher de largeur (2 % du format) élargissait
// en ovales les points, rivets et confettis du carré posé dans l'écran : il se compte sur le carré.
describe("le décor de l'écran 16:9 garde les proportions du carré (v554)", () => {
  it("chaque élément de décor a, sur l'écran, la largeur et la hauteur qu'il a sur le carré", () => {
    let petits = 0
    // Depuis v578, tous les styles à décor redessinent le leur pour l'écran sans photo : la règle du carré
    // vaut là où le carré est encore posé tel quel, à côté d'une photo qui prend la gauche de l'écran.
    const PHOTO = "https://exemple.supabase.co/storage/v1/object/public/page-assets/u/photo.jpg"
    for (const t of THEMES) {
      const de = (f: FormatId, plus: Record<string, string> = {}) => sceneDuProjet(modele(`${t.id}-soiree`, "soiree")!, f, { ...faits("soiree", f, CREUX.soiree), ...plus }, RF)
      const carre = de("carre"), ecran = de("paysage", { photo: PHOTO, photo_place: "haut" })
      expect(ecran.elements.some(x => x.id === "photo" && x.x === 0), t.id).toBe(true)
      for (const e of carre.elements.filter(x => x.id.startsWith("d_"))) {
        const p = ecran.elements.find(x => x.id === e.id)
        // Un décor plus large que le carré y est rogné au bord : ce plafond-là n'est pas l'objet de la règle.
        if (!p || e.w >= carre.w) continue
        expect(p.w, `${t.id} ${e.id}`).toBeCloseTo(e.w, 3)
        expect(p.h, `${t.id} ${e.id}`).toBeCloseTo(e.h, 3)
        if (e.w < 0.03 * carre.w) petits++
      }
    }
    // La règle est éprouvée : la banque a bien de petits décors (points de Pop, rivets de Cuivre…).
    expect(petits).toBeGreaterThan(10)
  })
})
