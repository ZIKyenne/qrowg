import { describe, it, expect } from "vitest"
import { faitsDeLaPage, fermetureDuBloc, reouvertureApres, horairesDuBloc } from "./faits"
import { comparer, soireesPendant } from "./changements"
import { dateDeSoiree, apparier, soireesDeLaPage } from "./soirees"
import { appliquerChangement, resoudreConflit, supportsApresVersion, projetTermine, nomDeFichier, baseDuNom, type Projet } from "./projets"
import { identiteDeLaPage, texteLisible } from "./identite"
import { ajuster, composer, controlesDeScene, FORMATS } from "./scene"
import { MODELES, sceneDuProjet, periodeEcrite, legende, changerDeModele, modele, faitValide } from "./modeles"
import { declenchement, decisionEnvoi, preferencesLues, estPilote } from "./preferences"
import { avecFermeture } from "@/app/dashboard/builder/shared-renderer/models/fermetureDuCommerce"

// Mardi 1er décembre 2026, 10 h à Paris.
const NOW = new Date("2026-12-01T09:00:00Z")
// Les horaires du Red Fish, tels que la page publique les porte (relevé du 7 déc.).
const HORAIRES_RED_FISH = { mode: "Jour par jour", mon: "❌", tue: "11h - 00h00", wed: "11h - 00h00", thu: "11h - 00h00", fri: "11h - 2h00", sat: "10h - 2h00", sun: "11h - 22h00", exception: "" }
const bloc = (content: Record<string, any>, extra: Record<string, any> = {}) => ({ id: "h1", type: "opening_hours", content, is_visible: true, position: 1, ...extra })
const pageAvec = (exception: string) => [bloc({ ...HORAIRES_RED_FISH, exception })]

describe("faits — ce que la page publique dit", () => {
  it("lit la fermeture écrite par Ma carte (aller-retour avec fermetureDuCommerce)", () => {
    const r = avecFermeture(HORAIRES_RED_FISH, "2026-12-24", "2026-12-26", NOW)
    expect(r.ok).toBe(true)
    const f = fermetureDuBloc((r as any).content, NOW)
    expect(f).toMatchObject({ debut: "2026-12-24", fin: "2026-12-26" })
  })

  it("réouverture = premier jour OUVERT après la fermeture, d'après les horaires", () => {
    // Fermé du jeu. 24 au sam. 26 → dimanche 27 ouvert.
    expect(fermetureDuBloc({ ...HORAIRES_RED_FISH, exception: "Fermé du 24 au 26 décembre" }, NOW)?.reouverture).toBe("2026-12-27")
    // Fermé jusqu'au dimanche 27 → le lundi est fermé (❌) → mardi 29.
    expect(fermetureDuBloc({ ...HORAIRES_RED_FISH, exception: "Fermé du 24 au 27 décembre" }, NOW)?.reouverture).toBe("2026-12-29")
  })

  it("sans horaires lisibles, la réouverture reste inconnue (rien n'est inventé)", () => {
    expect(fermetureDuBloc({ exception: "Fermé du 24 au 26 décembre" }, NOW)?.reouverture).toBeNull()
    expect(reouvertureApres(new Date(Date.UTC(2026, 11, 26)), null)).toBeNull()
  })

  it("un texte de congés sans date n'est pas une fermeture ; une fermeture passée non plus", () => {
    expect(fermetureDuBloc({ exception: "Fermé quelques jours cet hiver" }, NOW)).toBeNull()
    expect(fermetureDuBloc({ exception: "Fermé du 1er au 15 août" }, NOW)).toBeNull()
  })

  it("un bloc d'horaires masqué ne compte pas", () => {
    expect(faitsDeLaPage([bloc({ exception: "Fermé le 24 décembre" }, { is_visible: false })], NOW).fermeture).toBeNull()
  })

  it("les horaires du Red Fish : lundi fermé, les autres jours ouverts", () => {
    const h = horairesDuBloc(HORAIRES_RED_FISH)!
    expect(h.jours[1]).toMatchObject({ texte: "❌", ouvert: false })
    expect(h.jours[5].ouvert).toBe(true)
  })
})

describe("changements — ce qu'une publication change pour les clients", () => {
  const f0 = faitsDeLaPage(pageAvec(""), NOW)
  const f1 = faitsDeLaPage(pageAvec("Fermé du 24 au 26 décembre"), NOW)

  it("première observation : la photo est prise, AUCUN changement produit", () => {
    const c = comparer(null, f1, 1, "2026-12-01")
    expect(c.premiere).toBe(true)
    expect(c.changements).toEqual([])
    expect(c.faits.fermeture?.cle).toBeTruthy()
  })

  it("fermeture ajoutée → un changement « ajout » avec une clé stable", () => {
    const base = comparer(null, f0, 1, "2026-12-01").faits
    const c = comparer(base, f1, 2, "2026-12-01")
    expect(c.changements).toHaveLength(1)
    expect(c.changements[0]).toMatchObject({ usage: "fermeture", genre: "ajout" })
  })

  it("correction de date : LA MÊME fermeture (même clé), genre « modification »", () => {
    const base = comparer(null, f0, 1, "2026-12-01").faits
    const r2 = comparer(base, f1, 2, "2026-12-01")
    const f2 = faitsDeLaPage(pageAvec("Fermé du 24 au 28 décembre"), NOW)
    const r3 = comparer(r2.faits, f2, 3, "2026-12-01")
    expect(r3.changements).toHaveLength(1)
    expect(r3.changements[0]).toMatchObject({ genre: "modification", cle: r2.faits.fermeture!.cle })
    expect(r3.changements[0].champs).toContain("fin")
  })

  it("texte retouché sans changer les dates (ponctuation) : rien", () => {
    const base = comparer(null, f1, 1, "2026-12-01").faits
    const f2 = faitsDeLaPage(pageAvec("Fermé du 24 au 26 décembre !"), NOW)
    expect(comparer(base, f2, 2, "2026-12-01").changements).toEqual([])
  })

  it("fermeture retirée → « suppression » ; fermeture terminée → rien", () => {
    const base = comparer(null, f1, 1, "2026-12-01").faits
    expect(comparer(base, f0, 2, "2026-12-01").changements[0]).toMatchObject({ genre: "suppression" })
    expect(comparer(base, f0, 2, "2026-12-30").changements).toEqual([])
  })

  it("une soirée qui tombe pendant la fermeture est signalée", () => {
    const blocs = [...pageAvec("Fermé du 24 au 26 décembre"), { id: "t1", type: "timeline", position: 2, is_visible: true, content: { e1_date: "25 décembre", e1_title: "Soirée de Noël" } }]
    const f = faitsDeLaPage(blocs, NOW)
    expect(soireesPendant(f.fermeture!, f.soirees).map(s => s.titre)).toEqual(["Soirée de Noël"])
  })
})

describe("soirées — lues sans deviner", () => {
  const auj = new Date(Date.UTC(2026, 11, 1))
  it("« 19 novembre » sans année : l'occurrence à venir, sauf passée de peu", () => {
    expect(dateDeSoiree("19 décembre", auj)?.date).toBe("2026-12-19")
    expect(dateDeSoiree("28 novembre", auj)?.date).toBe("2026-11-28")
    expect(dateDeSoiree("5 janvier", auj)?.date).toBe("2027-01-05")
    expect(dateDeSoiree("ce vendredi", auj)).toBeNull()
  })

  it("la timeline du Red Fish : texte libre → certitude « lue », à confirmer", () => {
    const s = soireesDeLaPage([{ id: "t", type: "timeline", content: { e1_date: "19 décembre ", e1_title: "Beaujolais Nouveau", e1_icon: "🍷" } }], NOW)
    expect(s[0]).toMatchObject({ titre: "Beaujolais Nouveau", date: "2026-12-19", certitude: "lue" })
  })

  it("corriger la date de la 2e soirée garde son identité ; la 1re est intacte", () => {
    const av = apparier([], [
      { blocId: "t", rang: 1, titre: "Années 80", date: "2026-12-05" } as any,
      { blocId: "t", rang: 2, titre: "Karaoké", date: "2026-12-12" } as any,
    ], 1)
    const ap = apparier(av, [
      { blocId: "t", rang: 1, titre: "Années 80", date: "2026-12-05" } as any,
      { blocId: "t", rang: 2, titre: "Karaoké", date: "2026-12-13" } as any,
    ], 2)
    expect(ap.map(s => s.cle)).toEqual(av.map(s => s.cle))
  })
})

const ID = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [{ type: "profile", content: { name: "The Red Fish" } }])

describe("projets — la vie d'une création", () => {
  const base = comparer(null, faitsDeLaPage(pageAvec(""), NOW), 1, "2026-12-01").faits
  const r2 = comparer(base, faitsDeLaPage(pageAvec("Fermé du 24 au 26 décembre"), NOW), 2, "2026-12-01")
  const m = { id: "encadree-fermeture", version: 1 }
  const cree = appliquerChangement(null, r2.changements[0], 2, ID, m)
  const projet = (cree as any).projet as Projet

  it("un ajout crée le projet avec les faits de la page et l'identité du commerce", () => {
    expect(cree.action).toBe("creer")
    expect(projet.faits).toMatchObject({ debut: "2026-12-24", fin: "2026-12-26", reouverture: "2026-12-27", nom: "The Red Fish" })
  })

  it("correction de date publiée : faits actualisés, retouches de composition GARDÉES, version +1", () => {
    const retouche = { ...projet, retouches: { story: { periode: { dy: 0.05 } } } }
    const r3 = comparer(r2.faits, faitsDeLaPage(pageAvec("Fermé du 24 au 28 décembre"), NOW), 3, "2026-12-01")
    const d = appliquerChangement(retouche, r3.changements[0], 3, ID, m)
    expect(d.action).toBe("maj")
    const p = (d as any).projet as Projet
    expect(p.faits.fin).toBe("2026-12-28")
    expect(p.retouches.story?.periode).toEqual({ dy: 0.05 })
    expect(p.version).toBe(2)
  })

  it("une révision obsolète (traitée en retard) ne touche à rien", () => {
    const recent = { ...projet, revision_source: 5 }
    expect(appliquerChangement(recent, r2.changements[0], 4, ID, m)).toEqual({ action: "ignorer", raison: "obsolete" })
  })

  it("fait corrigé au Studio ET changé par le site → conflit, les deux valeurs montrées", () => {
    const corrige = { ...projet, faits: { ...projet.faits, fin: "2026-12-27" } }
    const r3 = comparer(r2.faits, faitsDeLaPage(pageAvec("Fermé du 24 au 28 décembre"), NOW), 3, "2026-12-01")
    const p = (appliquerChangement(corrige, r3.changements[0], 3, ID, m) as any).projet as Projet
    expect(p.etat).toBe("conflit")
    expect(p.conflits).toContainEqual({ champ: "fin", studio: "2026-12-27", site: "2026-12-28" })
    expect(p.faits.fin).toBe("2026-12-27") // la retouche n'est pas écrasée
    const tranche = resoudreConflit(p, "fin", "site")
    expect(tranche).toMatchObject({ etat: "pret", conflits: [] })
    expect(tranche.faits.fin).toBe("2026-12-28")
  })

  it("fermeture retirée de la page : le projet est marqué, rien n'est annoncé d'office", () => {
    const d = appliquerChangement(projet, { usage: "fermeture", cle: projet.source_cle, genre: "suppression", avant: null, apres: null, champs: [] }, 3, ID, m)
    expect((d as any).projet.etat).toBe("source_annulee")
  })

  it("support publié + nouvelle version → « à relire », jamais modifié ; terminé quand tout est traité", () => {
    const s = supportsApresVersion([{ support: "story", statut: "publie", version_publiee: 1, a_relire: false }, { support: "affiche", statut: "a_faire", version_publiee: null, a_relire: false }], 2)
    expect(s[0]).toMatchObject({ statut: "publie", version_publiee: 1, a_relire: true })
    expect(projetTermine(s)).toBe(false)
    expect(projetTermine([{ ...s[0] }, { ...s[1], statut: "ecarte" }])).toBe(true)
  })

  it("noms de fichiers lisibles, versionnés", () => {
    expect(nomDeFichier(baseDuNom(projet), "story", 2, "png")).toBe("fermeture-24-decembre-story-v2.png")
    expect(nomDeFichier("Années 80-90", "rappel", 2, "png")).toBe("annees-80-90-story-rappel-v2.png")
    expect(nomDeFichier(baseDuNom(projet), "a4", 1, "pdf")).toBe("fermeture-24-decembre-affiche-a4-v1.pdf")
  })
})

describe("modèles et scène — une seule définition de rendu", () => {
  const faits = { surtitre: "Fermeture exceptionnelle", debut: "2026-12-24", fin: "2027-01-02", reouverture: "", message: "", nom: "The Red Fish", adresse: "12 rue du Port, 51100 Reims", instagram: "@theredfish" }

  it("dates en toutes lettres, sans réouverture quand elle est inconnue", () => {
    expect(periodeEcrite("2026-12-24", "2026-12-24")).toBe("Jeudi 24 décembre")
    expect(periodeEcrite("2026-12-24", "2026-12-26")).toBe("Du jeudi 24 au samedi 26 décembre")
    expect(periodeEcrite("2026-12-24", "2027-01-02")).toBe("Du jeudi 24 décembre au samedi 2 janvier")
    for (const m of MODELES.filter(x => x.usage === "fermeture")) for (const f of m.formats) {
      const s = sceneDuProjet(m, f, faits, ID)
      expect(s.elements.find(e => e.id === "reouverture"), `${m.id}/${f}`).toBeUndefined()
    }
    expect(legende("fermeture", faits)).not.toMatch(/Réouverture/)
    expect(legende("fermeture", { ...faits, reouverture: "2027-01-03" })).toMatch(/Réouverture dimanche 3 janvier/)
  })

  it("titre long, densité maximale : tout tient sans sortir du cadre ni passer sous l'interface Instagram", () => {
    const dense = { ...faits, reouverture: "2027-01-05", surtitre: "Fermeture exceptionnelle pour travaux", message: "Toute l'équipe vous souhaite de très belles fêtes de fin d'année et vous retrouve avec une nouvelle carte !", nom: "Le Comptoir des Amis de la Place du Marché" }
    for (const m of MODELES.filter(x => x.usage === "fermeture")) for (const f of m.formats) {
      const s = sceneDuProjet(m, f, dense, ID)
      const bloquants = controlesDeScene(s).filter(a => a.niveau === "bloquant" || f === "story")
      expect(bloquants, `${m.id}/${f}`).toEqual([])
    }
  })

  it("un texte démesuré est réduit, puis coupé et SIGNALÉ — jamais débordant en silence", () => {
    const r = ajuster("x ".repeat(400), 400, 100, 60, 2, "sans", false)
    expect(r.deborde).toBe(true)
    expect(r.lignes.length).toBeLessThanOrEqual(2)
    const s = composer("story", [{ id: "t", libelle: "Titre", genre: "texte", texte: "mot ".repeat(300), x: 0.1, y: 0.4, w: 0.8, h: 0.1, taille: 0.08, lignes: 2 }], {}, ID)
    expect(controlesDeScene(s)[0]).toMatchObject({ niveau: "bloquant" })
  })

  it("retouches bornées : un élément masqué disparaît, déplacé il bouge, les faits ne changent pas", () => {
    const m = modele("encadree-fermeture", "fermeture")!
    const s = sceneDuProjet(m, "post", faits, ID, { post: { nom: { masque: true }, periode: { dy: 0.1 } } })
    expect(s.elements.find(e => e.id === "nom")).toBeUndefined()
    const s0 = sceneDuProjet(m, "post", faits, ID)
    expect(s.elements.find(e => e.id === "periode")!.y - s0.elements.find(e => e.id === "periode")!.y).toBeCloseTo(0.1 * FORMATS.post.h, 0)
  })

  it("changer de modèle : faits repris, retouches inconnues listées AVANT confirmation", () => {
    const r = changerDeModele({ story: { cadre: { dx: 0.1 }, periode: { dy: 0.02 } } }, modele("directe-fermeture")!)
    expect(r.retouches).toEqual({ story: { periode: { dy: 0.02 } } })
    expect(r.perdues).toEqual([{ format: "story", element: "cadre" }])
  })

  it("thème illisible : le texte bascule sur noir ou blanc", () => {
    expect(texteLisible("#222222", "#111111")).toBe("#ffffff")
    expect(texteLisible("#F2E8D5", "#0B0B0B")).toBe("#F2E8D5")
    expect(ID.police).toBe("serif")
  })

  it("faits saisis : bornés, dates au bon format, obligatoires refusés vides", () => {
    const m = modele("encadree-fermeture")!
    const c = (id: string) => m.champs.find(x => x.id === id)!
    expect(faitValide(c("debut"), "24/12/2026")).toBeNull()
    expect(faitValide(c("reouverture"), "")).toBe("")
    expect(faitValide(c("nom"), "")).toBeNull()
    expect(faitValide(c("message"), "a".repeat(161))).toBeNull()
  })
})

describe("préférences — quand le Studio agit", () => {
  const p = preferencesLues({ modes: { fermeture: "auto" }, destinataire: "gerant@example.com", destinataire_confirme_le: "2026-12-01", envoi_auto: true })
  it("l'automatique n'existe que pour les comptes du pilote", () => {
    expect(estPilote("u1", "u0, u1")).toBe(true)
    expect(declenchement(p, "fermeture", true)).toBe("preparer")
    expect(declenchement(p, "fermeture", false)).toBe("proposer")
    expect(declenchement(preferencesLues({ modes: { fermeture: "demande" } }), "fermeture", true)).toBe("rien")
    expect(declenchement(preferencesLues(null), "fermeture", true)).toBe("proposer")
  })
  it("l'envoi : destinataire confirmé, interrupteur serveur, réglé à part de la génération", () => {
    expect(decisionEnvoi(p, false, "1")).toEqual({ envoyer: true })
    expect(decisionEnvoi(p, false, undefined)).toMatchObject({ envoyer: false, raison: "envoi_desactive" })
    expect(decisionEnvoi({ ...p, envoiAuto: false }, false, "1")).toMatchObject({ raison: "envoi_manuel" })
    expect(decisionEnvoi({ ...p, envoiAuto: false }, true, "1")).toEqual({ envoyer: true })
    expect(decisionEnvoi({ ...p, destinataireConfirme: false }, true, "1")).toMatchObject({ raison: "non_confirme" })
  })
})

describe("P2 — « Appliquer aussi au post »", async () => {
  const { appliquerAussiA } = await import("./modeles")
  it("reporte taille, masque, alignement ; garde le placement propre au post", () => {
    const r = { story: { titre: { dx: 0.1, echelle: 1.2, align: "left" as const } }, post: { titre: { dy: 0.05 } } }
    expect(appliquerAussiA(r, "story", "post", "titre", ["titre"])).toEqual({ story: r.story, post: { titre: { dy: 0.05, echelle: 1.2, align: "left" } } })
    expect(appliquerAussiA(r, "story", "post", "titre", ["prix"])).toBeNull()
    expect(appliquerAussiA(r, "story", "story", "titre", ["titre"])).toBeNull()
    // Seulement échelle et alignement : un masque ou un cadrage ne se reporte pas.
    expect(appliquerAussiA({ story: { titre: { masque: true, dx: 0.2 } } }, "story", "post", "titre", ["titre"])).toBeNull()
    expect(appliquerAussiA(r, "post", "story", "absent", ["absent"])).toBeNull()
  })
})

describe("le logo vient de la page, et de nulle part ailleurs (v514)", () => {
  it("l'image de profil hébergée chez QRowg devient le logo ; une adresse d'ailleurs, un format non rendu ou rien : pas de logo", async () => {
    const { logoDeLaPage, identiteDeLaPage } = await import("./identite")
    const avant = process.env.NEXT_PUBLIC_SUPABASE_URL
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://exemple.supabase.co"
    try {
      const bon = "https://exemple.supabase.co/storage/v1/object/public/page-assets/u/logo.png"
      expect(logoDeLaPage(bon)).toBe(bon)
      expect(identiteDeLaPage({ title: "Bar" }, [{ type: "profile", content: { name: "Bar", avatar: bon } }]).logo).toBe(bon)
      for (const mauvais of ["https://ailleurs.example/logo.png", "https://exemple.supabase.co/storage/v1/object/public/page-assets/u/logo.webp", "https://exemple.supabase.co/storage/v1/object/public/page-assets/../secret.png", "", null, 12]) expect(logoDeLaPage(mauvais), String(mauvais)).toBe("")
      expect(identiteDeLaPage({ title: "Bar" }, [{ type: "profile", content: { name: "Bar" } }]).logo).toBe("")
    } finally {
      if (avant === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL
      else process.env.NEXT_PUBLIC_SUPABASE_URL = avant
    }
  })
})
