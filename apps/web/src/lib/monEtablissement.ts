// « Mon établissement » (plan d'affaires 2027, tâche 1.3) : la page d'un bar ou d'un
// restaurant lue comme CINQ fiches — Infos, Carte, Horaires, Soirées, Liens — au lieu
// d'une pile de blocs. Chaque fiche dit ce qui manque, en une phrase, et mène à
// l'endroit exact où le faire : un bloc précis de l'éditeur (?bloc=), un bloc à
// ajouter (?ajouter=), ou Ma carte.
//
// Pur : aucune base, aucun réseau. Tout ce qui est « vide » est jugé par le même
// juge que la publication (hasPublishableContent) — une fiche ne dit pas « à jour »
// d'un bloc que la page publiée cacherait faute de contenu.

import { hasPublishableContent } from "@/app/dashboard/builder/blockEmptyState"
import { BLOCS_DE_CARTE } from "@/app/dashboard/builder/shared-renderer/models/epuises"
import { soireesDeLaPage } from "@/lib/studio/soirees"

export type BlocDeLaFiche = { id: string; type: string; content: Record<string, any> | null; visible?: boolean | null; position?: number | null }

export type CleDeFiche = "infos" | "carte" | "horaires" | "soirees" | "liens"
export type Fiche = {
  cle: CleDeFiche
  titre: string
  /** true : rien d'urgent ; false : la phrase dit ce qui manque. */
  ok: boolean
  /** Une phrase : ce qui manque, ou l'état quand tout va bien. */
  resume: string
  /** Le libellé du geste, et où il mène. */
  action: string
  lien: string
}

export const TYPES_DE_SOIREES = ["timeline", "event_program", "event_info"] as const
const TYPES_DE_PLAN = ["google_maps", "google_maps_embed"] as const

const visibles = (blocs: readonly BlocDeLaFiche[]) =>
  [...blocs].filter(b => b.visible !== false).sort((a, z) => (a.position ?? 0) - (z.position ?? 0))

export const lienEditeur = (pageId: string, q?: { bloc?: string; ajouter?: string }) => {
  const base = `/dashboard/builder/${pageId}`
  if (q?.bloc) return `${base}?bloc=${encodeURIComponent(q.bloc)}`
  if (q?.ajouter) return `${base}?ajouter=${encodeURIComponent(q.ajouter)}`
  return base
}

/**
 * Les cinq fiches, toujours dans le même ordre.
 * `produits` : le nombre de produits de la carte, compté par l'écran avec les
 * lecteurs de Ma carte (carteDeLaPage) — ici on ne relit pas chaque format.
 */
export function fichesDeLEtablissement(pageId: string, tous: readonly BlocDeLaFiche[], produits: number, maintenant: Date): Fiche[] {
  const blocs = visibles(tous)
  const premier = (types: readonly string[]) => blocs.find(b => types.includes(b.type))
  const plein = (b: BlocDeLaFiche | undefined) => !!b && hasPublishableContent(b.type, b.content ?? {})

  // ── Infos : le nom, puis l'adresse ────────────────────────────────────────
  const profil = premier(["profile"])
  const plan = premier(TYPES_DE_PLAN)
  const infos: Fiche = !profil
    ? { cle: "infos", titre: "Infos", ok: false, resume: "Ajoutez le nom et la présentation de votre établissement.", action: "Ajouter", lien: lienEditeur(pageId, { ajouter: "profile" }) }
    : !plein(profil)
      ? { cle: "infos", titre: "Infos", ok: false, resume: "Le nom de votre établissement n'est pas encore écrit.", action: "Compléter", lien: lienEditeur(pageId, { bloc: profil.id }) }
      : !plan
        ? { cle: "infos", titre: "Infos", ok: false, resume: "Ajoutez votre adresse : vos clients auront l'itinéraire en un geste.", action: "Ajouter l'adresse", lien: lienEditeur(pageId, { ajouter: "google_maps" }) }
        : !plein(plan)
          ? { cle: "infos", titre: "Infos", ok: false, resume: "Votre adresse n'est pas encore remplie.", action: "Compléter", lien: lienEditeur(pageId, { bloc: plan.id }) }
          : { cle: "infos", titre: "Infos", ok: true, resume: "Nom, présentation et adresse sont en place.", action: "Modifier", lien: lienEditeur(pageId, { bloc: profil.id }) }

  // ── Carte ─────────────────────────────────────────────────────────────────
  const aUneCarte = !!premier(BLOCS_DE_CARTE)
  const carte: Fiche = !aUneCarte || produits === 0
    ? { cle: "carte", titre: "Carte", ok: false, resume: "Votre carte est vide. Collez celle que vous avez déjà : elle est rangée en rubriques.", action: "Coller ma carte", lien: `/dashboard/pages/${pageId}/carte/coller` }
    : { cle: "carte", titre: "Carte", ok: true, resume: `${produits} produit${produits > 1 ? "s" : ""} en ligne. Prix, épuisés et ardoise du jour se changent ici.`, action: "Ouvrir ma carte", lien: `/dashboard/pages/${pageId}/carte` }

  // ── Horaires et fermetures ────────────────────────────────────────────────
  const horaires = premier(["opening_hours"])
  const fHoraires: Fiche = !horaires
    ? { cle: "horaires", titre: "Horaires et fermetures", ok: false, resume: "Ajoutez vos horaires : la page dira d'elle-même si vous êtes ouvert.", action: "Ajouter", lien: lienEditeur(pageId, { ajouter: "opening_hours" }) }
    : !plein(horaires)
      ? { cle: "horaires", titre: "Horaires et fermetures", ok: false, resume: "Vos horaires ne sont pas encore remplis.", action: "Compléter", lien: lienEditeur(pageId, { bloc: horaires.id }) }
      : { cle: "horaires", titre: "Horaires et fermetures", ok: true, resume: "Horaires en place. Une fermeture exceptionnelle s'annonce depuis Ma carte.", action: "Modifier", lien: lienEditeur(pageId, { bloc: horaires.id }) }

  // ── Soirées ───────────────────────────────────────────────────────────────
  const blocSoirees = premier(TYPES_DE_SOIREES)
  const aVenir = blocSoirees ? soireesDeLaPage(blocs.map(b => ({ ...b, is_visible: true })), maintenant).filter(s => s.statut !== "annulee") : []
  const prochaine = aVenir[0]
  const soirees: Fiche = !blocSoirees
    ? { cle: "soirees", titre: "Soirées", ok: false, resume: "Ajoutez vos soirées : elles s'affichent sur la page et deviennent vos visuels.", action: "Ajouter", lien: lienEditeur(pageId, { ajouter: "timeline" }) }
    : !prochaine
      ? { cle: "soirees", titre: "Soirées", ok: false, resume: "Aucune soirée à venir. Ajoutez la prochaine.", action: "Ajouter une soirée", lien: lienEditeur(pageId, { bloc: blocSoirees.id }) }
      : { cle: "soirees", titre: "Soirées", ok: true, resume: `Prochaine : ${[prochaine.titre, prochaine.dateTexte].filter(Boolean).join(", ")}.`, action: "Modifier", lien: lienEditeur(pageId, { bloc: prochaine.blocId || blocSoirees.id }) }

  // ── Liens ─────────────────────────────────────────────────────────────────
  const reseaux = premier(["social_links"])
  const liens: Fiche = !reseaux
    ? { cle: "liens", titre: "Réseaux et liens", ok: false, resume: "Ajoutez votre Instagram et vos autres réseaux.", action: "Ajouter", lien: lienEditeur(pageId, { ajouter: "social_links" }) }
    : !plein(reseaux)
      ? { cle: "liens", titre: "Réseaux et liens", ok: false, resume: "Aucun réseau n'est encore renseigné.", action: "Compléter", lien: lienEditeur(pageId, { bloc: reseaux.id }) }
      : { cle: "liens", titre: "Réseaux et liens", ok: true, resume: "Vos réseaux sont en place.", action: "Modifier", lien: lienEditeur(pageId, { bloc: reseaux.id }) }

  return [infos, carte, fHoraires, soirees, liens]
}

/** « 3 fiches sur 5 à jour » : ce que l'en-tête affiche. */
export const fichesAJour = (fiches: readonly Fiche[]) => fiches.filter(f => f.ok).length
