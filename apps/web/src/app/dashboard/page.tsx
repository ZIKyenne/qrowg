import { typeDuClic } from "@/lib/clicSansBloc"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import DashboardClient from "./DashboardClient"
import { avecCarte } from "@/app/dashboard/builder/shared-renderer/models/epuises"
import GoalsShell from "./goals/GoalsShell"
import { accessibleOwnerIds } from "@/lib/team"
import { destinationApresConnexion, ECHAPPE } from "./atterrissage"
import { APPAREILS_HUMAINS } from "@/lib/robots"
import { PAGES_LISTE, PAGES_MESUREES, FENETRE_OBJECTIFS_JOURS, LIGNES_AGREGEES } from "@/lib/perimetreDeMesure"
import { debutDuMois, debutDuJour, debutDuJourIlYA, serieDeJours, jourDuCommerce } from "@/lib/jourDuCommerce"

// Rendu SERVEUR des données initiales du dashboard : évite le 2e getUser() côté
// client + le waterfall de requêtes + le spinner. DashboardClient garde son
// load() pour rafraîchir après une mutation (suppression / publication).
export default async function DashboardPage({ searchParams }: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const ownerIds = await accessibleOwnerIds(supabase, user.id)
  // Une SEULE vague pour tout ce qui ne dépend que des propriétaires (20 nov.) :
  // profil, liste, pages mesurées et les deux comptes partaient en deux vagues
  // successives — un aller-retour vers la base de trop à chaque affichage.
  const [{ data: prof }, { data: pgs }, { data: pagesMesurees }, { count: pagesTotal }, { count: pagesPubliees }] = await Promise.all([
    supabase.from("profiles").select("full_name,plan,total_scans,avatar_url").eq("id", user.id).single(),
    supabase.from("pages").select("id,title,slug,status,total_views,created_at,blocks(type)").in("user_id", ownerIds).order("created_at", { ascending: false }).limit(PAGES_LISTE),
    supabase.from("pages").select("id,title,slug").in("user_id", ownerIds).order("created_at", { ascending: false }).limit(PAGES_MESUREES),
    supabase.from("pages").select("id", { count: "exact", head: true }).in("user_id", ownerIds),
    supabase.from("pages").select("id", { count: "exact", head: true }).in("user_id", ownerIds).eq("status", "published"),
  ])

  // Un compte qui n'a jamais rien créé n'a rien à administrer : on l'emmène
  // créer sa page au lieu de lui montrer un écran vide. Voir atterrissage.ts.
  const params = (await searchParams) ?? {}
  const lu = (k: string) => { const v = params[k]; return Array.isArray(v) ? v[0] : v }
  const versCreation = destinationApresConnexion({
    nbPages: (pgs ?? []).length,
    demande: lu("next"),
    dejaOriente: lu(ECHAPPE) === "1",
  })
  if (versCreation) redirect(versCreation)

  // Les vingt pages ci-dessus sont la LISTE de cartes : c'est la bonne taille
  // pour un écran, ce n'est pas un périmètre de mesure. Tout ce qui se COMPTE
  // ensuite — vues du mois, courbe de la semaine, objectifs de conversion — part
  // de la totalité des pages. Relevé du 14 septembre, compte à 26 pages : un
  // objectif « Toutes les pages » affichait 90 conversions pour 360, et un taux
  // de 20 % pour 8,9 % réels.
  // Deux comptes EXACTS, et deux nombres distincts : combien de pages existent,
  // et combien sont publiées. Le cockpit affichait jusqu'ici la longueur de la
  // liste ci-dessus (plafonnée à vingt) sous l'étiquette « Pages créées », et le
  // filtre de cette même liste sous « publiées » — voir
  // lib/comptesDuTableauDeBord pour le relevé.
  // (Ces deux comptes et les pages mesurées partent dans la vague ci-dessus.)
  const ids = (pagesMesurees ?? []).map((p: any) => p.id)

  let monthViews = 0, monthScans = 0, todayViews = 0, weekViews: number[] = []
  // Objectifs : la section vit désormais EN BAS du Dashboard (#objectifs), plus de page dédiée.
  const since90 = new Date(); since90.setDate(since90.getDate() - FENETRE_OBJECTIFS_JOURS)
  let goalClicks: any[] = [], goalViews: any[] = []
  if (ids.length) {
    // Le pendant SERVEUR de DashboardClient : sur Vercel il tourne en UTC, donc
    // il bornait le mois et le jour ailleurs que le navigateur du commerçant. Les
    // deux comptaient « ce mois-ci » sur deux mois différents (lot v108).
    const monthStart = debutDuMois()
    const todayStart = debutDuJour()
    const weekStart = debutDuJourIlYA(6)
    // Vues ET objectifs : une seule vague (ils ne dépendent que de `ids`).
    const [{ count: mCount }, { count: tCount }, { data: wRows }, gc, gv, { count: sCount }] = await Promise.all([
      supabase.from("page_views").select("id", { count: "exact", head: true }).in("page_id", ids).gte("viewed_at", monthStart).in("device", APPAREILS_HUMAINS),
      supabase.from("page_views").select("id", { count: "exact", head: true }).in("page_id", ids).gte("viewed_at", todayStart).in("device", APPAREILS_HUMAINS),
      supabase.from("page_views").select("viewed_at").in("page_id", ids).gte("viewed_at", weekStart).in("device", APPAREILS_HUMAINS).order("viewed_at", { ascending: false }).limit(LIGNES_AGREGEES),
      supabase.from("block_clicks").select("block_id, click_target, clicked_at, page_id, blocks(type)").in("page_id", ids).gte("clicked_at", since90.toISOString()).order("clicked_at", { ascending: false }).limit(LIGNES_AGREGEES),
      supabase.from("page_views").select("viewed_at, page_id").in("page_id", ids).gte("viewed_at", since90.toISOString()).in("device", APPAREILS_HUMAINS).order("viewed_at", { ascending: false }).limit(LIGNES_AGREGEES),
      // Scans du mois : la même période que les vues (30 déc. — la tuile disait « depuis le début »).
      supabase.from("scans").select("scanned_at", { count: "exact", head: true }).in("page_id", ids).gte("scanned_at", monthStart).in("device", APPAREILS_HUMAINS),
    ])
    goalClicks = (gc.data || []).map((c: any) => ({ block_id: c.block_id, click_target: c.click_target, clicked_at: c.clicked_at, page_id: c.page_id, block_type: typeDuClic(c) }))
    goalViews = gv.data || []
    monthViews = mCount ?? 0
    monthScans = sCount ?? 0
    todayViews = tCount ?? 0
    // Le rang se lit sur le JOUR, pas sur un écart de 24 h (lot v108).
    const jours = serieDeJours(7)
    const buckets = Array(jours.length).fill(0)
    for (const r of (wRows ?? [])) {
      const idx = jours.indexOf(jourDuCommerce((r as any).viewed_at))
      if (idx >= 0) buckets[idx]++
    }
    weekViews = buckets
  }

  return (
    <>
      <DashboardClient
        initialProfile={(prof as any) ?? null}
        initialPages={avecCarte(pgs as any) as any}
        initialMonthViews={monthViews}
        initialMonthScans={monthScans}
        initialTodayViews={todayViews}
        initialWeekViews={weekViews}
        initialPagesTotal={pagesTotal ?? null}
        initialPubliees={pagesPubliees ?? null}
      />
      {/* La section Objectifs partage la gouttière et la largeur du contenu
          (`.qd-page`) : sans elle, elle se recentrait sur 1180 px et ne
          s'alignait plus sur les cartes au-dessus. */}
      <section id="objectifs" className="qd-page" style={{ scrollMarginTop: 20, paddingTop: 0 }}>
        <GoalsShell clicks={goalClicks} pageViews={goalViews as any}
          pages={(pagesMesurees ?? []).map((p: any) => ({ id: p.id, title: p.title, slug: p.slug }))}
          pagesTotal={pagesTotal ?? null} />
      </section>
    </>
  )
}
