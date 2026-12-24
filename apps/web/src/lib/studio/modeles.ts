// modeles.ts — la galerie du Studio : modèles versionnés, champs, compositions.
//
// Un modèle a une identité (`id`) et une VERSION. Un projet retient la version
// qui l'a produit : améliorer un modèle dans la galerie ne change pas une
// affiche déjà imprimée. La mise à niveau d'un projet est un geste explicite.
//
// Chaque modèle déclare :
//   · ses usages et ses formats ;
//   · ses champs éditables (onglet « Texte ») — communs à tous les formats ;
//   · une composition PROPRE à chaque format (une story n'est pas une affiche
//     étirée : zones masquées par Instagram, lecture à distance pour l'A4) ;
//   · pour un programme, le nombre de soirées par écran : au-delà, la liste se
//     découpe en plusieurs écrans (« 1/2 », « 2/2 ») plutôt que de rapetisser.
// Les éléments décoratifs complexes sont verrouillés par défaut. Module PUR.

import { composer, couleursSures, type Element, type FormatId, type Retouches, type Scene } from "./scene"
import type { Identite } from "./identite"
import { couleursPapier } from "./papier"
import { couleursAvecAccent, jeuChoisi } from "./libertes"
import { jeuDeLaPage } from "./typo"
import type { Usage } from "./changements"
import { joindre, type Champ, type Modele } from "./gabarit"
import { CHAMPS_DE, LIGNES_DE_MENU } from "./champs"
import { modelesDesThemes, THEMES } from "./banque"

export type { Champ, Modele } from "./gabarit"

// ── Dates en français, lues dans le jour du commerce (minuit UTC du jour local) ──

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]
const JOURS_COURTS = ["Dim.", "Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam."]
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]
const jourIso = (iso: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "")
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null
}
const num = (n: number) => (n === 1 ? "1er" : String(n))
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/** « mercredi 24 décembre » */
export function jourEcrit(iso: string, avecJour = true): string {
  const d = jourIso(iso)
  if (!d) return ""
  return `${avecJour ? JOURS[d.getUTCDay()] + " " : ""}${num(d.getUTCDate())} ${MOIS[d.getUTCMonth()]}`
}

/** « Ven. 19 déc. » */
export function jourCourt(iso: string): string {
  const d = jourIso(iso)
  return d ? `${JOURS_COURTS[d.getUTCDay()]} ${num(d.getUTCDate())} ${MOIS_COURTS[d.getUTCMonth()]}` : ""
}

/** « Mercredi 24 décembre », « Du 24 au 26 décembre », « Du 24 décembre au 2 janvier ». */
export function periodeEcrite(debut: string, fin: string): string {
  const d = jourIso(debut), f = jourIso(fin || debut)
  if (!d || !f) return ""
  if (d.getTime() === f.getTime()) return majuscule(jourEcrit(debut))
  if (d.getUTCMonth() === f.getUTCMonth() && d.getUTCFullYear() === f.getUTCFullYear())
    return `Du ${JOURS[d.getUTCDay()]} ${num(d.getUTCDate())} au ${jourEcrit(fin)}`
  return `Du ${jourEcrit(debut)} au ${jourEcrit(fin)}`
}

export type FaitsProjet = Record<string, string>

/** « … » autour d'une parole rapportée — jamais deux fois. */
export function entreGuillemets(t: string): string {
  const s = t.trim()
  return !s || /^[«"“]/.test(s) ? s : `« ${s} »`
}

/** Ce que le rendu doit savoir en plus des faits. */
export type Contexte = { ecran?: number; parEcran?: number; aConfirmer?: readonly string[] }

/** La phrase de date d'une soirée, selon son sort. Une nouvelle date non confirmée ne s'affiche pas. */
export function dateDeLaSoiree(f: FaitsProjet, aConfirmer: readonly string[] = []): string {
  const quand = (iso: string) => joindre(majuscule(jourEcrit(iso)), f.heure)
  if (f.statut === "annulee") return f.date ? `Prévue le ${jourEcrit(f.date)}` : ""
  if (f.statut === "reportee") {
    if (!f.date || aConfirmer.includes("date")) return "Nouvelle date à venir"
    return `Nouvelle date : ${quand(f.date)}`
  }
  return f.date ? quand(f.date) : ""
}

export const etiquetteDeSoiree = (f: FaitsProjet) => (f.statut === "annulee" ? "Annulée" : f.statut === "reportee" ? "Reportée" : f.surtitre || "Soirée")

/** Le gérant a-t-il demandé son nom et son compte sur le visuel ? Par défaut, non. */
export const avecLeNom = (f: FaitsProjet) => f.signer === "oui"

/** Les textes affichés, tirés des faits communs. Un fait vide reste vide : rien n'est inventé. */
export function textesDesFaits(usage: Usage, f: FaitsProjet, ctx: Contexte = {}): Record<string, string> {
  const t: Record<string, string> = { ...f }
  // LE NOM SUR LE VISUEL (revue du 24 déc.) : l'enseigne et le compte Instagram ne s'écrivent
  // sur l'image que si le gérant l'a demandé (`signer: "oui"`). Les faits gardent le nom (légende, fichier).
  const signe = avecLeNom(f)
  t.signature = signe ? joindre(f.nom, f.instagram) : ""
  // Le pied de l'A4 (nom, puis adresse dessous) suit le même choix : l'adresse seule sous un nom absent restait en l'air.
  if (!signe) { t.nom = ""; t.adresse = "" }
  if (usage === "fermeture") {
    t.periode = periodeEcrite(f.debut ?? "", f.fin ?? "")
    t.reouverture_phrase = f.reouverture ? `Réouverture ${jourEcrit(f.reouverture)}` : ""
  }
  if (usage === "soiree") {
    t.etiquette = etiquetteDeSoiree(f)
    t.date_phrase = dateDeLaSoiree(f, ctx.aConfirmer)
    t.initialement = f.statut === "reportee" && f.date_initiale ? `Initialement le ${jourEcrit(f.date_initiale)}` : ""
    t.infos = f.statut === "annulee" ? "" : joindre(f.prix, f.lieu)
    // LA TUILE CALENDRIER (v517) : seulement pour une date ferme. Annulée, reportée ou à
    // confirmer, la soirée garde sa phrase (« Nouvelle date à venir », « Prévue le… »).
    const jour = f.statut === "annulee" || f.statut === "reportee" || (ctx.aConfirmer ?? []).includes("date") ? null : jourIso(f.date ?? "")
    t.cal_jour = jour ? majuscule(JOURS[jour.getUTCDay()]) : ""
    t.cal_num = jour ? String(jour.getUTCDate()) : ""
    t.cal_mois = jour ? majuscule(MOIS[jour.getUTCMonth()]) : ""
    t.cal_heure = jour ? f.heure ?? "" : ""
    t.rappel_titre = f.statut === "annulee" ? "Annulée" : "Ce soir"
    t.rappel_heure = f.statut === "annulee" ? "" : f.heure ? `Dès ${f.heure.split("–")[0].trim()}` : ""
  }
  if (usage === "programme") {
    const n = Math.max(0, Math.min(+f.nombre || 0, 99))
    const par = Math.max(1, ctx.parEcran ?? (n || 1))
    const ecrans = Math.max(1, Math.ceil(n / par))
    const ecran = Math.min(Math.max(1, ctx.ecran ?? 1), ecrans)
    t.pagination = ecrans > 1 ? `${ecran}/${ecrans}` : ""
    for (let i = 1; i <= par; i++) {
      const k = (ecran - 1) * par + i
      const date = f[`e${k}_date`] ?? ""
      const statut = f[`e${k}_statut`] ?? ""
      t[`l${i}_date`] = k <= n ? jourCourt(date) : ""
      // La même date en trois morceaux, pour la petite tuile d'une ligne de programme (v549).
      const j = k <= n ? jourIso(date) : null
      t[`l${i}_sem`] = j ? JOURS_COURTS[j.getUTCDay()] : ""
      t[`l${i}_num`] = j ? String(j.getUTCDate()) : ""
      t[`l${i}_mois`] = j ? MOIS_COURTS[j.getUTCMonth()] : ""
      t[`l${i}_titre`] = k <= n ? f[`e${k}_titre`] ?? "" : ""
      t[`l${i}_info`] = k > n ? "" : statut === "annulee" ? "Annulée" : statut === "reportee" ? "Reportée" : f[`e${k}_heure`] ?? ""
    }
  }
  if (usage === "horaires") t.effet = f.date_effet ? `À partir du ${jourEcrit(f.date_effet, false)}` : ""
  if (usage === "plat") t.details = joindre(f.quand, f.prix)
  if (usage === "cocktail") t.details = f.prix ?? ""
  if (usage === "recrutement") t.details = joindre(f.contrat, f.debut)
  if (usage === "match") t.date_phrase = f.date ? joindre(majuscule(jourEcrit(f.date)), f.heure) : f.heure ?? ""
  // Un avis est une parole rapportée : les guillemets sont posés ici, sauf si le gérant les a déjà mis.
  if (usage === "avis") t.citation = entreGuillemets(f.titre ?? "")
  // La phrase du QR : ce que le client trouvera en scannant (jamais une promesse).
  t.qr_phrase = f.qr ? `Scannez pour retrouver ${(signe && (f.nom ?? "").trim()) || "notre page"}` : ""
  return t
}

/** La légende Instagram : faits seulement, aucune promesse ajoutée. */
export function legende(usage: Usage, f: FaitsProjet, aConfirmer: readonly string[] = []): string {
  const t = textesDesFaits(usage, f, { aConfirmer })
  const pied = [f.mention ? `\n${f.mention}` : "", joindre(f.nom, f.adresse) ? `\n${[f.nom, f.adresse].filter(Boolean).join(" · ")}` : ""]
  if (usage === "fermeture") {
    const unJour = !f.fin || f.fin === f.debut
    const lignes = [
      `${f.surtitre || "Fermeture exceptionnelle"}`,
      unJour ? `Nous serons fermés ${jourEcrit(f.debut)}.` : `Nous serons fermés du ${jourEcrit(f.debut)} au ${jourEcrit(f.fin)}.`,
      t.reouverture_phrase ? `${t.reouverture_phrase}.` : "",
      f.message ? `\n${f.message}` : "",
      pied[1],
    ]
    return lignes.filter(Boolean).join("\n").trim()
  }
  if (usage === "soiree") {
    const entete = f.statut === "annulee" ? `ANNULÉ — ${f.titre}` : f.statut === "reportee" ? `REPORTÉ — ${f.titre}` : f.titre
    return [entete, t.date_phrase, t.initialement, f.statut === "annulee" ? "" : f.description, t.infos, f.message ? `\n${f.message}` : "", ...pied]
      .filter(Boolean).join("\n").trim()
  }
  if (usage === "programme") {
    const n = Math.min(+f.nombre || 0, 99)
    const lignes = Array.from({ length: n }, (_, i) => {
      const k = i + 1
      const info = f[`e${k}_statut`] === "annulee" ? "annulée" : f[`e${k}_statut`] === "reportee" ? "reportée" : f[`e${k}_heure`]
      return `${jourCourt(f[`e${k}_date`] ?? "")} · ${f[`e${k}_titre`] ?? ""}${info ? ` · ${info}` : ""}`
    })
    return [f.titre, "", ...lignes, f.message ? `\n${f.message}` : "", ...pied].filter((l, i) => l || i === 1).join("\n").trim()
  }
  if (usage === "horaires") {
    const n = Math.min(+f.nombre || 0, 7)
    const lignes = Array.from({ length: n }, (_, i) => `${f[`h${i + 1}_jours`]} : ${f[`h${i + 1}_heures`]}`)
    return [f.surtitre || "Nos horaires", t.effet, "", ...lignes, f.note ? `\n${f.note}` : "", f.message ? `\n${f.message}` : "", ...pied].filter((l, i) => l || i === 2).join("\n").replace(/\n{3,}/g, "\n\n").trim()
  }
  if (usage === "plat" || usage === "cocktail") {
    return [joindre(f.surtitre, f.titre).replace("  ·  ", " — "), f.description, t.details, f.message ? `\n${f.message}` : "", ...pied].filter(Boolean).join("\n").trim()
  }
  if (usage === "recrutement") {
    return [joindre(f.surtitre, f.titre).replace("  ·  ", " : "), t.details, f.description ? `\n${f.description}` : "", f.contact ? `\n${f.contact}` : "", f.message ? `\n${f.message}` : "", ...pied].filter(Boolean).join("\n").trim()
  }
  if (usage === "menu") {
    const lignes = Array.from({ length: LIGNES_DE_MENU }, (_, i) => [f[`p${i + 1}_nom`], f[`p${i + 1}_prix`]] as const).filter(([nom]) => (nom ?? "").trim()).map(([nom, prix]) => `${nom}${prix ? ` · ${prix}` : ""}`)
    return [joindre(f.surtitre || "Menu du jour", f.quand).replace("  ·  ", " — "), "", ...lignes, f.formule ? `\n${f.formule}` : "", f.message ? `\n${f.message}` : "", ...pied].filter((l, i) => l || i === 1).join("\n").replace(/\n{3,}/g, "\n\n").trim()
  }
  if (usage === "avis") {
    return [t.citation, f.auteur ? `— ${joindre(f.auteur, f.source).replace("  ·  ", ", ")}` : f.source, f.message ? `\n${f.message}` : "", pied[1]].filter(Boolean).join("\n").trim()
  }
  // Les annonces à titre : l'étiquette et le titre, puis chaque ligne remplie, dans l'ordre de l'image.
  const SUITE: Partial<Record<Usage, (string | undefined)[]>> = {
    promo: [f.description, f.quand, f.conditions],
    match: [f.description, t.date_phrase, f.pratique],
    concours: [f.description, f.fin, f.reglement],
    privatisation: [f.description, f.capacite, f.contact],
    annonce: [f.description, f.important, f.precision],
  }
  const suite = SUITE[usage]
  if (suite) return [joindre(f.surtitre, f.titre).replace("  ·  ", " — "), ...suite, f.message ? `\n${f.message}` : "", ...pied].filter(Boolean).join("\n").trim()
  return ""
}

// ── Le registre ──────────────────────────────────────────────────────────────

/** Tous les modèles : chaque style de la banque décliné sur chaque annonce (« <style>-<annonce> »). */
export const MODELES: readonly Modele[] = modelesDesThemes(CHAMPS_DE)

/** Le modèle de repli d'un usage : « Encadrée », aux couleurs de la page — lisible avec n'importe quelle identité. */
export const MODELE_PAR_DEFAUT: Record<Usage, string> = {
  fermeture: "encadree-fermeture", soiree: "encadree-soiree", programme: "encadree-programme",
  plat: "encadree-plat", cocktail: "encadree-cocktail", recrutement: "encadree-recrutement", horaires: "encadree-horaires",
  promo: "encadree-promo", menu: "encadree-menu", match: "encadree-match", avis: "encadree-avis",
  concours: "encadree-concours", privatisation: "encadree-privatisation", annonce: "encadree-annonce",
}

/**
 * Les quatorze modèles d'origine (retirés en v520) ont été refaits dans la banque : « Encadrée »
 * et « Directe ». Une annonce ou un réglage enregistré avant garde son ancien identifiant en
 * base ; il est LU comme le style qui le remplace. Ne rien retirer d'ici tant qu'une ligne le porte.
 */
export const ANCIENS_MODELES: Readonly<Record<string, string>> = {
  "fermeture-affiche": "encadree-fermeture", "fermeture-message": "directe-fermeture",
  "soiree-affiche": "encadree-soiree", "soiree-message": "directe-soiree",
  "programme-liste": "encadree-programme", "programme-agenda": "directe-programme",
  "plat-ardoise": "encadree-plat", "plat-photo": "directe-plat",
  "cocktail-carte": "encadree-cocktail", "cocktail-photo": "directe-cocktail",
  "recrutement-affiche": "encadree-recrutement", "recrutement-message": "directe-recrutement",
  "horaires-tableau": "encadree-horaires", "horaires-porte": "directe-horaires",
}

/**
 * Les collections : un modèle par usage, d'une même famille de style. Choisir
 * une collection règle d'un geste le modèle par défaut de chaque usage ; le
 * gérant peut ensuite en changer un seul. « Encadrée » et « Directe » prennent
 * les couleurs et la police de la page ; les autres ont leur palette.
 */
export type Collection = {
  id: string; nom: string; description: string; modeles: Partial<Record<Usage, string>>
  ambiance: string; pourQui: string
}
const USAGES_DES_COLLECTIONS: Usage[] = ["fermeture", "soiree", "programme", "plat", "cocktail", "recrutement", "horaires", "promo", "menu", "match", "avis", "concours", "privatisation", "annonce"]
export const COLLECTIONS: readonly Collection[] = THEMES.map(t => ({
  id: t.id, nom: t.nom, description: t.description, ambiance: t.ambiance, pourQui: t.pourQui,
  modeles: Object.fromEntries(USAGES_DES_COLLECTIONS.map(u => [u, `${t.id}-${u}`])) as Partial<Record<Usage, string>>,
}))

/** La collection conseillée faute de mieux : « Encadrée » pour une page à empattements, « Directe » sinon. */
export const collectionConseillee = (identite: Pick<Identite, "police">): Collection => COLLECTIONS.find(c => c.id === (identite.police === "serif" ? "encadree" : "directe"))!

/** La collection dont relèvent les modèles par défaut choisis — null s'ils sont panachés. */
export function collectionDes(modeles: Partial<Record<Usage, string>>): Collection | null {
  return COLLECTIONS.find(c => Object.entries(modeles).every(([u, id]) => !id || c.modeles[u as Usage] === id)) ?? null
}

export function modele(id: string | null | undefined, usage?: Usage): Modele | null {
  const cherche = id && Object.hasOwn(ANCIENS_MODELES, id) ? ANCIENS_MODELES[id] : id
  const m = MODELES.find(x => x.id === cherche) ?? null
  if (m && (!usage || m.usage === usage)) return m
  return usage ? MODELES.find(x => x.id === MODELE_PAR_DEFAUT[usage]) ?? null : null
}

export const modelesDeLUsage = (usage: Usage) => MODELES.filter(m => m.usage === usage)

/** Combien d'écrans pour ce format ? 1, sauf un programme plus long qu'un écran. */
export function ecransDu(m: Modele, format: FormatId, faits: FaitsProjet): number {
  const par = m.parEcran?.[format]
  if (!par) return 1
  return Math.max(1, Math.ceil(Math.min(+faits.nombre || 0, 99) / par))
}

/** La scène d'un projet sur un format (et un écran, pour un programme découpé). */
export function sceneDuProjet(m: Modele, format: FormatId, faits: FaitsProjet, identite: Identite, retouches: Retouches = {}, ctx: Contexte = {}): Scene {
  const par = m.parEcran?.[format]
  const ecrans = ecransDu(m, format, faits)
  const ecran = Math.min(Math.max(1, ctx.ecran ?? 1), ecrans)
  const n = par ? Math.max(1, Math.min(par, (+faits.nombre || 0) - (ecran - 1) * par)) : undefined
  const textes = textesDesFaits(m.usage, faits, { ...ctx, ecran, parEcran: par })
  // Un modèle de la banque a sa palette ; « couleurs de ma page » la remplace par celles de la page.
  const base = couleursDuModele(m, faits, identite)
  const encre = format === "a4" && faits.papier === "clair" ? { ...base, couleurs: couleursPapier(couleursSures(base.couleurs)) } : base
  return composer(format, elementsDuFormat(m, format, faits, n, textes, identite.police), textes, encre, retouches[format] ?? {}, jeuChoisi(m.polices ?? jeuDeLaPage(identite.police), faits.police_titre))
}

/** L'identité telle que le modèle la peint : sa palette (banque de thèmes), sauf choix des couleurs de la page. */
export function couleursDuModele(m: Modele, faits: FaitsProjet, identite: Identite): Identite {
  const base = m.palette && faits.couleurs !== "page" ? { ...identite, couleurs: m.palette } : identite
  // L'accent du gérant (v526) remplace la couleur vive — ignoré s'il ne se détache plus du fond (libertes.ts).
  return faits.accent ? { ...base, couleurs: couleursAvecAccent(couleursSures(base.couleurs), faits.accent) } : base
}

/**
 * Les éléments que le modèle pose sur ce format pour ces faits : il place lui-même la photo
 * choisie, le logo et le QR de l'affiche. `police` : celle de la page, pour un style qui la prend.
 */
export function elementsDuFormat(m: Modele, format: FormatId, faits: FaitsProjet, lignes?: number, textes: Record<string, string> = textesDesFaits(m.usage, faits), police?: Identite["police"]): Element[] {
  // La photo choisie EST parfois l'image de profil : on ne la montre pas deux fois.
  const logo = !!(textes.logo ?? "").trim() && textes.logo !== faits.photo
  // Le QR de la page : sur l'affiche imprimée seulement, quand le gérant l'a choisi.
  return m.disposition(format, lignes, { photo: !!faits.photo, textes, qr: format === "a4" && !!faits.qr, logo, photoPlace: faits.photo_place, photoEffet: faits.photo_effet, police, policeTitre: faits.police_titre })
}

/**
 * Changer de modèle : les faits sont repris tels quels ; les retouches de
 * composition ne le sont que pour les éléments que le nouveau modèle connaît.
 * Renvoie aussi ce qui sera perdu, pour le dire AVANT de confirmer.
 */
export function changerDeModele(retouches: Retouches, vers: Modele): { retouches: Retouches; perdues: { format: FormatId; element: string }[] } {
  const garde: Retouches = {}
  const perdues: { format: FormatId; element: string }[] = []
  for (const [format, parEl] of Object.entries(retouches) as [FormatId, Record<string, any>][]) {
    if (!vers.formats.includes(format)) { Object.keys(parEl ?? {}).forEach(element => perdues.push({ format, element })); continue }
    const ids = new Set(idsDesElements(vers, format))
    for (const [id, r] of Object.entries(parEl ?? {})) {
      if (ids.has(id)) (garde[format] ??= {})[id] = r
      else perdues.push({ format, element: id })
    }
  }
  return { retouches: garde, perdues }
}

/** Tous les éléments qu'un modèle peut poser sur un format (avec ou sans photo, avec le pied QR). */
/**
 * P2 « Appliquer aussi au post » : la retouche d'un élément reportée sur un
 * autre format — échelle et alignement SEULEMENT. Jamais le déplacement ni le
 * masque ni le cadrage : propres à chaque format. Rien si l'élément n'existe
 * pas dans l'autre format, ou s'il n'y a ni échelle ni alignement à reporter.
 */
export function appliquerAussiA(retouches: Retouches, de: FormatId, vers: FormatId, element: string, idsVers: readonly string[]): Retouches | null {
  const r = retouches[de]?.[element]
  if (de === vers || !r || !idsVers.includes(element)) return null
  const reportable = { ...(r.echelle !== undefined ? { echelle: r.echelle } : {}), ...(r.align !== undefined ? { align: r.align } : {}) }
  if (!Object.keys(reportable).length) return null
  const suivant = { ...(retouches[vers]?.[element] ?? {}), ...reportable }
  return { ...retouches, [vers]: { ...(retouches[vers] ?? {}), [element]: suivant } }
}

export function idsDesElements(m: Modele, format: FormatId): string[] {
  const ids = new Set<string>()
  for (const photo of [false, true]) for (const e of m.disposition(format, undefined, { photo })) ids.add(e.id)
  if (format === "a4") { ids.add("qr"); ids.add("qr_phrase") }
  ids.add("logo")
  return [...ids]
}

/** Valide un fait saisi au Studio : longueur bornée, date au bon format. null = refus. */
export function faitValide(champ: Champ, v: unknown): string | null {
  if (typeof v !== "string") return null
  const t = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim()
  if (t.length > champ.max) return null
  if (champ.type === "date" && t && !jourIso(t)) return null
  if (!t && !champ.facultatif) return null
  return t
}
