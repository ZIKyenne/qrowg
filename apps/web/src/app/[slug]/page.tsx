import { notFound } from "next/navigation"
import { jugerPage } from "@/lib/indexation"
import PublicPageClient from "./PublicPageClient"
import { pageQuiMontreQuelqueChose } from "@/lib/pageQuiMontreQuelqueChose"
import { canRemoveBranding, canPageIntro } from "@/lib/plans"
import { serializeJsonLd } from "@/lib/jsonLd"
import { descriptionRepli, typeOg, jsonLdPage } from "@/lib/identitePageSeo"
import { normalizePageTheme } from "../dashboard/builder/types"
import { essaiExpire } from "@/lib/essaiGratuit"
import { PageEnPause } from "./PageEnPause"
import { PageSuspendue } from "./PageSuspendue"
import type { Metadata } from "next"
import { lirePagePubliee, blocsAffiches, estLAdresseDeReveil, reveillerLaBase } from "./lecturePublique"

interface Props { params: Promise<{ slug: string }> }

// ISR : la page publique est identique pour tous (lue via service role, sans
// cookie) -> on la met en cache et on la régénère au plus toutes les 60s. Réduit
// le TTFB (cache CDN) et la charge Supabase (2 requêtes -> 1 fois / 60s / slug).
// Le tracking reste temps réel (client, dans PublicPageClient).
export const revalidate = 60

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com"

/** Le gabarit racine ajoute « | QRowg » (8 caractères) : on garde le tout sous ~60. */
function clampTitle(t: string): string {
  const s = (t || "").trim()
  if (s.length <= 52) return s
  const cut = s.slice(0, 51)
  const sp = cut.lastIndexOf(" ")
  return (sp > 24 ? cut.slice(0, sp) : cut).trimEnd() + "…"
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  // Sonde de réveil (lecturePublique.ts) : jamais proposée aux moteurs, aucune lecture.
  if (estLAdresseDeReveil(slug)) return { title: "OK", robots: { index: false, follow: false } }
  // Service role : lecture publique contrôlée côté serveur (RLS anon retirée sur profiles).
  // Même lecture que la page (lecturePublique.ts) : une seule requête par scan.
  const page = await lirePagePubliee(slug)

  if (!page) return { title: "Page introuvable" }
  // Suspendue après un signalement : ni titre repris, ni aperçu, ni index.
  if ((page as any).suspendu_le) return { title: "Contenu suspendu", robots: { index: false, follow: false } }

  // Une page en pause n'est JAMAIS proposée aux moteurs. Sans cela, l'écran
  // d'attente finirait en cache à la place du commerce, et c'est lui qui
  // ressortirait le jour de la réouverture.
  const enPauseMeta = essaiExpire(
    (page.profiles as any)?.plan,
    (page.profiles as any)?.free_published_since,
  )
  const proposable = !enPauseMeta && jugerPage({
    slug: page.slug,
    title: page.title,
    blocks: (page as { blocks?: { content?: unknown }[] }).blocks,
  }).indexable

  const profile = page.profiles as any
  // Le titre part dans le gabarit « %s | QRowg » du layout racine : on le borne pour
  // que l'ensemble tienne dans la fenêtre de la SERP (~60 caractères).
  const title = clampTitle(page.seo_title || page.title)
  // Repli quand l'utilisateur n'a pas rempli sa description. Le nom lu par Google
  // est celui de la PAGE, pas celui du titulaire du compte : l'extrait d'une
  // brasserie annonçait « Jean Dupont sur QRowg ».
  const identite = { titre: page.title, nomProprietaire: profile?.full_name, templateId: (page as any).template_id }
  // Le contenu de la page est déjà chargé (`blocks(content)`, pour `jugerPage`) :
  // le repli s'en sert au lieu de répéter la même phrase sur chaque page (SEO-03).
  const description = page.seo_description || descriptionRepli(identite, (page as any).blocks)
  // Image OG : custom si definie, sinon image de marque generee dynamiquement par page.
  const image = page.og_image_url || `${APP_URL}/${page.slug}/og`
  const url = `${APP_URL}/${page.slug}`

  return {
    title,
    description,
    openGraph: {
      // « profile » ne vaut que pour la page d'une personne : un restaurant était
      // annoncé comme un profil personnel sur tous les réseaux.
      type: typeOg((page as any).template_id),
      locale: "fr_FR",
      url,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      siteName: "QRowg",
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    alternates: { canonical: url },
    // Une page d'essai reste en ligne et scannable, mais n'est pas proposée aux
    // moteurs : sinon le domaine entier passe pour un domaine qui publie du vide.
    // `follow` est conservé pour que les liens sortants de la page comptent quand
    // même. Le sitemap applique exactement le même critère (lib/indexation.ts).
    robots: proposable ? undefined : { index: false, follow: true },
  }
}

export default async function PublicPage({ params }: Props) {
  const { slug } = await params
  // Sonde de réveil : la fonction démarre, et la base avec (une ligne lue, rien d'affiché).
  if (estLAdresseDeReveil(slug)) { await reveillerLaBase(); return <p>OK</p> }
  const page = await lirePagePubliee(slug)

  if (!page) notFound()

  // Suspendue par la modération (vague 2, pt 6) : rien du contenu ne part, pas
  // même son titre ni ses couleurs — une page frauduleuse peut usurper un commerce.
  // `suspendu_le` vient du `select *` : absente avant la migration = non suspendue.
  if ((page as any).suspendu_le) return <PageSuspendue reference={page.slug} />

  // "Sans branding" est un avantage payant : on n'affiche le footer QRowg que
  // si le plan du proprietaire ne retire pas le branding (free).
  const showBranding = !canRemoveBranding((page.profiles as any)?.plan)
  // Animation d'entrée : avantage Pro+, ENFORCÉ ici (le flag intro_enabled du thème
  // est éditable côté client, donc on revérifie le plan du propriétaire au rendu).
  const introEligible = canPageIntro((page.profiles as any)?.plan)
  // Fond appliqué à html/body DÈS le HTML initial : supprime toute frame blanche
  // avant le 1er paint (navigation), avant même que le cache SSR ne soit peint.
  // Sanitizé (hexa uniquement) → aucune injection possible dans le <style>.
  // Thème normalisé (même frontière que le rendu public) : gère les anciens formats.
  const safeThemeBg = normalizePageTheme((page as any).theme).bg
  const safeBg = /^#[0-9a-fA-F]{3,8}$/.test(safeThemeBg) ? safeThemeBg : "#080808"

  // ── Les trente jours du plan gratuit ────────────────────────────────────
  //
  // L'état n'est lu dans AUCUN drapeau : il se recalcule ici, à chaque rendu,
  // depuis le plan du compte et la date de sa première publication. Un cron
  // qui aurait sauté une nuit laisserait une page en ligne au trente-et-unième
  // jour ; un calcul, non. Voir lib/essaiGratuit.ts.
  //
  // On rend 200, jamais 404 : le QR est imprimé et collé quelque part. Un code
  // qui renvoie une erreur n'est plus jamais rescanné, même rouvert.
  //
  // Les blocs ne sont même pas chargés : rien du contenu du commerçant ne part
  // chez un visiteur tant que la page est en pause.
  if (essaiExpire((page.profiles as any)?.plan, (page.profiles as any)?.free_published_since)) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: `html,body{background:${safeBg}}` }} />
        <PageEnPause fond={safeBg} titre={page.title} />
      </>
    )
  }

  // Déjà lus avec la page (une requête au lieu de deux à la suite).
  const blocks = blocsAffiches(page.blocks)

  // JSON-LD : le type d'entité suit le MODÈLE d'origine (établissement, personne,
  // organisation). Tout était déclaré « Person », brasseries comprises.
  const profile = page.profiles as any
  const jsonLd = jsonLdPage({
    titre: page.title,
    nomProprietaire: profile?.full_name,
    templateId: (page as any).template_id,
    descriptionSeo: page.seo_description,
    url: `${APP_URL}/${page.slug}`,
    // Vague 2 : l'image de LA PAGE (profil, bannière), lue dans ses blocs — plus
    // l'avatar du compte. Adresse, téléphone, horaires et carte viennent des mêmes blocs.
    blocs: blocks || [],
  })

  // Le tracking est fait côté client dans PublicPageClient
  // pour détecter la vraie source (referrer HTTP, paramètres UTM)

  // Ne pas exposer au client (HTML/hydratation, visible par tout visiteur) des
  // colonnes internes inutiles au rendu public : id propriétaire, domaine perso,
  // modèle d'origine. (Vérifié : PublicPageClient ne les lit pas.)
  const { user_id, custom_domain, template_id, blocks: _tousLesBlocs, ...publicPage } = page as any

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `html,body{background:${safeBg}}` }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      {/* L'instant du rendu (HTML en cache 60 s) : les blocs « du moment » s'y calent au premier rendu client. */}
      <PublicPageClient page={publicPage} blocks={blocks || []} montreQuelqueChose={pageQuiMontreQuelqueChose(blocks || [])} showBranding={showBranding} introEligible={introEligible} renduA={Date.now()} />
    </>
  )
}
