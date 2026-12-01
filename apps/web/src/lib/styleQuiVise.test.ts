// Garde de classe : une règle de style vise quelqu'un, ou elle n'existe pas.
//
// Relevé du 1er décembre. `globals.css` déclarait 234 classes. Trente-neuf
// n'étaient portées par AUCUN fichier du dépôt — ni écrites en clair, ni
// assemblables par un préfixe. Six d'entre elles formaient la famille
// `.qlogo-*` : le logotype de la barre latérale a été réécrit, ses classes sont
// restées, avec six images-clés.
//
// Le coût n'est pas seulement en octets. La « COUCHE CALME » du 8 septembre
// neutralise les décors perpétuels et affirme, dans son propre commentaire,
// que « les vingt fichiers qui écrivent className="qb-halo" restent valides ».
// Zéro fichier l'écrivait. Deux fichiers de test vérifiaient que la couche
// nomme bien `.qb-halo`, `.qb-sheen`, `.dam-gloss`. Ils étaient verts. Ils
// certifiaient la neutralisation d'un décor que personne ne portait plus.
//
// La classe : **une protection de style se prouve sur un porteur, et elle ne
// vaut que si aucune règle plus bas ne l'annule.**

import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"
import {
  classerLesClasses,
  classesDeLaFeuille,
  classesDUnSelecteur,
  decouperSelecteurs,
  feuilleSansCommentaires,
  imagesClesSansJoueur,
  prefixesAssembles,
  protectionsAnnulees,
  reglesDeLaFeuille,
  type FichierDuProduit,
} from "./styleQuiVise"

// ─────────────────────────────────────────────────────────────────────────────
// Le moteur, sur des feuilles écrites pour lui
// ─────────────────────────────────────────────────────────────────────────────

describe("lire une feuille sans lire ce qu'on en a écrit", () => {
  it("un commentaire est blanchi sur place : les positions survivent", () => {
    const css = ".a { color: red; }\n/* .b { color: blue; } */\n.c { color: green; }"
    const net = feuilleSansCommentaires(css)
    expect(net.length, "même longueur").toBe(css.length)
    expect(net.split("\n").length, "mêmes lignes").toBe(css.split("\n").length)
    expect(classesDeLaFeuille(css), "la classe citée en commentaire n'existe pas").toEqual(["a", "c"])
  })

  it("un commentaire jamais fermé ne mange pas la feuille en silence — il la termine", () => {
    const net = feuilleSansCommentaires(".a { color: red; } /* oublié")
    expect(net.trimEnd()).toBe(".a { color: red; }")
    expect(net.length).toBe(".a { color: red; } /* oublié".length)
  })

  it("une virgule dans `:not(…)` ne coupe pas le sélecteur", () => {
    expect(decouperSelecteurs(".a:not(.x, .y), .b")).toEqual([".a:not(.x, .y)", ".b"])
    expect(classesDUnSelecteur(".a:not(.x) .b")).toEqual(["a", "x", "b"])
  })

  it("les at-rules englobantes sont retenues, pas confondues avec des règles", () => {
    const css = "@media (max-width: 600px) { .petit { color: red; } }\n.grand { color: blue; }"
    const regles = reglesDeLaFeuille(css)
    expect(regles.map((r) => r.selecteurs[0])).toEqual([".petit", ".grand"])
    expect(regles[0].englobants[0]).toContain("max-width")
    expect(regles[1].englobants, "la seconde est au premier niveau").toEqual([])
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Porté, composable, orphelin
// ─────────────────────────────────────────────────────────────────────────────

const CSS_EXEMPLE = `
.porte { color: red; }
.qf-bloc-menu { color: red; }
.personne { color: red; }
`

const PRODUIT_EXEMPLE: FichierDuProduit[] = [
  { fichier: "a.tsx", code: `<div className="porte" />` },
  { fichier: "b.tsx", code: "const c = `qf-bloc-${type}`" },
]

describe("qui porte cette classe", () => {
  it("le balayage sait dire OUI — sinon son silence ne vaut rien", () => {
    const c = classerLesClasses({ css: CSS_EXEMPLE, produit: PRODUIT_EXEMPLE })
    expect(c.portees, "écrite en clair dans un fichier").toEqual(["porte"])
  })

  it("un nom assemblé à l'exécution est « composable », pas « orphelin »", () => {
    const c = classerLesClasses({ css: CSS_EXEMPLE, produit: PRODUIT_EXEMPLE })
    expect(prefixesAssembles(PRODUIT_EXEMPLE)).toEqual(["qf-bloc-"])
    expect(c.composees, "on ne prouve pas son absence").toEqual(["qf-bloc-menu"])
  })

  it("et il sait dire NON", () => {
    const c = classerLesClasses({ css: CSS_EXEMPLE, produit: PRODUIT_EXEMPLE })
    expect(c.orphelines).toEqual(["personne"])
  })

  it("un préfixe trop court ne rend pas tout le produit incontrôlable", () => {
    // `q${x}` déclarerait composable n'importe quelle classe en q. Refusé : sans
    // cette borne, le balayage ne dirait plus jamais non.
    const produit: FichierDuProduit[] = [{ fichier: "a.tsx", code: "const c = `q${x}`" }]
    expect(prefixesAssembles(produit)).toEqual([])
    expect(classerLesClasses({ css: ".qzz { color: red }", produit }).orphelines).toEqual(["qzz"])
  })

  it("un fichier qui PARLE de la classe n'est pas son porteur", () => {
    // Le piège s'est refermé sur moi : la première version de `styleQuiVise.ts`
    // citait `.qlogo-gold` dans son commentaire d'en-tête pour raconter le
    // défaut, et le balayage a déclaré la classe vivante. Un module qui
    // documente un cadavre le ressuscitait.
    const produit: FichierDuProduit[] = [
      { fichier: "doc.ts", code: "// la classe .qlogo-gold était jouée ici\n/* et .qb-halo aussi */" },
    ]
    const c = classerLesClasses({ css: ".qlogo-gold { color: red } .qb-halo { color: red }", produit })
    expect(c.orphelines).toEqual(["qb-halo", "qlogo-gold"])
    expect(c.portees).toEqual([])
  })

  it("un préfixe cité en commentaire ne rend rien composable", () => {
    const produit: FichierDuProduit[] = [{ fichier: "doc.ts", code: "// on écrivait `qf-bloc-${t}`" }]
    expect(prefixesAssembles(produit)).toEqual([])
  })

  it("un porteur qui n'est qu'un morceau de mot n'en est pas un", () => {
    // `.om-bar` ne doit pas se croire portée par `showBottomBar`, ni `.da-fmt`
    // par `da-fmtx`. Le piège a réellement failli classer `om-bar` comme vivante.
    const produit: FichierDuProduit[] = [
      { fichier: "a.tsx", code: "const showBottomBar = true; const x = 'da-fmtx'" },
    ]
    const c = classerLesClasses({ css: ".om-bar { color: red } .da-fmt { color: red }", produit })
    expect(c.orphelines).toEqual(["da-fmt", "om-bar"])
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Une protection qu'une règle plus bas annule
// ─────────────────────────────────────────────────────────────────────────────

// Les lignes réelles de `globals.css` au 1er décembre, à deux mille lignes
// d'écart. Un média n'ajoute pas de spécificité : la seconde gagne.
const CAS_REEL = `
.qlogo-gold { animation: omGoldSettle 2.1s ease both; }
@media (prefers-reduced-motion: reduce) {
  .qlogo-frame, .qlogo-gold { animation: none !important; }
}
.qlogo-gold { animation: omGoldSettle 1.2s ease both !important; animation-delay: .3s !important; }
`

describe("une protection vaut ce que la feuille en fait plus bas", () => {
  it("le cas réel : la couche calme remettait l'animation que reduced-motion coupait", () => {
    const a = protectionsAnnulees(CAS_REEL)
    expect(a.length, "une protection annulée").toBe(1)
    expect(a[0].classe).toBe("qlogo-gold")
    expect(a[0].propriete).toBe("animation")
    expect(a[0].valeurQuiRevient).toContain("omGoldSettle")
    expect(a[0].annule, "la règle fautive est écrite PLUS BAS").toBeGreaterThan(a[0].protege)
  })

  it("écrite plus HAUT, la même règle ne gagne pas — et n'est pas signalée", () => {
    const css = `
.x { animation: tourne 2s linear infinite !important; }
@media (prefers-reduced-motion: reduce) { .x { animation: none !important; } }
`
    expect(protectionsAnnulees(css), "l'ordre décide, et il est respecté").toEqual([])
  })

  it("une règle plus bas qui coupe AUSSI n'est pas un conflit", () => {
    const css = `
@media (prefers-reduced-motion: reduce) { .x { animation: none !important; } }
.x { animation: none !important; }
`
    expect(protectionsAnnulees(css)).toEqual([])
  })

  it("sans `!important`, la règle du dessous ne bat pas la protection", () => {
    const css = `
@media (prefers-reduced-motion: reduce) { .x { animation: none !important; } }
.x { animation: tourne 2s linear infinite; }
`
    expect(protectionsAnnulees(css)).toEqual([])
  })

  it("et un sélecteur plus spécifique n'est pas jugé — on ne compte pas les poids", () => {
    // `.y .x` ne tient pas sur la seule classe : le moteur se tait plutôt que
    // d'affirmer une cascade qu'il ne calcule pas. Limite assumée, écrite.
    const css = `
@media (prefers-reduced-motion: reduce) { .x { animation: none !important; } }
.y .x { animation: tourne 2s linear infinite !important; }
`
    expect(protectionsAnnulees(css)).toEqual([])
  })

  it("la transition compte comme l'animation", () => {
    const css = `
@media (prefers-reduced-motion: reduce) { .x { transition: none !important; } }
.x { transition: transform .4s ease !important; }
`
    const a = protectionsAnnulees(css)
    expect(a.length).toBe(1)
    expect(a[0].propriete).toBe("transition")
  })
})

describe("une image-clé que plus personne ne joue", () => {
  it("se voit, qu'elle soit jouée par une classe ou en style inline", () => {
    const css = `
@keyframes parClasse { from { opacity: 0 } to { opacity: 1 } }
@keyframes parLeStyle { from { opacity: 0 } to { opacity: 1 } }
@keyframes parPersonne { from { opacity: 0 } to { opacity: 1 } }
.a { animation: parClasse .3s ease; }
`
    const produit: FichierDuProduit[] = [
      { fichier: "a.tsx", code: `style={{ animation: "parLeStyle .2s ease" }}` },
    ]
    expect(imagesClesSansJoueur({ css, produit })).toEqual(["parPersonne"])
  })

  it("un nom cité en commentaire ne la sauve pas", () => {
    const produit: FichierDuProduit[] = [
      { fichier: "a.tsx", code: `// on jouait parPersonne ici, plus maintenant` },
    ]
    const css = "@keyframes parPersonne { from { opacity: 0 } to { opacity: 1 } }"
    expect(imagesClesSansJoueur({ css, produit })).toEqual(["parPersonne"])
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Appliqué à la vraie feuille
// ─────────────────────────────────────────────────────────────────────────────

const SRC = path.join(__dirname, "..")
const CSS = fs.readFileSync(path.join(SRC, "app/globals.css"), "utf8")

function produitDuDepot(): FichierDuProduit[] {
  const out: FichierDuProduit[] = []
  const marcher = (d: string) => {
    for (const n of fs.readdirSync(d).sort()) {
      const p = path.join(d, n)
      if (fs.statSync(p).isDirectory()) {
        if (n !== "e2e-harness") marcher(p)
        continue
      }
      if (!/\.(tsx?|css|json|mjs)$/.test(n)) continue
      if (/\.test\./.test(n)) continue
      const rel = path.relative(SRC, p).split(path.sep).join("/")
      if (rel === "app/globals.css") continue
      out.push({ fichier: rel, code: fs.readFileSync(p, "utf8") })
    }
  }
  marcher(SRC)
  return out
}

const PRODUIT = produitDuDepot()

describe("garde de classe : la feuille du produit", () => {
  it("le balayage voit bien la feuille et le produit — sinon il ne prouve rien", () => {
    expect(PRODUIT.length, "des fichiers de produit").toBeGreaterThan(400)
    expect(classesDeLaFeuille(CSS).length, "des classes déclarées").toBeGreaterThan(150)
    expect(reglesDeLaFeuille(CSS).length, "des règles").toBeGreaterThan(400)
  })

  it("aucune classe déclarée n'est sans porteur", () => {
    const c = classerLesClasses({ css: CSS, produit: PRODUIT })
    expect(c.orphelines, "des sélecteurs qui ne visent personne").toEqual([])
    // Et le classement reste majoritairement prouvé : si « composable » devenait
    // la réponse de confort, l'orphelin se cacherait derrière un préfixe.
    expect(c.composees.length, "des composables, peu").toBeLessThan(12)
    expect(c.portees.length).toBeGreaterThan(150)
  })

  it("aucune protection de mouvement réduit n'est annulée plus bas", () => {
    const a = protectionsAnnulees(CSS)
    const dit = a.map((x) => `.${x.classe} ${x.propriete} : l.${x.protege} coupée par l.${x.annule} (${x.valeurQuiRevient})`)
    expect(dit, "une personne a demandé l'arrêt du mouvement, la feuille le remet").toEqual([])
  })

  it("aucune image-clé ne reste déclarée sans joueur", () => {
    expect(imagesClesSansJoueur({ css: CSS, produit: PRODUIT }), "des images-clés mortes").toEqual([])
  })
})
