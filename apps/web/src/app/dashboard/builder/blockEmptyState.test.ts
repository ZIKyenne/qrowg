import { describe, it, expect } from "vitest"
import { hasMeaningfulText, hasPublishableContent, EMPTY_STATE_BLOCK_TYPES } from "./blockEmptyState"
import { jourDuCommerce } from "./shared-renderer/models/platDuJour"

describe("hasMeaningfulText", () => {
  it("vide / espaces / non-texte → faux", () => {
    expect(hasMeaningfulText("")).toBe(false)
    expect(hasMeaningfulText("   ")).toBe(false)
    expect(hasMeaningfulText("\n\t")).toBe(false)
    expect(hasMeaningfulText(undefined)).toBe(false)
    expect(hasMeaningfulText(null)).toBe(false)
    expect(hasMeaningfulText(0 as any)).toBe(false)
  })
  it("texte réel → vrai", () => {
    expect(hasMeaningfulText("Transparence")).toBe(true)
    expect(hasMeaningfulText("  x  ")).toBe(true)
  })
})

// Champ « significatif » par famille (celui qui décide de la publication).
const KEY: Record<string, (v: string) => Record<string, any>> = {
  values: v => ({ [`v1_label`]: v }),
  // Lot v166 : douze blocs disparaissaient de la page sans que l'éditeur le dise.
  // Leur modèle savait déjà : le détecteur l'appelle, et voici de quoi l'éprouver.
  advantages: v => ({ adv1: v }),
  app_download: v => ({ ios_url: v }),
  before_after: v => ({ before_img: v }),
  // Lot v174 : un lien favori sans adresse n'est pas un lien — le modèle ne
  // le garde plus, donc l'éprouver demande les deux.
  favorite_links: v => ({ link_1_label: v, link_1_url: v.trim() ? "https://exemple.fr" : v }),
  image: v => ({ src: v }),
  languages: v => ({ lang_1_name: v }),
  portfolio_work: v => ({ work1_title: v }),
  pricing: v => ({ title1: v }),
  product_catalog: v => ({ p1_name: v }),
  services_list: v => ({ s1_name: v }),
  spotify_player: v => ({ url: v }),
  video_local: v => ({ src: v }),
  process_steps: v => ({ [`s1_title`]: v }),
  business_certifications: v => ({ [`c1_name`]: v }),
  on_site_services: v => ({ [`s1_label`]: v }),
  event_program: v => ({ [`s1_title`]: v }),
  event_guests: v => ({ [`g1_name`]: v }),
  lineup: v => ({ [`a1_name`]: v }),
  discography: v => ({ [`a1_title`]: v }),
  concerts: v => ({ [`c1_city`]: v }),
  merch: v => ({ [`name1`]: v }),
  trust_badge: v => ({ [`b1_label`]: v }),
  info_table: v => ({ [`r1_label`]: v }),
  engagements: v => ({ [`e1`]: v }),
  stats_block: v => ({ [`s1_value`]: v }),
  grid_section: v => ({ [`c1_title`]: v }),
  tabs_block: v => ({ [`tab1_label`]: v }),
  accordion_block: v => ({ [`a1_title`]: v }),
  two_columns: v => ({ col1_title: v }),
  // Les dix blocs qui affichaient des chiffres et des noms inventés dans l'aperçu.
  promo_code: v => ({ code: v }),
  sales_counter: v => ({ count: v }),
  participants_count: v => ({ count: v }),
  scan_counter: v => ({ count: v }),
  featured_product: v => ({ name: v }),
  quote_block: v => ({ quote: v }),
  founder_message: v => ({ message: v }),
  info_box: v => ({ message: v }),
  google_reviews_block: v => ({ r1_name: v }),
  event_access: v => ({ address: v }),
  // Vague 9 du renderer partage : quatre blocs qui disparaissaient en ligne sans
  // que la doctrine ne le declare.
  logo_wall: v => ({ logo1_name: v }),
  partners: v => ({ logo1_name: v }),
  // 10 septembre : la preuve sociale n'est plus pré-remplie par le produit.
  testimonials: v => ({ name1: v }),
  video_testimonials: v => ({ t1_name: v }),
  logo_marquee: v => ({ name1: v }),
  avatar_row: v => ({ count: v }),
  stat_hero: v => ({ value: v }),
  google_maps_embed: v => ({ address: v }),
  // Les blocs d'action (lot v72) : leur destination n'est pas toujours une url.
  call_button:       v => ({ phone: v }),
  whatsapp_button:   v => ({ phone: v }),
  email_button:      v => ({ email: v }),
  directions_button: v => ({ address: v }),
  booking_button:    v => ({ url: v }),
  table_booking:     v => ({ url: v }),
  donation:          v => ({ url: v }),
  download_file:     v => ({ url: v }),
  google_review:     v => ({ url: v }),
  video:             v => ({ url: v }),
  // L'hôte doit être autorisé ET la valeur réelle : une chaîne blanche ne
  // devient pas une adresse parce qu'on la colle derrière un domaine valide.
  embed_block:       v => ({ url: v.trim() ? `https://www.youtube.com/embed/${v.trim()}` : v }),
  spotify_embed:     v => ({ url: v }),
  audio_player:      v => ({ src: v }),
  certifications: v => ({ cert_1_name: v }),
  legal_info: v => ({ siret: v }),
  // Vague 10.
  company: v => ({ company_name: v }),
  journey: v => ({ line_1: v }),
  expertise: v => ({ s1_name: v }),
  // Vague 11.
  tickets_left: v => ({ count: v }),
  limited_offer: v => ({ title: v }),
  vcard: v => ({ name: v }),
  // Balayage du 6 septembre au soir.
  rich_text: v => ({ text: v }),
  cover_banner: v => ({ cover_title: v }),
  product: v => ({ name: v }),
  availability: v => ({ status: v }),
  section_banner: v => ({ title: v }),
  calendly: v => ({ url: v }),
  free_gift: v => ({ url: v }),
  instagram_feed: v => ({ cta_url: v }),
  // Vague 25 : six blocs qui publiaient leur décor sans rien dedans.
  bio: v => ({ text: v }),
  skills: v => ({ tags: v }),
  event_info: v => ({ name: v }),
  menu_section: v => ({ category: v }),
  promo_banner: v => ({ text: v }),
  order_online: v => ({ url: v }),
  // Lot v152 : cinq blocs qui dessinaient « Mon Album », « Mon Podcast »,
  // « Mon document PDF », « Mon événement », « Offrez une expérience » dans
  // l'aperçu, pour une page qui ne publiait rien.
  gift_card: v => ({ title: v }),
  event_ticketing: v => ({ event_name: v }),
  pdf_viewer: v => ({ title: v }),
  album_block: v => ({ title: v }),
  podcast_links: v => ({ podcast_name: v }),
  // Lot v154 : trois de plus, dont l'adapter éditeur savait déjà dire
  // « invisible en ligne » — il ne leur manquait que le détecteur.
  heading: v => ({ text: v }),
  menu_tabs: v => ({ sec1_title: "Carte", sec1_items: v }),   // un PRODUIT publie, pas un titre de section (vague 1, 23 nov.)
  timeline: v => ({ e1_title: v }),
  // Lot v167 : vingt-neuf blocs de plus. Leur modèle décidait déjà — il rend
  // l'objet à publier ou `null` — et le détecteur l'appelle. Voici de quoi
  // l'éprouver : le champ qui, à lui seul, fait exister le bloc.
  packs: v => ({ pack1_name: v }),
  services_pricing: v => ({ s1_name: v }),
  google_maps: v => ({ address: v }),
  quick_contact: v => ({ phone: v }),
  cta_button: v => ({ label: v }),
  team: v => ({ m1_name: v }),
  multi_contact: v => ({ c1_name: v }),
  profile: v => ({ name: v }),
  opening_hours: v => ({ mon_fri: v }),
  gallery: v => ({ img1: v }),
  social_links: v => ({ instagram: v }),
  about: v => ({ title: v }),
  announcement: v => ({ title: v }),
  faq: v => ({ q1: v }),
  offer_comparison: v => ({ plan1_name: v }),
  // La famille « chaînes » n'existe que pour envoyer quelque part : c'est
  // l'adresse qui fait le bloc, jamais le pseudo seul.
  tiktok_feed: v => ({ cta_url: v }),
  youtube_channel: v => ({ cta_url: v }),
  twitch_live: v => ({ cta_url: v }),
  discord_server: v => ({ cta_url: v }),
  telegram_channel: v => ({ cta_url: v }),
  social_feature: v => ({ network: "instagram", url: v }),
  add_to_calendar: v => ({ event_name: v }),
  ticketing: v => ({ event_name: v }),
  hero_banner: v => ({ title: v }),
  section_block: v => ({ title: v }),
  latest_release: v => ({ title: v }),
  playlist_block: v => ({ title: v }),
  presave: v => ({ release_name: v }),
  music_links: v => ({ spotify: v }),
  // Lot v170 : quatorze blocs de mise en page. Leur condition vivait dans leur
  // adapter public ; elle est déclarée, et les trois côtés la lisent au même
  // endroit. Le champ ci-dessous est celui qui, seul, fait exister le bloc.
  free_section: v => ({ title: v }),
  image_text: v => ({ title: v }),
  split_panel: v => ({ l_title: v }),
  overlay_card: v => ({ title: v }),
  frame_box: v => ({ title: v }),
  banner_strip: v => ({ text: v }),
  full_bleed_image: v => ({ image: v }),
  ribbon_banner: v => ({ text: v }),
  big_statement: v => ({ text: v }),
  text_columns: v => ({ text: v }),
  card_link: v => ({ title: v }),
  toggle_content: v => ({ text: v }),
  highlight_box: v => ({ text: v }),
  anchor_target: v => ({ name: v }),
  // Lot v171 : les dix-sept derniers, ceux dont la condition compte des items.
  business_stats: v => ({ stat1_value: v }),
  brands: v => ({ brand1_name: v }),
  reassurance: v => ({ g1_label: v }),
  stack_cards: v => ({ c1_title: v }),
  carte_illustree: v => ({ p1_name: v }),
  appel_serveur: v => ({ show_addition: v }),
  programme_live: v => ({ programme: v }),
  planning_cours: v => ({ planning: v }),
  commande_retrait: v => ({ articles: v, phone: "06 12 34 56 78" }),
  arrivage: v => ({ articles: v, date: jourDuCommerce(new Date(), {}) }),
  fournees: v => ({ fournees: v }),
  attente_live: v => ({ attente: v, maj: String(Date.now()) }),
  creneaux_du_jour: v => ({ creneaux: v, date: jourDuCommerce(new Date(), {}) }),
  numeros_utiles: v => ({ n1_name: v, n1_phone: v }),
  bonnes_adresses: v => ({ a1_name: v }),
  equipements: v => ({ autres: v }),
  infos_sejour: v => ({ arrivee: v }),
  carte_boissons: v => ({ b1_name: v }),
  happy_hour: v => ({ h1_name: v }),
  plat_du_jour: v => ({ d1_name: v, validite: "Jusqu'à nouvel ordre" }),
  wifi: v => ({ ssid: v }),
  free_grid: v => ({ c1_title: v }),
  columns_text: v => ({ c1_title: v }),
  image_mosaic: v => ({ img1: v }),
  numbered_list: v => ({ i1_title: v }),
  checklist: v => ({ i1: v }),
  definition_list: v => ({ r1_label: v }),
  anchor_nav: v => ({ i1_label: v }),
  steps_horizontal: v => ({ s1_title: v }),
  icon_row: v => ({ i1_label: v }),
  compare_two: v => ({ r1_left: v }),
  progress_bars: v => ({ b1_label: v }),
  marquee_text: v => ({ items: v }),
  badge_row: v => ({ items: v }),
  // Lot v173 : les onze que seul le rendu legacy sert, plus le compte à rebours.
  documents: v => ({ d1_title: v, d1_url: "https://exemple.fr/carte.pdf" }),
  external_shop: v => ({ url: v }),
  // Rendu unique, lot 5 : la demande de devis a son détecteur.
  quote_request: v => ({ url: v }),
  qr_code_block: v => ({ label: v }),
  popular_products: v => ({ p1_name: v }),
  service_area: v => ({ area: v }),
  image_carousel: v => ({ img1: v }),
  media_before_after: v => ({ before_img: v }),
  youtube_gallery: v => ({ video1_url: v }),
  tiktok_gallery: v => ({ video1_url: v }),
  sticky_bar: v => ({ a1_type: v.trim() ? "call" : "", a1_value: v }),
  multi_cta: v => ({ btn1_label: v, btn1_url: v.trim() ? "https://exemple.fr" : v }),
  payment_button: v => ({ platform: "PayPal", url: v }),
  countdown: v => ({ target: v.trim() ? "2030-01-01T20:00" : v }),
}

/**
 * Ce qui compte comme « réel » pour un champ que la page VALIDE (lot v152).
 *
 * Le mot « Réel » suffisait tant que le détecteur demandait seulement « y a-t-il
 * du texte ? ». Il pose maintenant la question de la page — « est-ce un numéro,
 * une adresse e-mail, un lien Spotify ? » — et « Réel » n'est aucun des trois.
 * Ce n'est pas le test qui a raison ici : c'est la page.
 */
const REEL: Record<string, string> = {
  appel_serveur: "Oui",
  programme_live: "21h Concert",
  planning_cours: "Mar 18h30 Yoga · 60 min",
  commande_retrait: "Baguette tradition — 1,30 €",
  arrivage: "Pivoines de la Drôme — 4 €",
  fournees: "7h Baguettes tradition",
  attente_live: "Environ 20 min",
  creneaux_du_jour: "23h59",
  call_button: "+33 6 12 34 56 78",
  whatsapp_button: "+33 6 12 34 56 78",
  email_button: "contact@exemple.fr",
  video: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  spotify_embed: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT",
  embed_block: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  // Lot v167 : la galerie passe ses photos par le contrat de média du produit
  // (`safeMediaSrc`, lot v159). « Réel » n'est pas une image.
  gallery: "https://exemple.supabase.co/photo.png",
  // Lot v170 : l'image pleine largeur passe par le contrat de média du produit.
  full_bleed_image: "https://exemple.supabase.co/photo.png",
  image_mosaic: "https://exemple.supabase.co/photo.png",
  media_before_after: "https://exemple.supabase.co/photo.png",
  image_carousel: "https://exemple.supabase.co/photo.png",
  external_shop: "https://boutique.exemple.fr",
  payment_button: "https://paypal.me/marcel",
  sticky_bar: "+33 6 12 34 56 78",
  youtube_gallery: "https://youtube.com/watch?v=abc",
  tiktok_gallery: "https://tiktok.com/@marcel/video/1",
}

/** Les détecteurs qui disent « vide » à TOUT contenu, et pourquoi. Pour eux, le
 *  sens « un item réel → true » n'existe pas : on vérifie l'inverse. */
const JAMAIS: Record<string, string> = {
  qr_code_block: "retiré de la bibliothèque (BLOCS_MASQUES) : la page publiée ne l'a jamais rendu (rendu unique, lot 5)",
}

describe("hasPublishableContent — toutes les familles listées sont couvertes", () => {
  it("chaque type détecteur a un cas de test", () => {
    for (const t of EMPTY_STATE_BLOCK_TYPES) expect(KEY[t], `manque un test pour ${t}`).toBeTypeOf("function")
  })

  for (const type of Object.keys(KEY)) {
    it(`${type} : vide → false`, () => {
      expect(hasPublishableContent(type, {})).toBe(false)
      expect(hasPublishableContent(type, undefined)).toBe(false)
    })
    it(`${type} : espaces seuls → false (aucune carte fantôme)`, () => {
      expect(hasPublishableContent(type, KEY[type]("   "))).toBe(false)
    })
    it(`${type} : un item réel → true`, () => {
      expect(hasPublishableContent(type, KEY[type](REEL[type] ?? "Réel"))).toBe(!JAMAIS[type])
    })
  }
})

describe("hasPublishableContent — listes mixtes / cas particuliers", () => {
  it("values : premier vide, deuxième rempli → true (pas d'exclusion du vrai contenu)", () => {
    expect(hasPublishableContent("values", { v1_label: "", v2_label: "Qualité" })).toBe(true)
  })
  it("merch : seul le 3e produit rempli → true", () => {
    expect(hasPublishableContent("merch", { name1: "", name2: "  ", name3: "Vinyle" })).toBe(true)
  })
  it("lineup : uniquement des espaces sur 4 artistes → false", () => {
    expect(hasPublishableContent("lineup", { a1_name: " ", a2_name: "", a3_name: "  ", a4_name: "" })).toBe(false)
  })
  it("two_columns : seul le texte de la colonne 2 rempli → true", () => {
    expect(hasPublishableContent("two_columns", { col2_text: "Bonjour" })).toBe(true)
  })
  it("type hors périmètre → true (jamais masqué par erreur)", () => {
    // Réancré au lot v167 (`profile` avait reçu son détecteur), puis au lot
    // v170 (`free_section` aussi). `stack_cards` prend la place : il reste dans
    // le cliquet des blocs dont la condition porte sur une LISTE d'items, et
    // qu'aucun modèle ne décide encore.
    // Réancré une troisième fois (lots v167, v170, v171) : il ne reste plus de
    // bloc de mise en page hors périmètre. Un type INCONNU tient ce rôle, et
    // c'est celui qui compte — le détecteur ne masque jamais ce qu'il ne sait
    // pas lire.
    expect(hasPublishableContent("bloc_futur_pas_encore_ecrit", {})).toBe(true)
    expect(hasPublishableContent("inconnu", {})).toBe(true)
  })
})
