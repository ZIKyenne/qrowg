import { notFound } from "next/navigation"

// Toute adresse inconnue sous /dashboard passe par ici pour afficher
// app/dashboard/not-found.tsx DANS la coquille, et non la 404 du site public.
// Les écrans existants restent prioritaires : un segment nommé l'emporte
// toujours sur un attrape-tout.
export default function AdresseInconnue() {
  notFound()
}
