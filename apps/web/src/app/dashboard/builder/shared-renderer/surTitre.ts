// LE SUR-TITRE QUI S'ALLONGE (v689). Trente et un blocs publics ouvrent leur section par un sur-titre : un <h2> en
// petites capitales espacées, 11 px, pensé pour deux ou trois mots (« NOS TARIFS »). Le commerçant y écrit ce qu'il
// veut ; relevé sous contenu de vrai commerçant (127 modèles, épreuve « long »), une phrase entière y passe en
// capitales de 11 px, la forme la plus lente à lire. Au-delà de SURTITRE_LONG caractères, le sur-titre devient un
// titre ordinaire : casse normale, 13 px, sans espacement. Court, il ne change pas d'un pixel.
import type { CSSProperties } from "react"

/** Au-delà de ce nombre de caractères, un sur-titre n'est plus un sur-titre : « Ce que nos clients disent de nous » (33). */
export const SURTITRE_LONG = 32

/** Le style qui remplace celui du sur-titre quand il est long ; rien quand il est court. `echelle` : celle du bloc (u.scale). */
export function surTitreLong(texte: unknown, echelle = 1): CSSProperties {
  const n = typeof texte === "string" ? texte.trim().length : 0
  if (n <= SURTITRE_LONG) return {}
  return { fontSize: Math.max(1, Math.round(13 * echelle)), textTransform: "none", letterSpacing: 0.2 }
}
