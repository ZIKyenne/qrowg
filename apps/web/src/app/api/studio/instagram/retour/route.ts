// GET /api/studio/instagram/retour — Instagram renvoie le gérant ici, avec un code (v543).
//
// Rien n'est cru sur parole : la session doit être là (`getUser()` dans
// `espaceStudio`), l'« état » doit être le nôtre, signé pour CETTE personne et
// encore valable, et le compte visé doit rester un compte qu'elle administre.
// Alors seulement le code s'échange contre un jeton, chiffré avant d'être écrit.
// Le code et le jeton ne sont jamais journalisés ni renvoyés au navigateur.

import { NextResponse } from "next/server"
import { espaceStudio } from "@/lib/studio/espace"
import { compteDeLEtat, envDeLaPublication, publicationOuverte, relierLeCompte } from "@/lib/studio/publication"
import { roleSur } from "@/app/dashboard/studio/ecriture"
import { roleAtLeast } from "@/lib/team"
import { rateLimit } from "@/lib/rateLimit"

const REGLAGES = "/dashboard/studio?onglet=identite"

export async function GET(req: Request) {
  const env = envDeLaPublication()
  if (!publicationOuverte(env)) return NextResponse.json({ error: "Introuvable." }, { status: 404 })
  const u = new URL(req.url)
  const fin = (raison: string) => NextResponse.redirect(new URL(`${REGLAGES}&instagram=${raison}`, req.url))
  const e = await espaceStudio()
  if (!e) return NextResponse.redirect(new URL(`/auth/login?redirect=${encodeURIComponent(REGLAGES)}`, req.url))
  // Le gérant a refusé chez Instagram : on le dit, sans rien enregistrer.
  if (u.searchParams.get("error")) return fin("refuse")
  const compte = compteDeLEtat(u.searchParams.get("state"), e.userId, new Date(), env.secret)
  const code = u.searchParams.get("code") ?? ""
  if (!compte || !code || code.length > 2000) return fin("echec")
  const espace = compte === e.proprietaire ? e : await espaceStudio(compte)
  if (!espace || espace.proprietaire !== compte || !espace.acces || espace.essai) return fin("formule")
  if (!roleAtLeast(await roleSur(espace, compte), "admin")) return fin("role")
  if (!(await rateLimit(`studio-instagram-retour:${compte}`, 10, 3600_000))) return fin("debit")
  const r = await relierLeCompte(espace.admin, compte, code, env)
  return fin(r.ok ? "relie" : "echec")
}
