// soirees.ts — les soirées que la page annonce, lues sans deviner.
//
// Les soirées vivent aujourd'hui dans des blocs à champs plats :
//   · `timeline` (le cas du Red Fish) : e{n}_date « 19 novembre », e{n}_title,
//     e{n}_desc, e{n}_icon — du TEXTE LIBRE, sans année ni heure ;
//   · `event_info` : name, date, time, location, price.
// Aucune IA ici : la date est lue par motif (« 19 novembre », « 19/11 »,
// « 19/11/2026 »). Une date lue dans du texte libre reste « à confirmer » —
// le Studio ne fabrique pas d'annonce sur une date qu'il a interprétée seul.
// Ce qu'il ne sait pas lire est rendu tel quel avec la certitude « illisible ».
// Module PUR.

import { dateChezLeCommerce, fuseauDuBloc } from "@/lib/heureDuCommerce"

export type Certitude = "structuree" | "lue" | "illisible"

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
    if (!c) return null
    jour = +c[1]; mois = +c[2] - 1
    if (mois < 0 || mois > 11) return null
    if (c[3]) annee = c[3].length === 2 ? 2000 + +c[3] : +c[3]
  }
  if (annee !== null) { const d = valide(jour, mois, annee); return d ? { date: iso(d), certitude: "lue" } : null }
  const base = aujourdhui.getUTCFullYear()
  for (const a of [base, base + 1]) {
    const d = valide(jour, mois, a)
    if (d && d.getTime() >= aujourdhui.getTime() - 45 * JOUR_MS) return { date: iso(d), certitude: "lue" }
  }
  return null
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
    const blocId = String(b.id ?? "")
    if (b.type === "timeline") {
      for (let n = 1; n <= 12; n++) {
        const titre = s(c[`e${n}_title`]), dateTexte = s(c[`e${n}_date`])
        if (!titre && !dateTexte) continue
        const d = dateDeSoiree(dateTexte, auj)
        sorties.push({
          blocId, rang: n, titre, dateTexte, date: d?.date ?? null, heure: "", description: s(c[`e${n}_desc`]),
          prix: "", lieu: "", icone: s(c[`e${n}_icon`]), certitude: d ? "lue" : "illisible",
        })
      }
    } else if (b.type === "event_info") {
      const titre = s(c.name), dateTexte = s(c.date)
      if (!titre && !dateTexte) continue
      const d = dateDeSoiree(dateTexte, auj)
      sorties.push({
        blocId, rang: 1, titre, dateTexte, date: d?.date ?? null, heure: s(c.time), description: "",
        prix: s(c.price), lieu: s(c.location), icone: "", certitude: d ? d.certitude : "illisible",
      })
    }
  }
  const limite = iso(new Date(dateChezLeCommerce(now, "Europe/Paris").getTime() - JOUR_MS))
  return sorties.filter(x => !x.date || x.date >= limite)
}

const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()

/**
 * Reporte l'identité des soirées d'une révision à la suivante. Une soirée
 * corrigée (date ou titre) reste LA MÊME soirée : son pack s'actualise au lieu
 * d'en créer un second. Appariement, dans l'ordre : même titre dans le même
 * bloc, puis même date dans le même bloc, puis même rang dans le même bloc
 * quand titre ET date ont changé. Une nouvelle soirée reçoit une clé neuve.
 */
export function apparier(avant: readonly Soiree[], apres: readonly Soiree[], revision: number): Soiree[] {
  const libres = new Set(avant.map((_, i) => i))
  const prendre = (pred: (a: Soiree) => boolean): Soiree | null => {
    for (const i of libres) if (pred(avant[i])) { libres.delete(i); return avant[i] }
    return null
  }
  const res = apres.map(x => ({ ...x }))
  const passes: ((a: Soiree, x: Soiree) => boolean)[] = [
    (a, x) => a.blocId === x.blocId && !!x.titre && norm(a.titre) === norm(x.titre),
    (a, x) => a.blocId === x.blocId && !!x.date && a.date === x.date,
    (a, x) => a.blocId === x.blocId && a.rang === x.rang,
  ]
  for (const p of passes) {
    for (const x of res) {
      if (x.cle) continue
      const a = prendre(a => p(a, x))
      if (a?.cle) x.cle = a.cle
    }
  }
  res.forEach((x, i) => { if (!x.cle) x.cle = `soiree-${revision}-${i + 1}-${norm(x.titre).replace(/ /g, "-").slice(0, 40) || "sans-titre"}` })
  return res
}
