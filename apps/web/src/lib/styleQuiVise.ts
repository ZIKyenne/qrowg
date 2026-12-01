// Une règle de style vise quelqu'un, ou elle ne vise personne.
//
// ── Ce que ce module existe pour empêcher ─────────────────────────────────
//
// `portesDuProduit` a montré qu'une route sans appelant reste verte : treize
// jours ont passé avant qu'on voie partir la fiche d'un QR. Le même angle mort
// existe pour la feuille de style, et il est pire — parce qu'une feuille de
// style ne lève jamais d'erreur. Un sélecteur qui ne correspond à rien ne
// plante pas : il ne s'applique pas, c'est tout. Il reste dans le fichier, part
// dans le paquet, s'ajoute au budget de la page publique, et se fait lire par
// les gardes comme s'il protégeait quelque chose.
//
// Mesuré le 1er décembre sur `globals.css` : sur 234 classes déclarées,
// **trente-neuf n'étaient portées par aucun fichier du dépôt**. Dont la famille
// `.qlogo-*` entière (six classes, six images-clés) : le logotype de la barre
// latérale a été réécrit, les classes sont restées.
//
// Et surtout : la « COUCHE CALME » du 8 septembre, qui neutralise les décors
// perpétuels, écrit noir sur blanc dans son commentaire
//
//     « les vingt fichiers qui écrivent className="qb-halo" restent valides »
//
// alors que **zéro fichier** l'écrit. Deux fichiers de test montaient la garde
// sur cette neutralisation. Ils étaient verts. Ils ne prouvaient rien.
//
// ── Le second angle mort : une protection qu'une règle plus bas annule ────
//
// `mouvementQuiSeCoupe` vérifie que chaque image-clé jouée par une classe est
// coupée sous `prefers-reduced-motion`. Sa méthode : la classe est-elle nommée
// dans un bloc `@media (prefers-reduced-motion: reduce)` ? C'est nécessaire, et
// ce n'est pas suffisant — parce qu'une règle ÉCRITE PLUS BAS peut remettre
// l'animation, et gagner.
//
// Le cas réel, dans la feuille, au 1er décembre :
//
//   l.698   @media (prefers-reduced-motion: reduce) {
//             .qlogo-gold { animation: none !important; }     ← la protection
//           }
//   l.1879  .qlogo-gold { animation: omGoldSettle 1.2s … !important; }  ← hors média
//
// Les deux ont la même spécificité (une classe), les deux sont `!important`, et
// un média n'ajoute pas de spécificité : **la seconde gagne, parce qu'elle est
// écrite plus bas**. La personne qui a demandé « réduire les animations » voyait
// l'or balayer le mot pendant 1,2 seconde. La garde, elle, voyait la ligne 698
// et se taisait.
//
// Ici, le mal était contenu : personne ne portait `.qlogo-gold`. Mais la garde
// serait restée muette le jour où quelqu'un l'aurait reportée.
//
// ── Ce que ce module ne prétend pas être ──────────────────────────────────
//
// Pas un moteur de cascade. Trois limites assumées :
//
//   · un nom de classe assemblé à l'exécution (`qf-${type}`) est déclaré
//     « composable », pas « porté » : on ne peut pas prouver qu'il existe, donc
//     on ne prétend pas qu'il n'existe pas ;
//   · la comparaison de spécificité se limite au cas où les deux sélecteurs
//     tiennent sur la MÊME classe seule (avec ou sans pseudo-classes). C'est le
//     cas réel rencontré, et le seul où « plus bas gagne » est certain sans
//     compter les poids ;
//   · un porteur qui viendrait d'ailleurs que du dépôt — une base de données,
//     du HTML collé — échappe au balayage. Aucune classe de chrome applicatif
//     n'arrive par là, et c'est dit plutôt que supposé.
//
// Pur -> testable (styleQuiVise.test.ts).

import { sansCommentaires } from "./codeSeul"

export type FichierDuProduit = { fichier: string; code: string }

/** Une règle de la feuille : ses sélecteurs, son corps, et où elle commence. */
export type RegleCss = {
  /** Les sélecteurs de la règle, découpés sur les virgules de premier niveau. */
  selecteurs: string[]
  /** Le corps, entre accolades, déclarations seules. */
  corps: string
  /** Index du caractère où commence le sélecteur, pour comparer « plus bas ». */
  position: number
  /** Les at-rules qui l'englobent, de l'extérieur vers l'intérieur. */
  englobants: string[]
}

export type Classement = {
  /** Un fichier du dépôt écrit ce nom entier. */
  portees: string[]
  /** Aucun fichier ne l'écrit, mais un préfixe assemblé à l'exécution pourrait le produire. */
  composees: string[]
  /** Personne. Ni nom entier, ni préfixe. */
  orphelines: string[]
}

export type ProtectionAnnulee = {
  classe: string
  propriete: string
  /** La ligne qui protège (dans un bloc reduced-motion). */
  protege: number
  /** La ligne qui annule (plus bas, hors du média, `!important`). */
  annule: number
  valeurQuiRevient: string
}

/** Retire les commentaires CSS sans déplacer un seul caractère. */
export function feuilleSansCommentaires(css: string): string {
  let out = ""
  let i = 0
  while (i < css.length) {
    if (css[i] === "/" && css[i + 1] === "*") {
      const fin = css.indexOf("*/", i + 2)
      const j = fin === -1 ? css.length : fin + 2
      // Blanchir sur place : les positions et les numéros de ligne survivent.
      for (let k = i; k < j; k++) out += css[k] === "\n" ? "\n" : " "
      i = j
      continue
    }
    out += css[i]
    i++
  }
  return out
}

/** Découpe une liste de sélecteurs sur les virgules de premier niveau. */
export function decouperSelecteurs(liste: string): string[] {
  const out: string[] = []
  let courant = ""
  let prof = 0
  for (const c of liste) {
    if (c === "(" || c === "[") prof++
    else if (c === ")" || c === "]") prof--
    if (c === "," && prof === 0) {
      out.push(courant.trim())
      courant = ""
      continue
    }
    courant += c
  }
  if (courant.trim()) out.push(courant.trim())
  return out
}

/** Toutes les règles de la feuille, at-rules englobantes comprises. */
export function reglesDeLaFeuille(css: string): RegleCss[] {
  const net = feuilleSansCommentaires(css)
  const out: RegleCss[] = []
  const pile: string[] = []
  let i = 0
  let debut = 0
  while (i < net.length) {
    const c = net[i]
    if (c === "{") {
      const tete = net.slice(debut, i).trim()
      if (tete.startsWith("@")) {
        pile.push(tete)
      } else {
        // Trouver la fermante de CETTE règle.
        let j = i + 1
        let prof = 1
        while (j < net.length && prof > 0) {
          if (net[j] === "{") prof++
          else if (net[j] === "}") prof--
          j++
        }
        out.push({
          selecteurs: decouperSelecteurs(tete),
          corps: net.slice(i + 1, j - 1),
          position: debut + (net.slice(debut).length - net.slice(debut).trimStart().length),
          englobants: [...pile],
        })
        i = j
        debut = j
        continue
      }
      i++
      debut = i
      continue
    }
    if (c === "}") {
      pile.pop()
      i++
      debut = i
      continue
    }
    if (c === ";") {
      i++
      debut = i
      continue
    }
    i++
  }
  return out
}

/** Les noms de classe d'un sélecteur. `.a.b:hover .c` -> a, b, c */
export function classesDUnSelecteur(selecteur: string): string[] {
  // Un `.` dans `:not(.x)` compte aussi : la classe est bien visée.
  return [...selecteur.matchAll(/\.([A-Za-z_][\w-]*)/g)].map((m) => m[1])
}

/** Toutes les classes que la feuille déclare. */
export function classesDeLaFeuille(css: string): string[] {
  const vues = new Set<string>()
  for (const r of reglesDeLaFeuille(css)) {
    for (const s of r.selecteurs) for (const c of classesDUnSelecteur(s)) vues.add(c)
  }
  return [...vues].sort()
}

/**
 * Le produit, commentaires blanchis.
 *
 * Indispensable, et trouvé en se faisant prendre : la première version de ce
 * module citait `.qlogo-gold` dans son propre commentaire d'en-tête, pour
 * raconter le défaut. Le balayage a lu cette prose et a déclaré la classe
 * PORTÉE. Un module qui documente un cadavre le ressuscite — c'est très
 * exactement ce que `codeSeul` existe pour empêcher, et il fallait l'appeler.
 */
function produitSansProse(produit: readonly FichierDuProduit[]): string[] {
  return produit.map((f) => sansCommentaires(f.code))
}

/**
 * Les préfixes que le code assemble à l'exécution : `` `qf-${type}` ``.
 *
 * On exige un tiret et trois caractères. Sans cette exigence, un `` `q${x}` ``
 * suffirait à déclarer tout le produit incontrôlable, et le balayage ne dirait
 * plus jamais non.
 */
export function prefixesAssembles(produit: readonly FichierDuProduit[]): string[] {
  const vus = new Set<string>()
  for (const code of produitSansProse(produit)) {
    for (const m of code.matchAll(/["'`]([A-Za-z][\w-]*)\$\{/g)) {
      const p = m[1]
      if (p.length >= 3 && p.includes("-")) vus.add(p)
    }
  }
  return [...vus].sort()
}

/** Porté, composable, ou orphelin — pour chaque classe de la feuille. */
export function classerLesClasses(entree: {
  css: string
  produit: readonly FichierDuProduit[]
}): Classement {
  const prefixes = prefixesAssembles(entree.produit)
  const sources = produitSansProse(entree.produit)
  const out: Classement = { portees: [], composees: [], orphelines: [] }
  for (const c of classesDeLaFeuille(entree.css)) {
    const motif = new RegExp(`(?<![\\w-])${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`)
    if (sources.some((s) => motif.test(s))) out.portees.push(c)
    else if (prefixes.some((p) => c.startsWith(p))) out.composees.push(c)
    else out.orphelines.push(c)
  }
  return out
}

/** Le sélecteur tient-il sur cette seule classe (pseudo-classes permises) ? */
function tientSurLaSeuleClasse(selecteur: string, classe: string): boolean {
  const classes = classesDUnSelecteur(selecteur)
  if (classes.length !== 1 || classes[0] !== classe) return false
  // Pas de descendant, pas d'id, pas de deuxième élément : sinon la spécificité
  // diffère et « plus bas gagne » n'est plus certain.
  const reste = selecteur.replace(/\.[A-Za-z_][\w-]*/g, "").trim()
  return !/[#\s>+~]/.test(reste)
}

const DECLARATION = /(^|;)\s*(animation|transition)\s*:\s*([^;]*?)\s*!important/gi

/**
 * Une protection écrite sous `prefers-reduced-motion` qu'une règle plus bas,
 * hors du média, remet en place — et gagne, parce qu'un média n'ajoute pas de
 * spécificité.
 */
export function protectionsAnnulees(css: string): ProtectionAnnulee[] {
  const regles = reglesDeLaFeuille(css)
  const ligneDe = (pos: number) => css.slice(0, pos).split("\n").length
  const sousMouvementReduit = (r: RegleCss) =>
    r.englobants.some((e) => /prefers-reduced-motion:\s*reduce/.test(e))

  const out: ProtectionAnnulee[] = []
  for (const r of regles) {
    if (!sousMouvementReduit(r)) continue
    for (const d of r.corps.matchAll(DECLARATION)) {
      const propriete = d[2].toLowerCase()
      if (!/^none$/i.test(d[3].trim())) continue // seule `none` est une coupure franche
      for (const s of r.selecteurs) {
        const classes = classesDUnSelecteur(s)
        if (classes.length !== 1) continue
        const classe = classes[0]
        if (!tientSurLaSeuleClasse(s, classe)) continue

        for (const autre of regles) {
          if (autre.position <= r.position) continue // écrite plus haut : elle perd
          if (sousMouvementReduit(autre)) continue // elle dit la même chose
          if (!autre.selecteurs.some((s2) => tientSurLaSeuleClasse(s2, classe))) continue
          for (const d2 of autre.corps.matchAll(DECLARATION)) {
            if (d2[2].toLowerCase() !== propriete) continue
            if (/^none$/i.test(d2[3].trim())) continue // elle coupe aussi : pas un conflit
            out.push({
              classe,
              propriete,
              protege: ligneDe(r.position),
              annule: ligneDe(autre.position),
              valeurQuiRevient: d2[3].trim(),
            })
          }
        }
      }
    }
  }
  return out
}

/** Les images-clés que plus personne ne joue : ni une classe, ni un style inline. */
export function imagesClesSansJoueur(entree: {
  css: string
  produit: readonly FichierDuProduit[]
}): string[] {
  const net = feuilleSansCommentaires(entree.css)
  const declarees = [...net.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1])
  const regles = reglesDeLaFeuille(entree.css)
  const sources = entree.produit.map((f) => sansCommentaires(f.code))

  const out: string[] = []
  for (const k of new Set(declarees)) {
    const motif = new RegExp(`(?<![\\w-])${k}(?![\\w-])`)
    const parUneRegle = regles.some((r) => /animation(-name)?\s*:/.test(r.corps) && motif.test(r.corps))
    const enLigne = sources.some((s) => motif.test(s))
    if (!parUneRegle && !enLigne) out.push(k)
  }
  return out.sort()
}
