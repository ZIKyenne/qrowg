import { utilisateurDesCookies, estDeLaMaison } from "@/lib/visiteurDeLaMaison"
import { NextRequest, NextResponse } from "next/server"
import { KIND_SIGNATURE } from "@/lib/signatureQrowg"
import { createAdminClient } from "@/lib/supabase/server"
import { rateLimit, ipOf } from "@/lib/rateLimit"
import { signalerErreur } from "@/lib/erreursProd"

// Plafond de lignes d'événements par appel (cf. lib/trackEngagement : ≤ 60 taps
// + un « vu » et une durée par bloc).
const LIGNES_EVENEMENTS_MAX = 80
import { estUnScan } from "@/lib/premierScan"
import { previenirPremierScan } from "@/lib/premierScanEnvoi"
import { sourceRetenue, appareilRetenu } from "@/lib/sourceVue"
import { supportDeLaVisite } from "@/lib/supportProuve"
import { estUnRobot } from "@/lib/robots"
import { vueACompterEnBase } from "@/lib/compteursDePage"

// Endpoint de tracking (vues / clics / événements d'engagement). Remplace les
// inserts anonymes directs (RLS "insert with check(true)") qui permettaient
// d'empoisonner les analytics et de gonfler les quotas. Ici : insert via le
// service role, rate-limité, page vérifiée (publiée), colonnes whitelistées.
export const runtime = "nodejs"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
// `KIND_SIGNATURE` vient du module partagé : le client et cette liste blanche
// lisent LA MÊME constante. Écrite à la main des deux côtés, elle finirait par
// diverger — et la route jetterait la ligne en répondant `ok`, donc sans bruit.
const EVENT_KINDS = new Set(["scroll", "impression", "tap", "dwell", KIND_SIGNATURE])

function str(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null
  const s = v.slice(0, max)
  return s || null
}
function num01(v: unknown): number { const n = Number(v); return n >= 0 && n <= 1 ? Math.round(n * 1000) / 1000 : 0 }
function clampNum(v: unknown, lo: number, hi: number): number { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : 0 }

const CLE_ETRANGERE = "23503"

// Insert résilient pour l'attribution par support : tente avec qr_source ; si la colonne
// n'existe pas encore (migration non appliquée), réessaie SANS -> le tracking ne casse jamais.
// Même règle pour le bloc : retiré du brouillon mais encore en ligne (D1-B), il n'existe
// plus en base et la clé étrangère refuse la ligne — le clic s'écrit alors sans lui.
// Renvoie l'identifiant de la ligne écrite (null si l'écriture a échoué) : l'alerte
// « premier scan » s'en sert pour savoir si c'est bien elle qui a écrit la première.
async function insertTracked(admin: any, table: string, row: Record<string, unknown>, qs: string | null): Promise<string | null> {
  let ligne: Record<string, unknown> = qs ? { ...row, qr_source: qs } : row
  for (;;) {
    const { data, error } = await admin.from(table).insert(ligne).select("id").maybeSingle()
    if (!error) return (data as { id?: string } | null)?.id ?? null
    // Chaque tour retire une colonne : la boucle s'arrête toujours.
    if (error.code === CLE_ETRANGERE && ligne.block_id) ligne = { ...ligne, block_id: null }
    else if ("qr_source" in ligne) { const { qr_source: _support, ...reste } = ligne; ligne = reste }
    else { await refusSignale(table, error); return null }
  }
}

// Le visiteur n'a pas à savoir qu'une mesure s'est perdue, mais quelqu'un doit
// l'apprendre : la contrainte de `page_events` refusait le type `badge`, et pas un
// clic sur la signature n'a été enregistré de v173 au 14 déc. sans que rien ne crie.
async function refusSignale(table: string, error: { code?: string; message?: string }) {
  await signalerErreur({ origine: "serveur", message: `Suivi : écriture refusée dans ${table} — ${error.message ?? ""}`, lieu: "/api/track", genre: error.code })
}

export async function POST(req: NextRequest) {
  try {
    if (!(await rateLimit("track:" + ipOf(req), 60, 60_000))) return NextResponse.json({ ok: false }, { status: 429 })
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== "object") return NextResponse.json({ ok: false }, { status: 400 })

    // Un programme qui ouvre la page (navigateur sans tête, robot d'audit, sonde
    // de disponibilité) exécute le script et appelle cet endpoint comme un
    // visiteur. Il n'en est pas un : rien ne s'écrit. La requête répond « ok »
    // pour ne rien apprendre à qui sonde — cf. lib/robots.ts.
    if (estUnRobot(req.headers.get("user-agent"))) return NextResponse.json({ ok: true, skipped: true })

    const { type, pageId } = body as { type?: string; pageId?: string }
    if (!pageId || typeof pageId !== "string" || !UUID.test(pageId)) return NextResponse.json({ ok: false }, { status: 400 })

    const admin = createAdminClient()
    // La page doit exister et être publiée (empêche l'insertion pour des pages fantômes).
    const { data: page } = await admin.from("pages").select("id, user_id, team_id").eq("id", pageId).eq("status", "published").maybeSingle()
    if (!page) return NextResponse.json({ ok: true, skipped: true })
    // Le commerçant sur sa propre page (démonstration, vérification) : rien ne
    // s'écrit — ni vue, ni clic, ni défilement (voir lib/visiteurDeLaMaison).
    if (await estDeLaMaison(admin, await utilisateurDesCookies(req.cookies.getAll()), page as any)) return NextResponse.json({ ok: true, skipped: true })

    // Le support de cette visite, prouvé : le code vient de l'URL de la page
    // appelante (en-tête Referer, posé par le navigateur sur une requête de même
    // origine), et il doit MENER à cette page. Il était AUSSI accepté depuis le
    // corps de la requête — or le code d'un support est imprimé sur l'affiche et
    // l'identifiant de la page est dans le HTML public : n'importe qui pouvait
    // s'inscrire autant de scans qu'il voulait sous le support de son choix, et
    // le premier envoyait « Votre premier scan » au commerçant. Voir
    // lib/supportProuve, qui tient la même règle pour /api/leads.
    const qs = await supportDeLaVisite(admin, req.headers.get("referer"), pageId)
    const scanProuve = qs !== null

    if (type === "view") {
      // Une deuxième limite, par page : la première est globale par IP (60/min) et
      // laissait boucler sur une seule page. Le même plafond que la redirection.
      if (!(await rateLimit(`track:vue:${pageId}:${ipOf(req)}`, 20, 60_000))) return NextResponse.json({ ok: true, skipped: true })
      const source = sourceRetenue(body.source, scanProuve)
      const idVue = await insertTracked(admin, "page_views", {
        country: (req.headers.get("x-vercel-ip-country") || "").slice(0, 2).toUpperCase() || null,
        page_id: pageId,
        source,
        referrer: str(body.referrer, 200),
        device: appareilRetenu(body.device),
        session_id: str(body.session_id, 80),
      }, qs)
      // « Alertes de scans » : le tout premier scan d'une page prévient son
      // propriétaire. C'est le seul email du produit qui ne dépend d'aucun cron.
      // L'email « premier scan » ne part que sur un scan PROUVÉ : il partait
      // jusqu'ici sur la seule parole du client, donc au premier appel fabriqué.
      if (scanProuve && estUnScan(source)) await previenirPremierScan(admin, pageId, idVue)

      // `pages.total_views` n'était incrémenté que par le trigger du schéma, et
      // ce trigger écoute `scans` : la colonne appelée « vues » ne comptait que
      // les scans du QR. Une page à 40 scans et 300 visites par lien affichait
      // « 40 vues » (lot v94). On compte ici, et seulement ici, celles que
      // personne ne comptait — sans doubler celles que le trigger a déjà vues.
      //
      // Lecture puis écriture : sans fonction SQL, l'incrément n'est pas
      // atomique. Deux vues simultanées peuvent n'en compter qu'une — le chiffre
      // reste prudent, jamais gonflé, et il vaut mieux que les 12 % d'avant.
      if (idVue && vueACompterEnBase(scanProuve)) {
        try {
          const { data: pv } = await admin.from("pages").select("total_views").eq("id", pageId).maybeSingle()
          await admin.from("pages").update({ total_views: ((pv as { total_views?: number } | null)?.total_views ?? 0) + 1 }).eq("id", pageId)
        } catch { /* un compteur raté ne doit pas faire échouer le suivi */ }
      }

    } else if (type === "click") {
      if (!str(body.clickTarget, 500)) return NextResponse.json({ ok: true })
      await insertTracked(admin, "block_clicks", {
        page_id: pageId,
        block_id: str(body.blockId, 200),
        click_target: str(body.clickTarget, 500),
      }, qs)
    } else if (type === "events") {
      // Inondation : 300 lignes × 60 appels/min/IP sans limite par page. Une
      // session réelle envoie un lot par page (blocs vus, durées, quelques taps).
      if (!(await rateLimit(`track:events:${pageId}:${ipOf(req)}`, 10, 60_000))) return NextResponse.json({ ok: true, skipped: true })
      const rows = Array.isArray(body.rows) ? body.rows.slice(0, LIGNES_EVENEMENTS_MAX) : []
      const clean = rows
        .filter((r: any) => r && EVENT_KINDS.has(r.kind))
        .map((r: any) => {
          const base: Record<string, unknown> = { page_id: pageId, kind: r.kind, ref: str(r.ref, 200) || "-" }
          if (r.kind === "tap") { base.x = num01(r.x); base.y = num01(r.y) }
          if (r.kind === "dwell") { base.value = clampNum(r.value, 0, 86400) }
          return base
        })
      if (clean.length) {
        const { error } = await admin.from("page_events").insert(clean)
        if (error) await refusSignale("page_events", error)
      }
    } else {
      return NextResponse.json({ ok: false }, { status: 400 })
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
