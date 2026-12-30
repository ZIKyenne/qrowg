import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { MODELES_DE_GALERIE } from "../app/dashboard/templates/registreDesModeles"
import { join } from "node:path"
import { PLANS, PLAN_LIST, PLAN_COMPARISON, MODELES_GRATUITS, MODELES_TOTAL, canPrintStudio } from "./plans"
import { PAGE_TEMPLATES } from "../app/dashboard/builder/page-templates"

const read = (p: string) => readFileSync(join(__dirname, p), "utf8")
const ligne = (nom: string) => PLAN_COMPARISON.find(l => l.feature === nom)

// ═══════════════════════════════════════════════════════════════════════════════
// Q07 — UNE CAPACITÉ, UN SENS.
//
// Relevé du 29 septembre : « La carte gratuite inclut l'atelier d'impression,
// tandis que les tableaux comparatifs le donnent indisponible. »
//
// Le tableau comparatif était écrit à la main, à côté des capacités qu'il décrit.
// Quatre autres écarts sont apparus en les comparant une à une : du JPG vendu
// qu'aucun plan n'exporte, vingt-sept modèles gratuits là où il y en a quarante,
// une « marque blanche » réservée à un plan dont la preuve vaut pour deux, et un
// « support prioritaire » qui n'existe nulle part dans le produit.
//
// La règle tenue ici : **le tableau se déduit des plans.** Il ne les commente pas.
// ═══════════════════════════════════════════════════════════════════════════════

describe("Q07 — l'atelier d'impression dit la même chose partout", () => {
  it("le plan gratuit l'a vraiment : la capacité, la carte et le produit sont d'accord", () => {
    expect(PLANS.free.caps.printStudio).toBe(true)
    expect(canPrintStudio("free")).toBe(true)
    expect(PLANS.free.perks.some(k => k.text.includes("Atelier d'impression") && k.included)).toBe(true)
  })

  it("le tableau ne le barre donc plus pour le plan gratuit", () => {
    expect(ligne("Atelier d'impression")?.free).not.toBe("—")
  })

  it("et il le barrerait si la capacité tombait — il la LIT", () => {
    const l = PLAN_COMPARISON.find(x => x.feature === "Atelier d'impression")!
    for (const p of PLAN_LIST) {
      const cellule = l[p.id as "free" | "pro" | "business"]
      expect(p.caps.printStudio, `${p.id} : « ${cellule} » ne correspond pas à la capacité`).toBe(cellule !== "—")
    }
  })
})

describe("Q07 — chaque ligne du tableau se déduit d'un champ", () => {
  it("les quantités sont celles des limites, sans recopie", () => {
    // « QR de page actifs » : c'est ce que le quota compte (lib/quota.ts), pas des pages.
    expect(ligne("QR de page actifs")?.free).toBe(String(PLANS.free.limits.pages))
    expect(ligne("QR de page actifs")?.business).toBe("Jusqu'à 300") // v980 : la création est plafonnée par MAX_PAGES (lib/quota.ts)
    // QR vers un lien : illimités pour tous depuis le 18 nov. (limits.qr = null).
    expect(ligne("QR vers un lien")?.pro).toBe("Illimités")
    expect(PLANS.pro.limits.qr).toBeNull()
    expect(ligne("…dont modifiables après impression")?.pro).toBe(String(PLANS.pro.limits.dyn))
    // `toLocaleString("fr-FR")` sépare les milliers par une espace fine insécable
    // (U+202F), pas par l'espace ordinaire que la table écrivait à la main.
    // C'est la bonne typographie française : on la normalise pour comparer.
    const sansFine = (v?: string) => (v ?? "").replace(/[  ]/g, " ")
    expect(sansFine(ligne("API")?.pro)).toBe("1 000 / mois")
    expect(sansFine(ligne("API")?.business)).toBe("10 000 / mois")
    expect(ligne("API")?.free).toBe("—")
  })

  it("les formats d'export sont ceux que l'atelier propose vraiment", () => {
    // Le tableau vendait « PNG + JPG + PDF HD + SVG ». Aucun plan n'a jamais eu
    // « jpg » dans `exportFormats` ; le PNG transparent et le WEBP y étaient, eux,
    // et n'étaient annoncés nulle part.
    const l = ligne("Formats d'export")!
    expect(l.free).toBe("PNG")
    expect(l.pro).not.toContain("JPG")
    expect(l.pro).toContain("PNG transparent")
    expect(l.pro).toContain("WEBP")
    expect(l.pro).toContain("SVG")
    expect(l.pro).toContain("PDF HD")
    for (const p of PLAN_LIST) {
      // Le cast énumérait les plans à la main — « free | pro | business » — et
      // rendait donc `undefined` pour tout palier ajouté depuis. Une colonne
      // absente passait alors pour une cellule vide. Le tableau est maintenant
      // indexé par PlanId, et une colonne manquante lève ici.
      const cellule = l[p.id]
      expect(cellule, `${p.id} : colonne absente du tableau comparatif`).toBeTypeOf("string")
      expect(cellule.split(" + ").length, `${p.id} : autant de noms que de formats`).toBe(p.caps.exportFormats.length)
    }
  })

  it("aucune cellule ne promet une capacité que le plan n'a pas", () => {
    const BOOLEENS: [string, (p: typeof PLANS.free) => boolean][] = [
      ["Mot de passe · expiration d'un lien", p => p.caps.dynSecuriteLien],
      ["QR créés depuis un tableur", p => p.caps.dynEnMasse],
      ["Génération de page par IA", p => p.caps.ai],
    ]
    // Domaine : 1 en Établissement, illimités en Multi-sites — plus un simple ✓.
    expect(ligne("Domaine personnalisé")?.free).toBe("—")
    expect(ligne("Domaine personnalisé")?.pro).toBe("1")
    expect(ligne("Domaine personnalisé")?.business).toBe("Illimités")
    // « Marque blanche » doublait « Mention QRowg sur la page » (même capacité) : une seule ligne.
    expect(ligne("Marque blanche")).toBeUndefined()
    for (const [nom, lire] of BOOLEENS) {
      const l = ligne(nom)
      expect(l, `ligne « ${nom} » introuvable`).toBeTruthy()
      for (const p of PLAN_LIST) {
        const cellule = l![p.id]
        expect(cellule, `${nom} / ${p.id} : colonne absente`).toBeTypeOf("string")
        expect(lire(p), `${nom} / ${p.id} : « ${cellule} »`).toBe(cellule === "✓")
      }
    }
  })

  it("« IA illimité » a disparu : rien ne compte les générations", () => {
    expect(ligne("Génération de page par IA")?.business).toBe("✓")
    expect(JSON.stringify(PLAN_COMPARISON)).not.toContain("illimité")
  })

  it("« Support prioritaire » n'est plus vendu — il n'existait pas", () => {
    // Le constat du 11 septembre avait nettoyé les perks ; le tableau, lui, le
    // vendait encore sur les deux plans payants.
    const l = ligne("Support")!
    expect([l.free, l.pro, l.business]).toEqual(["Par e-mail", "Par e-mail", "Par e-mail"])
    expect(JSON.stringify(PLAN_COMPARISON)).not.toContain("Prioritaire")
  })
})

describe("Q07 — le nombre de modèles gratuits est vérifié, pas annoncé", () => {
  // Point 5 de la vague 4, lot 1 : les modèles de la galerie viennent du registre
  // (registreDesModeles.ts) ; on lit ses objets, plus le texte de page.tsx.
  function plansDesModelesSignature(): string[] {
    return MODELES_DE_GALERIE.filter(m => m.origine === "historique").map(m => m.plan)
  }

  // Lot 3 (24 nov.) : les 62 métiers du moteur rejoignent le catalogue.
  const metiers = () => MODELES_DE_GALERIE.filter(m => m.origine === "metier")

  it("le catalogue en compte bien 127", () => {
    const signature = plansDesModelesSignature()
    expect(signature.length).toBe(14)
    expect(PAGE_TEMPLATES.length).toBe(51)   // 34 → 37 (fast-food) → 40 (bars) → 43 (livrets d'accueil) → 45 (beauté du moment) → 48 (proximité) → 51 (sport & événement), 18-20 nov.
    expect(metiers()).toHaveLength(62)
    expect(signature.length + PAGE_TEMPLATES.length + metiers().length).toBe(MODELES_TOTAL)
    expect(MODELES_DE_GALERIE).toHaveLength(MODELES_TOTAL)
  })

  it("cent dix-neuf sont ouverts sans payer — le tableau en annonçait vingt-sept", () => {
    const signature = plansDesModelesSignature()
    const gratuitsSignature = signature.filter(p => p === "free").length
    // Les modèles partagés et les métiers sont tous gratuits — lu sur les objets du registre.
    expect(MODELES_DE_GALERIE.filter(m => m.origine === "partage").every(m => m.plan === "free")).toBe(true)
    expect(metiers().every(m => m.plan === "free")).toBe(true)
    expect(gratuitsSignature + PAGE_TEMPLATES.length + metiers().length).toBe(MODELES_GRATUITS)
  })

  it("et le tableau écrit ce compte-là", () => {
    expect(ligne("Modèles")?.free).toBe(`${MODELES_GRATUITS} sur ${MODELES_TOTAL}`)
    expect(JSON.stringify(PLAN_COMPARISON)).not.toContain("27 gratuits")
  })
})

describe("Q07 — plus aucune ligne écrite à la main", () => {
  const src = read("./plans.ts")

  it("le tableau est calculé depuis les plans", () => {
    expect(src).toContain("LIGNES_COMPARATIF.map(l => ({")
    // Cette garde citait la ligne mot pour mot :
    //   « free: l.lire(PLANS.free), pro: l.lire(PLANS.pro), business: … »
    // Elle vérifiait donc que le tableau est calculé POUR CES TROIS PLANS-LÀ —
    // c'est-à-dire qu'elle interdisait d'en ajouter un quatrième. Une garde qui
    // cite un littéral finit par défendre la forme contre l'intention.
    //
    // L'intention : aucune colonne n'est nommée à la main, elles viennent
    // toutes de PLAN_ORDER. Ajouter un palier remplit le tableau ; en retirer
    // un le vide. C'est cela qu'on vérifie.
    expect(src).toContain("PLAN_ORDER.map(id => [id, l.lire(PLANS[id])])")
    expect(src, "une colonne nommée à la main est revenue")
      .not.toMatch(/\bfree:\s*l\.lire\(/)
  })

  it("aucune cellule n'est saisie en dur dans la table", () => {
    const bloc = src.slice(src.indexOf("const LIGNES_COMPARATIF"), src.indexOf("export const PLAN_COMPARISON"))
    expect(bloc, "une ligne recopie encore ses trois cellules").not.toMatch(/free:\s*"/)
    expect(bloc).not.toMatch(/business:\s*"/)
  })

  it("le tableau garde toutes ses lignes : on n'a rien supprimé pour simplifier", () => {
    // 18 depuis le 17 nov. : « Vues / mois » (Illimitées partout, ne distinguait rien) et
    // « Marque blanche » (doublon de la mention QRowg) retirées ; « Statistiques des QR
    // vers un lien » ajoutée. 17 depuis le 29 déc. : « Changer la destination sans
    // réimprimer » répétait mot pour mot la ligne « …dont modifiables après impression »
    // (1 / 1 QR, 5 / 5 QR…). Une suppression de plus doit s'expliquer ici.
    // 18 depuis le 30 déc. : « Visuels réseaux et écran TV (Studio) », la promesse de
    // l'accueil, n'avait pas de ligne pour dire quelle formule la contient.
    expect(PLAN_COMPARISON.length).toBe(18)
  })
})
