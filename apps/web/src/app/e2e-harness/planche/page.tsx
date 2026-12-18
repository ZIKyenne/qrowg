// Planche de contrôle de la banque de styles : un style, ses sept annonces,
// tous ses formats, sur une seule page. Sert à la RECETTE VISUELLE : les bancs
// voient un texte coupé ou hors cadre, pas un décor qui traverse un titre.
// GATÉ : 404 en production. ?style=<id> (défaut : le premier), ?page=claire (l'autre page d'essai, pour les styles qui prennent les couleurs de la page), ?logo=1, ?zoom=2 (vignettes plus grandes), ?photo=1 (photo d'essai), &place=haut|medaillon|bord|plein, &effet=couleur|nb|teinte, &formats=carre,paysage (seulement ces formats).
import { notFound } from "next/navigation"
import { harnessAutorise } from "../gate"
import Planche from "./Planche"

export const dynamic = "force-dynamic"

export default async function E2EPlanche({ searchParams }: { searchParams?: Promise<{ style?: string; logo?: string; zoom?: string; photo?: string; place?: string; effet?: string; page?: string; formats?: string; dense?: string }> }) {
  if (!harnessAutorise()) notFound()
  const { style, logo, zoom, photo, place, effet, page, formats, dense } = (await searchParams) ?? {}
  return <Planche style={style ?? ""} logo={logo === "1"} zoom={Math.min(4, Math.max(1, Number(zoom) || 1))} photo={photo === "1"} place={place} effet={effet} claire={page === "claire"} formats={formats} dense={dense === "1"} />
}
