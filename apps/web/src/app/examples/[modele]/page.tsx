// Une page d'exemple, rendue par le VRAI moteur public — le même composant que la
// page d'un client publiée. Le visiteur voit exactement ce que verra quelqu'un qui
// scanne son QR code, sur son téléphone.
//
// Rien n'est en base : le contenu vient de page-templates.ts, la source des modèles.
// La page n'est pas indexée — une fiche « Le Bistrot Parisien » dans Google
// laisserait croire à un établissement réel, ce qu'elle n'est pas.

import type { Metadata } from "next"
import { notFound } from "next/navigation"
// Un seul catalogue de modèles, le même que la galerie et l'éditeur (vague 4, point 5, lot 2).
import { CATALOGUE_DES_MODELES as PAGE_TEMPLATES } from "../../dashboard/templates/registreDesModeles"
import { DemoModele } from "./DemoModele"

const APP = process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com"

export function generateStaticParams() {
  return PAGE_TEMPLATES.map(t => ({ modele: t.key }))
}

export async function generateMetadata({ params }: { params: Promise<{ modele: string }> }): Promise<Metadata> {
  const { modele } = await params
  const t = PAGE_TEMPLATES.find(x => x.key === modele)
  if (!t) return { title: "Exemple introuvable — QRowg", robots: { index: false, follow: false } }
  return {
    title: `Exemple : ${t.label} — QRowg`,
    description: `Aperçu du modèle « ${t.label} » (${t.group}) : ${t.desc}. Contenus de démonstration.`,
    // SEO-01 — le canonical désignait `/examples`, une AUTRE page, sur une page
    // déjà en `noindex`. Les deux instructions se contredisent : un canonical dit
    // « c'est cette URL-là qu'il faut garder », un `noindex` dit « ne gardez
    // rien ». Google traite ce cas comme ambigu, et peut finir par reporter le
    // `noindex` sur la cible — c'est-à-dire sur `/examples`, qu'on veut indexée.
    //
    // Le `noindex` reste : trente-quatre pages de contenus de démonstration n'ont
    // rien à faire dans l'index, et `follow` laisse la valeur circuler vers la
    // galerie et les modèles. Seul le canonical redevient auto-référent.
    alternates: { canonical: `${APP}/examples/${t.key}` },
    // Contenus de démonstration : on ne les laisse pas devenir des fiches d'entreprise.
    robots: { index: false, follow: true },
  }
}

export default async function ExempleModele({ params }: { params: Promise<{ modele: string }> }) {
  const { modele } = await params
  const tpl = PAGE_TEMPLATES.find(t => t.key === modele)
  if (!tpl) notFound()
  // Page statique : l'instant du rendu serveur voyage avec elle, sinon un bloc
  // « du moment » (fournées, créneaux…) ne s'hydrate pas pareil (instantDuRendu).
  return <DemoModele modeleKey={tpl.key} renduA={Date.now()} />
}
