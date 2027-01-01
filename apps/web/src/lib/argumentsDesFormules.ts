// argumentsDesFormules.ts — les arguments COURTS de chaque formule, montrés sur
// les cartes de l'accueil ET de /upgrade (une seule liste depuis le 30 déc. :
// /upgrade déroulait seize lignes par carte, l'accueil six, et pas les mêmes).
// Le détail complet vit dans le comparatif (PLAN_COMPARISON, lib/plans).


// Bénéfices orientés résultat (Pb 12) — on vend ce que ça apporte, pas une liste de specs.
//
// Cette liste est écrite à la main, en prose commerciale : c'est voulu, l'accueil
// ne parle pas comme une fiche technique. Mais elle avait divergé de lib/plans.ts
// sans que rien ne le signale (relevé du 11 septembre : /upgrade vendait la
// génération IA, l'accueil n'en parlait pas). Chaque ligne porte donc désormais
// la même PREUVE que la grille détaillée, et `app/promessesTenues.test.ts`
// vérifie qu'elle se résout sur le plan concerné. La prose reste libre ; ce
// qu'elle affirme, non.
export const ARGUMENTS_DES_FORMULES: Record<string, { text: string; ok: boolean; preuve?: string }[]> = {
  free: [
    // 31 déc. : la durée est déjà dite à côté du prix (« 0 € pendant 30 jours ») sur
    // les deux écrans qui montrent cette liste ; la répéter une ligne plus bas pesait.
    { text: "1 page en ligne avec son QR", ok: true, preuve: "limits.pages" },
    { text: "QR vers un lien : illimités, dont 1 modifiable après impression", ok: true, preuve: "limits.qr" },
    { text: "Vues illimitées", ok: true, preuve: "limits.views" },
    { text: "Statistiques des pages : jour, appareil, pays", ok: true, preuve: "produit:app/dashboard/analytics/AnalyticsClient.tsx" },
    // L'atelier d'impression est gratuit pour tous : il était vendu dans la
    // colonne payante, à un commerçant qui l'avait déjà (lot v130).
    { text: "Imprimez vos QR : chevalets, affiches, autocollants", ok: true, preuve: "caps.printStudio" },
    { text: "Votre page sans la mention QRowg", ok: false },
    { text: "Votre propre nom de domaine", ok: false },
  ],
  // Starter vend UNE chose, et la grille doit la dire en premier : la page cesse
  // de porter le nom d'un autre. Le reste du palier est un confort ; c'est cette
  // ligne-là qui fait payer le premier euro.
  starter: [
    { text: "Votre page sans la mention QRowg", ok: true, preuve: "caps.removeBranding" },
    // 31 déc. : « 3 QR de page actifs · 5 QR modifiables » mêlait deux comptes en
    // jargon. Une idée par ligne, avec les mots de la carte gratuite. « Pages en ligne »
    // serait faux : un brouillon porte aussi un QR actif (nomsEtQuotas.test).
    { text: "3 pages avec leur QR", ok: true, preuve: "limits.pages" },
    { text: "5 QR vers un lien modifiables après impression", ok: true, preuve: "limits.dyn" },
    { text: "QR personnalisé : couleurs, formes, logo", ok: true, preuve: "caps.qrStudioAdvanced" },
    { text: "QR transparent, à poser sur vos propres visuels", ok: true, preuve: "caps.exportFormats" },
    { text: "Statistiques des QR vers un lien et exports", ok: false },
    { text: "Votre propre nom de domaine", ok: false },
  ],
  // v1331 : comme Multi-sites, la carte dit ce qu'elle AJOUTE, puis renvoie au palier
  // du dessous. « Changez la destination… » et « sans mention QRowg » figuraient déjà
  // chez Essentiel, juste à côté ; et le quota, 2ᵉ ligne chez Essentiel, arrivait ici
  // en dernier — on ne pouvait pas comparer d'un coup d'œil.
  pro: [
    { text: "10 pages avec leur QR", ok: true, preuve: "limits.pages" },
    { text: "20 QR vers un lien modifiables après impression", ok: true, preuve: "limits.dyn" },
    // 1er janv. 2027 : la même ligne que celle qu'Essentiel barre. Avant, la carte
    // disait « Scans et vues par jour, source, appareil, ville et pays » — une mesure
    // que TOUTES les formules ont pour les pages ; ce qui s'ajoute ici, ce sont les
    // statistiques des QR vers un lien (caps.dynStatsDetaillees) et les exports.
    { text: "Statistiques des QR vers un lien et exports", ok: true, preuve: "caps.dynStatsDetaillees" },
    { text: "Fichiers prêts pour l’imprimeur : PDF, SVG, PNG transparent", ok: true, preuve: "caps.exportFormats" },
    { text: "Votre propre nom de domaine", ok: true, preuve: "caps.dynDomaineMarque" },
    { text: "Tout ce que comprend Essentiel", ok: true, preuve: "caps.removeBranding" },
  ],
  // La promesse de l'accueil (« sur les écrans et sur les réseaux ») se paie ici :
  // elle doit donc se LIRE ici (30 déc. — elle n'apparaissait sur aucune carte).
  business: [
    { text: "Plusieurs établissements, une seule facture", ok: true, preuve: "limits.pages" },
    { text: "Vos visuels pour les réseaux et l’écran TV, prêts depuis votre page", ok: true, preuve: "produit:app/dashboard/studio/page.tsx" },
    { text: "Travaillez à plusieurs, jusqu’à 5 membres", ok: true, preuve: "limits.team" },
    { text: "Plusieurs QR créés d’un coup depuis un tableur", ok: true, preuve: "caps.dynEnMasse" },
    { text: "Tout ce que comprend Établissement", ok: true, preuve: "caps.printStudio" },
  ],
}
