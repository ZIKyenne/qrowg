// nouveautes.ts — lire la CARTE de la page et dire ce qui y a changé (v537).
//
// Le Studio annonce une NOUVEAUTÉ : un produit ajouté à une carte qui existait
// déjà. Il n'annonce pas une carte entière (import, refonte : plus de
// `NOUVEAUTES_MAX` ajouts d'un coup), ni un produit renommé, ni un prix qui
// change — personne n'affiche une hausse de prix. Un prix ou une description
// modifiés, un produit retiré, ne concernent que l'annonce DÉJÀ faite pour ce
// produit : elle suit (le moteur écarte ces changements quand aucune annonce
// n'existe). La lecture est celle de Ma carte (`carteDeLaPage`), sans seconde
// lecture. Module PUR.

import { carteDeLaPage, cleDuPlat } from "@/app/dashboard/builder/shared-renderer/models/epuises"
import { menuSectionViewModel } from "@/app/dashboard/builder/shared-renderer/models/menuSection"
import { menuTabsViewModel } from "@/app/dashboard/builder/shared-renderer/models/menuTabs"
import { rubriquesDesAutresCartes } from "@/app/dashboard/builder/shared-renderer/models/autresCartes"

/** Un produit de la carte, tel que la page le montre. `cle` : son nom normalisé — stable tant qu'il garde son nom. */
export type PlatDeCarte = { cle: string; nom: string; prix: string; desc: string; rubrique: string }

/** Au-delà, la carte n'est pas photographiée : on ne compare pas ce qu'on ne tient pas en entier. */
export const CARTE_MAX = 400
/** Plus d'ajouts que ça en une publication : c'est une carte qu'on refait, pas une nouveauté. */
export const NOUVEAUTES_MAX = 3

export const cleDeProduit = (nom: string) => `plat-${cleDuPlat(nom)}`

type BlocLu = { id?: string; type: string; content: Record<string, any> | null; is_visible?: boolean | null; visible?: boolean | null; position?: number | null }

/**
 * La carte en ligne : chaque produit nommé, une fois (un même nom dans deux
 * rubriques ne compte que pour la première). null : pas de carte, ou trop
 * longue pour être suivie.
 */
export function carteDesFaits(blocs: readonly BlocLu[]): PlatDeCarte[] | null {
  const lus = blocs.map((b, i) => ({ id: b.id ?? `bloc-${i}`, type: b.type, content: b.content, position: b.position, visible: b.is_visible !== false && b.visible !== false }))
  const vus = new Set<string>()
  const sortie: PlatDeCarte[] = []
  for (const r of carteDeLaPage(lus, { section: menuSectionViewModel, onglets: menuTabsViewModel, autres: rubriquesDesAutresCartes })) {
    for (const p of r.plats) {
      const nom = String(p.nom ?? "").trim()
      if (!nom) continue
      const cle = cleDeProduit(nom)
      if (vus.has(cle)) continue
      vus.add(cle)
      sortie.push({ cle, nom, prix: String(p.prix ?? "").trim(), desc: String(p.desc ?? "").trim(), rubrique: String(r.titre ?? "").trim() })
    }
  }
  if (!sortie.length || sortie.length > CARTE_MAX) return null
  return sortie
}

const memeTexte = (a: string, b: string) => a.normalize("NFC").trim().replace(/\s+/g, " ") === b.normalize("NFC").trim().replace(/\s+/g, " ")

export type ChangementDeCarte =
  | { genre: "ajout"; avant: null; apres: PlatDeCarte; champs: string[] }
  | { genre: "modification"; avant: PlatDeCarte; apres: PlatDeCarte; champs: string[] }
  | { genre: "suppression"; avant: PlatDeCarte; apres: null; champs: string[] }

/**
 * Ce qui a changé sur la carte entre deux publications.
 *  · ajout : un nom qui n'y était pas — si la carte existait déjà et qu'il y en
 *    a `NOUVEAUTES_MAX` au plus ;
 *  · modification : même nom, prix ou description différents ;
 *  · suppression : un nom qui n'y est plus.
 * Un produit RENOMMÉ (un nom part, un autre arrive dans la même rubrique au
 * même prix) n'est ni l'un ni l'autre.
 */
export function comparerCarte(avant: readonly PlatDeCarte[] | null | undefined, apres: readonly PlatDeCarte[] | null | undefined): ChangementDeCarte[] {
  // Une carte qu'on ne tenait pas, ou qu'on ne tient plus : rien à dire.
  if (!avant || !apres) return []
  const anciens = new Map(avant.map(p => [p.cle, p]))
  const actuels = new Map(apres.map(p => [p.cle, p]))
  let arrives = apres.filter(p => !anciens.has(p.cle))
  let partis = avant.filter(p => !actuels.has(p.cle))
  for (const a of [...arrives]) {
    const jumeau = partis.find(p => memeTexte(p.rubrique, a.rubrique) && memeTexte(p.prix, a.prix))
    if (!jumeau) continue
    arrives = arrives.filter(p => p !== a)
    partis = partis.filter(p => p !== jumeau)
  }
  const sortie: ChangementDeCarte[] = []
  if (arrives.length <= NOUVEAUTES_MAX) for (const p of arrives) sortie.push({ genre: "ajout", avant: null, apres: p, champs: ["titre", "prix", "description"] })
  for (const p of apres) {
    const a = anciens.get(p.cle)
    if (!a) continue
    const champs = [...(memeTexte(a.prix, p.prix) ? [] : ["prix"]), ...(memeTexte(a.desc, p.desc) ? [] : ["description"])]
    if (champs.length) sortie.push({ genre: "modification", avant: a, apres: p, champs })
  }
  for (const p of partis) sortie.push({ genre: "suppression", avant: p, apres: null, champs: [] })
  return sortie
}
