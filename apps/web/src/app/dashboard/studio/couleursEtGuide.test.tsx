// @vitest-environment jsdom
//
// v830-831 — « Aux couleurs de ma page » dans les styles, et le Studio qui dit où l'on est et où l'on va.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {}, replace() {} }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/dashboard/studio" }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actionsDuCompte", () => ({ enregistrerPreferences: vi.fn(async () => ({ ok: true, destinataireConfirme: true })), renvoyerConfirmation: vi.fn(), delierInstagram: vi.fn() }))

import { ToastProvider } from "@/components/Toast"
import { GalerieDesStyles } from "./GalerieDesStyles"
import { GuideDuStudio } from "./GuideDuStudio"
import { enregistrerPreferences } from "./actionsDuCompte"
import { IDENTITE } from "@/app/e2e-harness/studio/fixtures"
import { COLLECTIONS, modele, couleursDuModele, sceneDuProjet } from "@/lib/studio/modeles"
import { ETAPES_DU_STUDIO, PHRASE_DES_ONGLETS, ceQueFaitLeStudio } from "@/lib/studio/guideDuStudio"
import { ETAPE_SUIVANTE, AIDE_DES_ONGLETS } from "./[id]/AideDeLOnglet"

let racine: Root, hote: HTMLDivElement
beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear(); vi.mocked(enregistrerPreferences).mockClear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove() })
const monter = (n: ReactNode) => act(async () => { racine.render(<ToastProvider>{n}</ToastProvider>) })
const cliquer = async (b: Element | null | undefined) => { expect(b, "introuvable").toBeTruthy(); await act(async () => { (b as HTMLElement).click() }); await act(async () => {}) }
const choixCouleurs = (v: "style" | "page") => hote.querySelector(`[data-choix-couleurs] [data-choix-id="${v}"]`)

describe("v830 — tous les styles aux couleurs de ma page", () => {
  it("aux couleurs de ma page, le style garde son décor et prend les couleurs de la page", () => {
    const m = COLLECTIONS.map(x => modele(x.modeles.soiree ?? "", "soiree")).find(x => x?.palette)!
    expect(couleursDuModele(m, {}, IDENTITE).couleurs).toEqual(m.palette)
    expect(couleursDuModele(m, { couleurs: "page" }, IDENTITE).couleurs).toEqual(IDENTITE.couleurs)
    const decor = (f: Record<string, string>) => sceneDuProjet(m, "post", f, IDENTITE).elements.map(e => e.id).filter(id => id.startsWith("d_"))
    expect(decor({ couleurs: "page" })).toEqual(decor({}))
  })

  it("la galerie part du réglage enregistré, bascule d'un geste, et le retient le temps de l'onglet", async () => {
    await monter(<GalerieDesStyles identite={IDENTITE} peutChoisir marque={{ accent: "", couleurs: "" }} nomDeLaPage="Le Comptoir" />)
    expect(choixCouleurs("style")?.getAttribute("aria-checked")).toBe("true")
    await cliquer(choixCouleurs("page"))
    expect(choixCouleurs("page")?.getAttribute("aria-checked")).toBe("true")
    expect(hote.textContent).toMatch(/Tous les styles aux couleurs de « Le Comptoir »/)
    expect(sessionStorage.getItem("studio:couleurs-styles") ?? localStorage.getItem("studio:couleurs-styles")).toMatch(/page/)
  })

  it("choisir un style vu à mes couleurs l'enregistre à mes couleurs — et inversement", async () => {
    await monter(<GalerieDesStyles identite={IDENTITE} peutChoisir marque={{ accent: "#AA2200", couleurs: "" }} />)
    await cliquer(choixCouleurs("page"))
    const choisir = [...hote.querySelectorAll("button")].find(b => b.textContent === "Choisir")
    await cliquer(choisir)
    expect(enregistrerPreferences, "v845 : « ma page » remplace « ma couleur »").toHaveBeenCalledWith(expect.objectContaining({ marque: { accent: "", couleurs: "page" } }))
  })

  it("un réglage déjà à mes couleurs n'est pas renvoyé pour rien", async () => {
    await monter(<GalerieDesStyles identite={IDENTITE} peutChoisir marque={{ accent: "", couleurs: "page" }} />)
    expect(choixCouleurs("page")?.getAttribute("aria-checked")).toBe("true")
    await cliquer([...hote.querySelectorAll("button")].find(b => b.textContent === "Choisir"))
    expect(vi.mocked(enregistrerPreferences).mock.calls[0][0]).not.toHaveProperty("marque")
  })
})

describe("v836 — la fenêtre d'un style", () => {
  it("se voit à mes couleurs sans la quitter, et le bouton dit pour quoi il sert", async () => {
    await monter(<GalerieDesStyles identite={IDENTITE} peutChoisir marque={{ accent: "", couleurs: "" }} />)
    const c = COLLECTIONS.find(x => x.ambiance)!
    await cliquer([...hote.querySelectorAll("button")].find(b => b.getAttribute("aria-label") === `Voir le style ${c.nom} sur toutes les annonces`))
    const fenetre = document.querySelector('[role="dialog"]')!
    expect(fenetre.textContent).toMatch(/Voir l'exemple pour :/)
    expect([...fenetre.querySelectorAll("button")].some(b => b.textContent === "Utiliser pour mes prochaines annonces")).toBe(true)
    await cliquer(fenetre.querySelector('[data-choix-couleurs] [data-choix-id="page"]'))
    expect([...document.querySelectorAll('[role="dialog"] button')].some(b => b.textContent === "Utiliser à mes couleurs pour mes annonces")).toBe(true)
    expect(hote.querySelector('[data-choix-couleurs] [data-choix-id="page"]')?.getAttribute("aria-checked"), "la galerie suit").toBe("true")
  })
})

describe("v831 — savoir où l'on est, où l'on va", () => {
  it("trois étapes qui mènent chacune à un onglet décrit, et la liste de ce que fait le Studio", () => {
    expect(ETAPES_DU_STUDIO.map(e => e.numero)).toEqual([1, 2, 3])
    for (const e of ETAPES_DU_STUDIO) expect(PHRASE_DES_ONGLETS[e.onglet]).toBeTruthy()
    const tout = ceQueFaitLeStudio()
    expect(tout.join(" ")).toContain(`${COLLECTIONS.length} styles`)
    expect(tout.some(t => /e-mail/.test(t)), "l'envoi fermé n'est pas promis").toBe(false)
    expect(ceQueFaitLeStudio({ envoi: true }).some(t => /e-mail/.test(t))).toBe(true)
  })

  it("le guide est replié par défaut, s'ouvre, mène à l'onglet de l'étape sans prétendre savoir où l'on en est, et retient son état", async () => {
    const aller = vi.fn()
    await monter(<GuideDuStudio onAller={aller} />)
    expect(hote.querySelector("[data-guide-studio]"), "replié par défaut").toBeNull()
    await cliquer(hote.querySelector("[data-guide-rouvrir]"))
    expect(hote.querySelector("[data-guide-studio]")).toBeTruthy()
    expect(hote.textContent, "plus de « vous êtes ici » lié à l'onglet (audit : il surlignait Publier sans aucune annonce)").not.toMatch(/vous êtes ici/)
    await cliquer(hote.querySelector('[data-etape="1"]'))
    expect(aller).toHaveBeenCalledWith("creer")
    await cliquer([...hote.querySelectorAll("button")].find(b => /Tout ce que vous pouvez faire/.test(b.textContent ?? "")))
    expect(hote.querySelectorAll("[data-studio-tout] li").length).toBeGreaterThan(8)
    await monter(<GuideDuStudio onAller={aller} key="2" />)
    expect(hote.querySelector("[data-guide-studio]"), "ouvert, il le reste").toBeTruthy()
    await cliquer([...hote.querySelectorAll("button")].find(b => /Replier/.test(b.textContent ?? "")))
    expect(hote.querySelector("[data-guide-studio]")).toBeNull()
  })

  it("la démonstration l'ouvre d'office", async () => {
    await monter(<GuideDuStudio onAller={() => {}} ouvertParDefaut />)
    expect(hote.querySelector("[data-guide-studio]")).toBeTruthy()
  })

  it("dans la démonstration, une étape sans son onglet mène à « Créer »", async () => {
    const aller = vi.fn()
    await monter(<GuideDuStudio onAller={aller} ongletsOuverts={["creer", "modeles"]} ouvertParDefaut />)
    await cliquer(hote.querySelector('[data-etape="3"]'))
    expect(aller).toHaveBeenCalledWith("creer")
  })

  it("l'éditeur mène de Texte à Style, de Style à Publier ; Publier est la dernière étape", () => {
    expect(ETAPE_SUIVANTE.texte?.vers).toBe("mise_en_page")
    expect(ETAPE_SUIVANTE.mise_en_page?.vers).toBe("publier")
    expect(ETAPE_SUIVANTE.publier).toBeUndefined()
    for (const o of ["texte", "mise_en_page"] as const) expect(ETAPE_SUIVANTE[o]!.libelle).toMatch(new RegExp(AIDE_DES_ONGLETS[ETAPE_SUIVANTE[o]!.vers].nom, "i"))
  })
})
