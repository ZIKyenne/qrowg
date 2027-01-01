// Banc d'essai de « Mon établissement » : l'écran réel, les fiches calculées par le vrai
// moteur sur un modèle de page (aucune base). ?vide=1 : une page sans aucun bloc.
// GATÉ : 404 en production.
import { notFound } from "next/navigation"
import { harnessAutorise } from "../gate"
import MonEtablissement from "@/app/dashboard/pages/[id]/MonEtablissement"
import { fichesDeLEtablissement } from "@/lib/monEtablissement"
import { PAGE_TEMPLATES } from "@/app/dashboard/builder/page-templates"

export const dynamic = "force-dynamic"

export default async function E2EEtablissement({ searchParams }: { searchParams?: Promise<{ vide?: string }> }) {
  if (!harnessAutorise()) notFound()
  const { vide } = (await searchParams) ?? {}
  const blocs = vide === "1" ? [] : PAGE_TEMPLATES.find(t => t.key === "resto_pub")!.blocks
    .map((b, i) => ({ id: `b${i}`, type: b.type, content: { ...(b as any).content }, position: i }))
  return <MonEtablissement page={{ id: "demo", title: "Le Pub du coin", slug: "pub-du-coin", status: vide === "1" ? "draft" : "published" }}
    fiches={fichesDeLEtablissement("demo", blocs, vide === "1" ? 0 : 14, new Date())} />
}
