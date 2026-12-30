// sectionsDuProduit.ts — LA liste des sections de l'espace connecté.
//
// Le menu de l'ordinateur (DashboardShell) et la feuille « Plus » du téléphone
// (MobileNav) la lisent tous les deux. Avant le 30 déc., chacun avait sa copie et
// elles avaient divergé (sous-titres différents, un module sans entrée d'un côté).
//
// Rangement par MÉTIER du commerçant, pas par outil — c'est ce qui permet d'ajouter
// les modules à venir sans désordre :
//
//   Tableau de bord   la journée en un coup d'œil
//   Pages             ma présence en ligne (pages, modèles, médias)
//   QR codes          les QR qui mènent ailleurs qu'à une page
//   Visuels           ce que je diffuse : réseaux, écran TV, impression
//   Statistiques      ce que ça rapporte
//   Messages          ce que mes clients me demandent (→ messagerie complète)
//   Équipe            les gens qui travaillent avec moi (→ planning, pointeuse)
//   Paramètres        le compte et ses réglages
//
// Ajouter un module : une ligne dans la section de son métier. Une section ne
// gagne une entrée de plus que si aucun métier existant ne la contient. Quand une
// section passe à plusieurs écrans, aucun ne garde le nom de la section (Équipe →
// « Membres », « Planning », « Pointeuse ») : le fil d'Ariane écrit « Groupe › Écran ». Un module
// pas encore construit n'apparaît PAS (aucune porte vers un écran vide).
// Recette complète (forme de l'écran, couleur, ton, gardes) : docs/AJOUTER-UN-MODULE.md.
// La garde lib/chaqueEcranASaPlace.test.ts le vérifie : tout écran de /dashboard
// est ici, ou dans sa liste HORS_MENU avec la raison ; une section garde ≤ 6 entrées.

import { MODELES_TOTAL } from "./plans"
import { SOUS_DOMAINES_ACTIFS } from "./adressesDuNom"

export type EntreeDeSection = {
  href: string
  /** Nom de l'icône (GLYPHES de DashboardShell). */
  glyph: string
  label: string
  /** Ce que l'écran contient, dit dans la feuille « Plus » du téléphone. */
  sub: string
  exact?: boolean
  /** D'autres routes qui allument cette entrée (le studio QR s'ouvre depuis « Mes pages »). */
  aussi?: string[]
  /** A déjà son onglet dans la barre du bas du téléphone : absent de « Plus ». */
  enBarre?: boolean
}

export type Section = {
  key: string
  label: string
  /** Le MÉTIER de la section (« Vos clients »). Titre de la section dans la feuille
   *  « Plus » quand elle s'y réduit à un écran du même nom (voir SECTIONS_DU_PLUS). */
  kicker: string
  glyph: string
  items: EntreeDeSection[]
}

/** Ce que contient l'écran Paramètres (sections Facturation, Sécurité, Notifications). */
export const SOUS_TITRE_PARAMETRES = "Formule, mot de passe, notifications"

export const SECTIONS: Section[] = [
  { key: "accueil", label: "Tableau de bord", kicker: "Votre espace", glyph: "dashboard", items: [
    { href: "/dashboard", glyph: "dashboard", label: "Tableau de bord", sub: "Votre journée en un coup d'œil", exact: true, enBarre: true },
  ] },
  { key: "pages", label: "Pages", kicker: "Construire", glyph: "templates", items: [
    { href: "/dashboard/pages", glyph: "templates", label: "Mes pages", sub: "Vos pages et leurs QR codes", aussi: ["/dashboard/qr-codes"], enBarre: true },
    { href: "/dashboard/templates", glyph: "templates", label: "Modèles", sub: `${MODELES_TOTAL} modèles par métier` },
    { href: "/dashboard/assets", glyph: "media", label: "Médias", sub: "Photos et fichiers réutilisables" },
  ] },
  // Le QR d'une page vit avec sa page ; ici, le QR qui mène ailleurs.
  // v1374 : un seul nom pour cet écran — la barre latérale, le fil d'Ariane et le titre disaient
  // « QR codes », « QR vers un lien » et « Créer un QR code ». On garde celui de « Créer » et des tarifs,
  // qui dit où le QR mène (le QR d'une page, lui, vit avec sa page).
  { key: "qr", label: "QR vers un lien", kicker: "Vos QR codes", glyph: "qr", items: [
    { href: "/dashboard/qr-link", glyph: "dynamic", label: "QR vers un lien", sub: "Site, Wi-Fi, téléphone" },
  ] },
  // Tout ce qui se DIFFUSE à partir de la page : visuels des réseaux, boucle de
  // l'écran TV (dans le Studio), supports imprimés.
  { key: "visuels", label: "Visuels", kicker: "Diffuser", glyph: "diffusion", items: [
    { href: "/dashboard/studio", glyph: "diffusion", label: "Studio", sub: "Stories, posts et boucle de l'écran TV" },
    { href: "/dashboard/print-studio", glyph: "print", label: "Atelier d'impression", sub: "Autocollants, chevalets, affiches" },
  ] },
  { key: "stats", label: "Statistiques", kicker: "Mesurer", glyph: "analytics", items: [
    { href: "/dashboard/analytics", glyph: "analytics", label: "Statistiques", sub: "Scans, visites et clics", enBarre: true },
  ] },
  // Des demandes de clients, pas une statistique (revue du 17 nov.).
  { key: "messages", label: "Messages", kicker: "Vos clients", glyph: "messages", items: [
    { href: "/dashboard/leads", glyph: "messages", label: "Messages", sub: "Demandes reçues depuis vos pages" },
  ] },
  // Sorti des Paramètres le 30 déc. : c'est ici que viendront le planning et la pointeuse.
  { key: "equipe", label: "Équipe", kicker: "Votre équipe", glyph: "team", items: [
    { href: "/dashboard/team", glyph: "team", label: "Équipe", sub: "Inviter des collaborateurs" },
  ] },
  { key: "reglages", label: "Paramètres", kicker: "Espace", glyph: "settings", items: [
    // « Compte » (v1303) : « Paramètres › Paramètres » se lisait dans le menu et le fil d'Ariane.
    { href: "/dashboard/settings", glyph: "settings", label: "Compte", sub: SOUS_TITRE_PARAMETRES },
    { href: "/dashboard/profile", glyph: "profile", label: "Profil", sub: "Identité, consommation, parrainage" },
    { href: "/dashboard/domains", glyph: "domains", label: "Domaines", sub: "Votre propre adresse" },
    // Le sous-domaine n'était atteignable par aucun lien (seulement son fil d'Ariane).
    // v1325 : le nom suit l'interrupteur de l'écran — tant que *.qrowg.com ne répond
    // pas, c'est l'adresse qrowg.com/@nom ; « votre-nom.qrowg.com » promettait une
    // adresse qui ne s'ouvrait pas.
    SOUS_DOMAINES_ACTIFS
      ? { href: "/dashboard/subdomain", glyph: "domains", label: "Sous-domaine", sub: "votre-nom.qrowg.com" }
      : { href: "/dashboard/subdomain", glyph: "domains", label: "Adresse QRowg", sub: "qrowg.com/@votre-nom" },
    { href: "/dashboard/redirects", glyph: "redirects", label: "Redirections", sub: "Anciennes adresses" },
  ] },
]

/**
 * La feuille « Plus » du téléphone : chaque section, sans les écrans qui ont déjà
 * leur onglet. Une section réduite à un écran du même nom (Messages, Équipe) prend
 * pour titre son MÉTIER (« Vos clients », « Votre équipe ») : « Messages » puis
 * « Messages » disait deux fois la même chose, et sans titre (avant v1310) ces
 * écrans semblaient appartenir à la section du dessus (« Visuels »).
 */
export const SECTIONS_DU_PLUS: { label: string; items: EntreeDeSection[] }[] = SECTIONS
  .map(s => {
    const items = s.items.filter(i => !i.enBarre)
    const seul = items.length === 1 && items[0].label === s.label
    return { label: seul ? s.kicker : s.label, items }
  })
  .filter(g => g.items.length > 0)

/**
 * Le début du fil d'Ariane de l'en-tête (v1352) : le nom du GROUPE quand l'écran
 * en partage un avec d'autres (« Paramètres › Compte », « Visuels › Atelier
 * d'impression ») ; rien quand le groupe se réduit à cet écran (« Statistiques »).
 * Avant, chaque fil commençait par « Mon espace », qui ne situait rien.
 */
export function racineDuFil(
  section: { label: string; items: readonly { label: string }[] } | undefined,
  ecran: { label: string } | undefined,
): string | null {
  if (!section || !ecran) return null
  return section.items.length > 1 && section.label !== ecran.label ? section.label : null
}
