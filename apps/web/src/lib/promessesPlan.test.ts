import { describe, it, expect } from "vitest"
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { PLANS, PLAN_COMPARISON, getPlan, MODELES_GRATUITS, MODELES_TOTAL } from "./plans"

// Le plan gratuit annonçait TROIS choses différentes sur la même page d'accueil :
// « Un QR code dynamique », « 1 QR statique permanent + 2 dynamiques » dans la
// FAQ, et « 3 statiques + 2 dyn./mois » dans le tableau comparatif. Un seul de
// ces trois textes était juste. Un visiteur qui lit la page en entier voit la
// contradiction avant même de créer un compte.
//
// Depuis la fusion des deux abonnements, le gratuit donnait 3 QR autonomes dont
// 1 modifiable après impression. Depuis le 18 nov., les QR vers un lien sont
// ILLIMITÉS pour tous (limits.qr = null) ; seul le modifiable reste compté.
// L'accueil n'est plus un seul fichier : ses sections sont chargées à part pour
// alléger le premier affichage. On les lit toutes — une promesse fausse ment autant
// depuis un fichier de section que depuis la page.
const dossierSections = join(__dirname, "../app/homeSections")
const accueil = [
  readFileSync(join(__dirname, "../app/HomeClient.tsx"), "utf8"),
  ...readdirSync(dossierSections).sort().map(f => readFileSync(join(dossierSections, f), "utf8")),
  // Les arguments des cartes (accueil ET /upgrade) vivent ici depuis le 30 déc.
  readFileSync(join(__dirname, "argumentsDesFormules.ts"), "utf8"),
].join("\n")
const contact = readFileSync(join(__dirname, "../app/contact/page.tsx"), "utf8")
const generateur = readFileSync(join(__dirname, "../app/generateur-qr-code/GeneratorClient.tsx"), "utf8")

// Relevé du 4 septembre : trois textes mentaient encore, hors du périmètre de ce
// test. Il les couvre désormais.
describe("les promesses fausses relevées le 4 septembre ne reviennent pas", () => {
  it("l'accueil n'annonce ni « vues par mois » ni quota de vues avec alerte", () => {
    expect(accueil).not.toMatch(/\d+ vues par mois/)
    expect(accueil).not.toMatch(/quota de vues/)
    expect(accueil).not.toMatch(/prévenons par email à 80/)
  })
  it("l'accueil lit le plan gratuit dans plans.ts, pas dans une phrase figée", () => {
    expect(accueil).toContain("${PLANS_DEF.free.limits.pages} page")
    expect(accueil).toContain("sans limite de durée, dont ${PLANS_DEF.free.limits.dyn} modifiable")
  })
  it("Contact ne connaît plus « Free », « 200 vues/mois » ni « 2 QR dynamiques/mois »", () => {
    expect(contact).not.toMatch(/plan Free/)
    expect(contact).not.toMatch(/vues\/mois/)
    expect(contact).not.toMatch(/dynamiques\/mois/)
    expect(contact).toContain("sans limite de durée, dont ${PLANS.free.limits.dyn} modifiable")
    // `null` interpolé s'afficherait « null QR codes » : la limite ne s'imprime plus.
    expect(contact).not.toContain("limits.qr}")
  })
  it("les noms de plans viennent de plans.ts sur l'accueil (plus de « Pro » / « Business » en dur)", () => {
    expect(accueil).not.toMatch(/dès le plan Pro\)/)
    expect(accueil).not.toContain('cta: "Choisir Pro"')
    expect(accueil).not.toContain('cta: "Choisir Business"')
  })
  it("les générateurs n'exigent plus un « compte gratuit » qu'ils n'exigent pas", () => {
    for (const f of ["generateur-qr-code", "generateur-qr-code-wifi"]) {
      const page = readFileSync(join(__dirname, `../app/${f}/page.tsx`), "utf8")
      expect(page, f).not.toMatch(/[Cc]ompte gratuit/)
      expect(page, f).toMatch(/[Ss]ans compte/)
    }
  })
  it("le générateur ne ressuscite pas un essai « 30 j (2/mois) »", () => {
    expect(generateur).not.toMatch(/30 ?j/)
    expect(generateur).not.toMatch(/2\/mois/)
  })
})

describe("le plan gratuit annonce partout ce que la source de vérité contient", () => {
  const free = getPlan("free")

  it("la source de vérité : QR vers un lien illimités, pour tous", () => {
    for (const p of Object.values(PLANS)) expect(p.limits.qr, p.label).toBeNull()
    expect(free.limits.pages).toBe(1)
    // Une limite de vues sur un QR IMPRIMÉ, c'est promettre au commerçant que son
    // sticker s'arrêtera s'il marche trop bien. Aucun plan n'en a plus.
    for (const p of Object.values(PLANS)) expect(p.limits.views, p.label).toBeNull()
  })

  it("la FAQ ne dit plus « 1 QR statique »", () => {
    expect(accueil, "la FAQ contredit limits.qr (illimité)").not.toMatch(/1 QR statique permanent/)
    expect(accueil, "plus aucun plafond de QR de lien en dur").not.toMatch(/\b3 QR codes?, dont/)
  })

  it("la carte de l'accueil annonce le même nombre que le tableau comparatif", () => {
    const ligneQr = PLAN_COMPARISON.find(l => l.feature === "QR vers un lien")
    expect(ligneQr?.free).toBe("Illimités")
    expect(accueil, "la carte gratuite doit dire « illimités »").toMatch(/QR vers un lien : illimités, dont 1 modifiable/)
  })

  it("l'accueil ne promet plus d'essai mensuel de QR dynamique", () => {
    // « 3 QR statiques permanents + 2 dynamiques / mois » sur la carte, et la même
    // promesse dans la FAQ : deux endroits à corriger, donc deux endroits surveillés.
    expect(accueil).not.toMatch(/2 dynamiques ?\/ ?mois/)
    expect(accueil).not.toMatch(/essai de 30 jours par lien/)
  })

  it("le sous-quota de QR modifiables est annoncé, et vaut 1", () => {
    expect(free.limits.dyn).toBe(1)
    const ligne = PLAN_COMPARISON.find(l => l.feature.includes("modifiables après impression"))
    expect(ligne?.free).toBe("1")
  })

  it("plus aucun plan ne promet un essai PAR LIEN ni une limite mensuelle", () => {
    // L'essai par lien tuait un QR déjà collé sur une table. Il n'existe plus :
    // aucune promesse de plan ne doit continuer à en parler.
    for (const p of Object.values(PLANS)) {
      const texte = JSON.stringify(p.features) + JSON.stringify(p.perks)
      // « expiration d'un lien » est une FONCTION vendue (on la programme soi-même),
      // pas une promesse d'essai qui s'éteint. On ne traque que les essais.
      expect(texte, `${p.label} promet encore un essai par lien`).not.toMatch(/essai|dyn\./i)
      expect(texte, `${p.label} annonce une limite mensuelle de vues`).not.toMatch(/vues ?\/ ?mois|vues par mois/i)
    }
  })

  it("U1 (23 nov.) : la durée de la page gratuite est dite partout où le gratuit se vend", async () => {
    // Cette garde interdisait « 30 j » : elle verrouillait le silence pendant que
    // lib/essaiGratuit mettait la page en pause au 31ᵉ jour, et que /upgrade
    // affichait « sans durée ». Décision du propriétaire : annoncer les 30 jours.
    const { DUREE_ESSAI_JOURS } = await import("./essaiGratuit")
    const duree = `${DUREE_ESSAI_JOURS} jours`
    const gratuit = JSON.stringify(PLANS.free.features) + JSON.stringify(PLANS.free.perks) + PLANS.free.description
    expect(gratuit.replace(/\$\{DUREE_ESSAI_JOURS\}/g, String(DUREE_ESSAI_JOURS))).toContain(duree)
    const lire = (p: string) => readFileSync(join(__dirname, p), "utf8")
    const upgrade = lire("../app/upgrade/page.tsx")
    expect(upgrade).not.toMatch(/sans durée/)
    for (const [nom, src] of [
      ["upgrade", upgrade],
      ["bars-et-restaurants", lire("../app/bars-et-restaurants/page.tsx")],
      ["FAQ de l'accueil", lire("../app/homeSections/faqData.ts")],
      ["FAQ contact", contact],
      // Le pied de page des pages publiques n'y est plus (29 déc. 2026) : il ne
      // vend plus rien, il dit « Créé avec QRowg · Créer la vôtre » et mène à
      // l'inscription, qui, elle, dit la durée.
      ["CGU", lire("../app/terms/page.tsx")],
    ] as const) {
      expect(src, `${nom} doit dire la durée de la page gratuite`).toContain("DUREE_ESSAI_JOURS")
    }
  })

  it("aucune annonce ne promet un QR dynamique permanent en gratuit", () => {
    // Les dynamiques du plan gratuit sont mensuels, avec un essai par lien :
    // les présenter comme acquis est la promesse la plus coûteuse à tenir.
    expect(accueil).not.toMatch(/Un QR code dynamique prêt à imprimer/)
  })

  it("le nombre de modèles gratuits annoncé correspond au catalogue", () => {
    const texte = JSON.stringify(free.features) + JSON.stringify(free.perks)
    expect(texte, "l'ancien « 6 templates gratuits » sous-estimait de plus de quatre fois").not.toMatch(/6 templates/)
    // Le décompte vit dans le tableau comparatif, pas dans la carte — et il n'est
    // plus écrit à la main : « 27 gratuits » datait d'un catalogue de 27 modèles,
    // il y en a maintenant 40 sur 48. Le chiffre est recompté sur les deux
    // sources par lib/droitsCoherents.test.ts ; ici on vérifie qu'il est LU.
    const ligne = PLAN_COMPARISON.find(l => l.feature === "Modèles")
    expect(ligne?.free).toBe(`${MODELES_GRATUITS} sur ${MODELES_TOTAL}`)
    expect(MODELES_GRATUITS).toBeLessThan(MODELES_TOTAL)
  })
})

describe("l'essai de 7 jours n'est annoncé qu'à qui en a un", () => {
  const webhook = readFileSync(join(__dirname, "../app/api/webhooks/stripe/route.ts"), "utf8")
  const checkout = readFileSync(join(__dirname, "../app/api/stripe/checkout/route.ts"), "utf8")

  it("aucun plan n'ouvre d'essai à la commande", () => {
    // L'essai de 7 jours appartenait au palier « Starter », retiré. Il n'est pas
    // remplacé : le plan GRATUIT est l'essai — une page réelle offerte 30 jours, sans
    // carte. Deux chemins gratuits en parallèle n'auraient servi qu'à embrouiller.
    expect(checkout, "un essai subsiste dans le tunnel de paiement").not.toMatch(/trial_period_days/)
  })

  it("l'email d'abonnement suit la même règle", () => {
    // Sinon un client Pro qui paie immédiatement reçoit « votre essai gratuit
    // de 7 jours vient de commencer ».
    expect(webhook, "trialDays: 7 posé pour tous les plans").not.toMatch(/trialDays: 7\b/)
    expect(webhook).toMatch(/trialDays: 0/)
  })
})

describe("les plans restent cohérents entre eux", () => {
  it("chaque plan comparé existe vraiment", () => {
    for (const p of ["free", "pro", "business"] as const) {
      expect(PLANS[p], `plan ${p} absent`).toBeTruthy()
    }
  })
})


describe("plus aucune page ne promet un essai de 7 jours", () => {
  // Il appartenait au palier « Starter », retiré. Le laisser écrit, c'est faire
  // payer quelqu'un qui croyait essayer.
  it("ni la page des plans, ni l'accueil", () => {
    for (const [nom, src] of [["app/upgrade/page.tsx", readFileSync(join(__dirname, "../app/upgrade/page.tsx"), "utf8")], ["l'accueil", accueil]] as const) {
      expect(src, `${nom} promet encore un essai`).not.toMatch(/essai gratuit/i)
    }
  })
})

// Relevé du 4 septembre, suite : les plans s'appelaient « Pro » et « Business »
// dans les textes alors que plans.ts les nomme « Établissement » et « Multi-sites » ;
// les statistiques détaillées étaient « dans tous les plans » ; les guides disaient
// que le QR dynamique « nécessite un abonnement » ; Exemples promettait « tous les
// templates inclus » ; Fonctionnalités inventait « 5 styles visuels ».
describe("les libellés de plans viennent de plans.ts, partout", () => {
  const fichiers = {
    accueil,
    fonctionnalites: readFileSync(join(__dirname, "../app/features/page.tsx"), "utf8"),
    exemples: readFileSync(join(__dirname, "../app/examples/page.tsx"), "utf8"),
    offres: readFileSync(join(__dirname, "../app/upgrade/page.tsx"), "utf8"),
  }

  // Un « Pro » ou « Business » lu par l'utilisateur : dans du texte JSX (entre > et <),
  // dans une chaîne affichée (text=, label:, tag:, plan:) — pas dans un identifiant.
  const visible = (src: string) => [...src.matchAll(/(>[^<{\n]*\b(Pro|Business)\b[^<{\n]*<)|((text|label|tag|plan|cta|sub)\s*[:=]\s*"[^"\n]*\b(Pro|Business)\b[^"\n]*")/g)]
    .map(m => m[0]).filter(t => !/Freelance Pro|Fraunces/.test(t))

  for (const [nom, src] of Object.entries(fichiers)) {
    it(`${nom} n'écrit plus « Pro » ni « Business » en dur`, () => {
      expect(visible(src)).toEqual([])
    })
  }

  it("les noms réels sont bien Établissement et Multi-sites", () => {
    expect(PLANS.pro.label).toBe("Établissement")
    expect(PLANS.business.label).toBe("Multi-sites")
  })
})

describe("ce que Fonctionnalités et Exemples promettent existe", () => {
  const fonctionnalites = readFileSync(join(__dirname, "../app/features/page.tsx"), "utf8")
  const exemples = readFileSync(join(__dirname, "../app/examples/page.tsx"), "utf8")
  const guides = readFileSync(join(__dirname, "../app/guides/guides.ts"), "utf8")

  it("les statistiques détaillées ne sont plus « dans tous les plans »", () => {
    expect(fonctionnalites).not.toContain("inclus dans tous les plans")
    expect(PLANS.free.caps.dynStatsDetaillees).toBe(false)
    // v980 : le détail par appareil des PAGES est inclus partout ; ce qui attend Établissement, ce sont les QR vers un lien (caps.dynStatsDetaillees).
    expect(fonctionnalites).toContain("Les statistiques des QR vers un lien et les exports viennent avec la formule ${PLANS.pro.label}")
    expect(fonctionnalites).not.toContain("détail par appareil dès")
  })

  it("plus de « 5 styles visuels » inventés ; l'export SVG/PDF est daté du bon plan", () => {
    expect(fonctionnalites).not.toContain("5 styles visuels")
    expect(PLANS.free.caps.exportFormats).toEqual(["png"])
    expect(fonctionnalites).toContain("fichiers pour l'imprimeur (SVG, PDF) avec la formule ${PLANS.pro.label}")
  })

  it("Exemples ne promet aucun plan : elle montre les modèles, pas une offre", () => {
    expect(exemples).not.toContain("Tous les templates inclus")
    // Depuis la refonte du 10 septembre, la page liste les modèles réels et
    // n'affiche plus de pastille de plan — donc rien à sur-promettre.
    expect(exemples).not.toMatch(/plan\s*[:=]/)
    expect(exemples).toContain("PAGE_TEMPLATES")
  })

  it("le guide ne dit plus que le QR dynamique nécessite un abonnement", () => {
    expect(guides).not.toContain("nécessite un abonnement")
    expect(PLANS.free.limits.dyn).toBeGreaterThan(0)
    expect(guides).toContain("${PLANS.free.limits.dyn}")
  })
})

describe("les CGU décrivent la résiliation telle qu'elle se passe", () => {
  const cgu = readFileSync(join(__dirname, "../app/terms/page.tsx"), "utf8")
  it("ni « Free », ni purge à 30 jours qui n'existe pas", () => {
    expect(cgu).not.toContain("passe en Free")
    expect(cgu).not.toContain("conservées 30 jours avant suppression")
    expect(cgu).toContain("passe à la formule {PLANS.free.label}")
    expect(cgu).toContain("{PLANS.free.limits.pages} page active")
  })
})

// Lot v284 : la gratuité illimitée des QR de lien (v283) se DIT là où arrivent
// les visiteurs — le générateur public, meilleure page de recherche du site.
describe("le générateur dit qu'il est illimité, et rien de plus", () => {
  const page = readFileSync(join(__dirname, "../app/generateur-qr-code/page.tsx"), "utf8")
  it("« illimité » au titre, à l'accroche et dans la FAQ", () => {
    expect(page).toContain('title: "Générateur de QR code gratuit et illimité"')
    expect(page).toContain("Gratuit et illimité, sans compte, sans filigrane.")
    expect(page).toContain("Y a-t-il une limite au nombre de QR codes ?")
  })
  it("le modifiable offert vient de plans.ts, jamais d'un chiffre en dur", () => {
    expect(page).toContain("${PLANS.free.limits.dyn} QR modifiable")
    expect(page).not.toMatch(/\b1 QR modifiable/)
  })
  it("et la promesse est vraie : aucun plan ne borne plus les QR de lien", () => {
    for (const p of Object.values(PLANS)) expect(p.limits.qr, p.label).toBeNull()
  })
})
