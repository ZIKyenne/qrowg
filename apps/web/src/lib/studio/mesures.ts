// mesures.ts — l'usage du Studio, mesuré par cinq événements invariants.
//
//   preparation_demarree        une préparation commence (publication, demande, création à la main)
//   export_reussi / export_echoue  un fichier rendu (ou pas), avec sa durée et son poids
//   pack_recupere               le premier téléchargement d'une version de création
//   seconde_creation_autre_jour une DEUXIÈME création exportée un AUTRE jour civil que la première :
//                               le signe qu'un commerce revient, une fois par compte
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

export const NOMS_EVENEMENTS = ["preparation_demarree", "export_reussi", "export_echoue", "pack_recupere", "seconde_creation_autre_jour"] as const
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

export type LigneEvenement = { nom: string; user_id: string; duree_ms?: number | null; octets?: number | null; usage?: string | null }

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
