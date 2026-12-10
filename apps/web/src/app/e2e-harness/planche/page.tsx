// Planche de contrôle de la banque de styles : un style, ses sept annonces,
// tous ses formats, sur une seule page. Sert à la RECETTE VISUELLE : les bancs
// voient un texte coupé ou hors cadre, pas un décor qui traverse un titre.
// GATÉ : 404 en production. ?style=<id> (défaut : le premier).
import { notFound } from "next/navigation"
import { harnessAutorise } from "../gate"
import Planche from "./Planche"

export const dynamic = "force-dynamic"

export default async function E2EPlanche({ searchParams }: { searchParams?: Promise<{ style?: string }> }) {
  if (!harnessAutorise()) notFound()
  const { style } = (await searchParams) ?? {}
  return <Planche style={style ?? ""} />
}
