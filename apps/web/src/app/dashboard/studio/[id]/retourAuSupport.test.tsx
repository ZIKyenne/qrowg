// @vitest-environment jsdom
//
// Cahier du 11 déc., §1 — joué en vrai rendu : là où l'on voulait télécharger,
// le geste qui débloque (« Relire la version 1 ») mène au point à régler ; le
// point réglé, on revient au support qu'on avait choisi, focus sur son action.
// Le banc e2e ne peut pas le jouer : les décisions y appellent les vraies actions
// serveur, sans base. Ici elles sont remplacées par leur réponse.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const actions = vi.hoisted(() => ({ relu: vi.fn() }))
// next/font n'existe qu'à la compilation Next : une police vide suffit ici.
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {} }) }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actions", () => ({
  marquerRelu: actions.relu,
  declarerAlcool: vi.fn(), prevoirLaStory: vi.fn(), enregistrerProjet: vi.fn(), genererExport: vi.fn(), marquerSupport: vi.fn(),
  trancherConflit: vi.fn(), changerModeleDuProjet: vi.fn(), dupliquerProjet: vi.fn(), choisirPhotoEtQr: vi.fn(),
  attesterPhoto: vi.fn(), confirmerLaDate: vi.fn(), trancherLeRetrait: vi.fn(),
}))

import { EditeurStudio } from "./EditeurStudio"
import { ToastProvider } from "@/components/Toast"
import { casDeLEditeur, JOUR_DU_BANC } from "@/app/e2e-harness/studio/fixtures"

let racine: Root, hote: HTMLDivElement
const attendre = async () => { for (let i = 0; i < 12; i++) await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) }) }
const bouton = (nom: string | RegExp) => [...hote.querySelectorAll<HTMLElement>("button, a")].find(b => typeof nom === "string" ? b.textContent?.trim() === nom : nom.test(b.textContent ?? ""))
const cliquer = async (el: HTMLElement | undefined) => { expect(el, "élément introuvable").toBeTruthy(); await act(async () => { el!.click() }); await attendre() }

beforeEach(() => {
  // jsdom : ni mise en page ni requêtes média.
  Element.prototype.scrollIntoView = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  if (!(globalThis as { CSS?: { escape?: unknown } }).CSS?.escape) (globalThis as unknown as { CSS: { escape: (s: string) => string } }).CSS = { escape: (s: string) => s.replace(/[":\\]/g, "\\$&") }
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks() })

async function monter(cas: string) {
  const c = casDeLEditeur(cas)
  await act(async () => {
    racine.render(<ToastProvider><EditeurStudio projet={c.projet} exports={c.exports} supports={c.supports} page={c.page} aujourdhui={JOUR_DU_BANC} /></ToastProvider>)
  })
  await attendre()
  return c
}

describe("le geste qui débloque, puis le retour au support", () => {
  it("relecture alcool : le bouton remplace « Télécharger », mène au point, puis ramène au Post choisi", async () => {
    const c = await monter("alcool")
    actions.relu.mockResolvedValue({ ok: true, projet: { version: 1, faits: c.projet.faits, retouches: c.projet.retouches, etat: "pret", conflits: [], modele_id: c.projet.modele_id, a_confirmer: [], alcool: true, relu_version: 1, alertes: [] } })

    // Le support choisi : le Post.
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent === "Post"))
    expect(hote.querySelector('a[href*="/api/studio/fichier"]'), "aucun fichier tant que ce n'est pas relu").toBeNull()
    expect(hote.textContent).not.toMatch(/Réglez d.abord/)

    // « Relire la version 1 » (dans la ligne du Post) : le volet s'ouvre, le focus sur « Voir les visuels ».
    const ligne = hote.querySelector('[data-cible="format:post"]')!
    await cliquer([...ligne.querySelectorAll<HTMLElement>("button")].find(b => b.textContent === "Relire la version 1"))
    expect((hote.querySelector('[data-cible="alcool"]')!.closest("details") as HTMLDetailsElement).open).toBe(true)
    // I4 : un point à trancher est un groupe nommé, pas une alerte criée depuis un volet fermé.
    expect(hote.querySelector('[data-cible="alcool"]')!.getAttribute("role")).toBe("group")
    expect(hote.querySelector('[data-cible="alcool"]')!.getAttribute("aria-label")).toBe("Relecture (alcool)")
    expect(hote.querySelectorAll('details [role="alert"]')).toHaveLength(0)
    expect(document.activeElement?.textContent).toBe("Voir les visuels")
    expect(actions.relu).not.toHaveBeenCalled()              // regarder n'est pas relire

    // On regarde les visuels, la Story comprise (la fenêtre change le format de l'aperçu)…
    await cliquer(bouton("Voir les visuels"))
    const fenetre = document.querySelector('[role="dialog"]')!
    await cliquer([...fenetre.querySelectorAll<HTMLElement>("button")].find(b => b.textContent === "Story"))
    expect(hote.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toBe("Story")
    await act(async () => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })) }); await attendre()
    expect(document.querySelector('[role="dialog"]')).toBeNull()

    // Relu : les fichiers s'ouvrent, et l'on est ramené au Post, sur son action.
    await cliquer(bouton("J'ai relu la version 1"))
    expect(actions.relu).toHaveBeenCalledWith(c.projet.id, 1)
    expect(document.activeElement?.closest("[data-cible]")?.getAttribute("data-cible")).toBe("format:post")
    expect(document.activeElement?.textContent).toBe("Télécharger")
    expect(hote.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toBe("Post")
    expect(hote.querySelector('a[href*="format=post"]')).not.toBeNull()
  })

  it("rien ne bloque : aucun geste de déblocage, les fichiers sont là", async () => {
    await monter("pret")
    expect(hote.textContent).not.toContain("Les fichiers s'ouvrent après cette vérification.")
    expect(hote.querySelector('a[href*="/api/studio/fichier"]')).not.toBeNull()
  })
})
