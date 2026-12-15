// soirees.ts — les soirées que la page annonce, lues sans deviner.
//
// Les soirées vivent aujourd'hui dans des blocs à champs plats :
//   · `timeline` (le cas du Red Fish) : e{n}_date « 19 novembre », e{n}_title,
//     e{n}_desc, e{n}_icon — du TEXTE LIBRE, sans année ni heure ;
//   · `event_program` (« Programme ») : s{n}_time « 10/12 », s{n}_title, s{n}_desc ;
//   · `event_info` : name, date, time, location, price.
// Aucune IA ici : la date est lue par motif (« 19 novembre », « 19/11 »,
// « 19/11/2026 »). Une date lue dans du texte libre reste « à confirmer » —
// le Studio ne fabrique pas d'annonce sur une date qu'il a interprétée seul.
// Ce qu'il ne sait pas lire est rendu tel quel avec la certitude « illisible ».
// Module PUR.

import { dateChezLeCommerce, fuseauDuBloc } from "@/lib/heureDuCommerce"
import { plafondDesLignes } from "@/app/dashboard/builder/shared-renderer/models/plafondDesLignes"
import { eventProgramViewModel } from "@/app/dashboard/builder/shared-renderer/models/eventProgram"

export type Certitude = "structuree" | "lue" | "illisible"
/** Ce que la PAGE dit du sort de la soirée (convention texte : « Annulé », « Reporté »). */
export type StatutSoiree = "prevue" | "annulee" | "reportee"

export type Soiree = {
  /** Identité stable, posée à la première apparition et reportée par `apparier`. */
  cle?: string
  blocId: string
  rang: number
  titre: string
  /** « AAAA-MM-JJ » quand la date est connue. */
  date: string | null
  dateTexte: string
  heure: string
  description: string
  prix: string
  lieu: string
  icone: string
  certitude: Certitude
  statut: StatutSoiree
}

const MOIS: Record<string, number> = {
  janvier: 0, janv: 0, fevrier: 1, février: 1, fevr: 1, févr: 1, mars: 2, avril: 3, avr: 3, mai: 4, juin: 5,
  juillet: 6, juil: 6, aout: 7, août: 7, septembre: 8, sept: 8, octobre: 9, oct: 9,
  novembre: 10, nov: 10, decembre: 11, décembre: 11, dec: 11, déc: 11,
}
const MOIS_MOTIF = Object.keys(MOIS).sort((a, b) => b.length - a.length).join("|")
const EN_LETTRES = new RegExp(String.raw`(\d{1,2})\s*(?:er)?\s+(${MOIS_MOTIF})\.?(?:\s+(\d{4}))?`, "i")
const EN_CHIFFRES = /\b(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?\b/
const ISO = /^(\d{4})-(\d{2})-(\d{2})/

const JOUR_MS = 86_400_000
const iso = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`

function valide(j: number, m: number, a: number): Date | null {
  const d = new Date(Date.UTC(a, m, j))
  return d.getUTCDate() === j && d.getUTCMonth() === m ? d : null
}

/**
 * Une date de soirée écrite à la main → « AAAA-MM-JJ », ou null.
 * Sans année : l'occurrence à venir, sauf si elle est passée de moins de
 * 45 jours (une soirée d'hier reste celle d'hier, pas celle de l'an prochain).
 */
export function dateDeSoiree(texte: string, aujourdhui: Date): { date: string; certitude: Certitude } | null {
  const t = (texte || "").trim()
  if (!t) return null
  const i = ISO.exec(t)
  if (i) { const d = valide(+i[3], +i[2] - 1, +i[1]); return d ? { date: iso(d), certitude: "structuree" } : null }
  let jour: number, mois: number, annee: number | null = null
  const l = EN_LETTRES.exec(t)
  if (l) {
    const m = MOIS[l[2].toLowerCase()]
    if (m === undefined) return null
    jour = +l[1]; mois = m; annee = l[3] ? +l[3] : null
  } else {
    const c = EN_CHIFFRES.exec(t)
    if (!c) return jourDeSemaineNumerote(t, aujourdhui)
    jour = +c[1]; mois = +c[2] - 1
    if (mois < 0 || mois > 11) return null
    if (c[3]) annee = c[3].length === 2 ? 2000 + +c[3] : +c[3]
  }
  if (annee !== null) { const d = valide(jour, mois, annee); return d ? { date: iso(d), certitude: "lue" } : null }
  const base = aujourdhui.getUTCFullYear()
  for (const a of [base, base + 1]) {
    const d = valide(jour, mois, a)
    if (!d || d.getTime() < aujourdhui.getTime() - 45 * JOUR_MS) continue
    // Trop loin pour être une annonce (v513) : un « 19 septembre » resté sur la page
    // en décembre est une soirée PASSÉE, pas celle de l'an prochain.
    return d.getTime() <= aujourdhui.getTime() + HORIZON_SANS_ANNEE * JOUR_MS ? { date: iso(d), certitude: "lue" } : null
  }
  return null
}

/** Sans année, personne n'annonce une soirée à plus de huit mois. */
export const HORIZON_SANS_ANNEE = 240

const JOURS_SEMAINE = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]
const JOUR_NUMEROTE = new RegExp(String.raw`(?<!\p{L})(${JOURS_SEMAINE.join("|")})\s+(\d{1,2})(?:er)?(?![\d/.h:])`, "iu")

/**
 * « Samedi 12 », sans mois (v513) : le jour de la semaine ET le quantième ne
 * tombent ensemble qu'une fois dans les deux mois qui viennent. « Samedi » seul ou
 * « tous les jeudis » ne disent pas quel jour : ils restent illisibles.
 */
function jourDeSemaineNumerote(texte: string, aujourdhui: Date): { date: string; certitude: Certitude } | null {
  const m = JOUR_NUMEROTE.exec(texte)
  if (!m) return null
  const semaine = JOURS_SEMAINE.indexOf(m[1].toLowerCase()), quantieme = +m[2]
  const depart = Date.UTC(aujourdhui.getUTCFullYear(), aujourdhui.getUTCMonth(), aujourdhui.getUTCDate())
  for (let i = -1; i <= 62; i++) {
    const d = new Date(depart + i * JOUR_MS)
    if (d.getUTCDate() === quantieme && d.getUTCDay() === semaine) return { date: iso(d), certitude: "lue" }
  }
  return null
}

const HEURE = /\b([01]?\d|2[0-3])\s?(?:h|:)\s?([0-5]\d)?\b(?:\s*[-–à]+\s*([01]?\d|2[0-3])\s?(?:h|:)\s?([0-5]\d)?)?/i

/** L'heure écrite dans un texte (« 21h », « 21h30 - 2h ») → « 21h », « 21h30 – 2h », ou "". */
export function heureDe(texte: string): string {
  const m = HEURE.exec(texte || "")
  if (!m) return ""
  const h = (a: string, b?: string) => `${+a}h${b && b !== "00" ? b : ""}`
  return m[3] ? `${h(m[1], m[2])} – ${h(m[3], m[4])}` : h(m[1], m[2])
}

const sansAccents = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

/**
 * La convention d'annulation des blocs d'événements de QRowg : il n'y a pas de
 * champ « statut », le commerçant l'ÉCRIT (« ANNULÉ », « Reporté au 12 »). On
 * ne lit que ces deux mots, entiers — « annulation gratuite » ou « reportage »
 * ne comptent pas.
 */
export function statutDe(...textes: string[]): StatutSoiree {
  const t = sansAccents(textes.join(" "))
  // « N'est pas annulée », « non reporté » : la négation dit le contraire (v513).
  if (/(?<!\b(?:pas|non|jamais)\s)\bannule(e|es|s)?\b/.test(t)) return "annulee"
  if (/(?<!\b(?:pas|non|jamais)\s)\breporte(e|es|s)?\b/.test(t)) return "reportee"
  return "prevue"
}

/**
 * Le nom de la soirée sans la mention de son sort : « ANNULÉ — Années 80 »
 * → « Années 80 ». L'affiche porte déjà l'étiquette « Annulée » ; le nom,
 * lui, reste celui que les clients connaissent (et l'identité de la soirée
 * ne change pas d'une révision à l'autre).
 */
export function titreSansStatut(titre: string): string {
  // `\b` ignore les lettres accentuées (« ANNULÉ » n'aurait pas de fin de mot) :
  // limites Unicode explicites.
  const mot = String.raw`(?<!\p{L})(?:annul|report)[ée]e?s?(?!\p{L})`
  const propre = titre
    .replace(new RegExp(String.raw`^\s*${mot}\s*[-—–:·!]*\s*`, "iu"), "")
    .replace(new RegExp(String.raw`\s*[-—–:·(]*\s*${mot}\s*\)?\s*!?\s*$`, "iu"), "")
    .trim()
  return propre || titre.trim()
}

type BlocLu = { id?: string; type: string; content: Record<string, any> | null; is_visible?: boolean | null; visible?: boolean | null; position?: number | null }
const s = (v: unknown) => (typeof v === "string" ? v.trim() : "")

/** Les soirées de la page, dans l'ordre de lecture. Les soirées passées de plus d'un jour sont écartées. */
export function soireesDeLaPage(blocs: readonly BlocLu[], now: Date): Soiree[] {
  const sorties: Soiree[] = []
  const tries = [...blocs].filter(b => b.is_visible !== false && b.visible !== false).sort((a, z) => (a.position ?? 0) - (z.position ?? 0))
  for (const b of tries) {
    const c = b.content ?? {}
    const auj = dateChezLeCommerce(now, fuseauDuBloc(c))
    // Passées de plus d'un jour, au calendrier DU COMMERCE (pas de Paris en dur).
    const limite = iso(new Date(auj.getTime() - JOUR_MS))
    const garder = (date: string | null) => !date || date >= limite
    const blocId = String(b.id ?? "")
    if (b.type === "timeline") {
      // Autant de lignes que la page en RENDA (pas un 12 recopié à la main).
      for (let n = 1; n <= plafondDesLignes("timeline"); n++) {
        const titre = s(c[`e${n}_title`]), dateTexte = s(c[`e${n}_date`])
        if (!titre && !dateTexte) continue
        const d = dateDeSoiree(dateTexte, auj)
        // Une timeline raconte souvent une HISTOIRE (« 2020 · Création ») ou le
        // déroulé d'une seule soirée (« 18h · Happy hour ») : seule une entrée
        // datée d'un jour est une soirée.
        if (!d || !garder(d.date)) continue
        const description = s(c[`e${n}_desc`])
        sorties.push({
          blocId, rang: n, titre: titreSansStatut(titre), dateTexte, date: d.date, heure: heureDe(dateTexte) || heureDe(description), description,
          prix: "", lieu: "", icone: s(c[`e${n}_icon`]), certitude: "lue", statut: statutDe(titre, dateTexte, description),
        })
      }
    } else if (b.type === "event_program") {
      // Le bloc « Programme » (v456) : s{n}_time, s{n}_title, s{n}_desc. Comme la
      // timeline, il sert aussi au déroulé d'UNE soirée (« 20h · Concert ») :
      // seule une ligne datée d'un jour est une soirée. Lu par le modèle du
      // rendu — seulement les lignes que la page AFFICHE.
      eventProgramViewModel(c).items.forEach((it, i) => {
        const titre = s(it.title), quand = s(it.time), description = s(it.desc)
        const d = dateDeSoiree(quand, auj) ?? dateDeSoiree(titre, auj)
        if (!d || !garder(d.date)) return
        sorties.push({
          blocId, rang: i + 1, titre: titreSansStatut(titre), dateTexte: quand || titre, date: d.date, heure: heureDe(quand) || heureDe(description), description,
          prix: "", lieu: "", icone: "", certitude: "lue", statut: statutDe(titre, quand, description),
        })
      })
    } else if (b.type === "event_info") {
      const titre = s(c.name), dateTexte = s(c.date)
      if (!titre && !dateTexte) continue
      const d = dateDeSoiree(dateTexte, auj)
      if (!garder(d?.date ?? null)) continue
      sorties.push({
        blocId, rang: 1, titre: titreSansStatut(titre), dateTexte, date: d?.date ?? null, heure: heureDe(s(c.time)) || s(c.time).slice(0, 20), description: "",
        prix: s(c.price), lieu: s(c.location), icone: "", certitude: d ? d.certitude : "illisible",
        statut: statutDe(titre, dateTexte, s(c.time)),
      })
    }
  }
  return sorties
}

const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  // « ANNULÉ — Soirée Années 80 » reste la soirée « Années 80 ».
  .replace(/\b(annulee?s?|reportee?s?)\b/g, " ")
  .replace(/[^a-z0-9]+/g, " ").trim()

/**
 * Reporte l'identité des soirées d'une révision à la suivante. Une soirée
 * corrigée (date ou titre) reste LA MÊME soirée : son pack s'actualise au lieu
 * d'en créer un second. Appariement, dans l'ordre : même titre dans le même
 * bloc, puis même date dans le même bloc, puis même rang dans le même bloc
 * quand titre ET date ont changé. Une nouvelle soirée reçoit une clé neuve.
 *
 * Deux garde-fous :
 *  · une soirée PASSÉE ne prête sa clé qu'à la même date — le « Quiz » de la
 *    semaine prochaine, ou une ligne de timeline réécrite, est une NOUVELLE
 *    soirée : l'annonce déjà publiée de l'ancienne n'est jamais réécrite ;
 *  · une soirée RETIRÉE récemment (`retirees`) retrouve sa clé si elle revient
 *    (même titre ou même date) : remise après une erreur, elle reprend son
 *    pack au lieu d'en créer un second. Jamais au seul rang : une autre
 *    soirée posée à la même ligne n'hérite pas de l'ancienne.
 */
export function apparier(avant: readonly Soiree[], apres: readonly Soiree[], revision: number, o: { aujourdhui?: string; retirees?: readonly Soiree[] } = {}): Soiree[] {
  const candidats = [...avant.map(a => ({ a, retiree: false })), ...(o.retirees ?? []).map(a => ({ a, retiree: true }))]
  const libres = new Set(candidats.map((_, i) => i))
  const prendre = (pred: (a: Soiree, retiree: boolean) => boolean): Soiree | null => {
    for (const i of libres) if (pred(candidats[i].a, candidats[i].retiree)) { libres.delete(i); return candidats[i].a }
    return null
  }
  const passee = (a: Soiree) => !!o.aujourdhui && !!a.date && a.date < o.aujourdhui
  const res = apres.map(x => ({ ...x }))
  const passes: ((a: Soiree, x: Soiree, retiree: boolean) => boolean)[] = [
    (a, x) => a.blocId === x.blocId && !!x.titre && norm(a.titre) === norm(x.titre) && (!passee(a) || a.date === x.date),
    (a, x) => a.blocId === x.blocId && !!x.date && a.date === x.date,
    (a, x, retiree) => !retiree && a.blocId === x.blocId && a.rang === x.rang && !passee(a),
  ]
  for (const p of passes) {
    for (const x of res) {
      if (x.cle) continue
      const a = prendre((a, retiree) => p(a, x, retiree))
      if (a?.cle) x.cle = a.cle
    }
  }
  res.forEach((x, i) => { if (!x.cle) x.cle = `soiree-${revision}-${i + 1}-${norm(x.titre).replace(/ /g, "-").slice(0, 40) || "sans-titre"}` })
  return res
}
