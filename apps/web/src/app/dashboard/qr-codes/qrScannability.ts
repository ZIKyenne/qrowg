// =============================================================================
// qrScannability.ts — LE moteur de lisibilité d'un QR. Un seul, désormais.
//
// Estime, à partir de la config (couleurs, correction d'erreur, logo, modules,
// marge), un score 0..100 + un niveau + des problèmes NOMMÉS, chacun avec sa
// correction. Aucune dépendance au DOM / à Fabric -> entièrement testable.
//
// ── Il y avait deux juges. Voici lequel fait foi, et pourquoi (v432) ───────
//
// `diagnosticQr.ts` notait le même objet avec d'autres règles. v428 a chiffré
// l'écart sur 337 configurations réalistes : jamais de contradiction franche,
// mais un cran de désaccord dans 58 % des cas — le même QR « bon » pour l'un
// et « moyen » pour l'autre. Son en-tête disait : « il faudra choisir lequel
// fait foi ».
//
// Celui-ci fait foi. Trois raisons, toutes vérifiables :
//
//   · c'est lui que le produit montre (la jauge du Studio) ;
//   · il lit les seuils PARTAGÉS de `lib/contrasteQr`, quand l'autre
//     réécrivait 2 / 3 / 4,5 en dur — l'exacte dette que `contrasteQr` a été
//     écrit pour solder ;
//   · il juge trois facteurs que l'autre ignorait : le contraste des YEUX du
//     code (les trois carrés que le téléphone cherche en premier), le QR en
//     négatif, et la couleur la plus PÂLE d'un dégradé.
//
// Mais l'autre était plus riche, et c'est cette richesse qui manquait au
// produit. Elle est ici : des problèmes nommés un par un, une correction par
// problème, la taille minimale d'impression, et la marge comptée en MODULES
// comme la norme le demande (`margeQr.MODULES_SILENCE`).
//
// Ce qui n'a PAS été repris : le contrôle « couleurs proches » (distance
// chromatique), qui parlait d'« écrans à faible gamme ». Un lecteur de QR
// travaille sur la luminance, que le contraste mesure déjà. On ne garde que ce
// qui se mesure.
//
// ── Le défaut que ce lot répare ───────────────────────────────────────────
//
// La jauge affichait un bouton « Corriger » qui ne savait faire qu'une chose :
// noir sur blanc, fond opaque. Mesuré le 2 décembre : un QR noir sur blanc
// (contraste 21:1) avec des yeux pâles, un logo à 30 % et aucune marge est
// classé « risqué » — score 14 — et le bouton « Corriger » ne change RIEN,
// puisque le contraste était déjà parfait. Le commerçant cliquait, la jauge
// restait rouge, et rien ne lui disait quoi faire. `correctionDeLisibilite`
// répare ce qui est cassé, pas ce que le bouton savait faire.
// =============================================================================

import { hexContrastRatio, relLuminance } from "./printPreflight"
import { CONTRASTE_INSUFFISANT, CONTRASTE_FAIBLE, CONTRASTE_JUSTE, CONTRASTE_FRANC } from "@/lib/contrasteQr"
import { MODULES_SILENCE } from "./margeQr"
import { coteMinimumMm, mesuresDeLecture, VALIDER_PAR_UN_SCAN } from "@/lib/lectureDuQr"

export type Ecc = "L" | "M" | "Q" | "H"
export type QrScanLevel = "excellent" | "bon" | "moyen" | "risque"

export type QrScanInput = {
  fg: string                 // couleur des modules
  bg: string                 // couleur du fond
  transparent?: boolean      // fond transparent (imprime sur un support inconnu)
  ecc?: Ecc                  // niveau de correction d'erreur
  dotStyle?: string          // style des modules (square, dot, neon, luxury...)
  hasLogo?: boolean          // logo appose au centre
  /** Marge tranquille, en MODULES (comme la norme et comme margeQr). Absente = non réglée. */
  margin?: number
  // Vague 3 (23 nov.) : trois réglages que la note ignorait.
  gradient?: string          // "none" | "linear" | "radial" | "diagonal"
  fg2?: string               // seconde couleur du dégradé des modules
  eyeColor?: string          // couleur du point central des yeux
  cornerColor?: string       // couleur du cadre des yeux
  logoSize?: number          // largeur du logo, en % de la largeur du QR
}

/** Bloquant : le code risque de ne pas se lire. Risque : il se lira mal. Info : à savoir. */
export type SeveriteDeLisibilite = "bloquant" | "risque" | "info"

/** Ce qu'il faut changer pour réparer un problème. Les champs absents ne bougent pas. */
export type CorrectionDeLisibilite = {
  fg?: string
  bg?: string
  transparent?: boolean
  ecc?: Ecc
  logoSize?: number
  margin?: number
  gradient?: string
  fg2?: string
}

export type ProblemeDeLisibilite = {
  /** Identifiant stable, pour les tests et pour cibler un réglage. */
  id: string
  severite: SeveriteDeLisibilite
  /** La phrase montrée au commerçant. */
  message: string
  /** Points retirés du score. */
  penalite: number
  /** Le réglage qui répare, quand il y en a un. */
  correction?: CorrectionDeLisibilite
  /** Le libellé du geste, quand il y a une correction. */
  geste?: string
}

export type QrScanResult = {
  score: number              // 0..100 (borne)
  level: QrScanLevel
  label: string              // libelle FR du niveau
  contrast: number | null    // ratio WCAG 1..21 (null si couleur invalide)
  inverted: boolean          // modules plus clairs que le fond (QR "en negatif")
  advices: string[]          // conseils, du plus prioritaire au moins prioritaire
  /** Les problèmes nommés, du plus pénalisant au moins pénalisant. */
  problemes: ProblemeDeLisibilite[]
  /** Côté minimum à l'impression, en mm — `null` si le contraste est illisible. */
  coteMinimumMm: number | null
  /** Ce qui se mesure, à montrer à la place d'une note : contraste, marge, taille, distance. */
  mesures: string
}

const LEVEL_LABEL: Record<QrScanLevel, string> = {
  excellent: "Excellente lisibilité",
  bon:       "Bonne lisibilité",
  moyen:     "Lisibilité moyenne",
  risque:    "Lisibilité risquée",
}

// Modules dont le trace est fin / arrondi : moins de definition a petite taille.
const DELICATE_DOTS = new Set(["dot", "dots", "neon", "minimal", "luxury", "classy"])

/** Le noir sur blanc : la référence, et la correction de dernier recours. */
const NOIR_SUR_BLANC = { fg: "#080808", bg: "#FFFFFF", transparent: false } as const

// Evalue la scannabilite. Deterministe : memes entrees -> meme sortie.
export function qrScannability(input: QrScanInput): QrScanResult {
  const { fg, bg, transparent, ecc = "M", dotStyle, hasLogo, margin, gradient, fg2, eyeColor, cornerColor, logoSize } = input
  const notes: ProblemeDeLisibilite[] = []
  const note = (p: ProblemeDeLisibilite) => notes.push(p)

  // --- Contraste modules / fond (le facteur nº1) --------------------------
  // Un dégradé n'est lisible que par sa couleur la PLUS PÂLE : c'est elle qui compte.
  const degrade = !!gradient && gradient !== "none" && !!fg2
  const contrastFg = transparent ? null : hexContrastRatio(fg, bg)
  const contrastFg2 = degrade && !transparent ? hexContrastRatio(fg2!, bg) : null
  const contrast = contrastFg != null && contrastFg2 != null ? Math.min(contrastFg, contrastFg2) : contrastFg
  if (transparent) {
    note({ id: "fond-transparent", severite: "risque", penalite: 22,
      message: "Fond transparent : imprimez le QR sur un aplat clair et uni, jamais sur une photo.",
      correction: { transparent: false, bg: NOIR_SUR_BLANC.bg }, geste: "Mettre un fond blanc" })
  } else if (contrast == null) {
    note({ id: "couleur-invalide", severite: "bloquant", penalite: 55,
      message: "Couleur de QR ou de fond invalide.",
      correction: { ...NOIR_SUR_BLANC }, geste: "Revenir au noir sur blanc" })
  } else if (contrast < CONTRASTE_INSUFFISANT) {
    note({ id: "contraste-insuffisant", severite: "bloquant", penalite: 62,
      message: "Contraste insuffisant : le QR sera probablement illisible. Foncez les modules ou éclaircissez le fond.",
      correction: { ...NOIR_SUR_BLANC }, geste: "Passer en noir sur blanc" })
  } else if (contrast < CONTRASTE_FAIBLE) {
    note({ id: "contraste-faible", severite: "bloquant", penalite: 40,
      message: "Contraste faible : risque de non-lecture à l'impression. Visez un fond clair et des modules foncés.",
      correction: { ...NOIR_SUR_BLANC }, geste: "Passer en noir sur blanc" })
  } else if (contrast < CONTRASTE_JUSTE) {
    note({ id: "contraste-juste", severite: "risque", penalite: 18,
      message: "Contraste juste : acceptable, mais un fond plus clair fiabilisera le scan.",
      correction: { ...NOIR_SUR_BLANC }, geste: "Passer en noir sur blanc" })
  } else if (contrast < CONTRASTE_FRANC) {
    note({ id: "contraste-bon", severite: "info", penalite: 5,
      message: "Bon contraste — idéalement noir sur blanc pour une marge maximale." })
  }

  if (degrade && contrastFg != null && contrastFg2 != null && contrastFg2 < contrastFg && contrast != null && contrast < CONTRASTE_JUSTE) {
    note({ id: "degrade-pale", severite: "info", penalite: 4,
      message: "Dégradé : sa couleur la plus claire se confond avec le fond. Foncez la seconde couleur du dégradé.",
      correction: { gradient: "none", fg2: "" }, geste: "Retirer le dégradé" })
  }

  // --- Les yeux (les trois carrés que le téléphone cherche en premier) ------
  if (!transparent) {
    const yeux = [eyeColor, cornerColor].filter((c): c is string => !!c && c.trim() !== "")
    const pire = yeux.map(c => hexContrastRatio(c, bg)).filter((x): x is number => x != null).sort((a, b) => a - b)[0]
    if (pire != null && pire < CONTRASTE_FAIBLE) {
      note({ id: "yeux-pales", severite: "bloquant", penalite: 30,
        message: "Les repères du QR (les trois carrés des coins) manquent de contraste : le téléphone ne trouve plus le code. Foncez-les.",
        // Les yeux reprennent la couleur des modules : une seule décision, pas deux.
        correction: {}, geste: "Repères de la couleur du QR" })
    } else if (pire != null && pire < CONTRASTE_JUSTE) {
      note({ id: "yeux-clairs", severite: "risque", penalite: 10,
        message: "Les repères du QR sont un peu pâles : un téléphone ancien aura du mal à le trouver.",
        correction: {}, geste: "Repères de la couleur du QR" })
    }
  }

  // --- QR "en negatif" (modules clairs sur fond fonce) --------------------
  const lf = relLuminance(fg), lb = relLuminance(bg)
  const inverted = !transparent && lf != null && lb != null && lf > lb
  if (inverted) {
    note({ id: "negatif", severite: "risque", penalite: 15,
      message: "QR en négatif (clair sur foncé) : certains lecteurs anciens échouent. Préférez foncé sur clair.",
      correction: { fg: bg, bg: fg }, geste: "Inverser les couleurs" })
  }

  // --- Correction d'erreur (robustesse) -----------------------------------
  if (hasLogo && (ecc === "L" || ecc === "M")) {
    note({ id: "ecc-logo", severite: "bloquant", penalite: 20,
      message: "Logo au centre : passez la correction d'erreur à Q ou H, sinon le code peut devenir illisible.",
      correction: { ecc: "H" }, geste: "Passer la correction en H" })
  } else if (hasLogo && ecc === "Q") {
    note({ id: "ecc-logo-q", severite: "info", penalite: 5,
      message: "Avec un logo, la correction d'erreur H offre la meilleure marge.",
      correction: { ecc: "H" }, geste: "Passer la correction en H" })
  } else if (!hasLogo && ecc === "L") {
    note({ id: "ecc-basse", severite: "risque", penalite: 8,
      message: "Correction d'erreur basse (L) : passez au moins à M pour l'impression.",
      correction: { ecc: "M" }, geste: "Passer la correction en M" })
  }

  // --- Taille du logo : il masque des modules -------------------------------
  if (hasLogo && typeof logoSize === "number") {
    if (logoSize > 25) {
      note({ id: "logo-trop-grand", severite: "risque", penalite: 18,
        message: "Logo trop grand : il cache trop de modules. Réduisez-le sous 22 % de la largeur.",
        correction: { logoSize: 20 }, geste: "Réduire le logo à 20 %" })
    } else if (logoSize > 22) {
      note({ id: "logo-grand", severite: "info", penalite: 6,
        message: "Logo assez grand : gardez la correction d'erreur H et testez le scan.",
        correction: { logoSize: 20 }, geste: "Réduire le logo à 20 %" })
    }
  }

  // --- Style des modules ---------------------------------------------------
  if (dotStyle && DELICATE_DOTS.has(dotStyle)) {
    note({ id: "modules-delicats", severite: "info", penalite: 6,
      message: "Modules fins ou arrondis : imprimez le QR assez grand pour qu'ils restent nets." })
  }

  // --- Marge tranquille, en modules ----------------------------------------
  // La norme ISO/IEC 18004 en demande quatre (margeQr.MODULES_SILENCE). La
  // version précédente ne voyait que l'absence TOTALE de marge : une marge de
  // deux modules passait sans un mot, alors que l'autre juge la refusait.
  if (typeof margin === "number" && Number.isFinite(margin)) {
    if (margin <= 0) {
      note({ id: "marge-absente", severite: "risque", penalite: 12,
        message: "Aucune marge blanche : laissez une zone claire tout autour du QR.",
        correction: { margin: MODULES_SILENCE }, geste: `Porter la marge à ${MODULES_SILENCE} modules` })
    } else if (margin < MODULES_SILENCE) {
      note({ id: "marge-courte", severite: "risque", penalite: 8,
        message: `Marge trop courte : ${Math.round(margin)} module${margin >= 2 ? "s" : ""} au lieu des ${MODULES_SILENCE} que demande la norme.`,
        correction: { margin: MODULES_SILENCE }, geste: `Porter la marge à ${MODULES_SILENCE} modules` })
    }
  }

  const totalPenalty = notes.reduce((s, n) => s + n.penalite, 0)
  const score = Math.max(0, Math.min(100, 100 - totalPenalty))

  const level: QrScanLevel =
    score >= 85 ? "excellent" :
    score >= 70 ? "bon" :
    score >= 50 ? "moyen" : "risque"

  const problemes = [...notes].sort((a, b) => b.penalite - a.penalite)
  const advices = problemes.filter(n => n.penalite >= 5).map(n => n.message)

  return {
    score, level, label: LEVEL_LABEL[level], contrast, inverted, advices, problemes,
    coteMinimumMm: coteMinimumMm(contrast),
    mesures: mesuresDeLecture({ contraste: contrast, silenceModules: margin }),
  }
}

/**
 * La correction à appliquer en un geste : tout ce qui est réparable, réparé.
 *
 * Elle existe parce que le bouton « Corriger » de la jauge ne savait faire que
 * « noir sur blanc » — inopérant dès que le problème était ailleurs (yeux
 * pâles, logo trop grand, marge absente). On répare du plus pénalisant au
 * moins pénalisant, et une correction déjà décidée n'est pas défaite.
 *
 * `null` quand il n'y a rien à réparer, ou rien de réparable — l'écran n'a
 * alors aucun bouton à proposer, et c'est la bonne réponse.
 */
export function correctionDeLisibilite(r: Pick<QrScanResult, "problemes">): { correction: CorrectionDeLisibilite; gestes: string[] } | null {
  const correction: CorrectionDeLisibilite = {}
  const gestes: string[] = []
  for (const p of r.problemes) {
    if (!p.correction || !p.geste) continue
    let utile = false
    for (const [k, v] of Object.entries(p.correction) as [keyof CorrectionDeLisibilite, unknown][]) {
      if (correction[k] === undefined) { (correction as Record<string, unknown>)[k] = v; utile = true }
    }
    // Un geste sans réglage (aligner les yeux sur les modules) reste un geste :
    // l'écran sait quoi faire de son identifiant, et le commerçant doit le lire.
    if (utile || Object.keys(p.correction).length === 0) gestes.push(p.geste)
  }
  if (!gestes.length) return null
  return { correction, gestes }
}

// Couleur d'accent associee a un niveau (pour la jauge). Purement presentational
// mais garde ici pour rester la seule source de verite du mapping niveau -> sens.
export function scanLevelColor(level: QrScanLevel): string {
  switch (level) {
    case "excellent": return "#2FBF71"
    case "bon":       return "#7FB800"
    case "moyen":     return "#E8A33D"
    case "risque":    return "#E5484D"
  }
}

export { VALIDER_PAR_UN_SCAN }
