"use client"
// IconeTrait — un émoji de contenu (« 📞 », « ✉️ »…) rendu en icône au trait.
// Les blocs stockent encore des émojis (contenu par défaut, choix de l'utilisateur) :
// ceux qu'on reconnaît deviennent une icône sobre, dans la couleur du texte voisin ;
// un émoji inconnu reste affiché tel quel (on ne perd jamais un choix).
import { createElement, type CSSProperties } from "react"
import { CalendarDays, Clock, Coffee, CreditCard, Globe, Link2, Mail, MapPin, MessageCircle, Phone, ShoppingBag, Ticket } from "lucide-react"
import type { LucideIcon } from "lucide-react"

const ICONES: Record<string, LucideIcon> = {
  "📞": Phone, "☎️": Phone, "✉️": Mail, "📧": Mail, "💬": MessageCircle,
  "📍": MapPin, "🕐": Clock, "☕": Coffee, "🛒": ShoppingBag, "📅": CalendarDays,
  "💳": CreditCard, "🌐": Globe, "🔗": Link2, "🎟️": Ticket, "🎫": Ticket,
}

export function iconeConnue(emoji: unknown): boolean {
  return typeof emoji === "string" && !!ICONES[emoji.trim()]
}

export function IconeTrait({ emoji, taille, couleur, style }: { emoji: string; taille: number; couleur?: string; style?: CSSProperties }) {
  const Icone = ICONES[String(emoji || "").trim()]
  if (Icone) return createElement(Icone, { "aria-hidden": true, size: taille, color: couleur ?? "currentColor", strokeWidth: 2, style: { flexShrink: 0, ...style } })
  return <span aria-hidden="true" style={{ fontSize: taille, flexShrink: 0, ...style }}>{emoji}</span>
}
