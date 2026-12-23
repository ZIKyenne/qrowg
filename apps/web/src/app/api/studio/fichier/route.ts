// GET /api/studio/fichier?projet=<uuid>&format=<story|post|rappel|a4|carre|paysage|a5|a3|chevalet>[&version=<n>][&ecran=<n>]
//
// Le téléchargement d'un fichier du Studio. Les fichiers vivent dans un bucket
// PRIVÉ : aucune URL publique, aucun lien qui circule. La route vérifie la
// session, puis lit l'export SOUS RLS (propriétaire ou membre d'équipe) — un
// compte d'un autre espace ne lit aucune ligne et reçoit 404. Seulement alors
// la clé de service lit le fichier. Le lien du mail mène au projet, derrière la
// connexion : il ne périme pas, et ne donne rien à qui le trouverait.

import { NextRequest, NextResponse } from "next/server"
import { estUnPrechargement, REPONSE_AU_PRECHARGEMENT } from "@/lib/prechargement"
import { espaceStudio, projetAccessible } from "@/lib/studio/espace"
import { diffusionPossible, type Projet } from "@/lib/studio/projets"
import { BUCKET } from "@/lib/studio/moteur"
import { fichierDEssai } from "@/lib/studio/filigrane"
import { FORMAT_IDS, estUnPapier, type FormatId } from "@/lib/studio/scene"
import { evenement, noterEvenement, noterFichierRecupere, origineDuFichier } from "@/lib/studio/mesures"

import { UUID } from "@/lib/studio/identifiant"

export async function GET(req: NextRequest) {
  // Un préchargement n'est pas un téléchargement (v589) : rien n'est lu, rien n'est noté.
  if (estUnPrechargement(req.headers)) return new NextResponse(null, REPONSE_AU_PRECHARGEMENT)
  const u = new URL(req.url)
  const projet = u.searchParams.get("projet") ?? ""
  const format = u.searchParams.get("format") ?? ""
  const versionBrute = u.searchParams.get("version")
  const version = versionBrute === null ? null : Number(versionBrute)
  // Un programme dense a plusieurs écrans (story 1/2, 2/2) ; 1 par défaut.
  const ecran = Number(u.searchParams.get("ecran") ?? "1")
  if (!UUID.test(projet) || !(FORMAT_IDS.includes(format as FormatId) || estUnPapier(format)) || (version !== null && !Number.isInteger(version)) || !Number.isInteger(ecran) || ecran < 1 || ecran > 99) {
    return NextResponse.json({ error: "Demande invalide." }, { status: 400 })
  }
  const e = await espaceStudio()
  if (!e) return NextResponse.json({ error: "Connectez-vous pour télécharger ce fichier." }, { status: 401 })

  // La création, lue sous RLS : sa version courante et ce qui bloque sa diffusion.
  const p = await projetAccessible(e, projet)
  if (!p) return NextResponse.json({ error: "Fichier introuvable, ou pas encore prêt." }, { status: 404 })
  const voulue = version ?? p.version
  const d = diffusionPossible({ conflits: [], a_confirmer: [], ...p } as unknown as Projet, voulue)
  if (!d.ok) return NextResponse.json({ error: d.phrase }, { status: 409 })

  let q = e.supabase.from("studio_exports").select("id, user_id, chemin, fichier, statut, version").eq("projet_id", projet).eq("format", format).eq("ecran", ecran).eq("statut", "pret")
  q = q.eq("version", voulue)
  const { data: lignes } = await q.order("version", { ascending: false }).limit(1)
  const ex = lignes?.[0]
  // v541 : un fichier d'essai (filigrane) n'est plus servi à un compte passé à la formule — l'éditeur le refait.
  if (!ex?.chemin || (!p.essai && fichierDEssai(ex.chemin))) return NextResponse.json({ error: "Fichier introuvable, ou pas encore prêt." }, { status: 404 })

  // D4 : `precharge=1` — l'éditeur prend le fichier d'avance pour que « Partager » ouvre la feuille dès le toucher
  // (sur iPhone, l'autorisation du geste expire pendant un téléchargement) ; rien n'est compté : ce n'est pas un
  // téléchargement. `noter=1` — le partage parti du fichier préchargé : on compte, sans renvoyer le fichier.
  const precharge = u.searchParams.get("precharge") === "1"
  const seulementNoter = !precharge && u.searchParams.get("noter") === "1"
  const { data: blob, error } = seulementNoter ? { data: null, error: null } : await e.admin.storage.from(BUCKET).download(ex.chemin)
  if (!seulementNoter && (error || !blob)) {
    // v600 : la ligne disait « prêt » pour un objet que le stockage ne rend pas — et `assurerExport` rend la main sur
    // « prêt » : l'erreur revenait à chaque clic, jusqu'à une modification de l'annonce. La ligne passe en échec :
    // l'éditeur propose de refaire le fichier, et la prochaine demande le rend vraiment.
    await e.admin.from("studio_exports").update({ statut: "echec", erreur: "Fichier absent du stockage.", maj_le: new Date().toISOString() }).eq("id", ex.id)
    return NextResponse.json({ error: "Le fichier n'a pas pu être lu. Rouvrez l'annonce dans le Studio : il s'y refait." }, { status: 502 })
  }
  if (!precharge) {
  await e.admin.from("studio_exports").update({ telecharge_le: new Date().toISOString() }).eq("id", ex.id)
  // Le premier téléchargement d'une version = un pack récupéré (la clé l'empêche de compter deux fois).
  await noterEvenement(e.admin, evenement("pack_recupere", `recup:${projet}:${ex.version}`, ex.user_id, { projet_id: projet, format }))
  // Fichier récupéré, par support et par version ; « partage » = la feuille de partage du téléphone
  // a été demandée (un signal technique : ce n'est PAS une publication) ; `depuis=afaire` = arrivé par le raccourci.
  await noterFichierRecupere(e.admin, { projet, version: ex.version, format, userId: ex.user_id, usage: p.usage, creeLe: p.cree_le,
    origine: origineDuFichier(u.searchParams.get("via"), u.searchParams.get("depuis")) })
  }
  if (seulementNoter) return new NextResponse(null, { status: 204, headers: { "cache-control": "private, no-store" } })

  const type = ex.fichier?.endsWith(".pdf") ? "application/pdf" : "image/png"
  const nom = String(ex.fichier ?? `creation.${type === "application/pdf" ? "pdf" : "png"}`).replace(/[^a-z0-9.-]/gi, "-")
  return new NextResponse(blob, {
    headers: {
      "content-type": type,
      "content-disposition": `${u.searchParams.get("voir") === "1" ? "inline" : "attachment"}; filename="${nom}"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  })
}
