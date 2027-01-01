"use client"

// Rendu d'un modèle avec le moteur public, sous un bandeau qui dit ce que c'est.
// Le bandeau est en haut du document (avant la page) : personne ne peut prendre
// cette démonstration pour la page d'un établissement réel.

import Link from "next/link"
import PublicPageClient from "../../[slug]/PublicPageClient"
import { pageQuiMontreQuelqueChose } from "@/lib/pageQuiMontreQuelqueChose"
// Un seul catalogue de modèles, le même que la galerie et l'éditeur (vague 4, point 5, lot 2).
import { CATALOGUE_DES_MODELES as PAGE_TEMPLATES } from "../../dashboard/templates/registreDesModeles"
import { normalizePageTheme } from "../../dashboard/builder/types"
import { creerUrlModele, SECTEUR_PAR_MODELE } from "../../creer/entry"
import { Icone } from "@/components/ui/Icone"
import { ChevronLeft } from "lucide-react"

export function DemoModele({ modeleKey, renduA }: { modeleKey: string; renduA?: number }) {
  const tpl = PAGE_TEMPLATES.find(t => t.key === modeleKey)
  if (!tpl) return null

  const page = {
    id: `demo-${tpl.key}`,
    title: tpl.label,
    slug: `demo-${tpl.key}`,
    theme: normalizePageTheme(tpl.theme),
    profiles: { plan: "business", email: "demo@qrowg.com" },
  }
  const blocks = tpl.blocks.map((b, i) => ({
    id: `demo-${tpl.key}-${i}`, type: b.type, content: b.content as any, visible: true,
  }))

  return (
    <div data-demo={tpl.key}>
      <style>{`
        .demo-bandeau { position:sticky; top:0; z-index:9999; display:flex; align-items:center; gap:12px;
          flex-wrap:wrap; padding:10px 20px; background:#0B0B0B; border-bottom:1px solid var(--line-strong);
          font-family:"DM Sans", system-ui, sans-serif; }
        /* 32 px à la souris ; 44 px sous le doigt via .cible-doigt (relevé « client attablé », 22 nov.). */
        .demo-bandeau a { display:inline-flex; align-items:center; min-height:32px; text-decoration:none; }
        .demo-retour { color:var(--muted); font-size:13px; display:inline-flex; align-items:center; gap:4px; }
        .demo-retour:hover { color:var(--ink); }
        .demo-utiliser { padding:0 16px; border-radius:9px; background:var(--accent);
          color:var(--ink-on-accent); font-size:13px; font-weight:700; }
        .demo-utiliser:hover { opacity:.92; }
        .demo-nom { display:inline-flex; align-items:center; gap:6px; }
        /* Sur téléphone c'est le nom du modèle qui s'efface, jamais la mention :
           elle est ce qui empêche de prendre la démonstration pour un vrai établissement. */
        @media(max-width:600px){ .demo-bandeau { padding:8px 14px; gap:8px; } .demo-nom { display:none; }
          .demo-utiliser { order:2; } .demo-mention { order:3; flex-basis:100%; font-size:12px !important; line-height:1.4; } }
      `}</style>

      <div className="demo-bandeau" role="region" aria-label="Page de démonstration">
        <Link href="/examples" className="demo-retour cible-doigt"><ChevronLeft size={15} aria-hidden />Tous les modèles</Link>
        <span className="demo-nom" style={{ color: "var(--ink)", fontSize: 13, fontWeight: 600 }}>
          <Icone nom={tpl.emoji} taille={15} />{tpl.label}
        </span>
        <span className="demo-mention" style={{ color: "var(--muted)", fontSize: 13 }}>
          Page de démonstration. Les textes et les photos sont des exemples.
        </span>
        <Link href={creerUrlModele(tpl.key, SECTEUR_PAR_MODELE[tpl.key])} className="demo-utiliser cible-doigt" style={{ marginLeft: "auto" }}>
          Utiliser ce modèle
        </Link>
      </div>

      <PublicPageClient page={page as any} blocks={blocks as any} montreQuelqueChose={pageQuiMontreQuelqueChose(blocks as any)} showBranding introEligible={false} renduA={renduA} />
    </div>
  )
}
