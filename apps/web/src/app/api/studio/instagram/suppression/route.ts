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
import { adresseDeSuivi, codeDeSuivi, demandeDeLaRequete, retirerDepuisInstagram } from "@/lib/studio/retraitInstagram"
import { ipOf, rateLimit } from "@/lib/rateLimit"

export async function POST(req: Request) {
  const env = envDeLaPublication()
  if (!publicationOuverte(env)) return NextResponse.json({ error: "Introuvable." }, { status: 404 })
  if (!(await rateLimit(`studio-instagram-suppression:${ipOf(req)}`, 30, 60_000))) return NextResponse.json({ error: "Trop de demandes." }, { status: 429 })
  const d = await demandeDeLaRequete(req, [env.appSecret, process.env.META_APP_SECRET])
  if (!d) return NextResponse.json({ error: "Demande invalide." }, { status: 400 })
  const r = await retirerDepuisInstagram(createAdminClient(), d.compteId, true)
  if (!r.ok) return NextResponse.json({ error: "Suppression non enregistrée." }, { status: 500 })
  return NextResponse.json({ url: adresseDeSuivi(env.appUrl), confirmation_code: codeDeSuivi(d, env.secret!) })
}
