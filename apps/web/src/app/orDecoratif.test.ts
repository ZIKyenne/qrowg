// orDecoratif.test.ts — l'or ne revient pas en décoration (refonte « sobriété », 30 déc.).
//
// v1271-1312 ont retiré l'or de tout ce qui n'est pas une action : bords teintés
// (`1px solid color-mix(accent N%)`), fonds légèrement dorés derrière un encadré, une
// pastille d'icône ou une étiquette. Ces touches sont petites, une par une : c'est
// ainsi qu'elles étaient revenues par dizaines. Cette garde compte ce qui reste.
//
// L'or garde sa place : bouton principal, cases cochées, interrupteurs, pastilles
// de couleur, souligné d'onglet, anneau de focus — rien de cela ne s'écrit avec les
// motifs ci-dessous.
//
// Hors champ : les rendus publics (couleurs du THÈME du commerçant), le Studio et
// ses visuels, les bancs d'essai, le grenier homeSectionsRetirees, et Badge (sa
// variante « premium » dorée est voulue).

import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"

const RACINE = path.resolve(__dirname, "..")
const HORS_CHAMP = /e2e-harness|\[slug\]|homeSectionsRetirees|shared-renderer|lib[\\/]studio|components[\\/]ui[\\/]Badge\.tsx/

function fichiers(): string[] {
  const out: string[] = []
  for (const base of ["app", "components"]) {
    ;(function walk(d: string) {
      for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
        const p = path.join(d, e.name)
        if (e.isDirectory()) walk(p)
        else if (/\.tsx$/.test(e.name) && !/\.test\./.test(e.name) && !HORS_CHAMP.test(p)) out.push(p)
      }
    })(path.join(RACINE, base))
  }
  return out
}

function trouver(re: RegExp): string[] {
  const trouves: string[] = []
  for (const f of fichiers()) {
    const src = fs.readFileSync(f, "utf8")
    const lignes = src.split("\n")
    lignes.forEach((l, i) => { if (re.test(l)) trouves.push(`${path.relative(RACINE, f).split(path.sep).join("/")}:${i + 1}`) })
  }
  return trouves
}

describe("l'or ne revient pas en décoration", () => {
  it("aucun bord teinté d'or : les bords passent par var(--line) / var(--line-strong)", () => {
    expect(trouver(/(1px solid |2px dashed )color-mix\(in srgb, var\(--accent\) \d+%, transparent\)/)).toEqual([])
  })

  // v1389 : la sélection cerclée d'or plein (Studio : carte de style, type d'annonce, photo,
  // format) — une sélection est grise, encre à 45 %. Le souligné d'onglet (`borderBottom`) reste.
  it("aucune sélection cerclée d'or : `choisi ? \"2px solid var(--gold|--accent)\"`", () => {
    expect(trouver(/(border|outline): [\w.?=!"' ]+\? ?"\d+px solid var\(--(gold|accent)/)).toEqual([])
    // v1400 : ni sa forme teintée dans un gabarit (`1px solid ${choisi ? "color-mix(… var(--accent) 45% …)" : "var(--line)"}`) —
    // catégories de la bibliothèque de blocs, mode concentration, langues de la carte.
    expect(trouver(/\? ?"color-mix\(in srgb, var\(--(accent|gold)\) \d+%, transparent\)" ?: ?"var\(--line/)).toEqual([])
  })

  it("ni sous sa forme brute rgba(201,168,76,…) — seuls les anneaux de focus la gardent", () => {
    // v1320 : 24 bords dorés écrits en rgba avaient échappé à la règle color-mix
    // (champs de l'éditeur, en-tête du site, tableau des formules, pastilles du Studio).
    const bruts = trouver(/\dpx solid rgba\(201, ?168, ?76, ?[0-9.]+\)/)
    const horsFocus = bruts.filter(ref => {
      const [f, n] = [ref.replace(/:\d+$/, ""), Number(ref.split(":").pop())]
      const ligne = fs.readFileSync(path.join(RACINE, f), "utf8").split("\n")[n - 1]
      return !/outline/.test(ligne)
    })
    expect(horsFocus).toEqual([])
    // Ni la constante dorée suffixée d'une opacité (`1px solid ${G}40`) — v1321.
    expect(trouver(/solid \$\{G\}[0-9a-fA-F]{2}/)).toEqual([])
    // Ni une constante de bord dorée partagée par toute une page (`BOR = "rgba(201,168,76,0.18)"`, neuf pages publiques — v1322).
    expect(trouver(/BOR = "rgba\(201, ?168, ?76/)).toEqual([])
    // Ni filet doré sous un segment choisi (v1330) : le segment en pastille se lit à son
    // fond et à son bord ; le souligné doré reste aux barres d'onglets plates (OngletsDeSection…).
    expect(trouver(/inset 0 -2px 0 var\(--accent\)/)).toEqual([])
  })

  it("aucun fond légèrement doré, sauf le repère de la question en cours (assistant de modèle)", () => {
    const fonds = trouver(/background: ?"color-mix\(in srgb, var\(--accent\) ([0-9]|1[0-6])%, transparent\)"/)
    // Ce liseré montre, dans l'aperçu AUX COULEURS DU COMMERÇANT, le bloc que la
    // question remplit : l'encre y disparaîtrait sur un thème clair.
    expect(fonds.map(f => f.replace(/:\d+$/, ""))).toEqual([
      "app/dashboard/templates/TemplateWizardModal.tsx",
      "app/dashboard/templates/TemplateWizardModal.tsx",
    ])
  })

  it("le balayage voit bien les fichiers — sinon il ne prouve rien", () => {
    expect(fichiers().length).toBeGreaterThan(250)
    // Et il saurait reconnaître un bord doré s'il revenait.
    expect(/(1px solid |2px dashed )color-mix\(in srgb, var\(--accent\) \d+%, transparent\)/.test('border: "1px solid color-mix(in srgb, var(--accent) 25%, transparent)"')).toBe(true)
  })
})
