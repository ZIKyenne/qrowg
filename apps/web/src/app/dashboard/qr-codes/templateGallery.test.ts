import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { sansCommentaires } from "@/lib/codeSeul"
import { isFav, toggleFav, pushRecentTpl, keepValid } from "./templateGallery"

describe("favoris", () => {
  it("isFav", () => {
    expect(isFav(["a", "b"], "b")).toBe(true)
    expect(isFav(["a"], "z")).toBe(false)
  })
  it("toggle ajoute en tete", () => {
    expect(toggleFav(["a"], "b")).toEqual(["b", "a"])
  })
  it("toggle retire si present", () => {
    expect(toggleFav(["a", "b"], "a")).toEqual(["b"])
  })
  it("id vide ignore", () => {
    expect(toggleFav(["a"], "")).toEqual(["a"])
  })
})

describe("recents", () => {
  it("ajoute en tete", () => {
    expect(pushRecentTpl(["a"], "b")).toEqual(["b", "a"])
  })
  it("dedupe et remonte", () => {
    expect(pushRecentTpl(["a", "b", "c"], "c")).toEqual(["c", "a", "b"])
  })
  it("plafonne", () => {
    const list = ["1", "2", "3", "4", "5", "6", "7", "8"]
    const out = pushRecentTpl(list, "9", 8)
    expect(out).toHaveLength(8)
    expect(out[0]).toBe("9")
    expect(out).not.toContain("8")
  })
  it("id vide ignore", () => {
    expect(pushRecentTpl(["a"], "")).toEqual(["a"])
  })
})

describe("keepValid", () => {
  const valid = new Set(["a", "b", "c"])
  it("filtre les ids inconnus", () => {
    expect(keepValid(["a", "zzz", "b"], valid)).toEqual(["a", "b"])
  })
  it("retire les doublons en gardant l'ordre", () => {
    expect(keepValid(["a", "a", "b"], valid)).toEqual(["a", "b"])
  })
  it("vide si rien de valide", () => {
    expect(keepValid(["x", "y"], valid)).toEqual([])
  })
})

// ── Et le moteur est BRANCHÉ ─────────────────────────────────────────────────
//
// Ces quatre fonctions existaient depuis l'« audit critique #13 », pures et
// testées — et plus aucun écran ne les appelait depuis que l'ancien Studio QR a
// été supprimé (v276). Un test vert ne prouve pas qu'un moteur tourne : il
// prouve qu'il marcherait si quelqu'un l'appelait. Branché dans la bibliothèque
// de styles en v427, avec cette garde pour qu'il n'en sorte pas en silence.
describe("garde : les favoris et les récents sont offerts au commerçant", () => {
  const ecran = sansCommentaires(
    readFileSync(join(__dirname, "FenetreDesStyles.tsx"), "utf8"),
  )

  it("la bibliothèque de styles appelle les quatre fonctions", () => {
    for (const f of ["isFav(", "toggleFav(", "pushRecentTpl(", "keepValid("]) {
      expect(ecran, `${f} n'est plus appelé`).toContain(f)
    }
  })

  it("elle garde le choix dans le navigateur, et encaisse un stockage refusé", () => {
    // `memoireDuNavigateur` avale une fenêtre privée ou un site bloqué sans
    // rien casser : c'est pour ça qu'on passe par lui et non par localStorage.
    expect(ecran).toContain('from "@/lib/memoireDuNavigateur"')
    expect(ecran, "le stockage direct ne pardonne pas un refus").not.toContain("localStorage")
  })

  it("un style retiré du catalogue disparaît des favoris au lieu d'y faire un trou", () => {
    expect(ecran).toContain("keepValid(lireJson<string[]>(CLE_FAVORIS, []), connus)")
    expect(ecran).toContain("keepValid(lireJson<string[]>(CLE_RECENTS, []), connus)")
  })

  it("et un style verrouillé n'entre pas dans les récents", () => {
    // Il n'a pas été appliqué : l'y mettre promettrait un style que la formule
    // du commerçant ne lui donne pas.
    expect(ecran).toContain("if (locked) return")
  })

  it("l'étoile met de côté — elle ne choisit pas le style", () => {
    expect(ecran).toContain("basculerFavori(p.id)")
    expect(ecran, "la zone tactile de l'étoile").toContain('className="cible-doigt-carre"')
    expect(ecran, "et elle dit ce qu'elle fait aux lecteurs d'écran").toContain("aria-pressed={favori}")
  })
})
