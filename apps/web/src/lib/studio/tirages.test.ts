import { describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

import { AFFICHE_AU_QR_DE_LA_PAGE, MESSAGE_AFFICHE_RETIREE, mettreEnPauseLesTirages, qrDesTirages, nomDuTirage, phraseDeLAffiche, scansDeLAffiche, tiragesOuverts } from "./tirages"

// Un QR par affiche (v539) : ce qui se dit. La création du QR, son unicité et
// ses replis se jouent au banc du moteur.

const jour = (iso: string) => `J(${iso})`

describe("le QR d'une affiche", () => {
  it("n'est ouvert que par STUDIO_QR_TIRAGE=1", () => {
    expect(tiragesOuverts("1")).toBe(true)
    for (const v of [undefined, "", "0", "true", " 1"]) expect(tiragesOuverts(v)).toBe(false)
  })

  it("porte le nom de l'annonce, en 60 caractères au plus", () => {
    expect(nomDuTirage({ usage: "soiree", faits: { intitule: "Soirée   années 80" } as never })).toBe("Affiche · Soirée années 80")
    expect(nomDuTirage({ usage: "soiree", faits: { intitule: "x".repeat(200) } as never }).length).toBe(60)
  })

  it("dit des scans, jamais des personnes, et le dit au singulier comme au pluriel", () => {
    expect(phraseDeLAffiche({ scans: 0, depuis: "2026-12-03T10:00:00Z" }, jour)).toBe("Cette affiche a son propre QR. Aucun scan pour l'instant.")
    expect(phraseDeLAffiche({ scans: 1, depuis: "2026-12-03T10:00:00Z" }, jour)).toBe("Cette affiche a son propre QR : 1 scan depuis le J(2026-12-03).")
    expect(phraseDeLAffiche({ scans: 40, depuis: "" }, jour)).toBe("Cette affiche a son propre QR : 40 scans.")
    expect(phraseDeLAffiche({ scans: 40, depuis: "2026-12-03" }, jour)).not.toMatch(/personne|client|visiteur/i)
  })

  it("K2 : un QR propre qui ne mène plus à la page (pause…) — la phrase dit que l'affiche porte celui de la page", () => {
    expect(phraseDeLAffiche({ scans: 12, depuis: "2026-12-03", qr: null }, jour)).toBe(AFFICHE_AU_QR_DE_LA_PAGE)
    expect(phraseDeLAffiche({ scans: 12, depuis: "", qr: "https://qrowg.test/q/aff1" }, jour)).toBe("Cette affiche a son propre QR : 12 scans.")
  })
})

describe("K2 — le QR que l'aperçu de l'affiche doit montrer", () => {
  const PAGE = { id: "p1", slug: "the-red-fish", status: "published" }
  /** Une base minimale : une ligne par table, filtrée par égalité. */
  const base = (qr: Record<string, unknown>, page: Record<string, unknown> | null = PAGE) => {
    const tables: Record<string, Record<string, unknown> | null> = { studio_tirages: { qr_code_id: "q1", cree_le: "2026-12-03T10:00:00Z" }, qr_codes: qr, pages: page }
    return { from: (t: string) => { const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: tables[t], error: null }) }; return q } }
  }
  const QR = { total_scans: 3, short_code: "aff1", status: "active", expires_at: null, dest_override: null, page_id: "p1" }
  const lieu = { appUrl: "https://qrowg.test/", pageId: "p1" }

  it("actif et menant à la page : l'adresse du tirage, la même que le fichier", async () => {
    expect(await scansDeLAffiche(base(QR), "proj", lieu)).toEqual({ scans: 3, depuis: "2026-12-03T10:00:00Z", qr: "https://qrowg.test/q/aff1" })
  })

  it("en pause, redirigé, sur une autre page, ou page dépubliée : null — le fichier reprend le QR de la page", async () => {
    for (const [qr, page] of [[{ ...QR, status: "paused" }, PAGE], [{ ...QR, dest_override: { type: "url", value: "https://ailleurs.test" } }, PAGE], [{ ...QR, page_id: "p2" }, PAGE], [QR, { ...PAGE, status: "draft" }]] as const)
      expect((await scansDeLAffiche(base(qr, page), "proj", lieu))?.qr).toBeNull()
  })

  it("sans lieu demandé, rien n'est dit du QR (comportement d'avant)", async () => {
    expect(await scansDeLAffiche(base(QR), "proj")).toEqual({ scans: 3, depuis: "2026-12-03T10:00:00Z" })
  })
})

describe("K2 — l'annonce supprimée : son QR d'affiche passe en pause, hors quota", () => {
  type Appel = { table: string; patch?: Record<string, unknown>; filtres: [string, unknown][] }
  /** Une base qui note chaque écriture et ses filtres ; `refus` = nombre de mises à jour refusées d'abord. */
  const base = (lignes: unknown, refus = 0, erreurLecture = false) => {
    const appels: Appel[] = []
    return {
      appels,
      from: (table: string) => {
        const a: Appel = { table, filtres: [] }
        const q: Record<string, unknown> = {
          select: () => q,
          update: (patch: Record<string, unknown>) => { a.patch = patch; appels.push(a); return q },
          eq: (c: string, v: unknown) => { a.filtres.push([c, v]); return q },
          in: (c: string, v: unknown) => { a.filtres.push([c, v]); return q },
          then: (ok: (r: unknown) => void) => {
            if (a.patch) return ok({ error: refus-- > 0 ? { message: "colonne absente" } : null })
            return ok(erreurLecture ? { data: null, error: { message: "relation absente" } } : { data: lignes, error: null })
          },
        }
        return q
      },
    }
  }

  it("lit les QR d'affiche de la création, sans doublon ; table absente → aucun", async () => {
    expect(await qrDesTirages(base([{ qr_code_id: "q1" }, { qr_code_id: "q1" }, { qr_code_id: null }, { qr_code_id: "q2" }]), "proj")).toEqual(["q1", "q2"])
    expect(await qrDesTirages(base(null, 0, true), "proj")).toEqual([])
  })

  it("ne vise que les QR ACTIFS du propriétaire, en pause « manual » (la réconciliation de plan ne le réveille pas)", async () => {
    const b = base([])
    expect(await mettreEnPauseLesTirages(b, "u1", ["q1"])).toBe(true)
    expect(b.appels).toEqual([{ table: "qr_codes", patch: { status: "paused", paused_reason: "manual", pause_message: MESSAGE_AFFICHE_RETIREE }, filtres: [["id", ["q1"]], ["user_id", "u1"], ["status", "active"]] }])
  })

  it("aucune affiche : aucune écriture ; colonnes de motif absentes : la pause seule", async () => {
    const vide = base([])
    expect(await mettreEnPauseLesTirages(vide, "u1", [])).toBe(true)
    expect(vide.appels).toEqual([])
    const ancienne = base([], 1)
    expect(await mettreEnPauseLesTirages(ancienne, "u1", ["q1"])).toBe(true)
    expect(ancienne.appels.map(a => a.patch)).toEqual([{ status: "paused", paused_reason: "manual", pause_message: MESSAGE_AFFICHE_RETIREE }, { status: "paused" }])
    expect(await mettreEnPauseLesTirages(base([], 2), "u1", ["q1"])).toBe(false)
  })

  it("supprimerProjet lit les tirages AVANT de supprimer et les met en pause APRÈS", async () => {
    const { readFileSync } = await import("node:fs")
    const src = readFileSync(new URL("../../app/dashboard/studio/actions.ts", import.meta.url), "utf8")
    const corps = src.slice(src.indexOf("export async function supprimerProjet"))
    const lire = corps.indexOf("qrDesTirages("), supprimer = corps.indexOf('from("studio_projets").delete()'), pause = corps.indexOf("mettreEnPauseLesTirages(")
    expect(lire).toBeGreaterThan(0)
    expect(lire).toBeLessThan(supprimer)
    expect(pause).toBeGreaterThan(supprimer)
  })
})
