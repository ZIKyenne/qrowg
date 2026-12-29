import { permanentRedirect } from "next/navigation"

// « /pricing » est l'adresse qu'on tape de soi-même pour voir les prix : elle
// rendait une page introuvable (adresse réservée, jamais servie). Les tarifs
// vivent sur l'accueil : redirection permanente vers leur section.
export default function PricingPage() {
  permanentRedirect("/#pricing")
}
