// Onboarding par objectif — données du wizard.
// « objectif » → recette de page (blocs pré-remplis, format /api/templates/use, types validés
// contre BLOCK_DEFS) + objectif de conversion optionnel. Une étape « secteur » facultative
// affine le pré-remplissage (nom/accroche du profil, titre de la page). AUCUN code métier
// ailleurs : cette donnée + la composition ci-dessous sont le seul « neuf » de la feature.

import { themeForAmbiance } from "@/app/dashboard/builder/page-templates"
import { avecLeNomSurLaPage } from "@/lib/nomSurLaPage"
import { limite } from "@/lib/limitesDeSaisie"

export type ObjBlock = { type: string; content: Record<string, any> }
export type ObjGoal = { name: string; goal_type: string; target_match: string }

export type Objective = {
  key: string
  label: string
  emoji: string
  desc: string
  cta: string
  blocks: ObjBlock[]
  goal?: ObjGoal
}

export type Sector = { key: string; label: string; emoji: string; tagline: string }

// Le nom reste VIDE (20 nov.) : « Votre établissement », puis le nom du secteur
// (« Le Comptoir », « Studio Beauté »…), partaient en ligne comme nom du commerce.
// Vide, l'éditeur dit « Ajoutez votre nom » et la page publiée le masque.
const profile = (tagline: string): ObjBlock => ({ type: "profile", content: { name: "", tagline, badge: "" } })

export const OBJECTIVES: Objective[] = [
  {
    key: "menu", label: "Présenter un menu", emoji: "🍽️",
    desc: "Votre carte en un scan, modifiable sans réimprimer.",
    cta: "Carte toujours à jour",
    blocks: [
      profile("Notre carte du moment"),
      // Vague 1 (23 nov.) : trois rubriques VIDES, à remplir dans Ma carte, où la
      // création mène tout droit. Avant : « Entrée du jour · — · À compléter »,
      // des faux plats qui partaient en ligne si on publiait trop tôt.
      { type: "menu_tabs", content: { title: "Notre carte", sec1_title: "Entrées", sec1_items: "", sec2_title: "Plats", sec2_items: "", sec3_title: "Desserts", sec3_items: "" } },
      { type: "opening_hours", content: { title: "Horaires" } },
      { type: "google_maps_embed", content: { label: "Nous trouver", address: "", zoom: "16" } },
    ],
  },
  {
    key: "reservation", label: "Prendre des réservations", emoji: "📅",
    desc: "Vos clients réservent directement depuis le QR.",
    cta: "Réservations en direct",
    blocks: [
      profile("Réservez votre table en quelques secondes"),
      { type: "table_booking", content: { label: "Réserver une table", platform: "TheFork" } },
      { type: "reservation_form", content: { title: "Ou demandez par message" } },
      { type: "opening_hours", content: { title: "Horaires d'ouverture" } },
      { type: "google_maps_embed", content: { label: "Nous trouver", address: "", zoom: "16" } },
    ],
    goal: { name: "Réservations", goal_type: "cta_button", target_match: "fork" },
  },
  {
    key: "avis", label: "Recueillir des avis", emoji: "⭐",
    desc: "Raccourcissez le chemin entre votre client et votre fiche Google.",
    cta: "Plus d'avis Google",
    blocks: [
      profile("Merci de votre visite ! Votre avis compte énormément."),
      { type: "google_review", content: { label: "Laisser un avis ⭐", url: "" } },
      { type: "testimonials", content: { title: "Ils nous recommandent", name1: "", text1: "", stars1: "", name2: "", text2: "", stars2: "" } },
      { type: "reassurance", content: { title: "Pourquoi nous faire confiance" } },
    ],
    goal: { name: "Avis Google", goal_type: "cta_button", target_match: "google" },
  },
  {
    key: "evenement", label: "Annoncer un événement", emoji: "🎉",
    desc: "Date, lieu, programme et inscriptions en un scan.",
    cta: "Inscriptions & infos",
    blocks: [
      profile("Vous êtes invité !"),
      { type: "event_info", content: { title: "L'événement", date: "", location: "" } },
      { type: "countdown", content: { title: "J-", target: "" } },
      { type: "event_program", content: { title: "Programme" } },
      { type: "event_register", content: { label: "Je m'inscris" } },
      { type: "add_to_calendar", content: { label: "Ajouter à mon agenda" } },
      { type: "google_maps_embed", content: { label: "Lieu", address: "", zoom: "15" } },
    ],
    goal: { name: "Inscriptions", goal_type: "cta_button", target_match: "" },
  },
  {
    key: "appels", label: "Recevoir des appels", emoji: "📞",
    desc: "Un bouton qui appelle directement, sans numéro à recopier.",
    cta: "Appel en un geste",
    blocks: [
      profile("Une question ? Contactez-nous directement"),
      { type: "call_button", content: { label: "Appeler maintenant", phone: "" } },
      { type: "whatsapp_button", content: { label: "Écrire sur WhatsApp", phone: "" } },
      { type: "multi_contact", content: { title: "Nous joindre" } },
      { type: "opening_hours", content: { title: "Disponibilités" } },
    ],
    goal: { name: "Appels", goal_type: "phone", target_match: "tel:" },
  },
  {
    key: "contact", label: "Être contacté", emoji: "✉️",
    desc: "Un formulaire et vos coordonnées : chaque demande arrive dans vos messages.",
    cta: "Demandes reçues",
    blocks: [
      profile("Parlons de votre projet"),
      { type: "contact_form", content: { title: "Écrivez-nous" } },
      { type: "multi_contact", content: { title: "Nos coordonnées" } },
      { type: "quote_form", content: { title: "Demander un devis" } },
    ],
  },
  {
    key: "reseaux", label: "Regrouper mes réseaux", emoji: "🔗",
    desc: "Tous vos liens et réseaux sur une seule page.",
    cta: "Tous vos liens",
    blocks: [
      profile("Retrouvez-moi partout"),
      { type: "social_links", content: { title: "Mes réseaux" } },
      { type: "instagram_feed", content: { title: "Instagram" } },
      { type: "favorite_links", content: { title: "Mes liens" } },
      { type: "cta_button", content: { label: "M'écrire", url: "#", style: "gold" } },
    ],
  },
  {
    key: "vente", label: "Vendre un produit", emoji: "🛍️",
    desc: "Vos produits et un bouton vers votre lien de paiement.",
    cta: "Vente directe",
    blocks: [
      profile("Notre sélection"),
      { type: "featured_product", content: { name: "Produit phare", price: "—", description: "Votre meilleur produit, mis en avant." } },
      { type: "payment_button", content: { label: "Acheter maintenant", url: "" } },
      { type: "product_catalog", content: { title: "Toute la gamme" } },
      { type: "testimonials", content: { title: "Avis clients", name1: "", text1: "", stars1: "" } },
    ],
    goal: { name: "Ventes", goal_type: "stripe_product", target_match: "stripe" },
  },
  {
    key: "portfolio", label: "Montrer mon travail", emoji: "🎨",
    desc: "Vos réalisations, vos avis et un moyen de vous joindre.",
    cta: "Réalisations et contact",
    blocks: [
      profile("Créateur · Portfolio"),
      { type: "about", content: { title: "À propos", text: "Présentez-vous en quelques lignes." } },
      { type: "portfolio_work", content: { title: "Mes réalisations" } },
      { type: "testimonials", content: { title: "Ils m'ont fait confiance", name1: "", text1: "", stars1: "" } },
      { type: "cta_button", content: { label: "Me contacter", url: "#", style: "gold" } },
    ],
    goal: { name: "Prises de contact", goal_type: "cta_button", target_match: "" },
  },
]

// Secteurs (étape 2 facultative) : affinent l'ambiance + le titre (interne) de la page.
// `name` n'est qu'un exemple pour ce titre : il n'entre plus dans le profil publié.
export const SECTORS: Sector[] = [
  { key: "restaurant", label: "Restaurant · Café", emoji: "🍽️", tagline: "Cuisine maison" },
  // Audit du 14 novembre 2026 (D3) : « Présenter un menu » proposait Beauté,
  // Artisan et Freelance, mais pas le bar — alors que trois modèles Bar existent.
  { key: "bar", label: "Bar · Cocktails", emoji: "🍸", tagline: "Cocktails & soirées" },
  { key: "beaute", label: "Beauté · Coiffure", emoji: "💇", tagline: "Coiffure & esthétique" },
  { key: "commerce", label: "Commerce · Boutique", emoji: "🛍️", tagline: "Sélection & nouveautés" },
  { key: "artisan", label: "Artisan · Services", emoji: "🔧", tagline: "Savoir-faire & devis" },
  { key: "createur", label: "Créateur · Freelance", emoji: "🎨", tagline: "Projets & collaborations" },
  { key: "pro", label: "Profession · Cabinet", emoji: "💼", tagline: "Prise de rendez-vous" },
]

// Les secteurs qui ont un sens pour un objectif donné. Un objectif absent d'ici
// les propose tous. « Présenter un menu » n'a de sens que pour ce qui sert à
// manger ou à boire : proposer « Beauté » ou « Freelance » y était du bruit.
const SECTEURS_PAR_OBJECTIF: Record<string, string[]> = {
  menu: ["restaurant", "bar"],
}

export function secteursPour(objectif?: string | null): Sector[] {
  const k = objectif ? SECTEURS_PAR_OBJECTIF[objectif] : undefined
  return k ? SECTORS.filter(s => k.includes(s.key)) : SECTORS
}

// Ambiance visuelle (thème cohérent, réutilise AMBIANCE_THEMES) par secteur puis par objectif :
// la page générée est belle et adaptée dès l'ouverture, pas sur le thème générique par défaut.
const SECTOR_AMBIANCE: Record<string, string> = { bar: "cocktail", restaurant: "velvet", beaute: "rose", commerce: "slate", artisan: "wood", createur: "violet", pro: "navy" }
const OBJ_AMBIANCE: Record<string, string> = { avis: "gold", menu: "velvet", reservation: "velvet", appels: "calm", vente: "slate", contact: "calm", evenement: "cocktail", portfolio: "ink", réseaux: "violet" }

// Compose la recette finale (objectif [× secteur]) envoyée à /api/templates/use.
//
// U3 (revue du 23 nov.) : le titre était « Le Bistrot — Présenter un menu »,
// un nom de commerce inventé par le secteur, repris dans l'adresse de la page,
// le titre Google et l'aperçu des partages. Le nom vient désormais du
// commerçant (champ « Nom du commerce ») ; sans lui, un titre qui n'en invente
// aucun.
export function composeRecipe(o: Objective, s?: Sector, nom = "") {
  const propre = nom.trim().slice(0, limite("titreDePage"))
  const blocks = avecLeNomSurLaPage(o.blocks, propre)
  const templateName = propre || `Ma page — ${o.label}`
  const ambiance = (s && SECTOR_AMBIANCE[s.key]) || OBJ_AMBIANCE[o.key] || "gold"
  return { templateName, blocks, goal: o.goal, theme: themeForAmbiance(ambiance) }
}
