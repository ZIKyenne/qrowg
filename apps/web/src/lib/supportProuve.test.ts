import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { sansCommentaires } from "./codeSeul"
import { codeMeneALaPage, supportDeLaVisite } from "./supportProuve"

// Le juge unique de l'attribution par support. Il tranche la même question pour
// une vue, un clic et un message : ce visiteur est-il arrivé par CE support ?
//
// Relevé du 30 novembre : /api/track acceptait le code depuis le CORPS de la
// requête quand l'URL n'en portait pas, et /api/leads ne vérifiait rien du tout.
// Les deux alimentent le même écran (« Par support »), avec deux règles
// différentes — dont une qui n'en était pas une.

const PAGE = "page-1", AILLEURS = "page-2"

// Juste assez de Supabase : `from("qr_codes").select(...).eq("short_code", c).maybeSingle()`.
const base = (lignes: Record<string, any>[], panne = false) => ({
  from: () => ({
    select: () => ({
      eq: (_c: string, v: unknown) => ({
        maybeSingle: async () => {
          if (panne) throw new Error("base injoignable")
          return { data: lignes.find(l => l.short_code === v) ?? null, error: null }
        },
      }),
    }),
  }),
})

const QRS = [
  { short_code: "table-4", page_id: PAGE, dest_override: null },
  { short_code: "vitrine", page_id: AILLEURS, dest_override: null },
  { short_code: "renvoi", page_id: AILLEURS, dest_override: { type: "page", value: PAGE } },
  { short_code: "vers-un-lien", page_id: AILLEURS, dest_override: { type: "url", value: PAGE } },
]

describe("ce code mène-t-il à cette page", () => {
  const admin = base(QRS)

  it("oui : c'est le QR de la page", async () => {
    expect(await codeMeneALaPage(admin, "table-4", PAGE)).toBe(true)
  })

  it("oui aussi : sa destination a été renvoyée vers cette page", async () => {
    // Le commerçant a réaffecté son ancienne affiche à la nouvelle page. Le
    // visiteur arrive bien ici, par ce support : la ligne lui revient.
    expect(await codeMeneALaPage(admin, "renvoi", PAGE)).toBe(true)
  })

  it("non : il mène ailleurs, nulle part, ou vers un lien", async () => {
    for (const c of ["vitrine", "jamais-imprime", "vers-un-lien"]) {
      expect(await codeMeneALaPage(admin, c, PAGE), c).toBe(false)
    }
  })

  it("une base injoignable ne dit pas « oui » par défaut", async () => {
    expect(await codeMeneALaPage(base(QRS, true), "table-4", PAGE)).toBe(false)
  })
})

describe("le support d'une visite", () => {
  const admin = base(QRS)

  it("se lit dans l'URL de la page appelante, paramètres compris", async () => {
    for (const url of [
      "https://qrowg.com/la-carte?s=table-4",
      "https://qrowg.com/la-carte?utm_source=x&s=table-4#menu",
      "https://carte-du-chef.fr/?s=table-4",
    ]) {
      expect(await supportDeLaVisite(admin, url, PAGE), url).toBe("table-4")
    }
  })

  it("vaut null sans code, sans URL, ou avec une URL illisible", async () => {
    for (const url of ["https://qrowg.com/la-carte", "", null, undefined, 42, "pas-une-url", "https://qrowg.com/?s=a b"]) {
      expect(await supportDeLaVisite(admin, url, PAGE), String(url)).toBeNull()
    }
  })

  it("vaut null pour un code qui existe mais ne mène pas ici", async () => {
    expect(await supportDeLaVisite(admin, "https://qrowg.com/la-carte?s=vitrine", PAGE)).toBeNull()
  })

  it("le plafond de 40 caractères n'a pas disparu avec l'entrée de la table", async () => {
    // Il était dans lib/limitesDeSaisie (`leadSource: 40`), appliqué à la main
    // sur le texte du corps. Le corps n'est plus écouté, l'entrée a donc été
    // retirée — une garde de classe l'a d'ailleurs signalée comme endormie. Le
    // plafond, lui, tient toujours : il est dans le FORMAT d'un code.
    const long = "a".repeat(41)
    expect(await supportDeLaVisite(base([{ short_code: long, page_id: PAGE, dest_override: null }]),
      `https://qrowg.com/la-carte?s=${long}`, PAGE)).toBeNull()
    const juste = "a".repeat(40)
    expect(await supportDeLaVisite(base([{ short_code: juste, page_id: PAGE, dest_override: null }]),
      `https://qrowg.com/la-carte?s=${juste}`, PAGE)).toBe(juste)
  })
})

describe("garde : les deux portes appliquent la MÊME règle", () => {
  const lire = (f: string) => sansCommentaires(readFileSync(join(__dirname, "..", f), "utf8"))
  const portes = ["app/api/track/route.ts", "app/api/leads/route.ts"] as const

  it("chacune demande au juge, aucune ne refait le test", () => {
    for (const f of portes) {
      const code = lire(f)
      expect(code, f).toContain('supportDeLaVisite(admin, req.headers.get("referer"), pageId)')
      // Deux copies du test fini(raient) par ne plus juger pareil.
      expect(code, f).not.toMatch(/from\("qr_codes"\)[\s\S]{0,160}short_code/)
    }
  })

  it("aucune ne croit le corps de la requête sur le support", () => {
    // LE défaut du lot : `body.qrSource` était la parole du client, et le code
    // d'un support est public (imprimé sur l'affiche, visible dans l'URL).
    for (const f of portes) expect(lire(f), f).not.toContain("body.qrSource")
  })

  it("le juge, lui, va bien chercher en base — et prend les destinations renvoyées", () => {
    const code = lire("lib/supportProuve.ts")
    expect(code).toMatch(/from\("qr_codes"\)[\s\S]{0,160}short_code/)
    expect(code).toContain("dest_override")
  })
})
