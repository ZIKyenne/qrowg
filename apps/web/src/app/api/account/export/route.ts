// Export des donnees personnelles (droit RGPD a la portabilite). Le client
// est authentifie via la session : la RLS restreint naturellement chaque
// requete aux donnees de l'utilisateur (pas besoin du service-role).
//
// Il lisait CINQ tables sur les vingt et une qui portent les données d'un
// compte : le commerçant repartait avec ses pages et ses messages, sans une
// seule ligne de mesure — sans ce pour quoi il paie. La liste de ce qu'un compte
// possède vit désormais dans `lib/donneesDuCompte`, avec, pour chaque table
// écartée, la raison écrite (lot v119).
import type { SupabaseClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { aujourdHuiDuCommerce } from "@/lib/jourDuCommerce"
import {
  tablesAExporter, tablesEcartees, sansLesSecrets, phraseExportCoupe,
  filtreDuRattachement, PLAFOND_PAR_TABLE, type TableDuCompte, type Perimetre,
} from "@/lib/donneesDuCompte"

export async function GET() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 })
  const uid = user.id

  // Les pages d'abord : plusieurs tables ne se rattachent au compte qu'à
  // travers elles (blocs, scans, visites, clics, lecture).
  const { data: pagesData } = await supabase
    .from("pages").select("*").eq("user_id", uid).order("created_at", { ascending: true })
  const pages = pagesData ?? []
  const pageIds = pages.map((p: { id: string }) => p.id)

  // Le périmètre du compte : ce à quoi une table peut se rattacher. Les QR ne
  // sont relevés que si une table exportée s'y rattache — aujourd'hui aucune, et
  // c'est donc zéro lecture de plus.
  const formes = new Set(tablesAExporter().map(t => t.rattachement.par))
  const idsDe = async (table: string): Promise<string[]> => {
    const { data } = await (supabase as unknown as SupabaseClient)
      .from(table).select("id").eq("user_id", uid)
    return ((data ?? []) as { id: string }[]).map(l => l.id)
  }
  const perimetre: Perimetre = {
    uid,
    pageIds,
    qrIds: formes.has("qr_code_id") ? await idsDe("qr_codes") : [],
    instantIds: formes.has("instant_qr_id") ? await idsDe("instant_qrs") : [],
  }

  const donnees: Record<string, unknown> = {}
  const coupees: string[] = []

  async function lire(t: TableDuCompte): Promise<void> {
    if (t.table === "pages") { donnees.pages = pages; return }
    // Un seul juge borne la lecture au compte (lib/donneesDuCompte). Rien ne se
    // lit sans filtre : `rien` veut dire périmètre vide, donc table vide.
    const f = filtreDuRattachement(t.rattachement, perimetre)
    if ("rien" in f) { donnees[t.table] = []; return }
    // Table choisie à l'exécution (liste de lib/donneesDuCompte) : le client typé ne peut pas
    // la connaître à la compilation. Client non typé, pour ce seul parcours générique.
    const base = (supabase as unknown as SupabaseClient).from(t.table).select("*").limit(PLAFOND_PAR_TABLE)
    const q = "valeurs" in f ? base.in(f.colonne, f.valeurs) : base.eq(f.colonne, f.valeur)
    const { data } = await q
    const lignes = sansLesSecrets((data ?? []) as Record<string, unknown>[], t.colonnesRetirees)
    if (lignes.length >= PLAFOND_PAR_TABLE) coupees.push(t.quoi)
    donnees[t.table] = lignes
  }

  // Séquentiel : une trentaine de lectures en parallèle sur une seule session
  // Supabase sature le pool et fait échouer l'export au lieu de le ralentir.
  for (const t of tablesAExporter()) await lire(t)

  const profil = donnees.profiles
  const payload = {
    export_version: 2,
    generated_at: new Date().toISOString(),
    account: { id: uid, email: user.email, created_at: user.created_at },
    // `profiles` est une ligne unique : on la rend telle quelle, pas en tableau.
    profile: Array.isArray(profil) ? (profil[0] ?? null) : (profil ?? null),
    ...Object.fromEntries(Object.entries(donnees).filter(([k]) => k !== "profiles")),
    // Ce qui n'est pas là, et pourquoi : un export muet sur ses manques laisse
    // croire qu'il est complet.
    non_exporte: tablesEcartees(),
    ...(phraseExportCoupe(coupees) ? { note: phraseExportCoupe(coupees) } : {}),
  }

  const date = aujourdHuiDuCommerce()
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="qrowg-export-${date}.json"`,
      "Cache-Control": "no-store",
    },
  })
}
