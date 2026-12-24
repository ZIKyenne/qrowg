// @vitest-environment jsdom
//
// Étape 2, point 5 — les libertés de base, jouées dans leur section montée :
// un toucher change un fait de l'annonce (donc l'aperçu, l'enregistrement
// automatique et « Annuler » suivent), et « celle du style » l'efface.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, useState } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))

import { LibertesDuStyle } from "./LibertesDuStyle"
import { modele } from "@/lib/studio/modeles"
import { identiteDeLaPage } from "@/lib/studio/identite"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Inter" } }, [])
let racine: Root, hote: HTMLDivElement
let faits: Record<string, string>

function Banc({ style, depart, fige = false }: { style: string; depart: Record<string, string>; fige?: boolean }) {
  const [f, setF] = useState(depart)
  faits = f
  return <LibertesDuStyle modele={modele(`${style}-soiree`, "soiree")!} identite={RF} faits={f} onFaits={setF} fige={fige} />
}
const monter = async (style: string, depart: Record<string, string> = { titre: "Soirée" }, fige = false) => { await act(async () => { racine.render(<Banc style={style} depart={depart} fige={fige} />) }) }
const cliquer = async (b: Element) => { await act(async () => { (b as HTMLElement).click() }) }
const q = (s: string) => hote.querySelector(s)!

beforeEach(() => { hote = document.createElement("div"); document.body.appendChild(hote); racine = createRoot(hote) })
afterEach(() => { act(() => racine.unmount()); hote.remove() })

describe("les libertés de base (étape 2, point 5)", () => {
  it("la police du titre : les voix du style ; un toucher la change, « celle du style » l'efface", async () => {
    await monter("neon")
    expect([...hote.querySelectorAll("[data-voix]")].map(b => b.textContent)).toEqual(["Pacifico", "DM Sans", "Unbounded"])
    expect(q('[data-voix="style"]').getAttribute("aria-checked")).toBe("true")
    await cliquer(q('[data-voix="accent"]'))
    expect(faits.police_titre).toBe("accent")
    expect(q('[data-voix="accent"]').getAttribute("aria-checked")).toBe("true")
    await cliquer(q('[data-voix="style"]'))
    expect(faits).toEqual({ titre: "Soirée" })
  })
  it("I2 : les polices se parcourent aux flèches, un seul arrêt de tabulation", async () => {
    await monter("neon")
    const voix = () => [...hote.querySelectorAll<HTMLElement>("[data-voix]")]
    expect(voix().map(b => b.tabIndex)).toEqual([0, -1, -1])
    voix()[0].focus()
    await act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })) })
    expect(document.activeElement).toBe(voix()[1])
    expect(faits.police_titre).toBe(voix()[1].getAttribute("data-voix"))
    expect(voix().map(b => b.tabIndex)).toEqual([-1, 0, -1])
  })
  it("un style à une seule voix (les polices d'une page sans empattements) n'offre pas de choix de police", async () => {
    await monter("directe")
    expect(hote.querySelector('[data-liberte="police"]')).toBeNull()
    expect(hote.querySelector('[data-liberte="accent"]')).not.toBeNull()
  })
  it("la couleur d'accent : celles de la page d'abord, aucune qui se confonde avec le fond ; un toucher la pose, « Celle du style » l'efface", async () => {
    await monter("suisse")
    const proposees = [...hote.querySelectorAll("[data-accent^='#']")].map(b => b.getAttribute("data-accent"))
    expect(proposees[0]).toBe("#C8102E")
    expect(proposees).not.toContain("#FFFFFF")
    expect(proposees).not.toContain("#FFE39A")
    await cliquer(q('[data-accent="#1F6FEB"]'))
    expect(faits.accent).toBe("#1F6FEB")
    expect(q('[data-accent="#1F6FEB"]').getAttribute("aria-pressed")).toBe("true")
    await cliquer(q('[data-accent="style"]'))
    expect(faits).toEqual({ titre: "Soirée" })
  })
  it("les pastilles d'accent se nomment par leur couleur, jamais par leur code (I6)", async () => {
    await monter("suisse")
    const noms = [...hote.querySelectorAll("[data-accent^='#']")].map(b => b.getAttribute("aria-label") ?? "")
    expect(noms.length).toBeGreaterThan(0)
    for (const n of noms) expect(n).toMatch(/^[a-zéè]+( (foncé|clair))?( \d)?$/)
    expect(new Set(noms).size).toBe(noms.length)
  })
  it("une couleur gardée d'un autre style et qui se confond avec ce fond : c'est dit", async () => {
    await monter("suisse", { titre: "Soirée", accent: "#FFE39A" })
    expect(hote.querySelector('[role="status"]')!.textContent).toMatch(/se confond avec le fond/)
  })
  it("pendant un essai de style, ou formule inactive : rien ne se règle", async () => {
    await monter("neon", { titre: "Soirée" }, true)
    for (const b of hote.querySelectorAll("button, input")) expect((b as HTMLButtonElement).disabled).toBe(true)
  })
})

describe("le nom sur le visuel (revue du 24 déc.)", () => {
  it("« Sans » par défaut ; « Avec » pose signer: oui, « Sans » l'efface", async () => {
    await monter("neon")
    expect(q('[data-signer="non"]').getAttribute("aria-checked")).toBe("true")
    expect(q('[data-signer="oui"]').textContent).toContain("The Red Fish")
    await cliquer(q('[data-signer="oui"]'))
    expect(faits.signer).toBe("oui")
    await cliquer(q('[data-signer="non"]'))
    expect(faits.signer).toBeUndefined()
  })
})
