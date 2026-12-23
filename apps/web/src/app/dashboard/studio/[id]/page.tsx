// Une création du Studio. Page serveur : session, lecture SOUS RLS (un projet
// d'un autre espace → 404), puis l'éditeur (îlot client).
import { notFound, redirect } from "next/navigation"
import { espaceStudio, projetAccessible } from "@/lib/studio/espace"
import { jourCourt, modele } from "@/lib/studio/modeles"
import { ecartsEntre, resumeDesEcarts } from "@/lib/studio/parcours"
import { supportsAttendus } from "@/lib/studio/projets"
import { contexteDeLaPage } from "@/lib/studio/pageDuStudio"
import { qrAutorise } from "@/lib/studio/destination"
import { fichierDEssai } from "@/lib/studio/filigrane"
import { compteRelie, envDeLaPublication, publicationOuverte } from "@/lib/studio/publication"
import { AFFICHE_AU_QR_DE_LA_PAGE, phraseDeLAffiche, scansDeLAffiche, tiragesOuverts } from "@/lib/studio/tirages"
import { isoDuJour } from "@/lib/studio/faits"
import { FORMAT_IDS } from "@/lib/studio/scene"
import { dateChezLeCommerce, FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"
import { EditeurStudio, type ExportVu, type SupportVu } from "./EditeurStudio"
import { roleSur } from "../ecriture"
import { roleAtLeast } from "@/lib/team"

// Un fichier d'imprimeur (v531) est rendu à 300 points par pouce : jusqu'à une vingtaine de secondes.
// Les actions lancées depuis cette page (préparer un fichier) héritent de cette durée.
export const maxDuration = 60

export const metadata = { title: "Studio — création" }

export default async function PageCreation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const e = await espaceStudio()
  if (!e) redirect(`/auth/login?redirect=/dashboard/studio/${encodeURIComponent(id)}`)
  const p = await projetAccessible(e, id)
  if (!p || !modele(p.modele_id, p.usage)) notFound()
  const [{ data: exports }, { data: supports }, ctx] = await Promise.all([
    e.supabase.from("studio_exports").select("format, ecran, version, statut, fichier, chemin, erreur, telecharge_le").eq("projet_id", id),
    e.supabase.from("studio_supports").select("support, statut, version_publiee, a_relire, echeance").eq("projet_id", id),
    contexteDeLaPage(e, p.page_id),
  ])
  const m = modele(p.modele_id, p.usage)!
  // v539 : le QR propre à l'affiche et ses scans (rien sans STUDIO_QR_TIRAGE, ni avant le premier fichier A4).
  const tirages = !p.essai && tiragesOuverts(process.env.STUDIO_QR_TIRAGE)
  const affiche = tirages ? await scansDeLAffiche(e.supabase, id, { appUrl: process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com", pageId: p.page_id }) : null
  // K2 : une affiche prête qui porte un QR mais n'a pas le sien (plafond de QR atteint…) le dit.
  const a4Pret = (exports ?? []).some((x: { format: string; statut: string }) => x.format === "a4" && x.statut === "pret")
  const phraseAffiche = affiche ? phraseDeLAffiche(affiche, jourCourt) : tirages && p.faits?.qr && a4Pret ? AFFICHE_AU_QR_DE_LA_PAGE : null
  // v543 : le compte Instagram relié (son nom seulement) et ce qui est déjà parti pour cette version. Rien sans STUDIO_PUBLICATION.
  const relie = publicationOuverte(envDeLaPublication()) && p.actif && !p.essai ? await compteRelie(e.admin, p.user_id, new Date()).catch(() => null) : null
  const parties = relie && !relie.expire
    ? (((await e.supabase.from("studio_publications").select("support, ecran").eq("projet_id", id).eq("version", p.version).eq("statut", "publie")).data ?? []) as { support: string; ecran: number }[]).map(x => `${x.support}-${x.ecran}`)
    : []
  const lus = (supports ?? []) as SupportVu[]
  // Les supports suivis sont ceux des formats retenus à la création ; à défaut, ceux du modèle.
  const ordre = supportsAttendus(m.formats)
  const tous = lus.length
    ? [...lus].sort((a, b) => ordre.indexOf(a.support) - ordre.indexOf(b.support))
    : ordre.map(s => ({ support: s, statut: "a_faire", version_publiee: null, a_relire: false, echeance: null }))
  // P1.4 : ce qui a changé depuis la version DIFFUSÉE de chaque support à refaire (sous RLS).
  const diffusees = [...new Set(tous.filter(s => s.a_relire && s.version_publiee && s.version_publiee !== p.version).map(s => s.version_publiee!))]
  const { data: anciennes } = diffusees.length
    ? await e.supabase.from("studio_versions").select("version, faits").eq("projet_id", id).in("version", diffusees)
    : { data: [] as { version: number; faits: Record<string, string> }[] }
  const ecartsPublies = Object.fromEntries(tous.filter(s => s.a_relire && s.version_publiee).map(s => {
    const avant = (anciennes ?? []).find((v: { version: number }) => v.version === s.version_publiee)?.faits as Record<string, string> | undefined
    return [s.support, avant ? resumeDesEcarts(ecartsEntre(avant, p.faits), jourCourt) : []]
  }))
  return (
    <div style={{ padding: "clamp(16px, 3vw, 32px)", maxWidth: 1180, margin: "0 auto" }}>
      <EditeurStudio
        peutSupprimer={roleAtLeast(await roleSur(e, p.user_id), "admin")}
        projet={{ id: p.id, usage: p.usage, modele_id: p.modele_id, identite: p.identite, faits: p.faits, conflits: p.conflits ?? [], alertes: p.alertes ?? [], retouches: p.retouches ?? {}, version: p.version, etat: p.etat, source_type: p.source_type, actif: p.actif, essai: p.essai, instagram: relie && !relie.expire ? { nom: relie.nom, publiees: parties } : null, a_confirmer: p.a_confirmer ?? [], alcool: !!p.alcool, relu_version: p.relu_version ?? null }}
        // v541 : un fichier d'essai, pour un compte passé à la formule, n'est plus « prêt » : l'éditeur le refait sans filigrane.
        exports={((exports ?? []) as (ExportVu & { chemin?: string | null })[]).filter(x => FORMAT_IDS.includes(x.format) && (p.essai || !(x.statut === "pret" && fichierDEssai(x.chemin)))).map(({ chemin: _chemin, ...x }) => x)}
        aujourdhui={isoDuJour(dateChezLeCommerce(new Date(), FUSEAU_DEFAUT))}
        supports={tous}
        ecartsPublies={ecartsPublies}
        affiche={phraseAffiche}
        qrAffiche={affiche?.qr ?? null}
        page={ctx ? {
          titre: ctx.titre, photos: ctx.photos, lien: ctx.destination?.lien ?? null, publiee: !!ctx.destination, suivi: !!ctx.destination?.suivi,
          // Le QR enregistré mène-t-il toujours là où le serveur le placerait aujourd'hui ?
          qrAJour: !p.faits?.qr || qrAutorise(p.faits.qr, ctx.destination),
        } : null}
      />
    </div>
  )
}
