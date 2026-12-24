// projets.ts — la vie d'un projet Studio, sans base ni réseau.
//
// Un projet naît d'un changement publié (ou d'une annonce manuelle) et vit
// ensuite au rythme de deux sources qui ne se marchent pas dessus :
//
//   · le SITE : chaque nouvelle révision publiée actualise les faits repris
//     de la page (dates, titre de la soirée, nom, adresse…) ;
//   · le GÉRANT : il corrige un fait dans le Studio, retouche une composition,
//     confirme une date lue dans un texte libre, tranche un retrait.
//
// Règles tenues ici :
//   1. une révision plus ancienne que celle qui a produit l'état courant ne
//      touche à rien (deux publications rapprochées, traitements dans le
//      désordre) ;
//   2. un fait corrigé au Studio que le site change AUSSI devient un CONFLIT :
//      les deux valeurs sont montrées, le projet n'est pas « prêt » tant que le
//      gérant n'a pas tranché. Une retouche du Studio ne réécrit jamais la page ;
//   3. les retouches de composition (position, taille) survivent à un
//      changement de faits ;
//   4. une source retirée de la page ne produit aucune annonce d'annulation
//      d'elle-même : le projet est marqué, le gérant décide (`deciderRetrait`) ;
//   5. un support déjà publié n'est jamais modifié : il est marqué « à
//      relire » quand une version plus récente existe ;
//   6. une date LUE dans du texte libre, ou la nouvelle date d'un report, est
//      « à confirmer » : la création n'est pas prête, le rappel n'entre pas
//      dans la file, tant que le gérant ne l'a pas confirmée ;
//   7. une annonce liée à l'alcool est repérée et attend la relecture de SA
//      version avant d'être déclarée publiée. L'outil ne la dit jamais
//      « conforme » : il la signale.
// Module PUR.

import type { Changement, FaitsProgramme, Usage } from "./changements"
import type { FaitsArdoise, FaitsFermeture, FaitsHoraires } from "./faits"
import { lignesHoraires } from "./horaires"
import type { Identite } from "./identite"
import type { Soiree } from "./soirees"
import { FORMATS, type FichierId, type FormatId, type Retouches } from "./scene"
import { jourDecale, jourDepuisIso } from "./jours"
import { CHAMPS_DE, LIGNES_DE_MENU } from "./champs"
import { jourLisible } from "@/app/dashboard/builder/shared-renderer/models/platDuJour"

export type FaitsProjet = Record<string, string>
export type Conflit = { champ: string; studio: string; site: string }
export type EtatProjet = "pret" | "a_relire" | "conflit" | "source_annulee" | "a_confirmer" | "ecarte"

export type Projet = {
  usage: Usage
  source_type: "page" | "manuel"
  source_cle: string
  revision_source: number
  modele_id: string
  modele_version: number
  identite: Identite
  faits_origine: FaitsProjet
  faits: FaitsProjet
  conflits: Conflit[]
  alertes: string[]
  retouches: Retouches
  version: number
  etat: EtatProjet
  /** Faits à confirmer par le gérant avant que la création soit prête. */
  a_confirmer?: string[]
  /** Annonce liée à l'alcool : relecture requise. */
  alcool?: boolean
  /** La version relue par le gérant (annonce liée à l'alcool). */
  relu_version?: number | null
}

// ── Faits repris du site ─────────────────────────────────────────────────────

/** Nombre maximal de soirées d'un programme (au-delà, la page publie un agenda, pas un programme). */
export const ENTREES_MAX = 16
const CHAMPS_ENTREE = ["cle", "date", "titre", "heure", "statut"] as const
const CHAMPS_IDENTITE = ["nom", "adresse", "instagram"]

/** Les faits que le SITE fournit, par usage. Les autres (titre d'affiche, message) appartiennent au Studio. */
export function champsDuSite(usage: Usage): string[] {
  if (usage === "fermeture") return ["debut", "fin", "reouverture", ...CHAMPS_IDENTITE]
  if (usage === "soiree") return ["titre", "date", "heure", "description", "prix", "lieu", "statut", "date_initiale", ...CHAMPS_IDENTITE]
  if (usage === "programme") {
    const entrees = Array.from({ length: ENTREES_MAX }, (_, i) => CHAMPS_ENTREE.map(c => `e${i + 1}_${c}`)).flat()
    return ["periode_type", "periode_debut", "periode_fin", "nombre", ...entrees, ...CHAMPS_IDENTITE]
  }
  if (usage === "horaires") return ["nombre", ...Array.from({ length: 7 }, (_, i) => [`h${i + 1}_jours`, `h${i + 1}_heures`]).flat(), "note", ...CHAMPS_IDENTITE]
  // Le produit de la carte (v537) : son nom, sa description, son prix. L'étiquette, le « quand », le message restent au Studio.
  if (usage === "plat") return ["titre", "description", "prix", ...CHAMPS_IDENTITE]
  // Le menu tiré de l'ardoise (v534) : son titre, son jour, ses lignes. La formule, le message restent au Studio.
  if (usage === "menu") return ["surtitre", "quand", ...Array.from({ length: LIGNES_DE_MENU }, (_, i) => [`p${i + 1}_nom`, `p${i + 1}_prix`]).flat(), ...CHAMPS_IDENTITE]
  return CHAMPS_IDENTITE
}

export const SUPPORTS_PAR_FORMAT: Record<FormatId, string> = { story: "story", rappel: "rappel", post: "post", a4: "affiche", carre: "carre", paysage: "ecran" }
/** C1 : les noms viennent de `FORMATS` (forme longue) ; seule la légende, qui n'est pas un format, s'ajoute ici. */
export const LIBELLE_SUPPORT: Record<string, string> = { ...Object.fromEntries(Object.entries(SUPPORTS_PAR_FORMAT).map(([f, s]) => [s, FORMATS[f as FormatId].long])), legende: "Légende" }

export const MENTION_ALCOOL = "L'abus d'alcool est dangereux pour la santé. À consommer avec modération."

// Un mocktail est sans alcool : il n'est pas dans la liste.
const ALCOOL = /\b(cocktails?|bieres?|vins?|beaujolais|champagnes?|whiskys?|whiskies|rhums?|vodkas?|gin|tequilas?|spritz|mojitos?|aperos?|aperitifs?|happy ?hours?|open ?bars?|shots?|pintes?|cidres?|punchs?|sangrias?|proseccos?|liqueurs?|pastis|mezcal|ipa)\b/

/** L'annonce parle-t-elle d'alcool ? (Repérage pour RELECTURE, pas un jugement juridique.) */
export function concerneLAlcool(...textes: string[]): boolean {
  const t = textes.join(" ").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  return ALCOOL.test(t)
}

export function faitsDeFermeture(f: FaitsFermeture, identite: Identite): FaitsProjet {
  return {
    surtitre: "Fermeture exceptionnelle",
    debut: f.debut,
    fin: f.fin,
    reouverture: f.reouverture ?? "",
    message: "",
    nom: identite.nom,
    adresse: identite.adresse,
    instagram: identite.instagram, logo: identite.logo,
  }
}

export function faitsDeSoiree(s: Soiree, identite: Identite, avant: Soiree | null = null): FaitsProjet {
  return {
    surtitre: "Soirée",
    titre: s.titre,
    date: s.date ?? "",
    heure: s.heure,
    description: s.description,
    prix: s.prix,
    lieu: s.lieu,
    statut: s.statut,
    // L'ancienne date d'un report n'est connue que si la page l'a changée.
    date_initiale: s.statut === "reportee" && avant?.date && avant.date !== s.date ? avant.date : "",
    // P1.3 : le texte d'où la date a été lue, montré à qui la confirme (jamais affiché sur un visuel).
    date_source: s.certitude === "structuree" ? "" : s.dateTexte.trim().slice(0, 80),
    message: "",
    mention: "",
    nom: identite.nom,
    adresse: identite.adresse,
    instagram: identite.instagram, logo: identite.logo,
  }
}

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
export function libelleDePeriode(type: string, debut: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(debut)
  if (!m) return "Programme"
  return type === "semaine" ? `Semaine du ${+m[3] === 1 ? "1er" : +m[3]} ${MOIS[+m[2] - 1]}` : `Programme de ${MOIS[+m[2] - 1]}`
}

export function faitsDeProgramme(p: FaitsProgramme, identite: Identite): FaitsProjet {
  const f: FaitsProjet = {
    titre: libelleDePeriode(p.periode.type, p.periode.debut),
    periode_type: p.periode.type,
    periode_debut: p.periode.debut,
    periode_fin: p.periode.fin,
    nombre: String(Math.min(ENTREES_MAX, p.soirees.length)),
    message: "",
    mention: "",
    nom: identite.nom,
    adresse: identite.adresse,
    instagram: identite.instagram, logo: identite.logo,
  }
  for (let i = 0; i < ENTREES_MAX; i++) {
    const s = p.soirees[i]
    f[`e${i + 1}_cle`] = s?.cle ?? ""
    f[`e${i + 1}_date`] = s?.date ?? ""
    f[`e${i + 1}_titre`] = s?.titre ?? ""
    f[`e${i + 1}_heure`] = s?.heure ?? ""
    f[`e${i + 1}_statut`] = s ? s.statut : ""
  }
  return f
}

/**
 * Les horaires permanents de la page, en lignes d'affiche. La date d'effet
 * n'existe pas sur la page : elle reste vide (et invisible) tant que le
 * gérant ne la donne pas dans le Studio.
 */
export function faitsDeHoraires(h: FaitsHoraires, identite: Identite): FaitsProjet {
  const lignes = lignesHoraires(h)
  const f: FaitsProjet = { surtitre: "Nos horaires", nombre: String(lignes.length), note: h.note ?? "", date_effet: "", message: "", nom: identite.nom, adresse: identite.adresse, instagram: identite.instagram, logo: identite.logo }
  for (let i = 0; i < 7; i++) { f[`h${i + 1}_jours`] = lignes[i]?.jours ?? ""; f[`h${i + 1}_heures`] = lignes[i]?.heures ?? "" }
  return f
}

/**
 * Après une correction du gérant (ou sa déclaration « Cette annonce concerne de
 * l'alcool ») : le repérage se refait sur les textes corrigés, et il ne se défait
 * jamais (une déclaration ou un repérage positif reste acquis). La mention ne
 * peut pas être vidée tant que l'annonce parle d'alcool ; manquante, elle est
 * remise. `porteMention` : le modèle a une place pour elle.
 */
export function alcoolApresCorrection(a: { usage: Usage; alcoolAvant: boolean; faits: FaitsProjet; porteMention: boolean; mentionVideeExpres?: boolean; declare?: boolean }): { ok: true; alcool: boolean; faits: FaitsProjet } | { ok: false; phrase: string } {
  const alcool = a.alcoolAvant || !!a.declare || concerneLAlcool(...textesALire(a.usage, a.faits))
  if (!alcool) return { ok: true, alcool, faits: a.faits }
  if (a.declare && !a.porteMention) return { ok: false, phrase: "Ce type d'annonce n'a pas de place pour la mention sanitaire : créez plutôt une soirée, un plat ou un cocktail." }
  if (!a.porteMention) return { ok: true, alcool, faits: a.faits }
  if (a.mentionVideeExpres && !String(a.faits.mention ?? "").trim()) return { ok: false, phrase: "La mention sanitaire est obligatoire sur une annonce qui parle d'alcool." }
  return { ok: true, alcool, faits: String(a.faits.mention ?? "").trim() ? a.faits : { ...a.faits, mention: MENTION_ALCOOL } }
}

/**
 * Les textes qui décident du repérage « alcool » pour un jeu de faits. J13 : la
 * légende écrite par le gérant part sur Instagram, elle est lue comme le reste.
 */
export function textesALire(usage: Usage, f: FaitsProjet): string[] {
  return [...textesDeLAnnonce(usage, f), f.legende ?? ""]
}
function textesDeLAnnonce(usage: Usage, f: FaitsProjet): string[] {
  if (usage === "soiree") return [f.titre, f.description, f.prix, f.message, f.libre].map(x => x ?? "")
  if (usage === "programme") return [f.titre, f.message, f.libre ?? "", ...Array.from({ length: ENTREES_MAX }, (_, i) => f[`e${i + 1}_titre`] ?? "")]
  if (usage === "plat" || usage === "cocktail") return [f.surtitre, f.titre, f.description, f.message, f.libre].map(x => x ?? "")
  // Les annonces écrites à la main de la v529 : tout ce que le gérant a saisi, hors signature et mention.
  if ((NOUVELLES as readonly string[]).includes(usage)) return CHAMPS_DE[usage].filter(c => c.type !== "date" && !HORS_LECTURE.has(c.id)).map(c => f[c.id] ?? "")
  return [f.message ?? "", f.libre ?? ""]
}
const NOUVELLES: readonly Usage[] = ["promo", "menu", "match", "concours", "privatisation", "annonce"]
const HORS_LECTURE = new Set(["nom", "adresse", "instagram", "mention"])

/**
 * L'ardoise du jour en « Menu du jour » (v534) : une ligne par plat, son prix à
 * côté. L'affiche porte `LIGNES_DE_MENU` lignes ; une ardoise plus longue garde les
 * premières (le moteur le dit au gérant, l'affiche le dit à ses lecteurs). Datée, elle porte son jour ; permanente,
 * elle n'en porte pas.
 */
export function faitsDArdoise(a: FaitsArdoise, identite: Identite): FaitsProjet {
  const jour = a.permanente || !a.date ? "" : jourLisible(a.date)
  const f: FaitsProjet = {
    surtitre: a.titre || "L'ardoise du jour", quand: jour ? jour[0].toUpperCase() + jour.slice(1) : "",
    formule: "", message: "", mention: "", nom: identite.nom, adresse: identite.adresse, instagram: identite.instagram, logo: identite.logo,
  }
  for (let i = 0; i < LIGNES_DE_MENU; i++) { f[`p${i + 1}_nom`] = a.plats[i]?.nom ?? ""; f[`p${i + 1}_prix`] = a.plats[i]?.prix ?? "" }
  // M6 (décision du 23 déc.) : une ardoise plus longue que l'affiche ne se coupe pas en silence sur l'affiche non plus —
  // le message dit ce qui reste à lire sur la carte. Le gérant peut le réécrire.
  f.message = resteDeLArdoise(a.plats.filter(p => (p.nom ?? "").trim()).length)
  return f
}

/** La phrase posée sous un menu plus long que l'affiche : « … et 3 autres plats sur la carte. » ; vide sinon. */
export function resteDeLArdoise(n: number): string {
  const reste = n - LIGNES_DE_MENU
  return reste <= 0 ? "" : reste === 1 ? "… et un autre plat sur la carte." : `… et ${reste} autres plats sur la carte.`
}

/** Un produit ajouté à la carte en « Nouveau à la carte » (v537) : son nom, sa description, son prix. */
export const ETIQUETTE_NOUVEAUTE = "Nouveau à la carte"
export function faitsDeNouveaute(p: { nom: string; prix: string; desc: string }, identite: Identite): FaitsProjet {
  return { surtitre: ETIQUETTE_NOUVEAUTE, titre: p.nom, description: p.desc, prix: p.prix, quand: "", message: "", mention: "", nom: identite.nom, adresse: identite.adresse, instagram: identite.instagram, logo: identite.logo }
}

/** Les faits repris du site pour un changement (ce que la page dit maintenant). */
export function faitsDuChangement(ch: Changement, identite: Identite): FaitsProjet | null {
  if (ch.usage === "plat" && ch.apres) return ch.apres.nom ? faitsDeNouveaute(ch.apres, identite) : null
  if (ch.usage === "menu" && ch.apres) return ch.apres.plats.length ? faitsDArdoise(ch.apres, identite) : null
  if (ch.usage === "fermeture" && ch.apres) return faitsDeFermeture(ch.apres, identite)
  if (ch.usage === "soiree" && ch.apres) return faitsDeSoiree(ch.apres, identite, ch.avant)
  if (ch.usage === "programme" && ch.apres) return faitsDeProgramme(ch.apres, identite)
  if (ch.usage === "horaires" && ch.apres) return lignesHoraires(ch.apres).length ? faitsDeHoraires(ch.apres, identite) : null
  return null
}

// ── État ─────────────────────────────────────────────────────────────────────

/**
 * L'état affiché d'un projet, calculé — jamais saisi : un conflit d'abord, puis
 * un retrait à trancher, puis un fait à confirmer, puis une relecture.
 */
export function etatDuProjet(p: Pick<Projet, "etat" | "conflits" | "a_confirmer" | "alcool" | "relu_version" | "version">): EtatProjet {
  if (p.etat === "ecarte") return "ecarte"
  if (p.conflits.length) return "conflit"
  if (p.etat === "source_annulee") return "source_annulee"
  if ((p.a_confirmer ?? []).length) return "a_confirmer"
  if (p.alcool && p.relu_version !== p.version) return "a_relire"
  return "pret"
}

/** Les faits lus à confirmer, dits en français : « la date », « l'heure », « la date et l'heure ». */
export function ceQuIlFautConfirmer(aConfirmer: readonly string[] | null | undefined): { objet: string; lue: "lue" | "lues" } {
  const d = (aConfirmer ?? []).includes("date"), h = (aConfirmer ?? []).includes("heure")
  if (d && h) return { objet: "la date et l'heure", lue: "lues" }
  return { objet: h ? "l'heure" : "la date", lue: "lue" }
}

/**
 * P0.1 — Une photo diffusée par le Studio (story, post, vitrine) suppose que le
 * commerce en a les droits et les autorisations des personnes visibles. Le
 * gérant l'atteste pour CE média : `photo_droits` garde l'image attestée, une
 * autre photo demande une nouvelle attestation. Les justificatifs restent chez lui.
 */
export const photoAAttester = (f: Record<string, string | undefined> | null | undefined) => !!f?.photo && f.photo_droits !== f.photo
export const ATTESTATION_PHOTO = "J'ai les droits d'utiliser cette photo et les autorisations nécessaires pour ces visuels."

/** Peut-on déclarer un support publié dans cette version ? Sinon : la phrase à montrer. */
export function publicationPossible(p: Pick<Projet, "etat" | "conflits" | "a_confirmer" | "alcool" | "relu_version" | "version"> & { faits?: Record<string, string | undefined> }): { ok: true } | { ok: false; phrase: string } {
  const e = etatDuProjet(p)
  if (e === "conflit") return { ok: false, phrase: "Choisissez d'abord entre l'information de votre page et votre retouche." }
  if (e === "source_annulee") return { ok: false, phrase: "Cette annonce n'est plus sur votre page : décidez d'abord quoi annoncer." }
  if (e === "a_confirmer") { const q = ceQuIlFautConfirmer(p.a_confirmer); return { ok: false, phrase: `Confirmez d'abord ${q.objet}, ${q.lue} dans le texte de votre page.` } }
  if (e === "a_relire") return { ok: false, phrase: "Cette annonce parle d'alcool : relisez cette version et confirmez-le avant de la déclarer publiée." }
  if (photoAAttester(p.faits)) return { ok: false, phrase: "Confirmez d'abord vos droits sur la photo, ou utilisez l'annonce sans photo." }
  return { ok: true }
}

/**
 * Un fichier peut-il SORTIR (téléchargement, pack, partage) ? Seulement celui de
 * la version courante — jamais un ancien rendu servi faute du nouveau — et
 * seulement si cette version est publiable : date confirmée, alcool relu, pas de
 * conflit ni de retrait à trancher. L'aperçu, lui, reste visible dans l'éditeur
 * pour vérifier. Les routes répondent 409 avec la phrase.
 */
export function diffusionPossible(p: Pick<Projet, "etat" | "conflits" | "a_confirmer" | "alcool" | "relu_version" | "version"> & { faits?: Record<string, string | undefined> }, versionDuFichier: number): { ok: true } | { ok: false; phrase: string } {
  if (versionDuFichier !== p.version) return { ok: false, phrase: "Le visuel a changé. Ouvrez la dernière version." }
  const r = publicationPossible(p)
  return r.ok ? r : { ok: false, phrase: r.phrase.replace(" avant de la déclarer publiée", " avant de la télécharger").replace("Confirmez d'abord", "Confirmez d'abord, avant de télécharger,") }
}

export type Decision =
  | { action: "creer"; projet: Projet }
  | { action: "maj"; projet: Projet; faitsChanges: string[]; nouveauxConflits: Conflit[] }
  | { action: "ignorer"; raison: "obsolete" | "sans_effet" | "usage_non_gere" | "suppression_sans_projet" | "non_suivie" }

export function projetNeuf(args: { ch: Changement; revision: number; identite: Identite; modeleId: string; modeleVersion: number; faits: FaitsProjet }): Projet {
  const faits = { ...args.faits }
  const alcool = concerneLAlcool(...textesALire(args.ch.usage, faits))
  // La mention est d'office : aucune préférence ne la retire (P0.1, l'ancien réglage est ignoré).
  if (alcool && "mention" in faits && !faits.mention) faits.mention = MENTION_ALCOOL
  // Tout ce qui est LU dans le texte d'une soirée se confirme : la date, et l'heure
  // devinée dans la même ligne ou dans la description.
  const aConfirmer = args.ch.usage === "soiree" && args.ch.apres && args.ch.apres.certitude !== "structuree" ? ["date", ...(faits.heure ? ["heure"] : [])] : []
  const p: Projet = {
    usage: args.ch.usage,
    source_type: "page",
    source_cle: args.ch.cle,
    revision_source: args.revision,
    modele_id: args.modeleId,
    modele_version: args.modeleVersion,
    identite: args.identite,
    faits_origine: { ...args.faits },
    faits,
    conflits: [],
    alertes: [],
    retouches: {},
    version: 1,
    etat: "pret",
    a_confirmer: aConfirmer,
    alcool,
    relu_version: null,
  }
  return { ...p, etat: etatDuProjet(p) }
}

const RETIREE = "Cette annonce a été retirée de votre page."
/** A7 : le gérant ne suit plus cette annonce — sa page ne la modifie plus, et ne la recrée plus. Dit dans ses alertes. */
export const NON_SUIVIE = "Vous ne suivez plus cette annonce : les changements de votre page ne la modifient plus."
const sans = (alertes: readonly string[], debut: string) => alertes.filter(a => !a.startsWith(debut))

/**
 * Ce que fait un changement publié à un projet (existant ou non).
 * `modeleId`/`modeleVersion` ne servent qu'à la création : un projet existant
 * garde la version de modèle qui l'a produit.
 */
/**
 * Un programme dont la liste bouge (une soirée insérée, une autre retirée) :
 * chaque entrée — faits du site ET corrections faites au Studio — suit SA
 * soirée (par sa clé) jusqu'à sa nouvelle ligne. Sans ça, une insertion en
 * tête décalait les corrections sur la soirée voisine.
 */
export function programmeRealigne(p: Projet, cles: readonly string[]): Projet {
  const lignes = Array.from({ length: ENTREES_MAX }, (_, i) => i + 1)
  const ancienne = new Map(lignes.map(j => [p.faits_origine[`e${j}_cle`] ?? "", j]).filter(([c]) => c) as [string, number][])
  if (!ancienne.size) return p
  const deplacer = (src: FaitsProjet) => {
    const out: FaitsProjet = Object.fromEntries(Object.entries(src).filter(([k]) => !/^e\d+_/.test(k)))
    lignes.forEach(i => {
      const j = ancienne.get(cles[i - 1] ?? "")
      for (const c of CHAMPS_ENTREE) out[`e${i}_${c}`] = j ? src[`e${j}_${c}`] ?? "" : ""
    })
    return out
  }
  return { ...p, faits: deplacer(p.faits), faits_origine: deplacer(p.faits_origine) }
}

export function appliquerChangement(
  existant: Projet | null,
  ch: Changement,
  revision: number,
  identite: Identite,
  modele: { id: string; version: number },
): Decision {
  if (existant && existant.revision_source >= revision) return { action: "ignorer", raison: "obsolete" }
  // A7 : une annonce que le gérant ne suit plus garde sa trace, et la page n'y touche plus (ni mise à jour, ni renaissance).
  if (existant && (existant.alertes ?? []).includes(NON_SUIVIE)) return { action: "ignorer", raison: "non_suivie" }
  if (existant && ch.usage === "programme" && ch.apres) existant = programmeRealigne(existant, ch.apres.soirees.map(x => x.cle ?? ""))

  if (ch.genre === "suppression") {
    if (!existant) return { action: "ignorer", raison: "suppression_sans_projet" }
    if (existant.etat === "ecarte") return { action: "ignorer", raison: "sans_effet" }
    const phrase = ch.usage === "plat"
      ? `${RETIREE} Ce produit n'est plus sur votre carte : rien n'a été envoyé. Mettez l'annonce de côté, ou remettez le produit sur la carte.`
      : ch.usage === "programme"
      ? `${RETIREE} Plus aucune soirée de cette période n'y figure : rien n'a été envoyé.`
      : `${RETIREE} Rien n'a été envoyé : choisissez s'il faut prévenir vos clients (annulation, report) ou ne rien annoncer.`
    return {
      action: "maj", faitsChanges: [], nouveauxConflits: [],
      projet: { ...existant, revision_source: revision, etat: "source_annulee", alertes: [...new Set([...sans(existant.alertes, RETIREE), phrase])] },
    }
  }

  const nouveaux = faitsDuChangement(ch, identite)
  if (!nouveaux) return { action: "ignorer", raison: "usage_non_gere" }

  if (!existant) return { action: "creer", projet: projetNeuf({ ch, revision, identite, modeleId: modele.id, modeleVersion: modele.version, faits: nouveaux }) }

  const champs = champsDuSite(ch.usage)
  // L'ardoise d'un AUTRE jour (v534) : ses lignes remplacent celles d'hier, corrections comprises —
  // une retouche faite hier sur le plat d'hier n'est pas un désaccord avec le plat d'aujourd'hui.
  // Le titre corrigé au Studio, lui, est gardé.
  if (ch.usage === "menu" && ch.champs.includes("date")) {
    const duJour = champs.filter(c => c === "quand" || /^p\d+_/.test(c))
    existant = { ...existant, faits: { ...existant.faits, ...Object.fromEntries(duJour.map(c => [c, existant!.faits_origine[c] ?? ""])) }, conflits: existant.conflits.filter(c => !duJour.includes(c.champ)) }
  }
  const faits = { ...existant.faits }
  const conflits = existant.conflits.filter(c => !champs.includes(c.champ) || nouveaux[c.champ] === existant.faits_origine[c.champ])
  const nouveauxConflits: Conflit[] = []
  const faitsChanges: string[] = []
  for (const c of champs) {
    const ancien = existant.faits_origine[c] ?? ""
    const neuf = nouveaux[c] ?? ""
    if (neuf === ancien) continue
    const actuel = existant.faits[c] ?? ""
    const corrigeAuStudio = actuel !== ancien
    if (corrigeAuStudio && actuel !== neuf) {
      const conflit = { champ: c, studio: actuel, site: neuf }
      const i = conflits.findIndex(x => x.champ === c)
      if (i >= 0) conflits[i] = conflit; else conflits.push(conflit)
      nouveauxConflits.push(conflit)
    } else if (actuel !== neuf) {
      faits[c] = neuf
      faitsChanges.push(c)
    }
  }
  if (faitsChanges.includes("date") || faitsChanges.includes("heure")) faits.date_source = nouveaux.date_source ?? ""
  if (!faitsChanges.length && !nouveauxConflits.length && existant.etat !== "source_annulee") {
    return { action: "ignorer", raison: "sans_effet" }
  }

  // Une date de soirée qui change : lue dans un texte, ou nouvelle date d'un
  // report — elle est à confirmer avant de s'afficher comme sûre.
  let aConfirmer = [...(existant.a_confirmer ?? [])]
  if (ch.usage === "soiree" && faitsChanges.includes("date") && (ch.genre === "report" || ch.apres?.certitude !== "structuree") && !aConfirmer.includes("date")) aConfirmer.push("date")
  if (ch.usage === "soiree" && faitsChanges.includes("heure") && ch.apres?.certitude !== "structuree" && faits.heure && !aConfirmer.includes("heure")) aConfirmer.push("heure")
  let alertes = sans(existant.alertes, RETIREE)
  if (ch.usage === "soiree" && ch.genre === "annulation") alertes = [...new Set([...alertes, "Votre page indique que cette soirée est annulée : l'annonce d'annulation est prête à relire. Le rappel du jour J a été retiré."])]
  if (ch.usage === "soiree" && ch.genre === "report") alertes = [...new Set([...alertes, "Votre page indique que cette soirée est reportée. Confirmez la nouvelle date avant qu'elle s'affiche."])]

  const alcool = existant.alcool || concerneLAlcool(...textesALire(ch.usage, faits))
  if (alcool && "mention" in faits && !faits.mention) faits.mention = MENTION_ALCOOL

  const projet: Projet = {
    ...existant,
    revision_source: revision,
    identite,
    faits_origine: { ...existant.faits_origine, ...Object.fromEntries(champs.map(c => [c, nouveaux[c] ?? ""])) },
    faits,
    conflits,
    alertes,
    version: existant.version + 1,
    a_confirmer: aConfirmer,
    alcool,
    etat: "pret",
  }
  return { action: "maj", faitsChanges, nouveauxConflits, projet: { ...projet, etat: etatDuProjet(projet) } }
}

/** Trancher un conflit : garder la valeur du Studio ou reprendre celle du site. */
export function resoudreConflit(p: Projet, champ: string, choix: "studio" | "site"): Projet {
  const c = p.conflits.find(x => x.champ === champ)
  if (!c) return p
  const faits = { ...p.faits, [champ]: choix === "site" ? c.site : c.studio }
  const conflits = p.conflits.filter(x => x.champ !== champ)
  const suivant = { ...p, faits, conflits, version: p.version + 1, etat: (p.etat === "conflit" ? "pret" : p.etat) as EtatProjet }
  return { ...suivant, etat: etatDuProjet(suivant) }
}

/** Le gérant confirme un fait lu par le Studio (la date d'une soirée). */
export function confirmerFait(p: Projet, champ: string): Projet {
  const reste = (p.a_confirmer ?? []).filter(c => c !== champ)
  const suivant = { ...p, a_confirmer: reste, alertes: champ === "date" ? sans(p.alertes, "Votre page indique que cette soirée est reportée") : p.alertes }
  return { ...suivant, etat: etatDuProjet(suivant) }
}

export type DecisionRetrait = { choix: "annuler" } | { choix: "reporter"; date: string } | { choix: "ecarter" }

/**
 * Une soirée retirée de la page : le gérant dit ce qu'il en est. Annoncer une
 * annulation, annoncer un report (avec une date qu'IL donne — donc confirmée),
 * ou ne rien annoncer. Rien de tout cela ne touche la page publique.
 */
export function deciderRetrait(p: Projet, d: DecisionRetrait): Projet | null {
  if (p.etat !== "source_annulee") return null
  const alertes = sans(p.alertes, RETIREE)
  // Ne rien annoncer vaut pour toute création retirée (fermeture, horaires, programme) ;
  // annoncer une annulation ou un report n'a de sens que pour une soirée.
  if (d.choix === "ecarter") return { ...p, alertes, etat: "ecarte" }
  if (p.usage !== "soiree") return null
  if (d.choix === "reporter" && !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) return null
  const faits = d.choix === "annuler"
    ? { ...p.faits, statut: "annulee" }
    : { ...p.faits, statut: "reportee", date_initiale: p.faits.date_initiale || p.faits.date || "", date: d.date }
  const suivant: Projet = { ...p, faits, alertes, version: p.version + 1, etat: "pret", a_confirmer: (p.a_confirmer ?? []).filter(c => c !== "date") }
  return { ...suivant, etat: etatDuProjet(suivant) }
}

// ── Supports et rappels ─────────────────────────────────────────────────────

export type Support = { support: string; statut: "a_faire" | "publie" | "ecarte"; version_publiee: number | null; a_relire: boolean; echeance?: string | null }

/** Les supports suivis d'un projet, d'après ses formats activés. */
export function supportsAttendus(formats: readonly FormatId[]): string[] {
  return [...new Set(formats.map(f => SUPPORTS_PAR_FORMAT[f]))]
}

/** Après une nouvelle version : ce qui est déjà publié devient « à relire », rien n'est modifié. */
export function supportsApresVersion(supports: readonly Support[], version: number): Support[] {
  return supports.map(s => (s.statut === "publie" && (s.version_publiee ?? 0) < version ? { ...s, a_relire: true } : s))
}

/**
 * L'échéance du rappel jour J : la date de la soirée, si elle est sûre et que
 * la soirée a lieu. null = le rappel n'a rien à faire dans la file active.
 */
export function echeanceDuRappel(p: Pick<Projet, "usage" | "faits" | "a_confirmer" | "etat">): string | null {
  if (p.usage !== "soiree" || p.etat === "ecarte" || p.etat === "source_annulee") return null
  if (p.faits.statut === "annulee" || (p.a_confirmer ?? []).includes("date")) return null
  // Reportée sans nouvelle date : l'ancienne n'a plus lieu, il n'y a rien à rappeler.
  if (p.faits.statut === "reportee" && (!p.faits.date_initiale || p.faits.date_initiale === p.faits.date)) return null
  return /^\d{4}-\d{2}-\d{2}$/.test(p.faits.date ?? "") ? p.faits.date : null
}

export type LigneRappel = { projet_id: string; support: string; statut: string; echeance: string | null }
/** `auto` : le jour vient du calendrier (trois jours avant la soirée), pas d'un choix du gérant. */
export type RappelActif = { projetId: string; echeance: string; aujourdhui: boolean; auto?: true }

/**
 * La file active des rappels : à faire, datés, pas passés, et dont la soirée a
 * toujours lieu. Une soirée annulée (ou dont la date attend confirmation) en
 * sort d'elle-même.
 */
export function fileDesRappels(lignes: readonly LigneRappel[], projets: ReadonlyMap<string, Pick<Projet, "usage" | "faits" | "a_confirmer" | "etat">>, aujourdhui: string): RappelActif[] {
  return lignes
    .filter(l => l.support === "rappel" && l.statut === "a_faire" && l.echeance && l.echeance >= aujourdhui)
    .filter(l => { const p = projets.get(l.projet_id); return !!p && echeanceDuRappel(p) === l.echeance })
    .map(l => ({ projetId: l.projet_id, echeance: l.echeance!, aujourdhui: l.echeance === aujourdhui }))
    .sort((a, b) => (a.echeance < b.echeance ? -1 : a.echeance > b.echeance ? 1 : 0))
}

// ── Story d'annonce : le jour prévu par le gérant (P2.2) ─────────────────────
//
// Même colonne que le rappel (`studio_supports.echeance`, ligne « story »),
// posée par le GÉRANT et jamais par le moteur. Jour civil du commerce : pas
// d'heure, donc ni minuit ni changement d'heure ne la déplacent. Elle n'est
// active que tant que la soirée a lieu, n'est pas passée et vient après elle.

/** null si ce jour convient ; sinon la phrase qui dit pourquoi. */
export function refusDeLEcheanceDeStory(jour: string, p: Pick<Projet, "usage" | "faits" | "a_confirmer" | "etat">, aujourdhui: string): string | null {
  if (p.usage !== "soiree") return "Seule une soirée se prévoit."
  // jourDepuisIso refuse aussi un 30 février (Date.parse le reporte en mars).
  if (!jourDepuisIso(jour)) return "Choisissez une date valide."
  const soiree = echeanceDuRappel(p)
  if (!soiree) return (p.a_confirmer ?? []).includes("date") ? "Confirmez d'abord la date de la soirée." : "Cette soirée n'a plus lieu : rien à prévoir."
  if (jour < aujourdhui) return "Ce jour est passé : choisissez aujourd'hui ou plus tard."
  if (jour > soiree) return "La story d'annonce se publie avant la soirée, au plus tard le jour même."
  return null
}

/** L'échéance d'une story ENCORE valable (la soirée a pu bouger depuis), sinon null. */
export const echeanceDeStoryValable = (jour: string | null | undefined, p: Pick<Projet, "usage" | "faits" | "a_confirmer" | "etat">, aujourdhui: string): string | null =>
  jour && !refusDeLEcheanceDeStory(jour, p, aujourdhui) ? jour : null

/** v536 : combien de jours avant la soirée le calendrier demande la story d'annonce. */
export const JOURS_AVANT_LANNONCE = 3

/**
 * v536 — le jour d'annonce que donne le CALENDRIER quand le gérant n'en a pas
 * choisi : trois jours avant la soirée ; si ce jour est déjà passé, aujourd'hui
 * (la soirée approche, la story n'est pas partie). Jamais le jour même : ce
 * jour-là, c'est le rappel du jour J qui se publie. null si la soirée n'a plus
 * lieu, attend sa date, ou est passée. Rien n'est écrit en base : le jour se
 * recalcule, donc une soirée déplacée déplace son annonce.
 */
export function echeanceDAnnonceDuCalendrier(p: Pick<Projet, "usage" | "faits" | "a_confirmer" | "etat">, aujourdhui: string): string | null {
  const soiree = echeanceDuRappel(p)
  if (!soiree || !jourDepuisIso(aujourdhui) || soiree <= aujourdhui) return null
  const j = jourDecale(soiree, -JOURS_AVANT_LANNONCE)
  return !j ? null : j < aujourdhui ? aujourdhui : j
}

/**
 * La file des stories d'annonce : à faire, la plus proche d'abord. Le jour
 * choisi par le gérant fait foi tant qu'il est valable ; sinon, celui du
 * calendrier (`auto`).
 */
export function fileDesAnnonces(lignes: readonly LigneRappel[], projets: ReadonlyMap<string, Pick<Projet, "usage" | "faits" | "a_confirmer" | "etat">>, aujourdhui: string): RappelActif[] {
  return lignes
    .filter(l => l.support === "story" && l.statut === "a_faire")
    .flatMap((l): RappelActif[] => {
      const p = projets.get(l.projet_id)
      if (!p) return []
      const choisie = echeanceDeStoryValable(l.echeance, p, aujourdhui)
      if (choisie) return [{ projetId: l.projet_id, echeance: choisie, aujourdhui: choisie === aujourdhui }]
      const auto = echeanceDAnnonceDuCalendrier(p, aujourdhui)
      return auto ? [{ projetId: l.projet_id, echeance: auto, aujourdhui: auto === aujourdhui, auto: true }] : []
    })
    .sort((a, b) => (a.echeance < b.echeance ? -1 : a.echeance > b.echeance ? 1 : 0))
}

// ── Fichiers ─────────────────────────────────────────────────────────────────

const propre = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

/** Nom de fichier lisible : `annees-80-90-story-rappel-v2.png`, `programme-decembre-story-2sur3-v1.png`. */
export function nomDeFichier(base: string, format: FichierId, version: number, extension: "png" | "pdf", ecran = 1, ecrans = 1): string {
  const b = propre(base).slice(0, 50).replace(/-$/, "") || "creation"
  const suffixe = { story: "story", rappel: "story-rappel", post: "post", a4: "affiche-a4", carre: "carre", paysage: "ecran-16x9", a5: "affiche-a5", a3: "affiche-a3", chevalet: "chevalet-de-table", imp_a5: "imprimeur-a5", imp_a4: "imprimeur-a4", imp_a3: "imprimeur-a3" }[format]
  return `${b}-${suffixe}${ecrans > 1 ? `-${ecran}sur${ecrans}` : ""}-v${version}.${extension}`
}

const MOIS_FICHIER = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"]

/** La base du nom de fichier d'un projet (titre court tiré des faits). */
export function baseDuNom(p: Pick<Projet, "usage" | "faits">): string {
  if (p.usage === "fermeture") {
    const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.faits.debut ?? "")
    return d ? `fermeture-${+d[3]}-${MOIS_FICHIER[+d[2] - 1]}` : "fermeture"
  }
  if (p.usage === "soiree") {
    const statut = p.faits.statut === "annulee" ? "annulation-" : p.faits.statut === "reportee" ? "report-" : ""
    return `${statut}${p.faits.titre || "soiree"}`
  }
  if (p.usage === "programme") {
    const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.faits.periode_debut ?? "")
    if (!d) return "programme"
    return p.faits.periode_type === "semaine" ? `programme-semaine-${+d[3]}-${MOIS_FICHIER[+d[2] - 1]}` : `programme-${MOIS_FICHIER[+d[2] - 1]}`
  }
  if (p.usage === "recrutement") return `recrutement-${p.faits.titre || ""}`
  if (p.usage === "menu") return p.faits.surtitre || "menu"
  if (p.usage === "avis") return `avis-${p.faits.auteur || "client"}`
  if (p.usage === "match") return `match-${p.faits.titre || ""}`
  if (p.usage === "horaires") {
    const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.faits.date_effet ?? "")
    return d ? `horaires-${+d[3]}-${MOIS_FICHIER[+d[2] - 1]}` : "horaires"
  }
  return p.faits.titre || p.usage
}
