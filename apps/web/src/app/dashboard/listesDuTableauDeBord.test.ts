import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// v56 — les listes d'Équipe, Domaines et Redirections vues avec des données (bancs
// d'essai amorcés), Profil et Paramètres vus sur téléphone. Ce qu'on y a corrigé.

const lire = (p: string) => readFileSync(join(__dirname, p), "utf8")

describe("amorçage des écrans (bancs d'essai, tests)", () => {
  it("Domaines, Redirections et Équipe acceptent une liste initiale et n'appellent alors pas le réseau", () => {
    const d = lire("domains/DomainsPage.tsx"), r = lire("redirects/RedirectsPanel.tsx"), t = lire("team/page.tsx")
    expect(d).toContain("useEffect(() => { if (!initialDomains) void charger() }, [])")  // `void` depuis v129 : `charger` est devenu asynchrone
    expect(r).toContain("useEffect(() => { if (!initialRedirects) void charger() }, [])")
    expect(t).toContain("useEffect(() => { if (!initialData) load() }, [load, initialData])")
    for (const h of ["equipe", "domaines", "redirections"]) expect(lire(`../e2e-harness/${h}/page.tsx`)).toMatch(/initialData=|initialDomains=|initialRedirects=/)
  })
})

describe("Domaines : un domaine n'apparaît qu'une fois", () => {
  const d = lire("domains/DomainsPage.tsx"), m = lire("domains/MultiBrandDomainsPanel.tsx")
  it("le panneau multi-marques est en vue compacte (entête + rappel du principal), la liste détaillée porte « Principal » et « Définir principal »", () => {
    expect(d).toContain("<MultiBrandDomainsPanel\n                vueCompacte")
    expect(m).toContain("{!vueCompacte && isBusiness && secondary.length > 0 && (")
    expect(m).toContain("{!vueCompacte && !isBusiness && domains.length > 0 && !primary && (")
    expect(d).toContain("fontWeight:600 }}>Principal</span>")
    // L'état se dit en point + mot, comme dans Mes pages : plus de pastille.
    expect(d).not.toContain("{statusCfg.icon}")
    expect(d).toContain('onClick={() => setPrimaryDomain(rec.domain)} className="da-btn-neutral da-btn-neutral--sm"')
  })
  it("un domaine vérifié se dit « Vérifié », jamais « verified »", () => {
    expect(d).toContain("const statusCfg = rec.verified ? STATUS_CFG.verified : (STATUS_CFG[rec.vercel_status] ?? STATUS_CFG.pending)")
    expect(m).toContain('status === "verified"  ? ["Vérifié", "var(--success)"]')
  })
  it("routes en français", () => {
    const r = lire("domains/DomainRoutesPanel.tsx")
    expect(r).toContain(">Une page par sous-domaine</h3>")
    expect(r).not.toContain(">wildcard<")
    expect(r).toContain(">joker<")
  })
})

describe("Équipe, Profil, Paramètres", () => {
  it("« Administrateur », pas « Admin »", () => {
    const t = lire("team/page.tsx")
    expect(t).toContain('admin: "Administrateur"')
    expect(t).not.toContain('<option value="admin">Admin</option>')
  })
  it("Profil : une limite absente s'écrit « illimitées » sans jauge, « Identité » accentué, plus de « -- »", () => {
    const p = lire("profile/page.tsx")
    // 30 déc. : la jauge de l'en-tête est partie (doublon) ; la consommation se lit dans
    // l'onglet « Consommation et API » (ex-« Abonnement et API », renommé v1302 : l'abonnement se gère dans Paramètres), par ConsommationDuPlan (gardé par consommationDuPlan.test).
    expect(p).toContain("<ConsommationDuPlan plan={currentPlan} qrActifs={activeQR}")
    // 30 déc. (v1286) : l'accent se vérifie sur l'onglet ; la carte dessous s'appelle
    // « Photo et nom » pour ne plus répéter le titre de l'onglet.
    expect(p).toContain('["identite", "Identité", User]')
    expect(p).toContain('title="Photo et nom"')
    expect(p).not.toContain("-- max 5 Mo --")
    // La jauge du plan compte des QR de page ACTIFS (`qr_codes`, cf. lib/quota) :
    // « Pages publiées » y affichait 13 pendant que le tableau de bord annonçait
    // « 8 publiées sur 13 ». Elle dit maintenant ce qu'elle compte, dans les mêmes
    // mots que la coquille (lib/comptesDuTableauDeBord).
    expect(p, "l'étiquette fausse est revenue").not.toContain('label: "Pages publiées"')
  })
  it("Paramètres : nom du plan depuis lib/plans", () => {
    const s = lire("settings/page.tsx")
    // 30 déc. : la formule ne s'écrit plus deux fois (compte + facturation) — seul le bloc Facturation la nomme.
    expect(s).not.toContain("Formule actuelle")
    // Le bloc Facturation est partagé depuis l'audit A1 : il lit le plan par getPlan (lib/gestionAbonnement).
    expect(s).toContain("<GestionAbonnement")
    expect(lire("../../components/GestionAbonnement.tsx")).toContain("Formule {etat.plan.label}</p>")
    expect(s).not.toContain('{profile?.plan || "free"}')
  })
  it("plus de texte à 9 ou 10 px dans Profil, briques de profil et Paramètres", () => {
    for (const f of ["profile/page.tsx", "profile/briquesProfil.tsx", "settings/page.tsx"]) {
      expect(lire(f), f).not.toMatch(/fontSize:\s*(9|9\.5|10|10\.5)(?![\d.])/)
    }
  })
})
