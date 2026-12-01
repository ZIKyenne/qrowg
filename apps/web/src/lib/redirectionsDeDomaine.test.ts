import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { destinationValide, faitUneBoucle, typeDeRedirection } from "./redirectionsDeDomaine"
import { sansCommentaires } from "./codeSeul"

const ROUTE = sansCommentaires(
  fs.readFileSync(path.join(__dirname, "../app/api/redirects/route.ts"), "utf8"),
)

describe("ce qu'une redirection de domaine accepte", () => {
  it("une destination : un chemin interne, ou une URL http(s)", () => {
    for (const bon of ["/la-carte", "/", "https://chez-nina.fr", "http://chez-nina.fr/menu?x=1"]) {
      expect(destinationValide(bon), bon).toBe(true)
    }
    // « //hote » est lu par le navigateur comme un AUTRE domaine : un
    // open-redirect servi depuis le domaine du commerçant.
    for (const mauvais of ["//evil.example", "javascript:alert(1)", "data:text/html,<b>", "ftp://x.fr", "", "   ", null, undefined, 42]) {
      expect(destinationValide(mauvais), String(mauvais)).toBe(false)
    }
  })

  it("un type : 301 ou 302 — et rien d'autre, zéro compris", () => {
    expect(typeDeRedirection(301)).toBe(301)
    expect(typeDeRedirection(302)).toBe(302)
    expect(typeDeRedirection(undefined), "absent, c'est le défaut du produit").toBe(301)
    expect(typeDeRedirection(null)).toBe(301)
    // Zéro passait la garde d'avant (il est faux) et survivait au `?? 301` (il
    // n'est pas nul) : la contrainte de la table refusait la ligne, et le
    // commerçant lisait une erreur serveur.
    for (const mauvais of [0, -1, 307, 308, 3011, "301", true, {}]) {
      expect(typeDeRedirection(mauvais), String(mauvais)).toBeNull()
    }
  })

  it("une boucle : la destination ramène au domaine source", () => {
    expect(faitUneBoucle("ancien-site.fr", "https://ancien-site.fr")).toBe(true)
    expect(faitUneBoucle("ancien-site.fr", "http://www.Ancien-Site.FR/ailleurs"), "casse, www, chemin : même domaine").toBe(true)
    expect(faitUneBoucle("ancien-site.fr", "https://chez-nina.fr")).toBe(false)
    expect(faitUneBoucle("ancien-site.fr", "/la-carte"), "un chemin interne ne porte aucun domaine").toBe(false)
    expect(faitUneBoucle("", "https://x.fr")).toBe(false)
    expect(faitUneBoucle("", "/chemin"), "deux vides s’égalent : ce n’est pas une boucle").toBe(false)
    expect(faitUneBoucle("ancien-site.fr", null)).toBe(false)
  })
})

describe("garde : les deux portes lisent les mêmes règles", () => {
  it("la création et la modification appellent le même juge", () => {
    // La route tenait ses règles en interne, et la porte de MODIFICATION n'en
    // appliquait que deux sur trois — tout en annonçant « mêmes validations
    // qu'à la création ». La boucle manquait (v422).
    for (const [regle, fois] of [["destinationValide(", 2], ["typeDeRedirection(", 2], ["faitUneBoucle(", 2]] as const) {
      expect(ROUTE.match(new RegExp(regle.replace("(", "\\("), "g")) ?? [], regle).toHaveLength(fois)
    }
    expect(ROUTE, "une règle réécrite à la main dans la route").not.toMatch(/\[301, 302\]\.includes/)
    expect(ROUTE, "le repli qui gardait zéro").not.toContain("redirect_type ?? 301")
  })

  it("et une écriture qui ne touche rien n'est pas un succès", () => {
    // Un `delete()` sans retour ne lève rien quand il n'efface aucune ligne.
    const suppression = ROUTE.slice(ROUTE.indexOf("export async function DELETE"))
    expect(suppression).toContain('.select("id")')
    expect(suppression).toContain("status: 404")
    // Et la modification répond « introuvable » plutôt qu'une erreur serveur
    // née d'un `.single()` sur zéro ligne.
    const modification = ROUTE.slice(ROUTE.indexOf("export async function PATCH"), ROUTE.indexOf("export async function DELETE"))
    expect(modification).toContain("Redirection introuvable.")
  })
})
