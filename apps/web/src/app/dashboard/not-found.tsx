import { ButtonLink } from "@/components/ui/Button"

// Page introuvable DANS l'espace connecté (30 déc.).
//
// Avant : une adresse inconnue sous /dashboard affichait la 404 du site public —
// en-tête de la vitrine, « Composer ma page » — et le commerçant sortait de son
// espace sans l'avoir voulu. Ici, la coquille reste autour (barre du bas, menu),
// une phrase dit ce qui s'est passé, une seule sortie ramène à l'accueil du compte.
export default function DashboardIntrouvable() {
  return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ maxWidth: 420, width: "100%", textAlign: "center" }}>
        <h1 style={{ color: "var(--ink)", fontSize: 22, fontWeight: 650, margin: "0 0 8px" }}>Cet écran n&apos;existe pas</h1>
        <p style={{ color: "var(--muted)", fontSize: 14, margin: "0 0 20px", lineHeight: 1.6 }}>
          Le lien est peut-être ancien, ou l&apos;élément a été supprimé.
        </p>
        <ButtonLink href="/dashboard" variant="secondary">Retour au tableau de bord</ButtonLink>
      </div>
    </div>
  )
}
