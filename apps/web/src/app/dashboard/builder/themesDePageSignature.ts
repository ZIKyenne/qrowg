// themesDePageSignature.ts — les quarante thèmes de page « Signature QRowg » assortis aux styles d'affiche du
// Studio (v701, v704, v705, v708, v710) : la page et l'affiche d'un commerce se répondent (même nom, même fond, voir
// lib/studio/pageAssortie.ts). Sortis d'editorPresets.ts, qui dépassait son plafond de lignes ; PRESET_THEMES les
// reprend tels quels, à la même place. Données pures.

import type { PageTheme } from "./types"

export const THEMES_DE_PAGE_SIGNATURE: Record<string, PageTheme> = {
  sig_monogramme: {
    name: "Monogramme", category: "QRowg Signature", emoji: "◆", tags: ["signature","or","hôtel","gala","assorti studio"],
    bg: "#0E0D0B", surface: "#1A1814", primary: "#D4B26A", accent: "#E9D3A0",
    text: "#F4ECDC", muted: "#B5AC9A",
    border: "rgba(212,178,106,0.22)",
    fontDisplay: "Playfair Display", fontBody: "DM Sans",
    bgMode: "gradient",
    bgGradient: "linear-gradient(180deg,#0E0D0B,#15130F)",
    effect_noise: true, noise_opacity: 4,
    effect_glow: true, glow_color: "#D4B26A", glow_intensity: 16, glow_size: 320,
    effect_vignette: true, vignette_intensity: 55,
  },

  sig_art_deco: {
    name: "Art déco", category: "QRowg Signature", emoji: "🎺", tags: ["signature","années folles","bleu nuit","or","assorti studio"],
    bg: "#0F1B2D", surface: "#172740", primary: "#D6B25E", accent: "#E8CF96",
    text: "#F3E9D2", muted: "#BDB6A6",
    border: "rgba(214,178,94,0.24)",
    fontDisplay: "Playfair Display", fontBody: "DM Sans",
    bgMode: "pattern",
    bgPattern: "diagonals",
    pattern_color: "#D6B25E", pattern_opacity: 0.05, pattern_size: 28,
    effect_vignette: true, vignette_intensity: 45,
  },

  sig_bauhaus: {
    name: "Bauhaus", category: "QRowg Signature", emoji: "🔴", tags: ["signature","galerie","design","crème","assorti studio"],
    bg: "#F1EBDD", surface: "#FBF7EE", primary: "#1F4E9A", accent: "#B8301D",
    text: "#141414", muted: "#4F4A40",
    border: "rgba(20,20,20,0.12)",
    fontDisplay: "Space Grotesk", fontBody: "DM Sans",
    bgMode: "solid",
    effect_noise: true, noise_opacity: 5,
  },

  sig_velours: {
    name: "Velours", category: "QRowg Signature", emoji: "🥀", tags: ["signature","bordeaux","romantique","nuit","assorti studio"],
    bg: "#3B0A1A", surface: "#4A1022", primary: "#E8B98A", accent: "#F2C6C2",
    text: "#F8E9DE", muted: "#D9BFB6",
    border: "rgba(232,185,138,0.2)",
    fontDisplay: "Playfair Display", fontBody: "Lora",
    bgMode: "gradient",
    bgGradient: "linear-gradient(170deg,#3B0A1A,#4C1022,#3B0A1A)",
    effect_noise: true, noise_opacity: 5,
    effect_glow: true, glow_color: "#E8B98A", glow_intensity: 14, glow_size: 340,
    effect_vignette: true, vignette_intensity: 60,
  },

  sig_botanique: {
    name: "Botanique", category: "QRowg Signature", emoji: "🌿", tags: ["signature","vert","jardin","végétal","assorti studio"],
    bg: "#1E3A2C", surface: "#264733", primary: "#E3C77E", accent: "#F2BFA8",
    text: "#F2EBDA", muted: "#CBC5B2",
    border: "rgba(227,199,126,0.2)",
    fontDisplay: "Fraunces", fontBody: "DM Sans",
    bgMode: "gradient",
    bgGradient: "linear-gradient(165deg,#1E3A2C,#22402F)",
    effect_noise: true, noise_opacity: 4,
    effect_vignette: true, vignette_intensity: 45,
  },

  sig_constellation: {
    name: "Constellation", category: "QRowg Signature", emoji: "✨", tags: ["signature","nuit","étoiles","rooftop","assorti studio"],
    bg: "#0A0F24", surface: "#131B36", primary: "#E9C46A", accent: "#A9BDFF",
    text: "#EEF0F8", muted: "#B3B8CC",
    border: "rgba(169,189,255,0.16)",
    fontDisplay: "Fraunces", fontBody: "Inter",
    bgMode: "pattern",
    bgPattern: "dots",
    pattern_color: "#FFFFFF", pattern_opacity: 0.06, pattern_size: 34,
    effect_glow: true, glow_color: "#A9BDFF", glow_intensity: 12, glow_size: 360,
    effect_vignette: true, vignette_intensity: 50,
  },

  sig_sorbet: {
    name: "Sorbet", category: "QRowg Signature", emoji: "🍧", tags: ["signature","pastel","glacier","goûter","assorti studio"],
    bg: "#FFF0EA", surface: "#FFFFFF", primary: "#B4235A", accent: "#1F6E5E",
    text: "#2D1B2E", muted: "#5E4A5C",
    border: "rgba(180,35,90,0.14)",
    fontDisplay: "DM Sans", fontBody: "DM Sans",
    bgMode: "solid",
  },

  sig_manifeste: {
    name: "Manifeste", category: "QRowg Signature", emoji: "📣", tags: ["signature","rouge","affiche","engagé","assorti studio"],
    bg: "#A81F18", surface: "#8E1A14", primary: "#FBF3E6", accent: "#FFD9A8",
    text: "#FBF3E6", muted: "#F8DCD3",
    border: "rgba(251,243,230,0.22)",
    fontDisplay: "Space Grotesk", fontBody: "DM Sans",
    bgMode: "pattern",
    bgPattern: "diagonals",
    pattern_color: "#000000", pattern_opacity: 0.06, pattern_size: 22,
  },
  sig_sceau: {
    name: "Sceau", category: "QRowg Signature", emoji: "🀄", tags: ["signature","japonais","papier","encre","assorti studio"],
    bg: "#F4EFE4", surface: "#FBF8F1", primary: "#A3221B", accent: "#1A1916",
    text: "#1A1916", muted: "#55524B",
    border: "rgba(26,25,22,0.12)",
    fontDisplay: "Fraunces", fontBody: "DM Sans",
    bgMode: "solid",
    effect_noise: true, noise_opacity: 5,
  },

  sig_terrazzo: {
    name: "Terrazzo", category: "QRowg Signature", emoji: "🍨", tags: ["signature","italien","crème","terracotta","assorti studio"],
    bg: "#F5EFE6", surface: "#FFFBF5", primary: "#A3402A", accent: "#2F6A64",
    text: "#2B2420", muted: "#5D544C",
    border: "rgba(43,36,32,0.1)",
    fontDisplay: "Playfair Display", fontBody: "DM Sans",
    bgMode: "pattern",
    bgPattern: "dots",
    pattern_color: "#A3402A", pattern_opacity: 0.08, pattern_size: 30,
  },

  sig_aurore: {
    name: "Aurore", category: "QRowg Signature", emoji: "🌅", tags: ["signature","pêche","lilas","bien-être","assorti studio"],
    bg: "#FBE9E1", surface: "#FFF7F3", primary: "#6B3FA0", accent: "#A63D39",
    text: "#2A1E3A", muted: "#574B66",
    border: "rgba(107,63,160,0.14)",
    fontDisplay: "Space Grotesk", fontBody: "DM Sans",
    bgMode: "gradient",
    bgGradient: "linear-gradient(160deg,#FBE9E1,#F1E2F4)",
  },

  sig_carte_postale: {
    name: "Carte postale", category: "QRowg Signature", emoji: "✉️", tags: ["signature","voyage","rétro","par avion","assorti studio"],
    bg: "#F7F1E3", surface: "#FFFBF1", primary: "#1F4C8F", accent: "#B3282D",
    text: "#1F2A44", muted: "#545A66",
    border: "rgba(31,76,143,0.16)",
    fontDisplay: "Playfair Display", fontBody: "DM Sans",
    bgMode: "solid",
    effect_noise: true, noise_opacity: 5,
  },

  sig_marbre: {
    name: "Marbre", category: "QRowg Signature", emoji: "🤍", tags: ["signature","marbre","or","luxe","assorti studio"],
    bg: "#F6F4F0", surface: "#FFFFFF", primary: "#7E6020", accent: "#5E5A55",
    text: "#1E1C1A", muted: "#5A5650",
    border: "rgba(126,96,32,0.18)",
    fontDisplay: "Playfair Display", fontBody: "DM Sans",
    bgMode: "gradient",
    bgGradient: "linear-gradient(150deg,#F6F4F0,#ECE8E1)",
  },

  sig_faience: {
    name: "Faïence", category: "QRowg Signature", emoji: "💠", tags: ["signature","bleu","carreaux","bord de mer","assorti studio"],
    bg: "#F8F7F2", surface: "#FFFFFF", primary: "#1D4E8F", accent: "#B5532C",
    text: "#13294B", muted: "#4A5568",
    border: "rgba(29,78,143,0.16)",
    fontDisplay: "Fraunces", fontBody: "DM Sans",
    bgMode: "pattern",
    bgPattern: "grid",
    pattern_color: "#1D4E8F", pattern_opacity: 0.05, pattern_size: 36,
  },

  sig_vitrail: {
    name: "Vitrail", category: "QRowg Signature", emoji: "⛪", tags: ["signature","nuit","or","médiéval","assorti studio"],
    bg: "#0D0F17", surface: "#171A26", primary: "#E0B354", accent: "#E06A7A",
    text: "#F3EEE2", muted: "#BDB6A8",
    border: "rgba(224,179,84,0.22)",
    fontDisplay: "Playfair Display", fontBody: "DM Sans",
    bgMode: "gradient",
    bgGradient: "linear-gradient(180deg,#0D0F17,#131626)",
    effect_glow: true, glow_color: "#A9283C", glow_intensity: 14, glow_size: 340,
    effect_vignette: true, vignette_intensity: 55,
  },

  sig_halo: {
    name: "Halo", category: "QRowg Signature", emoji: "🔮", tags: ["signature","violet","néon","gaming","assorti studio"],
    bg: "#120A2A", surface: "#1C1240", primary: "#5CE1E6", accent: "#FF6AD5",
    text: "#F4F1FF", muted: "#BDB5DA",
    border: "rgba(92,225,230,0.18)",
    fontDisplay: "Space Grotesk", fontBody: "Inter",
    bgMode: "mesh",
    mesh_c1: "#6A1F63", mesh_c2: "#120A2A", mesh_c3: "#24154F", mesh_blur: 120,
    effect_noise: true, noise_opacity: 3,
    effect_vignette: true, vignette_intensity: 55,
  },
  sig_chrome: {
    name: "Chrome", category: "QRowg Signature", emoji: "💿", tags: ["signature","argent","y2k","violet","assorti studio"],
    bg: "#E4E7EC", surface: "#F4F5F8", primary: "#4B2BD9", accent: "#A8106C",
    text: "#14151A", muted: "#40444E",
    border: "rgba(20,21,26,0.12)",
    fontDisplay: "Space Grotesk", fontBody: "Inter",
    bgMode: "gradient",
    bgGradient: "linear-gradient(135deg,#E4E7EC,#CDD2DB)",
  },

  sig_riso: {
    name: "Riso", category: "QRowg Signature", emoji: "🖨️", tags: ["signature","rose","bleu","fanzine","assorti studio"],
    bg: "#F6F1E7", surface: "#FFFCF6", primary: "#B0154F", accent: "#08706B",
    text: "#1D2A6B", muted: "#4A4F66",
    border: "rgba(29,42,107,0.14)",
    fontDisplay: "Space Grotesk", fontBody: "DM Sans",
    bgMode: "pattern",
    bgPattern: "dots",
    pattern_color: "#C2185B", pattern_opacity: 0.08, pattern_size: 18,
  },

  sig_beton: {
    name: "Béton", category: "QRowg Signature", emoji: "🧱", tags: ["signature","brut","noir","rouge","assorti studio"],
    bg: "#F2F2EC", surface: "#FFFFFF", primary: "#0A0A0A", accent: "#C8231B",
    text: "#0A0A0A", muted: "#45453F",
    border: "rgba(10,10,10,0.2)",
    fontDisplay: "Space Grotesk", fontBody: "Inter",
    bgMode: "pattern",
    bgPattern: "grid",
    pattern_color: "#0A0A0A", pattern_opacity: 0.05, pattern_size: 48,
  },

  sig_lino: {
    name: "Lino", category: "QRowg Signature", emoji: "🍞", tags: ["signature","kraft","artisan","orange","assorti studio"],
    bg: "#ECE1CB", surface: "#F6EEDD", primary: "#9A3511", accent: "#1B1916",
    text: "#1B1916", muted: "#4D463C",
    border: "rgba(27,25,22,0.18)",
    fontDisplay: "Space Grotesk", fontBody: "DM Sans",
    bgMode: "solid",
    effect_noise: true, noise_opacity: 7,
  },

  sig_ligne_claire: {
    name: "Ligne claire", category: "QRowg Signature", emoji: "📐", tags: ["signature","magazine","bleu","design","assorti studio"],
    bg: "#F7F7F2", surface: "#FFFFFF", primary: "#0040E0", accent: "#111111",
    text: "#111111", muted: "#55554F",
    border: "rgba(17,17,17,0.12)",
    fontDisplay: "DM Sans", fontBody: "DM Sans",
    bgMode: "solid",
  },

  sig_memphis: {
    name: "Memphis", category: "QRowg Signature", emoji: "🌀", tags: ["signature","années 80","festif","couleurs","assorti studio"],
    bg: "#FBF8F1", surface: "#FFFFFF", primary: "#B0146F", accent: "#0F6FB0",
    text: "#16161D", muted: "#4A4858",
    border: "rgba(22,22,29,0.14)",
    fontDisplay: "Space Grotesk", fontBody: "DM Sans",
    bgMode: "pattern",
    bgPattern: "diagonals",
    pattern_color: "#0F6FB0", pattern_opacity: 0.05, pattern_size: 26,
  },

  sig_origami: {
    name: "Origami", category: "QRowg Signature", emoji: "🦢", tags: ["signature","papier","corail","sauge","assorti studio"],
    bg: "#EFEFEA", surface: "#FAFAF7", primary: "#A63B28", accent: "#3D6B5A",
    text: "#1B1D24", muted: "#4E515A",
    border: "rgba(27,29,36,0.12)",
    fontDisplay: "DM Sans", fontBody: "DM Sans",
    bgMode: "solid",
  },

  sig_contraste: {
    name: "Contraste", category: "QRowg Signature", emoji: "⚡", tags: ["signature","néo-brutal","jaune","noir","assorti studio"],
    bg: "#FFE04B", surface: "#FFF4B8", primary: "#111111", accent: "#5B2BD9",
    text: "#111111", muted: "#3A3420",
    border: "rgba(17,17,17,0.9)",
    fontDisplay: "Space Grotesk", fontBody: "Inter",
    bgMode: "solid",
  },

  // ── Collection Ateliers (v708) : une page pour chacun des huit styles d'affiche de v707.
  sig_scrapbook: {
    name: "Scrapbook", category: "QRowg Signature", emoji: "📎", tags: ["signature","carnet","collage","crème","assorti studio"],
    bg: "#E9E2D3", surface: "#FBF8F1", primary: "#9E3A36", accent: "#2F6E7C",
    text: "#2A2622", muted: "#514A42",
    border: "rgba(42,38,34,0.14)",
    fontDisplay: "Fraunces", fontBody: "DM Sans",
    bgMode: "solid",
    effect_noise: true, noise_opacity: 6,
  },

  sig_neobrut: {
    name: "Néo-brut", category: "QRowg Signature", emoji: "🟪", tags: ["signature","néo-brutal","crème","violet","assorti studio"],
    bg: "#FFF1CC", surface: "#FFFFFF", primary: "#4B2FE0", accent: "#C43A1A",
    text: "#111111", muted: "#45433D",
    border: "rgba(17,17,17,0.9)",
    fontDisplay: "Space Grotesk", fontBody: "Inter",
    bgMode: "solid",
  },

  sig_plaque: {
    name: "Plaque", category: "QRowg Signature", emoji: "🪧", tags: ["signature","plaque émaillée","cobalt","rue","assorti studio"],
    bg: "#1D3E8F", surface: "#27499C", primary: "#F2D16B", accent: "#FFFFFF",
    text: "#FFFFFF", muted: "#D3DCF1",
    border: "rgba(255,255,255,0.35)",
    fontDisplay: "Space Grotesk", fontBody: "DM Sans",
    bgMode: "solid",
    effect_vignette: true, vignette_intensity: 30,
  },

  sig_laureat: {
    name: "Lauréat", category: "QRowg Signature", emoji: "🏅", tags: ["signature","médaille","bleu nuit","or","assorti studio"],
    bg: "#121F42", surface: "#1D2E52", primary: "#D9A93F", accent: "#E8D29B",
    text: "#F5EFE0", muted: "#C3BEB0",
    border: "rgba(217,169,63,0.26)",
    fontDisplay: "Playfair Display", fontBody: "DM Sans",
    bgMode: "gradient",
    bgGradient: "linear-gradient(180deg,#121F42,#17264D)",
    effect_glow: true, glow_color: "#D9A93F", glow_intensity: 14, glow_size: 300,
    effect_vignette: true, vignette_intensity: 50,
  },

  sig_instantane: {
    name: "Instantané", category: "QRowg Signature", emoji: "📸", tags: ["signature","photo","souvenirs","gris chaud","assorti studio"],
    bg: "#E6E2DB", surface: "#FFFFFF", primary: "#A9351F", accent: "#24617F",
    text: "#222222", muted: "#4A4641",
    border: "rgba(34,34,34,0.12)",
    fontDisplay: "DM Sans", fontBody: "DM Sans",
    bgMode: "solid",
    effect_noise: true, noise_opacity: 5,
  },

  sig_glitch: {
    name: "Glitch", category: "QRowg Signature", emoji: "📺", tags: ["signature","techno","noir","cyan","magenta","assorti studio"],
    bg: "#0A0A0C", surface: "#17171C", primary: "#00E1F0", accent: "#FF3D93",
    text: "#F5F5F7", muted: "#B8B8C0",
    border: "rgba(0,225,240,0.25)",
    fontDisplay: "Space Grotesk", fontBody: "Inter",
    bgMode: "solid",
    effect_noise: true, noise_opacity: 6,
    effect_glow: true, glow_color: "#FF3D93", glow_intensity: 18, glow_size: 280,
  },

  sig_bento: {
    name: "Bento", category: "QRowg Signature", emoji: "🍱", tags: ["signature","tuiles","minimal","bleu","assorti studio"],
    bg: "#ECEAE4", surface: "#FFFFFF", primary: "#3048C9", accent: "#9A5B00",
    text: "#17171A", muted: "#4E4E55",
    border: "rgba(23,23,26,0.08)",
    fontDisplay: "Inter", fontBody: "Inter",
    bgMode: "solid",
  },

  sig_relief: {
    name: "Relief", category: "QRowg Signature", emoji: "⛰️", tags: ["signature","randonnée","sauge","rouille","assorti studio"],
    bg: "#E6ECE2", surface: "#F4F7F1", primary: "#2C5A43", accent: "#A84B24",
    text: "#1B2A21", muted: "#435249",
    border: "rgba(27,42,33,0.12)",
    fontDisplay: "Playfair Display", fontBody: "DM Sans",
    bgMode: "solid",
    effect_noise: true, noise_opacity: 4,
  },

  // ── Collection Nuancier (v710) : une page pour chacun des huit styles d'affiche de v709.
  sig_verre: {
    name: "Verre dépoli", category: "QRowg Signature", emoji: "🫧", tags: ["signature","glassmorphism","lavande","corail","assorti studio"],
    bg: "#ECE6F5", surface: "#FFFFFF", primary: "#5B34D6", accent: "#C2502E",
    text: "#1E1838", muted: "#4A4461",
    border: "rgba(91,52,214,0.14)",
    fontDisplay: "DM Sans", fontBody: "DM Sans",
    bgMode: "gradient",
    bgGradient: "linear-gradient(150deg,#E6DDF7,#ECE6F5,#F6E4DE)",
    effect_glow: true, glow_color: "#5B34D6", glow_intensity: 12, glow_size: 360,
  },

  sig_enquete: {
    name: "Enquête", category: "QRowg Signature", emoji: "🔎", tags: ["signature","polar","escape game","noir","jaune","assorti studio"],
    bg: "#111214", surface: "#1C1D21", primary: "#FFD31A", accent: "#FF6A4D",
    text: "#F2F2F0", muted: "#BDBDB8",
    border: "rgba(255,211,26,0.3)",
    fontDisplay: "Space Grotesk", fontBody: "Inter",
    bgMode: "solid",
    effect_noise: true, noise_opacity: 5,
    effect_vignette: true, vignette_intensity: 55,
  },

  sig_pellicule: {
    name: "Pellicule", category: "QRowg Signature", emoji: "🎞️", tags: ["signature","film","ciné-club","crème","assorti studio"],
    bg: "#F3EBDD", surface: "#FFF8EC", primary: "#A8431B", accent: "#1C1A17",
    text: "#1C1A17", muted: "#4F4A44",
    border: "rgba(28,26,23,0.16)",
    fontDisplay: "Space Grotesk", fontBody: "DM Sans",
    bgMode: "solid",
    effect_noise: true, noise_opacity: 6,
  },

  sig_cassette: {
    name: "Cassette", category: "QRowg Signature", emoji: "📼", tags: ["signature","années 80","violet","orange","rose","assorti studio"],
    bg: "#1E1B2E", surface: "#2C2843", primary: "#FF8552", accent: "#FF5C96",
    text: "#F6EEDF", muted: "#BDB6CC",
    border: "rgba(255,133,82,0.26)",
    fontDisplay: "Space Grotesk", fontBody: "DM Sans",
    bgMode: "gradient",
    bgGradient: "linear-gradient(180deg,#1E1B2E,#251F38)",
    effect_glow: true, glow_color: "#FF5C96", glow_intensity: 14, glow_size: 300,
  },

  sig_terminal: {
    name: "Terminal", category: "QRowg Signature", emoji: "💻", tags: ["signature","code","phosphore","vert","noir","assorti studio"],
    bg: "#0B140E", surface: "#13221A", primary: "#3DEB78", accent: "#F0C93D",
    text: "#D8F5DC", muted: "#9FC2A6",
    border: "rgba(61,235,120,0.28)",
    fontDisplay: "Space Grotesk", fontBody: "Inter",
    bgMode: "pattern",
    bgPattern: "lines",
    pattern_color: "#3DEB78", pattern_opacity: 0.04, pattern_size: 8,
    effect_glow: true, glow_color: "#3DEB78", glow_intensity: 10, glow_size: 320,
  },

  sig_aquarelle: {
    name: "Aquarelle", category: "QRowg Signature", emoji: "🎨", tags: ["signature","peinture","papier","bleu","rose","assorti studio"],
    bg: "#FBF7F0", surface: "#FFFFFF", primary: "#365787", accent: "#A9405A",
    text: "#2E2A33", muted: "#55505A",
    border: "rgba(54,87,135,0.14)",
    fontDisplay: "Playfair Display", fontBody: "Lora",
    bgMode: "gradient",
    bgGradient: "linear-gradient(160deg,#F1ECF4,#FBF7F0,#F8ECEB)",
  },

  sig_vichy: {
    name: "Vichy", category: "QRowg Signature", emoji: "🧺", tags: ["signature","pique-nique","carreaux","rouge","assorti studio"],
    bg: "#FFFDF7", surface: "#F8EFE3", primary: "#B02A27", accent: "#3E6B3A",
    text: "#2A1F1C", muted: "#5A4F49",
    border: "rgba(176,42,39,0.18)",
    fontDisplay: "Playfair Display", fontBody: "DM Sans",
    bgMode: "pattern",
    bgPattern: "grid",
    pattern_color: "#B02A27", pattern_opacity: 0.05, pattern_size: 24,
  },

  sig_indigo: {
    name: "Indigo", category: "QRowg Signature", emoji: "🧵", tags: ["signature","sashiko","textile","indigo","abricot","assorti studio"],
    bg: "#1F2A55", surface: "#283567", primary: "#F2B880", accent: "#A9BCEB",
    text: "#F4F1EA", muted: "#C8CEE0",
    border: "rgba(242,184,128,0.24)",
    fontDisplay: "Playfair Display", fontBody: "DM Sans",
    bgMode: "solid",
    effect_noise: true, noise_opacity: 5,
  },
}
