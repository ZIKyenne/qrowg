import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { sourceParDefaut, SOUS_DOMAINE_QROWG } from "./dashboard/redirects/sourceParDefaut"

// Relevé du 11 septembre. Les deux règles de maison — aucun texte lu sous 11 px,
// aucune cible sous 32 px — tenaient depuis le lot v60 « sur les écrans du
// produit ». Sauf que « les écrans du produit » était une LISTE de vingt noms
// écrite à la main, et qu'une liste ne signale jamais ce qui lui manque.
//
// Trois écrans n'y avaient jamais figuré : Domaines, Redirections, Équipe.
// Mesuré sur banc d'essai : 4 numéros d'étape à 10 px sur Domaines, 6 libellés
// à 10 px et 6 boutons de ligne à 28 px sur Redirections, 2 menus de rôle à
// 30 px sur Équipe. Et leur état VIDE — celui que traverse tout compte neuf —
// n'avait jamais été monté du tout.
//
// Ce lot remplace la liste par un arbre (voir lisibiliteEtCibles.test.ts) et
// répare ce que l'arbre a trouvé. Ce fichier-ci garde les réparations.

const lire = (p: string) => readFileSync(join(__dirname, p), "utf8")

describe("les trois écrans que la règle n'avait jamais visités", () => {
  it("Domaines : les étapes du guide sont une liste numérotée lue à 13 px", () => {
    const d = lire("dashboard/domains/DomainsPage.tsx")
    expect(d).toContain('<ol style={{ margin:0, paddingLeft:20, display:"flex", flexDirection:"column", gap:6, color:MUTED, fontSize:13')
    expect(d).toContain('<li>{"Ajoutez votre domaine et sélectionnez la page à associer"}</li>')
  })
  it("Domaines : ouvrir le site et « Vérifier DNS » font leur hauteur", () => {
    const d = lire("dashboard/domains/DomainsPage.tsx")
    expect(d).not.toContain("width:28, height:28,")
    // 30 déc. : « Vérifier le branchement » prend le bouton neutre commun (44 px au téléphone).
    expect(d).toMatch(/className="da-btn-neutral da-btn-neutral--sm cible-doigt" aria-expanded=\{showChecker === rec\.id\}/)
  })
  it("Redirections : les quatre actions de ligne ont la même taille que Supprimer (40 px)", () => {
    const r = lire("dashboard/redirects/RedirectsPanel.tsx")
    expect(r).not.toContain("width:28, height:28,")
    // 30 déc. : 32 px pour trois boutons et 40 pour la corbeille faisaient une ligne
    // inégale ; tous passent au plancher de la corbeille.
    expect(r).not.toContain("width:32, height:32,")
    // v1394 : la bascule devient un interrupteur (Switch, 44 px) ; les trois boutons restants à 40.
    expect((r.match(/width:40, height:40,/g) ?? []).length).toBe(3)
    expect(r).toContain('<Switch checked={r.enabled}')
  })
  it("Équipe : le menu de rôle d'un membre se touche au doigt (plancher du jeton, plus 32 px)", () => {
    const t = lire("dashboard/team/page.tsx")
    // 30 déc. : le menu prend la classe commune .ui-select (46 px, au-dessus du plancher).
    expect(t).toMatch(/changeRole\(m\.id[^\n]*\n\s*className="ui-select ui-select--ajuste"/)
    expect(t).not.toContain('minHeight: 32, padding: "0 10px"')
  })
})

describe("ce que le formulaire montre est ce qu'il enregistrera", () => {
  it("sans domaine connecté, la source proposée existe dans le menu", () => {
    // Le défaut d'origine : `userDomains[0] ?? ""`. Le <select> affichait alors
    // « qrowg.com » (sa première option) pendant que l'état valait la chaîne vide,
    // et l'aperçu juste dessous annonçait « → URL source : /chemin ».
    expect(sourceParDefaut([])).toBe(SOUS_DOMAINE_QROWG)
    const r = lire("dashboard/redirects/RedirectsPanel.tsx")
    expect(r).not.toContain('userDomains[0] ?? ""')
    expect(r).toContain("useState(sourceParDefaut(userDomains))")
    expect(r).toContain("setFDomain(sourceParDefaut(userDomains))")
    // et l'option de repli n'est plus écrite en dur à deux endroits
    expect(r).toContain("<option value={SOUS_DOMAINE_QROWG}>{SOUS_DOMAINE_QROWG} (sous-domaine)</option>")
  })
})

describe("l'état vide de chaque écran est montable, donc mesurable", () => {
  const banc = (f: string) => readFileSync(join(__dirname, "e2e-harness", f, "page.tsx"), "utf8")
  it("?vide=1 existe sur les quatre écrans à listes, et vide vraiment la liste", () => {
    expect(banc("messages")).toContain("<LeadsClient leads={vide ? [] : leads}")
    expect(banc("equipe")).toContain("members: [], invitations: [], seatsUsed: 1")
    expect(banc("domaines")).toContain("initialDomains={vide ? [] : domains}")
    // Redirections : sans domaine connecté non plus — c'est ce trou qui a révélé le bug du menu.
    expect(banc("redirections")).toContain("userDomains={vide ? [] : [")
    for (const f of ["messages", "equipe", "domaines", "redirections"])
      expect(banc(f), f).toContain('vide = ((await searchParams) ?? {}).vide === "1"')
  })
})

describe("les miniatures ne trichent plus avec du texte minuscule", () => {
  it("la maquette d'éditeur de l'accueil du builder dessine des formes, pas des mots de 6,5 px", () => {
    const w = lire("dashboard/builder/BuilderWelcome.tsx")
    expect(w).not.toContain("fontSize: 6.5")
    expect(w).not.toContain("fontSize: 7.5")
    expect(w).toContain('<div aria-hidden style={{ ...cell(on("topbar")), width: 34, height: 14, borderRadius: 5 }} />')
  })
  it("le profil n'a plus de badges à débloquer (v958) — donc plus de coche en lettre « v » à 7 px", () => {
    const p = lire("dashboard/profile/page.tsx")
    expect(p).not.toContain('fontSize:7, color:"var(--ink-on-accent)", fontWeight:900 }}>v<')
    expect(p).not.toContain("Score QRowg")
  })
  it("« PRO » sur un motif verrouillé se lit dans les deux grilles", () => {
    // Les deux grilles sont dans deux fichiers depuis v424 : la grille courte
    // reste au Studio, la bibliothèque complète a son écran (cliquet de taille).
    const pastille = /fontSize: 11\.5, fontWeight: 700, color: "var\(--ink\)", background: "rgba\(0,0,0,0\.6\)"/g
    for (const f of ["dashboard/qr-codes/QRStudioZero.tsx", "dashboard/qr-codes/FenetreDesStyles.tsx"]) {
      const src = lire(f)
      expect(src, `${f} : 7,5 px ne se lit pas`).not.toContain("fontSize: 7.5")
      expect((src.match(pastille) ?? []).length, `${f} : la pastille de formule`).toBe(1)
    }
  })
})

describe("l'atelier d'impression : la dispense couvrait tout le fichier", () => {
  // Elle disait « au-delà de la ligne 2200 », mais rien ne le vérifiait : la
  // moitié haute — barre de recherche, filtres métier, fil d'Ariane, libellés de
  // section — échappait donc aussi à la règle. Mesuré : champ de recherche haut
  // de 14 px, six puces de métier à 28 px, « + 19 métiers » à 26 px, neuf
  // libellés d'interface entre 8,5 et 10 px. La dispense est maintenant bornée.
  const ps = lire("dashboard/print-studio/PrintStudioClient.tsx")
  it("la borne est écrite dans la garde, et elle s'applique", () => {
    const g = lire("lisibiliteEtCibles.test.ts")
    // v384 : l'atelier n'a plus AUCUNE dispense. Un numéro de ligne dérivait en
    // silence (2200, puis 1930) ; ce qui reste exempté est borné par deux
    // repères de code, et la garde vérifie qu'ils existent.
    expect(g).not.toContain('fichier: "dashboard/print-studio/PrintStudioClient.tsx"')
    expect(g).toContain('fichier: "dashboard/print-studio/bibliothequesDuStudio.tsx",\n    borne: [')
    expect(g).toContain("if (scene > -1 && debutLigne > scene && debutLigne < finScene) return")
  })
  it("le champ de recherche des supports se touche", () => {
    // 34 → 36 en v396, puis le plancher du jeton (44) : relevé mobile du 9 déc.
    expect(ps).toContain('placeholder="Chercher un support" style={{ flex: 1, minWidth: 0, minHeight: "var(--cible-pouce)"')
    expect(ps).not.toContain('gap: 9, padding: "10px 13px", borderRadius: 11, background: "var(--surface)"')
  })
  it("le métier se choisit à un seul endroit ; plus de pastille de retour (v1356 : écran du menu)", () => {
    // v1124 : la rangée de puces Restaurant / Café… « + 19 métiers » doublait la
    // liste « Métier » ; elle est retirée, la liste reste.
    expect(ps).not.toContain("setAllMetiers")
    expect(ps).toContain('<FilterSelect label="Métier"')
    expect(ps).not.toContain('gap: 8, minHeight: 32, padding: "0 13px 0 10px", borderRadius: 999')
  })
})

