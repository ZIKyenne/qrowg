import { createServerSupabaseClient, createAdminClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { estAdministrateur } from "@/lib/admin"
import { APPAREILS_HUMAINS } from "@/lib/robots"
import { calculerPilotage } from "@/lib/pilotage"
import { estPilote } from "@/lib/offrePilote"
import { mesuresDuParcours, mesuresDuStudio, type MesuresParcours, type MesuresStudio } from "@/lib/studio/mesures"
import { entonnoirParSemaine, type SemaineDuParcours } from "@/lib/studio/entonnoir"
import PilotageVue from "./PilotageVue"

export const metadata = { title: "Pilotage — QRowg" }
export const dynamic = "force-dynamic"

// Pilotage — l'entonnoir de croissance, depuis la base seule (audit du 14
// novembre, lot F ; décision du 16 : pas d'outil d'analyse en plus).
//
// Même doctrine que /dashboard/croissance : `notFound()` pour qui n'est pas
// administrateur, `ADMIN_EMAILS` vide ⇒ personne. La lecture passe par le
// client service-role (tous les comptes), mais seuls des AGRÉGATS sortent de ce
// fichier : aucune adresse e-mail, aucun nom n'est transmis au navigateur (l'offre
// pilote ne montre que l'adresse publique des pages, déjà visible de tous).

const FENETRE_JOURS = 90
const PLAFOND = 50_000

export default async function PilotagePage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")
  if (!estAdministrateur(user.email)) notFound()

  const admin = createAdminClient()
  const depuis = new Date(Date.now() - FENETRE_JOURS * 864e5).toISOString()
  const [comptes, pages, scans, abonnements] = await Promise.all([
    admin.from("profiles").select("id, created_at, referred_by, pro_bonus_until").order("created_at", { ascending: true }).limit(PLAFOND),
    admin.from("pages").select("id, user_id, created_at, published_at, slug").order("created_at", { ascending: true }).limit(PLAFOND),
    admin.from("scans").select("page_id, scanned_at").gte("scanned_at", depuis).in("device", APPAREILS_HUMAINS).order("scanned_at", { ascending: true }).limit(PLAFOND),
    admin.from("subscriptions").select("user_id, status, plan, cancel_at_period_end").order("created_at", { ascending: true }).limit(PLAFOND),
  ])
  // Le Studio se lit à part : sa table peut ne pas exister encore (migration
  // à appliquer). Son absence ne cache pas le reste du pilotage.
  const evts = await (admin as any).from("studio_evenements").select("nom, user_id, duree_ms, octets, usage, projet_id, format, origine, cree_le").gte("cree_le", new Date(Date.now() - 30 * 864e5).toISOString()).order("cree_le", { ascending: false }).limit(PLAFOND)
  // Table absente (migration pas appliquée) ≠ base qui ne répond pas : deux phrases différentes.
  const tableAbsente = !!evts.error && (evts.error.code === "42P01" || evts.error.code === "PGRST205" || /does not exist|could not find the table/i.test(String(evts.error.message ?? "")))
  const studio: (MesuresStudio & { tronque: boolean; parcours: MesuresParcours; semaines: SemaineDuParcours[] }) | "absente" | "erreur" = evts.error ? (tableAbsente ? "absente" : "erreur")
    : { ...mesuresDuStudio(evts.data ?? []), parcours: mesuresDuParcours(evts.data ?? [], new Date()), semaines: entonnoirParSemaine(evts.data ?? [], new Date()), tronque: (evts.data ?? []).length >= PLAFOND }
  const erreur = [comptes, pages, scans, abonnements].find(r => r.error)?.error
  if (erreur) return <PilotageVue pilotage={null} erreur="La base n'a pas répondu : les chiffres ne sont pas affichés plutôt que faux." />

  const pilotage = calculerPilotage({
    comptes: (comptes.data ?? []).map((c: any) => ({ id: c.id, inscritLe: c.created_at, parrain: c.referred_by ?? null })),
    pages: (pages.data ?? []) as any,
    scans: (scans.data ?? []) as any,
    abonnements: (abonnements.data ?? []) as any,
  }, Date.now(), FENETRE_JOURS, user.id)
  // Offre pilote : les comptes dont le bonus dépasse un mois, désignés par
  // l'adresse PUBLIQUE de leur première page (rien de personnel ne sort).
  const slugDe = new Map<string, string>()
  for (const p of (pages.data ?? []) as any[]) if (p.slug && !slugDe.has(p.user_id)) slugDe.set(p.user_id, p.slug)
  const pilotes = ((comptes.data ?? []) as any[])
    .filter(c => estPilote(c))
    .map(c => ({ slug: slugDe.get(c.id) ?? null, fin: c.pro_bonus_until as string }))
    .sort((a, b) => a.fin.localeCompare(b.fin))
  return <PilotageVue pilotage={pilotage} studio={studio} pilotes={pilotes} />
}
