import { describe, it, expect } from "vitest"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"

// Revue interne du 9 septembre (P2) : 25 textes sous 11 px sur les tarifs, 29 sur
// « QR de pages », des liens de 15 px au générateur, et 18 segments de statut à
// 28 px dans Messages. Deux règles, tenues ici sur le code et vérifiées au
// navigateur : aucun texte lu sous 11 px, aucune cible sous 32 px.
// Mesuré après ce lot (1440×900 et 390×844) : 0 / 0 sur les 14 écrans du produit.

const APP = __dirname
const SRC = join(__dirname, "..")
const lire = (p: string) => readFileSync(join(APP, p), "utf8")

// Deux sortes de dessins existaient. Les MAQUETTES D'ILLUSTRATION — la vignette
// « ANALYTICS · EXEMPLE » de l'accueil, les maquettes d'éditeur et de statistiques
// de Fonctionnalités, le mini-téléphone des cas d'usage — étaient dispensées de la
// règle : elles ne le sont plus (lot v61). Elles ont été redessinées : moins
// d'éléments, rien sous 11 px.
//
// Restent les RENDUS À L'ÉCHELLE : la page du client telle qu'elle sera publiée
// (canvas de l'éditeur, téléphone de l'aperçu de modèle) et le support imprimé tel
// qu'il sortira (scène de QR de pages, vignettes de l'atelier). Les agrandir
// mentirait sur le rendu. Ils sont nommés ici, un par un, avec leur frontière.
const RENDUS_A_ECHELLE: { fichier: string; avant?: number; apres?: number; borne?: [string, string]; pourquoi: string }[] = [
  { fichier: "dashboard/templates/TemplatePreviewModal.tsx", avant: 2588,
    pourquoi: "le téléphone d'aperçu rend la page du modèle à l'échelle ; l'interface de la modale commence après" },
  { fichier: "dashboard/builder/builderPreview.tsx",
    pourquoi: "le canvas de l'éditeur rend la page publiée à l'échelle" },
  { fichier: "dashboard/builder/shared-renderer/blocks/",
    pourquoi: "les adaptateurs éditeur de blocs sont dessinés DANS ce canvas : même rendu, même échelle réduite" },
  // v384 : la dispense couvrait « tout ce qui suit la ligne N » de l'atelier — 330
  // lignes, dont des libellés d'INTERFACE à 10,5 px (nom d'un modèle, objectifs,
  // tuiles « + Ajouter ») exemptés par leur seule position. Ils sont remontés à
  // 11 px. Reste exemptée la seule miniature qui REPRODUIT le support imprimé,
  // dans l'aperçu au survol d'un modèle. PrintStudioClient n'a plus de dispense.
  { fichier: "dashboard/print-studio/bibliothequesDuStudio.tsx",
    borne: ['<div style={{ height: 184, background: pal.bg', '<div style={{ padding: "9px 12px", background: C.surface }}>'],
    pourquoi: "l'aperçu au survol d'un modèle reproduit le support imprimé à l'échelle (marque, sous-titre, bouton) ; la légende qui suit est l'interface, et reste soumise à la règle" },
]

// Lot v67. La règle avait une LISTE de vingt écrans ; trois n'y avaient jamais
// figuré — Domaines, Redirections, Équipe — et personne ne s'en était aperçu,
// parce qu'une liste ne signale pas ce qui lui manque. Mesuré sur le banc
// d'essai, Domaines affichait quatre numéros d'étape à 10 px et Redirections
// six libellés de statistiques et d'aperçu d'URL au même format.
//
// Le périmètre n'est donc plus une liste mais un ARBRE : tout `dashboard/`, tout
// `homeSections/`, plus les écrans publics nommés. On n'en sort que par une
// dispense écrite ci-dessus, avec sa raison. Ajouter un écran ne demande plus
// de penser à l'inscrire quelque part : il est couvert dès qu'il existe.
const ARBRES = ["dashboard", "homeSections"]
const FICHIERS_EN_PLUS = [
  "HomeClient.tsx", "features/page.tsx", "upgrade/page.tsx", "generateur-qr-code/page.tsx",
  "examples/page.tsx", "../components/ui/PageHeader.tsx", "../components/ui/SettingsSection.tsx",
  "../components/MobileNav.tsx", "../components/EnTeteSite.tsx", "../components/NextStepCard.tsx",
]

function tousLesEcrans(): string[] {
  const vus: string[] = []
  const marche = (rel: string) => {
    for (const e of readdirSync(join(APP, rel), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const r = `${rel}/${e.name}`
      if (e.isDirectory()) { marche(r); continue }
      if (!e.name.endsWith(".tsx") || e.name.includes(".test.")) continue
      vus.push(r)
    }
  }
  for (const a of ARBRES) marche(a)
  return [...vus, ...FICHIERS_EN_PLUS].sort()
}

/** Un fichier est dispensé si une entrée de RENDUS_A_ECHELLE le nomme, ou nomme son dossier. */
const dispense = (f: string) => RENDUS_A_ECHELLE.find(r => r.fichier.endsWith("/") ? f.startsWith(r.fichier) : f === r.fichier)

describe("aucun texte lu sous 11 px", () => {
  const ECRANS = tousLesEcrans()

  it("le périmètre est un arbre, pas une liste : il couvre tout le tableau de bord", () => {
    // Les trois écrans oubliés jusqu'au lot v67 y sont, sans avoir été inscrits.
    for (const f of ["dashboard/domains/DomainsPage.tsx", "dashboard/redirects/RedirectsPanel.tsx", "dashboard/team/page.tsx"])
      expect(ECRANS, f).toContain(f)
    expect(ECRANS.length).toBeGreaterThan(100)
  })

  for (const f of ECRANS) {
    const d = dispense(f)
    if (d && !d.borne && d.avant === undefined && d.apres === undefined) continue
    it(`${f}`, () => {
      const src = lire(f)
      // Une scène d'aperçu qui dessine un support imprimé est exclue par ses bornes.
      const scene = d?.borne ? src.indexOf(d.borne[0]) : -1
      const finScene = scene > -1 ? src.indexOf(d!.borne![1], scene) : -1
      const fautes: string[] = []
      let pos = 0
      src.split("\n").forEach((l, i) => {
        const debutLigne = pos; pos += l.length + 1
        if (scene > -1 && debutLigne > scene && debutLigne < finScene) return
        if (d?.avant !== undefined && i + 1 < d.avant) return
        if (d?.apres !== undefined && i + 1 > d.apres) return
        const m = l.match(/fontSize:\s*(\d+(?:\.\d+)?)/g)
        for (const x of m ?? []) {
          const v = parseFloat(x.replace(/fontSize:\s*/, ""))
          if (v < 11) fautes.push(`${i + 1}: ${v} px`)
        }
      })
      expect(fautes, `${f} — ${fautes.join(" · ")}`).toEqual([])
    })
  }

  it("le pied de page et les surtitres de l'accueil sont à 11 px", () => {
    const home = lire("HomeClient.tsx")
    expect(home).toContain(".fc-title { color:#F5F0E8; font-size:13px;")
    expect(home).not.toMatch(/font-size:\s*(8|9|10)(\.\d+)?px/)
  })
})

// ── DEUX PLANCHERS, ET POURQUOI (lot v186) ─────────────────────────────────
//
// Ce bloc s'appelait « aucune cible sous 32 px » et épinglait le littéral 32 à
// une quinzaine d'endroits. Le 27 septembre, une mesure au navigateur sur les 53
// pages du sitemap a montré que 32 px laissait l'EN-TÊTE PUBLIC ENTIER sous le
// minimum tenable au pouce — et que ces gardes, en citant le nombre, INTERDISAIENT
// de le corriger. C'est le défaut du lot v181, sur un nombre au lieu d'un style.
//
// Le produit assume désormais deux planchers, et les écrit :
//
//   • **Site public : 44 px** (`--cible-pouce`). C'est là qu'atterrit le pouce
//     d'un inconnu qui vient de scanner un QR code sur une table de restaurant.
//     Il n'a pas choisi d'être là, il ne réessaiera pas.
//   • **Surfaces denses du tableau de bord : 32 px.** Le commerçant y revient,
//     souvent à la souris, et la densité y a une valeur réelle. 32 reste au-dessus
//     du plancher absolu de WCAG 2.5.8 (24 px). Élargir le 44 jusqu'ici est
//     l'erreur de sur-balayage du lot v183, qui avait cassé seize gardes.
//
// Les assertions du tableau de bord gardent donc leur 32 ; celles du site public
// lisent le jeton. La différence est une décision écrite, pas une dérive.
describe("aucune cible sous le plancher de sa zone", () => {
  it("le pied de page de l'accueil : chaque lien fait sa hauteur", () => {
    const home = lire("HomeClient.tsx")
    // Cette ligne EXIGEAIT `min-height:32px` — c'est-à-dire le défaut. Mesuré
    // au navigateur le 28 septembre en 390 px : les vingt liens des colonnes du
    // pied faisaient 32 px, sous le plancher du pouce que ce même fichier dit
    // tenir. La garde épinglait la forme et interdisait la correction.
    // Recalée sur l'intention : le lien du pied lit le plancher, il ne le redit
    // pas — et il ne le contredit surtout pas.
    const regle = home.match(/\.fl \{([^}]*)\}/)?.[1] ?? ""
    expect(regle, "la règle .fl a disparu").toBeTruthy()
    expect(regle, "le lien du pied de page réécrit un plancher au lieu de lire le jeton").toContain("var(--cible-pouce)")
    expect(/min-height:\s*\d+px/.test(regle), "un nombre écrit à la main est revenu dans .fl").toBe(false)
    // Les liens du pied de page sont sur le site public : ils lisent le jeton.
    // L'espace après les deux-points est de la mise en forme, pas de
    // l'intention : la garde ne s'y accroche pas.
    expect(home, "les liens du pied de page ne lisent plus le jeton").toMatch(/minHeight:\s*"var\(--cible-pouce\)"/)
  })
  it("la règle de l'en-tête public tient le plancher du site public", () => {
    const css = lire("globals.css")
    const i = css.indexOf(".qf-entete a,")
    expect(i, "règle .qf-entete introuvable").toBeGreaterThan(-1)
    expect(css.slice(i, css.indexOf("}", i) + 1)).toContain("min-height: var(--cible-pouce)")
  })
  it("tarifs : bascule annuelle et lien de contact", () => {
    // La CIBLE fait 44 px ; la piste dessinée garde ses 32 px, à l'intérieur.
    const t = lire("homeSections/Pricing.tsx")
    expect(t).toContain("style={{ width:54, height:44, padding:0, background:\"transparent\",")
    expect(t).toContain("width:54, height:32, borderRadius:16,")
    expect(lire("upgrade/page.tsx")).toMatch(/Contactez-nous/)
  })
  it("la pastille partagée (.da-pill)", () => {
    expect(lire("globals.css")).toContain(".da-pill { display:inline-flex; align-items:center; gap:6px; border-radius:999px; min-height:32px;")
  })
  it("générateur : fil d'Ariane, maillage et bandeaux contextuels", () => {
    const g = lire("generateur-qr-code/page.tsx")
    // Le fil d'Ariane était recopié à la main ici, comme dans huit autres
    // fichiers — et cette copie-ci était la SEULE à porter le correctif de
    // hauteur, à 32 px. Il vit maintenant dans `components/FilDAriane.tsx`, où
    // il lit le jeton. La garde vérifie que la page passe par le composant
    // plutôt que de redessiner le sien.
    expect(g, "le fil d'Ariane est redessiné à la main sur cette page").toContain("<FilDAriane")
    expect(lire("../components/FilDAriane.tsx")).toMatch(/minHeight:\s*"var\(--cible-pouce\)"/)
    // Et exactement la même histoire, un cran plus bas (lot v197) : le pied de
    // page court était recopié dans HUIT fichiers, et cette page-ci était là
    // encore la SEULE à porter le correctif de hauteur. Les sept autres
    // alignaient des liens de 16 px. Il vit maintenant dans
    // `components/PiedDeSiteCourt.tsx`, où il lit le jeton.
    expect(g, "le pied de page court est redessiné à la main sur cette page").toContain("<PiedDeSiteCourt")
    expect(lire("../components/PiedDeSiteCourt.tsx")).toMatch(/minHeight:\s*"var\(--cible-pouce\)"/)
    // Ces deux bandeaux sont passés sur la primitive (lot v182) : leur hauteur
    // vient désormais de `.ui-btn--sm`, vérifiée à 44 px dans ciblesPouce.
    expect(g).toContain("<ButtonLink")
    expect(g).not.toContain("linear-gradient(90deg,${G},#b8953f)")
  })
  it("statistiques : période et légende", () => {
    expect(lire("dashboard/analytics/AnalyticsClient.tsx")).toContain('style={{ minHeight: 32, padding: "0 13px", borderRadius: 7,')
    expect((lire("dashboard/analytics/OverviewCards.tsx").match(/minHeight: 32, padding: "0 12px", borderRadius: 999,/g) ?? []).length).toBe(2)
  })
  it("atelier d'impression : « Créez-en un » et les réglages avancés", () => {
    const ps = lire("dashboard/print-studio/PrintStudioClient.tsx")
    expect(ps).toContain('minHeight: 40, margin: "-12px 0" }}>Créez-en un')
    // 32 → 36 en v396 : mesurés au doigt sous le plancher de l'atelier mobile (e2e/atelierMobile).
    expect((ps.match(/cursor: "pointer", fontSize: 12, minHeight: 36, padding: 0/g) ?? []).length).toBe(4)
  })
  it("connexion : logo, mot de passe oublié, création de compte", () => {
    // Trois liens sur la page que voit quelqu'un qui n'est pas encore client :
    // site public, donc plancher du site public.
    expect(lire("auth/login/LoginForm.tsx")).toMatch(/minHeight:\s*"var\(--cible-pouce\)"/)
    const page = lire("auth/login/page.tsx")
    expect((page.match(/minHeight:\s*"var\(--cible-pouce\)"/g) ?? []).length).toBe(2)
  })
})

describe("Messages : le statut est un choix, pas trois boutons", () => {
  const l = lire("dashboard/leads/LeadsClient.tsx")
  it("un vrai segmenteur : piste, segment actif sur surface, 32 px", () => {
    expect(l).toContain('<div role="radiogroup" aria-label="Statut de ce message"')
    expect(l).toContain('background: "var(--field)", border: "1px solid var(--line-strong)", borderRadius: 9, padding: 3 }}')
    expect(l).toContain('<button key={s.key} role="radio" aria-checked={on}')
    expect(l).not.toContain("inset 0 -2px 0") // v1330 : segment actif sur surface, sans filet doré
    expect(l).toContain("minHeight: 32, background: on ?")
  })
  it("les filtres de type et de statut prennent la forme commune des filtres (v1387)", () => {
    expect(l).toContain('className="msg-puce qd-filtre" aria-pressed={filter === t}')
    expect(l).toContain('className="msg-puce qd-filtre" aria-pressed={statusFilter === s.key}')
    expect(l).not.toContain('Tous les statuts')
  })
})

describe("les rendus à l'échelle sont nommés, pas oubliés", () => {
  it("chacun existe encore, et dit pourquoi il échappe à la règle", () => {
    for (const r of RENDUS_A_ECHELLE) {
      const st = statSync(join(APP, r.fichier))
      expect(r.fichier.endsWith("/") ? st.isDirectory() : st.isFile(), r.fichier).toBe(true)
      expect(r.pourquoi.length, r.fichier).toBeGreaterThan(30)
    }
  })
  it("les frontières citées existent dans le code : une dispense ne flotte pas", () => {
    for (const r of RENDUS_A_ECHELLE) {
      if (!r.borne) continue
      const src = lire(r.fichier)
      const [debut, fin] = r.borne
      expect(src.indexOf(debut), `${r.fichier} : début`).toBeGreaterThan(-1)
      expect(src.indexOf(fin), `${r.fichier} : fin`).toBeGreaterThan(src.indexOf(debut))
    }
  })
  it("la vitrine n'en fait plus partie : ses maquettes ont été redessinées", () => {
    const fichiers = RENDUS_A_ECHELLE.map(r => r.fichier)
    for (const f of ["homeSections/Analytics.tsx", "features/page.tsx", "homeSections/UseCases.tsx", "HomeClient.tsx"]) {
      expect(fichiers, f).not.toContain(f)
    }
    // La vignette de statistiques de l'accueil : trois panneaux de trois lignes, pas quatre de quatre.
    const a = lire("homeSections/Analytics.tsx")
    expect((a.match(/\{ name: "/g) ?? []).length).toBe(3)
    expect((a.match(/\{ label: "(QR code|Instagram|E-mail)"/g) ?? []).length).toBe(3)
    expect(a).not.toContain("Réseaux soc.")
    expect(a).toContain('@media(max-width:720px){ .an-kpis{ grid-template-columns:repeat(2,1fr)!important; } .an-bas{ grid-template-columns:1fr!important; } }')
  })
  it("plus d'anglicisme dans l'aperçu de modèle", () => {
    expect(lire("dashboard/templates/TemplatePreviewModal.tsx")).not.toContain("Temps de setup")
    expect(lire("dashboard/templates/TemplatePreviewModal.tsx")).toContain('label: "Prêt en"')
  })
})
