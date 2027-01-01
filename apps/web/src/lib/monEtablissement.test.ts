import { describe, it, expect } from "vitest"
import { fichesDeLEtablissement, fichesAJour, lienEditeur, type BlocDeLaFiche } from "./monEtablissement"
import { PAGE_TEMPLATES } from "@/app/dashboard/builder/page-templates"

const MAINTENANT = new Date("2027-01-10T12:00:00Z")
const blocsDu = (cle: string): BlocDeLaFiche[] =>
  PAGE_TEMPLATES.find(t => t.key === cle)!.blocks.map((b, i) => ({ id: `b${i}`, type: b.type, content: { ...(b as any).content }, position: i }))

describe("Mon établissement : cinq fiches, toujours dans le même ordre", () => {
  it("une page vide : cinq choses à faire, chacune mène à un ajout précis", () => {
    const f = fichesDeLEtablissement("p1", [], 0, MAINTENANT)
    expect(f.map(x => x.cle)).toEqual(["infos", "carte", "horaires", "soirees", "liens"])
    expect(fichesAJour(f)).toBe(0)
    expect(f[0].lien).toBe("/dashboard/builder/p1?ajouter=profile")
    expect(f[1].lien).toBe("/dashboard/pages/p1/carte/coller")
    expect(f[2].lien).toBe("/dashboard/builder/p1?ajouter=opening_hours")
    expect(f[3].lien).toBe("/dashboard/builder/p1?ajouter=timeline")
    expect(f[4].lien).toBe("/dashboard/builder/p1?ajouter=social_links")
  })

  it("un bloc présent mais vide ouvre CE bloc, pas un nouveau", () => {
    const blocs: BlocDeLaFiche[] = [
      { id: "h", type: "opening_hours", content: { title: "Horaires" }, position: 0 },
      { id: "r", type: "social_links", content: {}, position: 1 },
    ]
    const f = fichesDeLEtablissement("p1", blocs, 0, MAINTENANT)
    expect(f[2]).toMatchObject({ ok: false, lien: "/dashboard/builder/p1?bloc=h" })
    expect(f[4]).toMatchObject({ ok: false, lien: "/dashboard/builder/p1?bloc=r" })
  })

  it("un bloc masqué compte comme absent : la page publiée ne le montre pas", () => {
    const f = fichesDeLEtablissement("p1", [{ id: "r", type: "social_links", content: { instagram: "monbar" }, visible: false }], 0, MAINTENANT)
    expect(f[4].lien).toContain("ajouter=social_links")
  })

  it("la carte : vide → coller ; remplie → Ma carte, avec le nombre de produits", () => {
    const blocs = blocsDu("resto_bistrot")
    expect(fichesDeLEtablissement("p1", blocs, 0, MAINTENANT)[1].lien).toBe("/dashboard/pages/p1/carte/coller")
    const c = fichesDeLEtablissement("p1", blocs, 12, MAINTENANT)[1]
    expect(c).toMatchObject({ ok: true, lien: "/dashboard/pages/p1/carte" })
    expect(c.resume).toContain("12 produits")
    expect(fichesDeLEtablissement("p1", blocs, 1, MAINTENANT)[1].resume).toContain("1 produit en ligne")
  })

  it("les soirées : une date à venir est nommée, une date passée ne compte plus", () => {
    const avenir: BlocDeLaFiche = { id: "t", type: "timeline", content: { title: "Soirées", e1_date: "15 janvier 2027", e1_title: "Soirée jazz" }, position: 0 }
    const f = fichesDeLEtablissement("p1", [avenir], 0, MAINTENANT)[3]
    expect(f.ok).toBe(true)
    expect(f.resume).toContain("Soirée jazz")
    const passee: BlocDeLaFiche = { ...avenir, content: { title: "Soirées", e1_date: "15 novembre 2026", e1_title: "Soirée jazz" } }
    expect(fichesDeLEtablissement("p1", [passee], 0, MAINTENANT)[3]).toMatchObject({ ok: false, lien: "/dashboard/builder/p1?bloc=t" })
  })

  it("chaque phrase se termine par un point et ne dépasse pas deux lignes de téléphone", () => {
    for (const [blocs, n] of [[[], 0], [blocsDu("resto_pub"), 8]] as const)
      for (const f of fichesDeLEtablissement("p1", blocs as BlocDeLaFiche[], n, MAINTENANT)) {
        expect(f.resume.endsWith("."), f.resume).toBe(true)
        expect(f.resume.length, f.resume).toBeLessThanOrEqual(95)
      }
  })

  it("le lien vers l'éditeur échappe ce qu'il transporte", () => {
    expect(lienEditeur("p1", { bloc: "a b" })).toBe("/dashboard/builder/p1?bloc=a%20b")
    expect(lienEditeur("p1")).toBe("/dashboard/builder/p1")
  })
})
