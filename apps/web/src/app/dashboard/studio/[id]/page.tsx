// Une création du Studio. Page serveur : session, lecture SOUS RLS (un projet
// d'un autre espace → 404), puis l'éditeur (îlot client).
import { notFound, redirect } from "next/navigation"
import { espaceStudio, projetAccessible } from "@/lib/studio/espace"
import { modele } from "@/lib/studio/modeles"
import { supportsAttendus } from "@/lib/studio/projets"
import { contexteDeLaPage } from "@/lib/studio/pageDuStudio"
import { qrAutorise } from "@/lib/studio/destination"
import { isoDuJour } from "@/lib/studio/faits"
import { dateChezLeCommerce, FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"
import { EditeurStudio, type ExportVu, type SupportVu } from "./EditeurStudio"

export const metadata = { title: "Studio — création" }

export default async function PageCreation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const e = await espaceStudio()
  if (!e) redirect(`/auth/login?redirect=/dashboard/studio/${encodeURIComponent(id)}`)
  const p = await projetAccessible(e, id)
  if (!p || !modele(p.modele_id, p.usage)) notFound()
  const [{ data: exports }, { data: supports }, ctx] = await Promise.all([
    e.supabase.from("studio_exports").select("format, ecran, version, statut, fichier, erreur").eq("projet_id", id),
    e.supabase.from("studio_supports").select("support, statut, version_publiee, a_relire, echeance").eq("projet_id", id),
    contexteDeLaPage(e, p.page_id),
  ])
  const m = modele(p.modele_id, p.usage)!
  const lus = (supports ?? []) as SupportVu[]
  // Les supports suivis sont ceux des formats retenus à la création ; à défaut, ceux du modèle.
  const ordre = supportsAttendus(m.formats)
  const tous = lus.length
    ? [...lus].sort((a, b) => ordre.indexOf(a.support) - ordre.indexOf(b.support))
    : ordre.map(s => ({ support: s, statut: "a_faire", version_publiee: null, a_relire: false, echeance: null }))
  return (
    <div style={{ padding: "clamp(16px, 3vw, 32px)", maxWidth: 1180, margin: "0 auto" }}>
      <EditeurStudio
        projet={{ id: p.id, usage: p.usage, modele_id: p.modele_id, identite: p.identite, faits: p.faits, conflits: p.conflits ?? [], alertes: p.alertes ?? [], retouches: p.retouches ?? {}, version: p.version, etat: p.etat, source_type: p.source_type, actif: p.actif, a_confirmer: p.a_confirmer ?? [], alcool: !!p.alcool, relu_version: p.relu_version ?? null }}
        exports={(exports ?? []) as ExportVu[]}
        aujourdhui={isoDuJour(dateChezLeCommerce(new Date(), FUSEAU_DEFAUT))}
        supports={tous}
        page={ctx ? {
          titre: ctx.titre, photos: ctx.photos, lien: ctx.destination?.lien ?? null, publiee: !!ctx.destination, suivi: !!ctx.destination?.suivi,
          // Le QR enregistré mène-t-il toujours là où le serveur le placerait aujourd'hui ?
          qrAJour: !p.faits?.qr || qrAutorise(p.faits.qr, ctx.destination),
        } : null}
      />
    </div>
  )
}
