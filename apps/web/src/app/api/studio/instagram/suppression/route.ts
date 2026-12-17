// POST /api/studio/instagram/suppression — demande de suppression des données, venue d'Instagram (v544).
//
// Appelé par Meta, sans session : seule la signature de la demande fait foi
// (lib/studio/retraitInstagram.ts). On efface tout de suite le jeton et les
// identifiants Instagram gardés avec les publications, puis on rend ce que Meta
// attend : une adresse de suivi et un code. Rien n'est remis à plus tard, donc
// le suivi n'a pas d'état à tenir. Fermé (404) tant que la publication directe
// n'est pas ouverte.

import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/server"
import { envDeLaPublication, publicationOuverte } from "@/lib/studio/publication"
import { adresseDeSuivi, codeDeSuivi, lireLaDemande, retirerDepuisInstagram } from "@/lib/studio/retraitInstagram"
import { ipOf, rateLimit } from "@/lib/rateLimit"

async function demandeDe(req: Request, env: ReturnType<typeof envDeLaPublication>) {
  let signee: string | null = null
  try { const v = (await req.formData()).get("signed_request"); signee = typeof v === "string" ? v : null } catch { signee = null }
  return lireLaDemande(signee, [env.appSecret, process.env.META_APP_SECRET], new Date())
}

export async function POST(req: Request) {
  const env = envDeLaPublication()
  if (!publicationOuverte(env)) return NextResponse.json({ error: "Introuvable." }, { status: 404 })
  if (!(await rateLimit(`studio-instagram-suppression:${ipOf(req)}`, 30, 60_000))) return NextResponse.json({ error: "Trop de demandes." }, { status: 429 })
  const d = await demandeDe(req, env)
  if (!d) return NextResponse.json({ error: "Demande invalide." }, { status: 400 })
  const r = await retirerDepuisInstagram(createAdminClient(), d.compteId, true)
  if (!r.ok) return NextResponse.json({ error: "Suppression non enregistrée." }, { status: 500 })
  return NextResponse.json({ url: adresseDeSuivi(env.appUrl), confirmation_code: codeDeSuivi(d, env.secret!) })
}
