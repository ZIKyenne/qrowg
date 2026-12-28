import { describe, it, expect } from "vitest"
import { PAGE_TEMPLATES } from "./page-templates"
import {
  buildWizard, applyAnswers, reviewBlocks, finalizeBlocks, isStyleKey, idsDeLEtape, regrouperParBloc, onelinePreview,
  repeaterToText, textToRepeater,
} from "./templateWizard"

// Le questionnaire est DÉRIVÉ des blocs : ces tests vérifient qu'il reste cohérent
// pour les 34 modèles, sans qu'on ait à maintenir une liste de questions à la main.

describe("questionnaire dérivé des blocs", () => {
  it("chaque modèle produit des questions", () => {
    for (const t of PAGE_TEMPLATES) {
      const { steps } = buildWizard(t.blocks)
      // v934 : les cartes groupées en posent moins (le plus court en pose 3).
      expect(steps.length, `${t.key} : aucune question`).toBeGreaterThanOrEqual(2)
    }
  })

  it("le nom de l'établissement est toujours demandé en premier", () => {
    for (const t of PAGE_TEMPLATES) {
      const { steps } = buildWizard(t.blocks)
      if (!steps.some(s => s.id === "businessName")) continue
      expect(steps[0].id, `${t.key}`).toBe("businessName")
    }
  })

  it("aucune question ne porte sur un réglage de style", () => {
    const bad: string[] = []
    for (const t of PAGE_TEMPLATES) {
      for (const s of buildWizard(t.blocks).steps) {
        // Une carte groupée se juge champ par champ.
        for (const id of idsDeLEtape(s)) {
          const m = id.match(/^b(\d+)\.(.+)$/)
          const key = m ? m[2] : id
          const type = m ? t.blocks[Number(m[1])]?.type : undefined
          if (key !== "__list" && isStyleKey(key, type)) bad.push(`${t.key}:${id}`)
        }
      }
    }
    expect(bad, `questions de style : ${bad.join(", ")}`).toEqual([])
  })

  it("les identifiants de question sont uniques dans un modèle", () => {
    for (const t of PAGE_TEMPLATES) {
      const ids = buildWizard(t.blocks).steps.map(s => s.id)
      expect(new Set(ids).size, `${t.key} : doublons`).toBe(ids.length)
    }
  })

  it("chaque question pointe vers au moins un bloc existant", () => {
    for (const t of PAGE_TEMPLATES) {
      for (const s of buildWizard(t.blocks).steps) {
        expect(s.blockIndexes.length).toBeGreaterThan(0)
        for (const i of s.blockIndexes) expect(t.blocks[i]).toBeTruthy()
      }
    }
  })

  it("les valeurs du modèle préremplissent les champs — sauf l'adresse, qui ne s'invente pas", () => {
    const resto = PAGE_TEMPLATES.find(t => t.key === "studio_gastro")!
    const { initial } = buildWizard(resto.blocks)
    expect(initial.businessName).toBe("La Table d'Auguste")
    // Depuis le 10 septembre, les modèles ne placent plus l'établissement à une adresse
    // réelle qui appartient à quelqu'un d'autre : le champ arrive vide et se demande.
    expect(initial.address ?? "").toBe("")
  })
})

describe("listes : aller-retour texte", () => {
  it("un répétitif se relit à l'identique après édition", () => {
    const spec = { label: "x", format: "a ; b", max: 4, keys: (i: number) => [`r${i}_label`, `r${i}_value`] }
    const content = { r1_label: "Durée", r1_value: "45 min", r2_label: "Tarif", r2_value: "60 €" }
    const text = repeaterToText(content, spec as any)
    expect(text).toBe("Durée ; 45 min\nTarif ; 60 €")
    const back = textToRepeater(text, spec as any)
    expect(back.r1_label).toBe("Durée")
    expect(back.r2_value).toBe("60 €")
    expect(back.r3_label).toBe("")
  })
})

describe("application des réponses", () => {
  const resto = PAGE_TEMPLATES.find(t => t.key === "studio_gastro")!

  it("le nom saisi remplace celui du modèle PARTOUT", () => {
    const out = applyAnswers(resto.blocks, { businessName: "Chez Mireille" })
    expect(out[0].content.title).toBe("Chez Mireille")   // la bannière d'ouverture
    expect(out.find(b => b.type === "google_maps_embed")?.content.label).toBe("Chez Mireille")
    expect(JSON.stringify(out).includes("La Table d'Auguste")).toBe(false)
  })

  it("une réponse vide efface le champ (aucune donnée de démonstration publiée)", () => {
    const out = applyAnswers(resto.blocks, { address: "" })
    expect(out.find(b => b.type === "google_maps_embed")?.content.address).toBe("")
  })

  it("une question jamais atteinte laisse le modèle intact", () => {
    const out = applyAnswers(resto.blocks, {})
    expect(out[0].content.title).toBe("La Table d'Auguste")
  })

  it("ne modifie pas les blocs d'origine", () => {
    const before = JSON.stringify(resto.blocks)
    applyAnswers(resto.blocks, { businessName: "X" })
    expect(JSON.stringify(resto.blocks)).toBe(before)
  })
})

describe("revue des blocs", () => {
  const resto = PAGE_TEMPLATES.find(t => t.key === "studio_gastro")!

  it("distingue rempli, exemple et décoratif", () => {
    const { steps } = buildWizard(resto.blocks)
    const answers = { businessName: "Chez Mireille" }
    const applied = applyAnswers(resto.blocks, answers)
    const review = reviewBlocks(resto.blocks, applied, steps, answers)
    expect(review.length).toBe(resto.blocks.length)
    expect(review.some(r => r.state === "filled")).toBe(true)
    expect(review.some(r => r.state === "example")).toBe(true)
    expect(review.some(r => r.state === "decorative")).toBe(true)
  })

  it("propose de retirer ce qui n'est resté que de l'exemple", () => {
    const { steps } = buildWizard(resto.blocks)
    const review = reviewBlocks(resto.blocks, resto.blocks, steps, {})
    for (const r of review.filter(x => x.state === "example")) expect(r.suggested).toBe("remove")
  })
})

describe("décisions finales", () => {
  it("masquer garde le bloc mais invisible ; retirer le supprime", () => {
    const blocks = [{ type: "profile", content: { name: "A" } }, { type: "bio", content: { text: "B" } }, { type: "divider", content: {} }]
    const out = finalizeBlocks(blocks, { 1: "hide", 2: "remove" })
    expect(out.length).toBe(2)
    expect(out[0].visible).toBe(true)
    expect(out[1].visible).toBe(false)
    expect(out.some(b => b.type === "divider")).toBe(false)
  })
})

import { blocsDeLEtape } from "./templateWizard"

describe("blocsDeLEtape — l'aperçu ciblé du téléphone", () => {
  const liste = [{ srcIndex: 0, t: "a" }, { srcIndex: 2, t: "c" }, { srcIndex: 3, t: "d" }]

  it("ne garde que les blocs que l'étape modifie", () => {
    expect(blocsDeLEtape(liste, [2]).map(b => b.t)).toEqual(["c"])
    expect(blocsDeLEtape(liste, [0, 3]).map(b => b.t)).toEqual(["a", "d"])
  })

  it("suit l'index D'ORIGINE, pas la position dans la liste d'aperçu", () => {
    // Le bloc 1 a été retiré : la liste d'aperçu est [0, 2, 3]. Chercher « 2 »
    // par position renverrait « d ». C'est exactement le décalage qui faisait
    // surligner le mauvais bloc côté ordinateur.
    expect(blocsDeLEtape(liste, [2]).map(b => b.t)).toEqual(["c"])
    expect(blocsDeLEtape(liste, [1])).toEqual([])   // bloc retiré : plus rien à montrer
  })

  it("garde l'ordre de la page, quel que soit l'ordre des index", () => {
    expect(blocsDeLEtape(liste, [3, 0]).map(b => b.t)).toEqual(["a", "d"])
  })

  it("aucune étape, aucun index : liste vide, jamais d'erreur", () => {
    expect(blocsDeLEtape(liste, undefined)).toEqual([])
    expect(blocsDeLEtape(liste, [])).toEqual([])
    expect(blocsDeLEtape([], [1])).toEqual([])
  })
})

describe("l'assistant montre quelque chose sur téléphone", () => {
  it("un aperçu ciblé existe, et le surlignage suit l'index d'origine", async () => {
    const { readFileSync } = await import("node:fs")
    const { join, dirname } = await import("node:path")
    const { fileURLToPath } = await import("node:url")
    const src = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../templates/TemplateWizardModal.tsx"), "utf-8")
    // Avant : `{!isMobile && (` autour du seul aperçu — zéro aperçu au téléphone,
    // seize questions à l'aveugle.
    expect(src).toContain('isMobile && phase === "questions"')
    expect(src).toContain("blocsDeLEtape(previewBlocks, step?.blockIndexes)")
    expect(src).toContain("Ce que cette question modifie")
    expect(src).toContain("Voir toute la page")
    // Le décalage d'index : plus jamais de `includes(i)` sur la position filtrée.
    expect(src).toContain("step?.blockIndexes.includes(b.srcIndex)")
    expect(src).not.toMatch(/blockIndexes\.includes\(i\)/)
  })
})

// v934 — « 18 questions pour un bistrot » (revue du 26 déc.). Les champs qui vont
// ensemble se posent sur une carte : présentation, coordonnées, bouton principal,
// titre d'une liste avec sa liste, champs d'un même bloc.
describe("questions regroupées (v934)", () => {
  it("aucun modèle ne pose plus de 14 questions, et le bistrot en pose 11", () => {
    const trop = PAGE_TEMPLATES.map(t => [t.key, buildWizard(t.blocks).steps.length] as const).filter(([, n]) => n > 14)
    expect(trop).toEqual([])
    expect(buildWizard(PAGE_TEMPLATES.find(t => t.key === "resto_bistrot")!.blocks).steps.length).toBeLessThanOrEqual(11)
  })

  it("une réponse n'apparaît qu'une fois, sur une seule carte", () => {
    for (const t of PAGE_TEMPLATES) {
      const ids = buildWizard(t.blocks).steps.flatMap(idsDeLEtape)
      expect(new Set(ids).size, `${t.key} : champ posé deux fois`).toBe(ids.length)
    }
  })

  it("le titre d'une liste est sur la carte de la liste, pas une question de plus", () => {
    for (const t of PAGE_TEMPLATES) {
      const steps = buildWizard(t.blocks).steps
      for (let k = 0; k + 1 < steps.length; k++) {
        const a = steps[k], b = steps[k + 1]
        if (b.kind === "list" && a.kind !== "group" && a.blockIndexes[0] === b.blockIndexes[0] && /^b\d+\./.test(a.id)) {
          throw new Error(`${t.key} : ${a.id} posé à part avant ${b.id}`)
        }
      }
    }
  })

  it("des horaires remplis ne font plus proposer de retirer le bloc Horaires", () => {
    const t = PAGE_TEMPLATES.find(t => t.key === "resto_bistrot")!
    const { steps } = buildWizard(t.blocks)
    const horaires = steps.find(s => s.id === "grp:hours")!
    const reponses: Record<string, string> = {}
    for (const f of horaires.fields!) reponses[f.id] = "9h-18h"
    const revue = reviewBlocks(t.blocks, applyAnswers(t.blocks, reponses), steps, reponses)
    for (const i of horaires.blockIndexes) {
      expect(revue[i].state).toBe("filled")
      expect(revue[i].suggested).toBe("keep")
    }
  })

  it("un titre de liste répondu sur sa carte arrive dans le bloc", () => {
    const t = PAGE_TEMPLATES.find(t => t.key === "resto_bistrot")!
    const liste = buildWizard(t.blocks).steps.find(s => s.kind === "list" && s.fields?.length)!
    const titre = liste.fields![0]
    const [, idx, cle] = titre.id.match(/^b(\d+)\.(.+)$/)!
    expect(applyAnswers(t.blocks, { [titre.id]: "Nos entrées du moment" })[Number(idx)].content[cle]).toBe("Nos entrées du moment")
  })

  it("seuls des champs simples et voisins d'un même bloc se regroupent", () => {
    const s = (id: string, bloc: number, kind: any = "text") => ({ id, kind, group: "contenu" as const, label: id, blockIndexes: [bloc] })
    const out = regrouperParBloc([s("b1.title", 1), s("b1.text", 1, "textarea"), s("b1.__list", 1, "list"), s("b2.title", 2), s("b3.a", 3), s("b3.b_url", 3, "url")])
    expect(out.map(x => x.id)).toEqual(["grp:b1", "b1.__list", "b2.title", "grp:b3"])
    expect(out[0].fields!.map(f => f.kind)).toEqual(["text", "textarea"])
  })
})

describe("récapitulatif : une ligne lisible par bloc", () => {
  it("un pictogramme seul n'est pas pris pour le nom du bloc", () => {
    expect(onelinePreview({ type: "two_panels", content: { l_icon: "🍽️", l_title: "Sur place" } })).toBe("Sur place")
  })
  it("aucun bloc de modèle n'est résumé par un pictogramme seul", () => {
    const fautifs: string[] = []
    for (const t of PAGE_TEMPLATES) for (const b of t.blocks) {
      const l = onelinePreview(b)
      if (l && !/[\p{L}\p{N}]/u.test(l)) fautifs.push(`${t.key}:${b.type}`)
    }
    expect(fautifs).toEqual([])
  })
})

describe("récapitulatif d'une carte groupée (v937)", () => {
  it("une adresse seule ne fait pas garder le bouton d'appel et son numéro d'exemple", () => {
    const t = PAGE_TEMPLATES.find(t => t.key === "resto_bistrot")!
    const { steps } = buildWizard(t.blocks)
    const contact = steps.find(s => s.id === "grp:contact")!
    const appel = t.blocks.findIndex(b => b.type === "call_button")
    const avant = reviewBlocks(t.blocks, t.blocks, steps, {})[appel].suggested
    const reponses = { address: "3 rue des Halles, 51000 Châlons-en-Champagne" }
    const revue = reviewBlocks(t.blocks, applyAnswers(t.blocks, reponses), steps, reponses)
    expect(contact.fields!.find(f => f.id === "phone")!.blockIndexes).toContain(appel)
    expect(revue[appel].suggested).toBe(avant)
    const avecNumero = { ...reponses, phone: "03 26 00 00 00" }
    expect(reviewBlocks(t.blocks, applyAnswers(t.blocks, avecNumero), steps, avecNumero)[appel].state).toBe("filled")
  })
})

describe("un lien d'appel reçoit le vrai numéro (v938)", () => {
  it("le « tel: » d'un bouton de section suit la réponse au téléphone", () => {
    const blocs = [
      { type: "profile", content: { name: "Démo" } },
      { type: "free_section", content: { title: "Réservez", cta_label: "Appeler", cta_url: "tel:0611111111" } },
    ]
    const { steps } = buildWizard(blocs)
    expect(steps.flatMap(idsDeLEtape)).toContain("phone")
    expect(applyAnswers(blocs, { phone: "06 22 33 44 55" })[1].content.cta_url).toBe("tel:0622334455")
    expect(applyAnswers(blocs, { phone: "" })[1].content.cta_url).toBe("")
    expect(applyAnswers(blocs, {})[1].content.cta_url).toBe("tel:0611111111")
  })
})

describe("badge (v939)", () => {
  it("un modèle sans badge ne le demande pas ; un modèle avec badge le demande", () => {
    const sans = buildWizard([{ type: "profile", content: { name: "Démo", bio: "Bonjour" } }]).steps.flatMap(idsDeLEtape)
    expect(sans).not.toContain("badge")
    const avec = buildWizard([{ type: "profile", content: { name: "Démo", badge: "Fait maison" } }]).steps.flatMap(idsDeLEtape)
    expect(avec).toContain("badge")
  })
})
