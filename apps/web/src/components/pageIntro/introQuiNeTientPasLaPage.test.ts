import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { sansCommentaires } from "@/lib/codeSeul"

// ─────────────────────────────────────────────────────────────────────────────
// L'ANIMATION D'INTRO NE TIENT PAS LA PAGE EN OTAGE
//
// Relevé de septembre, au navigateur (Chromium tactile, 390 px) : pendant les
// 3 900 ms de l'intro, `elementFromPoint` au centre des boutons renvoyait le
// voile ; le défilement était bloqué et aucun geste ne terminait l'animation.
// Un visiteur venu d'une publicité tapait sur le bouton principal et il ne se
// passait rien pendant quatre secondes.
//
// Sept règles ont été posées alors — sur `components/IntroOverlay.tsx`. Or ce
// composant n'est plus monté par personne : l'intro des pages publiques est
// jouée par `piIntro.ts`, et c'est elle que voit le client qui vient de scanner.
// La garde veillait sur l'ancien ; le défaut était revenu sur le vivant.
//
// En le mesurant (v426) : seuls `click` et `touchstart` SUR L'OVERLAY étaient
// écoutés — ni une touche, ni la molette ; aucune sortie visible ne disait qu'on
// pouvait passer ; et avec `skippable: false`, `overflow: hidden` tenait la page
// pendant toute la durée réglée, sans aucune issue.
//
// Les sept règles valent donc ici, sur le moteur qui tourne.
// ─────────────────────────────────────────────────────────────────────────────

const ici = dirname(fileURLToPath(import.meta.url))
const src = sansCommentaires(readFileSync(join(ici, "piIntro.ts"), "utf8"))

describe("l'intro d'une page publique se laisse interrompre", () => {
  it("le premier geste la termine — touche et molette comprises", () => {
    expect(src).toContain('const gestes = ["pointerdown", "keydown", "wheel", "touchstart"] as const')
    expect(src).toContain("window.addEventListener(g, finish, { once: true, passive: true })")
  })

  it("et ce geste marche même quand l'intro est réglée « non sautable »", () => {
    // `skippable` ne décide plus si l'on PEUT sortir — on peut toujours. Il
    // décide si on le DIT. Sinon la page reste prise pendant `duration`.
    const ecoute = src.indexOf("window.addEventListener(g, finish")
    const siSautable = src.indexOf("if (cfg.skippable)")
    expect(ecoute, "l'écoute a disparu").toBeGreaterThan(0)
    expect(siSautable, "le bouton visible reste conditionnel").toBeGreaterThan(0)
    expect(ecoute, "l'écoute ne doit pas dépendre de `skippable`").toBeLessThan(siSautable)
  })

  it("les écouteurs sont retirés au démontage", () => {
    expect(src).toContain("for (const g of gestes) window.removeEventListener(g, finish)")
  })

  it("le défilement est toujours rendu, quelle que soit la sortie", () => {
    // Trois sorties : la fin du minuteur, un geste, le démontage. Chacune doit
    // rétablir l'overflow, sinon la page reste bloquée pour de bon.
    expect((src.match(/document\.documentElement\.style\.overflow = prevOverflow/g) ?? []).length).toBeGreaterThanOrEqual(2)
  })

  it("une sortie visible, au doigt", () => {
    expect(src).toContain('passer.className = "pi-skip"')
    expect(src).toContain("Passer l'animation")
    expect(src, "la règle tactile du produit").toContain("min-height:44px")
  })

  it("« moins d'animations » est respecté", () => {
    expect(src).toContain('window.matchMedia("(prefers-reduced-motion: reduce)").matches')
    expect(src).toContain("@media (prefers-reduced-motion: reduce)")
  })

  it("aucun élément focusable dans un sous-arbre masqué aux lecteurs d'écran", () => {
    // Le bouton « Passer » vit dans #pi-intro : la racine ne peut donc plus
    // porter aria-hidden. Seul le décor le porte.
    expect(src).not.toContain('root.setAttribute("aria-hidden", "true")')
    expect(src).toContain('root.setAttribute("role", "presentation")')
    // Le compte se DÉRIVE : « au moins quatre » laissait passer le cinquième
    // décor nu, et laisserait passer le sixième qu'on ajouterait demain.
    const decors = (src.match(/<div class="pi-stage"/g) ?? []).length
    const masques = (src.match(/<div class="pi-stage" aria-hidden="true"/g) ?? []).length
    expect(decors, "des décors à masquer").toBeGreaterThan(3)
    expect(masques, `${decors - masques} décor(s) encore annoncé(s) au lecteur d'écran`).toBe(decors)
  })

  it("et l'ancien composant, lui, n'est plus là pour rassurer à sa place", () => {
    // `components/IntroOverlay.tsx` portait ces sept règles sans être monté par
    // personne. Il a été retiré en v426 : une garde sur du code mort rassure
    // sans protéger.
    expect(() => readFileSync(join(ici, "../IntroOverlay.tsx"), "utf8")).toThrow()
  })
})
