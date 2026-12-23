// entonnoir.ts — M3 (v670) : le parcours, semaine par semaine.
//
// Une création entre dans la semaine de son PREMIER visuel préparé (export réussi), puis on regarde si
// un de ses fichiers a été récupéré et si un support a été déclaré publié — à n'importe quel moment de la
// fenêtre lue. Une cohorte par semaine, donc : la dernière semaine est forcément incomplète (ses créations
// ont eu moins de temps). « Publié » reste une déclaration du gérant, pas une preuve.
// Le temps entre l'ouverture de l'éditeur et le premier téléchargement n'a pas d'événement : la naissance de
// la création → premier fichier (« Parcours ») en tient lieu. Module PUR.
import { jourDuCommerce } from "@/lib/jourDuCommerce"
import type { LigneEvenement } from "./mesures"

export type SemaineDuParcours = { /** Le lundi de la semaine, jour français (AAAA-MM-JJ). */ semaine: string; preparees: number; telechargees: number; publiees: number }

const JOUR = 864e5

/** Le lundi de la semaine française de cet instant. */
export function lundiDe(d: Date): string {
  // Le jour du commerce d'abord (jamais l'horloge UTC), puis on recule jusqu'au lundi sur le calendrier seul.
  const [a, m, j] = jourDuCommerce(d).split("-").map(Number)
  const l = new Date(Date.UTC(a, m - 1, j) - ((new Date(Date.UTC(a, m - 1, j)).getUTCDay() + 6) % 7) * JOUR)
  const deux = (n: number) => String(n).padStart(2, "0")
  return `${l.getUTCFullYear()}-${deux(l.getUTCMonth() + 1)}-${deux(l.getUTCDate())}`
}

export function entonnoirParSemaine(lignes: readonly LigneEvenement[], maintenant: Date, semaines = 4): SemaineDuParcours[] {
  const naissance = new Map<string, number>()
  for (const l of lignes) {
    if (l.nom !== "export_reussi" || !l.projet_id || !l.cree_le) continue
    const t = Date.parse(l.cree_le), d = naissance.get(l.projet_id)
    if (Number.isFinite(t) && (d === undefined || t < d)) naissance.set(l.projet_id, t)
  }
  const ids = (nom: string) => new Set(lignes.filter(l => l.nom === nom && l.projet_id).map(l => l.projet_id as string))
  const telechargees = ids("fichier_recupere"), publiees = ids("publication_declaree")
  const cles = Array.from({ length: semaines }, (_, i) => lundiDe(new Date(maintenant.getTime() - (semaines - 1 - i) * 7 * JOUR)))
  const parSemaine = new Map(cles.map(semaine => [semaine, { semaine, preparees: 0, telechargees: 0, publiees: 0 }]))
  for (const [id, t] of naissance) {
    const s = parSemaine.get(lundiDe(new Date(t)))
    if (!s) continue
    s.preparees++
    if (telechargees.has(id)) s.telechargees++
    if (publiees.has(id)) s.publiees++
  }
  return cles.map(k => parSemaine.get(k)!)
}
