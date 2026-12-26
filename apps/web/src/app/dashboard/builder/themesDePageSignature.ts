// themesDePageSignature.ts — les trois cent soixante-huit thèmes de page « Signature QRowg » assortis aux styles d'affiche du
// Studio (v701, v704, v705, v708, v710, v718, v720, v751, v753, v755, v757, v759, v761, v763, v765, v767, v770, v772, v775, v777, v779, v781, v783, v785, v787, v789, v791, v793, v795, v797, v799, v801, v803, v805, v807, v809, v811, v813, v815, v817, v819, v821, v823, v825, v827, v829) : la page et l'affiche d'un commerce se répondent (même nom, même fond, voir
// lib/studio/pageAssortie.ts). Sortis d'editorPresets.ts, qui dépassait son plafond de lignes ; PRESET_THEMES les
// reprend tels quels, à la même place. Données pures.

import type { PageTheme } from "./types"
import { SIGNATURE_A } from "./themesDePageSignatureA"
import { SIGNATURE_B } from "./themesDePageSignatureB"
import { SIGNATURE_C } from "./themesDePageSignatureC"
import { SIGNATURE_D } from "./themesDePageSignatureD"
import { SIGNATURE_E } from "./themesDePageSignatureE"

// v868 : découpé en cinq fichiers (plafond de 800 lignes) ; même ordre, mêmes clés.
export const THEMES_DE_PAGE_SIGNATURE: Record<string, PageTheme> = { ...SIGNATURE_A, ...SIGNATURE_B, ...SIGNATURE_C, ...SIGNATURE_D, ...SIGNATURE_E }
