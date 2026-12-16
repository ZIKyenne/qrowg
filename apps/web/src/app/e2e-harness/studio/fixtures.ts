// Données du banc d'essai du Studio : un bar fictif dans l'état exact où se
// trouve un compte pilote après sa première publication — trois soirées dont
// la date a été lue dans un texte, un programme lié à l'alcool à relire, des
// fichiers prêts, d'autres en échec. Rien ne vient d'une base.

import { identiteDeLaPage } from "@/lib/studio/identite"
import { preferencesLues } from "@/lib/studio/preferences"
import type { CreationVue, TacheVue } from "@/app/dashboard/studio/StudioAccueil"
import type { ProjetInitial, ExportVu, SupportVu, PageVue } from "@/app/dashboard/studio/[id]/EditeurStudio"
import { MENTION_ALCOOL, type RappelActif } from "@/lib/studio/projets"
import type { Manque } from "@/lib/studio/calendrier"

/** Le jour du banc : la veille de la première soirée. Fixe, pour que les captures ne vieillissent pas. */
export const JOUR_DU_BANC = "2026-12-09"

export const IDENTITE = identiteDeLaPage(
  { title: "Le Comptoir d'essai", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } },
  [{ type: "profile", content: { name: "Le Comptoir d'essai" } }, { type: "social_links", content: { instagram: "lecomptoirdessai" } }],
)

const commun = { nom: IDENTITE.nom, adresse: "12 rue d'Essai, Reims", instagram: IDENTITE.instagram }
const soiree = (titre: string, date: string, description: string) => ({ surtitre: "Soirée", titre, date, heure: "", description, prix: "", lieu: "", statut: "prevue", date_initiale: "", message: "", mention: MENTION_ALCOOL, ...commun })

export const FAITS = {
  s1: soiree("Cocktails hivernaux", "2026-12-11", "Trois créations au vin chaud et aux épices."),
  s2: soiree("Soirée années 80 / 90", "2026-12-12", "Le DJ de la maison aux platines, déguisement conseillé."),
  s3: soiree("Trilogie de whisky", "2026-12-19", "Dégustation commentée de trois whiskys tourbés."),
  programme: {
    titre: "Programme de décembre", nombre: "3", periode_type: "mois", periode_debut: "2026-12-01", periode_fin: "2026-12-31", message: "", mention: MENTION_ALCOOL, ...commun,
    e1_date: "2026-12-11", e1_titre: "Cocktails hivernaux", e1_heure: "", e1_statut: "prevue",
    e2_date: "2026-12-12", e2_titre: "Soirée années 80 / 90", e2_heure: "", e2_statut: "prevue",
    e3_date: "2026-12-19", e3_titre: "Trilogie de whisky", e3_heure: "", e3_statut: "prevue",
  },
}

const cree = (id: string, usage: CreationVue["usage"], modeleId: string, faits: Record<string, string>, etat: string, aFaire: string[], o: Partial<CreationVue> = {}): CreationVue => ({
  id, usage, faits, version: 1, etat, majLe: "2026-12-07T22:57:52Z", identite: IDENTITE, modeleId, retouches: {}, sourceType: "page", pageId: "page-essai", aFaire,
  aConfirmer: etat === "a_confirmer" ? ["date"] : [], echecs: 0, ...o,
})

export const CREATIONS: CreationVue[] = [
  cree("s1", "soiree", "encadree-soiree", FAITS.s1, "a_confirmer", ["story", "post", "rappel"]),
  cree("s2", "soiree", "encadree-soiree", FAITS.s2, "a_confirmer", ["story", "post", "rappel"]),
  cree("s3", "soiree", "encadree-soiree", FAITS.s3, "a_confirmer", ["story", "post", "rappel"], { echecs: 3 }),
  cree("prog", "programme", "encadree-programme", FAITS.programme, "a_relire", ["story", "post"], { echecs: 2 }),
]

/** ?calendrier=1 : un mois qui montre les quatre états — à vérifier, à publier, publiée, et deux annonces qui manquent. */
export const CREATIONS_DU_MOIS: CreationVue[] = [
  cree("s1", "soiree", "encadree-soiree", FAITS.s1, "a_confirmer", ["story", "post", "rappel"]),
  cree("s2", "soiree", "encadree-soiree", FAITS.s2, "pret", ["story", "rappel"], { aConfirmer: [], prets: ["story", "post", "rappel"] }),
  cree("s3", "soiree", "encadree-soiree", FAITS.s3, "pret", [], { aConfirmer: [] }),
]
export const MANQUES_DU_MOIS: Manque[] = [
  { pageId: "page-essai", quoi: "fermeture", cle: "fermeture-2026-12-24-r4", titre: "Fermeture", debut: "2026-12-24", fin: "2026-12-26" },
  { pageId: "page-essai", quoi: "soirees", cle: "soiree-reveillon", titre: "Réveillon du Nouvel An", debut: "2026-12-31", fin: "2026-12-31" },
]
export const RAPPELS_DU_MOIS: RappelActif[] = [{ projetId: "s2", echeance: "2026-12-12", aujourdhui: false }]
export const ANNONCES_DU_MOIS: RappelActif[] = [{ projetId: "s2", echeance: "2026-12-10", aujourdhui: false }]

export const TACHES: TacheVue[] = []
/** ?taches=1 : ce que le gérant voit juste après une publication — une proposition, une préparation en cours, un échec. */
export const TACHES_EXEMPLE: TacheVue[] = [
  { id: "t1", pageId: "page-essai", statut: "a_confirmer", majLe: "2026-12-09T10:00:00Z", erreur: null, changements: [{ usage: "fermeture", cle: "fermeture-noel", genre: "ajout", avant: null, apres: { debut: "2026-12-24", fin: "2026-12-26" } as never, champs: [] }] },
  { id: "t2", pageId: "page-essai", statut: "en_cours", majLe: "2026-12-09T10:00:00Z", erreur: null, changements: [{ usage: "soiree", cle: "soiree-jazz", genre: "ajout", avant: null, apres: { titre: "Nuit du jazz" } as never, champs: [] }, { usage: "horaires", cle: "horaires", genre: "modification", avant: null, apres: null, champs: [] }] },
  { id: "t3", pageId: "page-essai", statut: "echec", majLe: "2026-12-09T10:00:00Z", erreur: "Rendu interrompu", changements: [{ usage: "programme", cle: "programme-mois", genre: "modification", avant: null, apres: null, champs: [] }] },
]
export const RAPPELS: RappelActif[] = []
export const PREFERENCES = preferencesLues(null)
export const PAGES = [{ id: "page-essai", titre: "Le Comptoir d'essai" }]

/** Un second commerce (?pages=2) : le Studio doit le lister et habiller ses aperçus à ses couleurs. */
export const IDENTITE_2 = identiteDeLaPage(
  { title: "La Cave d'essai", theme: { bg: "#F4EFE6", text: "#1E2A24", primary: "#2F5D46", accent: "#2F5D46", muted: "#5E6B63", fontDisplay: "Cormorant Garamond" } },
  [{ type: "profile", content: { name: "La Cave d'essai" } }],
)
export const PAGES_DEUX = [...PAGES, { id: "page-cave", titre: "La Cave d'essai" }]
export const IDENTITES_DEUX = [{ id: "page-essai", titre: PAGES[0].titre, identite: IDENTITE }, { id: "page-cave", titre: "La Cave d'essai", identite: IDENTITE_2 }]

const PHOTO_DU_BANC = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAMCAIAAADkharWAAAAI0lEQVR4nGO42aSNFVnLxmFFDCNSw9dnJ7Ai/Vg3rGhEagAAJY4RQByhI+wAAAAASUVORK5CYII="

/** Une création ouverte dans l'éditeur, selon le cas demandé. */
// ?cas= : confirmer (défaut) | programme | pret | photo | alcool | perime | conflit | retiree — les états de l'éditeur (spec UX §4 et §6.2).
export function casDeLEditeur(cas: string): { projet: ProjetInitial; exports: ExportVu[]; supports: SupportVu[]; page: PageVue; ecartsPublies?: Record<string, string[]> } {
  const page: PageVue = { titre: "Le Comptoir d'essai", photos: [], lien: "https://qrowg.com/le-comptoir-dessai", publiee: true, suivi: true, qrAJour: true }
  const supports = (s: string[]): SupportVu[] => s.map(support => ({ support, statut: "a_faire", version_publiee: null, a_relire: false, echeance: null }))
  const ex = (format: ExportVu["format"], statut: string): ExportVu => ({ format, ecran: 1, version: 1, statut, fichier: statut === "pret" ? `x-${format}.png` : null, erreur: statut === "echec" ? "Rendu interrompu" : null })
  const base = (id: string, usage: ProjetInitial["usage"], modele_id: string, faits: Record<string, string>, o: Partial<ProjetInitial> = {}): ProjetInitial => ({
    id, usage, modele_id, identite: IDENTITE, faits, conflits: [], alertes: [], retouches: {}, version: 1, etat: "pret", source_type: "page", actif: true, a_confirmer: [], alcool: false, relu_version: null, ...o,
  })
  if (cas === "programme") return {
    projet: base("prog", "programme", "encadree-programme", FAITS.programme, { etat: "a_relire", alcool: true }),
    exports: [ex("story", "echec"), ex("post", "echec")], supports: supports(["story", "post"]), page,
  }
  // Relecture alcool : fichiers prêts, mais fermés tant que la version n'est pas relue.
  if (cas === "alcool") return {
    projet: base("s2", "soiree", "encadree-soiree", FAITS.s2, { etat: "a_relire", alcool: true }),
    exports: [ex("story", "pret"), ex("post", "pret"), ex("rappel", "pret")], supports: supports(["story", "post", "rappel"]), page,
  }
  // Version devenue ancienne : la story a été publiée en version 1, la date a changé depuis.
  if (cas === "perime") return {
    projet: base("s2", "soiree", "encadree-soiree", { ...FAITS.s2, date: "2026-12-13" }, { version: 2 }),
    exports: [ex("story", "pret"), ex("post", "pret"), ex("rappel", "pret")].map(x => ({ ...x, version: 2 })),
    supports: supports(["story", "post", "rappel"]).map(x => x.support === "story" ? { ...x, statut: "publie", version_publiee: 1, a_relire: true } : x), page,
    ecartsPublies: { story: ["Date changée : sam. 12 déc. → dim. 13 déc."] },
  }
  // Page et correction du gérant en désaccord sur le titre.
  if (cas === "conflit") return {
    projet: base("s2", "soiree", "encadree-soiree", FAITS.s2, { etat: "conflit", conflits: [{ champ: "titre", studio: "Soirée années 80", site: "Soirée années 80 / 90" }] }),
    exports: [ex("story", "pret"), ex("post", "pret"), ex("rappel", "pret")], supports: supports(["story", "post", "rappel"]), page,
  }
  // La soirée a disparu de la page alors que sa story était déjà publiée.
  if (cas === "retiree") return {
    projet: base("s2", "soiree", "encadree-soiree", FAITS.s2, { etat: "source_annulee" }),
    exports: [ex("story", "pret"), ex("post", "pret"), ex("rappel", "pret")],
    supports: supports(["story", "post", "rappel"]).map(x => x.support === "story" ? { ...x, statut: "publie", version_publiee: 1 } : x), page,
  }
  // Une création qui porte une photo (quatre aplats, en données) : pour recadrer et zoomer du doigt.
  if (cas === "photo") return {
    projet: base("s2", "soiree", "encadree-soiree", { ...FAITS.s2, photo: PHOTO_DU_BANC, photo_droits: PHOTO_DU_BANC }),
    exports: [ex("story", "pret"), ex("post", "pret"), ex("rappel", "pret")], supports: supports(["story", "post", "rappel"]), page,
  }
  if (cas === "pret") return {
    projet: base("s2", "soiree", "encadree-soiree", FAITS.s2),
    exports: [ex("story", "pret"), ex("post", "pret"), ex("rappel", "pret")],
    // Le rappel se publie le jour de la soirée : son échéance, comme en base.
    supports: supports(["story", "post", "rappel"]).map(x => x.support === "rappel" ? { ...x, echeance: FAITS.s2.date } : x), page,
  }
  return {
    projet: base("s1", "soiree", "encadree-soiree", FAITS.s1, { etat: "a_confirmer", a_confirmer: ["date"], alcool: true }),
    exports: [ex("story", "pret"), ex("post", "pret"), ex("rappel", "pret")], supports: supports(["story", "post", "rappel"]), page,
  }
}
