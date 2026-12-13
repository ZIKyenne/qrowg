// /api/signalements — un visiteur signale une page ou un QR (vague 2, point 6).
//
// Porte ouverte à tous par nature (celui qui tombe sur une arnaque n'a pas de
// compte) : corps borné, débit borné par adresse et au total, et seul ce qui
// EXISTE ici peut être signalé — sinon la boîte des administrateurs devient un
// relais de spam. L'auteur n'est pas enregistré (ni adresse IP, ni compte) ;
// seul le contact qu'il choisit de laisser est gardé.
//
// Écrit dans `signalements` ; prévient les ADMIN_EMAILS (20 par heure au plus).
// Table absente (migration pas encore appliquée) : l'e-mail part quand même.

import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/server"
import { ipOf, rateLimit } from "@/lib/rateLimit"
import { administrateurs } from "@/lib/admin"
import { EMAIL_FROM } from "@/lib/emailFrom"
import { texteDeLEmail } from "@/lib/emailLayout"
import { fetchBorne } from "@/lib/appelQuiNAttendPas"
import { validerSignalement, type Signalement } from "@/lib/signalement"
import { sujetDuSignalement, corpsDuSignalement } from "@/lib/alerteDeSignalement"

const CORPS_MAX = 4096
const ALERTES_PAR_HEURE = 20

type Base = ReturnType<typeof createAdminClient>

/** Ce qui est signalé existe-t-il ici ? `null` : la base n'a pas répondu. */
async function existe(base: Base, s: Signalement): Promise<boolean | null> {
  const r = s.cible === "page"
    ? await base.from("pages").select("id").eq("slug", s.reference).maybeSingle()
    : await base.from("qr_codes").select("id").eq("short_code", s.reference).maybeSingle()
  if (r.error) return null
  if (r.data) return true
  if (s.cible === "page") return false
  const i = await base.from("instant_qrs").select("id").eq("short_code", s.reference).maybeSingle()
  return i.error ? null : !!i.data
}

async function prevenir(s: Signalement): Promise<void> {
  const a = administrateurs()
  const cle = process.env.RESEND_API_KEY
  if (!a.length || !cle) return
  if (!(await rateLimit("alerte:signalements", ALERTES_PAR_HEURE, 60 * 60_000))) return
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://qrowg.com"
  const html = corpsDuSignalement(s, appUrl)
  try {
    await fetchBorne("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: EMAIL_FROM, to: a, subject: sujetDuSignalement(s), html, text: texteDeLEmail(html) }),
    }, "visiteur")
  } catch { /* l'enregistrement compte ; l'e-mail est un plus */ }
}

export async function POST(req: NextRequest) {
  const texte = await req.text().catch(() => "")
  if (!texte || texte.length > CORPS_MAX) return NextResponse.json({ error: "Signalement illisible." }, { status: 400 })
  let corps: unknown
  try { corps = JSON.parse(texte) } catch { return NextResponse.json({ error: "Signalement illisible." }, { status: 400 }) }
  const v = validerSignalement(corps)
  if (!v.ok) return NextResponse.json({ error: v.erreur }, { status: 400 })

  if (!(await rateLimit(`signalement:${ipOf(req)}`, 5, 10 * 60_000))
    || !(await rateLimit("signalement:total", 100, 60 * 60_000))) {
    return NextResponse.json({ error: "Trop de signalements en peu de temps. Réessayez dans quelques minutes." }, { status: 429 })
  }

  const base = createAdminClient()
  const trouve = await existe(base, v.signalement)
  if (trouve === null) return NextResponse.json({ error: "Le signalement n'a pas pu être enregistré. Réessayez dans un instant." }, { status: 503 })
  if (!trouve) return NextResponse.json({ error: "Ce contenu n'existe pas (ou plus) sur QRowg." }, { status: 404 })

  const { error } = await (base as any).from("signalements").insert(v.signalement)
  // Table absente : la migration n'est pas encore appliquée. Le signalement ne
  // se perd pas pour autant : il part aux administrateurs.
  const tableAbsente = !!error && (error.code === "42P01" || error.code === "PGRST205")
  if (error && !tableAbsente) return NextResponse.json({ error: "Le signalement n'a pas pu être enregistré. Réessayez dans un instant." }, { status: 503 })
  await prevenir(v.signalement)
  return NextResponse.json({ ok: true }, { status: 201 })
}
