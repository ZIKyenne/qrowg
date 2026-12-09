import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { PAGE_TEMPLATES } from "./dashboard/builder/page-templates"
import { OBJECTIVES } from "./dashboard/onboarding/objectives"
import { EMPTY_STATE_BLOCK_TYPES } from "./dashboard/builder/blockEmptyState"
import { MODELES_HISTORIQUES } from "./dashboard/templates/modelesHistoriques"
import { EXTRA_STRUCTURES } from "./dashboard/builder/templateStructures.extra"

// 10 septembre. En ouvrant les 34 pages de démonstration, on a vu ce que les
// modèles écrivaient à la place de l'utilisateur : « Marie L. — La meilleure
// entrecôte de Paris », « Sarah M., CEO — MVP livré en 6 semaines », « 4,9/5 sur
// 312 avis », « +1 200 clientes et clients fidèles », « Assurance RC Pro ».
//
// Quelqu'un qui découvre le produit prend un modèle, remplace le nom et l'adresse,
// publie — et diffuse des avis fabriqués signés de prénoms inventés, une note qu'il
// n'a pas reçue, une assurance qu'il n'a peut-être pas. Le produit lui faisait
// écrire un mensonge sans qu'il s'en rende compte.
//
// Règle : le pré-remplissage donne la STRUCTURE et le TITRE (l'emplacement), jamais
// l'AFFIRMATION. Les champs de preuve arrivent vides ; le bloc ne publie rien tant
// qu'ils le sont, et l'éditeur dit quoi y mettre.

const lire = (p: string) => readFileSync(join(__dirname, p), "utf8")

// Champ = affirmation, par type de bloc. Le titre du bloc n'en fait pas partie :
// « Ils nous recommandent » est une invite, pas une preuve.
const AFFIRMATIONS: Record<string, RegExp[]> = {
  testimonials:            [/^name\d+$/, /^text\d+$/, /^stars\d+$/, /^role\d+$/],
  video_testimonials:      [/^t\d+_name$/, /^t\d+_quote$/],
  google_review:           [/^name\d+$/, /^text\d+$/],
  stats_block:             [/^s\d+_value$/],
  business_stats:          [/^s\d+_value$/, /^stat\d+_value$/],
  stat_hero:               [/^value$/, /^unit$/, /^label$/],
  avatar_row:              [/^count$/, /^label$/, /^name\d+$/],
  logo_marquee:            [/^name\d+$/],
  logo_wall:               [/^logo\d+_name$/],
  partners:                [/^logo\d+_name$/],
  trust_badge:             [/^b\d+_label$/],
  business_certifications: [/^c\d+_name$/],
}

function fautes(blocks: { type: string; content: Record<string, any> }[], source: string): string[] {
  const out: string[] = []
  for (const b of blocks) {
    const regles = AFFIRMATIONS[b.type]
    if (!regles) continue
    for (const [k, v] of Object.entries(b.content || {})) {
      if (typeof v !== "string" || !v.trim()) continue
      if (regles.some(re => re.test(k))) out.push(`${source} · ${b.type}.${k} = « ${v} »`)
    }
  }
  return out
}

describe("aucun modèle n'écrit la preuve à la place de l'utilisateur", () => {
  it("les 34 modèles de page arrivent sans avis, sans note, sans chiffre inventé", () => {
    const tous = PAGE_TEMPLATES.flatMap(t => fautes(t.blocks as any, t.key))
    expect(tous, tous.slice(0, 8).join("\n")).toEqual([])
  })

  it("les recettes de la création guidée non plus", () => {
    const tous = OBJECTIVES.flatMap(o => fautes((o as any).blocks ?? [], o.key))
    expect(tous, tous.slice(0, 8).join("\n")).toEqual([])
  })

  it("les prénoms et notes des anciens modèles ont bien disparu", () => {
    const src = lire("dashboard/builder/page-templates.ts") + lire("dashboard/onboarding/objectives.ts") + lire("dashboard/builder/templatesStudio.ts")
    for (const faux of ["Marie L.", "Sarah M., CEO", "Famille Moreau", "M. et Mme Blanc", "Client vérifié", "Client satisfait", "sur 312 avis", "+1 200"]) {
      expect(src, faux).not.toContain(faux)
    }
  })

  it("mais la structure reste : le bloc et son titre sont toujours là", () => {
    const avecAvis = PAGE_TEMPLATES.filter(t => t.blocks.some(b => b.type === "testimonials"))
    expect(avecAvis.length).toBeGreaterThanOrEqual(8)
    for (const t of avecAvis) {
      const bloc = t.blocks.find(b => b.type === "testimonials")!
      expect(Object.keys(bloc.content).some(k => k === "title"), `${t.key} : le titre invite à remplir`).toBe(true)
    }
  })
})

describe("un bloc de preuve vide se voit et se dit", () => {
  it("chaque type concerné a son état vide déclaré", () => {
    for (const t of ["testimonials", "video_testimonials", "logo_marquee", "avatar_row", "stat_hero"]) {
      expect(EMPTY_STATE_BLOCK_TYPES, t).toContain(t)
    }
  })
  it("l'éditeur dit quoi mettre, et prévient que rien ne sera publié", () => {
    const t = lire("dashboard/builder/shared-renderer/blocks/testimonials/EditorTestimonials.tsx")
    expect(t).toContain('label="Collez ici un avis reçu"')
    expect(t).toContain("HIDDEN_WHEN_EMPTY_NOTE")
    // Ces trois-là ont leur adapter éditeur dans un fichier à part : l'état vide est du
    // code d'édition et n'a rien à faire dans le bundle de la page publiée.
    expect(lire("dashboard/builder/shared-renderer/blocks/stat_hero/EditorStatHero.tsx")).toContain('label="Votre chiffre qui compte"')
    expect(lire("dashboard/builder/shared-renderer/blocks/avatar_row/EditorAvatarRow.tsx")).toContain('label="Vos clients, en chiffre réel"')
    expect(lire("dashboard/builder/shared-renderer/blocks/logo_marquee/EditorLogoMarquee.tsx")).toContain('label="Vos partenaires, vos marques"')
    for (const f of ["stat_hero", "avatar_row", "logo_marquee"]) {
      expect(lire(`dashboard/builder/shared-renderer/blocks/${f}/index.tsx`), f).not.toContain("BlockEmptyState")
    }
    // video_testimonials est migré (rendu unique, lot 4).
    expect(lire("dashboard/builder/shared-renderer/blocks/video_testimonials/index.tsx")).toContain('label="Ajoutez une vidéo de client"')
  })
  it("et la page publiée ne montre pas de cadre vide à la place", () => {
    // Même règle des deux côtés : vide en édition ⟺ absent en ligne.
    for (const [f, garde] of [
      ["dashboard/builder/shared-renderer/blocks/avatar_row/index.tsx", "if (rowAvatars(c).length === 0 && !c.count && !c.label) return null"],
      ["dashboard/builder/shared-renderer/blocks/logo_marquee/index.tsx", "if (marqueeLogos(c).length === 0) return null"],
      ["dashboard/builder/shared-renderer/blocks/stat_hero/index.tsx", 'if (!String(c.value || "").trim()) return null'],
      ["dashboard/builder/shared-renderer/blocks/testimonials/PublicTestimonials.tsx", "if (items.length === 0) return null"],
    ] as const) {
      expect(lire(f), f).toContain(garde)
    }
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// Suite, 11 septembre. En suivant le parcours réel — « Modèles » → Bistrot
// français → Appliquer — l'écran d'après montrait une carte Google morte : le
// modèle plaçait l'établissement « 12 rue de la Paix, 75001 Paris ». Une adresse
// réelle, qui appartient à quelqu'un d'autre. Vingt-et-un modèles en avaient une.
// Quelqu'un qui publie sans la changer envoie ses clients chez un inconnu.

describe("aucune coordonnée réelle inventée", () => {
  it("les modèles n'installent l'établissement nulle part", () => {
    const src = lire("dashboard/builder/page-templates.ts") + lire("dashboard/builder/templatesStudio.ts")
    const adresses = [...src.matchAll(/address: "([^"]+)"/g)].map(m => m[1])
    expect(adresses, adresses.slice(0, 5).join(" · ")).toEqual([])
  })
  it("et ne posent pas de bouton vers une page de service nue", () => {
    const src = lire("dashboard/builder/page-templates.ts") + lire("dashboard/builder/templatesStudio.ts")
    for (const nu of ['url: "https://calendly.com"', 'url: "https://open.spotify.com"']) {
      expect(src, nu).not.toContain(nu)
    }
  })
  it("la carte sans adresse ne publie rien et le dit dans l'éditeur", () => {
    // Réancré au lot v154 : le détecteur ne recopie plus la règle, il APPELLE
    // le modèle public de la carte. Ce qui était visé n'a pas bougé — une carte
    // sans adresse ne publie rien — c'est la source de la réponse qui a changé.
    expect(lire("dashboard/builder/blockEmptyState.ts")).toContain("google_maps_embed:        c => googleMapsEmbedViewModel(c).visible,")
    expect(lire("dashboard/builder/shared-renderer/models/googleMapsEmbed.ts"))
      .toContain("visible: !!(texteUtile(c.embed_url) || texteUtile(c.address)),")
    expect(lire("dashboard/builder/shared-renderer/blocks/google_maps_embed/EditorGoogleMapsEmbed.tsx")).toContain('label="Ajoutez une adresse"')
  })
  it("l'assistant de modèle demande l'adresse au lieu de l'inventer", () => {
    expect(lire("dashboard/builder/templateWizard.ts")).toContain('google_maps_embed:  { label: "businessName", address: "address" }')
  })
})

describe("avant de publier, on sait ce qui manque", () => {
  it("un bloc vide est annoncé au même endroit qu'un bouton sans lien", () => {
    const a = lire("dashboard/builder/AlertesPublication.tsx")
    expect(a).toContain('import { hasPublishableContent, EMPTY_STATE_BLOCK_TYPES } from "./blockEmptyState"')
    // Ancré sur l'INTENTION : un bloc vide remonte au même endroit. Depuis le
    // lot v115, un bloc de PREUVE y dit ce qu'il attend — « avis à compléter —
    // le produit ne les invente pas » — plutôt que le générique.
    expect(a).toContain('preuve ? phraseAComplete(b.type, preuve.length) : "Bloc vide — rien à publier pour l\'instant"')
    expect(a).toContain("if (b.visible === false) continue")
  })
  it("la liste se calcule sur un vrai modèle appliqué", async () => {
    const { alertesPublication } = await import("./dashboard/builder/AlertesPublication")
    const bistrot = PAGE_TEMPLATES.find(t => t.key === "resto_bistrot")!
    const blocks = bistrot.blocks.map((b, i) => ({ id: `b${i}`, type: b.type, content: b.content, visible: true })) as any
    const alertes = alertesPublication(blocks)
    // Le bloc d'avis, la carte et la réservation arrivent vides.
    expect(alertes.some(a => a.texte.includes("Bloc vide"))).toBe(true)
    expect(alertes.length).toBeGreaterThanOrEqual(3)
    // Depuis le lot v72, la réservation est jugée sur SA destination : elle
    // remonte comme bloc vide, une seule fois — avant, le même bloc donnait deux
    // lignes (« bouton sans lien » et « bloc vide ») pour une seule chose à faire.
    const reservation = alertes.filter(a => a.bloc.includes("Réserver"))
    expect(reservation).toHaveLength(1)
    expect(reservation[0].texte).toContain("Bloc vide")
    // et la règle « bouton sans lien » sert toujours, sur un bloc partiellement rempli
    const { alertesPublication: a2 } = await import("./dashboard/builder/AlertesPublication")
    const partiel = a2([{ id: "x", type: "cta_button", content: { label: "Réserver", url: "" }, visible: true }] as any)
    expect(partiel.some(a => a.texte.includes("sans lien"))).toBe(true)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// 11 septembre, suite du parcours : ce que l'on voit juste après « Publier ».

describe("l'écran de première mise en ligne", () => {
  const p = lire("dashboard/builder/PublishedScreen.tsx")
  it("dit d'abord de tester le QR, avant de proposer d'imprimer", () => {
    const f = lire("dashboard/builder/firstPublish.ts")
    expect(f).toContain("export function conseilPose")
    expect(p.indexOf("1 · Tester")).toBeLessThan(p.indexOf("2 · Imprimer"))
    expect(p.indexOf("2 · Imprimer")).toBeLessThan(p.indexOf("3 · Poser"))
  })
  it("respecte les deux règles de la maison", () => {
    expect(p).not.toMatch(/fontSize: (7|8|9|10)(\.\d+)?\b/)
    expect(p).toContain('borderRadius: 8, minHeight: "var(--cible-pouce)", padding: "0 12px"')
  })
  it("a son banc d'essai, donc il se mesure", () => {
    const h = lire("e2e-harness/publication/PublicationHarness.tsx")
    expect(h).toContain("PublishedScreen")
    expect(lire("e2e-harness/publication/page.tsx")).toContain("if (!harnessAutorise()) notFound()")
  })
})

// ────────────────────────────────────────────────────────────────────────
// U2 (revue du 23 nov.) : les 14 modèles historiques de la galerie vivaient
// dans dashboard/templates/page.tsx, hors de portée des gardes ci-dessus. Ils
// installaient « Marie L. », « 12 rue de la Paix », « 4.9/5 - 300 avis » et
// « Code SARAH20 ». Une seule garde lit désormais TOUTES les sources, en
// ignorant accents et casse.


type Bloc = { type: string; content: Record<string, any> }
const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
const TOUTES_LES_SOURCES: [string, Bloc[]][] = [
  ...PAGE_TEMPLATES.map(t => [t.key, t.blocks as Bloc[]] as [string, Bloc[]]),
  ...OBJECTIVES.map(o => [`recette ${o.key}`, ((o as any).blocks ?? []) as Bloc[]] as [string, Bloc[]]),
  ...Object.entries(MODELES_HISTORIQUES).map(([k, b]) => [`historique ${k}`, b as Bloc[]] as [string, Bloc[]]),
  // Point 5 de la vague 4, lot 3 : les 62 métiers du moteur rejoignent le catalogue —
  // donc la garde, AVANT d'être montrés à qui que ce soit.
  ...EXTRA_STRUCTURES.map(t => [`métier ${t.key}`, t.blocks as Bloc[]] as [string, Bloc[]]),
]
/** Une distinction ou un chiffre de réputation que personne n'a décerné. */
const REPUTATION = /\d\s*[.,]?\d*\s*\/\s*5|\+\s?\d|\d\s?\+|\d\s?[km]\b|n°\s?1|\bavis\b|abonnes|followers|clients|eleves|vendus|projets|recommande|ouvert aujourd|dernieres places/

describe("une seule garde anti-faux, sur toutes les sources de modèles", () => {
  it("couvre bien les trois sources", () => {
    expect(Object.keys(MODELES_HISTORIQUES)).toHaveLength(14)
    expect(TOUTES_LES_SOURCES.length).toBeGreaterThan(PAGE_TEMPLATES.length + 14)
  })
  it("aucun avis, note ni chiffre inventé", () => {
    const tous = TOUTES_LES_SOURCES.flatMap(([k, b]) => fautes(b, k))
    expect(tous, tous.slice(0, 8).join("\n")).toEqual([])
  })
  it("aucun badge de réputation sur le profil", () => {
    const tous = TOUTES_LES_SOURCES.flatMap(([k, blocs]) => blocs
      .filter(b => b.type === "profile" && REPUTATION.test(sansAccent(String(b.content.badge ?? ""))))
      .map(b => `${k} · « ${b.content.badge} »`))
    expect(tous, tous.join("\n")).toEqual([])
  })
  it("aucune adresse, aucun téléphone, aucun e-mail, aucun code promo", () => {
    const tous: string[] = []
    for (const [k, blocs] of TOUTES_LES_SOURCES) for (const b of blocs) for (const [ch, v] of Object.entries(b.content ?? {})) {
      if (typeof v !== "string" || !v.trim()) continue
      const n = sansAccent(v)
      if (/^address$/.test(ch) || /^(mailto|tel):/.test(n) || /\bcode [a-z]{3,}\d+/.test(n) || /\d+,? (rue|avenue|boulevard|bd) /.test(n))
        tous.push(`${k} · ${b.type}.${ch} = « ${v} »`)
    }
    expect(tous, tous.slice(0, 8).join("\n")).toEqual([])
  })
  it("le détecteur reconnaît ce qui a été retiré", () => {
    for (const t of ["4.9/5 - 300 avis", "⭐ 4,9/5", "+200 clients accompagnes", "500K abonnés", "50+ projets", "🌟 Recommandé", "Ouvert aujourd hui"])
      expect(REPUTATION.test(sansAccent(t)), t).toBe(true)
    for (const t of ["Disponible pour missions", "Nouvel EP disponible", "Book 2026 ouvert", ""])
      expect(REPUTATION.test(sansAccent(t)), t).toBe(false)
  })
  it("la galerie lit ses modèles historiques dans le module, plus en dur", () => {
    // Point 5 de la vague 4, lot 1 : la galerie lit le registre, qui prend les
    // blocs historiques dans le module — et page.tsx n'en écrit plus aucun.
    expect(lire("dashboard/templates/registreDesModeles.ts")).toContain("const brut = MODELES_HISTORIQUES[m.id]")
    expect(lire("dashboard/templates/page.tsx")).toContain("const TEMPLATES = MODELES_DE_GALERIE")
    expect(lire("dashboard/builder/valeursDExemple.ts")).toContain("...historiques, ...EXTRA_STRUCTURES]")
  })
})
