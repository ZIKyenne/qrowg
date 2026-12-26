// C1 — LE LEXIQUE DU STUDIO (docs/STUDIO-ROADMAP-MAXIMUM.md § 3, validé le 23 déc.).
//
// Un seul mot par chose, celui du gérant : « annonce » (pas création, projet),
// « visuel » (pas support), « Styles » (pas modèles), « Story du jour J »,
// « Affiche », « Écran de la salle », « Déplacer et redimensionner »,
// « Couleur principale ». Les mots retirés ne doivent plus apparaître dans un
// texte que l'on lit à l'écran : le banc `lexique.test.ts` les cherche dans
// les fichiers de l'interface du Studio.

import { sansCommentaires } from "../codeSeul"

/** Les mots retirés, chacun avec celui qui le remplace. */
export const MOTS_RETIRES: readonly { motif: RegExp; dire: string }[] = [
  { motif: /\bcréations?\b/i, dire: "annonce" },
  { motif: /\bsupports?\b/i, dire: "visuel" },
  { motif: /\bmodèles?\b/i, dire: "style" },
  { motif: /\bpilote\b/i, dire: "(rien : jargon interne)" },
  { motif: /\bversion \d/i, dire: "(rien) ou « Enregistré »" },
  { motif: /Story rappel/, dire: "Story du jour J" },
  { motif: /Affiche (A4|imprimée)/, dire: "Affiche" },
  { motif: /Écran (16:9|du bar)/, dire: "Écran de la salle" },
  { motif: /Retouches fines/, dire: "Déplacer et redimensionner" },
  { motif: /Couleur d(?:'|&apos;|’)accent/, dire: "Couleur principale" },
  { motif: /C(?:'|&apos;|’)est publié/, dire: "Marquer comme publié" },
  { motif: /Je ne le publie pas/, dire: "Je n'utilise pas ce visuel" },
  // C6 — les libellés obscurs relevés un par un.
  { motif: /voix d(?:'|&apos;|’)une autre/, dire: "La police du titre se choisit parmi celles du style" },
  { motif: /Teinte du style/, dire: "Aux couleurs du style" },
  { motif: /créée à la main/, dire: "saisie à la main" },
  { motif: /Prêtes ou publiées/, dire: "Vos autres annonces" },
  { motif: /^Vérifier$/, dire: "Relancer si bloqué (un verbe a un objet)" },
]

/** Ce qu'un fichier .tsx donne à lire : texte entre balises et chaînes à plusieurs mots, commentaires ôtés. */
export function textesLisibles(source: string): string[] {
  // Le décommenteur partagé (lib/codeSeul) : un seul pour tout le dépôt.
  const sans = sansCommentaires(source)
  const out: string[] = []
  for (const m of sans.matchAll(/>([^<>{}]*[A-Za-zÀ-ÿ][^<>{}]*)</g)) {
    const t = m[1].trim()
    // Du code entre deux comparaisons (`a > b … c < d`) n'est pas du texte.
    if (t && !/[=;]|&&|\|\||\w\(|\)\)|\n\s*\n|\b(const|let|return|await)\b/.test(t)) out.push(t)
  }
  for (const m of sans.matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) {
    // Ce qui est calculé (`${…}`) n'est pas lu tel quel : seul le texte autour compte.
    const t = (m[1] ?? m[2] ?? m[3] ?? "").replace(/\$\{[^}]*\}/g, "…").trim()
    // Une phrase : au moins deux mots, pas une liste de colonnes ni une classe CSS ni un chemin.
    // Deux guillemets qui encadrent du code (`const`, `return`…) ne font pas une phrase.
    if (!/\s/.test(t) || /\b(const|let|return|await|Record)\b/.test(t) || /_|^[a-z0-9 ,()!:.*-]+$/.test(t) || /^[@./]|\/api\//.test(t)) continue
    out.push(t)
  }
  return out
}

/** Les mots retirés trouvés dans un fichier, avec le mot à dire à la place. */
export function motsRetiresDans(source: string): { texte: string; dire: string }[] {
  return textesLisibles(source).flatMap(texte => MOTS_RETIRES.filter(r => r.motif.test(texte)).map(r => ({ texte, dire: r.dire })))
}
