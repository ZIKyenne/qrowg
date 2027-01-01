"use client"
// IconeTrait — un émoji de contenu (« 📞 », « ✉️ »…) rendu en icône au trait.
// Les blocs stockent encore des émojis (contenu par défaut, choix de l'utilisateur) :
// ceux qu'on reconnaît deviennent une icône sobre, dans la couleur du texte voisin ;
// un émoji inconnu reste affiché tel quel (on ne perd jamais un choix).
import { createElement, type CSSProperties } from "react"
import { Accessibility, Award, Lightbulb, SquareParking, Flame, Zap, PartyPopper, Tag, Beer, BookOpen, CalendarDays, Camera, CircleCheck, Clock, Coffee, CreditCard, Dog, Gift, Globe, Heart, House, Leaf, Link2, Lock, Mail, MapPin, MessageCircle, Music, Package, Phone, ShieldCheck, ShoppingBag, Star, Ticket, Trophy, Truck, UtensilsCrossed, WifiHigh, Wine, AlarmClock, Apple, Baby, Bike, Briefcase, Building2, Cake, CakeSlice, Car, Cat, ChartColumn, ClipboardList, Coins, ConciergeBell, Cookie, CookingPot, Croissant, Crown, Donut, Dumbbell, Euro, FileText, Fish, Flower, Gamepad2, Gem, GraduationCap, Guitar, Hamburger, Handshake, Headphones, IceCreamCone, Image, KeyRound, Laptop, Martini, Megaphone, Mic, Moon, Palette, Pizza, Rocket, Salad, Scissors, Smartphone, Sparkles, Sun, Target, ThumbsUp, TrendingUp, User, Users, Wheat, Wrench } from "lucide-react"
import type { LucideIcon } from "lucide-react"

const ICONES: Record<string, LucideIcon> = {
  "📞": Phone, "☎️": Phone, "✉️": Mail, "📧": Mail, "💬": MessageCircle,
  "📍": MapPin, "🕐": Clock, "☕": Coffee, "🛒": ShoppingBag, "📅": CalendarDays,
  "💳": CreditCard, "🌐": Globe, "🔗": Link2, "🎟️": Ticket, "🎫": Ticket,
  // 29 déc. : les badges de garantie et de réassurance (✅ Certifié, 🏆 Élu…).
  "✅": CircleCheck, "✔️": CircleCheck, "✓": CircleCheck, "🏆": Trophy, "🥇": Award, "🏅": Award, "⭐": Star, "🌟": Star,
  "🔒": Lock, "🛡️": ShieldCheck, "🚚": Truck, "📦": Package, "🌱": Leaf, "🌿": Leaf, "🎁": Gift, "❤️": Heart,
  // 31 déc. : les entrées de « Menu de la page » livrées par les modèles (🍽️ La carte, 📶 Wi-Fi…)
  // restaient en émoji à côté des icônes au trait.
  "🍽️": UtensilsCrossed, "🍴": UtensilsCrossed, "📶": WifiHigh, "🐕": Dog, "♿": Accessibility, "🕑": Clock,
  "🍷": Wine, "🍺": Beer, "📸": Camera, "📷": Camera, "🎵": Music, "📖": BookOpen, "🏠": House,
  // 1er janv. : « Bon à savoir » (💡) et le parking des infos pratiques restaient en émoji.
  "💡": Lightbulb, "🅿️": SquareParking, "🅿": SquareParking,
  // Bannière promo : l'icône est un champ libre, ce sont les plus courantes.
  "🔥": Flame, "⚡": Zap, "🎉": PartyPopper, "🏷️": Tag,
  // 1er janv. : les émojis courants des contenus (grilles, chiffres, listes de services).
  // Sans eux, une même grille mêlait icônes au trait et émojis en couleur.
  "🥐": Croissant, "🍞": Wheat, "🥖": Wheat, "🎂": Cake, "🍰": CakeSlice, "🧁": CakeSlice, "✨": Sparkles,
  "🚀": Rocket, "🍎": Apple, "🎧": Headphones, "📊": ChartColumn, "📈": TrendingUp, "👥": Users, "👤": User,
  "🖼️": Image, "📄": FileText, "📋": ClipboardList, "🍕": Pizza, "🍔": Hamburger, "🥗": Salad, "🐟": Fish,
  "🍸": Martini, "🍹": Martini, "🥂": Wine, "🎤": Mic, "🎙️": Mic, "📢": Megaphone, "🛍️": ShoppingBag, "🔑": KeyRound,
  "💎": Gem, "💍": Gem, "💪": Dumbbell, "🏋️": Dumbbell, "🎨": Palette, "🎸": Guitar, "🎮": Gamepad2, "🏢": Building2,
  "📱": Smartphone, "📲": Smartphone, "💼": Briefcase, "🎓": GraduationCap, "✂️": Scissors, "💇": Scissors,
  "🚗": Car, "🤝": Handshake, "👍": ThumbsUp, "⏰": AlarmClock, "🛎️": ConciergeBell, "💶": Euro, "💰": Coins,
  "☀️": Sun, "🌙": Moon, "🌸": Flower, "🔧": Wrench, "🛠️": Wrench, "🍳": CookingPot, "🚲": Bike, "🎯": Target,
  "👑": Crown, "💻": Laptop, "🐶": Dog, "🐱": Cat, "👶": Baby, "🍦": IceCreamCone, "🍪": Cookie, "🍩": Donut,
}

export function iconeConnue(emoji: unknown): boolean {
  return typeof emoji === "string" && !!ICONES[emoji.trim()]
}

export function IconeTrait({ emoji, taille, couleur, style }: { emoji: string; taille: number; couleur?: string; style?: CSSProperties }) {
  const Icone = ICONES[String(emoji || "").trim()]
  if (Icone) return createElement(Icone, { "aria-hidden": true, size: taille, color: couleur ?? "currentColor", strokeWidth: 2, style: { flexShrink: 0, ...style } })
  return <span aria-hidden="true" style={{ fontSize: taille, flexShrink: 0, ...style }}>{emoji}</span>
}
