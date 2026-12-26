// parcours.ts — ce que le gérant voit et doit faire, décidé à UN endroit.
//
// Le gérant vient au Studio pour trois choses, dans cet ordre : lever ce qui
// bloque (une date lue à confirmer, une annonce liée à l'alcool à relire, une
// soirée retirée de sa page), récupérer ses fichiers, publier puis le dire.
// Ce module tire de l'état d'une annonce sa prochaine étape — un verbe, pas
// un statut — et l'ordre dans lequel les montrer. L'accueil et l'éditeur
// lisent les mêmes mots : ils ne peuvent plus se contredire.
// Module PUR.

import { ceQuIlFautConfirmer, LIBELLE_SUPPORT, SUPPORTS_PAR_FORMAT } from "./projets"
import type { FormatId } from "./scene"
import { jourDecale } from "./jours"

export type Ton = "success" | "warning" | "danger" | "neutral"

/** L'étiquette d'état d'une annonce, la même partout. Une annonce mise de
 *  côté le reste ; sinon, une annonce passée n'a plus d'autre état à dire. */
export function etiquetteDEtat(etat: string, aConfirmer: readonly string[] = [], o: { passee?: boolean; toutPublie?: boolean } = {}): { ton: Ton; texte: string } {
  if (o.passee && etat !== "ecarte") return { ton: "neutral", texte: "Passée" }
  // v841 : une annonce prête dont tout est publié ne se dit plus « Prête à publier » (la carte disait les deux).
  if (o.toutPublie && (etat === "pret" || !["a_confirmer", "a_relire", "conflit", "source_annulee", "ecarte"].includes(etat))) return { ton: "neutral", texte: "✓ Publiée" }
  switch (etat) {
    case "a_confirmer": {
      const d = aConfirmer.includes("date"), h = aConfirmer.includes("heure")
      return { ton: "warning", texte: d && h ? "Date et heure à vérifier" : h ? "Heure à vérifier" : "Date à vérifier" }
    }
    case "a_relire": return { ton: "warning", texte: "À relire" }
    case "conflit": return { ton: "warning", texte: "Deux textes différents : choisir" }
    case "source_annulee": return { ton: "danger", texte: "Retirée de la page" }
    case "ecarte": return { ton: "neutral", texte: "Mise de côté" }
    default: return { ton: "success", texte: "Prête à publier" } // v838 : « Prête » seul ne disait pas à quoi
  }
}

const ISO = /^\d{4}-\d{2}-\d{2}$/
const jourIso = (v: unknown) => (typeof v === "string" && ISO.test(v) ? v : null)

/**
 * Le dernier jour où une annonce sert encore : la soirée, le dernier jour de
 * fermeture (le premier, si la fin manque), la fin de la période du programme.
 * Un match retransmis passe comme une soirée, le lendemain de sa date.
 * null pour ce qui n'a pas de date (horaires, plat, cocktail, recrutement…) :
 * cela ne passe jamais. Une date illisible ne fait rien passer.
 */
export function dernierJour(usage: string, faits: Record<string, string | undefined>): string | null {
  if (usage === "soiree" || usage === "match") return jourIso(faits.date)
  if (usage === "fermeture") return jourIso(faits.fin) ?? jourIso(faits.debut)
  if (usage === "programme") return jourIso(faits.periode_fin)
  return null
}

/** Passée : son dernier jour est derrière nous (le jour même, elle sert encore — c'est le jour du rappel). */
export function estPassee(usage: string, faits: Record<string, string | undefined>, aujourdhui: string | null | undefined): boolean {
  const d = dernierJour(usage, faits)
  return !!d && !!aujourdhui && ISO.test(aujourdhui) && d < aujourdhui
}

/**
 * La frise « À venir » : les annonces datées qui ne sont pas passées, dans
 * l'ordre de leur premier jour (la soirée ; le début d'une fermeture, ou
 * aujourd'hui si elle a commencé). Ni programme (une période, pas un jour),
 * ni création mise de côté, ni date illisible. Sans « aujourd'hui » valide,
 * rien : on ne devine jamais le jour du commerce.
 */
export function aVenir<T extends { usage: string; faits: Record<string, string | undefined>; etat: string }>(creations: readonly T[], aujourdhui: string | null | undefined, max = 8): { c: T; jour: string; dans: number }[] {
  if (!aujourdhui || !ISO.test(aujourdhui)) return []
  const t0 = Date.parse(aujourdhui + "T00:00:00Z")
  return creations
    .filter(c => c.etat !== "ecarte" && (c.usage === "soiree" || c.usage === "fermeture") && !estPassee(c.usage, c.faits, aujourdhui))
    .map(c => {
      const debut = c.usage === "soiree" ? jourIso(c.faits.date) : jourIso(c.faits.debut) ?? jourIso(c.faits.fin)
      const jour = debut && debut < aujourdhui ? aujourdhui : debut
      return jour ? { c, jour, dans: Math.round((Date.parse(jour + "T00:00:00Z") - t0) / 86400000) } : null
    })
    .filter((x): x is { c: T; jour: string; dans: number } => !!x)
    .sort((a, b) => a.jour.localeCompare(b.jour))
    .slice(0, max)
}

/** « Aujourd'hui », « Demain », « Dans 3 j » : l'échéance en un coup d'œil. */
export const echeanceCourte = (dans: number) => (dans <= 0 ? "Aujourd'hui" : dans === 1 ? "Demain" : `Dans ${dans} j`)

/** L'ordre de lecture des formats : ce qu'on publie d'abord, l'imprimé en dernier. */
const ORDRE: FormatId[] = ["story", "post", "carre", "rappel", "paysage", "a4"]
export const formatsDansLOrdre = (formats: readonly FormatId[]): FormatId[] => ORDRE.filter(f => formats.includes(f))

/** Les visuels qui partent sur Instagram : eux seuls ont une légende à coller sous la publication. */
export const POUR_INSTAGRAM: readonly FormatId[] = ["story", "rappel", "post", "carre"]
/**
 * Ce que dit le partage d'un visuel (v596). Une affiche ou l'écran de la salle ne se publient pas sur Instagram :
 * « collez la légende sous la publication » y était faux, et la légende écrasait le presse-papiers pour rien.
 */
export const motsDuPartage = (f: FormatId) => POUR_INSTAGRAM.includes(f)
  ? { legende: true, reussi: "Légende copiée : collez-la sous la publication", repli: "Téléchargez l'image, puis ouvrez Instagram.", bouton: "Télécharger l'image" }
  : { legende: false, reussi: "Fichier partagé", repli: "Le partage n'a pas abouti sur cet appareil : téléchargez le fichier.", bouton: "Télécharger le fichier" }

/** Le nom d'un format pour le gérant : celui du support qu'il publie. */
export const nomDuFormat = (f: FormatId): string => LIBELLE_SUPPORT[SUPPORTS_PAR_FORMAT[f]] ?? f

/**
 * C2 — les trois temps d'un visuel, écrits en clair : 1. Préparé · 2. Téléchargé · 3. Publié.
 * `faits` : combien sont franchis, dans l'ordre (un visuel publié sans fichier récupéré ici — publié d'un autre
 * appareil — compte quand même les trois). `phrase` : pour les lecteurs d'écran.
 */
export const TEMPS_DU_VISUEL = ["Préparé", "Téléchargé", "Publié"] as const
export function tempsDuVisuel(v: { prepare: boolean; recupere: boolean; publie: boolean }): { faits: 0 | 1 | 2 | 3; phrase: string } {
  const faits = v.publie ? 3 : v.prepare && v.recupere ? 2 : v.prepare ? 1 : 0
  const phrase = faits === 3 ? "Publié" : faits === 0 ? "Étape 1 sur 3 : à préparer" : `Étape ${faits + 1} sur 3 : ${faits === 1 ? "à télécharger" : "à publier"}`
  return { faits, phrase }
}

export type Etape = {
  /** Le verbe du bouton. */
  action: string
  /** Ce qu'il y a derrière, en une phrase courte. */
  detail: string
  ton: Ton
  /** Plus petit = plus urgent. */
  rang: number
  /**
   * P1.1 : où l'éditeur s'ouvre — la décision qui bloque (« date », « alcool »,
   * « photo », « conflit », « retrait », « echec ») ou le support à publier
   * (« format:rappel », « format:story »…).
   */
  cible?: string
}

/** P1.1 : le lien qui ouvre la création SUR ce qu'il y a à faire. */
/** Le lien d'une étape de « À faire » ; `depuis=afaire` sert seulement à la mesure du raccourci. */
export const lienDEtape = (id: string, e: Pick<Etape, "cible"> | null | undefined) =>
  `/dashboard/studio/${id}?${e?.cible ? `ouvrir=${encodeURIComponent(e.cible)}&` : ""}depuis=afaire`

/** Le support à ouvrir en premier, dans l'ordre où on publie. */
const ORDRE_DE_PUBLICATION = ["story", "post", "carre", "ecran", "affiche", "rappel"] as const
const FORMAT_DU_SUPPORT: Record<string, FormatId> = { story: "story", post: "post", affiche: "a4", rappel: "rappel", carre: "carre", ecran: "paysage" }
// v849 : le geste, pas l'endroit — le calendrier disait « Publier » pour la même annonce.
const OUVRIR: Record<string, string> = { story: "Publier la story", post: "Publier le post", affiche: "Imprimer l'affiche", rappel: "Publier le rappel", carre: "Publier le post carré", ecran: "Ouvrir l'écran de la salle" }

export type CreationPourEtape = {
  etat: string
  /** P0.1 : une photo dont les droits ne sont pas encore attestés. */
  photoAAttester?: boolean
  aConfirmer?: readonly string[]
  /** Supports encore à publier (ou à relire après une nouvelle version). */
  aFaire: readonly string[]
  /** Supports déjà publiés dont le visuel est devenu ancien (la page a changé). */
  aRelire?: readonly string[]
  /** Si la date a bougé depuis la version publiée : la phrase qui le dit (« Date changée : … »). */
  changementDeDate?: string | null
  /** Fichiers de la version courante en échec. */
  echecs?: number
  /** Supports dont le fichier de la version courante est prêt (inconnu : tous comptés « à publier »). */
  prets?: readonly string[]
  /** Le rappel du jour J est à publier aujourd'hui. */
  rappelAujourdhui?: boolean
  /** P2.2 : la story d'annonce est prévue pour aujourd'hui. */
  annonceAujourdhui?: boolean
  /** v536 : ce jour vient du calendrier (la soirée est dans trois jours ou moins), pas d'un choix du gérant. */
  annonceDuCalendrier?: boolean
  /** Son dernier jour est passé (voir `estPassee`). */
  passee?: boolean
}

const supports = (n: number) => `${n} visuel${n > 1 ? "s" : ""}`
/**
 * « 2 supports à publier · 1 support à préparer » : à publier si son fichier est
 * prêt, à préparer sinon ; tous « à publier » quand on ne sait pas. Les supports
 * écartés ne sont jamais dans `aFaire`.
 */
export function combienDeSupports(aFaire: readonly string[], prets?: readonly string[]): string {
  const aPreparer = prets ? aFaire.filter(x => !prets.includes(x)).length : 0
  const aPublier = aFaire.length - aPreparer
  return [aPublier && `${supports(aPublier)} à publier`, aPreparer && `${supports(aPreparer)} à préparer`].filter(Boolean).join(" · ")
}

/**
 * La prochaine chose à faire sur une annonce, ou null s'il n'y a rien.
 * Ce qui BLOQUE passe avant ce qui reste à publier : on ne propose jamais de
 * publier une annonce dont la date n'est pas confirmée.
 */
export function prochaineEtape(c: CreationPourEtape): Etape | null {
  if (c.etat === "ecarte") return null
  // Passée : plus rien à confirmer, relire ou publier. La laisser dans « À faire »
  // y empilerait chaque soirée finie, en tête — elle n'est plus une tâche.
  if (c.passee) return null
  if (c.etat === "source_annulee") return { action: "Décider", detail: "Retirée de votre page : annoncer l'annulation, un report, ou rien.", ton: "danger", rang: 0, cible: "retrait" }
  if (c.etat === "conflit") return { action: "Choisir quel texte garder", detail: "Votre page et votre correction ne disent pas la même chose.", ton: "warning", rang: 1, cible: "conflit" }
  // UX : une raison COURTE et le geste qui la règle (« Date à vérifier » → « Vérifier la date ») ;
  // l'extrait lu dans la page et le bouton qui confirme vivent dans l'éditeur, sous les yeux du visuel.
  if (c.etat === "a_confirmer") {
    const q = ceQuIlFautConfirmer(c.aConfirmer)
    const quoi = q.objet === "l'heure" ? "Heure" : q.objet === "la date et l'heure" ? "Date et heure" : "Date"
    return { action: `Vérifier ${q.objet}`, detail: `${quoi} ${quoi === "Date et heure" ? "lues" : "lue"} sur votre page : à confirmer` /* v854 : dire POURQUOI vérifier */, ton: "warning", rang: 2, cible: "date" }
  }
  if (c.etat === "a_relire") return { action: "Relire l'annonce", detail: "Mention alcool à relire", ton: "warning", rang: 3, cible: "alcool" }
  if (c.photoAAttester) return { action: "Confirmer la photo", detail: "Droits sur la photo à confirmer", ton: "warning", rang: 3, cible: "photo" }
  if (c.echecs) return { action: c.echecs > 1 ? `Réessayer les ${c.echecs} fichiers` : "Réessayer", detail: c.echecs > 1 ? "Fichiers en échec" : "Un fichier en échec", ton: "warning", rang: 4, cible: "echec" }
  if (c.annonceAujourdhui && c.aFaire.includes("story")) return { action: "Publier la story aujourd'hui", detail: c.annonceDuCalendrier ? "La soirée approche : story d'annonce à publier" : "Story prévue aujourd'hui", ton: "success", rang: 5, cible: "format:story" }
  if (c.rappelAujourdhui && c.aFaire.includes("rappel")) return { action: OUVRIR.rappel, detail: "Rappel à publier aujourd'hui", ton: "success", rang: 5, cible: "format:rappel" }
  // Un visuel déjà diffusé est devenu ancien : la différence de date d'abord, si elle existe.
  const perime = ORDRE_DE_PUBLICATION.find(x => (c.aRelire ?? []).includes(x))
  if (perime) return { action: ouvrirLaMiseAJour(perime), detail: c.changementDeDate || "Ancien visuel publié", ton: "warning", rang: 5, cible: `format:${FORMAT_DU_SUPPORT[perime]}` }
  const premier = ORDRE_DE_PUBLICATION.find(x => c.aFaire.includes(x))
  // Cahier du 11 déc. (§3) : un nombre, pas l'inventaire des formats (le détail vit dans l'éditeur).
  if (c.aFaire.length) return { action: premier ? OUVRIR[premier] : "Ouvrir", detail: combienDeSupports(c.aFaire, c.prets), ton: "neutral", rang: 6, ...(premier ? { cible: `format:${FORMAT_DU_SUPPORT[premier]}` } : {}) }
  return null
}

// ── Écart entre deux versions (P0.2 / P1.4) ─────────────────────────────────

export type Ecart = { champ: string; libelle: string; avant: string; apres: string }

/** Les faits qui comptent pour un client, du plus grave au moins grave. */
const CHAMPS_QUI_COMPTENT: [string, string][] = [
  ["date", "Date"], ["debut", "Premier jour fermé"], ["fin", "Dernier jour fermé"], ["periode_debut", "Début du programme"], ["periode_fin", "Fin du programme"],
  ["heure", "Heure"], ["lieu", "Lieu"], ["prix", "Tarif"], ["statut", "Statut"], ["titre", "Titre"],
]
const DATES = new Set(["date", "debut", "fin", "periode_debut", "periode_fin", "heure"])

/**
 * Ce qui a changé entre la version publiée (ou vue) et la courante, dans l'ordre
 * de gravité ; « programme » si une entrée de programme a bougé ; `miseEnPage`
 * si seul l'habillage a changé. Valeurs brutes : l'affichage les met en mots.
 */
export function ecartsEntre(avant: Record<string, string | undefined> | null | undefined, apres: Record<string, string | undefined>): { ecarts: Ecart[]; programme: boolean; date: boolean } {
  if (!avant) return { ecarts: [], programme: false, date: false }
  const ecarts = CHAMPS_QUI_COMPTENT
    .filter(([c]) => (avant[c] ?? "") !== (apres[c] ?? ""))
    .map(([c, l]) => ({ champ: c, libelle: l, avant: avant[c] ?? "", apres: apres[c] ?? "" }))
  const cles = new Set([...Object.keys(avant), ...Object.keys(apres)].filter(k => /^e\d+_/.test(k) || k === "nombre"))
  const programme = [...cles].some(k => (avant[k] ?? "") !== (apres[k] ?? ""))
  return { ecarts, programme, date: ecarts.some(e => DATES.has(e.champ)) }
}

/** La phrase d'une déclaration « publié » refusée parce que la version a changé. */
export const phraseVersionPerimee = (dateChangee: boolean) => dateChangee ? "La date a changé. Ouvrez la dernière version." : "Le visuel a changé. Ouvrez la dernière version."

// ── Confirmer ce qui a été lu (P1.3) ────────────────────────────────────────

/** « 21h », « 21:30 », « 21 h 30 » → « 21 h » / « 21 h 30 » ; sinon le texte tel quel. */
export function heureEcrite(h: string | undefined): string {
  const m = /^\s*(\d{1,2})\s*(?:h|:)\s*(\d{2})?\s*$/i.exec(h ?? "")
  if (!m) return (h ?? "").trim()
  return `${+m[1]} h${m[2] && m[2] !== "00" ? ` ${m[2]}` : ""}`
}

/**
 * Le bouton qui confirme dit CE qu'il confirme : « Confirmer le 11 décembre à 21 h ».
 * Sans date lisible, retombe sur l'objet (« Confirmer l'heure »).
 */
export function libelleDeConfirmation(aConfirmer: readonly string[] | null | undefined, faits: { date?: string; heure?: string }, jourEcrit: (iso: string, avecJour?: boolean) => string): string {
  const d = (aConfirmer ?? []).includes("date"), h = (aConfirmer ?? []).includes("heure")
  const jour = faits.date ? jourEcrit(faits.date, false) : ""
  const heure = heureEcrite(faits.heure)
  if (d && jour) return `Confirmer le ${jour}${heure ? ` à ${heure}` : ""}`
  if (h && heure) return `Confirmer ${heure}`
  return d && h ? "Confirmer la date et l'heure" : h ? "Confirmer l'heure" : "Confirmer la date"
}

// ── Ce qui a changé depuis la publication (P1.4) ────────────────────────────

const AVANT_APRES: Record<string, [string, string]> = {
  date: ["Date publiée", "Nouvelle date"], debut: ["Premier jour publié", "Nouveau premier jour"], fin: ["Dernier jour publié", "Nouveau dernier jour"],
  heure: ["Heure publiée", "Nouvelle heure"], lieu: ["Lieu publié", "Nouveau lieu"], prix: ["Tarif publié", "Nouveau tarif"], titre: ["Titre publié", "Nouveau titre"],
}
const JOURS_ISO = new Set(["date", "debut", "fin"])

/**
 * « Date publiée : 12 déc. · Nouvelle date : 19 déc. » — deux écarts au plus,
 * les plus graves ; le statut se dit ailleurs (alerte d'annulation, de report).
 */
export function resumeDesEcarts(e: { ecarts: readonly Ecart[]; programme: boolean }, jour: (iso: string) => string): string[] {
  const lignes = e.ecarts.filter(x => AVANT_APRES[x.champ]).slice(0, 2).map(x => {
    const [a, n] = AVANT_APRES[x.champ]
    const v = (t: string) => !t ? "aucun" : JOURS_ISO.has(x.champ) ? (jour(t) || t) : x.champ === "heure" ? heureEcrite(t) : t
    return `${a} : ${v(x.avant)} · ${n} : ${v(x.apres)}`
  })
  if (!lignes.length && e.programme) lignes.push("Les soirées du programme ont changé depuis la publication.")
  return lignes
}

/**
 * Pour « À faire » : la différence de date (ou d'heure) entre la version publiée et la
 * courante, en une ligne courte — « Date changée : sam. 12 déc. → sam. 19 déc. ». null sinon.
 */
export function changementDeDate(avant: Record<string, string | undefined> | null | undefined, apres: Record<string, string | undefined>, jour: (iso: string) => string): string | null {
  // Le premier écart qui se DIT : deux côtés renseignés, et différents une fois écrits
  // (« 21h » → « 21:00 » n'est pas un changement d'heure ; un côté vide ne cache pas l'écart suivant).
  for (const e of ecartsEntre(avant, apres).ecarts) {
    if (e.champ === "statut" || !DATES.has(e.champ) || !e.avant || !e.apres) continue
    const [a, b] = e.champ === "heure" ? [heureEcrite(e.avant), heureEcrite(e.apres)] : [jour(e.avant) || e.avant, jour(e.apres) || e.apres]
    if (a !== b) return `${e.champ === "heure" ? "Heure" : "Date"} changée : ${a} → ${b}`
  }
  return null
}

const MISE_A_JOUR: Record<string, string> = { story: "Ouvrir la story mise à jour", rappel: "Ouvrir le rappel mis à jour", post: "Ouvrir le post mis à jour", affiche: "Ouvrir l'affiche mise à jour", carre: "Ouvrir le post carré mis à jour", ecran: "Ouvrir l'écran de la salle mis à jour" }
export const ouvrirLaMiseAJour = (support: string) => MISE_A_JOUR[support] ?? "Ouvrir la version mise à jour"

// ── P2 : la semaine, l'échéance de l'annonce, le dernier brouillon ─────────

const pluriel = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`

/**
 * « Cette semaine · 2 soirées, 1 story à publier » — les 7 prochains jours.
 * null s'il n'y a rien : on ne remplit pas l'écran d'un zéro.
 */
export function resumeDeLaSemaine<T extends { usage: string; faits: Record<string, string | undefined>; etat: string; aFaire: readonly string[] }>(creations: readonly T[], aujourdhui: string | null | undefined): string | null {
  const semaine = aVenir(creations, aujourdhui, 50).filter(x => x.dans <= 6)
  if (!semaine.length) return null
  const soirees = semaine.filter(x => x.c.usage === "soiree").length
  const fermetures = semaine.filter(x => x.c.usage === "fermeture").length
  // v849 : des ANNONCES, comme la liste « À faire » dessous (« 5 visuels » ne se retrouvait nulle part à l'écran).
  // v854 : une annonce qui attend une vérification n'est pas « à publier » (le résumé contredisait la liste dessous).
  const aVerifier = semaine.filter(x => ["a_confirmer", "a_relire", "conflit", "source_annulee"].includes(x.c.etat)).length
  const aPublier = semaine.filter(x => x.c.aFaire.length && !["a_confirmer", "a_relire", "conflit", "source_annulee"].includes(x.c.etat)).length
  const quoi = [soirees && pluriel(soirees, "soirée", "soirées"), fermetures && pluriel(fermetures, "fermeture", "fermetures")].filter(Boolean)
  const parties = [quoi.join(", "), aVerifier ? `${pluriel(aVerifier, "annonce", "annonces")} à vérifier` : "", aPublier ? `${pluriel(aPublier, "annonce", "annonces")} à publier` : ""].filter(Boolean)
  return parties.length ? `Cette semaine · ${parties.join(" · ")}` : null
}

/**
 * Le jour où publier la story d'ANNONCE : 3 jours avant la soirée (assez tôt
 * pour qu'on s'organise), jamais avant aujourd'hui, jamais après la soirée.
 */
export function echeanceDeLAnnonce(date: string | undefined, aujourdhui: string | null | undefined, avance = 3): string | null {
  if (!date || !ISO.test(date) || !aujourdhui || !ISO.test(aujourdhui) || date < aujourdhui) return null
  const j = jourDecale(date, -avance)
  if (!j) return null
  return j < aujourdhui ? aujourdhui : j
}

/**
 * Le dernier brouillon à reprendre pour une annonce écrite à la main : la
 * création la plus récente du même usage, ses seuls champs éditables (jamais
 * la date : une nouvelle annonce a sa propre date).
 */
export function dernierBrouillon<T extends { usage: string; faits: Record<string, string | undefined>; majLe: string; sourceType?: string; pageId?: string | null; etat?: string }>(creations: readonly T[], usage: string, champs: readonly string[], pageId?: string | null): Record<string, string> | null {
  // Sur la page choisie (chaque établissement a ses formules), jamais une annonce mise de côté.
  const c = [...creations].filter(x => x.usage === usage && x.etat !== "ecarte" && (pageId === undefined || (x.pageId ?? null) === (pageId || null))).sort((a, b) => b.majLe.localeCompare(a.majLe))[0]
  if (!c) return null
  const SANS = new Set(["date", "debut", "fin", "heure", "reouverture", "mention"])
  const repris = Object.fromEntries(champs.filter(k => !SANS.has(k) && (c.faits[k] ?? "").trim()).map(k => [k, c.faits[k]!]))
  return Object.keys(repris).length ? repris : null
}

// ── Le geste qui débloque les fichiers (cahier du 11 déc., §1) ──────────────

/** Ce qui ferme les fichiers d'une annonce, et le geste qui le règle dans l'éditeur. */
export type Blocage = { cible: "retrait" | "conflit" | "date" | "alcool" | "photo"; action: string }

/**
 * Le PREMIER point qui ferme les fichiers, dans l'ordre où « À faire » les
 * présente ; `null` s'il n'y en a pas. Un bouton « Vérifier la date » remplace
 * ainsi « Réglez d'abord… en haut » : il mène au point, et le point réglé, au suivant.
 */
export function blocageDeLaCreation(c: { etat: string; aConfirmer?: readonly string[]; version: number; photoAAttester?: boolean; usage?: string }): Blocage | null {
  if (c.etat === "source_annulee") return { cible: "retrait", action: c.usage === "soiree" ? "Décider pour cette soirée" : "Décider" }
  if (c.etat === "conflit") return { cible: "conflit", action: "Choisir quel texte garder" }
  if (c.etat === "a_confirmer") return { cible: "date", action: `Vérifier ${ceQuIlFautConfirmer(c.aConfirmer ?? []).objet}` }
  if (c.etat === "a_relire") return { cible: "alcool", action: `Relire la version ${c.version}` }
  if (c.photoAAttester) return { cible: "photo", action: "Confirmer la photo" }
  return null
}

/**
 * Ce que l'aperçu de « Créer » montre (v606). Tant que rien n'est écrit, l'exemple entier : on voit le style.
 * Dès qu'on écrit, un champ FACULTATIF laissé vide disparaît de l'aperçu, comme il sera absent du fichier —
 * avant, « Entrée libre » restait à l'image et manquait au téléchargement. Un champ obligatoire encore vide garde
 * son exemple : il faudra de toute façon le remplir.
 */
export function saisiePourLApercu(faits: Record<string, string>, champs: readonly { id: string; facultatif?: boolean }[]): { saisie: Record<string, string>; commence: boolean } {
  const ecrit = (id: string) => !!(faits[id] ?? "").trim()
  const commence = champs.some(c => ecrit(c.id))
  const saisie: Record<string, string> = {}
  if (commence) for (const c of champs) if (c.facultatif && !ecrit(c.id)) saisie[c.id] = ""
  for (const [k, v] of Object.entries(faits)) if (v.trim()) saisie[k] = v
  return { saisie, commence }
}
