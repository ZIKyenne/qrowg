import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// 9 septembre — le site vitrine suit la même discipline que l'application :
// contenu visible au repos (plus de sections à opacité 0 en attendant le
// défilement), plus d'écran d'intro à barre de chargement, plus de particules,
// plus de lueurs qui respirent en boucle ; le bouton d'appel à l'action est un
// aplat d'accent.

const lire = (p: string) => readFileSync(join(__dirname, p), "utf8")
const home = lire("HomeClient.tsx")

describe("accueil", () => {
  it("les sections sont visibles au repos (useInView démarre visible)", () => {
    expect(lire("homeUi.tsx")).toContain("const [visible, setVisible] = useState(true)")
  })
  it("plus d'écran d'intro ni de particules", () => {
    expect(home).not.toContain("IntroOverlay")
    expect(home).not.toContain("<Particles")
    expect(home).not.toContain("function Particles")
  })
  it("plus de lueurs ni de flottements perpétuels (le faisceau de scan est parti avec le QR lumineux, 28 déc.)", () => {
    for (const a of ["heroAura 15s", "ctaGlow 5s", "glowPulse 2s", "gradientShift 3s", "float 5s", "floatCard ${c.dur}", "heroShimmer 3s", "sweepLight 5.2s"]) {
      expect(home, a).not.toContain(`animation: "${a}`)
      expect(home, a).not.toContain(`animation:"${a}`)
      expect(home, a).not.toContain("animation: `" + a)
    }
    expect(home).not.toContain("scanLine")
  })
  it("le héros (badge, H1, description, CTA, réassurance) est rendu sans animation d'entrée", () => {
    // Revue du 9 septembre, P0 : le contenu essentiel ne dépend d'aucune
    // animation `both`/`backwards` (invisible tant que JavaScript n'a pas tourné,
    // et ignorée par prefers-reduced-motion quand elle est en ligne).
    // Le repère était la pastille du héros. Elle a été retirée au lot v181 —
    // c'était le signe le plus reconnaissable d'une page fabriquée en série, et
    // elle ne disait rien. Le repère est maintenant le titre, qui ne peut pas
    // disparaître sans que la page change de nature.
    const debut = home.indexOf("<h1 style={{")
    const fin = home.indexOf('className="hero-reassurance"')
    expect(debut).toBeGreaterThan(0)
    expect(fin).toBeGreaterThan(debut)
    const heros = home.slice(debut, home.indexOf("</div>", fin))
    expect(heros).not.toContain("mo-fade-up")
    expect(heros).not.toMatch(/animation:\s*["'`]/)
    expect(heros).toContain("Votre commerce en ligne, sur les écrans et sur les réseaux.")
  })
  it("le bouton principal est un aplat d'accent", () => {
    // Cette garde citait le style EN LIGNE du bouton. Elle protégeait une
    // intention juste — l'accent à plat, jamais de dégradé — mais en la
    // clouant à une écriture précise, elle INTERDISAIT de l'unifier : le lot
    // v181 ne pouvait pas passer ce bouton sur la primitive sans la casser.
    // Une garde qui cite un style en ligne empêche de retirer le style en ligne.
    // Elle demande maintenant ce qu'elle voulait : le bouton vient du produit,
    // et la primitive est bien un aplat.
    expect(home).toContain("<ButtonLink")
    const css = lire("globals.css")
    // L'apparence du bouton primaire n'a plus qu'une source : `.da-btn-primary`.
    // La primitive pose cette classe au lieu de redéclarer la sienne (lot v184),
    // donc c'est là, et nulle part ailleurs, que la règle se vérifie.
    const bloc = css.match(/\n\.da-btn-primary \{[^}]*\}/)?.[0] ?? ""
    expect(bloc, "règle .da-btn-primary introuvable").not.toBe("")
    expect(bloc).toContain("background:var(--accent)")
    expect(bloc).not.toMatch(/background:\s*(linear|radial)-gradient/)
    expect(home).not.toContain("linear-gradient(90deg, #C9A84C, #d4a843, #b8953f)")
  })
})

describe("fonctionnalités", () => {
  const f = lire("features/page.tsx")
  it("le visuel « QR dynamique » est un <svg> statique rendu côté serveur (secours garanti sans JavaScript)", () => {
    expect(f).toContain('<svg role="img" aria-label="Exemple de QR code QRowg, illustration"')
    expect(f).toContain("export function QRMockupStatique(")
    expect(f).toContain("<QRMockupStatique style={s} />")
    // Le dessin ne dépend d'aucun état : cellules et coins sont des constantes de module.
    expect(f).toContain("const QR_CELLS = [")
    expect(f).not.toContain('gridTemplateColumns:"repeat(21,1fr)"')
  })
  it("le héros est rendu au repos : plus de classes d'entrée « both »", () => {
    expect(f).not.toMatch(/\.au[1-4]\{animation/)
    expect(f).not.toContain('className="au')
  })
})

describe("pages publiques (générateurs, guides, outils, sécurité)", () => {
  for (const f of ["generateur-qr-code-wifi/page.tsx", "generateur-qr-code/page.tsx", "guides/[slug]/page.tsx", "guides/page.tsx", "outils/page.tsx", "outils/taille-qr-code/page.tsx", "outils/testeur-qr-code/page.tsx", "qr-code/[usage]/page.tsx", "qr-code/page.tsx", "security/page.tsx"]) {
    it(`${f} : sans particules`, () => { expect(lire(f)).not.toContain("Particles") })
  }
})
