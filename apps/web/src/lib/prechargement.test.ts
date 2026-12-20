import { describe, it, expect, vi, beforeEach } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// LE PRÉCHARGEMENT N'EST PAS UN CLIC (v589). Les boutons « Télécharger » du Studio étaient des `<Link>` de Next vers
// une route qui écrit en lisant : en production, Next précharge un lien visible, donc la route tournait sans clic —
// fichier noté « téléchargé », mesure comptée, stockage lu. Ce banc tient les deux gardes : le lien ne se précharge
// plus, et la route ne fait rien d'une requête de préchargement.

vi.mock("server-only", () => ({}))
const appels: string[] = []
vi.mock("@/lib/studio/espace", () => ({
  espaceStudio: async () => { appels.push("espace"); return null },
  projetAccessible: async () => { appels.push("projet"); return null },
}))

import { estUnPrechargement, horsDuRouteur } from "./prechargement"
import { GET as fichier } from "@/app/api/studio/fichier/route"
import { GET as pack } from "@/app/api/studio/pack/route"
import { NextRequest } from "next/server"

const P = "11111111-1111-4111-8111-111111111111"
const demande = (chemin: string, enTetes: Record<string, string> = {}) => new NextRequest(`https://qrowg.test${chemin}`, { headers: enTetes })
const PRECHARGEMENTS: Record<string, string>[] = [{ "next-router-prefetch": "1", rsc: "1" }, { rsc: "1" }, { "sec-purpose": "prefetch" }, { "sec-purpose": "prefetch;prerender" }, { purpose: "prefetch" }]

beforeEach(() => { appels.length = 0 })

describe("le préchargement n'est pas un clic (v589)", () => {
  it("reconnaît une requête du routeur ou du navigateur qui anticipe, et rien d'autre", () => {
    for (const h of PRECHARGEMENTS) expect(estUnPrechargement(new Headers(h)), JSON.stringify(h)).toBe(true)
    // Un vrai clic sur un lien de téléchargement : aucun de ces en-têtes.
    for (const h of [{}, { accept: "image/png,*/*" }, { "sec-fetch-dest": "document", "sec-fetch-mode": "navigate" }, { rsc: "0" }, { "next-router-prefetch": "0" }] as Record<string, string>[]) expect(estUnPrechargement(new Headers(h)), JSON.stringify(h)).toBe(false)
  })

  it("une route d'API sort du routeur de Next, comme un autre site ; une page y reste", () => {
    for (const h of ["/api/studio/fichier?projet=x", "/api/studio/pack?projet=x", "/api/studio/instagram/connexion", "https://exemple.fr", "//exemple.fr", "mailto:a@b.fr", "tel:0102030405"]) expect(horsDuRouteur(h), h).toBe(true)
    for (const h of ["/dashboard/studio", "/apiculture", "/", "#ancre", "/dashboard/studio?onglet=creer"]) expect(horsDuRouteur(h), h).toBe(false)
  })

  it("le téléchargement d'un fichier et le pack ne font RIEN d'un préchargement : ni session lue, ni base, ni stockage", async () => {
    for (const h of PRECHARGEMENTS) {
      for (const r of [await fichier(demande(`/api/studio/fichier?projet=${P}&format=post&version=1`, h)), await pack(demande(`/api/studio/pack?projet=${P}`, h))]) {
        expect(r.status).toBe(204)
        expect(r.headers.get("cache-control")).toBe("no-store")
      }
    }
    expect(appels).toEqual([])
    // Un vrai clic passe la garde : la session est demandée (et refusée ici, faute de connexion).
    expect((await fichier(demande(`/api/studio/fichier?projet=${P}&format=post&version=1`))).status).toBe(401)
    expect((await pack(demande(`/api/studio/pack?projet=${P}`))).status).toBe(401)
    expect(appels).toEqual(["espace", "espace"])
  })

  it("le bouton-lien et les routes qui écrivent en lisant portent bien la garde", () => {
    const lire = (f: string) => readFileSync(join(process.cwd(), "apps/web/src", f), "utf8")
    // `ButtonLink` décide par `horsDuRouteur` : un `<a>` simple, que Next ne précharge pas.
    expect(lire("components/ui/Button.tsx")).toMatch(/const dehors = externe \|\| horsDuRouteur\(href\)/)
    // La garde vient AVANT toute lecture de session ou de base.
    for (const f of ["app/api/studio/fichier/route.ts", "app/api/studio/pack/route.ts", "app/api/studio/instagram/connexion/route.ts"]) {
      const s = lire(f), garde = s.indexOf("estUnPrechargement(req.headers)"), session = s.indexOf("await espaceStudio()")
      expect(garde, f).toBeGreaterThan(0)
      expect(garde, f).toBeLessThan(session)
    }
  })
})
