// detailsDuMessage.ts — les réponses d'un formulaire que la carte du message ne montre pas déjà.
//
// Le nom, l'e-mail, le téléphone et le texte ont leur place sur la carte. Le
// formulaire les renvoie aussi dans `data`, sous le libellé du champ : le texte
// du client s'affichait deux fois (v509). Module PUR.

const DEJA_SUR_LA_CARTE = new Set(["nom", "email", "e-mail", "telephone", "téléphone"])

export function detailsDuMessage(l: { message: string | null; data: Record<string, any> | null }): [string, any][] {
  const texte = (l.message || "").trim()
  return Object.entries(l.data || {}).filter(([k, v]) =>
    !DEJA_SUR_LA_CARTE.has(k.toLowerCase()) && !(texte && typeof v === "string" && v.trim() === texte))
}

// v861 — Un détail se LIT. Le formulaire de réservation range ses réponses sous
// le libellé du champ (« Nb personnes » → "4", « Date souhaitée » → "2026-12-28") :
// la carte affichait « Nb personnes 4 » et une date au format machine.
const COMPTE = /^(nb\.?\s*)?(personnes|couverts|invit[ée]s|places)$/i
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]

/** Une date ou une heure écrite par un champ de formulaire, en français. Sinon la valeur telle quelle. */
export function valeurLisible(v: unknown): string {
  const s = v == null ? "" : String(v).trim()
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/)
  if (!m) return s
  const [, a, mo, j, h, mi] = m
  const d = new Date(Date.UTC(+a, +mo - 1, +j))
  if (Number.isNaN(d.getTime()) || d.getUTCMonth() !== +mo - 1) return s
  const jour = `${JOURS[d.getUTCDay()]} ${+j} ${MOIS[+mo - 1]}${+a !== new Date().getFullYear() ? ` ${a}` : ""}`
  return h ? `${jour} à ${+h} h ${mi}` : jour
}

/** Un détail en une courte phrase : « 4 personnes », « Date souhaitée : lundi 28 décembre ». */
export function phraseDuDetail(k: string, v: unknown): string {
  const val = valeurLisible(v)
  const c = k.trim().match(COMPTE)
  const n = Number(val.replace(",", "."))
  if (c && val && Number.isFinite(n)) {
    const mot = c[2].toLowerCase().replace("é", "e").startsWith("invit") ? "invité" : c[2].toLowerCase().replace(/s$/, "")
    return `${val} ${mot}${n > 1 ? "s" : ""}`
  }
  return val ? `${k} : ${val}` : k
}
