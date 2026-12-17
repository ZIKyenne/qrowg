// app/api/studio/desabonnement/route.ts
// Ne plus recevoir les récapitulatifs du Studio. Règle : lib/studio/desabonnement.ts.
//
// GET  — on n'écrit RIEN (un antivirus de messagerie ouvre les liens tout
//        seul) : on mène à la page à bouton.
// POST — le désabonnement « un clic » des messageries (RFC 8058) : le jeton
//        signé est dans l'adresse, le corps vaut `List-Unsubscribe=One-Click`.

import { createAdminClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { secretDuStudio } from "@/lib/studio/confirmation"
import { couperLeRecap, lireLeLien } from "@/lib/studio/desabonnement"

const parametres = (req: NextRequest) => Object.fromEntries(req.nextUrl.searchParams)

export async function GET(req: NextRequest) {
  const l = lireLeLien(parametres(req))
  if (!l) return new NextResponse("Lien invalide", { status: 400 })
  const q = new URLSearchParams({ u: l.compte, j: l.jeton })
  return NextResponse.redirect(`${req.nextUrl.origin}/auth/destinataire/arret?${q}`, 303)
}

export async function POST(req: NextRequest) {
  const l = lireLeLien(parametres(req))
  if (!l) return new NextResponse("Lien invalide", { status: 400 })
  try {
    const issue = await couperLeRecap(createAdminClient(), l, secretDuStudio())
    if (issue === "introuvable") return new NextResponse("Adresse introuvable", { status: 404 })
    if (issue === "panne") return new NextResponse("Désabonnement non enregistré", { status: 500 })
    return new NextResponse("Désabonné", { status: 200 })
  } catch {
    return new NextResponse("Erreur serveur", { status: 500 })
  }
}
