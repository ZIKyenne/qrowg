// libelleDeBloc.ts — le nom d'un type de bloc, tel qu'un commerçant le lit dans
// les statistiques. Module PUR.
//
// v905 : trois tables différentes (liens, blocs, carte de chaleur) retombaient
// sur le nom technique : « menu_section » s'affichait tel quel. Une seule table,
// et jamais de nom brut : un type inconnu se dit « Autre bloc ».
// v928 : la table ne couvrait qu'une cinquantaine des ~195 types — bouton d'appel,
// WhatsApp, commande… s'appelaient tous « Autre bloc ». Le nom de la bibliothèque
// de blocs (BLOCK_DEFS, déjà en français) sert de repli avant « Autre bloc ».

import { BLOCK_DEFS } from "@/app/dashboard/builder/blockDefs"

export const LIBELLES_DE_BLOC: Readonly<Record<string, string>> = {
  profile: "Profil", bio: "Présentation", skills: "Compétences", cta_button: "Bouton d'action",
  calendly: "Réservation", social_links: "Réseaux sociaux", social_feature: "Réseau mis en avant",
  instagram_feed: "Instagram", product: "Produit", stripe_product: "Produit", pricing: "Tarifs",
  promo_banner: "Bannière promo", menu_section: "Carte", menu: "Carte", carte_illustree: "Carte illustrée",
  services_list: "Services", image: "Image", gallery: "Galerie", video: "Vidéo",
  heading: "Titre", rich_text: "Texte", faq: "Questions fréquentes", testimonials: "Avis", documents: "Documents",
  google_maps: "Plan d'accès", google_maps_embed: "Plan d'accès", opening_hours: "Horaires",
  contact_form: "Formulaire de contact", reservation_form: "Réservation", countdown: "Compte à rebours",
  event_info: "Événement", popular_products: "Les plus demandés", announcement: "Annonce",
  timeline: "Étapes", team: "Équipe", table_booking: "Réserver une table", download_file: "Fichier",
  music_links: "Musique", spotify_player: "Spotify", whatsapp: "WhatsApp", link_tree: "Liens",
  visit_counter: "Compteur", spacer: "Espace", divider: "Séparateur", overlay_card: "Carte sur photo",
  hero_banner: "Bannière", free_section: "Section libre", icon_row: "Pictogrammes",
}

export function libelleDeBloc(type: string | null | undefined): string {
  return (type && (LIBELLES_DE_BLOC[type] || BLOCK_DEFS[type]?.label)) || "Autre bloc"
}
