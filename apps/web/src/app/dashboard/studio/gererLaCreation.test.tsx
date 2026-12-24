// @vitest-environment jsdom
//
// Étape 2, point 6 — gérer ses créations, joué dans la fenêtre montée :
// renommer, dupliquer, revenir à une version, supprimer (en deux temps).
// Les gestes du serveur sont doublés ; ce qu'ils valident est joué au banc
// des accès (bancAccesStudio).

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("./actions", () => ({}))

import { GererLaCreation, type GestesDeGestion, type CreationGeree } from "./GererLaCreation"
import { identiteDeLaPage } from "@/lib/studio/identite"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Inter" } }, [])
const FAITS = { surtitre: "Fermeture exceptionnelle", debut: "2026-12-24", fin: "2026-12-26", reouverture: "2026-12-27", message: "", nom: "The Red Fish", adresse: "", instagram: "" }
const CREATION: CreationGeree = { id: "p1", usage: "fermeture", faits: FAITS, version: 3, modele_id: "encadree-fermeture", retouches: {}, identite: RF, sourceType: "page" }
const VERSIONS = [
  { version: 2, le: "2026-12-12T17:04:00Z", modele_id: "encadree-fermeture", faits: { ...FAITS }, retouches: {} },
  { version: 1, le: "2026-12-10T09:00:00Z", modele_id: "directe-fermeture", faits: { ...FAITS, debut: "2026-12-23" }, retouches: {} },
]

let racine: Root, hote: HTMLDivElement
let gestes: { [K in keyof Required<GestesDeGestion>]: ReturnType<typeof vi.fn> }
const suites = { renomme: vi.fn(), duplique: vi.fn(), supprime: vi.fn(), revenu: vi.fn(), ferme: vi.fn(), deCote: vi.fn(), serie: vi.fn() }

const monter = async (o: { creation?: CreationGeree; actif?: boolean; retour?: boolean; empeche?: string; peutSupprimer?: boolean; deCote?: boolean } = {}) => {
  await act(async () => {
    racine.render(<GererLaCreation creation={o.creation ?? CREATION} actif={o.actif ?? true} peutSupprimer={o.peutSupprimer} gestes={gestes as unknown as GestesDeGestion}
      onFermer={suites.ferme} onRenomme={suites.renomme} onDuplique={suites.duplique} onSupprime={suites.supprime} onSerie={suites.serie}
      retour={o.retour ? { empeche: o.empeche, onRevenu: suites.revenu } : undefined}
      miseDeCote={o.deCote === undefined ? undefined : { deCote: o.deCote, onChange: suites.deCote }} />)
  })
}
const q = (s: string) => document.body.querySelector(s) as HTMLElement
const cliquer = async (s: string | Element) => { await act(async () => { (typeof s === "string" ? q(s) : s as HTMLElement).click() }) }
const ecrire = async (v: string) => {
  const champ = q("[data-gestion] input") as HTMLInputElement
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(champ, v)
    champ.dispatchEvent(new Event("input", { bubbles: true }))
  })
}

beforeEach(() => {
  // jsdom n'a pas de matchMedia : un écran large, donc la fenêtre centrée.
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
  hote = document.createElement("div"); document.body.appendChild(hote); racine = createRoot(hote)
  gestes = { renommer: vi.fn(), dupliquer: vi.fn(), supprimer: vi.fn(), versions: vi.fn(), revenir: vi.fn(), mettreDeCote: vi.fn(), serie: vi.fn() }
  Object.values(suites).forEach(f => f.mockReset())
})
afterEach(() => { act(() => racine.unmount()); hote.remove() })

describe("gérer une annonce (étape 2, point 6)", () => {
  it("L5 — chaque semaine : pour une annonce datée seulement ; le geste dit le jour, et la série se lance puis s'arrête", async () => {
    await monter()
    expect(q("[data-serie]")).toBeNull()
    const soiree: CreationGeree = { ...CREATION, usage: "soiree", modele_id: "encadree-soiree", faits: { surtitre: "Soirée", titre: "Soirée quiz", date: "2026-12-17", heure: "20h", description: "", prix: "", lieu: "", statut: "prevue", date_initiale: "", message: "", mention: "", nom: "The Red Fish", adresse: "", instagram: "" } }
    await act(async () => racine.unmount()); racine = createRoot(hote)
    await monter({ creation: soiree })
    expect(q("[data-serie]").getAttribute("data-serie")).toBe("non")
    expect(q("[data-serie]").textContent).toMatch(/chaque jeudi/)
    gestes.serie.mockResolvedValue({ ok: true, serie: true })
    await cliquer('[data-geste="lancer-serie"]')
    expect(gestes.serie).toHaveBeenCalledWith("p1", true)
    expect(suites.serie).toHaveBeenCalledWith(true)
    expect(q("[data-serie]").getAttribute("data-serie")).toBe("oui")
    gestes.serie.mockResolvedValue({ ok: false, phrase: "Refusé pour l'essai." })
    await cliquer('[data-geste="arreter-serie"]')
    expect(q("[data-serie] [role=alert]").textContent).toBe("Refusé pour l'essai.")
    // Sans date : le geste reste éteint, la phrase dit quoi faire.
    await act(async () => racine.unmount()); racine = createRoot(hote)
    await monter({ creation: { ...soiree, faits: { ...soiree.faits, date: "" } } })
    expect((q('[data-geste="lancer-serie"]') as HTMLButtonElement).disabled).toBe(true)
    expect(q("[data-serie]").textContent).toMatch(/Choisissez d'abord la date/)
  })

  it("renommer : le bouton ne s'allume que si le nom change ; le nom rangé par le serveur est rendu à l'écran appelant", async () => {
    await monter()
    const champ = q("[data-gestion] input") as HTMLInputElement
    expect(champ.value).toBe("")
    expect(champ.placeholder).toMatch(/^Fermeture/)
    expect((q('[data-geste="renommer"]') as HTMLButtonElement).disabled).toBe(true)
    await ecrire("  Noël 2026 ")
    gestes.renommer.mockResolvedValue({ ok: true, intitule: "Noël 2026" })
    await cliquer('[data-geste="renommer"]')
    expect(gestes.renommer).toHaveBeenCalledWith("p1", "  Noël 2026 ")
    expect(suites.renomme).toHaveBeenCalledWith("Noël 2026")
    expect(champ.value).toBe("Noël 2026")
  })

  it("un refus du serveur se lit dans la fenêtre, et rien n'est annoncé à l'écran appelant", async () => {
    await monter({ creation: { ...CREATION, faits: { ...FAITS, intitule: "Noël" } } })
    await ecrire("Autre")
    gestes.renommer.mockResolvedValue({ ok: false, phrase: "Cette annonce vient d'être modifiée ailleurs. Réessayez." })
    await cliquer('[data-geste="renommer"]')
    expect(q('[role="alert"]').textContent).toMatch(/Réessayez/)
    // v622 : sous le bouton qui l'a provoqué.
    expect(q('[data-geste="renommer"]').closest("form")!.querySelector('[role="alert"]')).toBeTruthy()
    expect(suites.renomme).not.toHaveBeenCalled()
    // Le réseau qui tombe : une phrase, pas une fenêtre figée — et elle quitte « Renommer » pour « Dupliquer ».
    gestes.dupliquer.mockRejectedValue(new Error("réseau"))
    await cliquer('[data-geste="dupliquer"]')
    expect(document.body.querySelectorAll('[role="alert"]')).toHaveLength(1)
    expect(q('[data-geste="dupliquer"]').parentElement!.parentElement!.querySelector('[role="alert"]')?.textContent).toMatch(/connexion n'a pas répondu/)
    expect((q('[data-geste="dupliquer"]') as HTMLButtonElement).disabled).toBe(false)
  })

  it("dupliquer : l'écran appelant reçoit la copie", async () => {
    await monter()
    gestes.dupliquer.mockResolvedValue({ ok: true, id: "p2" })
    await cliquer('[data-geste="dupliquer"]')
    expect(suites.duplique).toHaveBeenCalledWith("p2")
  })

  it("supprimer : jamais en un seul geste ; la confirmation dit ce qui part, et « Garder » referme", async () => {
    await monter()
    await cliquer('[data-geste="supprimer"]')
    expect(gestes.supprimer).not.toHaveBeenCalled()
    const texte = q('[role="alertdialog"]').textContent!
    expect(texte).toMatch(/pour de bon/)
    expect(texte).toMatch(/fichiers, ses versions et son suivi/)
    // Née de la page : elle peut revenir si la page change.
    expect(texte).toMatch(/en préparera une nouvelle/)
    // I4 : le bouton touché a disparu — le focus est sur « Garder », pas perdu dans la page.
    expect(document.activeElement).toBe(q('[data-geste="garder"]'))
    expect(q('[role="alertdialog"]').getAttribute("aria-describedby")).toBe("suppression-portee")
    await cliquer([...document.body.querySelectorAll("[data-gestion] button")].find(b => b.textContent === "Garder")!)
    expect(q('[role="alertdialog"]')).toBeNull()
    expect(document.activeElement, "il revient sur le bouton qui l'a ouverte").toBe(q('[data-geste="supprimer"]'))
    await cliquer('[data-geste="supprimer"]')
    gestes.supprimer.mockResolvedValue({ ok: true })
    await cliquer('[data-geste="confirmer-suppression"]')
    expect(gestes.supprimer).toHaveBeenCalledWith("p1")
    expect(suites.supprime).toHaveBeenCalledTimes(1)
  })

  it("une annonce faite à la main ne promet pas de revenir depuis la page", async () => {
    await monter({ creation: { ...CREATION, sourceType: "manuel" } })
    await cliquer('[data-geste="supprimer"]')
    expect(q('[role="alertdialog"]').textContent).not.toMatch(/en préparera une nouvelle/)
  })

  it("versions : absentes de la liste (pas de retour), chargées à la demande dans l'éditeur ; revenir envoie la version vue", async () => {
    await monter()
    expect(q("[data-versions]")).toBeNull()
    await monter({ retour: true })
    expect(gestes.versions).not.toHaveBeenCalled()
    gestes.versions.mockResolvedValue({ ok: true, versions: VERSIONS })
    await cliquer('[data-geste="versions"]')
    const lignes = [...document.body.querySelectorAll("[data-version]")]
    expect(lignes.map(l => l.getAttribute("data-version"))).toEqual(["2", "1"])
    expect(lignes[0].textContent).toMatch(/Version 2 · 12 déc\. à 18 h 04/)
    // La version 2 montre la même image : y revenir ne servirait à rien.
    expect(lignes[0].textContent).toMatch(/Même image/)
    expect(lignes[0].querySelector('[data-geste="revenir"]')).toBeNull()
    expect(lignes[1].textContent).toMatch(/Style : Directe/)
    expect(lignes[1].textContent).toMatch(/23 décembre/)
    gestes.revenir.mockResolvedValue({ ok: true, projet: { version: 4 } })
    await cliquer(lignes[1].querySelector('[data-geste="revenir"]')!)
    expect(gestes.revenir).toHaveBeenCalledWith("p1", 3, 1)
    expect(suites.revenu).toHaveBeenCalledWith({ version: 4 })
    expect(suites.ferme).toHaveBeenCalledTimes(1)
  })

  it("versions : rien à reprendre tant que des modifications attendent d'être enregistrées ; aucune version, la fenêtre dit pourquoi", async () => {
    await monter({ retour: true, empeche: "Vos dernières modifications ne sont pas encore enregistrées : attendez un instant." })
    gestes.versions.mockResolvedValue({ ok: true, versions: VERSIONS })
    await cliquer('[data-geste="versions"]')
    expect(q("[data-versions]").textContent).toMatch(/pas encore enregistrées/)
    expect([...document.body.querySelectorAll('[data-geste="revenir"]')].every(b => (b as HTMLButtonElement).disabled)).toBe(true)
    act(() => racine.unmount()); racine = createRoot(hote)
    await monter({ retour: true })
    gestes.versions.mockResolvedValue({ ok: true, versions: [] })
    await cliquer('[data-geste="versions"]')
    expect(q("[data-versions]").textContent).toMatch(/Aucune version précédente/)
  })

  it("formule sans Studio : on peut encore supprimer, rien d'autre", async () => {
    await monter({ actif: false, retour: true })
    expect((q("[data-gestion] input") as HTMLInputElement).disabled).toBe(true)
    expect((q('[data-geste="dupliquer"]') as HTMLButtonElement).disabled).toBe(true)
    expect((q('[data-geste="supprimer"]') as HTMLButtonElement).disabled).toBe(false)
  })

  it("v622 : qui ne peut pas supprimer ne voit pas « Supprimer » ; le reste de la fenêtre est là", async () => {
    await monter({ peutSupprimer: false })
    expect(q('[data-geste="supprimer"]')).toBeNull()
    expect(q('[data-geste="dupliquer"]')).toBeTruthy()
    expect(q('[data-geste="renommer"]')).toBeTruthy()
  })

  it("E7 : une soirée se duplique pour une autre date ; une annonce sans date unique ne le propose pas", async () => {
    await monter()
    expect(q("[data-date-copie]"), "fermeture : pas de champ").toBeNull()
    await act(async () => racine.unmount()); racine = createRoot(hote)
    const SOIREE: CreationGeree = { ...CREATION, usage: "soiree", modele_id: "encadree-soiree", faits: { titre: "Quiz", date: "2026-12-05", heure: "21h", nom: "The Red Fish" } }
    await monter({ creation: SOIREE })
    const champ = q("[data-date-copie]") as HTMLInputElement
    expect(champ.type).toBe("date")
    const bouton = () => q('[data-geste="dupliquer"]')
    expect(bouton().textContent).toBe("Dupliquer cette annonce")
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(champ, "2027-01-09")
      champ.dispatchEvent(new Event("input", { bubbles: true }))
    })
    expect(bouton().textContent).toMatch(/^Dupliquer pour le .*9 janv/)
    gestes.dupliquer.mockResolvedValue({ ok: true, id: "p2" })
    await cliquer(bouton())
    expect(gestes.dupliquer).toHaveBeenCalledWith("p1", "2027-01-09")
    expect(suites.duplique).toHaveBeenCalledWith("p2")
  })

  it("E7 — mettre de côté puis reprendre, depuis la liste : le geste dit ce qu'il fait, l'écran appelant est prévenu", async () => {
    await monter({ deCote: false })
    expect(q("[data-mise-de-cote]").textContent).toMatch(/sort de vos rappels, de l'écran de la salle et du calendrier/)
    gestes.mettreDeCote.mockResolvedValue({ ok: true, projet: {} })
    await cliquer('[data-geste="mettre-de-cote"]')
    expect(gestes.mettreDeCote).toHaveBeenCalledWith("p1", true)
    expect(suites.deCote).toHaveBeenCalledWith(true)
    await act(async () => racine.unmount()); racine = createRoot(hote)
    await monter({ deCote: true })
    expect(q("[data-mise-de-cote]").textContent).toMatch(/revient dans vos rappels/)
    await cliquer('[data-geste="reprendre"]')
    expect(gestes.mettreDeCote).toHaveBeenLastCalledWith("p1", false)
    expect(suites.deCote).toHaveBeenLastCalledWith(false)
  })

  it("E7 — sans formule, on peut mettre de côté mais pas reprendre ; un refus se lit sous le bouton", async () => {
    await monter({ deCote: true, actif: false })
    expect((q('[data-geste="reprendre"]') as HTMLButtonElement).disabled).toBe(true)
    await act(async () => racine.unmount()); racine = createRoot(hote)
    await monter({ deCote: false, actif: false })
    gestes.mettreDeCote.mockResolvedValue({ ok: false, phrase: "Cette annonce vient d'être modifiée ailleurs. Réessayez." })
    await cliquer('[data-geste="mettre-de-cote"]')
    expect(q("[data-mise-de-cote] [role=\"alert\"]").textContent).toMatch(/Réessayez/)
    expect(suites.deCote).not.toHaveBeenCalled()
  })

  it("A7 — venue de la page : « Ne plus suivre » remplace « Supprimer », et appelle la mise de côté détachée", async () => {
    await monter({ deCote: false, creation: { ...CREATION, usage: "soiree", sourceType: "page" } })
    expect(q("[data-ne-plus-suivre]").textContent).toMatch(/ne la modifient plus et ne la recréent plus/)
    expect(q('[data-geste="ne-plus-suivre"]').textContent).toBe("Ne plus suivre cette soirée")
    expect(q('[data-geste="supprimer"]')).toBeNull()
    gestes.mettreDeCote.mockResolvedValue({ ok: true, projet: {} })
    await cliquer('[data-geste="ne-plus-suivre"]')
    expect(gestes.mettreDeCote).toHaveBeenCalledWith("p1", true, { nePlusSuivre: true })
    expect(suites.deCote).toHaveBeenCalledWith(true)
  })

  it("A7 — déjà détachée, à la main, ou dans l'éditeur : « Supprimer » reste", async () => {
    for (const creation of [{ ...CREATION, nonSuivie: true }, { ...CREATION, sourceType: "manuel" }]) {
      await monter({ deCote: true, creation })
      expect(q("[data-ne-plus-suivre]")).toBeNull()
      expect(q('[data-geste="supprimer"]')).not.toBeNull()
      await act(async () => racine.unmount()); racine = createRoot(hote)
    }
    await monter()
    expect(q("[data-ne-plus-suivre]")).toBeNull()
    expect(q('[data-geste="supprimer"]')).not.toBeNull()
  })

  it("E7 — sans `miseDeCote` (dans l'éditeur), la section n'apparaît pas", async () => {
    await monter()
    expect(q("[data-mise-de-cote]")).toBeNull()
  })
})
