// mesures.ts — l'usage du Studio, mesuré par cinq événements invariants.
//
//   preparation_demarree        une préparation commence (publication, demande, création à la main)
//   export_reussi / export_echoue  un fichier rendu (ou pas), avec sa durée et son poids
//   pack_recupere               le premier téléchargement d'une version de création
//   seconde_creation_autre_jour une DEUXIÈME création exportée un AUTRE jour civil que la première :
//                               le signe qu'un commerce revient, une fois par compte
//
// Et le parcours (v480), pour distinguer ce que le code SAIT de ce que le gérant DIT :
//   fichier_recupere      un fichier téléchargé (origine telechargement | partage | pack : la feuille de
//                         partage ouverte n'est qu'un signal technique, pas une publication ;
//                         suffixe `_afaire` quand le gérant est arrivé par le raccourci « À faire »)
//                         — duree_ms = depuis la naissance de la création
//   publication_declaree  « publié » déclaré (origine premiere | redeclaration) — c'est une
//                         DÉCLARATION, jamais une preuve ; les scans du QR se lisent ailleurs
//   support_a_relire      un support publié devenu périmé : la page a changé
//   date_confirmee        la date lue confirmée — duree_ms = depuis la naissance de la création
//   date_corrigee         date ou heure changée après une confirmation
//   soiree_choisie        une soirée prise dans la liste (origine nouvelle | existante) —
//                         duree_ms = du chargement de la liste au choix, mesuré par le navigateur
//
// Trois règles :
//   · aucun contenu : ni faits, ni titre, ni légende, ni adresse. `evenement()`
//     ne recopie qu'une LISTE FERMÉE de champs techniques — un appelant qui lui
//     passerait des faits les verrait tomber ;
//   · une clé par événement (`cle`, unique en base) : un retry, un double clic,
//     une tâche reprise ne comptent pas deux fois ;
//   · mesurer ne casse jamais rien : `noterEvenement` avale toute erreur (table
//     absente tant que la migration n'est pas appliquée, base lente…).
//
// Le « coût par pack » est rendu en RESSOURCES (secondes de rendu, Mo
// stockés), pas en euros : le prix dépend du contrat d'hébergement, que le code
// ne connaît pas. Multiplier par le tarif du moment reste un calcul de tableur.
// Module PUR, sauf `noterEvenement` (base injectée).

import { dateChezLeCommerce, FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"

/** Le jour du calendrier français (pas le jour UTC : 00h30 à Paris est encore « hier » en UTC). */
const jourFrancais = (d: Date) => dateChezLeCommerce(d, FUSEAU_DEFAUT).getTime()

export const NOMS_EVENEMENTS = [
  "preparation_demarree", "export_reussi", "export_echoue", "pack_recupere", "seconde_creation_autre_jour",
  "fichier_recupere", "publication_declaree", "support_a_relire", "date_confirmee", "date_corrigee", "soiree_choisie",
] as const
export type NomEvenement = (typeof NOMS_EVENEMENTS)[number]

/** Les seuls champs qu'un événement peut porter. */
const CHAMPS = ["usage", "format", "origine", "duree_ms", "octets", "projet_id"] as const
type Champs = Partial<Record<(typeof CHAMPS)[number], string | number | null>>

export type Evenement = { cle: string; nom: NomEvenement; user_id: string } & Champs

export function evenement(nom: NomEvenement, cle: string, userId: string, champs: Record<string, unknown> = {}): Evenement {
  const e: Evenement = { cle: cle.slice(0, 200), nom, user_id: userId }
  for (const c of CHAMPS) {
    const v = champs[c]
    if (typeof v === "number" && Number.isFinite(v)) (e as any)[c] = Math.max(0, Math.round(v))
    else if (typeof v === "string" && v && /^[\w:.-]{1,64}$/.test(v)) (e as any)[c] = v
  }
  return e
}

/** Écrit l'événement ; n'échoue jamais. Un doublon de clé est la preuve qu'il est déjà compté. */
export async function noterEvenement(admin: any, e: Evenement): Promise<void> {
  try { await admin.from("studio_evenements").insert({ ...e, cree_le: new Date().toISOString() }) } catch { /* la mesure ne casse rien */ }
}

/** Par où le fichier est sorti, et si le gérant venait du raccourci « À faire ». */
export type Voie = "telechargement" | "partage" | "pack"
export function origineDuFichier(via: string | null, depuis: string | null, pack = false): string {
  const voie: Voie = pack ? "pack" : via === "partage" ? "partage" : "telechargement"
  return depuis === "afaire" ? `${voie}_afaire` : voie
}
const voieDe = (origine: string | null | undefined) => (origine ?? "").replace(/_afaire$/, "")
const depuisAFaire = (origine: string | null | undefined) => (origine ?? "").endsWith("_afaire")

/** Un fichier récupéré, par création, support, version et voie (la clé l'empêche de compter deux fois). */
export async function noterFichierRecupere(admin: any, f: { projet: string; version: number; format: string; userId: string; usage?: string | null; creeLe?: string | null; origine: string }): Promise<void> {
  const ne = Date.parse(String(f.creeLe ?? ""))
  await noterEvenement(admin, evenement("fichier_recupere", `fichier:${f.projet}:${f.format}:${f.version}:${f.origine}`, f.userId, {
    projet_id: f.projet, format: f.format, origine: f.origine, usage: f.usage, duree_ms: Number.isFinite(ne) ? Date.now() - ne : null,
  }))
}

/** La deuxième création, un autre jour : à noter si la PREMIÈRE création exportée de ce compte date d'un autre jour civil. */
export function estSecondeCreationAutreJour(premier: { projet_id?: string | null; cree_le: string } | null, projetId: string, maintenant: Date): boolean {
  if (!premier || !premier.projet_id || premier.projet_id === projetId) return false
  return jourFrancais(new Date(premier.cree_le)) !== jourFrancais(maintenant)
}

export async function noterExportReussi(admin: any, e: Evenement, maintenant: Date): Promise<void> {
  await noterEvenement(admin, e)
  try {
    const { data } = await admin.from("studio_evenements").select("projet_id, cree_le").eq("user_id", e.user_id).eq("nom", "export_reussi")
      .order("cree_le", { ascending: true }).limit(1).maybeSingle()
    if (e.projet_id && estSecondeCreationAutreJour(data, String(e.projet_id), maintenant)) {
      await noterEvenement(admin, evenement("seconde_creation_autre_jour", `seconde:${e.user_id}`, e.user_id, { projet_id: e.projet_id, usage: e.usage }))
    }
  } catch { /* idem */ }
}

// ── Lecture (pilotage) ───────────────────────────────────────────────────────

export type LigneEvenement = {
  nom: string; user_id: string; duree_ms?: number | null; octets?: number | null; usage?: string | null
  projet_id?: string | null; format?: string | null; origine?: string | null; cree_le?: string | null
}

/** Une médiane avec son échantillon : un chiffre sans « sur combien » ne se lit pas. */
export type Mediane = { ms: number | null; n: number }
/** Une part avec son dénominateur. */
export type Part = { a: number; sur: number; pct: number | null }

export type MesuresParcours = {
  /** Naissance de la création → premier fichier récupéré, par support (un projet compte une fois par support). */
  premierFichier: ({ format: string } & Mediane)[]
  /**
   * Le raccourci « À faire » comparé aux autres entrées, sur des tâches semblables
   * (même usage, même support) : premier fichier, médiane et échantillon de chaque côté.
   */
  raccourci: { usage: string; format: string; afaire: Mediane; autre: Mediane }[]
  /** Créations dont un fichier a été récupéré ET dont au moins un support est déclaré publié. */
  parcoursTermines: Part
  /** La même proportion, pour les créations dont le premier fichier est venu du raccourci « À faire ». */
  parcoursTerminesDepuisAFaire: Part
  /** Fichiers récupérés via la feuille de partage (signal technique) / tous les fichiers récupérés. */
  viaPartage: Part
  /** Naissance de la création → première confirmation de la date. */
  confirmation: Mediane
  /** Créations confirmées puis corrigées (date ou heure). */
  correctionsApresConfirmation: Part
  /** Support devenu périmé → nouvelle déclaration ; `sur` = supports périmés observés. */
  redeclaration: Mediane & { sur: number }
  /** Liste des soirées → choix ; `existantes` = choix d'une soirée qui avait déjà sa création (aucun doublon créé). */
  choixDeSoiree: Mediane & { nouvelles: number; existantes: number }
  /** Comptes revenus la semaine suivant leur première activité de la période. */
  retourSemaineSuivante: Part & { periode: string }
}

export type MesuresStudio = {
  comptesActifs: number
  preparations: number
  exportsReussis: number
  exportsEchoues: number
  /** Part des rendus en échec, en % (null sans rendu). */
  tauxDEchec: number | null
  packsRecuperes: number
  comptesRevenus: number
  /** Comptes revenus / comptes ayant exporté, en %. */
  tauxDeRetour: number | null
  dureeMedianeMs: number | null
  /** Ressources dépensées par pack récupéré (tous rendus confondus, échecs compris). */
  parPack: { secondesDeRendu: number; mo: number } | null
  parUsage: { usage: string; exports: number }[]
}

const mediane = (xs: number[]) => {
  if (!xs.length) return null
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2)
}
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : null)
const part = (a: number, sur: number): Part => ({ a, sur, pct: pct(a, sur) })
const instant = (l: LigneEvenement) => (l.cree_le ? Date.parse(l.cree_le) : NaN)
const JOUR = 864e5

/** Par clé, la ligne la plus ancienne (le « premier » d'une série). */
function premiers(lignes: readonly LigneEvenement[], cle: (l: LigneEvenement) => string | null): LigneEvenement[] {
  const m = new Map<string, LigneEvenement>()
  for (const l of lignes) {
    const k = cle(l)
    if (!k) continue
    const d = m.get(k)
    if (!d || instant(l) < instant(d)) m.set(k, l)
  }
  return [...m.values()]
}
const medianeDe = (lignes: readonly LigneEvenement[]): Mediane => {
  const xs = lignes.map(l => l.duree_ms).filter((x): x is number => typeof x === "number" && x >= 0)
  return { ms: mediane(xs), n: xs.length }
}

/**
 * Le parcours, lu dans les événements de la fenêtre. `maintenant` borne le
 * retour à la semaine suivante : un compte n'entre au dénominateur que si sa
 * semaine suivante est ENTIÈREMENT écoulée (sinon il compterait comme perdu).
 */
export function mesuresDuParcours(lignes: readonly LigneEvenement[], maintenant: Date, fenetreJours = 30): MesuresParcours {
  const de = (n: NomEvenement) => lignes.filter(l => l.nom === n)
  const fichiers = de("fichier_recupere"), declares = de("publication_declaree")

  const parSupport = new Map<string, LigneEvenement[]>()
  const semblables = new Map<string, { afaire: LigneEvenement[]; autre: LigneEvenement[] }>()
  for (const l of premiers(fichiers, l => (l.projet_id && l.format ? `${l.projet_id}:${l.format}` : null))) {
    parSupport.set(l.format!, [...(parSupport.get(l.format!) ?? []), l])
    const k = `${l.usage ?? "?"}|${l.format}`
    const g = semblables.get(k) ?? { afaire: [], autre: [] }
    ;(depuisAFaire(l.origine) ? g.afaire : g.autre).push(l)
    semblables.set(k, g)
  }
  const avecFichier = new Set(fichiers.map(l => l.projet_id).filter(Boolean))
  const premierParProjet = premiers(fichiers, l => l.projet_id ?? null)
  const viaAFaire = new Set(premierParProjet.filter(l => depuisAFaire(l.origine)).map(l => l.projet_id))
  const avecDeclaration = new Set(declares.map(l => l.projet_id).filter(Boolean))

  const confirmees = premiers(de("date_confirmee"), l => l.projet_id ?? null)
  const confirmeesIds = new Set(confirmees.map(l => l.projet_id))
  const corrigees = new Set(de("date_corrigee").map(l => l.projet_id).filter(id => confirmeesIds.has(id)))

  // Périmé → redéclaré : la première redéclaration du même support APRÈS la péremption.
  const relus = de("support_a_relire").filter(l => l.projet_id && l.format)
  const delais: number[] = []
  for (const r of relus) {
    const t = instant(r)
    const suite = declares.filter(d => d.origine === "redeclaration" && d.projet_id === r.projet_id && d.format === r.format && instant(d) >= t)
      .map(instant).sort((a, b) => a - b)[0]
    if (suite !== undefined && Number.isFinite(t)) delais.push(suite - t)
  }

  const choix = de("soiree_choisie")

  // Retour : première activité du compte dans la fenêtre, puis une activité entre J+7 et J+14.
  const debut = maintenant.getTime() - fenetreJours * JOUR, limite = maintenant.getTime() - 14 * JOUR
  const parCompte = new Map<string, number[]>()
  for (const l of lignes) {
    const t = instant(l)
    if (Number.isFinite(t) && t >= debut) parCompte.set(l.user_id, [...(parCompte.get(l.user_id) ?? []), t])
  }
  let observables = 0, revenus = 0
  for (const ts of parCompte.values()) {
    const t0 = Math.min(...ts)
    if (t0 > limite) continue
    observables++
    if (ts.some(t => t >= t0 + 7 * JOUR && t < t0 + 14 * JOUR)) revenus++
  }

  return {
    premierFichier: [...parSupport].map(([format, ls]) => ({ format, ...medianeDe(ls) })).sort((a, b) => b.n - a.n),
    raccourci: [...semblables].map(([k, g]) => { const [usage, format] = k.split("|"); return { usage, format, afaire: medianeDe(g.afaire), autre: medianeDe(g.autre) } })
      .sort((a, b) => b.afaire.n + b.autre.n - (a.afaire.n + a.autre.n)),
    parcoursTermines: part([...avecFichier].filter(id => avecDeclaration.has(id)).length, avecFichier.size),
    parcoursTerminesDepuisAFaire: part([...viaAFaire].filter(id => avecDeclaration.has(id)).length, viaAFaire.size),
    viaPartage: part(fichiers.filter(l => voieDe(l.origine) === "partage").length, fichiers.length),
    confirmation: medianeDe(confirmees),
    correctionsApresConfirmation: part(corrigees.size, confirmeesIds.size),
    redeclaration: { ms: mediane(delais), n: delais.length, sur: relus.length },
    choixDeSoiree: { ...medianeDe(choix), nouvelles: choix.filter(l => l.origine === "nouvelle").length, existantes: choix.filter(l => l.origine === "existante").length },
    retourSemaineSuivante: { ...part(revenus, observables), periode: `première activité entre J-${fenetreJours} et J-14` },
  }
}

export function mesuresDuStudio(lignes: readonly LigneEvenement[]): MesuresStudio {
  const de = (n: NomEvenement) => lignes.filter(l => l.nom === n)
  const reussis = de("export_reussi"), echoues = de("export_echoue"), packs = de("pack_recupere").length
  const exporteurs = new Set(reussis.map(l => l.user_id))
  const revenus = new Set(de("seconde_creation_autre_jour").map(l => l.user_id))
  const rendus = [...reussis, ...echoues]
  const ms = rendus.reduce((s, l) => s + (l.duree_ms ?? 0), 0)
  const octets = reussis.reduce((s, l) => s + (l.octets ?? 0), 0)
  const parUsage = new Map<string, number>()
  for (const l of reussis) if (l.usage) parUsage.set(l.usage, (parUsage.get(l.usage) ?? 0) + 1)
  return {
    comptesActifs: new Set(lignes.map(l => l.user_id)).size,
    preparations: de("preparation_demarree").length,
    exportsReussis: reussis.length,
    exportsEchoues: echoues.length,
    tauxDEchec: pct(echoues.length, rendus.length),
    packsRecuperes: packs,
    comptesRevenus: revenus.size,
    tauxDeRetour: pct([...revenus].filter(u => exporteurs.has(u)).length, exporteurs.size),
    dureeMedianeMs: mediane(rendus.map(l => l.duree_ms ?? 0).filter(x => x > 0)),
    parPack: packs ? { secondesDeRendu: Math.round(ms / packs / 100) / 10, mo: Math.round(octets / packs / 1e5) / 10 } : null,
    parUsage: [...parUsage].map(([usage, exports]) => ({ usage, exports })).sort((a, b) => b.exports - a.exports),
  }
}

/** Une durée lisible : « 42 s », « 7 min », « 3 h », « 2 j ». */
export function dureeLisible(ms: number): string {
  const s = Math.round(ms / 1000)
  if (s < 60) return `${s} s`
  if (s < 3600) return `${Math.round(s / 60)} min`
  if (s < 86400 * 2) return `${Math.round(s / 360) / 10} h`.replace(".", ",")
  return `${Math.round(s / 8640) / 10} j`.replace(".", ",")
}

