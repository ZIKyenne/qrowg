// QRowg — Modèles de PAGE complets (multi-sections) par métier + sous-variantes.
// Appliqué depuis le builder : pose un thème cohérent + un jeu de blocs prêts à personnaliser.
// N'utilise QUE des types de blocs existants et des clés de contenu réelles (mêmes clés que le rendu).
import { avecBarreDActions } from "./barreDActions"
import type { PageTheme } from "./types"
import { avecMoyenDeJoindre } from "./blocJoindre"
import { STUDIO_TEMPLATES, STUDIO_THEMES } from "./templatesStudio"
import { illustrationDePlat as plat } from "./templateArt"

export type PageTemplate = {
  key: string
  group: string   // métier, ex: "Restauration"
  label: string   // sous-variante, ex: "Bistrot français"
  emoji: string
  desc: string
  theme: PageTheme
  blocks: { type: string; content: Record<string, any> }[]
}

// Thèmes réutilisés (cohérence visuelle par ambiance) — version PREMIUM : dégradés, glow, mesh, vignette.
// 1er janv. 2027 : un compte à rebours d'exemple ne vise jamais une date passée :
// la prochaine occurrence du jour donné (cette année, sinon l'an prochain).
export function prochaineDate(moisJour: string, heure: string, maintenant = new Date()): string {
  const annee = maintenant.getFullYear()
  const cetteAnnee = new Date(`${annee}-${moisJour}T${heure}`)
  return `${cetteAnnee.getTime() > maintenant.getTime() ? annee : annee + 1}-${moisJour}T${heure}`
}

const T = {
  velvet:   { name: "Velours rouge",  bg: "#0D0505", surface: "#1A0A0A", primary: "#EF4444", accent: "#F97316", text: "#FFF5F5", muted: "#B8837A", fontDisplay: "Playfair Display", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(160deg,#0D0505,#1C0704)", effect_vignette: true, vignette_intensity: 55 } as PageTheme,
  gold:     { name: "Noir et or",     bg: "#080808", surface: "#111009", primary: "#C9A84C", accent: "#39FF8F", text: "#F5F0E8", muted: "#A8A190", fontDisplay: "Fraunces", fontBody: "DM Sans", bgMode: "solid", effect_glow: false, glow_color: "#C9A84C", glow_intensity: 18, glow_size: 360 } as PageTheme,
  braise:   { name: "Braise",         bg: "#0F0805", surface: "#1A0F09", primary: "#F97316", accent: "#FACC15", text: "#FFF7ED", muted: "#B39584", fontDisplay: "Poppins", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(160deg,#0F0805,#1F0B04)", effect_glow: false, glow_color: "#F97316", glow_intensity: 22, glow_size: 320 } as PageTheme,
  mexico:   { name: "Salsa",          bg: "#0B0A06", surface: "#17140B", primary: "#FACC15", accent: "#22C55E", text: "#FEFCE8", muted: "#A8A07A", fontDisplay: "Poppins", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(150deg,#0B0A06,#1A0F05)", effect_glow: false, glow_color: "#FACC15", glow_intensity: 20, glow_size: 300 } as PageTheme,
  tomate:   { name: "Four à bois",    bg: "#100706", surface: "#1C0E0B", primary: "#EF4444", accent: "#22C55E", text: "#FFF5F2", muted: "#B8918A", fontDisplay: "Playfair Display", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(155deg,#100706,#200A06)", effect_glow: false, glow_color: "#EF4444", glow_intensity: 18, glow_size: 300 } as PageTheme,
  neon:     { name: "Néon orange",    bg: "#0A0A0F", surface: "#12121C", primary: "#F59E0B", accent: "#EF4444", text: "#FFF7ED", muted: "#9A8478", fontDisplay: "Poppins", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(145deg,#0A0A0F,#16040A)", effect_glow: false, glow_color: "#F59E0B", glow_intensity: 24, glow_size: 340 } as PageTheme,
  cocktail: { name: "Nuit violette",  bg: "#0B0616", surface: "#160C26", primary: "#A78BFA", accent: "#F472B6", text: "#F5EEFF", muted: "#9E8FB8", fontDisplay: "Playfair Display", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(160deg,#0B0616,#160C26)", effect_glow: false, glow_color: "#A78BFA", glow_intensity: 24, glow_size: 350 } as PageTheme,
  rose:     { name: "Rose poudré",    bg: "#140A10", surface: "#20101A", primary: "#F472B6", accent: "#C9A84C", text: "#FFF0F7", muted: "#C08FA8", fontDisplay: "Fraunces", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(145deg,#140A10,#20101A)", effect_glow: false, glow_color: "#F472B6", glow_intensity: 22, glow_size: 340 } as PageTheme,
  spa:      { name: "Émeraude zen",   bg: "#04120E", surface: "#0A1F19", primary: "#34D399", accent: "#C9A84C", text: "#ECFDF5", muted: "#7FA898", fontDisplay: "Fraunces", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(160deg,#04120E,#0A1F19)", effect_glow: false, glow_color: "#34D399", glow_intensity: 16, glow_size: 360 } as PageTheme,
  calm:     { name: "Bleu sérénité",  bg: "#060B14", surface: "#0C1524", primary: "#60A5FA", accent: "#34D399", text: "#EFF6FF", muted: "#7E93B8", fontDisplay: "Poppins", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(160deg,#060B14,#0C1524)", effect_glow: false, glow_color: "#60A5FA", glow_intensity: 16, glow_size: 360 } as PageTheme,
  navy:     { name: "Bleu marine", bg: "#0A1628", surface: "#142240", primary: "#478AF7", accent: "#60A5FA", text: "#EFF6FF", muted: "#7E93B8", fontDisplay: "Poppins", fontBody: "DM Sans", bgMode: "solid", effect_glow: false, glow_color: "#3B82F6", glow_intensity: 16, glow_size: 380 } as PageTheme,
  slate:    { name: "Ardoise",        bg: "#0B0F14", surface: "#141A22", primary: "#38BDF8", accent: "#39FF8F", text: "#F1F5F9", muted: "#8598AD", fontDisplay: "Poppins", fontBody: "DM Sans", bgMode: "mesh", mesh_c1: "#38BDF8", mesh_c2: "#39FF8F", mesh_c3: "#7B2FBE", mesh_blur: 110 } as PageTheme,
  wood:     { name: "Bois d’atelier",   bg: "#120C06", surface: "#1E140A", primary: "#D9A066", accent: "#39FF8F", text: "#FBF3E8", muted: "#A88C6E", fontDisplay: "Poppins", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(160deg,#120C06,#1E140A)" } as PageTheme,
  ink:      { name: "Encre",    bg: "#0A0A0A", surface: "#141414", primary: "#E8E8E8", accent: "#C9A84C", text: "#FAFAFA", muted: "#8A8A8A", fontDisplay: "Fraunces", fontBody: "DM Sans", bgMode: "solid", effect_vignette: true, vignette_intensity: 45 } as PageTheme,
  violet:   { name: "Violet créatif", bg: "#0B0616", surface: "#170C28", primary: "#A78BFA", accent: "#39FF8F", text: "#F3EEFF", muted: "#9A8FB8", fontDisplay: "Poppins", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(160deg,#0B0616,#170C28)", effect_glow: false, glow_color: "#A78BFA", glow_intensity: 26, glow_size: 340 } as PageTheme,
  coral:    { name: "Corail Créateur",bg: "#12070A", surface: "#200D12", primary: "#FB7185", accent: "#FBBF24", text: "#FFF1F2", muted: "#C08990", fontDisplay: "Poppins", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(145deg,#12070A,#200D12)", effect_glow: false, glow_color: "#FB7185", glow_intensity: 22, glow_size: 330 } as PageTheme,
  forest:   { name: "Forêt Asso",     bg: "#04120B", surface: "#0A2016", primary: "#4ADE80", accent: "#FBBF24", text: "#ECFDF5", muted: "#7FA890", fontDisplay: "Poppins", fontBody: "DM Sans", bgMode: "gradient", bgGradient: "linear-gradient(160deg,#04120B,#0A2016)", effect_glow: false, glow_color: "#4ADE80", glow_intensity: 18, glow_size: 350 } as PageTheme,
}

// Petits helpers de contenu récurrents.
const social = (extra: Record<string, string> = {}) => ({ instagram: "https://instagram.com", ...extra })


// ── Cartes des modèles fast-food (Carte illustrée, 18 nov.) ───────────────────
// Des produits plausibles, des prix ordinaires, des ILLUSTRATIONS (pas des
// photos). Aucun badge ne prétend un fait mesuré : « N°1 des ventes » est un
// choix du commerçant, qu'il garde ou retire.
type ProduitDeModele = { nom: string; prix: string; cat: string; desc?: string; badge?: string; extras?: string; allergenes?: string; emoji?: string }
function carte(produits: ProduitDeModele[], reglages: Record<string, string> = {}): Record<string, string> {
  const c: Record<string, string> = { show_search: "Oui", allergen_note: "Oui", layout: "Liste", ...reglages }
  produits.forEach((p, k) => {
    const i = k + 1
    c[`p${i}_name`] = p.nom; c[`p${i}_price`] = p.prix; c[`p${i}_cat`] = p.cat
    if (p.desc) c[`p${i}_desc`] = p.desc
    if (p.badge) c[`p${i}_badge`] = p.badge
    if (p.extras) c[`p${i}_extras`] = p.extras
    if (p.allergenes) c[`p${i}_allergens`] = p.allergenes
    if (p.emoji) c[`p${i}_image`] = plat(p.emoji, k)
  })
  return c
}

const CARTE_KEBAB = carte([
  { nom: "Sandwich grec", prix: "8,50 €", cat: "Sandwiches", badge: "N°1 des ventes", emoji: "🥙", desc: "Viande grillée à la broche, salade, tomate, oignon, sauce au choix", extras: "Fromage 1 €, Frites dans le pain 1,50 €", allergenes: "gluten, lait, sésame" },
  { nom: "Galette kebab", prix: "9,00 €", cat: "Sandwiches", emoji: "🌯", desc: "Pain galette roulé, viande, crudités, sauce blanche", extras: "Fromage 1 €", allergenes: "gluten, lait" },
  { nom: "Falafel", prix: "7,50 €", cat: "Sandwiches", badge: "Végétarien", emoji: "🧆", desc: "Falafels maison, houmous, crudités", allergenes: "gluten, sésame" },
  { nom: "Assiette grecque", prix: "14,00 €", cat: "Assiettes", badge: "Fait maison", emoji: "🍽️", desc: "Viande grillée, frites, riz, salade, deux sauces" },
  { nom: "Assiette mixte", prix: "17,00 €", cat: "Assiettes", emoji: "🍖", desc: "Brochettes, kefta et viande grillée, accompagnements au choix" },
  { nom: "Frites maison", prix: "3,00 €", cat: "Accompagnements", emoji: "🍟" },
  { nom: "Baklava", prix: "3,50 €", cat: "Desserts", emoji: "🍯", allergenes: "fruits à coque, gluten" },
  { nom: "Ayran", prix: "2,00 €", cat: "Boissons", allergenes: "lait" },
  { nom: "Soda 33 cl", prix: "2,00 €", cat: "Boissons" },
])

const CARTE_BURGER = carte([
  { nom: "Le Smash Classic", prix: "9,90 €", cat: "Burgers", badge: "N°1 des ventes", emoji: "🍔", desc: "Steak smashé, cheddar, oignons grillés, sauce maison", extras: "Bacon 1,50 €, Double steak 3 €", allergenes: "gluten, lait, moutarde" },
  { nom: "Double Cheese", prix: "12,50 €", cat: "Burgers", emoji: "🍔", desc: "Deux steaks, double cheddar, cornichons", allergenes: "gluten, lait" },
  { nom: "Le Spicy", prix: "11,00 €", cat: "Burgers", badge: "Épicé", emoji: "🌶️", desc: "Poulet croustillant, jalapeños, sauce piquante" },
  { nom: "Le Veggie", prix: "10,50 €", cat: "Burgers", badge: "Végétarien", emoji: "🥬", desc: "Galette de légumes, avocat, sauce yaourt" },
  { nom: "Frites maison", prix: "3,50 €", cat: "Accompagnements", emoji: "🍟" },
  { nom: "Onion rings", prix: "4,50 €", cat: "Accompagnements", emoji: "🧅" },
  { nom: "Milkshake vanille", prix: "4,90 €", cat: "Desserts", badge: "Nouveau", emoji: "🥤", allergenes: "lait" },
  { nom: "Soda 33 cl", prix: "2,00 €", cat: "Boissons" },
], { layout: "Grille" })

const CARTE_TACOS = carte([
  { nom: "Tacos M", prix: "7,50 €", cat: "Tacos", emoji: "🌮", desc: "1 viande, frites, sauce fromagère maison", extras: "Viande en plus 2 €, Cordon bleu 2 €", allergenes: "gluten, lait" },
  { nom: "Tacos L", prix: "9,50 €", cat: "Tacos", badge: "N°1 des ventes", emoji: "🌮", desc: "2 viandes au choix, frites, sauce fromagère", extras: "Viande en plus 2 €", allergenes: "gluten, lait" },
  { nom: "Tacos XL", prix: "12,00 €", cat: "Tacos", badge: "Épicé", emoji: "🌮", desc: "3 viandes, frites, sauce samouraï", allergenes: "gluten, lait, moutarde" },
  { nom: "Wrap poulet", prix: "7,00 €", cat: "Wraps", emoji: "🌯", desc: "Poulet mariné, crudités, sauce blanche" },
  { nom: "Wrap végé", prix: "6,50 €", cat: "Wraps", badge: "Végétarien", emoji: "🥗", desc: "Falafels, avocat, crudités" },
  { nom: "Potatoes", prix: "3,50 €", cat: "Accompagnements", emoji: "🥔" },
  { nom: "Soda 33 cl", prix: "2,00 €", cat: "Boissons" },
])

const CARTE_PIZZA = carte([
  { nom: "Margherita", prix: "10,00 €", cat: "Base tomate", badge: "N°1 des ventes", emoji: "🍕", desc: "Tomate, mozzarella, basilic frais", extras: "Burrata 3 €, Jambon cru 2,50 €", allergenes: "gluten, lait" },
  { nom: "Regina", prix: "12,50 €", cat: "Base tomate", emoji: "🍕", desc: "Tomate, mozzarella, jambon, champignons", allergenes: "gluten, lait" },
  { nom: "Diavola", prix: "13,00 €", cat: "Base tomate", badge: "Épicé", emoji: "🌶️", desc: "Tomate, mozzarella, salami piquant", allergenes: "gluten, lait" },
  { nom: "Quatre fromages", prix: "14,00 €", cat: "Base crème", badge: "Choix du chef", emoji: "🧀", desc: "Crème, mozzarella, gorgonzola, chèvre, parmesan", allergenes: "gluten, lait" },
  { nom: "Végétarienne", prix: "12,00 €", cat: "Base crème", badge: "Végétarien", emoji: "🥦", desc: "Crème, légumes grillés, mozzarella", allergenes: "gluten, lait" },
  { nom: "Tiramisu maison", prix: "5,50 €", cat: "Desserts", badge: "Fait maison", emoji: "🍰", allergenes: "lait, œuf, gluten" },
  { nom: "Limonade artisanale", prix: "3,50 €", cat: "Boissons" },
])

// Horaires des modèles fast-food : en BANDEAU sous le nom (lot fast-food 2) —
// « Ouvert · ferme à 23:00 » est la première chose qu'on cherche en scannant.
const bandeau = (h: Record<string, string>) => ({ title: "Horaires de la semaine", affichage: "Bandeau compact", ...h })
const HORAIRES_RESTO_FASTFOOD = bandeau({ mon_fri: "11h30 - 23h", saturday: "11h30 - 00h", sunday: "18h - 23h" })
const HORAIRES_RESTO_KEBAB = bandeau({ mon_fri: "11h - 00h", saturday: "11h - 01h", sunday: "12h - 00h" })
const HORAIRES_RESTO_TACOS = bandeau({ mon_fri: "11h30 - 23h30", saturday: "11h30 - 01h", sunday: "18h - 23h30" })
const HORAIRES_RESTO_PIZZA = bandeau({ mon_fri: "11h30 - 14h, 18h30 - 22h30", saturday: "18h30 - 23h", sunday: "18h30 - 22h30" })

// ── Bars et brasserie (19 nov.) : Carte des boissons, Happy hour, Ardoise, Wi-Fi ──
// Le Wi-Fi des modèles est VIDE (titre seul) : un faux nom de réseau serait publié
// tel quel ; vide, le bloc invite le commerçant à le renseigner.
const HORAIRES_RESTO_VINS = bandeau({ mon_fri: "17h - 00h", saturday: "16h - 01h", sunday: "Fermé" })
const HORAIRES_RESTO_BRASSERIE = bandeau({ mon_fri: "11h45 - 15h", saturday: "Fermé", sunday: "Fermé" })
const HORAIRES_RESTO_PUB = bandeau({ mon_fri: "17h - 01h", saturday: "15h - 02h", sunday: "15h - 23h" })
const WIFI_VIDE = { title: "Wi-Fi gratuit", ssid: "", password: "" }

const PAGE_TEMPLATES_ECRITS: PageTemplate[] = [
  // ── Restauration ────────────────────────────────────────────────────────────
  {
    key: "resto_bistrot", group: "Restauration", label: "Bistrot français", emoji: "restaurant",
    desc: "Menu, horaires, réservation, avis, plan",
    theme: T.velvet,
    blocks: [
      { type: "profile", content: { name: "Le Bistrot Parisien", tagline: "Cuisine française maison depuis 1985", badge: "" } },
      { type: "table_booking", content: { label: "Réserver une table", platform: "TheFork" } },
      { type: "menu_section", content: { category: "Entrées", item1_name: "Foie gras poêlé", item1_price: "18€", item1_desc: "Chutney de figues, brioche toastée", item2_name: "Soupe à l'oignon", item2_price: "12€", item2_desc: "Gratinée au comté", item3_name: "Tartare de saumon", item3_price: "16€", item3_desc: "Avocat, citron vert, aneth" } },
      { type: "menu_section", content: { category: "Plats", item1_name: "Entrecôte 300g", item1_price: "32€", item1_desc: "Sauce béarnaise, frites maison", item2_name: "Filet de sole meunière", item2_price: "28€", item2_desc: "Beurre blanc, légumes vapeur", item3_name: "Risotto aux truffes", item3_price: "24€", item3_desc: "Parmesan 24 mois" } },
      { type: "documents", content: { title: "Notre carte", d1_type: "Menu", d1_title: "Carte complète", d1_desc: "Entrées, plats, desserts, vins", d1_meta: "PDF · mise à jour ce mois" } },
      { type: "opening_hours", content: { title: "Horaires", mode: "Simple (Lun-Ven / Sam / Dim)", mon_fri: "12h - 14h30, 19h - 23h", saturday: "19h - 23h30", sunday: "Fermé", note: "Réservation recommandée le week-end" } },
      { type: "testimonials", content: { title: "Avis clients", name1: "", text1: "", stars1: "", name2: "", text2: "", stars2: "" } },
      // Audit D2 : la démo promettait « Avis Google » ; le modèle n'avait que des
      // témoignages AFFICHÉS. Collecter un avis est un autre geste : un bouton
      // vers la fiche Google (masqué tant que le lien n'est pas saisi).
      { type: "google_review", content: { label: "Laisser un avis Google", url: "", stars: "5" } },
      { type: "google_maps_embed", content: { label: "Le Bistrot Parisien", address: "", zoom: "16" } },
      { type: "social_links", content: social({ facebook: "https://facebook.com" }) },
    ],
  },
  {
    key: "resto_fastfood", group: "Restauration", label: "Burgers et fast-food", emoji: "fastfood",
    desc: "Carte en photos, badges, commande en ligne, horaires",
    theme: T.neon,
    blocks: [
      { type: "profile", content: { name: "Big Bite", tagline: "Burgers smashés & frites maison", badge: "" } },
      { type: "opening_hours", content: HORAIRES_RESTO_FASTFOOD },
      { type: "announcement", content: { type: "Promo", title: "Menu du midi -20%", message: "Du lundi au vendredi, de 11h30 à 14h.", style: "Détaillé" } },
      { type: "cta_button", content: { label: "Commander en ligne", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "carte_illustree", content: CARTE_BURGER },
      { type: "google_maps_embed", content: { label: "Big Bite", address: "", zoom: "16" } },
      { type: "social_links", content: social({ tiktok: "https://tiktok.com" }) },
    ],
  },
  // ── Lot fast-food (18 nov.) : la Carte illustrée au cœur de chaque modèle ──
  {
    key: "resto_kebab", group: "Restauration", label: "Kebab & Snack", emoji: "fastfood",
    desc: "Carte en photos, suppléments, allergènes, horaires",
    theme: T.braise,
    blocks: [
      { type: "profile", content: { name: "Le Bosphore", tagline: "Kebab, assiettes & tacos · fait maison", badge: "" } },
      { type: "opening_hours", content: HORAIRES_RESTO_KEBAB },
      { type: "cta_button", content: { label: "Commander à emporter", url: "", style: "gold", icon: "", full_width: "yes" } },
      { type: "carte_illustree", content: CARTE_KEBAB },
      { type: "appel_serveur", content: { title: "Besoin de nous ?", subtitle: "Votre demande arrive directement à l'équipe", ask_table: "Oui", show_serveur: "Oui", show_addition: "Oui", show_commande: "Oui" } },
      { type: "google_maps_embed", content: { label: "Le Bosphore", address: "", zoom: "16" } },
      { type: "social_links", content: social({ tiktok: "https://tiktok.com" }) },
    ],
  },
  {
    key: "resto_tacos", group: "Restauration", label: "Tacos & Wraps", emoji: "fastfood",
    desc: "Tailles, viandes, sauces et suppléments en un coup d'œil",
    theme: T.mexico,
    blocks: [
      { type: "profile", content: { name: "Tacos Factory", tagline: "Tacos français, wraps & bowls", badge: "" } },
      { type: "opening_hours", content: HORAIRES_RESTO_TACOS },
      { type: "announcement", content: { type: "Promo", title: "Menu étudiant", message: "Tacos M + boisson à prix doux, sur présentation de la carte.", style: "Compact" } },
      { type: "carte_illustree", content: CARTE_TACOS },
      { type: "google_maps_embed", content: { label: "Tacos Factory", address: "", zoom: "16" } },
      { type: "social_links", content: social({ tiktok: "https://tiktok.com" }) },
    ],
  },
  {
    key: "resto_pizza", group: "Restauration", label: "Pizzeria de quartier", emoji: "restaurant",
    desc: "Pizzas en photos, base tomate ou crème, horaires",
    theme: T.tomate,
    blocks: [
      { type: "profile", content: { name: "Pizzeria Napoli", tagline: "Pâte maison, four à bois", badge: "" } },
      { type: "opening_hours", content: HORAIRES_RESTO_PIZZA },
      { type: "cta_button", content: { label: "Commander", url: "", style: "gold", icon: "", full_width: "yes" } },
      { type: "carte_illustree", content: CARTE_PIZZA },
      { type: "appel_serveur", content: { title: "Besoin de nous ?", subtitle: "Votre demande arrive directement à l'équipe", ask_table: "Oui", show_serveur: "Oui", show_addition: "Oui", show_commande: "Oui" } },
      { type: "google_maps_embed", content: { label: "Pizzeria Napoli", address: "", zoom: "16" } },
      { type: "social_links", content: social({ facebook: "https://facebook.com" }) },
    ],
  },
  {
    key: "resto_vins", group: "Restauration", label: "Bar à vins", emoji: "bar",
    desc: "Vins au verre et à la bouteille, happy hour, Wi-Fi",
    theme: T.velvet,
    blocks: [
      { type: "profile", content: { name: "La Cave de Léon", tagline: "Bar à vins & planches · vins nature", badge: "" } },
      { type: "opening_hours", content: HORAIRES_RESTO_VINS },
      { type: "carte_boissons", content: { title: "Nos vins", col1: "Verre", col2: "Bouteille",
        b1_name: "Saint-Joseph", b1_type: "Rouges", b1_origin: "Vallée du Rhône", b1_detail: "Syrah", b1_p1: "7 €", b1_p2: "34 €", b1_badge: "Coup de cœur",
        b2_name: "Morgon", b2_type: "Rouges", b2_origin: "Beaujolais", b2_detail: "Gamay", b2_p1: "6 €", b2_p2: "29 €", b2_badge: "Bio",
        b3_name: "Chablis", b3_type: "Blancs", b3_origin: "Bourgogne", b3_detail: "Chardonnay", b3_p1: "8 €", b3_p2: "38 €",
        b4_name: "Sancerre", b4_type: "Blancs", b4_origin: "Loire", b4_detail: "Sauvignon", b4_p1: "8 €", b4_p2: "39 €",
        b5_name: "Crémant d'Alsace", b5_type: "Bulles", b5_origin: "Alsace", b5_p1: "7 €", b5_p2: "32 €",
        b6_name: "Jus de raisin pétillant", b6_type: "Sans alcool", b6_p1: "4 €", b6_badge: "Sans alcool",
        note: "L'abus d'alcool est dangereux pour la santé, à consommer avec modération." } },
      { type: "happy_hour", content: { title: "L'heure du verre", jours: "Du lundi au vendredi", creneau: "17h - 19h", offre: "Le verre du moment à 5 €" } },
      { type: "wifi", content: WIFI_VIDE },
      { type: "table_booking", content: { label: "Réserver une table", platform: "Adresse personnalisée" } },
      { type: "google_maps_embed", content: { label: "La Cave de Léon", address: "", zoom: "16" } },
      { type: "social_links", content: social() },
    ],
  },
  {
    key: "resto_brasserie", group: "Restauration", label: "Brasserie du midi", emoji: "restaurant",
    desc: "L'ardoise du jour, la carte, le Wi-Fi, la réservation",
    theme: T.gold,
    blocks: [
      { type: "profile", content: { name: "Brasserie Lucien", tagline: "Cuisine de saison · service du midi", badge: "" } },
      { type: "opening_hours", content: HORAIRES_RESTO_BRASSERIE },
      { type: "plat_du_jour", content: { title: "Nos suggestions", validite: "Jusqu'à nouvel ordre",
        d1_name: "Blanquette de veau", d1_price: "15 €", d1_desc: "Riz basmati, carottes fondantes",
        d2_name: "Dos de cabillaud", d2_price: "17 €", d2_desc: "Purée maison, beurre blanc",
        d3_name: "Tarte aux poires", d3_price: "6 €", note: "Formule plat + dessert : 19 €" } },
      { type: "menu_section", content: { category: "Les classiques", item1_name: "Entrecôte frites", item1_price: "22 €", item1_desc: "Sauce au poivre", item2_name: "Salade César", item2_price: "14 €", item3_name: "Croque-monsieur", item3_price: "12 €", item3_desc: "Salade verte" } },
      { type: "wifi", content: WIFI_VIDE },
      { type: "table_booking", content: { label: "Réserver pour midi", platform: "Adresse personnalisée" } },
      { type: "google_maps_embed", content: { label: "Brasserie Lucien", address: "", zoom: "16" } },
      { type: "social_links", content: social() },
    ],
  },
  {
    key: "resto_pub", group: "Restauration", label: "Pub de quartier", emoji: "bar",
    desc: "Happy hour, bières pression en 25 cl / 50 cl, Wi-Fi",
    theme: T.wood,
    blocks: [
      { type: "profile", content: { name: "The Old Oak", tagline: "Pub de quartier · bières pression & matchs", badge: "" } },
      { type: "opening_hours", content: HORAIRES_RESTO_PUB },
      { type: "happy_hour", content: { title: "Happy hour", jours: "Tous les jours", creneau: "17h - 20h", offre: "La pinte à 5 €",
        h1_name: "Pinte blonde", h1_normal: "7 €", h1_happy: "5 €", h2_name: "Pinte IPA", h2_normal: "8 €", h2_happy: "6 €" } },
      { type: "carte_boissons", content: { title: "À la pression", col1: "25 cl", col2: "50 cl",
        b1_name: "Blonde maison", b1_type: "Pression", b1_detail: "5 % vol.", b1_p1: "4 €", b1_p2: "7 €", b1_badge: "Maison",
        b2_name: "IPA", b2_type: "Pression", b2_detail: "6,5 % vol.", b2_p1: "4,50 €", b2_p2: "8 €",
        b3_name: "Stout", b3_type: "Pression", b3_detail: "4,2 % vol.", b3_p1: "4,50 €", b3_p2: "8 €",
        b4_name: "Cidre brut", b4_type: "Cidres", b4_p1: "4 €", b4_p2: "7 €",
        b5_name: "Bière sans alcool", b5_type: "Sans alcool", b5_p1: "4 €", b5_badge: "Sans alcool",
        note: "L'abus d'alcool est dangereux pour la santé, à consommer avec modération." } },
      { type: "wifi", content: WIFI_VIDE },
      { type: "google_maps_embed", content: { label: "The Old Oak", address: "", zoom: "16" } },
      { type: "social_links", content: social({ facebook: "https://facebook.com" }) },
    ],
  },
  {
    key: "resto_bar", group: "Restauration", label: "Bar à cocktails", emoji: "bar",
    desc: "Carte cocktails, happy hour, ambiance, événements",
    theme: T.cocktail,
    blocks: [
      { type: "profile", content: { name: "The Alchemist", tagline: "Cocktails d'auteur · Paris", badge: "Mixologie" } },
      { type: "announcement", content: { type: "Promo", title: "Happy hour 18h - 20h", message: "Tous les cocktails signature à -30%.", style: "Compact" } },
      { type: "menu_section", content: { category: "Signatures", item1_name: "Smoked Old Fashioned", item1_price: "14€", item1_desc: "Bourbon, fumée de hêtre", item2_name: "Garden Spritz", item2_price: "12€", item2_desc: "Gin, concombre, basilic", item3_name: "Velvet Espresso", item3_price: "13€", item3_desc: "Vodka, café, tonka" } },
      { type: "table_booking", content: { label: "Réserver une table", platform: "Adresse personnalisée" } },
      { type: "timeline", content: { title: "La soirée", layout: "Horizontale", e1_icon: "", e1_date: "18h", e1_title: "Happy hour", e2_icon: "", e2_date: "21h", e2_title: "DJ set", e3_icon: "", e3_date: "23h", e3_title: "Ambiance club" } },
      { type: "opening_hours", content: { title: "Horaires", mon_fri: "18h - 02h", saturday: "18h - 03h", sunday: "Fermé" } },
      { type: "google_maps_embed", content: { label: "The Alchemist", address: "", zoom: "16" } },
      { type: "social_links", content: social() },
    ],
  },

  // ── Beauté & bien-être ───────────────────────────────────────────────────────
  {
    key: "beaute_coiffure", group: "Beauté & bien-être", label: "Salon de coiffure", emoji: "coiffeur",
    desc: "Prestations, tarifs, réservation, équipe, avis",
    theme: T.rose,
    blocks: [
      { type: "profile", content: { name: "Salon Éclat", tagline: "Coiffure & couleur · Paris 11e", badge: "" } },
      { type: "services_pricing", content: { title: "Nos prestations", s1_name: "Coupe & brushing", s1_price: "à partir de 45€", s2_name: "Coloration / balayage", s2_price: "à partir de 80€", s3_name: "Soin kératine", s3_price: "à partir de 60€" } },
      { type: "cta_button", content: { label: "Prendre rendez-vous", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "team", content: { title: "L'équipe", layout: "Grille", m1_name: "Sophie", m1_role: "Coloriste", m2_name: "Léa", m2_role: "Coiffeuse" } },
      { type: "gift_card", content: { title: "Bon cadeau", description: "Valable 1 an sur toutes les prestations", cta_label: "Offrir un bon" } },
      { type: "testimonials", content: { title: "Avis clients", name1: "", text1: "", stars1: "", name2: "", text2: "", stars2: "" } },
      { type: "opening_hours", content: { title: "Horaires", mon_fri: "9h - 19h", saturday: "9h - 18h", sunday: "Fermé" } },
      { type: "google_maps_embed", content: { label: "Salon Éclat", address: "", zoom: "16" } },
      { type: "social_links", content: social() },
    ],
  },
  {
    key: "beaute_spa", group: "Beauté & bien-être", label: "Institut & Spa", emoji: "spa",
    desc: "Soins, forfaits, ambiance zen, réservation",
    theme: T.spa,
    blocks: [
      { type: "profile", content: { name: "Maison Sérénité", tagline: "Institut de beauté & spa", badge: "Bio & naturel" } },
      { type: "announcement", content: { type: "Promo", title: "Offre découverte", message: "-15% sur votre premier soin visage.", style: "Compact" } },
      { type: "services_pricing", content: { title: "Nos soins", s1_name: "Massage relaxant 60 min", s1_price: "75€", s2_name: "Soin visage éclat", s2_price: "65€", s3_name: "Rituel corps complet", s3_price: "120€" } },
      { type: "packs", content: { title: "Nos forfaits", t1: "Escapade", p1: "150€", d1: "2 soins au choix", t2: "Journée détente", p2: "260€", d2: "3 soins + déjeuner" } },
      { type: "cta_button", content: { label: "Réserver un soin", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "testimonials", content: { title: "Avis clients", name1: "", text1: "", stars1: "", name2: "", text2: "", stars2: "" } },
      { type: "opening_hours", content: { title: "Horaires", mon_fri: "10h - 20h", saturday: "10h - 19h", sunday: "Fermé" } },
      { type: "google_maps_embed", content: { label: "Maison Sérénité", address: "", zoom: "16" } },
      { type: "social_links", content: social() },
    ],
  },
  // Beauté « du moment » (19 nov.) : l'attente et les créneaux se SAISISSENT le
  // jour même — vides ici (une attente ou des créneaux inventés seraient publiés).
  {
    key: "salon_barbier", group: "Beauté & bien-être", label: "Barbier sans rendez-vous", emoji: "coiffeur",
    desc: "Attente en direct, tarifs, horaires, accès",
    theme: T.wood,
    blocks: [
      { type: "profile", content: { name: "Barbier Saint-Roch", tagline: "Coupe & barbe · avec ou sans rendez-vous", badge: "" } },
      { type: "attente_live", content: { title: "Sans rendez-vous", attente: "", note: "Passez directement au salon." } },
      { type: "services_pricing", content: { title: "Tarifs", s1_name: "Coupe classique", s1_price: "", s2_name: "Taille de barbe", s2_price: "", s3_name: "Coupe + barbe", s3_price: "" } },
      { type: "creneaux_du_jour", content: { title: "Ou réservez un créneau", creneaux: "", action: "Appeler", phone: "" } },
      { type: "opening_hours", content: { title: "Horaires", mon_fri: "9h - 19h", saturday: "9h - 18h", sunday: "Fermé" } },
      { type: "google_maps_embed", content: { label: "Barbier Saint-Roch", address: "", zoom: "16" } },
      { type: "social_links", content: social() },
    ],
  },
  {
    key: "salon_ongles", group: "Beauté & bien-être", label: "Onglerie", emoji: "coiffeur",
    desc: "Créneaux libres du jour, prestations, réservation WhatsApp",
    theme: T.coral,
    blocks: [
      { type: "profile", content: { name: "Studio Nacre", tagline: "Pose, semi-permanent & nail art", badge: "" } },
      { type: "creneaux_du_jour", content: { title: "Créneaux libres aujourd'hui", creneaux: "", action: "WhatsApp", phone: "", note: "Touchez un créneau : le message est prêt, il n'y a plus qu'à l'envoyer." } },
      { type: "services_pricing", content: { title: "Prestations", s1_name: "Semi-permanent mains", s1_price: "", s2_name: "Pose gel complète", s2_price: "", s3_name: "Nail art (par ongle)", s3_price: "" } },
      { type: "gallery", content: { title: "Nos réalisations" } },
      { type: "opening_hours", content: { title: "Horaires", mon_fri: "10h - 19h", saturday: "10h - 18h", sunday: "Fermé" } },
      { type: "google_maps_embed", content: { label: "Studio Nacre", address: "", zoom: "16" } },
      { type: "social_links", content: social({ instagram: "https://instagram.com" }) },
    ],
  },

  // ── Commerce de proximité (19 nov.) : la page qu'on scanne en vitrine ou au
  // comptoir. Numéro de commande et arrivage VIDES : la commande ne s'affiche
  // qu'avec le vrai numéro, l'arrivage se date quand le commerçant l'écrit.
  {
    key: "proxi_boulangerie", group: "Commerce de proximité", label: "Boulangerie · fournées & commandes", emoji: "commerce",
    desc: "Sorties du four, commande à retirer, horaires",
    theme: T.wood,
    blocks: [
      { type: "profile", content: { name: "Au Pain d'Antan", tagline: "Boulangerie · pâtisserie artisanale", badge: "" } },
      { type: "fournees", content: { title: "Sorties du four", fournees: "7h Baguettes tradition\n11h Pains spéciaux\n16h30 Viennoiseries\n18h Baguettes du soir", note: "Horaires habituels." } },
      { type: "commande_retrait", content: { title: "Commander à retirer", articles: "Baguette tradition\nPain de campagne\nCroissant\nPain au chocolat\nTarte du jour (6 parts)", canal: "WhatsApp", phone: "", retrait: "À retirer en boutique.", note: "Paiement sur place." } },
      { type: "opening_hours", content: { title: "Horaires", mon_fri: "6h30 - 19h30", saturday: "6h30 - 19h", sunday: "7h - 13h" } },
      { type: "google_maps_embed", content: { label: "Au Pain d'Antan", address: "", zoom: "16" } },
      { type: "social_links", content: social() },
    ],
  },
  {
    key: "proxi_fleuriste", group: "Commerce de proximité", label: "Fleuriste · arrivages & bouquets", emoji: "commerce",
    desc: "Arrivage de la semaine, bouquets à commander, horaires",
    theme: T.spa,
    blocks: [
      { type: "profile", content: { name: "L'Atelier des Pivoines", tagline: "Artisan fleuriste · fleurs de saison", badge: "" } },
      { type: "arrivage", content: { title: "Arrivage de la semaine", articles: "", duree: "Une semaine" } },
      { type: "commande_retrait", content: { title: "Commander un bouquet", articles: "Bouquet du moment (petit)\nBouquet du moment (grand)\nComposition de deuil\nPlante verte", canal: "WhatsApp", phone: "", retrait: "Prêt dans la journée, à retirer en boutique." } },
      { type: "opening_hours", content: { title: "Horaires", mon_fri: "9h - 19h30", saturday: "9h - 19h", sunday: "9h - 13h" } },
      { type: "google_maps_embed", content: { label: "L'Atelier des Pivoines", address: "", zoom: "16" } },
      { type: "social_links", content: social() },
    ],
  },
  {
    key: "proxi_primeur", group: "Commerce de proximité", label: "Primeur & épicerie", emoji: "commerce",
    desc: "Arrivage du jour, panier à retirer, horaires",
    theme: T.forest,
    blocks: [
      { type: "profile", content: { name: "Le Panier de Saison", tagline: "Fruits, légumes & épicerie fine", badge: "" } },
      { type: "arrivage", content: { title: "Arrivage du jour", articles: "", duree: "Aujourd'hui seulement" } },
      { type: "commande_retrait", content: { title: "Préparer mon panier", articles: "Panier de saison (petit)\nPanier de saison (familial)\nŒufs fermiers (6)\nJus de pomme artisanal", canal: "SMS", phone: "", retrait: "Prêt en 1 h, à retirer au magasin." } },
      { type: "opening_hours", content: { title: "Horaires", mon_fri: "8h - 20h", saturday: "8h - 20h", sunday: "8h30 - 13h" } },
      { type: "google_maps_embed", content: { label: "Le Panier de Saison", address: "", zoom: "16" } },
    ],
  },

  // ── Sport & événement (20 nov.) : un planning qui dit le PROCHAIN cours, un
  // programme qui dit ce qui se passe EN CE MOMENT. Numéros vides : le bouton
  // « Réserver » n'apparaît qu'une fois l'action et le numéro choisis.
  {
    key: "sport_studio", group: "Sport & Coaching", label: "Studio yoga & pilates", emoji: "coach",
    desc: "Planning de la semaine, prochain cours, tarifs, accès",
    theme: T.calm,
    blocks: [
      { type: "profile", content: { name: "Studio Respire", tagline: "Yoga · Pilates · Méditation", badge: "" } },
      { type: "planning_cours", content: { title: "Planning des cours", planning: "Lun 18h30 Yoga vinyasa · 60 min\nMar 12h15 Pilates · 45 min\nMer 19h Yoga doux · 60 min\nJeu 18h30 Pilates · 45 min\nSam 10h Yoga vinyasa · 75 min\nDim 10h30 Méditation · 30 min", action: "Aucune", phone: "", note: "Tapis fournis. Arrivez 10 minutes avant le cours." } },
      { type: "services_pricing", content: { title: "Tarifs", s1_name: "Cours à l'unité", s1_price: "", s2_name: "Carte 10 cours", s2_price: "", s3_name: "Abonnement mensuel", s3_price: "" } },
      { type: "google_maps_embed", content: { label: "Studio Respire", address: "", zoom: "16" } },
      { type: "social_links", content: social() },
    ],
  },
  {
    key: "sport_salle", group: "Sport & Coaching", label: "Salle de sport & cours collectifs", emoji: "coach",
    desc: "Cours collectifs, horaires d'ouverture, séance d'essai",
    theme: T.slate,
    blocks: [
      { type: "profile", content: { name: "Fit Factory", tagline: "Musculation · cours collectifs · coaching", badge: "" } },
      { type: "planning_cours", content: { title: "Cours collectifs", planning: "Lun 12h30 Cross training · 45 min\nLun 19h Boxe · 60 min\nMar 18h30 Cardio · 45 min\nMer 12h30 Abdos express · 30 min\nJeu 19h Boxe · 60 min\nVen 18h Cross training · 45 min\nSam 10h Circuit training · 60 min", action: "Aucune", phone: "" } },
      { type: "opening_hours", content: { title: "Ouverture", mon_fri: "6h30 - 22h", saturday: "8h - 20h", sunday: "9h - 14h" } },
      { type: "cta_button", content: { label: "Réserver une séance d'essai", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "google_maps_embed", content: { label: "Fit Factory", address: "", zoom: "16" } },
      { type: "social_links", content: social() },
    ],
  },
  {
    key: "fete_programme", group: "Événementiel", label: "Soirée · programme en direct", emoji: "evenement",
    desc: "Programme heure par heure, « En ce moment » le jour J, accès",
    theme: T.cocktail,
    blocks: [
      { type: "profile", content: { name: "La Nuit des Lanternes", tagline: "Concert, DJ set et food trucks", badge: "" } },
      { type: "programme_live", content: { title: "Programme de la soirée", date: "", programme: "19h Ouverture des portes\n20h Première partie\n21h Concert\n23h DJ set\n1h30 Dernier service", note: "Le programme peut évoluer le soir même." } },
      { type: "google_maps_embed", content: { label: "La Nuit des Lanternes", address: "", zoom: "15" } },
      { type: "social_links", content: social() },
    ],
  },

  // ── Coaching & Formation ─────────────────────────────────────────────────────
  {
    key: "coach_vie", group: "Coaching & Formation", label: "Coach de vie", emoji: "coach",
    desc: "Méthode, offres, témoignages, appel découverte",
    theme: T.calm,
    blocks: [
      { type: "profile", content: { name: "Marie Laurent", tagline: "Coach de vie certifiée · PNL & pleine conscience", badge: "" } },
      { type: "bio", content: { text: "Je vous accompagne vers une vie alignée avec vos valeurs. Ma méthode combine PNL, pleine conscience et coaching systémique.", align: "center" } },
      { type: "process_steps", content: { title: "Comment ça se passe", s1_icon: "", s1_title: "Appel découverte", s1_desc: "Gratuit, 30 min", s2_icon: "", s2_title: "Objectifs", s2_desc: "On définit le cap ensemble", s3_icon: "", s3_title: "Séances", s3_desc: "En visio ou présentiel", s4_icon: "", s4_title: "Transformation", s4_desc: "Un vrai changement durable" } },
      { type: "pricing", content: { title: "Mes offres", title1: "Séance", price1: "90€", desc1: "1h en visio", title2: "Pack 5", price2: "380€", desc2: "Économisez 70€", title3: "Programme", price3: "850€", desc3: "12 séances + suivi" } },
      { type: "testimonials", content: { title: "Avis clients", name1: "", text1: "", stars1: "", name2: "", text2: "", stars2: "" } },
      { type: "cta_button", content: { label: "Réserver un appel découverte offert", url: "", style: "gold", icon: "", full_width: "yes" } },
      { type: "social_links", content: social({ linkedin: "https://linkedin.com" }) },
    ],
  },
  {
    key: "coach_formateur", group: "Coaching & Formation", label: "Formateur en ligne", emoji: "formation",
    desc: "Formations, programme, avis d’élèves, inscription",
    theme: T.gold,
    blocks: [
      { type: "profile", content: { name: "Digital Academy", tagline: "Formations pratiques pour entrepreneurs", badge: "" } },
      { type: "stats_block", content: { s1_icon: "", s1_value: "", s1_label: "Élèves formés", s2_icon: "", s2_value: "", s2_label: "Note moyenne", s3_icon: "", s3_value: "", s3_label: "Heures de contenu" } },
      { type: "announcement", content: { type: "Promo", title: "Formation bestseller à -50%", message: "47 € au lieu de 97 €, offre limitée.", style: "Détaillé" } },
      { type: "process_steps", content: { title: "Le programme", s1_icon: "", s1_title: "Fondations", s1_desc: "Les bases solides", s2_icon: "", s2_title: "Pratique", s2_desc: "Exercices guidés", s3_icon: "", s3_title: "Passage à l'action", s3_desc: "Votre projet réel" } },
      { type: "faq", content: { title: "Questions fréquentes", search: "Non", q1: "L'accès est-il à vie ?", a1: "Oui, accès illimité + mises à jour.", q2: "Y a-t-il un certificat ?", a2: "Oui, à la fin de la formation.", q3: "Puis-je payer en plusieurs fois ?", a3: "Oui, 3× sans frais." } },
      { type: "cta_button", content: { label: "Accéder à la formation", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "social_links", content: social({ youtube: "https://youtube.com" }) },
    ],
  },

  // ── Immobilier ───────────────────────────────────────────────────────────────
  {
    key: "immo_agence", group: "Immobilier", label: "Agence immobilière", emoji: "entreprise",
    desc: "Services, estimation, chiffres, avis, contact",
    theme: T.navy,
    blocks: [
      { type: "profile", content: { name: "Dubois Immobilier", tagline: "Agent immobilier · Paris & IDF", badge: "" } },
      { type: "stats_block", content: { s1_icon: "", s1_value: "", s1_label: "Biens vendus", s2_icon: "", s2_value: "", s2_label: "Satisfaction", s3_icon: "", s3_value: "", s3_label: "Expérience" } },
      { type: "services_list", content: { title: "Mes services", s1_icon: "", s1_name: "Vente & achat", s1_desc: "Estimation, négociation, closing", s2_icon: "", s2_name: "Location & gestion", s2_desc: "Mise en location, suivi", s3_icon: "", s3_name: "Estimation gratuite", s3_desc: "Valorisation de votre bien" } },
      { type: "process_steps", content: { title: "Notre accompagnement", s1_icon: "", s1_title: "Contact", s1_desc: "On échange sur votre projet", s2_icon: "", s2_title: "Estimation", s2_desc: "Gratuite et précise", s3_icon: "", s3_title: "Vente", s3_desc: "Au meilleur prix" } },
      { type: "testimonials", content: { title: "Avis clients", name1: "", text1: "", stars1: "", name2: "", text2: "", stars2: "" } },
      { type: "cta_button", content: { label: "Estimation gratuite de mon bien", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "multi_contact", content: { title: "Me contacter" } },
      { type: "social_links", content: social({ linkedin: "https://linkedin.com" }) },
    ],
  },
  // ── Livrets d'accueil (19 nov.) : la page que le voyageur scanne SUR PLACE ──
  // Code d'accès et Wi-Fi VIDES : un faux code serait publié tel quel.
  {
    key: "sejour_gite", group: "Immobilier", label: "Livret d'accueil · Gîte", emoji: "vacances",
    desc: "Arrivée, accès, équipements, bonnes adresses, numéros utiles",
    theme: T.forest,
    blocks: [
      { type: "profile", content: { name: "Gîte des Tilleuls", tagline: "Bienvenue ! Tout ce qu'il faut pour votre séjour", badge: "" } },
      { type: "infos_sejour", content: { title: "Votre séjour", arrivee: "À partir de 16 h", depart: "Avant 10 h",
        acces: "La clé est dans la boîte à clés, à gauche de la porte d'entrée.", code_label: "Code de la boîte à clés", code: "",
        regles: "Non-fumeur à l'intérieur\nSilence après 22 h\nAnimaux acceptés sur demande", avant_depart: "Lancer le lave-vaisselle\nSortir les poubelles\nRemettre la clé dans la boîte" } },
      { type: "wifi", content: WIFI_VIDE },
      { type: "equipements", content: { title: "Équipements", liste: "wifi,parking,cuisine,lave_linge,jardin,barbecue,bebe,non_fumeur" } },
      { type: "bonnes_adresses", content: { title: "Nos bonnes adresses",
        a1_name: "Boulangerie du village", a1_cat: "Boulangerie", a1_distance: "5 min à pied", a1_tip: "Le pain au levain est prêt dès 7 h.",
        a2_name: "Marché du samedi", a2_cat: "Courses", a2_distance: "10 min en voiture", a2_tip: "Fromages et légumes des fermes voisines.",
        a3_name: "Sentier des crêtes", a3_cat: "Balade", a3_distance: "Départ à 300 m", a3_tip: "Deux heures de boucle, vue magnifique au coucher du soleil." } },
      { type: "numeros_utiles", content: { title: "Numéros utiles", urgences: "Oui", n1_name: "Votre hôte", n1_phone: "" } },
      { type: "google_maps_embed", content: { label: "Gîte des Tilleuls", address: "", zoom: "15" } },
    ],
  },
  {
    key: "sejour_location", group: "Immobilier", label: "Livret d'accueil · Location", emoji: "vacances",
    desc: "Arrivée autonome, règles, tri des déchets, adresses du quartier",
    theme: T.calm,
    blocks: [
      { type: "profile", content: { name: "Appartement Vue Mer", tagline: "Votre livret d'accueil. Bon séjour !", badge: "" } },
      { type: "infos_sejour", content: { title: "Arrivée et départ", arrivee: "À partir de 15 h", depart: "Avant 11 h",
        acces: "Arrivée autonome : boîte à codes à droite de l'interphone, 3e étage, porte de gauche.", code_label: "Code de la boîte", code: "",
        regles: "Pas de fête ni d'invités supplémentaires\nNon-fumeur\nTri : jaune pour les emballages, vert pour le verre", avant_depart: "Laisser la vaisselle propre\nDescendre les poubelles\nFermer les fenêtres et la porte à clé" } },
      { type: "wifi", content: WIFI_VIDE },
      { type: "equipements", content: { title: "Dans l'appartement", liste: "wifi,clim,cuisine,lave_linge,lave_vaisselle,tv,linge" } },
      { type: "bonnes_adresses", content: { title: "Le quartier",
        a1_name: "Supérette de la place", a1_cat: "Courses", a1_distance: "2 min à pied", a1_tip: "Ouverte jusqu'à 22 h, même le dimanche.",
        a2_name: "Plage du centre", a2_cat: "Plage", a2_distance: "8 min à pied",
        a3_name: "Gare", a3_cat: "Transport", a3_distance: "15 min à pied" } },
      { type: "numeros_utiles", content: { title: "Numéros utiles", urgences: "Oui", n1_name: "Votre hôte", n1_phone: "" } },
    ],
  },
  {
    key: "sejour_hotel", group: "Immobilier", label: "Hôtel · infos chambre", emoji: "vacances",
    desc: "Horaires, petit-déjeuner, équipements, quartier, réception",
    theme: T.navy,
    blocks: [
      { type: "profile", content: { name: "Hôtel du Parc", tagline: "Bienvenue : tout pour votre séjour, depuis votre chambre", badge: "" } },
      { type: "infos_sejour", content: { title: "Votre séjour", arrivee: "À partir de 15 h", depart: "Avant 11 h",
        acces: "La réception est ouverte 24 h/24. Petit-déjeuner servi de 7 h à 10 h 30 au rez-de-chaussée.",
        regles: "Silence dans les couloirs après 22 h\nÉtablissement non-fumeur", avant_depart: "Déposer la carte de chambre à la réception" } },
      { type: "wifi", content: WIFI_VIDE },
      { type: "equipements", content: { title: "Services", liste: "wifi,petit_dej,clim,tv,parking,pmr,recharge" } },
      { type: "bonnes_adresses", content: { title: "Autour de l'hôtel",
        a1_name: "Musée des Beaux-Arts", a1_cat: "Visite", a1_distance: "10 min à pied",
        a2_name: "Brasserie du Théâtre", a2_cat: "Restaurant", a2_distance: "5 min à pied", a2_tip: "Service tardif après les spectacles.",
        a3_name: "Pharmacie de garde", a3_cat: "Santé", a3_distance: "3 min à pied" } },
      { type: "numeros_utiles", content: { title: "Numéros utiles", urgences: "Oui", n1_name: "Réception", n1_phone: "" } },
    ],
  },
  {
    key: "immo_location", group: "Immobilier", label: "Location saisonnière", emoji: "vacances",
    desc: "Le logement, équipements, avis, réservation, accès",
    theme: T.slate,
    blocks: [
      { type: "profile", content: { name: "Villa Azur", tagline: "Location vue mer · 6 personnes", badge: "Location à la semaine" } },
      { type: "cta_button", content: { label: "Réserver mon séjour", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "values", content: { title: "Les équipements", v1_icon: "", v1_label: "Wi-Fi fibre", v2_icon: "", v2_label: "Parking privé", v3_icon: "", v3_label: "Piscine chauffée", v4_icon: "", v4_label: "Terrasse vue mer" } },
      { type: "stats_block", content: { s1_icon: "", s1_value: "", s1_label: "Note voyageurs", s2_icon: "", s2_value: "", s2_label: "6 couchages", s3_icon: "", s3_value: "", s3_label: "Surface" } },
      { type: "testimonials", content: { title: "Avis clients", name1: "", text1: "", stars1: "", name2: "", text2: "", stars2: "" } },
      { type: "faq", content: { title: "Infos pratiques", q1: "Quelle est l'heure d'arrivée ?", a1: "Check-in à partir de 16h, check-out avant 11h.", q2: "Les animaux sont-ils acceptés ?", a2: "Oui, sur demande préalable.", q3: "Y a-t-il une caution ?", a3: "Oui, 500€ restitués au départ." } },
      { type: "google_maps_embed", content: { label: "Villa Azur", address: "", zoom: "13" } },
      { type: "social_links", content: social() },
    ],
  },

  // ── Artisan ──────────────────────────────────────────────────────────────────
  {
    key: "artisan_batiment", group: "Artisan & Services", label: "Artisan du bâtiment", emoji: "batiment",
    desc: "Savoir-faire, réalisations, zone, garanties, devis",
    theme: T.wood,
    blocks: [
      { type: "profile", content: { name: "Atelier Renov", tagline: "Rénovation tous corps d'état · 15 ans", badge: "Devis gratuit" } },
      { type: "services_list", content: { title: "Nos prestations", s1_icon: "", s1_name: "Maçonnerie", s1_desc: "Gros œuvre, extension", s2_icon: "", s2_name: "Peinture & finitions", s2_desc: "Intérieur / extérieur", s3_icon: "", s3_name: "Plomberie & salle de bain", s3_desc: "Rénovation complète" } },
      { type: "process_steps", content: { title: "Comment ça marche", s1_icon: "", s1_title: "Contact", s1_desc: "Prise de rendez-vous", s2_icon: "", s2_title: "Devis", s2_desc: "Gratuit sous 48h", s3_icon: "", s3_title: "Réalisation", s3_desc: "Dans les délais", s4_icon: "", s4_title: "Garantie", s4_desc: "Travaux garantis" } },
      { type: "trust_badge", content: { title: "Nos garanties", b1_icon: "", b1_label: "", b2_icon: "", b2_label: "", b3_icon: "", b3_label: "" } },
      { type: "service_area", content: { title: "Zone d'intervention", areas: "Paris, Boulogne, Neuilly, Levallois, Issy" } },
      { type: "testimonials", content: { title: "Avis clients", name1: "", text1: "", stars1: "", name2: "", text2: "", stars2: "" } },
      { type: "cta_button", content: { label: "Demander un devis gratuit", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "multi_contact", content: { title: "Nous joindre" } },
    ],
  },

  // ── Indépendants & entreprises ───────────────────────────────────────────────────
  {
    key: "biz_freelance", group: "Indépendants & entreprises", label: "Indépendant / Consultant", emoji: "freelance",
    desc: "Bio, expertises, services, tarifs, appel, avis",
    theme: T.gold,
    blocks: [
      { type: "profile", content: { name: "Jean Dupont", tagline: "Développeur web et consultant", badge: "Disponible" } },
      { type: "bio", content: { text: "10 ans d'expérience. Sites et applications sur mesure pour les entreprises. Spécialisé React, Node.js et hébergement cloud.", align: "left" } },
      { type: "skills", content: { title: "Mes expertises", tags: "React, Next.js, Node.js, TypeScript, AWS, UX Design" } },
      { type: "services_list", content: { title: "Mes services", s1_icon: "", s1_name: "Développement sur mesure", s1_desc: "Web & mobile performants", s2_icon: "", s2_name: "Design & prototypage", s2_desc: "Figma, design system", s3_icon: "", s3_name: "Conseil & architecture", s3_desc: "Audit, roadmap, stack" } },
      { type: "pricing", content: { title: "Mes tarifs", title1: "Journée", price1: "650 €", desc1: "Par jour", title2: "Forfait site", price2: "3 500 €", desc2: "Site vitrine complet", title3: "Suivi mensuel", price3: "2 000 €", desc3: "20 h par mois" } },
      { type: "testimonials", content: { title: "Avis clients", name1: "", text1: "", stars1: "", name2: "", text2: "", stars2: "" } },
      { type: "cta_button", content: { label: "Réserver un appel découverte", url: "", style: "gold", icon: "", full_width: "yes" } },
      { type: "social_links", content: social({ linkedin: "https://linkedin.com", github: "https://github.com" }) },
    ],
  },
  {
    key: "biz_agence", group: "Indépendants & entreprises", label: "Agence créative", emoji: "creatif",
    desc: "Expertises, réalisations, offres, contact projet",
    theme: T.violet,
    blocks: [
      { type: "profile", content: { name: "Studio PIXEL", tagline: "Agence de création · Site · Identité · Vidéo", badge: "" } },
      { type: "bio", content: { text: "Sites, identités visuelles et campagnes : de la stratégie de marque à la mise en ligne.", align: "center" } },
      { type: "portfolio_work", content: { title: "Nos réalisations", w1_title: "Refonte e-commerce", w1_desc: "Boutique en ligne", w2_title: "Identité de marque", w2_desc: "Startup fintech", w3_title: "App mobile", w3_desc: "iOS et Android" } },
      { type: "services_list", content: { title: "Nos expertises", s1_icon: "", s1_name: "Branding & identité", s1_desc: "Logo, charte, guidelines", s2_icon: "", s2_name: "Développement web", s2_desc: "Sites, apps, e-commerce", s3_icon: "", s3_name: "Social & contenu", s3_desc: "Stratégie, création" } },
      { type: "logo_wall", content: { title: "Nos clients" } },
      { type: "contact_form", content: { title: "Parlons de votre projet", button_label: "Envoyer" } },
      { type: "social_links", content: social({ linkedin: "https://linkedin.com", behance: "https://behance.net" }) },
    ],
  },
  {
    key: "biz_startup", group: "Indépendants & entreprises", label: "Jeune entreprise / Logiciel", emoji: "startup",
    desc: "Présentation, fonctionnalités, avis clients, tarifs, essai gratuit",
    theme: T.slate,
    blocks: [
      { type: "profile", content: { name: "Tableau Clair", tagline: "Logiciel de suivi des ventes pour commerces", badge: "Essai gratuit" } },
      { type: "bio", content: { text: "Vos ventes, vos stocks et vos marges dans un seul tableau de bord, mis à jour chaque jour. Sans installation.", align: "center" } },
      { type: "stats_block", content: { s1_icon: "", s1_value: "", s1_label: "Entreprises", s2_icon: "", s2_value: "", s2_label: "Plus rapide", s3_icon: "", s3_value: "", s3_label: "Satisfaction" } },
      { type: "services_list", content: { title: "Fonctionnalités clés", s1_icon: "", s1_name: "Suivi des ventes", s1_desc: "Par jour, par produit, par boutique", s2_icon: "", s2_name: "Alertes de stock", s2_desc: "Avant la rupture", s3_icon: "", s3_name: "Connexion à la caisse", s3_desc: "Import automatique des tickets" } },
      { type: "pricing", content: { title: "Tarifs", title1: "Découverte", price1: "0 €", desc1: "Une boutique", title2: "Équipe", price2: "49 €", desc2: "Par mois, 5 boutiques", title3: "Réseau", price3: "Sur devis", desc3: "Au-delà de 5 boutiques" } },
      { type: "cta_button", content: { label: "Commencer gratuitement", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "social_links", content: social({ linkedin: "https://linkedin.com", twitter: "https://twitter.com" }) },
    ],
  },

  // ── Créatif & Média ──────────────────────────────────────────────────────────
  {
    key: "creatif_photo", group: "Créatif & Média", label: "Photographe", emoji: "photo",
    desc: "Galerie, prestations, tarifs, réservation",
    theme: T.ink,
    blocks: [
      { type: "profile", content: { name: "Studio Lumière", tagline: "Photographe portrait & mariage", badge: "Réservations ouvertes" } },
      { type: "gallery", content: { title: "Portfolio" } },
      { type: "services_pricing", content: { title: "Prestations", s1_name: "Séance portrait (1h)", s1_price: "180€", s2_name: "Reportage mariage", s2_price: "à partir de 1 400€", s3_name: "Shooting produit", s3_price: "sur devis" } },
      { type: "process_steps", content: { title: "Comment ça se passe", s1_icon: "", s1_title: "Échange", s1_desc: "On cadre votre projet", s2_icon: "", s2_title: "Séance", s2_desc: "En studio ou extérieur", s3_icon: "", s3_title: "Retouche & livraison", s3_desc: "Galerie privée HD" } },
      { type: "testimonials", content: { title: "Avis clients", name1: "", text1: "", stars1: "", name2: "", text2: "", stars2: "" } },
      { type: "cta_button", content: { label: "Réserver une séance", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "social_links", content: social() },
    ],
  },
  {
    key: "creatif_artiste", group: "Créatif & Média", label: "Artiste / Musicien", emoji: "micro",
    desc: "Écoute, plateformes, concerts, boutique, réseaux",
    theme: T.violet,
    blocks: [
      { type: "profile", content: { name: "NOVA", tagline: "Artiste électro-pop · Paris", badge: "Nouvel EP" } },
      { type: "spotify_embed", content: { title: "Mon dernier EP", url: "" } },
      { type: "music_links", content: { artist_name: "NOVA", spotify: "https://open.spotify.com", apple_music: "https://music.apple.com", deezer: "https://deezer.com" } },
      { type: "concerts", content: { title: "Prochaines dates" } },
      { type: "merch", content: { title: "Ma boutique" } },
      { type: "cta_button", content: { label: "Me suivre sur Instagram", url: "https://instagram.com", style: "neon", icon: "", full_width: "yes" } },
      { type: "social_links", content: social({ tiktok: "https://tiktok.com", youtube: "https://youtube.com", spotify: "https://open.spotify.com" }) },
    ],
  },
  {
    key: "creatif_createur", group: "Créatif & Média", label: "Créateur de contenu", emoji: "video",
    desc: "Réseaux, code promo, collab, media kit",
    theme: T.coral,
    blocks: [
      { type: "profile", content: { name: "Alex Créa", tagline: "Créateur · Vie quotidienne et technologie", badge: "" } },
      { type: "bio", content: { text: "Je crée du contenu autour du lifestyle, de la tech et de la productivité. Rejoins ma communauté !", align: "center" } },
      { type: "social_links", content: social({ tiktok: "https://tiktok.com", youtube: "https://youtube.com", twitter: "https://twitter.com" }) },
      { type: "promo_banner", content: { emoji: "", text: "Mon code promo -15%", subtext: "", cta_label: "En profiter", cta_url: "#" } },
      { type: "cta_button", content: { label: "Télécharger mon media kit", url: "#", style: "neon", icon: "", full_width: "yes" } },
      { type: "cta_button", content: { label: "Proposer une collaboration", url: "", style: "gold", icon: "", full_width: "yes" } },
    ],
  },

  // ── Événementiel ─────────────────────────────────────────────────────────────
  {
    key: "event_soiree", group: "Événementiel", label: "Soirée / Événement", emoji: "evenement",
    desc: "Compte à rebours, infos, programme, billetterie",
    theme: T.neon,
    blocks: [
      { type: "profile", content: { name: "Gala de fin d’année", tagline: "La soirée de l'année", badge: "" } },
      { type: "countdown", content: { title: "La soirée commence dans", target: prochaineDate("12-31", "21:00"), subtitle: "Soyez prêts !" } },
      { type: "event_info", content: { name: "Gala de fin d’année", date: "31 décembre", time: "21h - 06h", location: "Palais Brongniart, Paris 2e", price: "à partir de 80€" } },
      { type: "event_program", content: { title: "Le programme" } },
      { type: "cta_button", content: { label: "Réserver mes billets", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "google_maps_embed", content: { label: "Palais Brongniart", address: "", zoom: "16" } },
      { type: "social_links", content: social({ facebook: "https://facebook.com" }) },
    ],
  },
  {
    key: "event_mariage", group: "Événementiel", label: "Mariage", emoji: "mariage",
    desc: "Le jour J, programme, RSVP, plan, liste",
    theme: T.rose,
    blocks: [
      { type: "profile", content: { name: "Julie & Marc", tagline: "Se marient le 12 juin", badge: "Réservez la date" } },
      { type: "countdown", content: { title: "Jour J dans", target: prochaineDate("06-12", "15:00"), subtitle: "On a hâte de vous voir !" } },
      { type: "timeline", content: { title: "Le programme", layout: "Verticale", e1_icon: "", e1_date: "15h", e1_title: "Cérémonie", e2_icon: "", e2_date: "17h", e2_title: "Cocktail", e3_icon: "", e3_date: "20h", e3_title: "Dîner", e4_icon: "", e4_date: "23h", e4_title: "Soirée dansante" } },
      { type: "rsvp", content: { title: "Confirmez votre présence" } },
      { type: "google_maps_embed", content: { label: "Château de la Roseraie", address: "", zoom: "14" } },
      { type: "cta_button", content: { label: "Voir la liste de mariage", url: "#", style: "gold", icon: "", full_width: "yes" } },
    ],
  },

  // ── Commerce & Association ───────────────────────────────────────────────────
  {
    key: "shop_boutique", group: "Commerce", label: "Boutique en ligne", emoji: "commerce",
    desc: "Promo, produits phares, avis, boutique",
    theme: T.gold,
    blocks: [
      { type: "profile", content: { name: "Maison Lumière", tagline: "Décoration artisanale & objets de créateurs", badge: "Livraison offerte dès 60€" } },
      { type: "promo_banner", content: { emoji: "", text: "Soldes jusqu'à -40%", subtext: "Offre valable jusqu'au 31 juillet", cta_label: "Voir les offres", cta_url: "#" } },
      { type: "popular_products", content: { title: "Nos best-sellers", p1_name: "Vase céramique", p1_price: "45€", p1_sales: "★ le plus vendu", p2_name: "Bougie parfumée", p2_price: "28€", p3_name: "Plaid laine", p3_price: "65€" } },
      { type: "product", content: { name: "Vase céramique artisanal", price: "45€", old_price: "75€", description: "Fait main en France, collection printemps.", cta_label: "Commander", cta_url: "#" } },
      { type: "cta_button", content: { label: "Voir toute la boutique", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "testimonials", content: { title: "Avis clients", name1: "", text1: "", stars1: "", name2: "", text2: "", stars2: "" } },
      { type: "social_links", content: social({ pinterest: "https://pinterest.com" }) },
    ],
  },
  {
    key: "asso_ong", group: "Association", label: "Association / ONG", emoji: "association",
    desc: "Mission, histoire, dons, réseaux",
    theme: T.forest,
    blocks: [
      { type: "profile", content: { name: "Les Mains Solidaires", tagline: "Éducation et eau potable", badge: "Depuis 2015" } },
      { type: "bio", content: { text: "Nous finançons des salles de classe et des points d'eau dans les villages partenaires. Chaque don est rattaché à un projet précis.", align: "center" } },
      { type: "stats_block", content: { s1_icon: "", s1_value: "", s1_label: "Pays", s2_icon: "", s2_value: "", s2_label: "Bénéficiaires", s3_icon: "", s3_value: "", s3_label: "Bénévoles" } },
      { type: "timeline", content: { title: "Notre histoire", e1_date: "2015", e1_title: "Création", e2_date: "2019", e2_title: "1er programme international", e3_date: "2024", e3_title: "8 000 bénéficiaires" } },
      { type: "cta_button", content: { label: "Faire un don", url: "#", style: "gold", icon: "", full_width: "yes" } },
      { type: "social_links", content: social({ facebook: "https://facebook.com", linkedin: "https://linkedin.com" }) },
    ],
  },
]

// Relevé du 12 septembre : 43 modèles sur 48 ne contenaient AUCUN bloc pour
// joindre le commerce — ni appel, ni e-mail, ni formulaire. `studio_gastro`
// alignait dix-huit blocs sans permettre d'appeler le restaurant. Et comme
// l'assistant dérive ses questions des blocs PRÉSENTS, le numéro n'était même
// jamais demandé. La règle vaut pour tout modèle, y compris ceux à venir :
// une place pour appeler, sans numéro inventé (voir blocJoindre.ts).
export const PAGE_TEMPLATES: PageTemplate[] = PAGE_TEMPLATES_ECRITS.map(t => ({ ...t, blocks: avecMoyenDeJoindre(t.blocks as any) as any }))


// Modèles « nouvelle génération » (templatesStudio.ts) : bâtis sur les blocs de création
// libre, avec leurs thèmes sur mesure. Concaténés ici pour qu'ils alimentent d'un coup le
// sélecteur du builder ET la galerie, sans toucher à leur code.
PAGE_TEMPLATES.push(...STUDIO_TEMPLATES)

// 30 déc. 2026 : la barre « Appeler · Réserver · Itinéraire » des modèles de restauration
// (barreDActions) — même porte pour tous, galerie et studio, y compris les modèles à venir.
for (let i = 0; i < PAGE_TEMPLATES.length; i++) {
  const t = PAGE_TEMPLATES[i]
  PAGE_TEMPLATES[i] = { ...t, blocks: avecBarreDActions(t.group, t.blocks as any) as any }
}

// Groupes ordonnés pour l'affichage (dérivé, garde l'ordre d'apparition).
export const PAGE_TEMPLATE_GROUPS: string[] = PAGE_TEMPLATES.reduce<string[]>((acc, t) => {
  if (!acc.includes(t.group)) acc.push(t.group)
  return acc
}, [])

// Ambiances réutilisables (clé -> thème premium), pour la génération par IA.
// L'IA choisit une clé d'ambiance ; le mapper la traduit en thème réel cohérent.
// Les thèmes sur mesure des modèles studio rejoignent les ambiances : n'importe quel
// modèle de la galerie peut donc être re-stylé avec l'un d'eux (moteur templateEngine).
export const AMBIANCE_THEMES: Record<string, PageTheme> = { ...T, ...STUDIO_THEMES }
export const AMBIANCE_KEYS = Object.keys(AMBIANCE_THEMES)
export function themeForAmbiance(key: string): PageTheme {
  return AMBIANCE_THEMES[key] || T.gold
}
