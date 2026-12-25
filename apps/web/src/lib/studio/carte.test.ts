import { describe, it, expect } from "vitest"

// Étape 3 du Studio (bêta) : galerie des modèles, collections, photo et
// QR de la page. Tout est pur ici — le rendu réel et la relecture du QR sont
// dans rendreFichier.test.tsx, les droits dans bancAccesStudio.test.ts.

import { MODELES, ANCIENS_MODELES, COLLECTIONS, MODELE_PAR_DEFAUT, collectionConseillee, collectionDes, sceneDuProjet, legende, modele, idsDesElements, changerDeModele, ecransDu } from "./modeles"
import { controlesDeScene, FORMATS, sansPictogrammes } from "./scene"
import { qrVectoriel, couleursDuQr, SILENCE, QR_COTE_MIN } from "./qr"
import { destinationDuStudio, qrAutorise } from "./destination"
import { photoAutorisee, photosDeLaPage, prefixeDesImages, typeDePhotoAccepte } from "./photo"
import { concerneLAlcool, textesALire, baseDuNom, nomDeFichier } from "./projets"
import { titreDuProjet } from "./titres"
import { USAGES_A_LA_MAIN, USAGES_STUDIO, preferencesLues, declenchement } from "./preferences"
import { rapportContraste } from "@/lib/contrasteQr"
import type { Identite } from "./identite"
import { DENSE_V529, signe } from "./annoncesDEssai.test-aide"

const RF: Identite = { nom: "The Red Fish", adresse: "Reims", instagram: "@theredfish", logo: "", photo: "", police: "serif", couleurs: { fond: "#0B0B0B", surface: "#1A1A1A", texte: "#F2E8D5", primaire: "#C8102E", accent: "#E0B95B", discret: "#BDB4A4" } }
const BOUL: Identite = { nom: "Fournil des Halles", adresse: "Place du Marché", instagram: "@fournil", logo: "", photo: "", police: "sans", couleurs: { fond: "#F7F1E6", surface: "#EFE5D3", texte: "#3B2A1E", primaire: "#9C4A1A", accent: "#7A5A1E", discret: "#6E5B4A" } }
const STOCK = "https://base.supabase.test/storage/v1/object/public/page-assets/"
const PREFIXE = prefixeDesImages("https://base.supabase.test")

const SIGNE = { nom: "Le Comptoir des Amis de la Place du Marché", adresse: "12 rue de Vesle, 51100 Reims", instagram: "@lecomptoirdesamis" }
const DENSE: Record<string, Record<string, string>> = {
  ...signe(DENSE_V529, SIGNE),
  plat: { surtitre: "Formule du midi", titre: "Blanquette de veau à l'ancienne, riz pilaf et légumes glacés du marché", description: "Mijotée depuis ce matin avec les champignons de Paris, servie avec une salade de saison et le pain de la boulangerie voisine.", prix: "14,50 € · entrée + plat 18 €", quand: "Du lundi au vendredi, le midi", message: "Réservez au 03 26 00 00 00, nous gardons votre table.", mention: "", nom: "Le Comptoir des Amis de la Place du Marché", adresse: "12 rue de Vesle, 51100 Reims", instagram: "@lecomptoirdesamis" },
  cocktail: { surtitre: "Cocktail du mois", titre: "Spritz rouge à l'orange sanguine et au romarin", description: "Bitter italien, prosecco, eau gazeuse, sirop d'orange sanguine maison, romarin frais et glace pilée.", prix: "9 €", message: "Disponible tout le mois de décembre, aussi en version sans alcool.", mention: "L'abus d'alcool est dangereux pour la santé. À consommer avec modération.", nom: "Le Comptoir des Amis de la Place du Marché", adresse: "12 rue de Vesle", instagram: "@lecomptoirdesamis" },
  recrutement: { surtitre: "On recrute", titre: "Chef de rang ou serveuse expérimentée", contrat: "CDI · 39 h · deux jours de repos consécutifs", debut: "Dès janvier", description: "Service du midi et du soir, du mercredi au dimanche. Vous aimez le contact, vous connaissez les vins de la région, vous êtes à l'aise avec une salle de soixante couverts.", contact: "CV au comptoir ou à recrutement@lecomptoir.fr", nom: "Le Comptoir des Amis de la Place du Marché", adresse: "12 rue de Vesle, 51100 Reims", instagram: "@lecomptoirdesamis" },
}

describe("galerie : un modèle par style et par annonce", () => {
  it("chaque annonce a son modèle de repli, aux couleurs de la page ; aucun identifiant en double", () => {
    expect(new Set(MODELES.map(m => m.id)).size).toBe(MODELES.length)
    for (const u of USAGES_STUDIO) {
      const d = modele(MODELE_PAR_DEFAUT[u], u)!
      expect(d.id, u).toBe(`encadree-${u}`)
      // Le repli ne porte aucune palette : il se lit avec n'importe quelle page.
      expect(d.palette, u).toBeUndefined()
      expect(modele("inconnu", u)?.id, u).toBe(d.id)
    }
    expect(modele("inconnu")).toBeNull()
  })

  // Les quatorze modèles d'origine ont été retirés (v520). Une annonce ou un réglage d'avant
  // garde son ancien identifiant en base : il doit s'ouvrir, dans le style qui le remplace.
  it("un ancien identifiant est lu comme le style qui le remplace, pour la même annonce", () => {
    expect(Object.keys(ANCIENS_MODELES)).toHaveLength(14)
    for (const [ancien, neuf] of Object.entries(ANCIENS_MODELES)) {
      const m = modele(ancien)!
      expect(m.id, ancien).toBe(neuf)
      expect(m.usage, ancien).toBe(ancien.split("-")[0])
      expect(["encadree", "directe"], ancien).toContain(m.theme)
      expect(MODELES.some(x => x.id === ancien), ancien).toBe(false)
      // Il se compose sans alerte bloquante, sur chacun de ses formats.
      for (const f of m.formats) expect(controlesDeScene(sceneDuProjet(m, f, { ...(DENSE[m.usage] ?? {}), nom: RF.nom }, RF)).filter(a => a.niveau === "bloquant"), `${ancien}/${f}`).toEqual([])
    }
    // Les réglages enregistrés avant sont relus de même.
    expect(preferencesLues({ modeles: { soiree: "soiree-affiche", plat: "plat-photo" } }).modeles).toMatchObject({ soiree: "encadree-soiree", plat: "directe-plat" })
    // Un ancien identifiant demandé pour une AUTRE annonce ne passe pas : repli de l'annonce.
    expect(modele("plat-photo", "soiree")?.id).toBe("encadree-soiree")
  })

  it("collections : chacune donne un modèle EXISTANT de chaque usage ; conseillée selon la police du thème", () => {
    for (const c of COLLECTIONS) for (const u of USAGES_STUDIO) expect(modele(c.modeles[u], u)?.id, `${c.id}/${u}`).toBe(c.modeles[u])
    expect(collectionConseillee(RF).id).toBe("encadree")
    expect(collectionConseillee(BOUL).id).toBe("directe")
    expect(COLLECTIONS.slice(0, 2).map(c => c.id)).toEqual(["encadree", "directe"])
    expect(collectionDes(COLLECTIONS[1].modeles)?.id).toBe("directe")
    expect(collectionDes({ ...COLLECTIONS[0].modeles, plat: "directe-plat" })).toBeNull()
  })

  // Découpé par identité et par photo (21 déc.) : un seul test composait 45 000 scènes et dépassait
  // son délai sous la charge de la suite complète. Même couverture, un délai par quart.
  for (const id of [RF, BOUL]) for (const photo of ["", `${STOCK}a/b.jpg`]) {
    it(`texte long, prix absent, densité maximale : rien ne sort du cadre, rien sous l'interface Instagram — ${id.nom}, ${photo ? "avec" : "sans"} photo`, () => {
      for (const m of MODELES.filter(x => USAGES_A_LA_MAIN.includes(x.usage))) for (const f of m.formats) {
        for (const faits of [DENSE[m.usage], { ...DENSE[m.usage], prix: "", contrat: "", quand: "" }]) {
          const s = sceneDuProjet(m, f, { ...faits, photo, qr: f === "a4" ? "https://qrowg.com/q/abc" : "" }, id)
          const graves = controlesDeScene(s).filter(a => a.niveau === "bloquant" || f === "story")
          expect(graves, `${id.nom}/${m.id}/${f}/${photo ? "photo" : "sans"}`).toEqual([])
        }
      }
    }, 600_000)
  }

  it("un fait absent n'apparaît pas : pas de prix inventé, pas de contrat, pas d'horaire", () => {
    // Les trois annonces d'origine ; celles de la v529 ont le même contrôle, champ par champ, dans nouvellesAnnonces.test.ts.
    for (const m of MODELES.filter(x => ["plat", "cocktail", "recrutement"].includes(x.usage))) for (const f of m.formats) {
      // Le surtitre est un fait SAISI (« Formule du midi ») : les styles de la banque l'affichent ; on le neutralise ici.
      const s = sceneDuProjet(m, f, { ...DENSE[m.usage], surtitre: "À la carte", prix: "", contrat: "", debut: "", quand: "", description: "" }, RF)
      const textes = s.elements.flatMap(e => e.lignes).join(" ")
      expect(textes, `${m.id}/${f}`).not.toMatch(/€|CDI|midi|undefined|null/)
    }
  }, 600_000)

  it("modèle photo : avec photo, l'image en haut ; sans photo, aucun cadre vide et le titre remonte", () => {
    const m = modele("directe-plat", "plat")!
    for (const f of m.formats) {
      const avec = sceneDuProjet(m, f, { ...DENSE.plat, photo: `${STOCK}a/b.jpg` }, RF)
      const sans = sceneDuProjet(m, f, { ...DENSE.plat, photo: "" }, RF)
      expect(avec.elements.find(e => e.id === "photo")?.photo?.src).toBe(`${STOCK}a/b.jpg`)
      expect(sans.elements.some(e => e.genre === "photo")).toBe(false)
      // Sur l'écran 16:9, la photo ne pousse pas le titre : elle prend la gauche, l'annonce se range à droite.
      if (f === "paysage") {
        const ph = avec.elements.find(e => e.id === "photo")!
        expect(ph.x).toBe(0)
        expect(avec.elements.find(e => e.id === "titre")!.x).toBeGreaterThanOrEqual(ph.x + ph.w)
        continue
      }
      expect(sans.elements.find(e => e.id === "titre")!.y).toBeLessThan(avec.elements.find(e => e.id === "titre")!.y)
    }
  })

  it("programme « Agenda » : même découpage en écrans que la liste", () => {
    const f: Record<string, string> = { titre: "Programme de décembre", nombre: "6" }
    for (let i = 1; i <= 6; i++) Object.assign(f, { [`e${i}_date`]: `2026-12-${String(i + 10)}`, [`e${i}_titre`]: `Soirée ${i}`, [`e${i}_statut`]: "prevue" })
    const m = modele("directe-programme", "programme")!
    expect(ecransDu(m, "story", f)).toBe(2)
    expect(ecransDu(m, "a4", f)).toBe(1)
    const e2 = sceneDuProjet(m, "story", f, RF, {}, { ecran: 2 })
    expect(e2.elements.find(e => e.id === "pagination")?.lignes).toEqual(["2/2"])
    expect(e2.elements.find(e => e.id === "l1_titre")?.lignes.join(" ")).toBe("Soirée 5")
  })

  it("changer de modèle : la retouche de la photo est gardée d'un style à l'autre ; celle d'un élément que le nouveau style n'a pas est signalée", () => {
    const r = { post: { photo: { cadrage: { x: 0.5, y: 0.2 } }, titre: { dy: 0.02 }, d_inconnu: { dx: 0.1 } }, rappel: { titre: { dy: 0.01 } } }
    const vers = changerDeModele(r, modele("directe-cocktail", "cocktail")!)
    expect(vers.retouches.post).toEqual({ photo: { cadrage: { x: 0.5, y: 0.2 } }, titre: { dy: 0.02 } })
    // Un cocktail n'a pas de story de rappel : sa retouche est perdue, et dite.
    expect(vers.perdues).toEqual([{ format: "post", element: "d_inconnu" }, { format: "rappel", element: "titre" }])
    expect(idsDesElements(modele("encadree-plat", "plat")!, "a4")).toContain("qr")
  })
})

describe("QR de la page", () => {
  it("vectoriel : marge de silence de 4 modules, chemin non vide, refus du vide", () => {
    const q = qrVectoriel("https://qrowg.com/q/abc123")!
    expect(q.modules).toBe(25 + 2 * SILENCE)
    expect(q.chemin).toMatch(/^M4 4h7v1h-7z/) // l'œil haut-gauche commence au module (4, 4)
    expect(qrVectoriel("")).toBeNull()
    expect(qrVectoriel("x".repeat(700))).toBeNull()
  })

  it("couleurs : foncé sur clair, contraste 7 au moins, sinon noir sur blanc", () => {
    expect(couleursDuQr(RF.couleurs)).toEqual({ sombre: "#0B0B0B", clair: "#F2E8D5" })
    expect(couleursDuQr(BOUL.couleurs)).toEqual({ sombre: "#3B2A1E", clair: "#F7F1E6" })
    expect(couleursDuQr({ fond: "#C8102E", texte: "#FFFFFF" })).toEqual({ sombre: "#111111", clair: "#FFFFFF" })
    for (const id of [RF, BOUL]) { const c = couleursDuQr(id.couleurs); expect(rapportContraste(c.sombre, c.clair)).toBeGreaterThanOrEqual(7) }
  })

  it("sur l'A4 seulement, dans la bande du bas : aucun texte dessous, jamais sous le côté minimal", () => {
    for (const m of MODELES) {
      for (const f of m.formats) {
        const s = sceneDuProjet(m, f, { ...(DENSE[m.usage] ?? {}), nom: "The Red Fish", signer: "oui", qr: "https://qrowg.com/q/abc123" }, RF, { [f]: { qr: { echelle: 0.5 } } })
        const qr = s.elements.find(e => e.genre === "qr")
        if (f !== "a4") { expect(qr, `${m.id}/${f}`).toBeUndefined(); continue }
        expect(qr, m.id).toBeDefined()
        expect(qr!.w).toBeGreaterThanOrEqual(QR_COTE_MIN.a4 * FORMATS.a4.w - 0.5)
        expect(qr!.w).toBe(qr!.h)
        for (const e of s.elements.filter(x => x.genre === "texte" && x.lignes.length && x.id !== "qr_phrase")) {
          const chevauche = e.x < qr!.x + qr!.w && e.x + e.w > qr!.x && e.y < qr!.y + qr!.h && e.y + e.h > qr!.y
          expect(chevauche, `${m.id} : ${e.id} sous le QR`).toBe(false)
        }
        expect(s.elements.find(e => e.id === "qr_phrase")?.lignes.join(" ")).toMatch(/Scannez pour retrouver The Red Fish/)
      }
      const sans = sceneDuProjet(m, "a4" as any, { nom: "x" }, RF)
      if (m.formats.includes("a4")) expect(sans.elements.some(e => e.genre === "qr" || e.id === "qr_phrase"), m.id).toBe(false)
    }
  }, 600_000)

  const page = { id: "p1", slug: "the-red-fish", status: "published" }
  it("destination : le QR actif de la page (scans comptés), sinon la page ; jamais vers une page non publiée", () => {
    const actif = { short_code: "tableRF", status: "active", page_id: "p1" }
    expect(destinationDuStudio("https://qrowg.com/", page, [actif])).toEqual({ qr: "https://qrowg.com/q/tableRF", lien: "https://qrowg.com/the-red-fish", suivi: true })
    expect(destinationDuStudio("https://qrowg.com", page, [{ ...actif, status: "paused" }])).toMatchObject({ qr: "https://qrowg.com/the-red-fish", suivi: false })
    expect(destinationDuStudio("https://qrowg.com", page, [{ ...actif, expires_at: "2020-01-01T00:00:00Z" }])).toMatchObject({ suivi: false })
    expect(destinationDuStudio("https://qrowg.com", page, [{ ...actif, dest_override: { type: "url", url: "https://ailleurs.test" } }])).toMatchObject({ suivi: false })
    expect(destinationDuStudio("https://qrowg.com", page, [{ ...actif, dest_override: { type: "page", value: "autre" } }])).toMatchObject({ suivi: false })
    expect(destinationDuStudio("https://qrowg.com", page, [{ ...actif, page_id: "autre" }])).toMatchObject({ suivi: false })
    expect(destinationDuStudio("https://qrowg.com", page, [{ ...actif, short_code: "../x" }])).toMatchObject({ suivi: false })
    expect(destinationDuStudio("https://qrowg.com", { ...page, status: "draft" }, [actif])).toBeNull()
    const d = destinationDuStudio("https://qrowg.com", page, [actif])
    expect(qrAutorise("https://qrowg.com/q/tableRF", d)).toBe(true)
    expect(qrAutorise("https://piege.test", d)).toBe(false)
  })
})

describe("photos", () => {
  it("seulement le stockage public des images QRowg, en JPEG ou PNG, sans remontée de dossier", () => {
    expect(PREFIXE).toBe(STOCK)
    expect(prefixeDesImages("javascript:alert(1)")).toBeNull()
    expect(photoAutorisee(`${STOCK}alice/burger.jpg`, PREFIXE)).toBe(true)
    expect(photoAutorisee(`${STOCK}alice/burger.JPEG?v=2`, PREFIXE)).toBe(true)
    for (const mauvaise of ["https://ailleurs.test/a.jpg", `${STOCK}../secret/a.jpg`, `${STOCK}a%2e%2e/b.jpg`, `${STOCK}a/b.svg`, `${STOCK}a/b.webp`, "https://base.supabase.test/storage/v1/object/public/studio-exports/a.png", `http://base.supabase.test/storage/v1/object/public/page-assets/a.png`])
      expect(photoAutorisee(mauvaise, PREFIXE), mauvaise).toBe(false)
    expect(typeDePhotoAccepte("image/jpeg; charset=x")).toBe("image/jpeg")
    expect(typeDePhotoAccepte("image/svg+xml")).toBeNull()
  })

  it("les photos de la page : blocs visibles, galeries imbriquées, sans doublon ni image d'ailleurs", () => {
    const blocs = [
      { type: "profile", content: { avatar: `${STOCK}a/logo.png` } },
      { type: "gallery", content: { images: [{ src: `${STOCK}a/1.jpg` }, { src: "https://unsplash.test/x.jpg" }, { src: `${STOCK}a/logo.png` }] } },
      { type: "hero_banner", content: { bg_image: `${STOCK}a/cache.jpg` }, is_visible: false },
    ]
    expect(photosDeLaPage(blocs, PREFIXE)).toEqual([`${STOCK}a/logo.png`, `${STOCK}a/1.jpg`])
  })
})

describe("usages à la demande", () => {
  it("jamais déclenchés par une publication (sauf le menu depuis la v534 et le plat depuis la v537, que la carte déclenche) ; préférences de modèles et formats lues", () => {
    const p = preferencesLues({ modeles: { plat: "directe-plat", cocktail: "inconnu" }, modes: { plat: "auto" } })
    for (const u of USAGES_A_LA_MAIN) expect(declenchement(p, u, true), u).toBe(u === "menu" ? "proposer" : u === "plat" ? "preparer" : "rien")
    expect(p.modeles).toMatchObject({ plat: "directe-plat", cocktail: "encadree-cocktail", recrutement: "encadree-recrutement" })
    expect(p.modes.plat).toBe("auto")
    expect(p.modes.cocktail).toBeUndefined()
    expect(p.formats.recrutement).toEqual(["post", "story", "a4"])
  })

  it("alcool : un cocktail est repéré pour relecture, un mocktail ou un plat sans vin non", () => {
    expect(concerneLAlcool(...textesALire("cocktail", { titre: "Spritz rouge", description: "Bitter, prosecco" }))).toBe(true)
    expect(concerneLAlcool(...textesALire("cocktail", { surtitre: "Sans alcool", titre: "Mocktail du mois", description: "Citron, menthe, gingembre" }))).toBe(false)
    expect(concerneLAlcool(...textesALire("plat", { titre: "Burger maison", description: "Frites fraîches" }))).toBe(false)
    expect(concerneLAlcool(...textesALire("plat", { titre: "Formule midi", description: "Plat + verre de vin" }))).toBe(true)
  })

  it("légende, titre et fichiers : faits seulement, noms lisibles", () => {
    const l = legende("recrutement", DENSE.recrutement)
    expect(l).toMatch(/^On recrute : Chef de rang/)
    expect(l).toMatch(/CDI · 39 h/)
    expect(legende("plat", { ...DENSE.plat, prix: "", quand: "" })).not.toMatch(/€/)
    expect(titreDuProjet({ usage: "cocktail", faits: { surtitre: "Nouveauté", titre: "Spritz rouge" } })).toBe("Nouveauté · Spritz rouge")
    expect(titreDuProjet({ usage: "recrutement", faits: { titre: "Serveur" } })).toBe("Recrutement · Serveur")
    expect(nomDeFichier(baseDuNom({ usage: "recrutement", faits: { titre: "Serveur ou serveuse" } }), "a4", 2, "pdf")).toBe("recrutement-serveur-ou-serveuse-affiche-a4-v2.pdf")
    expect(nomDeFichier(baseDuNom({ usage: "cocktail", faits: { titre: "Spritz rouge" } }), "story", 1, "png")).toBe("spritz-rouge-story-v1.png")
  })
})

// ── Relecture sécurité du 8 décembre : le rendu ne va chercher aucune adresse ──

import { renderToStaticMarkup } from "react-dom/server"
import { createElement } from "react"
import { RenduScene, POLICES_SERVEUR } from "./RenduScene"
import { couleursSures } from "./scene"
import { qrDeConfiance } from "./destination"

describe("le rendu ne fait appeler aucune adresse", () => {
  const PIEGE = { ...RF, couleurs: { fond: "url(http://interne.test/a.png)", surface: "#111", texte: "red; background:url(x)", primaire: "url(x)", accent: "#C8102E", discret: "#BDB4A4" } }

  it("couleurs : seul l'hexadécimal passe ; le reste retombe sur des couleurs sûres", () => {
    expect(couleursSures(PIEGE.couleurs)).toEqual({ fond: "#FFFFFF", surface: "#111", texte: "#111111", primaire: "#111111", accent: "#C8102E", discret: "#BDB4A4" })
    for (const m of MODELES) for (const f of m.formats) {
      const s = sceneDuProjet(m, f, { ...(DENSE[m.usage] ?? {}), nom: "x", signer: "oui" }, PIEGE as Identite)
      expect(JSON.stringify(s), `${m.id}/${f}`).not.toMatch(/url\(/)
    }
  }, 600_000)

  it("aperçu : ni url() dans les styles, ni photo hors du stockage de QRowg", () => {
    const m = modele("directe-plat", "plat")!
    const s = sceneDuProjet(m, "post", { ...DENSE.plat, photo: "https://pisteur.test/pixel.png" }, PIEGE as Identite)
    const html = renderToStaticMarkup(createElement(RenduScene, { scene: s, largeur: 300, polices: POLICES_SERVEUR }))
    expect(html).not.toMatch(/url\(|pisteur\.test/)
  })

  it("QR : seulement vers l'origine de l'application", () => {
    expect(qrDeConfiance("https://qrowg.com/q/abc", "https://qrowg.com")).toBe(true)
    expect(qrDeConfiance("https://qrowg.com/the-red-fish", "https://qrowg.com/")).toBe(true)
    for (const v of ["https://qrowg.com.evil.test/q/a", "http://qrowg.com/q/a", "https://user:pw@qrowg.com/q", "javascript:alert(1)", "", null, 42]) expect(qrDeConfiance(v, "https://qrowg.com"), String(v)).toBe(false)
  })
})

describe("aucun pictogramme ne part au rendu (le moteur irait le chercher sur un CDN)", () => {
  it("emojis, drapeaux, teintes et liants retirés ; ©, ® et ™ gardés ; le texte reste propre", () => {
    expect(sansPictogrammes("🎉 Soirée années 80 🕺🏽")).toBe("Soirée années 80")
    expect(sansPictogrammes("Match 🇫🇷 ce soir")).toBe("Match ce soir")
    expect(sansPictogrammes("👨‍👩‍👧 Menu famille")).toBe("Menu famille")
    expect(sansPictogrammes("Spritz® ✨ 8 €")).toBe("Spritz® 8 €")
    expect(sansPictogrammes("Ligne 1 🍕\nLigne 2")).toBe("Ligne 1\nLigne 2")
    expect(sansPictogrammes("12h - 14h → 19h")).toBe("12h - 14h → 19h")
  })
  it("toutes les scènes : aucun texte posé ne contient de pictogramme", () => {
    const faits = { titre: "🍻 Happy hour 🍻", surtitre: "🔥 Ce soir", message: "On vous attend 😉", description: "🎶 DJ", nom: "Le Bar 🍸", signer: "oui" }
    for (const m of MODELES) for (const f of m.formats) {
      const s = sceneDuProjet(m, f, { ...faits }, { nom: "Le Bar 🍸", adresse: "", instagram: "", logo: "", photo: "", police: "serif", couleurs: { fond: "#111111", texte: "#FFFFFF", primaire: "#C9A84C", accent: "#C9A84C", attenue: "#999999" } } as any)
      for (const e of s.elements) for (const l of e.lignes) expect(l, `${m.id}/${f}/${e.id}`).not.toMatch(/\p{Extended_Pictographic}/u)
    }
  }, 180_000) // toutes les scènes : ~30 s sous la charge de la suite complète
})

describe("affiche de porte : la date d'effet tient sur sa ligne", () => {
  it("« À partir du … » sur une ligne, sans débord ni alerte bloquante, dans chaque format", () => {
    const m = modele("directe-horaires", "horaires")!
    const faits = { surtitre: "Nos horaires", nombre: "4", date_effet: "2027-01-05", note: "", message: "", nom: "The Red Fish", adresse: "", instagram: "", h1_jours: "Lundi", h1_heures: "Fermé", h2_jours: "Du mardi au vendredi", h2_heures: "12h - 14h, 19h - 23h", h3_jours: "Samedi", h3_heures: "19h - 1h", h4_jours: "Dimanche", h4_heures: "12h - 15h" }
    const id = { nom: "The Red Fish", adresse: "", instagram: "", logo: "", photo: "", police: "serif", couleurs: { fond: "#111111", texte: "#FFFFFF", primaire: "#C9A84C", accent: "#C9A84C", attenue: "#999999" } } as any
    for (const f of m.formats) {
      const s = sceneDuProjet(m, f, { ...faits }, id)
      const effet = s.elements.find(e => e.id === "effet")
      expect(effet, f).toBeTruthy()
      expect(effet!.lignes, f).toHaveLength(1)
      expect(effet!.deborde, f).toBe(false)
      expect(controlesDeScene(s).filter(a => a.niveau === "bloquant"), f).toEqual([])
    }
  })
})

describe("un dessin garde ses proportions — le fichier dessine ce que montre l'aperçu", () => {
  // Le navigateur garde les proportions d'un tracé (`preserveAspectRatio` par défaut) ; satori, qui fait le
  // FICHIER, l'étirait : une vague de 18 × 1 devenait de hautes arches, sous le nom et la mention sanitaire
  // (Marée, Plage, Égée). Le rendu pose donc lui-même la taille du tracé, à ses proportions.
  it("tous les modèles, tous les formats : chaque tracé non carré est rendu à ses proportions", () => {
    let vus = 0
    for (const m of MODELES) for (const f of m.formats) {
      const s = sceneDuProjet(m, f, { ...(DENSE[m.usage] ?? {}), nom: "Le Comptoir" }, RF)
      const ecrases = s.elements.filter(e => e.genre === "dessin" && e.dessin && e.dessin.vbW !== e.dessin.vbH)
      if (!ecrases.length) continue
      const html = renderToStaticMarkup(createElement(RenduScene, { scene: s, largeur: 400, polices: POLICES_SERVEUR }))
      for (const e of ecrases) {
        const bloc = html.split(`data-element="${e.id}"`)[1]!
        const [, w, h] = bloc.match(/<svg width="([\d.]+)" height="([\d.]+)"/)!
        expect(Number(w) / Number(h), `${m.id}/${f}/${e.id}`).toBeCloseTo(e.dessin!.vbW / e.dessin!.vbH, 2)
        vus++
      }
    }
    expect(vus, "des vagues et des grilles de points sont bien passées").toBeGreaterThan(20)
  }, 120_000)
})
