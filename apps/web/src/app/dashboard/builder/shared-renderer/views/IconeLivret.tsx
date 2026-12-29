"use client"
// IconeLivret — les émojis du livret d'accueil (équipements, bonnes adresses) rendus
// en icônes au trait. À part d'IconeTrait : ces icônes ne servent qu'aux blocs du
// livret, elles ne pèsent donc pas sur les autres pages. Un émoji inconnu (ligne
// « autre » saisie par l'hôte) passe par IconeTrait, qui le garde tel quel.
import { createElement } from "react"
import {
  Accessibility, Baby, Beef, BedDouble, Check, CigaretteOff, CookingPot, Croissant, Flame, Footprints,
  Landmark, Pill, PlugZap, Snowflake, TrainFront, Trees, Tv, Umbrella, UtensilsCrossed, WashingMachine,
  SquareParking, Waves, Wheat, Wifi as SignalSansFil, PawPrint,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { IconeTrait } from "./IconeTrait"

const ICONES: Record<string, LucideIcon> = {
  "📶": SignalSansFil, "🅿️": SquareParking, "🏊": Waves, "❄️": Snowflake, "🔥": Flame, "🍳": CookingPot, "🧺": WashingMachine,
  "🍽️": UtensilsCrossed, "📺": Tv, "🛏️": BedDouble, "🥐": Croissant, "🌿": Trees, "🍖": Beef,
  "🐾": PawPrint, "♿": Accessibility, "🔌": PlugZap, "🍼": Baby, "🚭": CigaretteOff, "✓": Check,
  "🥖": Wheat, "🏖️": Umbrella, "🏛️": Landmark, "🥾": Footprints, "💊": Pill, "🚉": TrainFront,
}

export function IconeLivret({ emoji, taille, couleur }: { emoji: string; taille: number; couleur?: string }) {
  const Icone = ICONES[String(emoji || "").trim()]
  if (Icone) return createElement(Icone, { "aria-hidden": true, size: taille, color: couleur ?? "currentColor", strokeWidth: 1.8, style: { flexShrink: 0 } })
  return <IconeTrait emoji={emoji} taille={taille} couleur={couleur} />
}
