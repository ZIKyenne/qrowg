// app/api/reports/unsubscribe/route.ts
// Désabonnement des rapports par e-mail. Règle et défauts corrigés : voir
// lib/desabonnementDuRapport.ts.
//
// GET  — les liens déjà partis dans les boîtes de réception : on n'écrit RIEN
//        (un antivirus de messagerie les ouvre tout seul), on mène à la page
//        `/desabonnement`, où l'abonné confirme d'un bouton.
// POST — le désabonnement « un clic » des messageries (RFC 8058) : le jeton est
//        dans l'adresse, le corps vaut `List-Unsubscribe=One-Click`.

import { createAdminClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { couperLeRapport, lienDeLaPage, lireLeLienDeDesabonnement } from "@/lib/desabonnementDuRapport"

const parametres = (req: NextRequest) => Object.fromEntries(req.nextUrl.searchParams)

export async function GET(req: NextRequest) {
  const l = lireLeLienDeDesabonnement(parametres(req))
  if (!l) return new NextResponse("Lien invalide", { status: 400 })
  return NextResponse.redirect(lienDeLaPage(req.nextUrl.origin, l.user, l.freq, l.token), 303)
}

export async function POST(req: NextRequest) {
  const l = lireLeLienDeDesabonnement(parametres(req))
  if (!l) return new NextResponse("Lien invalide", { status: 400 })
  try {
    const issue = await couperLeRapport(createAdminClient(), l)
    if (issue === "introuvable") return new NextResponse("Abonnement introuvable", { status: 404 })
    if (issue === "panne") return new NextResponse("Désabonnement non enregistré", { status: 500 })
    return new NextResponse("Désabonné", { status: 200 })
  } catch {
    return new NextResponse("Erreur serveur", { status: 500 })
  }
}
