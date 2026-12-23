import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { assezAncienne, dossiersDuJour, importeeLe, purgerPhotosImportees, PHOTOS_GARDEES_JOURS } from "./purgeDesPhotos"

// J8 (décision 16) : 90 jours sans rien qui la porte, et la photo importée s'en va — au moindre doute, elle reste.

const JOUR = 86_400_000
const MAINTENANT = new Date("2026-12-23T03:00:00Z")
const nom = (joursAvant: number, alea = "abc123") => `studio-${MAINTENANT.getTime() - joursAvant * JOUR}-${alea}.jpg`
const U1 = "11111111-1111-4111-8111-111111111111", U2 = "22222222-2222-4222-8222-222222222222"

describe("l'âge d'une photo importée", () => {
  it("se lit dans le nom posé par le serveur, et rien d'autre", () => {
    expect(importeeLe(nom(3))).toBe(MAINTENANT.getTime() - 3 * JOUR)
    for (const n of ["photo.jpg", "studio-12-abc123.jpg", "studio-1766000000000-ABC.jpg", `${U1}/${nom(100)}`, null]) expect(importeeLe(n)).toBeNull()
  })

  it("90 jours pleins ; une date à venir n'est jamais ancienne", () => {
    expect(assezAncienne(nom(PHOTOS_GARDEES_JOURS), MAINTENANT)).toBe(true)
    expect(assezAncienne(nom(PHOTOS_GARDEES_JOURS - 0.01), MAINTENANT)).toBe(false)
    expect(assezAncienne(nom(-200), MAINTENANT)).toBe(false)
    expect(assezAncienne("logo.png", MAINTENANT)).toBe(false)
  })

  it("les dossiers tournent d'un jour à l'autre et chacun revient", () => {
    const ids = Array.from({ length: 95 }, (_, i) => `${String(i).padStart(8, "0")}-1111-4111-8111-111111111111`)
    const vus = new Set<string>()
    for (let j = 0; j < 3; j++) for (const d of dossiersDuJour([...ids, "public", ".emptyFolderPlaceholder"], new Date(MAINTENANT.getTime() + j * JOUR), 40)) vus.add(d)
    expect(vus.size).toBe(95)
    expect(dossiersDuJour([U2, U1, "logos"], MAINTENANT)).toEqual([U1, U2])
  })
})

describe("le passage de purge", () => {
  type Etat = { dossiers: Record<string, string[]>; portees?: string[] | "absente"; retires: string[][]; rpc: string[][] }
  const base = (e: Etat) => ({
    storage: { from: () => ({
      list: async (dossier: string) => dossier === ""
        ? { data: Object.keys(e.dossiers).map(name => ({ name })), error: null }
        : { data: (e.dossiers[dossier] ?? []).map(name => ({ name })), error: null },
      remove: async (chemins: string[]) => { e.retires.push(chemins); return { error: null } },
    }) },
    rpc: async (_f: string, { noms }: { noms: string[] }) => {
      e.rpc.push(noms)
      return e.portees === "absente" ? { data: null, error: { message: "function does not exist" } } : { data: noms.filter(n => e.portees!.includes(n)), error: null }
    },
  })

  it("retire les anciennes que rien ne porte, garde les portées et les récentes", async () => {
    const e: Etat = { dossiers: { [U1]: [nom(120, "aaa111"), nom(95, "bbb222"), nom(10, "ccc333"), "logo.png"] }, portees: [nom(95, "bbb222")], retires: [], rpc: [] }
    expect(await purgerPhotosImportees(base(e), MAINTENANT)).toEqual({ examinees: 2, retirees: 1, inerte: false })
    expect(e.rpc).toEqual([[nom(120, "aaa111"), nom(95, "bbb222")]])
    expect(e.retires).toEqual([[`${U1}/${nom(120, "aaa111")}`]])
  })

  it("sans la fonction en base (migration non appliquée) : rien n'est retiré", async () => {
    const e: Etat = { dossiers: { [U1]: [nom(200)], [U2]: [nom(300)] }, portees: "absente", retires: [], rpc: [] }
    expect(await purgerPhotosImportees(base(e), MAINTENANT)).toEqual({ examinees: 1, retirees: 0, inerte: true })
    expect(e.retires).toEqual([])
  })

  it("borné : pas plus de `max` fichiers par passage", async () => {
    const e: Etat = { dossiers: { [U1]: ["aaa111", "bbb222", "ccc333"].map(a => nom(100, a)), [U2]: [nom(100, "ddd444")] }, portees: [], retires: [], rpc: [] }
    expect((await purgerPhotosImportees(base(e), MAINTENANT, 2)).retirees).toBe(2)
    expect(e.retires.flat()).toHaveLength(2)
  })
})

describe("la fonction SQL", () => {
  const sql = readFileSync(new URL("../../../../../supabase/migrations/20261224090000_studio_photos_utilisees.sql", import.meta.url), "utf8")
  it("est réservée au service et ne cherche que des noms de photos importées", () => {
    expect(sql).toMatch(/security definer\s+set search_path = public/)
    expect(sql).toMatch(/revoke all on function public\.studio_photos_utilisees\(text\[\]\) from public, anon, authenticated/)
    expect(sql).toMatch(/n !~ '\^studio-\[0-9\]\{10,16\}-\[a-z0-9\]\{6,12\}\\\.jpg\$'/)
    for (const t of ["blocks", "pages", "qr_codes", "profiles", "studio_projets", "studio_versions"]) expect(sql).toContain(`'${t}'`)
  })
})
