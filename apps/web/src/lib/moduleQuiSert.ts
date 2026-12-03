// Un module que personne n'appelle ne lève aucune erreur. Il reste, c'est tout.
//
// ── La famille à laquelle ce module appartient ────────────────────────────
//
// Trois fois le même angle mort, trois fois découvert séparément :
//
//   · `lib/portesDuProduit` (v423) — une ROUTE sans appelant reste verte. Il a
//     fallu treize jours pour voir que la fiche d'un QR était partie avec v276 ;
//   · `lib/styleQuiVise` (v430) — un SÉLECTEUR CSS qui ne vise personne ne
//     plante jamais : 46 classes orphelines, et deux gardes qui certifiaient
//     consciencieusement la neutralisation d'un fantôme ;
//   · celui-ci — un MODULE que personne n'importe. TypeScript le compile, les
//     tests le couvrent, la revue le lit. Rien ne dit qu'il ne sert plus.
//
// Mesuré le 2 décembre sur 890 modules : trois sans aucun importeur, et
// vingt-deux importés SEULEMENT par leurs propres tests. Dont cinq moteurs purs
// écrits pour un écran supprimé en v276 (mode Simple/Expert, gestes tactiles,
// sélecteur d'objets superposés, barre contextuelle mobile, alignement) — des
// fonctionnalités construites, testées, et jamais branchées.
//
// ── Les trois pièges, tous rencontrés en écrivant ce module ───────────────
//
// Un recensement naïf accuse à tort, et un recensement qui accuse à tort se
// fait désactiver. Les trois faux positifs vécus :
//
//   1. `index.tsx` s'importe par son DOSSIER (`./blocks/about`), jamais par son
//      nom. Quatre-vingt-sept blocs publics déclarés morts du premier coup ;
//   2. un specifier peut porter son EXTENSION (`@/lib/hotesDeCadre.mjs`). La
//      clé « hotesDeCadre » ne le trouvait pas ;
//   3. un fichier peut être LU COMME SOURCE par une garde, sans jamais être
//      importé — `homeSectionsRetirees.tsx` existe exprès pour que des gardes
//      vérifient ce qui a été retiré de l'accueil. Ce n'est pas un orphelin,
//      c'est une pièce à conviction.
//
// Et un quatrième, de l'autre côté : un module importé seulement par le harnais
// e2e (`FloatingBlockToolbar`, `ResponsiveCanvas`) n'est pas mort — il est
// derrière un interrupteur, prouvé par un harnais, pas encore monté.
//
// Pur -> testable (moduleQuiSert.test.ts).

export type FichierSource = { chemin: string; code: string }

export type Recensement = {
  /** Importé par au moins un fichier du produit. */
  appeles: string[]
  /** Importé seulement par des tests ou le harnais e2e. */
  bancsSeuls: string[]
  /** Personne ne l'importe. Il peut rester légitime : voir `lusParUneGarde`. */
  jamaisImporte: string[]
  /** Son CHEMIN apparaît en chaîne dans une garde qui lit les sources. */
  lusParUneGarde: string[]
}

/** Les fichiers qui ne sont pas du produit : bancs d'essai, aides de banc, harnais. */
export function estUnBanc(chemin: string): boolean {
  return /\.test\.[cm]?[jt]sx?$/.test(chemin)
    || /\.test-aide\.[cm]?[jt]sx?$/.test(chemin)
    || /(^|\/)e2e(-harness)?\//.test(chemin)
    || /(^|\/)e2e\//.test(chemin)
}

/**
 * Les fichiers que le routeur monte lui-même. Aucun import ne les désigne, et
 * c'est normal : c'est le framework qui les appelle par leur nom.
 */
const ENTREES = new Set([
  "layout", "page", "route", "error", "loading", "not-found", "middleware",
  "sitemap", "robots", "opengraph-image", "twitter-image", "icon", "apple-icon",
  "global-error", "template", "default", "instrumentation", "manifest",
])

export function estUnPointDEntree(chemin: string): boolean {
  const n = chemin.split("/").pop() ?? ""
  return ENTREES.has(n.replace(/\.[cm]?[jt]sx?$/, ""))
}

/** Tous les specifiers internes importés par ce code (`./x`, `@/lib/y`). */
export function specifiersImportes(code: string): string[] {
  const out: string[] = []
  // `from "x"`, `import "x"`, `import("x")`, `require("x")`
  for (const m of code.matchAll(/(?:from|import|require)\s*\(?\s*["'`]([^"'`]+)["'`]/g)) {
    const s = m[1]
    if (s.startsWith(".") || s.startsWith("@/")) out.push(s)
  }
  return out
}

/**
 * Les clés sous lesquelles ce module peut être désigné par un import.
 *
 * Trois formes, et il faut les trois : son nom sans extension, son nom AVEC
 * extension (piège nº 2), et pour un `index` le nom de son dossier (piège nº 1).
 */
export function clesDUnModule(chemin: string): string[] {
  const bouts = chemin.split("/")
  const fichier = bouts[bouts.length - 1]
  const dossier = bouts[bouts.length - 2] ?? ""
  const base = fichier.replace(/\.[cm]?[jt]sx?$/, "")
  const cles = new Set<string>([base, fichier])
  if (dossier) cles.add(`${dossier}/${base}`)
  if (base === "index" && dossier) {
    cles.add(dossier)
    cles.add(`${dossier}/index`)
  }
  return [...cles]
}

/**
 * La fin d'un specifier, sous les mêmes formes que `clesDUnModule`.
 *
 * Les deux côtés normalisent l'extension, et c'est voulu : `./voisin` doit
 * trouver `voisin.ts`, et `@/lib/hotesDeCadre.mjs` doit trouver
 * `hotesDeCadre.mjs`. La redondance est la raison pour laquelle la
 * contre-épreuve d'un seul côté reste verte — les deux sont donc joués
 * séparément, plutôt que supposés par le résultat d'ensemble.
 */
export function finsDuSpecifier(spec: string): string[] {
  const bouts = spec.replace(/^@\//, "").split("/").filter(b => b !== "." && b !== "..")
  const dernier = bouts[bouts.length - 1] ?? ""
  const out = new Set<string>([dernier, dernier.replace(/\.[cm]?[jt]sx?$/, "")])
  if (bouts.length >= 2) out.add(`${bouts[bouts.length - 2]}/${dernier}`)
  return [...out]
}

/**
 * Qui appelle quoi, pour chaque module du produit.
 *
 * `fichiers` est le dépôt entier — produit, bancs et harnais mêlés : c'est la
 * seule façon de distinguer « appelé » de « appelé par son seul banc ».
 */
export function recenserLesModules(fichiers: readonly FichierSource[]): Recensement {
  const parProduit = new Set<string>()
  const parBanc = new Set<string>()
  const cheminsCites = new Set<string>()

  for (const f of fichiers) {
    const banc = estUnBanc(f.chemin)
    const cible = banc ? parBanc : parProduit
    for (const s of specifiersImportes(f.code)) for (const k of finsDuSpecifier(s)) cible.add(k)
    // Les gardes qui lisent des sources citent un CHEMIN, pas un specifier.
    if (banc) {
      for (const m of f.code.matchAll(/["'`]([\w./-]*[\w-]+\.[cm]?[jt]sx?)["'`]/g)) cheminsCites.add(m[1])
      for (const m of f.code.matchAll(/["'`]([\w/-]+\/[\w-]+)["'`]/g)) cheminsCites.add(m[1])
    }
  }

  const r: Recensement = { appeles: [], bancsSeuls: [], jamaisImporte: [], lusParUneGarde: [] }
  for (const f of fichiers) {
    if (estUnBanc(f.chemin) || estUnPointDEntree(f.chemin)) continue
    const cles = clesDUnModule(f.chemin)
    if (cles.some(k => parProduit.has(k))) { r.appeles.push(f.chemin); continue }
    if (cles.some(k => parBanc.has(k))) { r.bancsSeuls.push(f.chemin); continue }
    r.jamaisImporte.push(f.chemin)
    // Lu comme source par une garde : on le dit, pour que la décision se prenne
    // en sachant qu'un filet s'appuie dessus.
    const sansRacine = f.chemin.replace(/^.*?(?=app\/|lib\/|components\/)/, "")
    if ([...cheminsCites].some(c => sansRacine.endsWith(c) || c.endsWith(sansRacine))) {
      r.lusParUneGarde.push(f.chemin)
    }
  }
  for (const k of ["appeles", "bancsSeuls", "jamaisImporte", "lusParUneGarde"] as const) r[k].sort()
  return r
}
