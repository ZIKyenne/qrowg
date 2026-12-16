// titres.ts — le titre d'une création, le même partout : liste du Studio,
// éditeur, récapitulatif par e-mail. Module PUR (sans dépendance au mail : il
// est importé côté navigateur).

import type { Usage } from "./changements"
import { jourEcrit, periodeEcrite, type FaitsProjet } from "./modeles"
import { LIBELLE_USAGE } from "./preferences"

export function titreDuProjet(p: { usage: Usage; faits: FaitsProjet }): string {
  const f = p.faits ?? {}
  // Le nom donné par le gérant (v527) passe avant le nom automatique.
  if (f.intitule?.trim()) return f.intitule.trim()
  if (p.usage === "fermeture") return `${LIBELLE_USAGE.fermeture} · ${periodeEcrite(f.debut ?? "", f.fin ?? "")}`
  if (p.usage === "soiree") {
    const sort = f.statut === "annulee" ? "Annulation · " : f.statut === "reportee" ? "Report · " : ""
    return `${sort}${f.titre || LIBELLE_USAGE.soiree}${f.date && f.statut !== "reportee" ? ` · ${jourEcrit(f.date)}` : ""}`
  }
  if (p.usage === "programme") return f.titre || LIBELLE_USAGE.programme
  if (p.usage === "horaires") return `${f.surtitre || LIBELLE_USAGE.horaires}${f.date_effet ? ` · à partir du ${jourEcrit(f.date_effet, false)}` : ""}`
  if (p.usage === "recrutement") return `Recrutement${f.titre ? ` · ${f.titre}` : ""}`
  if (p.usage === "plat" || p.usage === "cocktail") return f.titre ? `${f.surtitre || LIBELLE_USAGE[p.usage]} · ${f.titre}` : LIBELLE_USAGE[p.usage]
  if (p.usage === "menu") return `${f.surtitre || LIBELLE_USAGE.menu}${f.quand ? ` · ${f.quand}` : ""}`
  if (p.usage === "avis") return `${LIBELLE_USAGE.avis}${f.auteur ? ` · ${f.auteur}` : ""}`
  if (p.usage === "match") return `${f.titre || LIBELLE_USAGE.match}${f.date ? ` · ${jourEcrit(f.date)}` : ""}`
  if (f.titre) return `${f.surtitre || LIBELLE_USAGE[p.usage]} · ${f.titre}`
  return LIBELLE_USAGE[p.usage]
}
