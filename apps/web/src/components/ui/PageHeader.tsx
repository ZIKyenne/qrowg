// En-tête de page du tableau de bord (8 septembre, d'après la maquette
// « nouvelle direction »). Une seule forme pour tous les écrans :
//
//   Titre 24 px (police du corps)            [action secondaire] [action primaire]
//   Sous-titre 14 px
//
// 28 décembre : plus de surtitre en majuscules espacées au-dessus du titre (il
// répétait le menu et signait l'interface « générée ») ; le titre quitte la serif
// pour la police du corps, comme le reste de l'application.
//
// Avant : douze en-têtes différents (titres de 22 à 44 px, centrés ou non,
// pastilles « MODÈLES » à paillettes, icônes dans des tuiles dégradées). Le
// titre reste un <h1> (hierarchieTitres.test), aligné à gauche, sans icône
// décorative : l'icône du module est déjà dans le rail.
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { typoFr } from "@/lib/typographieFr"

export interface PageHeaderProps {
  title: ReactNode
  /** Une phrase, jamais un paragraphe. */
  sub?: ReactNode
  /** Boutons à droite (le primaire en dernier). */
  actions?: ReactNode
  /** Chemin de retour, affiché au-dessus du titre. */
  back?: { href: string; label?: string }
  /** Ce qui suit le titre dans le même bloc (badges, filtres…). */
  children?: ReactNode
  /** Espace sous l'en-tête (défaut 22). */
  gap?: number
}

export function PageHeader({ title, sub, actions, back, children, gap = 22 }: PageHeaderProps) {
  return (
    <header className="ui-page-header" style={{ marginBottom: gap }}>
      {back && (
        // 44 px de haut : c'est le chemin de retour de la page (cible tactile).
        <Link href={back.href} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--muted)", textDecoration: "none", fontSize: 13, minHeight: 44, padding: "0 6px", marginLeft: -6 }}>
          <ArrowLeft size={16} aria-hidden="true" /> {back.label ?? "Retour"}
        </Link>
      )}
      {/* v1363 : calé en HAUT. Calé en bas, un titre sans sous-titre (« Bonjour ») descendait
          de 14 px pour s'aligner sur le pied du bouton : le titre changeait de place d'un écran à l'autre. */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div style={{ minWidth: 0, flex: "1 1 280px" }}>
          <h1 data-titre-d-ecran style={{ margin: 0, fontSize: 24, lineHeight: 1.25, fontWeight: 650, color: "var(--ink)", letterSpacing: "-0.01em", textWrap: "balance" as any }}>{title}</h1>
          {sub && <p style={{ margin: "4px 0 0", fontSize: 14, lineHeight: 1.5, color: "var(--muted)", maxWidth: 640 }}>{typeof sub === "string" ? typoFr(sub) : sub}</p>}
        </div>
        {/* maxWidth 100 % : sur téléphone, les actions passent à la ligne au lieu
            de sortir de l'écran (Statistiques : « 90j » coupé, relevé du 16 nov.). */}
        {actions && <div className="ui-page-header__actions" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", flexShrink: 0, maxWidth: "100%" }}>{actions}</div>}
      </div>
      {children}
    </header>
  )
}

export default PageHeader
