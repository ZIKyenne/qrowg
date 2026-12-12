// /api/erreurs — les écrans d'erreur du navigateur signalent ici ce qu'ils affichent
// (lib/erreursProd : journal, comptage, alerte aux admins). Porte ouverte à tous par
// nature (un visiteur sans compte voit aussi des erreurs) : corps borné, débit borné
// par adresse et au total, et la réponse ne dit jamais rien d'autre que 204.

import { NextRequest } from "next/server"
import { ipOf, rateLimit } from "@/lib/rateLimit"
import { signalerErreur } from "@/lib/erreursProd"

const CORPS_MAX = 2048
const rien = () => new Response(null, { status: 204 })

export async function POST(req: NextRequest) {
  const texte = await req.text().catch(() => "")
  if (!texte || texte.length > CORPS_MAX) return rien()
  let corps: unknown
  try { corps = JSON.parse(texte) } catch { return rien() }
  if (!corps || typeof corps !== "object") return rien()
  const { message, lieu, genre } = corps as Record<string, unknown>
  if (typeof message !== "string" || typeof lieu !== "string" || (genre !== undefined && typeof genre !== "string")) return rien()
  if (!(await rateLimit(`erreurs:${ipOf(req)}`, 10, 60_000))) return rien()
  if (!(await rateLimit("erreurs:total", 300, 60 * 60_000))) return rien()
  await signalerErreur({ origine: "navigateur", message, lieu, genre })
  return rien()
}
