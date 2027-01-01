// GET /api/studio/instagram/connexion — envoie le gérant chez Instagram pour relier son compte (v543).
//
// Éteint sans `STUDIO_PUBLICATION=1` et l'application Meta : la route répond
// alors comme si elle n'existait pas. Session obligatoire (`getUser()` dans
// `espaceStudio`), formule Établissement, et rôle propriétaire ou administrateur :
// relier un compte donne au Studio le droit de publier au nom du commerce.
// L'« état » signé (dix minutes) lie le retour à CETTE personne et à CE compte.

import { NextResponse } from "next/server"
import { espaceStudio } from "@/lib/studio/espace"
import { departDeConnexion, envDeLaPublication, publicationOuverte } from "@/lib/studio/publication"
import { roleSur } from "@/app/dashboard/studio/ecriture"
import { roleAtLeast } from "@/lib/team"
import { rateLimit } from "@/lib/rateLimit"
import { estUnPrechargement, REPONSE_AU_PRECHARGEMENT } from "@/lib/prechargement"

const REGLAGES = "/dashboard/studio?onglet=identite"

export async function GET(req: Request) {
  const env = envDeLaPublication()
  if (!publicationOuverte(env)) return NextResponse.json({ error: "Introuvable." }, { status: 404 })
  // Un préchargement ne lance pas une connexion (v589) : ni plafond entamé, ni « état » signé pour rien.
  if (estUnPrechargement(req.headers)) return new NextResponse(null, REPONSE_AU_PRECHARGEMENT)
  const e = await espaceStudio()
  if (!e) return NextResponse.redirect(new URL(`/auth/login?redirect=${encodeURIComponent(REGLAGES)}`, req.url))
  const refus = (raison: string) => NextResponse.redirect(new URL(`${REGLAGES}&instagram=${raison}`, req.url))
  if (!e.acces || e.essai) return refus("formule")
  if (!roleAtLeast(await roleSur(e, e.proprietaire), "admin")) return refus("role")
  if (!(await rateLimit(`studio-instagram-connexion:${e.proprietaire}`, 10, 3600_000))) return refus("debit")
  const depart = departDeConnexion(env, e.proprietaire, e.userId, new Date())
  return depart ? NextResponse.redirect(depart) : refus("echec")
}
