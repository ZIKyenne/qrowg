// GET /api/studio/pack?projet=<uuid>
//
// Tous les fichiers PRÊTS de la version courante d'une création, en un seul
// .zip, avec la légende Instagram en texte. Avant : trois ou quatre
// téléchargements un par un pour une seule annonce.
//
// Mêmes garde-fous que /api/studio/fichier : session obligatoire, création lue
// SOUS RLS (propriétaire ou membre d'équipe ; un autre espace ne lit rien et
// reçoit 404), puis seulement la clé de service lit le bucket privé.

import { NextRequest, NextResponse } from "next/server"
import { estUnPrechargement, REPONSE_AU_PRECHARGEMENT } from "@/lib/prechargement"
import { espaceStudio, projetAccessible } from "@/lib/studio/espace"
import { diffusionPossible, type Projet } from "@/lib/studio/projets"
import { BUCKET } from "@/lib/studio/moteur"
import { fichierDEssai } from "@/lib/studio/filigrane"
import { legendeFinale } from "@/lib/studio/legendePerso"
import { titreDuProjet } from "@/lib/studio/titres"
import { slugifyBase } from "@/lib/slug"
import { evenement, noterEvenement, noterFichierRecupere, origineDuFichier } from "@/lib/studio/mesures"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function GET(req: NextRequest) {
  // Un préchargement n'est pas un téléchargement (v589) : rien n'est lu, rien n'est noté.
  if (estUnPrechargement(req.headers)) return new NextResponse(null, REPONSE_AU_PRECHARGEMENT)
  const u = new URL(req.url)
  const projet = u.searchParams.get("projet") ?? ""
  if (!UUID.test(projet)) return NextResponse.json({ error: "Demande invalide." }, { status: 400 })
  const e = await espaceStudio()
  if (!e) return NextResponse.json({ error: "Connectez-vous pour télécharger ces fichiers." }, { status: 401 })
  const p = await projetAccessible(e, projet)
  if (!p) return NextResponse.json({ error: "Création introuvable." }, { status: 404 })
  const d = diffusionPossible({ conflits: [], a_confirmer: [], ...p } as unknown as Projet, p.version)
  if (!d.ok) return NextResponse.json({ error: d.phrase }, { status: 409 })

  const { data: lignes } = await e.supabase.from("studio_exports").select("id, chemin, fichier, format, ecran")
    .eq("projet_id", projet).eq("version", p.version).eq("statut", "pret")
  type Ligne = { id: string; chemin: string | null; fichier: string | null; format: string; ecran: number }
  const prets = ((lignes ?? []) as Ligne[]).filter((x): x is Ligne & { chemin: string } => !!x.chemin)
    // v541 : un fichier d'essai (filigrane) ne part pas dans le pack d'un compte passé à la formule — il se refait d'abord.
    .filter(x => p.essai || !fichierDEssai(x.chemin))
  if (!prets.length) return NextResponse.json({ error: "Aucun fichier prêt pour cette version." }, { status: 404 })

  const JSZip = (await import("jszip")).default
  const zip = new JSZip()
  const vus = new Set<string>()
  for (const x of prets) {
    const { data: blob, error } = await e.admin.storage.from(BUCKET).download(x.chemin)
    if (error || !blob) return NextResponse.json({ error: "Un fichier n'a pas pu être lu. Relancez-le depuis le Studio." }, { status: 502 })
    let nom = String(x.fichier ?? `${x.format}-${x.ecran}`).replace(/[^a-z0-9.-]/gi, "-")
    while (vus.has(nom)) nom = `${x.ecran}-${nom}`
    vus.add(nom)
    zip.file(nom, new Uint8Array(await blob.arrayBuffer()))
  }
  zip.file("legende-instagram.txt", legendeFinale(p.usage, p.faits ?? {}, p.a_confirmer ?? []).texte + "\n")

  const contenu = await zip.generateAsync({ type: "uint8array", compression: "STORE" })
  await e.admin.from("studio_exports").update({ telecharge_le: new Date().toISOString() }).in("id", prets.map(x => x.id))
  await noterEvenement(e.admin, evenement("pack_recupere", `recup:${projet}:${p.version}`, p.user_id, { projet_id: projet }))
  // Le .zip livre chaque support : chacun est un fichier récupéré (voie « pack »).
  const origine = origineDuFichier(null, u.searchParams.get("depuis"), true)
  for (const format of new Set(prets.map(x => x.format))) {
    await noterFichierRecupere(e.admin, { projet, version: p.version, format, userId: p.user_id, usage: p.usage, creeLe: p.cree_le, origine })
  }

  const base = slugifyBase(titreDuProjet({ usage: p.usage, faits: p.faits ?? {} })) || "creation"
  return new NextResponse(contenu as unknown as BodyInit, {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="${base}-v${p.version}.zip"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  })
}
