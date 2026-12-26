// app/api/redirects/route.ts
// CRUD des redirections domaine (301/302)

import type { Json, TablesInsert, TablesUpdate } from "@/lib/supabase/database.generated"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { serverError } from "@/lib/apiError"
import { normalizeDomain } from "@/lib/domain"
// Les trois règles d'une redirection vivent dans un module pur, que les DEUX
// portes lisent : la création les appliquait, la modification en oubliait une
// (la boucle) tout en annonçant « mêmes validations qu'à la création » (v422).
import { destinationValide, faitUneBoucle, typeDeRedirection } from "@/lib/redirectionsDeDomaine"

export async function GET() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const { data } = await supabase
    .from("domain_redirects")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  return NextResponse.json({ redirects: data ?? [] })
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const { from_domain, from_path, to_url, redirect_type, label, enabled } = await req.json()

  if (!from_domain || !to_url) {
    return NextResponse.json({ error: "from_domain et to_url requis" }, { status: 400 })
  }

  const type = typeDeRedirection(redirect_type)
  if (type === null) {
    return NextResponse.json({ error: "Type doit être 301 ou 302" }, { status: 400 })
  }

  // Normaliser les chemins
  const cleanPath = (from_path ?? "/").startsWith("/") ? (from_path ?? "/") : "/" + (from_path ?? "")
  const cleanDomain = normalizeDomain(from_domain)

  // Destination : http(s) valide ou chemin interne — jamais //host ni javascript:.
  if (!destinationValide(to_url)) {
    return NextResponse.json({ error: "Destination invalide : une adresse web (https://…) ou un chemin /…" }, { status: 400 })
  }

  // SÉCURITÉ (anti open-redirect) : la source doit être un domaine VÉRIFIÉ
  // appartenant à l'utilisateur. Sans ça, n'importe qui créerait une redirection
  // sur qrowg.com ou sur le domaine d'un autre.
  const { data: ownedDomain, error: errDomaine } = await supabase
    .from("domain_verifications")
    .select("id")
    .eq("user_id", user.id)
    .eq("domain", cleanDomain)
    .eq("verified", true)
    .maybeSingle()
  // Une base qui tombe n'est pas un domaine non vérifié : le dire franchement,
  // plutôt que d'envoyer le commerçant vérifier un domaine qui l'est déjà.
  if (errDomaine) return serverError("redirects", errDomaine)
  if (!ownedDomain) {
    return NextResponse.json({ error: "Vous devez d'abord ajouter et vérifier ce domaine." }, { status: 403 })
  }

  // Éviter les redirections en boucle (comparaison normalisée, insensible à la casse)
  if (faitUneBoucle(cleanDomain, to_url)) {
    return NextResponse.json({ error: "La destination ne peut pas être identique à la source" }, { status: 400 })
  }

  const { data, error } = await supabase
    .from("domain_redirects")
    .upsert({
      user_id:       user.id,
      from_domain:   cleanDomain,
      from_path:     cleanPath,
      to_url:        to_url.trim(),
      redirect_type: type,
      label:         label?.trim() || null,
      enabled:       enabled ?? true,
    }, { onConflict: "from_domain,from_path" })
    .select()
    .single()

  if (error) return serverError("redirects", error)
  return NextResponse.json({ redirect: data })
}

export async function PATCH(req: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const { id, ...updates } = await req.json()
  if (!id) return NextResponse.json({ error: "id requis" }, { status: 400 })

  const allowed = ["to_url", "redirect_type", "label", "enabled"]
  const filtered = Object.fromEntries(Object.entries(updates).filter(([k]) => allowed.includes(k)))

  // Mêmes validations qu'à la création — l'entrée PATCH est tout aussi non
  // fiable, et elle se lit au même endroit (lib/redirectionsDeDomaine).
  if ("redirect_type" in filtered) {
    const type = typeDeRedirection(filtered.redirect_type)
    if (type === null) return NextResponse.json({ error: "Type doit être 301 ou 302" }, { status: 400 })
    filtered.redirect_type = type
  }
  if ("to_url" in filtered && !destinationValide(filtered.to_url)) {
    return NextResponse.json({ error: "Destination invalide : une adresse web (https://…) ou un chemin /…" }, { status: 400 })
  }

  // La source, pour juger la boucle — et pour répondre « introuvable » quand la
  // ligne n'est pas à lui, au lieu d'une erreur serveur née d'un `.single()`.
  const { data: existante, error: errLecture } = await supabase
    .from("domain_redirects")
    .select("id, from_domain")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle()
  if (errLecture) return serverError("redirects", errLecture)
  if (!existante) return NextResponse.json({ error: "Redirection introuvable." }, { status: 404 })

  // La création refuse qu'une redirection ramène à sa propre source ; la
  // modification la posait en deux clics, et le domaine du commerçant répondait
  // ERR_TOO_MANY_REDIRECTS (v422).
  if ("to_url" in filtered && faitUneBoucle(existante.from_domain, filtered.to_url)) {
    return NextResponse.json({ error: "La destination ne peut pas être identique à la source" }, { status: 400 })
  }

  const { data, error } = await supabase
    .from("domain_redirects")
    .update(filtered as TablesUpdate<"domain_redirects">)   // champs filtrés par `allowed` juste au-dessus
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single()

  if (error) return serverError("redirects", error)
  return NextResponse.json({ redirect: data })
}

export async function DELETE(req: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const { id } = await req.json()
  if (!id) return NextResponse.json({ error: "id requis" }, { status: 400 })

  // `.select("id")` : une suppression qui ne touche AUCUNE ligne ne lève rien.
  // Sans ce retour, effacer la redirection d'un autre compte — ou une déjà
  // partie — répondait « ok », et l'écran la retirait de la liste jusqu'au
  // rechargement (v422).
  const { data, error } = await supabase
    .from("domain_redirects")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")

  if (error) return serverError("redirects", error)
  if (!(data ?? []).length) return NextResponse.json({ error: "Redirection introuvable." }, { status: 404 })
  return NextResponse.json({ ok: true })
}
