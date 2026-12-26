// Le registre des modules que personne n'appelle — et pourquoi chacun reste.
//
// Ce banc fait deux choses. Il joue le moteur sur des cas construits, pièges
// compris ; puis il l'applique au dépôt et exige que CHAQUE module sans
// appelant soit déclaré ci-dessous, avec son état, sa raison et sa date.
//
// La règle vient de [[portesDuProduit]] : un état « planifié » est permis, mais
// il doit être écrit, daté et justifié. Ce qui n'est pas permis, c'est le
// silence — c'est lui qui a laissé cinq moteurs purs attendre un écran supprimé
// en v276, et une garde veiller sur les libellés d'un fichier que plus personne
// ne lisait.
//
// Une déclaration PÉRIMÉE fait rougir aussi : un module redevenu vivant ne doit
// pas rester inscrit comme orphelin.

import { describe, it, expect } from "vitest"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import {
  clesDUnModule, estUnBanc, estUnPointDEntree, finsDuSpecifier, recenserLesModules, specifiersImportes,
  type FichierSource,
} from "./moduleQuiSert"

// ── Le moteur, sur des cas construits ─────────────────────────────────────

describe("ce qu'un import désigne vraiment", () => {
  it("lit les quatre façons d'importer, et ignore les paquets du dehors", () => {
    const s = specifiersImportes(`
      import { a } from "./voisin"
      import "@/lib/effetDeBord"
      const x = await import("./tardif")
      const y = require("../plusHaut")
      import React from "react"
      import { z } from "@sentry/node"
    `)
    expect(s).toEqual(["./voisin", "@/lib/effetDeBord", "./tardif", "../plusHaut"])
  })

  it("un index s'importe par son dossier — le piège qui déclarait 87 blocs morts", () => {
    expect(clesDUnModule("app/blocks/about/index.tsx")).toContain("about")
    expect(clesDUnModule("app/blocks/about/index.tsx")).toContain("about/index")
  })

  it("un specifier peut porter son extension — l'autre piège", () => {
    expect(clesDUnModule("lib/hotesDeCadre.mjs")).toContain("hotesDeCadre.mjs")
    expect(clesDUnModule("lib/hotesDeCadre.mjs")).toContain("hotesDeCadre")
  })

  it("et les deux côtés de la comparaison normalisent, chacun pour soi", () => {
    // Les clés du module ET les fins de specifier portent les deux formes. Sans
    // jouer les deux séparément, retirer la normalisation d'UN côté laisse la
    // suite verte — l'autre côté rattrape. Trouvé par mutation, lot v433.
    expect(finsDuSpecifier("@/lib/hotesDeCadre.mjs")).toContain("hotesDeCadre.mjs")
    expect(finsDuSpecifier("@/lib/hotesDeCadre.mjs"), "sans extension aussi").toContain("hotesDeCadre")
    expect(finsDuSpecifier("./voisin"), "un import sans extension trouve voisin.ts").toContain("voisin")
    expect(finsDuSpecifier("./blocks/about"), "le dossier d'un index").toContain("blocks/about")
    expect(finsDuSpecifier("../../lib/x"), "les remontées ne comptent pas comme segments").toEqual(["x", "lib/x"])
  })

  it("les bancs et le harnais ne sont pas le produit", () => {
    expect(estUnBanc("lib/x.test.ts")).toBe(true)
    expect(estUnBanc("lib/x.test-aide.tsx")).toBe(true)
    expect(estUnBanc("app/e2e-harness/blocks/page.tsx")).toBe(true)
    expect(estUnBanc("e2e/galerie.spec.ts")).toBe(true)
    expect(estUnBanc("lib/x.ts")).toBe(false)
  })

  it("et ce que le routeur monte lui-même n'attend aucun import", () => {
    for (const f of ["app/x/page.tsx", "app/x/route.ts", "app/layout.tsx", "app/sitemap.ts", "middleware.ts"]) {
      expect(estUnPointDEntree(f), f).toBe(true)
    }
    expect(estUnPointDEntree("lib/pageDeGarde.ts")).toBe(false)
  })
})

describe("le recensement distingue trois sorts", () => {
  const depot: FichierSource[] = [
    { chemin: "app/dashboard/page.tsx", code: 'import { util } from "@/lib/util"' },
    { chemin: "lib/util.ts", code: "export const util = 1" },
    { chemin: "lib/garde.ts", code: "export const garde = 2" },
    { chemin: "lib/garde.test.ts", code: 'import { garde } from "./garde"' },
    { chemin: "lib/personne.ts", code: "export const seul = 3" },
    { chemin: "app/blocks/about/index.tsx", code: "export const About = 4" },
    { chemin: "app/registre.ts", code: 'const A = dynamic(() => import("./blocks/about"))' },
  ]
  const r = recenserLesModules(depot)

  it("appelé par le produit", () => {
    expect(r.appeles).toContain("lib/util.ts")
    expect(r.appeles, "un import dynamique compte comme un appel").toContain("app/blocks/about/index.tsx")
  })

  it("appelé par son seul banc", () => {
    expect(r.bancsSeuls).toEqual(["lib/garde.ts"])
  })

  it("appelé par personne", () => {
    // `app/registre.ts` en fait partie, et c'est exact : dans ce dépôt d'essai,
    // personne ne l'importe non plus. Un recensement qui épargnerait un fichier
    // parce qu'il importe d'autres fichiers ne verrait jamais une branche morte
    // entière — seulement sa feuille.
    expect(r.jamaisImporte).toEqual(["app/registre.ts", "lib/personne.ts"])
  })

  it("un fichier dont une garde lit la SOURCE n'est pas un orphelin muet", () => {
    const avecGarde = recenserLesModules([
      { chemin: "app/retire.tsx", code: "export const Retire = 1" },
      { chemin: "app/accueil.test.ts", code: 'const s = lire("app/retire.tsx")' },
    ])
    expect(avecGarde.jamaisImporte).toEqual(["app/retire.tsx"])
    expect(avecGarde.lusParUneGarde, "la garde qui s'appuie dessus est signalée").toEqual(["app/retire.tsx"])
  })

  it("et le banc lui-même n'est jamais recensé comme module", () => {
    expect([...r.appeles, ...r.bancsSeuls, ...r.jamaisImporte]).not.toContain("lib/garde.test.ts")
  })
})

// ── Le registre, appliqué au dépôt ────────────────────────────────────────

const SRC = join(__dirname, "..")

function depotEntier(): FichierSource[] {
  const out: FichierSource[] = []
  const marcher = (d: string) => {
    for (const n of readdirSync(d).sort()) {
      const p = join(d, n)
      if (statSync(p).isDirectory()) { if (n !== "node_modules") marcher(p) }
      else if (/\.[cm]?[jt]sx?$/.test(n)) {
        out.push({ chemin: p.slice(SRC.length + 1).replace(/\\/g, "/"), code: readFileSync(p, "utf8") })
      }
    }
  }
  marcher(SRC)
  return out
}

type Etat =
  /** Une garde, un banc ou une aide de banc : son seul appelant EST un test, par construction. */
  | "garde"
  /** Prouvé derrière le harnais e2e, pas encore monté dans l'écran. */
  | "derriere-le-harnais"
  /** Retiré du produit exprès, gardé comme pièce à conviction. */
  | "retire-expres"
  /** Construit, pas branché, et la décision de brancher appartient au propriétaire. */
  | "attend-une-decision"

const DECLARES: Record<string, { etat: Etat; pourquoi: string; depuis: string }> = {
  // ── Gardes et aides de banc : leur appelant est un test, c'est leur métier ──
  "lib/portesDuProduit.ts": { etat: "garde", pourquoi: "le registre des routes du produit", depuis: "2026-12-01" },
  "lib/styleQuiVise.ts": { etat: "garde", pourquoi: "le registre des sélecteurs CSS portés", depuis: "2026-12-01" },
  "lib/moduleQuiSert.ts": { etat: "garde", pourquoi: "ce registre-ci : le recensement des modules que personne n'appelle", depuis: "2026-12-02" },
  "lib/growth/prospectsFictifs.ts": { etat: "garde", pourquoi: "trois restaurants FICTIFS en domaines .test, pour développer la prospection sans toucher à personne — joués par les routes du harnais growth", depuis: "2026-12-02" },
  "lib/studio/lexique.ts": { etat: "garde", pourquoi: "le lexique du Studio (mots retirés), lu par le banc lexique.test.ts qui les cherche dans l'interface", depuis: "2026-12-26" },
  "lib/accents.ts": { etat: "garde", pourquoi: "comparaison d'accents, utilisée par les bancs de recherche", depuis: "2026-12-02" },
  "app/dashboard/builder/blockContracts.ts": { etat: "garde", pourquoi: "les contrats de blocs, lus par les bancs de rendu", depuis: "2026-12-02" },
  "app/dashboard/builder/blockFixtures.ts": { etat: "garde", pourquoi: "les blocs d'exemple des bancs", depuis: "2026-12-02" },
  "app/dashboard/builder/shared-renderer/blocsActifs.recensement.ts": { etat: "garde", pourquoi: "le recensement des blocs réellement actifs", depuis: "2026-12-02" },
  "app/dashboard/builder/shared-renderer/models/beforeAfterShared.ts": { etat: "garde", pourquoi: "vue partagée avant/après, jouée par les bancs de parité", depuis: "2026-12-02" },

  // ── Derrière le harnais : construit, prouvé, pas monté ─────────────────
  "app/dashboard/builder/FloatingBlockToolbar.tsx": { etat: "derriere-le-harnais", pourquoi: "barre flottante du bloc (C04) — montée dans builder-canvas, pas dans BuilderV4 : la migration demande une QA navigateur", depuis: "2026-12-02" },
  "app/dashboard/builder/ResponsiveCanvas.tsx": { etat: "derriere-le-harnais", pourquoi: "canevas appareil/zoom (C04, vague 4) — même raison : monté dans le harnais, pas dans l'éditeur", depuis: "2026-12-02" },
  "components/templates/TemplateComposer.tsx": { etat: "derriere-le-harnais", pourquoi: "composition de modèles avec aperçu live (T3) — montée dans template-preview, jamais dans la galerie", depuis: "2026-12-02" },

  // ── Retirés exprès, gardés comme pièce à conviction ────────────────────
  "app/homeSectionsRetirees.tsx": { etat: "retire-expres", pourquoi: "les sections retirées de l'accueil ; cinq gardes lisent ce fichier pour vérifier qu'elles ne reviennent pas", depuis: "2026-12-02" },

  // ── Construit, pas branché : la décision appartient au propriétaire ────
  "lib/motion.ts": { etat: "attend-une-decision", pourquoi: "jetons de mouvement : ses durées (120/250 ms) ne correspondent pas aux dominantes du produit (150/200 ms). Aligner l'un sur l'autre change le RESSENTI — décision du propriétaire, mesurée en v430", depuis: "2026-12-01" },
  "lib/growth/allerChercher.ts": { etat: "attend-une-decision", pourquoi: "prospection : attend un vrai site cible et la décision juridique sur le stockage des prospects", depuis: "2026-12-02" },
  "lib/growth/releveDeSite.ts": { etat: "attend-une-decision", pourquoi: "prospection : le relevé de ce qu'un site de commerce montre déjà ; attend la même décision juridique", depuis: "2026-12-02" },
  "lib/growth/scoreProspect.ts": { etat: "attend-une-decision", pourquoi: "prospection : la note donnée à un prospect d'après son relevé ; attend la même décision", depuis: "2026-12-02" },
  "app/dashboard/print-studio/states.ts": { etat: "attend-une-decision", pourquoi: "états de l'atelier v2 (fondation) : l'écran guidé n'en consomme pas encore la machine à états", depuis: "2026-12-02" },
  "app/dashboard/builder/shared-renderer/forms/formCandidates.ts": { etat: "attend-une-decision", pourquoi: "unification des formulaires de blocs — chantier ouvert", depuis: "2026-12-02" },
  "app/dashboard/builder/shared-renderer/forms/leadPayload.ts": { etat: "attend-une-decision", pourquoi: "unification des formulaires : la charge envoyée à /api/leads, pas encore branchée sur les blocs", depuis: "2026-12-02" },
  "app/dashboard/builder/shared-renderer/forms/EditorLeadFormAdapter.tsx": { etat: "attend-une-decision", pourquoi: "unification des formulaires : l'adaptateur éditeur du formulaire de contact, écrit et pas monté", depuis: "2026-12-02" },
}

/**
 * Les pierres tombales : ce qui a été construit, puis retiré, et pourquoi.
 *
 * Elles ne sont pas décoratives. Sans elles, la question « a-t-on déjà écrit
 * l'alignement d'objets ? » n'a pas de réponse — et quelqu'un le réécrit.
 */
const PIERRES_TOMBALES: Record<string, string> = {
  "app/dashboard/qr-codes/uiComplexity.ts": "mode Simple/Expert (critique nº3) — retiré en v433 : l'écran qu'il servait a été supprimé en v276, et la réponse du produit à « montrer moins » est le QR Studio zéro-scroll, pas un interrupteur",
  "app/dashboard/qr-codes/touchGestures.ts": "reconnaissance d'appui long (critique nº8) — retiré en v433 : écrit pour le canevas du studio supprimé ; aucun écran du produit n'a d'appui long",
  "app/dashboard/qr-codes/stackedObjects.ts": "sélecteur d'objets superposés (critique nº10) — retiré en v433 : même canevas, même sort",
  "app/dashboard/qr-codes/mobileContextTools.ts": "barre contextuelle mobile façon Canva — retirée en v433 : le produit a pris la direction « objets, pas outils » (Print Studio v2)",
  "app/dashboard/qr-codes/alignDistribute.ts": "alignement et distribution d'objets — retiré en v433 : il suppose une multi-sélection sur un canevas libre, que le produit n'a pas",
  "app/dashboard/qr-codes/etatsQr.ts": "libellés et couleurs des statuts de QR — retirés en v433 : plus aucun écran ne les lisait (le studio supprimé en v276 était le seul), et un banc gardait consciencieusement leurs libellés. Les écrans actuels écrivent leurs états en clair",
  "app/dashboard/qr-codes/diagnosticQr.ts": "second juge de lisibilité d'un QR — retiré en v432 : qrScannability fait foi, et a hérité de ses richesses",
}

describe("tout module sans appelant est déclaré, ou il fait rougir", () => {
  const r = recenserLesModules(depotEntier())

  it("le dépôt est bien lu — sinon tout ce qui suit est vide", () => {
    expect(r.appeles.length, "des modules appelés").toBeGreaterThan(700)
    expect(r.appeles, "un module manifestement vivant").toContain("lib/ouMeneLeScan.ts")
  })

  it("aucun module sans appelant n'est inconnu du registre", () => {
    const sansAppelant = [...r.bancsSeuls, ...r.jamaisImporte]
    const inconnus = sansAppelant.filter(m => !DECLARES[m])
    expect(inconnus, "à déclarer dans DECLARES (ou à brancher, ou à retirer)").toEqual([])
  })

  it("et aucune déclaration n'est périmée", () => {
    const sansAppelant = new Set([...r.bancsSeuls, ...r.jamaisImporte])
    const perimees = Object.keys(DECLARES).filter(m => !sansAppelant.has(m))
    expect(perimees, "ces modules sont redevenus vivants : retirer leur déclaration").toEqual([])
  })

  it("chaque déclaration dit pourquoi, et depuis quand", () => {
    for (const [m, d] of Object.entries(DECLARES)) {
      expect(d.pourquoi.length, m).toBeGreaterThan(25)
      expect(d.depuis, m).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(Date.parse(d.depuis), m).toBeLessThanOrEqual(Date.now())
    }
  })

  it("une pierre tombale ne désigne jamais un fichier encore là", () => {
    const vivants = new Set([...r.appeles, ...r.bancsSeuls, ...r.jamaisImporte])
    for (const m of Object.keys(PIERRES_TOMBALES)) {
      expect(vivants.has(m), `${m} est revenu : retirer sa pierre tombale`).toBe(false)
      expect(PIERRES_TOMBALES[m].length, m).toBeGreaterThan(40)
    }
  })

  it("ce qui attend une décision est compté, et ce compte ne monte pas", () => {
    // Un « attend une décision » est permis ; une pile qui grossit, non. Ce
    // nombre ne doit que descendre — en branchant, ou en retirant.
    const attente = Object.values(DECLARES).filter(d => d.etat === "attend-une-decision")
    expect(attente.length, "la pile des décisions en attente a grossi").toBeLessThanOrEqual(8)
  })

  it("les fichiers lus par une garde sont dits — un filet s'appuie dessus", () => {
    for (const m of r.lusParUneGarde) {
      expect(DECLARES[m]?.etat, `${m} est lu par une garde : le dire dans sa déclaration`)
        .toMatch(/retire-expres|garde/)
    }
  })
})
