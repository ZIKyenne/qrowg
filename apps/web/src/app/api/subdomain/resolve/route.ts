// app/api/subdomain/resolve/route.ts
// Résout un nom d'utilisateur → page principale de ce compte.
//
// Deux portes y mènent (lib/adressesDuNom) : `qrowg.com/@nom`, qui ne demande
// que du code, et `nom.qrowg.com`, qui demande un joker DNS. Le paramètre
// `forme` dit par laquelle on est entré — uniquement pour nommer la bonne
// adresse quand il n'y a rien à servir. Sans lui, on suppose la seule qui
// réponde aujourd'hui.

import { createAdminClient } from "@/lib/supabase/server"
import { entetesDeRedirection } from "@/lib/enteteDeRedirection"
import { NextRequest, NextResponse } from "next/server"
import { escapeHtml } from "@/lib/escapeHtml"
import { verifierNom } from "@/lib/sousDomaine"
import { adresseAffichee, type FormeDAdresse } from "@/lib/adressesDuNom"

export async function GET(req: NextRequest) {
  const demande = req.nextUrl.searchParams.get("username")
  if (!demande) return NextResponse.json({ error: "username requis" }, { status: 400 })
  // Même règle qu'à la réservation : un nom réservé ou mal formé ne sert aucune
  // page, et `Chez-Paul` trouve `chez-paul` (v415).
  const verdict = verifierNom(demande)
  const username = verdict.ok ? verdict.nom : demande
  const forme: FormeDAdresse = req.nextUrl.searchParams.get("forme") === "sousDomaine" ? "sousDomaine" : "chemin"

  try {
    const supabase = createAdminClient()
    const appUrl   = process.env.NEXT_PUBLIC_APP_URL ?? "https://qrowg.com"

    // Trouver l'utilisateur par username. Une lecture qui échoue n'est pas un
    // nom libre : la page « associé à aucun compte » le disait au visiteur (v415).
    const { data: profile, error: lectureErr } = verdict.ok
      ? await supabase.from("profiles").select("id").eq("username", username).maybeSingle()
      : { data: null, error: null }
    if (lectureErr) return NextResponse.json({ error: "Service momentanément indisponible" }, { status: 503 })

    if (!profile) {
      return new NextResponse(
        `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Adresse introuvable</title></head>
<body style="background:#080808;color:#F5F0E8;font-family:DM Sans,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;text-align:center">
<div>
  <div style="font-size:48px;margin-bottom:16px">🔍</div>
  <h1 style="color:#C9A84C;font-size:24px;margin:0 0 8px">Adresse introuvable</h1>
  <p style="color:#8A8478;margin:0 0 24px">${escapeHtml(adresseAffichee(forme, username))} n'est associé à aucun compte</p>
  <a href="${appUrl}" style="color:#C9A84C;text-decoration:none;font-size:14px">← Retour à QRowg</a>
</div>
</body></html>`,
        { status: 404, headers: { "Content-Type": "text/html;charset=utf-8" } }
      )
    }

    // Trouver la page principale publiée de cet utilisateur
    // À vues égales (une page neuve en a 0), la plus ancienne : sans second
    // critère, la page servie changeait d'une visite à l'autre (v415).
    const { data: page, error: pageErr } = await supabase
      .from("pages")
      .select("slug")
      .eq("user_id", profile.id)
      .eq("status", "published")
      .order("total_views", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle()
    if (pageErr) return NextResponse.json({ error: "Service momentanément indisponible" }, { status: 503 })

    if (!page) {
      return new NextResponse(
        `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Aucune page publiée</title></head>
<body style="background:#080808;color:#F5F0E8;font-family:DM Sans,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;text-align:center">
<div>
  <div style="font-size:48px;margin-bottom:16px">📄</div>
  <h1 style="color:#C9A84C;font-size:24px;margin:0 0 8px">Aucune page publiée</h1>
  <p style="color:#8A8478;margin:0 0 24px">Ce profil n'a pas encore de page publique</p>
  <a href="${appUrl}" style="color:#C9A84C;text-decoration:none;font-size:14px">← Retour à QRowg</a>
</div>
</body></html>`,
        { status: 404, headers: { "Content-Type": "text/html;charset=utf-8" } }
      )
    }

    // Réécriture interne → /{slug} sur qrowg.com
    // La page derrière un sous-domaine peut changer (renommage, dépublication) :
    // le navigateur ne doit pas garder l'ancienne (lot v95).
    return NextResponse.redirect(new URL(`/${page.slug}`, appUrl), {
      headers: entetesDeRedirection({ "X-Subdomain": username }),
    })
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
  }
}
