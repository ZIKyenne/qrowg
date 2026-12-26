// @vitest-environment jsdom
//
// Étape 2, point 2 — l'éditeur enregistre tout seul, joué dans l'éditeur monté.
// Les actions serveur sont remplacées par leur réponse ; ce qu'elles valident
// est joué sur la vraie route dans bancAccesStudio.test.ts.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const actions = vi.hoisted(() => ({ enregistrer: vi.fn(), restaurer: vi.fn(), modele: vi.fn(), dupliquer: vi.fn(), support: vi.fn(), alcool: vi.fn() }))
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
const nav = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push: nav.push }) }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actions", () => ({
  enregistrerProjet: actions.enregistrer, restaurerEtat: actions.restaurer, changerModeleDuProjet: actions.modele,
  marquerRelu: vi.fn(), declarerAlcool: actions.alcool, prevoirLaStory: vi.fn(), genererExport: vi.fn(), marquerSupport: actions.support,
  trancherConflit: vi.fn(), dupliquerProjet: actions.dupliquer, renommerProjet: vi.fn(), supprimerProjet: vi.fn(), versionsDuProjet: vi.fn(async () => ({ ok: true, versions: [] })), revenirALaVersion: vi.fn(), mettreDeCote: vi.fn(), mettreEnSerie: vi.fn(), choisirPhotoEtQr: vi.fn(), attesterPhoto: vi.fn(), confirmerLaDate: vi.fn(), trancherLeRetrait: vi.fn(),
}))

import { EditeurStudio } from "./EditeurStudio"
import { ToastProvider } from "@/components/Toast"
import { casDeLEditeur, JOUR_DU_BANC } from "@/app/e2e-harness/studio/fixtures"
import { DELAI_AUTO, delaiDeReprise } from "@/lib/studio/sauvegarde"

let racine: Root, hote: HTMLDivElement
const images = async (n = 4) => { for (let i = 0; i < n; i++) await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) }) }
const patienter = async (ms: number) => { await act(async () => { await new Promise(r => setTimeout(r, ms)) }); await images() }
const SANS_IMPORT = { importer: async () => ({ ok: false as const, phrase: "" }), precedentes: async () => [] }
type Vu = { version: number; faits: Record<string, string>; retouches: Record<string, unknown>; modele_id: string }
let depart: Vu
/** La réponse d'un serveur qui accepte : l'état reçu, une version de plus. */
const accepte = (version: number, o: Partial<Vu> = {}) => ({ ok: true, projet: { etat: "pret", conflits: [], a_confirmer: [], alcool: false, relu_version: null, alertes: [], ...depart, ...o, version } })

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.setPointerCapture = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks() })

async function monter(o: { sansMention?: boolean } = {}) {
  const c = casDeLEditeur("pret")
  // v841 : une mention déjà là dit l'alcool repéré — le bouton de déclaration ne s'y montre plus.
  if (o.sansMention) c.projet = { ...c.projet, faits: { ...c.projet.faits, mention: "" } }
  depart = { version: c.projet.version, faits: c.projet.faits, retouches: c.projet.retouches, modele_id: c.projet.modele_id }
  await act(async () => { racine.render(<ToastProvider><EditeurStudio projet={c.projet} exports={c.exports} supports={c.supports} page={c.page} aujourdhui={JOUR_DU_BANC} importDePhoto={SANS_IMPORT} /></ToastProvider>) })
  // D2 (v658) : la retouche au doigt appartient à l'onglet Style — ailleurs, toucher l'aperçu agrandit ou mène au champ.
  await act(async () => { [...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent?.trim() === "Style")!.click() })
  await images()
}
async function pointeur(el: Element, type: string, x: number, y: number) {
  const ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 })
  Object.defineProperties(ev, { pointerId: { value: 1 }, pointerType: { value: "mouse" } })
  await act(async () => { el.dispatchEvent(ev) })
}
const titre = () => hote.querySelector<HTMLElement>('[data-apercu-studio] [data-element="titre"]')!
/** Une modification : le titre glissé de `dy` pixels. */
async function glisser(dy: number) {
  await pointeur(titre(), "pointerdown", 100, 100)
  await pointeur(titre(), "pointermove", 100, 100 + dy / 2); await images(2)
  await pointeur(titre(), "pointermove", 100, 100 + dy); await images(2)
  await pointeur(titre(), "pointerup", 100, 100 + dy); await images(2)
}
const etat = () => hote.querySelector("[data-sauvegarde]")?.textContent
const bouton = (nom: string | RegExp) => [...hote.querySelectorAll<HTMLButtonElement>("button")].find(b => { const t = (b.getAttribute("aria-label") ?? "") + " " + (b.textContent ?? ""); return typeof nom === "string" ? t.includes(nom) : nom.test(t) })
const cliquer = async (b: HTMLElement | undefined) => { expect(b, "bouton introuvable").toBeTruthy(); await act(async () => { b!.click() }); await images() }

describe("l'éditeur enregistre tout seul", () => {
  it("rien ne part pendant qu'on modifie ; quelques secondes après la dernière modification, un seul envoi, sans rien demander", async () => {
    await monter()
    actions.enregistrer.mockImplementation(async (_id: string, v: number, c: { retouches: Record<string, unknown> }) => accepte(v + 1, { retouches: c.retouches }))
    await glisser(60)
    expect(etat()).toBe("Modifié")
    await patienter(DELAI_AUTO - 1200)
    await glisser(30) // encore une modification : le délai repart
    await patienter(DELAI_AUTO - 1200)
    expect(actions.enregistrer, "le délai repart à chaque modification").not.toHaveBeenCalled()
    await patienter(1600)
    expect(actions.enregistrer).toHaveBeenCalledTimes(1)
    expect(actions.enregistrer.mock.calls[0][1], "sur la version connue").toBe(depart.version)
    expect(etat()).toBe("Enregistré")
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer, "rien à renvoyer une fois enregistré").toHaveBeenCalledTimes(1)
  }, 30000)

  it("quitter l'éditeur avant le délai envoie ce qui attend (v590) ; sans modification, rien ne part", async () => {
    await monter()
    actions.enregistrer.mockImplementation(async (_id: string, v: number, c: { retouches: Record<string, unknown> }) => accepte(v + 1, { retouches: c.retouches }))
    // Rien de modifié : quitter n'envoie rien.
    act(() => racine.unmount())
    expect(actions.enregistrer).not.toHaveBeenCalled()
    // Une modification, puis « ← Studio » dans la seconde : le minuteur n'a pas sonné, l'envoi part quand même.
    racine = createRoot(hote)
    await monter()
    await glisser(60)
    expect(etat()).toBe("Modifié")
    await patienter(300)
    expect(actions.enregistrer).not.toHaveBeenCalled()
    act(() => racine.unmount())
    await new Promise(r => setTimeout(r, 0)) // l'envoi part dans la foulée du démontage
    expect(actions.enregistrer).toHaveBeenCalledTimes(1)
    expect(actions.enregistrer.mock.calls[0][1], "sur la version connue").toBe(depart.version)
    expect(JSON.stringify(actions.enregistrer.mock.calls[0][2].retouches), "avec la modification").not.toBe(JSON.stringify(depart.retouches))
    // Déjà enregistré : quitter ne renvoie rien.
    racine = createRoot(hote)
    await monter()
    await glisser(60)
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer).toHaveBeenCalledTimes(2)
    act(() => racine.unmount())
    expect(actions.enregistrer).toHaveBeenCalledTimes(2)
    racine = createRoot(hote)
  }, 30000)

  it("B2 : « ← Studio » attend que tout soit parti — même ce qui a été tapé pendant un envoi en vol", async () => {
    await monter()
    const retour = () => hote.querySelector<HTMLAnchorElement>("[data-retour-studio]")!
    // Rien de modifié : le retour part tout de suite.
    await cliquer(retour())
    expect(nav.push).toHaveBeenCalledTimes(1)
    nav.push.mockClear()
    let rendre: () => void = () => {}
    actions.enregistrer.mockImplementationOnce((_id: string, v: number, c: { retouches: Record<string, unknown> }) => new Promise(r => { rendre = () => r(accepte(v + 1, { retouches: c.retouches })) }))
    actions.enregistrer.mockImplementation(async (_id: string, v: number, c: { retouches: Record<string, unknown> }) => accepte(v + 1, { retouches: c.retouches }))
    await glisser(60)
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer).toHaveBeenCalledTimes(1) // en vol
    await glisser(40) // tapé PENDANT le vol
    await cliquer(retour())
    expect(nav.push, "on attend la réponse").not.toHaveBeenCalled()
    expect(retour().textContent).toMatch(/Enregistrement, puis retour/)
    await act(async () => { rendre() }); await patienter(50)
    expect(actions.enregistrer, "ce qui a été tapé pendant le vol part aussitôt").toHaveBeenCalledTimes(2)
    expect(actions.enregistrer.mock.calls[1][1], "sur la version rendue par le premier envoi").toBe(depart.version + 1)
    expect(nav.push, "puis on s'en va").toHaveBeenCalledTimes(1)
  }, 30000)

  it("B2 : un refus garde le gérant sur place (il le lit) ; un second toucher part quand même", async () => {
    await monter()
    actions.enregistrer.mockResolvedValue({ ok: false, phrase: "Texte trop long." })
    const retour = () => hote.querySelector<HTMLAnchorElement>("[data-retour-studio]")!
    await glisser(60)
    await cliquer(retour()); await patienter(50)
    expect(actions.enregistrer).toHaveBeenCalledTimes(1)
    expect(nav.push, "refusé : on reste").not.toHaveBeenCalled()
    expect(retour().textContent).toBe("← Studio")
    await cliquer(retour())
    expect(nav.push).toHaveBeenCalledTimes(1)
  }, 30000)

  it("ce qu'on modifie PENDANT l'envoi n'est pas écrasé par la réponse, et part à l'envoi suivant", async () => {
    await monter()
    let rendre: (v: unknown) => void = () => {}
    actions.enregistrer.mockImplementationOnce((_id: string, v: number, c: { retouches: Record<string, unknown> }) => new Promise(r => { rendre = () => r(accepte(v + 1, { retouches: c.retouches })) }))
    actions.enregistrer.mockImplementation(async (_id: string, v: number, c: { retouches: Record<string, unknown> }) => accepte(v + 1, { retouches: c.retouches }))
    await glisser(60)
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer).toHaveBeenCalledTimes(1)
    expect(etat()).toBe("Enregistrement…")
    const premier = JSON.stringify(actions.enregistrer.mock.calls[0][2].retouches)
    await glisser(40) // pendant que le premier envoi est en route
    const place = titre().style.top
    await act(async () => { rendre(null) }); await images()
    expect(titre().style.top, "la réponse du serveur n'a pas ramené l'élément en arrière").toBe(place)
    expect(etat()).toBe("Modifié")
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer).toHaveBeenCalledTimes(2)
    expect(actions.enregistrer.mock.calls[1][1], "le second envoi part de la version rendue par le premier").toBe(depart.version + 1)
    expect(JSON.stringify(actions.enregistrer.mock.calls[1][2].retouches)).not.toBe(premier)
    expect(etat()).toBe("Enregistré")
  }, 30000)

  it("D6 : clavier ouvert, un refus se dit aussi par un toast — la barre du bas est effacée, l'alerte est hors de vue", async () => {
    const avant = Object.getOwnPropertyDescriptor(window, "visualViewport")
    Object.defineProperty(window, "visualViewport", { configurable: true, value: { height: window.innerHeight * 0.4, addEventListener() {}, removeEventListener() {} } })
    try {
      await monter()
      actions.enregistrer.mockResolvedValue({ ok: false, phrase: "« Titre » : obligatoire, 60 signes au plus." })
      await glisser(60)
      await patienter(DELAI_AUTO + 300)
      const fois = (document.body.textContent ?? "").split("obligatoire, 60 signes").length - 1
      expect(fois, "l'alerte du haut et le toast").toBe(2)
    } finally {
      if (avant) Object.defineProperty(window, "visualViewport", avant); else delete (window as { visualViewport?: unknown }).visualViewport
    }
  }, 30000)

  it("un refus s'affiche et n'est pas retenté en boucle ; une nouvelle modification relance l'envoi", async () => {
    await monter()
    actions.enregistrer.mockResolvedValue({ ok: false, phrase: "« Titre » : obligatoire, 60 signes au plus." })
    await glisser(60)
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer).toHaveBeenCalledTimes(1)
    expect(etat()).toBe("Non enregistré")
    expect(hote.querySelector('[role="alert"]')?.textContent).toMatch(/obligatoire/)
    await patienter(DELAI_AUTO + 600)
    expect(actions.enregistrer, "pas de nouvel essai tant que rien n'a changé").toHaveBeenCalledTimes(1)
    await glisser(30)
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer).toHaveBeenCalledTimes(2)
  }, 30000)

  it("« Annuler » revient aussi sur un changement de style : l'état d'avant est redemandé au serveur, tout de suite", async () => {
    await monter()
    actions.modele.mockImplementation(async (_id: string, v: number, id: string) => accepte(v + 1, { modele_id: id }))
    actions.restaurer.mockImplementation(async (_id: string, v: number, c: { modele_id: string }) => accepte(v + 1, { modele_id: c.modele_id }))
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tab"], button')].find(b => b.textContent?.trim() === "Style"))
    await cliquer(bouton("Changer de style"))
    const autre = [...hote.querySelectorAll<HTMLButtonElement>('[role="radio"]')].find(b => b.getAttribute("aria-checked") === "false")
    await cliquer(autre)
    await cliquer(bouton("Prendre ce style"))
    expect(actions.modele).toHaveBeenCalledTimes(1)
    const choisi = actions.modele.mock.calls[0][2]
    expect(choisi).not.toBe(depart.modele_id)

    await cliquer(bouton("Annuler la dernière modification"))
    await patienter(200)
    expect(actions.restaurer, "sans attendre le délai d'une saisie").toHaveBeenCalledTimes(1)
    expect(actions.restaurer.mock.calls[0][1]).toBe(depart.version + 1)
    expect(actions.restaurer.mock.calls[0][2]).toMatchObject({ modele_id: depart.modele_id })
    expect(actions.enregistrer).not.toHaveBeenCalled()
    expect(etat()).toBe("Enregistré")

    // « Rétablir » repasse au style choisi, par la même porte.
    await cliquer(bouton("Rétablir"))
    await patienter(200)
    expect(actions.restaurer).toHaveBeenCalledTimes(2)
    expect(actions.restaurer.mock.calls[1][2]).toMatchObject({ modele_id: choisi })
  }, 30000)
  it("v841 : la mention déjà sur l'annonce (alcool repéré) — pas de bouton qui dirait le contraire, la note le dit", async () => {
    await monter()
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(b => b.textContent?.trim() === "Texte"))
    expect(bouton("Cette annonce concerne de l'alcool")).toBeFalsy()
    expect(hote.querySelector("[data-alcool-declare]")?.textContent).toMatch(/mention sanitaire/)
  }, 60_000)
})

describe("une copie par geste (v597)", () => {
  it("deux touchers sur « Dupliquer » pendant que la copie se fait : une seule copie ; un refus rend le bouton", async () => {
    await monter()
    // v839 : « Dupliquer » ne vit plus que dans « Renommer, dupliquer, versions… » ; l'onglet Style n'en a plus.
    await cliquer(bouton(/^\s*Style\s*$/))
    expect(bouton("Dupliquer cette annonce"), "plus de doublon dans Style").toBeFalsy()
    await cliquer(hote.querySelector<HTMLButtonElement>("[data-gerer]")!)
    let rendre: (v: unknown) => void = () => {}
    actions.dupliquer.mockImplementationOnce(() => new Promise(r => { rendre = r }))
    const dupliquer = () => document.querySelector<HTMLButtonElement>('[data-geste="dupliquer"]')!
    await cliquer(dupliquer())
    await cliquer(dupliquer())
    expect(actions.dupliquer).toHaveBeenCalledTimes(1)
    expect(dupliquer().disabled || dupliquer().getAttribute("aria-busy") === "true", "le bouton attend").toBe(true)
    // Refusée : le bouton revient, on peut réessayer.
    await act(async () => { rendre({ ok: false, phrase: "Trop de créations." }) }); await images()
    actions.dupliquer.mockResolvedValueOnce({ ok: true, id: "copie" })
    await cliquer(dupliquer())
    expect(actions.dupliquer).toHaveBeenCalledTimes(2)
  }, 30000)
})

describe("au retour du réseau, l'enregistrement repart seul (v602)", () => {
  it("un envoi tombé pendant une coupure est retenté quand la connexion revient ; un refus du serveur, lui, ne l'est pas", async () => {
    await monter()
    actions.enregistrer.mockRejectedValueOnce(new Error("Failed to fetch"))
    await glisser(60)
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer).toHaveBeenCalledTimes(1)
    expect(etat()).toBe("Non enregistré")
    await patienter(DELAI_AUTO + 600)
    expect(actions.enregistrer, "rien ne repart sans signal").toHaveBeenCalledTimes(1)
    await act(async () => { window.dispatchEvent(new Event("online")) })
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer, "la connexion revenue, l'envoi repart").toHaveBeenCalledTimes(2)
    // Un refus du serveur : renvoyer le même texte ne servirait à rien.
    actions.enregistrer.mockResolvedValue({ ok: false, phrase: "« Titre » : obligatoire, 60 signes au plus." })
    await glisser(30)
    await patienter(DELAI_AUTO + 300)
    const n = actions.enregistrer.mock.calls.length
    await act(async () => { window.dispatchEvent(new Event("online")) })
    await patienter(DELAI_AUTO + 600)
    expect(actions.enregistrer).toHaveBeenCalledTimes(n)
  }, 30000)
})

describe("un geste à la fois (v604)", () => {
  it("deux touchers sur « Marquer comme publié » pendant l'envoi : une seule déclaration, et le bouton attend", async () => {
    await monter()
    await act(async () => { [...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent?.trim() === "Publier")!.click() }); await images()
    let rendre: (v: unknown) => void = () => {}
    actions.support.mockImplementationOnce(() => new Promise(r => { rendre = r }))
    const publie = () => [...hote.querySelectorAll<HTMLButtonElement>("button")].find(b => /^Marquer comme (publié|affiché)$/.test(b.textContent?.trim() ?? ""))
    const b = publie()
    expect(b, "un bouton « Marquer comme publié » est à l'écran").toBeTruthy()
    await cliquer(b)
    const attend = [...hote.querySelectorAll<HTMLButtonElement>("button")].filter(x => x.getAttribute("aria-busy") === "true")
    expect(attend.length, "le bouton touché attend").toBe(1)
    await act(async () => { attend[0].click(); publie()?.click() }); await images()
    expect(actions.support).toHaveBeenCalledTimes(1)
    await act(async () => { rendre({ ok: false, phrase: "Refusé." }) }); await images()
    actions.support.mockResolvedValueOnce({ ok: false, phrase: "Refusé." })
    await cliquer(publie())
    expect(actions.support).toHaveBeenCalledTimes(2)
  }, 30000)
})

describe("le texte en attente survit au changement de style (v609)", () => {
  it("un texte tapé avant l'essai d'un style part d'abord (le choix des styles attend), et prendre le style ne l'efface pas", async () => {
    await monter()
    actions.enregistrer.mockImplementation(async (_id: string, v: number, c: { faits: Record<string, string> }) => accepte(v + 1, { faits: c.faits }))
    actions.modele.mockImplementation(async (_id: string, v: number, mid: string) => accepte(v + 1, { modele_id: mid, faits: { ...depart.faits, titre: "Titre tapé avant l'essai" } }))
    const tab = (nom: string) => [...hote.querySelectorAll<HTMLElement>('[role="tab"], button')].find(b => b.textContent?.trim() === nom)
    await cliquer(tab("Texte"))
    const champ = () => [...hote.querySelectorAll<HTMLInputElement>('input[type="text"], input:not([type])')].find(e => !e.disabled && !e.readOnly && e.value === depart.faits.titre)
    const c = champ()
    expect(c, "le champ du titre").toBeTruthy()
    await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(c, "Titre tapé avant l'essai"); c!.dispatchEvent(new Event("input", { bubbles: true })) })
    await cliquer(tab("Style"))
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer, "le texte part d'abord").toHaveBeenCalledTimes(1)
    expect(actions.enregistrer.mock.calls[0][2].faits.titre).toBe("Titre tapé avant l'essai")
    await cliquer(bouton("Changer de style"))
    await cliquer([...hote.querySelectorAll<HTMLButtonElement>('[role="radio"]')].find(b => b.getAttribute("aria-checked") === "false"))
    await cliquer(bouton("Prendre ce style"))
    expect(actions.modele).toHaveBeenCalledTimes(1)
    expect(actions.modele.mock.calls[0][1], "sur la version qui porte le texte").toBe(depart.version + 1)
    await cliquer(tab("Texte"))
    expect([...hote.querySelectorAll<HTMLInputElement>("input")].some(e => e.value === "Titre tapé avant l'essai"), "le texte est toujours là").toBe(true)
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer, "rien à renvoyer").toHaveBeenCalledTimes(1)
  }, 30000)
})

describe("l'interface dit la vérité, et la reprise s'essaie seule (v611)", () => {
  it("après un envoi tombé : plus aucune phrase « s'enregistrent » ; sans signal du réseau, un nouvel essai part seul après le délai", async () => {
    await monter()
    actions.enregistrer.mockRejectedValueOnce(new Error("Failed to fetch"))
    await glisser(60)
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer).toHaveBeenCalledTimes(1)
    expect(etat()).toBe("Non enregistré")
    expect(hote.textContent).not.toMatch(/vos changements s.enregistrent/i)
    expect(hote.textContent).toMatch(/Vos changements ne sont pas enregistrés/)
    await patienter(delaiDeReprise(0)) // le minuteur de reprise tombe…
    await patienter(DELAI_AUTO + 600) // … puis l'envoi automatique repart (deux attentes : un état posé dans une attente ne prend effet qu'à sa fin)
    expect(actions.enregistrer, "repris seul, sans événement « online »").toHaveBeenCalledTimes(2)
  }, 30000)
})

describe("« Annuler » ne défait plus lettre par lettre (v610)", () => {
  it("six lettres tapées d'affilée dans le titre : un seul cran d'« Annuler » ramène le titre d'avant", async () => {
    await monter()
    const tab = [...hote.querySelectorAll<HTMLElement>('[role="tab"], button')].find(b => b.textContent?.trim() === "Texte")
    await cliquer(tab)
    const champ = () => [...hote.querySelectorAll<HTMLInputElement>('input[type="text"], input:not([type])')].find(e => !e.disabled && !e.readOnly && e.value.startsWith(depart.faits.titre))!
    const pose = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!
    for (const l of "abcdef") { const c = champ(); await act(async () => { pose.call(c, c.value + l); c.dispatchEvent(new Event("input", { bubbles: true })) }) }
    expect(champ().value).toBe(depart.faits.titre + "abcdef")
    await cliquer(bouton("Annuler la dernière modification"))
    expect(champ().value, "tout le mot d'un coup").toBe(depart.faits.titre)
  }, 30000)
})

describe("un compte sans Studio ne tape plus dans le vide (v612)", () => {
  it("création d'un compte dont la formule n'inclut plus le Studio : champs en lecture seule, rien ne part, la raison et le lien", async () => {
    const c = casDeLEditeur("pret")
    await act(async () => { racine.render(<ToastProvider><EditeurStudio projet={{ ...c.projet, actif: false }} exports={c.exports} supports={c.supports} page={c.page} aujourdhui={JOUR_DU_BANC} importDePhoto={SANS_IMPORT} /></ToastProvider>) })
    await images()
    expect(hote.textContent).toMatch(/ne se modifie plus/)
    expect(hote.querySelector('a[href="/upgrade?reason=studio"]')).toBeTruthy()
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tab"], button')].find(b => b.textContent?.trim() === "Texte"))
    const champs = [...hote.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[type="text"], input:not([type]), textarea')].filter(e => e.value === c.projet.faits.titre)
    expect(champs.length, "le champ du titre est à l'écran").toBeGreaterThan(0)
    for (const e of champs) expect(e.readOnly).toBe(true)
    await patienter(DELAI_AUTO + 300)
    expect(actions.enregistrer).not.toHaveBeenCalled()
  }, 30000)
})

describe("l'essai d'un style ne quitte pas l'onglet Style (v613)", () => {
  it("aller sur Texte ou Publier pendant l'essai pose la question : fermer la garde, « Garder l'actuel » la clôt, « Prendre ce style » le prend", async () => {
    await monter()
    actions.modele.mockImplementation(async (_id: string, v: number, mid: string) => accepte(v + 1, { modele_id: mid }))
    const tab = (nom: string) => [...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(b => b.textContent?.trim() === nom)
    const ouvert = () => tab("Style")?.getAttribute("aria-selected") === "true"
    const question = () => document.querySelector("[data-question-style]")
    const essai = () => [...hote.querySelectorAll('[role="status"]')].some(p => p.textContent?.startsWith("Essai du style"))
    const essayer = async () => {
      await cliquer(bouton("Changer de style"))
      await cliquer([...hote.querySelectorAll<HTMLButtonElement>('[role="radio"]')].find(b => b.getAttribute("aria-checked") === "false"))
      expect(essai(), "l'essai est ouvert").toBe(true)
    }
    await cliquer(tab("Style"))
    await essayer()

    // Fermer la question : on reste sur Style, l'essai continue.
    await cliquer(tab("Texte"))
    expect(question(), "la question est posée").toBeTruthy()
    expect(ouvert()).toBe(true)
    await act(async () => { document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })) }); await images()
    expect(question(), "fermée").toBeFalsy()
    expect(ouvert() && essai()).toBe(true)

    // « Garder l'actuel » : l'essai est clos, on arrive sur Texte, rien n'est écrit.
    await cliquer(tab("Texte"))
    await cliquer([...document.querySelectorAll<HTMLButtonElement>("button")].find(b => b.textContent?.includes("Garder l'actuel") && b.closest('[role="dialog"]')))
    expect(tab("Texte")?.getAttribute("aria-selected")).toBe("true")
    expect(essai()).toBe(false)
    expect(actions.modele).not.toHaveBeenCalled()

    // « Prendre ce style » : le style est pris, puis on arrive sur Publier.
    await cliquer(tab("Style"))
    await essayer()
    await cliquer(tab("Publier"))
    await cliquer(document.querySelector<HTMLButtonElement>("[data-prendre-le-style]")!)
    expect(actions.modele).toHaveBeenCalledTimes(1)
    expect(tab("Publier")?.getAttribute("aria-selected")).toBe("true")
    expect(essai()).toBe(false)
  }, 180_000)
})

describe("la déclaration « alcool » dit ce qu'elle entraîne (v614)", () => {
  it("le bouton ouvre une question qui nomme les trois suites ; « Annuler » ne déclare rien, « Oui » déclare une fois, sur la version vue", async () => {
    await monter({ sansMention: true })
    actions.alcool.mockImplementation(async (_id: string, v: number) => accepte(v + 1, { alcool: true } as Partial<Vu>))
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(b => b.textContent?.trim() === "Texte"))
    await cliquer(bouton("Cette annonce concerne de l'alcool"))
    const question = () => document.querySelector("[data-question-alcool]")
    expect(question()?.textContent).toMatch(/mention sanitaire/)
    expect(question()?.textContent).toMatch(/relirez/)
    expect(question()?.textContent).toMatch(/ne se retire pas/)
    expect(actions.alcool, "rien au premier clic").not.toHaveBeenCalled()
    await cliquer([...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find(b => b.textContent?.trim() === "Annuler"))
    expect(question()).toBeFalsy()
    expect(actions.alcool).not.toHaveBeenCalled()
    await cliquer(bouton("Cette annonce concerne de l'alcool"))
    await cliquer(document.querySelector<HTMLButtonElement>("[data-declarer-alcool]")!)
    expect(actions.alcool).toHaveBeenCalledTimes(1)
    expect(actions.alcool.mock.calls[0][1]).toBe(depart.version)
    expect(question(), "fermée une fois déclarée").toBeFalsy()
    // v838 : le bouton s'en va, l'état reste lisible.
    expect(bouton("Cette annonce concerne de l'alcool")).toBeFalsy()
    expect(hote.querySelector("[data-alcool-declare]")?.textContent).toMatch(/mention sanitaire/)
  }, 180_000)
})
