// Le juge du scan, joué porte par porte.
//
// Ce banc vérifie deux choses différentes, et la seconde est la vraie raison
// d'être du fichier :
//
//   1. chaque porte mène où elle dit ;
//   2. l'ORDRE des portes. C'est là que v419 s'était logée : un QR en pause
//      dont la page est impeccable ne mène nulle part, et une page en
//      brouillon arrête le scan même quand tout le reste est en règle.
//
// La route `app/q/[code]` est jouée de son côté par `bancDuScan.test.ts`, qui
// reste la preuve que ce juge est bien celui qu'elle consulte.

import { describe, it, expect } from "vitest"
import { ouMeneLeScan, leScanAboutit, type QrScanne } from "./ouMeneLeScan"

const PUBLIEE = { slug: "chez-marcel", status: "published" }
const BROUILLON = { slug: "chez-marcel", status: "draft" }

/** Un QR ordinaire : actif, rattaché à sa page publiée. */
function qrSain(p: Partial<QrScanne> = {}): QrScanne {
  return { statut: "active", pageId: "p1", page: PUBLIEE, ...p }
}

describe("un scan qui aboutit", () => {
  it("mène à la page du QR", () => {
    expect(ouMeneLeScan(qrSain())).toEqual({ porte: "page", slug: "chez-marcel" })
  })

  it("et un QR sans colonne de statut est considéré actif (les premiers QR du produit)", () => {
    expect(ouMeneLeScan({ pageId: "p1", page: PUBLIEE })).toEqual({ porte: "page", slug: "chez-marcel" })
  })

  it("une destination renvoyée vers un lien part vers ce lien", () => {
    const v = ouMeneLeScan(qrSain({ override: { type: "url", value: "exemple.test/carte" } }))
    expect(v).toEqual({ porte: "lien", url: "https://exemple.test/carte" })
    expect(leScanAboutit(v)).toBe(true)
  })

  it("une destination renvoyée vers une autre page publiée mène à CETTE page", () => {
    const v = ouMeneLeScan(qrSain({
      override: { type: "page", value: "p2" },
      pageDeLOverride: { slug: "la-terrasse", status: "published" },
    }))
    expect(v).toEqual({ porte: "page", slug: "la-terrasse" })
  })

  it("une destination renvoyée vers une page qui n'existe plus retombe sur la page du QR", () => {
    const v = ouMeneLeScan(qrSain({ override: { type: "page", value: "parti" }, pageDeLOverride: null }))
    expect(v).toEqual({ porte: "page", slug: "chez-marcel" })
  })
})

describe("un scan qui n'aboutit pas", () => {
  it("page en brouillon : le mur du brouillon", () => {
    const v = ouMeneLeScan(qrSain({ page: BROUILLON }))
    expect(v).toEqual({ porte: "mur", raison: "brouillon" })
    expect(leScanAboutit(v)).toBe(false)
  })

  it("page dépubliée après coup : le même mur, sans toucher au QR", () => {
    expect(ouMeneLeScan(qrSain({ page: { slug: "chez-marcel", status: "archived" } })))
      .toEqual({ porte: "mur", raison: "brouillon" })
  })

  it("QR en pause : l'écran de pause", () => {
    expect(ouMeneLeScan(qrSain({ statut: "paused" }))).toEqual({ porte: "mur", raison: "en_pause" })
  })

  it("QR archivé ou expiré : l'écran « expiré »", () => {
    expect(ouMeneLeScan(qrSain({ statut: "archived" }))).toEqual({ porte: "mur", raison: "expire" })
    expect(ouMeneLeScan(qrSain({ statut: "expired" }))).toEqual({ porte: "mur", raison: "expire" })
  })

  it("QR en brouillon : rien, sauf si le propriétaire regarde", () => {
    expect(ouMeneLeScan(qrSain({ statut: "draft" }))).toEqual({ porte: "mur", raison: "brouillon" })
    expect(ouMeneLeScan(qrSain({ statut: "draft" }), { apercu: true })).toEqual({ porte: "page", slug: "chez-marcel" })
  })

  it("un QR sans page ni destination : une panne, pas un code inconnu", () => {
    expect(ouMeneLeScan({ statut: "active" })).toEqual({ porte: "mur", raison: "erreur" })
  })

  it("une destination vide ne tient pas lieu de destination", () => {
    expect(ouMeneLeScan({ statut: "active", override: { type: "url", value: "   " } }))
      .toEqual({ porte: "mur", raison: "erreur" })
  })

  it("une destination au schéma interdit non plus", () => {
    // Le refus vient de resolveOverrideDest, et il est bon qu'il traverse le juge.
    expect(ouMeneLeScan({ statut: "active", override: { type: "url", value: "javascript:alert(1)" } }))
      .toEqual({ porte: "mur", raison: "erreur" })
  })
})

describe("l'ordre des portes — c'est lui qui portait le défaut", () => {
  it("un QR en pause ne mène nulle part, même avec une page impeccable", () => {
    expect(ouMeneLeScan(qrSain({ statut: "paused", page: PUBLIEE })))
      .toEqual({ porte: "mur", raison: "en_pause" })
  })

  it("une page en brouillon arrête le scan même avec une destination renvoyée vers elle", () => {
    expect(ouMeneLeScan(qrSain({ override: { type: "page", value: "p2" }, pageDeLOverride: BROUILLON })))
      .toEqual({ porte: "mur", raison: "brouillon" })
  })

  it("une destination renvoyée vers un lien passe AVANT la page du QR", () => {
    // Sinon changer la destination d'un QR imprimé ne servirait à rien.
    expect(ouMeneLeScan(qrSain({ override: { type: "url", value: "https://ailleurs.test" } })))
      .toEqual({ porte: "lien", url: "https://ailleurs.test" })
  })

  it("une date de fin dépassée l'emporte sur une page publiée", () => {
    const v = ouMeneLeScan(qrSain({ expireLe: "2020-01-01T00:00:00Z" }), { maintenant: new Date("2026-12-02T10:00:00Z") })
    expect(v).toEqual({ porte: "expirer" })
  })

  it("une date de fin à venir ne change rien", () => {
    expect(ouMeneLeScan(qrSain({ expireLe: "2030-01-01T00:00:00Z" }), { maintenant: new Date("2026-12-02T10:00:00Z") }))
      .toEqual({ porte: "page", slug: "chez-marcel" })
  })

  it("une date illisible ne ferme pas un QR qui marche", () => {
    expect(ouMeneLeScan(qrSain({ expireLe: "jamais" }))).toEqual({ porte: "page", slug: "chez-marcel" })
  })

  it("un QR DÉJÀ expiré en base n'est pas réexpiré : il est simplement expiré", () => {
    expect(ouMeneLeScan(qrSain({ statut: "expired", expireLe: "2020-01-01T00:00:00Z" })))
      .toEqual({ porte: "mur", raison: "expire" })
  })
})

describe("ce que le juge demande quand il ne sait pas", () => {
  it("page non lue : il réclame sa lecture plutôt que de conclure", () => {
    expect(ouMeneLeScan({ statut: "active", pageId: "p1" }))
      .toEqual({ porte: "relire", pageId: "p1", quelle: "page" })
  })

  it("une seule fois : relue et toujours inutilisable, c'est une panne", () => {
    expect(ouMeneLeScan({ statut: "active", pageId: "p1", page: null, pageRelue: true }))
      .toEqual({ porte: "mur", raison: "erreur" })
  })

  it("page d'une destination renvoyée non lue : il la réclame aussi", () => {
    expect(ouMeneLeScan({ statut: "active", pageId: "p1", page: PUBLIEE, override: { type: "page", value: "p2" } }))
      .toEqual({ porte: "relire", pageId: "p2", quelle: "override" })
  })

  it("une destination « page » sans cible ne déclenche aucune lecture", () => {
    expect(ouMeneLeScan({ statut: "active", pageId: "p1", page: PUBLIEE, override: { type: "page", value: "" } }))
      .toEqual({ porte: "page", slug: "chez-marcel" })
  })
})
