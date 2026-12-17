// changements.ts — ce qu'une publication change POUR LES CLIENTS.
//
// Entrée : les faits de la révision traitée précédemment, et ceux de la page
// telle qu'elle vient d'être publiée. Sortie : les faits « identifiés » (chaque
// fermeture, chaque soirée garde sa clé d'une révision à l'autre) et la liste
// des changements qui méritent une création.
//
// Règles :
//  · première observation d'une page (aucune révision connue) : on enregistre
//    l'état, on ne produit RIEN — sinon l'activation du Studio inonderait le
//    commerçant d'annonces sur ce qu'il a publié il y a des semaines ;
//  · même dates, texte retouché (ponctuation, majuscule) : rien ;
//  · une fermeture dont les dates changent reste LA MÊME fermeture (la
//    correction actualise le pack au lieu d'en créer un second) ;
//  · une soirée que la page dit « annulée » ou « reportée » (convention texte
//    des blocs d'événements) change de GENRE : annulation, report ;
//  · une soirée qui DISPARAÎT de la page n'est jamais une annulation : elle
//    peut avoir été déplacée, ou retirée par erreur (`ambigu`) — le gérant
//    tranche avant toute annonce ;
//  · plusieurs soirées touchées dans une même période → un PROGRAMME de la
//    période (semaine ou mois selon l'étalement), en plus des packs par soirée.
// Module PUR.

import { isoDuJour, type FaitsArdoise, type FaitsFermeture, type FaitsHoraires, type FaitsPublies } from "./faits"
import { comparerCarte, type PlatDeCarte } from "./nouveautes"
import { apparier, type Soiree } from "./soirees"
import { empreinteDesHoraires, empreinteDuJour } from "./horaires"

/**
 * `plat`, `cocktail`, `recrutement`, et les sept annonces de la v529 (`promo` … `annonce`) :
 * créations à la demande (aucune source structurée sur la page). `menu` est les deux (v534) :
 * écrit à la main, ou tiré de l'ardoise du jour de la page (clé `ardoise`). En base, `studio_projets.usage`
 * est un texte libre : un usage de plus ne demande aucune migration.
 */
export type Usage = "fermeture" | "horaires" | "soiree" | "programme" | "plat" | "cocktail" | "recrutement"
  | "promo" | "menu" | "match" | "avis" | "concours" | "privatisation" | "annonce"
export type Genre = "ajout" | "modification" | "suppression" | "annulation" | "report"

/** La période couverte par un programme : FIXÉE à sa création (sa clé n'en change plus). */
export type Periode = { type: "semaine" | "mois"; debut: string; fin: string }
export type FaitsProgramme = { periode: Periode; soirees: Soiree[] }

/**
 * `declenche` : la décision prise à la publication, inscrite dans la tâche —
 * « preparer » (automatique) ou « proposer » (attend le gérant). Absente des
 * tâches antérieures : elles valent « preparer », comme avant.
 */
export type Changement = { declenche?: "preparer" | "proposer" } & (
  | { usage: "fermeture"; cle: string; genre: Genre; avant: FaitsFermeture | null; apres: FaitsFermeture | null; champs: string[] }
  | { usage: "horaires"; cle: string; genre: Genre; avant: FaitsHoraires | null; apres: FaitsHoraires | null; champs: string[] }
  | { usage: "soiree"; cle: string; genre: Genre; avant: Soiree | null; apres: Soiree | null; champs: string[]; ambigu?: boolean }
  | { usage: "programme"; cle: string; genre: Genre; avant: null; apres: FaitsProgramme | null; champs: string[] }
  | { usage: "menu"; cle: string; genre: Genre; avant: FaitsArdoise | null; apres: FaitsArdoise | null; champs: string[] }
  // v537 : un produit de la carte — ajouté (une nouveauté), modifié ou retiré (l'annonce déjà faite suit).
  | { usage: "plat"; cle: string; genre: Genre; avant: PlatDeCarte | null; apres: PlatDeCarte | null; champs: string[] })

export type Comparaison = { faits: FaitsPublies; changements: Changement[]; premiere: boolean }

const JOUR_MS = 86_400_000
const ms = (iso: string) => Date.parse(`${iso}T00:00:00Z`)
// Calcul de CALENDRIER (minuit UTC du jour local), jamais un instant découpé.
const iso = (t: number) => isoDuJour(new Date(t))

/** Deux fermetures sont-elles la même ? Oui si leurs périodes se touchent ou se suivent de près. */
function memeFermeture(a: FaitsFermeture, b: FaitsFermeture, aujourdhui: string): boolean {
  // Une fermeture TERMINÉE n'est plus corrigée : la suivante (Noël puis Nouvel An) est une autre annonce.
  if (a.fin < aujourdhui) return false
  return ms(b.debut) <= ms(a.fin) + 7 * JOUR_MS && ms(a.debut) <= ms(b.fin) + 7 * JOUR_MS
}

function champsModifies<T extends Record<string, any>>(a: T, b: T, champs: (keyof T)[]): string[] {
  return champs.filter(k => JSON.stringify(a[k] ?? null) !== JSON.stringify(b[k] ?? null)) as string[]
}

function comparerFermeture(avant: FaitsFermeture | null, apres: FaitsFermeture | null, revision: number, aujourdhui: string): { fermeture: FaitsFermeture | null; changements: Changement[] } {
  if (!avant && !apres) return { fermeture: null, changements: [] }
  if (avant && !apres) return { fermeture: null, changements: [{ usage: "fermeture", cle: avant.cle!, genre: "suppression", avant, apres: null, champs: [] }] }
  const nouvelle = { ...apres! }
  if (avant && memeFermeture(avant, nouvelle, aujourdhui)) {
    nouvelle.cle = avant.cle
    const champs = champsModifies(avant, nouvelle, ["debut", "fin", "reouverture"])
    return { fermeture: nouvelle, changements: champs.length ? [{ usage: "fermeture", cle: nouvelle.cle!, genre: "modification", avant, apres: nouvelle, champs }] : [] }
  }
  nouvelle.cle = `fermeture-${nouvelle.debut}-r${revision}`
  const changements: Changement[] = [{ usage: "fermeture", cle: nouvelle.cle, genre: "ajout", avant: null, apres: nouvelle, champs: ["debut", "fin", "reouverture"] }]
  if (avant) changements.unshift({ usage: "fermeture", cle: avant.cle!, genre: "suppression", avant, apres: null, champs: [] })
  return { fermeture: nouvelle, changements }
}

/** Des horaires dont les PLAGES changent (« 18h-23h » → « 18h – 23h » n'est pas un changement). */
export function comparerHoraires(avant: FaitsHoraires | null, apres: FaitsHoraires | null): Changement[] {
  const cle = "horaires"
  if (empreinteDesHoraires(avant) === empreinteDesHoraires(apres)) return []
  if (!apres) return [{ usage: "horaires", cle, genre: "suppression", avant, apres: null, champs: [] }]
  const champs = apres.jours.filter((j, i) => empreinteDuJour(avant?.jours[i]?.texte ?? "") !== empreinteDuJour(j.texte)).map(j => `jour${j.jour}`)
  return [{ usage: "horaires", cle, genre: avant ? "modification" : "ajout", avant, apres, champs }]
}

const memeTexte = (a: unknown, b: unknown) => { const x = signature(a), y = signature(b); return x === y }

/** L'identité de l'ardoise dans le Studio : UNE annonce « Menu du jour » par page, réécrite chaque jour. */
export const CLE_ARDOISE = "ardoise"

/** Ce que l'ardoise dit aux clients : son jour, son titre, ses plats et leurs prix (ponctuation et casse à part). */
export function empreinteDeLArdoise(a: FaitsArdoise | null | undefined): string {
  if (!a || !a.plats.length) return ""
  return [a.permanente ? "permanente" : a.date, signature(a.titre), ...a.plats.map(p => `${signature(p.nom)}=${signature(p.prix)}`)].join("|")
}

/**
 * L'ardoise du jour : écrite, réécrite ou datée d'un autre jour, elle propose
 * l'annonce « Menu du jour ». Une ardoise qui disparaît (celle d'hier, que la
 * page ne montre plus) n'est PAS un changement : rien à dire aux clients.
 */
export function comparerArdoise(avant: FaitsArdoise | null, apres: FaitsArdoise | null): Changement[] {
  if (!apres || empreinteDeLArdoise(avant) === empreinteDeLArdoise(apres)) return []
  const champs = [...(avant && (avant.permanente ? "" : avant.date) === (apres.permanente ? "" : apres.date) ? [] : ["date"]),
    ...(avant && memeTexte(avant.titre, apres.titre) ? [] : ["titre"]),
    ...(avant && empreinteDeLArdoise({ ...avant, date: "", titre: "" }) === empreinteDeLArdoise({ ...apres, date: "", titre: "" }) ? [] : ["plats"])]
  return [{ usage: "menu", cle: CLE_ARDOISE, genre: avant ? "modification" : "ajout", avant, apres, champs }]
}

/** Les champs d'une soirée qui comptent pour les clients (l'icône, l'ordre ne comptent pas). */
export const CHAMPS_SOIREE = ["titre", "date", "heure", "description", "prix", "lieu", "statut"] as const

/** Deux textes qui ne diffèrent que par la ponctuation, la casse ou les espaces disent la même chose. */
const signature = (v: unknown) => String(v ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9€]+/g, "")

/** Combien de soirées retirées le Studio garde en mémoire (pour les reconnaître si elles reviennent). */
export const RETIREES_MAX = 20

function comparerSoirees(avant: readonly Soiree[], apres: readonly Soiree[], revision: number, aujourdhui: string, retireesAvant: readonly Soiree[]): { soirees: Soiree[]; changements: Changement[]; retirees: Soiree[] } {
  const soirees = apparier(avant, apres, revision, { aujourdhui, retirees: retireesAvant })
  const changements: Changement[] = []
  const parCle = new Map(avant.map(s => [s.cle, s]))
  const retireesParCle = new Map(retireesAvant.map(s => [s.cle, s]))
  for (const s of soirees) {
    // Une soirée retirée qui revient : son pack (« retiré de la page ») est repris.
    if (!parCle.has(s.cle) && retireesParCle.has(s.cle)) {
      retireesParCle.delete(s.cle)
      if (s.statut !== "annulee") changements.push({ usage: "soiree", cle: s.cle!, genre: "ajout", avant: null, apres: s, champs: [...CHAMPS_SOIREE] })
      continue
    }
    const a = parCle.get(s.cle)
    // Une soirée qui apparaît déjà annulée n'a jamais été annoncée : rien à dire.
    if (!a) { if (s.statut !== "annulee") changements.push({ usage: "soiree", cle: s.cle!, genre: "ajout", avant: null, apres: s, champs: [...CHAMPS_SOIREE] }); continue }
    parCle.delete(s.cle)
    const champs = CHAMPS_SOIREE.filter(k => (k === "date" || k === "statut" ? (a[k] ?? null) !== (s[k] ?? null) : signature(a[k]) !== signature(s[k])))
    if (!champs.length) continue
    const genre: Genre = champs.includes("statut") && s.statut === "annulee" ? "annulation"
      : champs.includes("statut") && s.statut === "reportee" ? "report"
      : "modification"
    changements.push({ usage: "soiree", cle: s.cle!, genre, avant: a, apres: s, champs: [...champs] })
  }
  // Une soirée disparue : passée (fin de vie normale) ou retirée. Seule la
  // seconde est un changement, et elle reste AMBIGUË (annulée ? déplacée hors
  // de la page ? erreur ?) : le gérant tranche avant toute annonce.
  for (const a of parCle.values()) changements.push({ usage: "soiree", cle: a.cle!, genre: "suppression", avant: a, apres: null, champs: [], ambigu: true })
  // Mémoire des retirées : celles d'aujourd'hui, plus les anciennes pas revenues, tant qu'elles sont à venir.
  const retirees = [...parCle.values(), ...retireesParCle.values()].filter(s => s.date && s.date >= aujourdhui).slice(0, RETIREES_MAX)
  return { soirees, changements, retirees }
}

// ── Programmes ──────────────────────────────────────────────────────────────

const lundi = (d: string) => { const t = ms(d); const j = new Date(t).getUTCDay(); return iso(t - ((j + 6) % 7) * JOUR_MS) }
const finDuMois = (d: string) => { const x = new Date(ms(d)); return iso(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)) }

/** Les soirées d'une période, dans l'ordre du calendrier (annulées comprises : le programme les montre barrées). */
export function soireesDeLaPeriode(p: Periode, soirees: readonly Soiree[]): Soiree[] {
  return soirees.filter(s => s.date && s.date >= p.debut && s.date <= p.fin)
    .sort((a, b) => (a.date! < b.date! ? -1 : a.date! > b.date! ? 1 : a.rang - b.rang))
}

/** La période d'un programme : la semaine quand tout tient en sept jours, sinon le mois. */
export function periodePour(dates: readonly string[]): Periode {
  const tri = [...dates].sort()
  const premier = tri[0], dernier = tri[tri.length - 1]
  if (ms(dernier) - ms(premier) <= 6 * JOUR_MS && lundi(premier) === lundi(dernier)) {
    const debut = lundi(premier)
    return { type: "semaine", debut, fin: iso(ms(debut) + 6 * JOUR_MS) }
  }
  const debut = `${premier.slice(0, 7)}-01`
  return { type: "mois", debut, fin: finDuMois(debut) }
}

export const cleDeProgramme = (p: Periode) => `programme-${p.type}-${p.debut}`

const datesTouchees = (chs: readonly Changement[]) =>
  chs.flatMap(c => (c.usage === "soiree" ? [c.avant?.date, c.apres?.date] : [])).filter((d): d is string => !!d)

/**
 * Un NOUVEAU programme : quand une publication touche au moins deux soirées à
 * venir d'un même mois, et que ce mois en compte au moins deux.
 */
function nouveauxProgrammes(soirees: readonly Soiree[], chs: readonly Changement[], aujourdhui: string): Changement[] {
  const parMois = new Map<string, number>()
  for (const c of chs) {
    if (c.usage !== "soiree" || c.genre === "suppression") continue
    const d = c.apres?.date
    if (d && d >= aujourdhui) parMois.set(d.slice(0, 7), (parMois.get(d.slice(0, 7)) ?? 0) + 1)
  }
  const sorties: Changement[] = []
  for (const [mois, n] of parMois) {
    if (n < 2) continue
    const duMois = soirees.filter(s => s.date && s.date.slice(0, 7) === mois && s.date >= aujourdhui && s.statut !== "annulee")
    if (duMois.length < 2) continue
    const periode = periodePour(duMois.map(s => s.date!))
    sorties.push({ usage: "programme", cle: cleDeProgramme(periode), genre: "ajout", avant: null, apres: { periode, soirees: soireesDeLaPeriode(periode, soirees) }, champs: [] })
  }
  return sorties
}

/**
 * Les programmes DÉJÀ CRÉÉS que cette publication concerne : une soirée de
 * leur période a été ajoutée, corrigée, annulée, reportée ou retirée. Leur
 * période ne bouge pas ; leur liste est recalculée depuis la page. Un
 * programme vidé de ses soirées est marqué retiré (jamais supprimé).
 */
export function programmesAActualiser(existants: readonly { cle: string; periode: Periode }[], soirees: readonly Soiree[], chs: readonly Changement[]): Changement[] {
  const dates = datesTouchees(chs)
  return existants
    .filter(p => dates.some(d => d >= p.periode.debut && d <= p.periode.fin))
    .map(p => {
      const liste = soireesDeLaPeriode(p.periode, soirees)
      return liste.length
        ? { usage: "programme" as const, cle: p.cle, genre: "modification" as const, avant: null, apres: { periode: p.periode, soirees: liste }, champs: [] }
        : { usage: "programme" as const, cle: p.cle, genre: "suppression" as const, avant: null, apres: null, champs: [] }
    })
}

/** Réunit nouveaux programmes et programmes existants, sans doublon de clé (l'existant l'emporte). */
export function programmesDeLaRevision(existants: readonly { cle: string; periode: Periode }[], soirees: readonly Soiree[], chs: readonly Changement[], aujourdhui: string): Changement[] {
  const actualises = programmesAActualiser(existants, soirees, chs)
  const cles = new Set([...existants.map(p => p.cle), ...actualises.map(p => p.cle)])
  return [...actualises, ...nouveauxProgrammes(soirees, chs, aujourdhui).filter(p => !cles.has(p.cle))]
}

/** v536 : à partir de combien de jours avant le 1er le programme du mois suivant se prépare. */
export const JOURS_AVANT_LE_MOIS = 7

/**
 * v536 — le programme du MOIS SUIVANT, décidé par le calendrier et non par une
 * publication : dans les sept derniers jours du mois, si la page annonce au
 * moins deux soirées (pas annulées) pour le mois qui vient et qu'aucun
 * programme ne les couvre déjà toutes (le même mois, ou une semaine qui les
 * contient). null sinon. `aujourdhui` est le jour civil DU COMMERCE.
 */
export function programmeDuMoisSuivant(soirees: readonly Soiree[], existants: readonly { cle: string; periode: Periode }[], aujourdhui: string): Changement | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(aujourdhui)
  if (!m) return null
  const debut = iso(Date.UTC(+m[1], +m[2], 1))
  if (ms(debut) - ms(aujourdhui) > JOURS_AVANT_LE_MOIS * JOUR_MS) return null
  const periode: Periode = { type: "mois", debut, fin: finDuMois(debut) }
  const duMois = soireesDeLaPeriode(periode, soirees)
  const prevues = duMois.filter(s => s.statut !== "annulee")
  if (prevues.length < 2) return null
  if (existants.some(p => p.cle === cleDeProgramme(periode) || prevues.every(s => s.date! >= p.periode.debut && s.date! <= p.periode.fin))) return null
  return { usage: "programme", cle: cleDeProgramme(periode), genre: "ajout", avant: null, apres: { periode, soirees: duMois }, champs: [] }
}

/**
 * Compare la révision traitée précédemment (`precedents`, null à la première
 * observation) à la page publiée maintenant. Les programmes ne sont PAS ici :
 * ils dépendent des programmes déjà créés (voir `programmesDeLaRevision`).
 */
export function comparer(precedents: FaitsPublies | null, actuels: FaitsPublies, revision: number, aujourdhui: string): Comparaison {
  if (!precedents) {
    const soirees = apparier([], actuels.soirees, revision)
    const fermeture = actuels.fermeture ? { ...actuels.fermeture, cle: `fermeture-${actuels.fermeture.debut}-r${revision}` } : null
    return { faits: { ...actuels, fermeture, soirees }, changements: [], premiere: true }
  }
  const f = comparerFermeture(precedents.fermeture, actuels.fermeture, revision, aujourdhui)
  const s = comparerSoirees(precedents.soirees ?? [], actuels.soirees, revision, aujourdhui, precedents.retirees ?? [])
  // L'ardoise : une photo prise avant la v534 ne la connaissait pas — sa première lecture n'annonce rien.
  const ardoise = precedents.ardoise === undefined ? [] : comparerArdoise(precedents.ardoise, actuels.ardoise ?? null)
  // La carte : une photo prise avant la v537 ne la connaissait pas — sa première lecture n'annonce rien.
  const carte: Changement[] = precedents.carte === undefined ? [] : comparerCarte(precedents.carte, actuels.carte).map(c => ({ usage: "plat" as const, cle: (c.apres ?? c.avant).cle, ...c }))
  const changements = [...f.changements, ...comparerHoraires(precedents.horaires, actuels.horaires), ...s.changements, ...ardoise, ...carte]
    // Une fermeture « supprimée » parce qu'elle est terminée n'est pas un changement.
    .filter(c => !(c.usage === "fermeture" && c.genre === "suppression" && c.avant && c.avant.fin < aujourdhui))
    .filter(c => !(c.usage === "soiree" && c.genre === "suppression" && c.avant?.date && c.avant.date < aujourdhui))
  return { faits: { ...actuels, fermeture: f.fermeture, soirees: s.soirees, ...(s.retirees.length ? { retirees: s.retirees } : {}) }, changements, premiere: false }
}

/** Les soirées dont la date tombe pendant une fermeture : le gérant doit trancher. */
export function soireesPendant(fermeture: FaitsFermeture, soirees: readonly Soiree[]): Soiree[] {
  return soirees.filter(s => s.date && s.statut !== "annulee" && s.date >= fermeture.debut && s.date <= fermeture.fin)
}
