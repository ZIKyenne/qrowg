// agenda.ts — « Me le rappeler » : un événement d'agenda (.ics, RFC 5545) pour
// publier la story de rappel le jour J. Le fichier s'ouvre dans l'agenda du
// téléphone, qui sonne à l'heure dite : aucun serveur, aucun envoi, aucune
// donnée hors de l'appareil. Heure « flottante » (sans fuseau) : l'agenda la lit
// à l'heure locale du gérant, comme il l'a en tête.
// Module PUR.

const JOUR = /^(\d{4})-(\d{2})-(\d{2})$/
const HEURE = /^([01]\d|2[0-3]):([0-5]\d)$/

/** Échappe une valeur texte (RFC 5545 §3.3.11). */
export const echapperIcs = (v: string) => v.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n")

/** Replie une ligne à 75 octets UTF-8 au plus, sans couper un caractère (§3.1). */
export function replier(ligne: string): string {
  const morceaux: string[] = []
  let courant = "", octets = 0
  for (const ch of ligne) {
    const n = new TextEncoder().encode(ch).length
    const max = morceaux.length ? 74 : 75 // la suite commence par une espace
    if (octets + n > max) { morceaux.push(courant); courant = ""; octets = 0 }
    courant += ch; octets += n
  }
  morceaux.push(courant)
  return morceaux.join("\r\n ")
}

const utc = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")

/**
 * Le fichier .ics d'un rappel, ou null si le jour ou l'heure est illisible
 * (on ne programme jamais une alarme sur une date devinée de travers).
 */
export function rappelIcs(o: { uid: string; titre: string; jour: string; heure?: string; lien?: string; maintenant: Date; /** P2 : la story d'ANNONCE a son propre texte. */ annonce?: boolean }): string | null {
  const j = JOUR.exec(o.jour)
  const h = HEURE.exec(o.heure ?? "11:00")
  if (!j || !h) return null
  const debut = `${j[1]}${j[2]}${j[3]}T${h[1]}${h[2]}00`
  const lignes = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//QRowg//Studio//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${echapperIcs(o.uid)}@studio.qrowg`,
    `DTSTAMP:${utc(o.maintenant)}`,
    `DTSTART:${debut}`,
    "DURATION:PT15M",
    `SUMMARY:${echapperIcs(`Publier la story : ${o.titre}`)}`,
    `DESCRIPTION:${echapperIcs(`${o.annonce ? "Annoncez la soirée : téléchargez la story d'annonce dans le Studio et publiez-la." : "C'est le jour J. Téléchargez la story de rappel dans le Studio et publiez-la."}${o.lien ? `\n${o.lien}` : ""}`)}`,
    ...(o.lien ? [`URL:${o.lien}`] : []),
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:PT0M",
    `DESCRIPTION:${echapperIcs(`Publier la story : ${o.titre}`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
  return lignes.map(replier).join("\r\n") + "\r\n"
}
