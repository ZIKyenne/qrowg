// D1-B — le brouillon séparé, joué (remplace modificationsEnDirect.test, qui
// citait le source et annonçait lui-même sa chute « si une copie publiée séparée
// existe un jour »).
//
// Ce que le gérant doit pouvoir croire : sur une page en ligne, l'éditeur ne
// touche pas à ce que voient les clients tant qu'il n'a pas cliqué « Mettre à
// jour la page » — et ce bouton ne s'allume que s'il y a vraiment quelque chose
// à publier. Une page sans copie publiée (migration pas encore appliquée) reste
// lue en direct, et l'éditeur le dit comme avant (D1-A).

import { describe, it, expect } from "vitest"
import { versionDe, pageAffichee, differeDeLaVersion, memeValeur, publierLaVersion, reporterEnLigne } from "@/lib/versionEnLigne"
import { phraseEnLigne, libelleEnLigne, PHRASE_EN_DIRECT, LIBELLE_ENREGISTRER_EN_LIGNE, PHRASE_BROUILLON, PHRASE_A_PUBLIER, LIBELLE_METTRE_A_JOUR, LIBELLE_A_JOUR } from "./builderUx"
import { blockToRow } from "./savePage"

const bloc = (id: string, content: Record<string, any>, visible = true) => ({ id, type: "text", content, visible })
const enLigne = (blocs: ReturnType<typeof bloc>[], title = "Red Fish", theme: unknown = { bg: "#080808", primary: "#C9A84C" }) =>
  ({ title, theme, blocks: blocs.map((b, i) => ({ ...blockToRow(b, i * 10, "p"), created_at: "2026-12-01", updated_at: "2026-12-02" })) })
const brouillon = (blocs: ReturnType<typeof bloc>[], title = "Red Fish", theme: unknown = { primary: "#C9A84C", bg: "#080808" }) =>
  ({ title, theme, blocks: blocs.map((b, i) => blockToRow(b, i, "")) })

describe("y a-t-il quelque chose à publier ?", () => {
  const A = bloc("a", { text: "Happy hour 18h-20h" }), B = bloc("b", { title: "Cocktails" })

  it("rien de changé : rien à publier — même si la base a réordonné les clés, espacé les rangs, daté les lignes", () => {
    expect(differeDeLaVersion(enLigne([A, B]), brouillon([A, B]))).toBe(false)
  })

  it("un bloc ancien sans les clés internes « __ » n'est pas une modification", () => {
    const v = enLigne([A]); (v.blocks[0] as any).content = { text: "Happy hour 18h-20h" }
    expect(differeDeLaVersion(v, brouillon([A]))).toBe(false)
  })

  it("une lettre tapée, un bloc masqué, déplacé, ajouté, retiré, un titre, une couleur : à publier", () => {
    const v = enLigne([A, B])
    expect(differeDeLaVersion(v, brouillon([bloc("a", { text: "Happy hour 18h-2" }), B])), "frappe").toBe(true)
    expect(differeDeLaVersion(v, brouillon([bloc("a", A.content, false), B])), "masqué").toBe(true)
    expect(differeDeLaVersion(v, brouillon([B, A])), "déplacé").toBe(true)
    expect(differeDeLaVersion(v, brouillon([A, B, bloc("c", {})])), "ajouté").toBe(true)
    expect(differeDeLaVersion(v, brouillon([A])), "retiré").toBe(true)
    expect(differeDeLaVersion(v, brouillon([A, B], "The Red Fish")), "titre").toBe(true)
    expect(differeDeLaVersion(v, brouillon([A, B], "Red Fish", { bg: "#ffffff", primary: "#C9A84C" })), "thème").toBe(true)
  })

  it("memeValeur : l'ordre des clés ne compte pas, celui des listes si ; absent = null", () => {
    expect(memeValeur({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 })).toBe(true)
    expect(memeValeur([1, 2], [2, 1])).toBe(false)
    expect(memeValeur({ a: undefined }, {})).toBe(true)
    expect(memeValeur({ a: null }, {})).toBe(false)
    expect(memeValeur(null, undefined)).toBe(true)
  })
})

describe("ce que la page publique montre", () => {
  it("la version publiée remplace titre, thème et blocs ; elle-même ne part pas", () => {
    const p = pageAffichee({ id: "p", title: "brouillon", theme: { bg: "#fff" }, blocks: [{ id: "x" }], version_publiee: { title: "Red Fish", theme: { bg: "#000" }, blocks: [] } })
    expect(p).toEqual({ id: "p", title: "Red Fish", theme: { bg: "#000" }, blocks: [] })
  })

  it("une version illisible ne cache pas la page : lue en direct", () => {
    for (const v of [null, "texte", [], { title: "x" }, { blocks: "pas une liste" }]) {
      expect(versionDe({ version_publiee: v }), JSON.stringify(v)).toBeNull()
      expect(pageAffichee({ title: "En direct", blocks: [1], version_publiee: v } as any)).toEqual({ title: "En direct", blocks: [1] })
    }
  })
})

describe("ce que l'éditeur dit", () => {
  it("page lue en direct : les phrases D1-A, vraies pour elle", () => {
    expect(phraseEnLigne(null)).toBe(PHRASE_EN_DIRECT)
    expect(libelleEnLigne({ brouillonSepare: false, aPublier: true })).toBe(LIBELLE_ENREGISTRER_EN_LIGNE)
  })
  it("copie publiée : « à jour » ou « Mettre à jour la page », jamais « dès qu'elles sont enregistrées »", () => {
    expect(phraseEnLigne({ brouillonSepare: true, aPublier: false })).toBe(PHRASE_BROUILLON)
    expect(libelleEnLigne({ brouillonSepare: true, aPublier: false })).toBe(LIBELLE_A_JOUR)
    expect(phraseEnLigne({ brouillonSepare: true, aPublier: true })).toBe(PHRASE_A_PUBLIER)
    expect(libelleEnLigne({ brouillonSepare: true, aPublier: true })).toBe(LIBELLE_METTRE_A_JOUR)
    for (const p of [PHRASE_BROUILLON, PHRASE_A_PUBLIER]) expect(p).not.toMatch(/dès qu'elles sont enregistrées/)
  })
})

describe("les appels à la base", () => {
  const client = (rep: { data: any; error: any }) => ({ appels: [] as any[], async rpc(n: string, a: any) { this.appels.push([n, a]); return rep } })
  it("fait / sans objet / refus", async () => {
    expect(await publierLaVersion(client({ data: true, error: null }), "p")).toBe("fait")
    expect(await publierLaVersion(client({ data: false, error: null }), "p")).toBe("sans_objet")
    expect(await publierLaVersion(client({ data: null, error: { code: "PGRST202" } }), "p")).toBe("sans_objet")
    expect(await publierLaVersion(client({ data: null, error: { code: "42883" } }), "p")).toBe("sans_objet")
    expect(await publierLaVersion(client({ data: null, error: { code: "42501" } }), "p")).toBe("refus")
    expect(await publierLaVersion({}, "p")).toBe("sans_objet")
  })
  it("reporter : rien à reporter, aucun appel", async () => {
    const c = client({ data: true, error: null })
    expect(await reporterEnLigne(c, "p", [])).toBe("sans_objet")
    expect(c.appels).toEqual([])
    expect(await reporterEnLigne(c, "p", ["b1"])).toBe("fait")
    expect(c.appels).toEqual([["reporter_en_ligne", { p_page: "p", p_blocs: ["b1"] }]])
  })
})
