// signalement.ts — « Signaler ce contenu » (vague 2, point 6).
//
// Une page d'hameçonnage hébergée ici, signalée à Google, et c'est le domaine
// entier qui s'affiche en rouge : tous les QR imprimés de tous les commerçants.
// C'est aussi une obligation d'hébergeur (LCEN, art. 6) : un moyen de signaler,
// et un retrait prompt.
//
// Ce module est PUR : ce qu'on accepte d'un visiteur, et ce qu'on en dit aux
// administrateurs (phrases de l'alerte : `alerteDeSignalement.ts`, pour que le
// formulaire n'embarque pas le gabarit d'e-mail). La route (`/api/signalements`) écrit et prévient ; la
// modération (`/api/admin/signalements`) suspend ou classe.

export const MOTIFS = {
  hameconnage: "Hameçonnage (fausse page de connexion, de paiement…)",
  arnaque: "Arnaque ou fausse offre",
  illicite: "Contenu illicite ou dangereux",
  droits: "Atteinte à mes droits (marque, image, auteur)",
  autre: "Autre",
} as const
export type Motif = keyof typeof MOTIFS
export type Cible = "page" | "qr"

export const DETAILS_MAX = 1000
export const CONTACT_MAX = 200
export const REFERENCE_MAX = 120

export type Signalement = { cible: Cible; reference: string; motif: Motif; details: string | null; contact: string | null }

// Un slug de page ou un code de QR : lettres, chiffres, tirets, soulignés.
// Rien d'autre n'atteint la base ni l'e-mail des administrateurs.
const REFERENCE = /^[a-z0-9][a-z0-9_-]{0,119}$/i

/** Ce qu'on garde d'un texte libre : sans caractères de contrôle, borné, null si vide. */
function texteLibre(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null
  // eslint-disable-next-line no-control-regex
  const t = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim()
  return t ? t.slice(0, max) : null
}

/** Le corps envoyé par le formulaire, validé. Une seule erreur à la fois, lisible. */
export function validerSignalement(corps: unknown): { ok: true; signalement: Signalement } | { ok: false; erreur: string } {
  if (!corps || typeof corps !== "object") return { ok: false, erreur: "Signalement illisible." }
  const c = corps as Record<string, unknown>
  if (c.cible !== "page" && c.cible !== "qr") return { ok: false, erreur: "Ce que vous signalez n'est pas reconnu." }
  const reference = typeof c.reference === "string" ? c.reference.trim() : ""
  if (!REFERENCE.test(reference)) return { ok: false, erreur: "Ce que vous signalez n'est pas reconnu." }
  if (typeof c.motif !== "string" || !Object.hasOwn(MOTIFS, c.motif)) return { ok: false, erreur: "Choisissez un motif." }
  const details = texteLibre(c.details, DETAILS_MAX)
  if (c.motif === "autre" && !details) return { ok: false, erreur: "Décrivez en quelques mots ce qui ne va pas." }
  return { ok: true, signalement: { cible: c.cible, reference, motif: c.motif as Motif, details, contact: texteLibre(c.contact, CONTACT_MAX) } }
}

/** L'adresse publique de ce qui est signalé. */
export function adresseDeLaCible(s: Pick<Signalement, "cible" | "reference">, appUrl: string): string {
  return s.cible === "page" ? `${appUrl}/${s.reference}` : `${appUrl}/q/${s.reference}`
}

/** Le lien « Signaler » posé sous une page ou un écran de QR. */
export function lienDeSignalement(cible: Cible, reference: string): string {
  return `/signaler?${cible === "page" ? "page" : "qr"}=${encodeURIComponent(reference)}`
}

/** Les motifs qui justifient d'agir vite : le visiteur peut être en train d'être volé. */
export const estUrgent = (m: Motif) => m === "hameconnage" || m === "arnaque"
