// La version en ligne d'une page (D1-B, brouillon séparé — migration 20261215090000).
//
// `pages.version_publiee` = ce que les clients voient : {title, theme, blocks[]},
// figé à la publication. L'éditeur écrit le brouillon (`pages.title/theme` +
// `blocks`) ; la page publique lit la version. Sans version (colonne absente, page
// publiée avant la migration ou créée déjà en ligne), la page se lit en direct,
// comme avant — rien ne casse dans aucun ordre de déploiement.
//
// Ce module est pur (aucun import serveur) : la page publique, l'aperçu social,
// l'éditeur et « Ma carte » posent la même question ici.

export interface VersionPubliee {
  title?: string | null
  theme?: unknown
  blocks?: Record<string, any>[]
  publiee_le?: string
}

/** La version publiée d'une ligne `pages`, si elle est lisible. */
export function versionDe(page: { version_publiee?: unknown } | null | undefined): VersionPubliee | null {
  const v = page?.version_publiee
  if (!v || typeof v !== "object" || Array.isArray(v)) return null
  const blocks = (v as any).blocks
  if (!Array.isArray(blocks)) return null
  return v as VersionPubliee
}

/**
 * Ce que la page publique affiche : la ligne `pages` lue (avec `blocks` en
 * direct), où titre, thème et blocs sont remplacés par ceux de la version publiée.
 * La version elle-même ne repart pas : elle doublerait le poids de la page.
 */
export function pageAffichee<T extends Record<string, any>>(page: T): T {
  const v = versionDe(page)
  const { version_publiee: _version, ...reste } = page as any
  if (!v) return reste as T
  return { ...reste, title: v.title ?? reste.title, theme: v.theme ?? reste.theme, blocks: v.blocks } as T
}

// ── L'éditeur : y a-t-il quelque chose à publier ? ──────────────────────────

/** Égalité de valeurs JSON, ordre des clés ignoré (jsonb les réordonne). */
export function memeValeur(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") {
    // `undefined` et `null` valent « absent » des deux côtés (JSON ne garde pas undefined).
    return (a ?? null) === (b ?? null)
  }
  if (Array.isArray(a) !== Array.isArray(b)) return false
  if (Array.isArray(a)) {
    const bb = b as unknown[]
    return a.length === bb.length && a.every((x, i) => memeValeur(x, bb[i]))
  }
  const ka = Object.keys(a as object).filter(k => (a as any)[k] !== undefined)
  const kb = Object.keys(b as object).filter(k => (b as any)[k] !== undefined)
  return ka.length === kb.length && ka.every(k => memeValeur((a as any)[k], (b as any)[k]))
}

/** Ce qu'un bloc montre : type, contenu, visibilité, rang. Le reste (dates, ids de page) ne compte pas. */
export interface BlocCompare { id: string; type: string; content: Record<string, any>; is_visible: boolean; position: number }
// Les clés « __ » (brouillon, verrou, visibilité de l'éditeur) ne se voient pas en
// ligne — `is_visible` les résume — et un bloc ancien ne les porte pas encore :
// elles feraient croire à une modification qui n'existe pas.
const sansClesInternes = (c: unknown): Record<string, any> =>
  Object.fromEntries(Object.entries((c && typeof c === "object" ? c : {}) as Record<string, any>).filter(([k]) => !k.startsWith("__")))
const ceQuiCompte = (b: Record<string, any>, i: number): BlocCompare =>
  ({ id: String(b.id), type: String(b.type), content: sansClesInternes(b.content), is_visible: b.is_visible === true, position: i })

/** Le brouillon diffère-t-il de ce qui est en ligne ? */
export function differeDeLaVersion(version: VersionPubliee, brouillon: { title: string; theme: unknown; blocks: Record<string, any>[] }): boolean {
  if ((version.title ?? "") !== (brouillon.title ?? "")) return true
  if (!memeValeur(version.theme ?? null, brouillon.theme ?? null)) return true
  const enLigne = [...(version.blocks ?? [])].sort((x, y) => (x.position ?? 0) - (y.position ?? 0)).map(ceQuiCompte)
  const ici = brouillon.blocks.map(ceQuiCompte)
  return !memeValeur(enLigne, ici)
}

// ── Les appels à la base ────────────────────────────────────────────────────

// `any` : le client typé n'accepte que les noms de fonctions déjà générés.
type ClientRpc = { rpc?: any }

/** Codes d'une fonction SQL inconnue : la migration n'est pas appliquée. */
const FONCTION_ABSENTE = new Set(["PGRST202", "42883"])

/**
 * Résultat d'un appel : « fait », « sans objet » (fonction pas encore là, ou page
 * lue en direct — le brouillon EST la page en ligne), ou « refus » (la base a dit
 * non : le geste n'est pas en ligne, il ne faut pas dire qu'il l'est).
 */
export type Report = "fait" | "sans_objet" | "refus"

async function appeler(client: ClientRpc, nom: string, args: Record<string, unknown>): Promise<Report> {
  if (typeof client.rpc !== "function") return "sans_objet"
  const { data, error } = await client.rpc(nom, args)
  if (error) return FONCTION_ABSENTE.has(error.code) ? "sans_objet" : "refus"
  return data === true ? "fait" : "sans_objet"
}

/** « Mettre à jour la page » : la version en ligne devient le brouillon. */
export const publierLaVersion = (client: ClientRpc, pageId: string) =>
  appeler(client, "publier_la_version", { p_page: pageId })

/** « Ma carte » : les blocs qu'elle vient d'écrire passent en ligne, eux seuls. */
export const reporterEnLigne = (client: ClientRpc, pageId: string, blocs: readonly string[]) =>
  blocs.length ? appeler(client, "reporter_en_ligne", { p_page: pageId, p_blocs: [...blocs] }) : Promise.resolve<Report>("sans_objet")
