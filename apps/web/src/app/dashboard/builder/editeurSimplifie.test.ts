import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { alertesPublication } from "./AlertesPublication"

// Revue du 9 septembre (P0, éditeur — simplifications) : un seul « Brouillon
// gardé », un seul mot pour la page, compteurs sans « Excellent », texte des
// panneaux lisible, et ce qui ne sera pas publié résumé près de « Publier ».

// Les réglages du bloc sont sortis de BuilderV4 dans ReglagesDuBloc.tsx (vague 4,
// point 6) : l'inspecteur = l'éditeur qui le rend + le composant qui le dessine.
const v4 = readFileSync(join(__dirname, "BuilderV4.tsx"), "utf8") + readFileSync(join(__dirname, "ReglagesDuBloc.tsx"), "utf8")
const panels = readFileSync(join(__dirname, "builderPanels.tsx"), "utf8")

describe("doublons", () => {
  it("« Brouillon gardé » : une seule mention à la fois (barre du haut sur grand écran, bande sur mobile)", () => {
    expect(v4).not.toContain("Brouillon gardé ici")
    expect(v4).toContain('{guest && !isMobile && draftState === "saved" && <span')
    expect(v4).toContain('{guest && isMobile && draftState === "saved" && <span')
  })
  it("le bandeau du canevas dit « Page », pas « Votre page » (un seul mot partout)", () => {
    expect(v4).toContain(">Page</span>")
    expect(v4).not.toContain(">Votre page</span>")
  })
})

describe("compteurs de longueur", () => {
  it("plus de « Excellent ✓ » ni de « Bonne longueur ✓ » : un compteur, une alerte seulement si elle sert", () => {
    expect(panels).not.toContain("Excellent ✓")
    expect(panels).not.toContain("Bonne longueur ✓")
    // Réancré au lot v141 : l'alerte ne vit plus dans le panneau mais dans
    // `jugerLaLongueur`, qui sépare la contrainte (« trop long », le produit
    // coupera) du conseil (« vous pouvez en dire plus », qui n'engage à rien) —
    // et ne reproche plus rien à un nom de onze lettres.
    expect(panels).toContain("jugerLaLongueur(len, max)")
    expect(panels).toContain("jugerLaLongueur(len)")
    expect(panels).not.toContain("Math.max(12, Math.round(max * 0.15))")
    expect(panels).toContain("{len}/{max}</span>")
  })
})

describe("texte des panneaux", () => {
  it("champs de l'inspecteur à 14 px, étiquettes ≥ 12 px, plus rien sous 12 px dans les aides", () => {
    expect(panels).toContain('padding: "10px 11px", minHeight: 44, color: "var(--ink)", fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "DM Sans, sans-serif" }')
    expect(panels).not.toMatch(/<label style=\{\{ color: MUTED, fontSize: (9|10|11),/)
    expect(panels).not.toContain("fontSize: 10.5")
    expect(v4).toContain('const labelStyle: React.CSSProperties = { color: MUTED, fontSize: 12, display: "block"')
  })
  it("onglets Contenu · Style · Effets : 40 px de haut sur grand écran, 44 sur mobile, texte 12,5 px", () => {
    expect(v4).toContain("minHeight: isMobile ? 44 : 40, padding: isMobile ? \"10px 3px\" : \"8px 3px\"")
    expect(v4).toContain("fontSize: isMobile ? 12.5 : 12.5,")
  })
})

describe("erreurs de publication près de « Publier »", () => {
  it("la fenêtre Publier résume les boutons sans lien des blocs visibles, chaque ligne ouvre le bloc", () => {
    // Depuis le lot v68, l'encadré porte aussi le thème de la page : les couleurs
    // que le client a choisies et qui ne se lisent pas, avec un lien vers le thème.
    // Ancré sur l'INTENTION : le résumé reçoit les blocs, le thème, et — depuis
    // le lot v115 — de quoi dire pourquoi la page n'est pas proposée à Google.
    // Depuis la découpe de BuilderV4, la fenêtre vit dans FenetrePublier.tsx :
    // l'éditeur lui passe les actions, elle les donne au résumé.
    const fenetre = readFileSync(join(__dirname, "FenetrePublier.tsx"), "utf8")
    expect(fenetre).toContain("<AlertesPublication blocks={blocks} theme={theme} slug={pageSlug} titre={pageName} onVoir={onVoir} onVoirTheme={onVoirTheme} onMasquer={onMasquer} />")
    expect(v4).toContain('onVoir={id => { setSelectedId(id); setRightTab("edit"); setShowPublishPopup(false)')
    expect(v4).toContain('onVoirTheme={() => { setRightTab("theme"); setShowPublishPopup(false)')
    // Placée dans la fenêtre Publier, après l'erreur serveur et avant « Voir la page ».
    const i = fenetre.indexOf("<AlertesPublication")
    expect(i).toBeGreaterThan(fenetre.indexOf("{/* Erreur publication */}"))
    expect(i).toBeLessThan(fenetre.indexOf("{/* Voir la page */}"))
  })
  it("alertesPublication : un bouton sans lien remonte, un bloc masqué non, un bouton avec lien non", () => {
    const blocs: any[] = [
      { id: "a", type: "cta_button", visible: true, content: { label: "Me contacter", url: "" } },
      { id: "b", type: "cta_button", visible: false, content: { label: "Caché", url: "" } },
      { id: "c", type: "cta_button", visible: true, content: { label: "Réserver", url: "https://exemple.fr" } },
    ]
    const a = alertesPublication(blocs)
    expect(a).toHaveLength(1)
    // Depuis l'audit D6, le PREMIER bloc d'action est l'action principale : son
    // lien manquant se dit comme tel, en tête de liste.
    expect(a[0]).toMatchObject({ blocId: "a", principale: true })
    expect(a[0].texte).toMatch(/^Action principale « Me contacter » sans lien/)
    expect(a[0].bloc).toBe("Bouton d'action")
  })
})
