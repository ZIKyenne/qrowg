// « Mon établissement » (plan d'affaires 2027, tâche 1.3) : la page d'un bar ou d'un
// restaurant en cinq fiches. Rien à apprendre : chaque fiche dit ce qui manque et
// mène à l'endroit où le faire. L'éditeur de blocs reste là, sous le nom qui dit
// ce qu'il est pour un patron : la mise en page avancée.
//
// Présentation seule (pas d'état, pas de base) : la page serveur et le banc d'essai
// lui passent les mêmes fiches, calculées par lib/monEtablissement.
import Link from "next/link"
import { Check, ChevronRight } from "lucide-react"
import { PageHeader } from "@/components/ui/PageHeader"
import { ButtonLink } from "@/components/ui/Button"
import { LIEN_MES_PAGES } from "@/lib/actionsDePage"
import { largeurAvecGouttiere } from "@/lib/largeurDesEcrans"
import { fichesAJour, type Fiche } from "@/lib/monEtablissement"

export type PageDeLEtablissement = { id: string; title: string | null; slug: string; status: string | null }

export default function MonEtablissement({ page, fiches }: { page: PageDeLEtablissement; fiches: Fiche[] }) {
  const enLigne = page.status === "published"
  const faites = fichesAJour(fiches)
  return (
    <div style={{ maxWidth: largeurAvecGouttiere("formulaire"), marginRight: "auto", padding: "var(--qd-gouttiere) var(--qd-gouttiere) 120px" }}>
      <PageHeader back={{ href: LIEN_MES_PAGES, label: "Mes pages" }} title={page.title || page.slug}
        sub={faites === fiches.length
          ? "Tout est en place. Revenez ici quand un prix, un horaire ou une soirée change."
          : faites === 0 ? `Aucune fiche à jour sur ${fiches.length}. Commencez par la première.`
          : `${faites} fiche${faites > 1 ? "s" : ""} sur ${fiches.length} à jour. Commencez par la première à compléter.`} />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "0 0 16px" }}>
        {enLigne
          ? <ButtonLink href={`/${page.slug}`} target="_blank" rel="noopener noreferrer" size="sm" variant="secondary">Voir ma page</ButtonLink>
          : <ButtonLink href={`/dashboard/builder/${page.id}?publier=1`} size="sm">Publier ma page</ButtonLink>}
        <ButtonLink href={`/dashboard/builder/${page.id}`} size="sm" variant="ghost">Mise en page avancée</ButtonLink>
      </div>

      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        {fiches.map(f => (
          <li key={f.cle}>
            <Link href={f.lien} className="qd-carte" data-fiche={f.cle}
              style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", minHeight: 64, textDecoration: "none", color: "inherit" }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ color: "var(--ink)", fontSize: 15, fontWeight: 600 }}>{f.titre}</span>
                  {f.ok
                    ? <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--success)", fontSize: 12.5, fontWeight: 500 }}><Check size={14} strokeWidth={2.4} aria-hidden="true" />À jour</span>
                    : <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--muted)", fontSize: 12.5, fontWeight: 500 }}><span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--warning)" }} />À compléter</span>}
                </span>
                <span style={{ display: "block", color: "var(--muted)", fontSize: 13.5, lineHeight: 1.5, marginTop: 3 }}>{f.resume}</span>
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 2, color: "var(--ink)", fontSize: 13, fontWeight: 600, flexShrink: 0 }}>
                <span className="fiche-action">{f.action}</span>
                <ChevronRight size={16} aria-hidden="true" style={{ color: "var(--muted)" }} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {/* Téléphone : le libellé du geste laisse la place à la phrase, la flèche suffit. */}
      <style>{`@media(max-width:520px){.fiche-action{display:none}}`}</style>
    </div>
  )
}
