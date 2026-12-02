// Ce qu'on dit au commerçant, et quand on se taît.
//
// Le relevé qui a motivé ce module : « Mes pages » affiche « Brouillon » pour
// une page non publiée. C'est exact et insuffisant — rien ne distingue une
// page en cours d'écriture d'un QR déjà collé sur douze tables qui renvoie
// douze clients sur un écran d'erreur. Le compteur de scans fait la
// différence, et c'est le seul fait qui la fasse.

import { describe, it, expect } from "vitest"
import { avisDeDestination, avisUtileAvecEtat, pretAImprimer, type QrDuTableauDeBord } from "./destinationDuQr"

const PUBLIEE = { slug: "chez-marcel", status: "published" }
const BROUILLON = { slug: "chez-marcel", status: "draft" }

function qr(p: Partial<QrDuTableauDeBord> = {}): QrDuTableauDeBord {
  return { statut: "active", pageId: "p1", page: PUBLIEE, scans: 0, ...p }
}

describe("quand tout va bien, on ne dit rien", () => {
  it("un QR qui mène à sa page n'a pas de badge rassurant", () => {
    expect(avisDeDestination(qr())).toBeNull()
  })

  it("le tableau de bord n'est pas un aperçu : il voit ce que voit un client", () => {
    // Même en passant `apercu`, l'avis juge comme un inconnu qui scanne — sinon
    // l'écran du propriétaire serait le seul endroit où le mur est invisible.
    const avis = avisDeDestination(qr({ page: BROUILLON }), { apercu: true })
    expect(avis?.verdict).toEqual({ porte: "mur", raison: "brouillon" })
  })

  it("et il se taît quand il n'a pas tout lu, au lieu d'annoncer une panne", () => {
    expect(avisDeDestination({ statut: "active", pageId: "p1" })).toBeNull()
  })
})

describe("une page non publiée", () => {
  it("jamais scannée : c'est du travail en cours, et un conseil avant d'imprimer", () => {
    const a = avisDeDestination(qr({ page: BROUILLON, scans: 0 }))!
    expect(a.urgence).toBe("a_savoir")
    expect(a.titre).toBe("Ce QR ne mène à rien pour l'instant")
    expect(a.detail).toContain("avant d'imprimer")
    expect(a.geste).toBe("publier")
  })

  it("déjà scannée : c'est urgent, et le nombre de clients perdus est dit", () => {
    const a = avisDeDestination(qr({ page: BROUILLON, scans: 12 }))!
    expect(a.urgence).toBe("urgent")
    expect(a.titre).toBe("Ce QR a déjà été scanné et ne mène à rien")
    expect(a.detail).toContain("12 fois")
    expect(a.geste).toBe("publier")
  })

  it("un seul scan se dit « une fois », pas « 1 fois »", () => {
    expect(avisDeDestination(qr({ page: BROUILLON, scans: 1 }))!.detail).toContain("une fois")
  })

  it("un compteur absent ou négatif ne crée pas d'urgence imaginaire", () => {
    expect(avisDeDestination(qr({ page: BROUILLON, scans: null }))!.urgence).toBe("a_savoir")
    expect(avisDeDestination(qr({ page: BROUILLON, scans: -3 }))!.urgence).toBe("a_savoir")
  })
})

describe("les autres états", () => {
  it("une pause est voulue : on l'explique, on n'alarme pas", () => {
    const a = avisDeDestination(qr({ statut: "paused", scans: 400 }))!
    expect(a.urgence).toBe("a_savoir")
    expect(a.detail).toContain("reste valable")
    expect(a.geste).toBe("reactiver")
  })

  it("un QR archivé déjà scanné est urgent", () => {
    const a = avisDeDestination(qr({ statut: "archived", scans: 5 }))!
    expect(a.urgence).toBe("urgent")
    expect(a.titre).toContain("archivé")
  })

  it("une date de fin dépassée se dit sans jargon", () => {
    const a = avisDeDestination(qr({ expireLe: "2020-01-01T00:00:00Z", scans: 2 }), { maintenant: new Date("2026-12-02T00:00:00Z") })!
    expect(a.urgence).toBe("urgent")
    expect(a.titre).toBe("La date de fin de ce QR est passée")
  })

  it("un QR sans destination se dit, et propose d'en choisir une", () => {
    const a = avisDeDestination({ statut: "active", scans: 0 })!
    expect(a.titre).toBe("Ce QR n'a pas de destination")
    expect(a.geste).toBe("choisir_destination")
  })

  it("un QR qui part ailleurs est signalé, jamais en urgence", () => {
    const a = avisDeDestination(qr({ override: { type: "url", value: "https://ailleurs.test" }, scans: 90 }))!
    expect(a.urgence).toBe("a_savoir")
    expect(a.detail).toContain("https://ailleurs.test")
  })
})

describe("la question de l'atelier d'impression : ce code mènera-t-il quelque part ?", () => {
  it("oui pour une page publiée", () => {
    expect(pretAImprimer(qr())).toEqual({ pret: true, raison: null })
  })

  it("oui pour un QR en pause — le code imprimé reste valable", () => {
    expect(pretAImprimer(qr({ statut: "paused" })).pret).toBe(true)
  })

  it("non pour une page non publiée, avec la raison en clair", () => {
    const r = pretAImprimer(qr({ page: BROUILLON }))
    expect(r.pret).toBe(false)
    expect(r.raison).toContain("ne mène à rien")
  })

  it("non pour un QR sans destination", () => {
    expect(pretAImprimer({ statut: "active" }).pret).toBe(false)
  })

  it("et on n'empêche pas d'imprimer sur une lecture incomplète", () => {
    expect(pretAImprimer({ statut: "active", pageId: "p1" }).pret).toBe(true)
  })
})

describe("ne pas répéter ce que l'écran dit déjà", () => {
  const avecEtat = { etatMontre: true }

  it("un brouillon jamais scanné : la ligne dit déjà « Brouillon »", () => {
    expect(avisUtileAvecEtat(avisDeDestination(qr({ page: BROUILLON, scans: 0 })), avecEtat)).toBe(false)
  })

  it("mais le même brouillon déjà scanné se montre — l'étiquette ne dit pas ça", () => {
    expect(avisUtileAvecEtat(avisDeDestination(qr({ page: BROUILLON, scans: 7 })), avecEtat)).toBe(true)
  })

  it("une pause est déjà écrite sur la ligne", () => {
    expect(avisUtileAvecEtat(avisDeDestination(qr({ statut: "paused" })), avecEtat)).toBe(false)
  })

  it("une date de fin dépassée, elle, n'est écrite nulle part", () => {
    const a = avisDeDestination(qr({ expireLe: "2020-01-01T00:00:00Z" }), { maintenant: new Date("2026-12-02T00:00:00Z") })
    expect(avisUtileAvecEtat(a, avecEtat)).toBe(true)
  })

  it("une destination partie ailleurs non plus", () => {
    expect(avisUtileAvecEtat(avisDeDestination(qr({ override: { type: "url", value: "https://a.test" } })), avecEtat)).toBe(true)
  })

  it("un écran qui ne montre pas l'état reçoit tout", () => {
    expect(avisUtileAvecEtat(avisDeDestination(qr({ page: BROUILLON, scans: 0 })), { etatMontre: false })).toBe(true)
  })

  it("et rien à montrer reste rien", () => {
    expect(avisUtileAvecEtat(null, avecEtat)).toBe(false)
    expect(avisUtileAvecEtat(avisDeDestination(qr()), avecEtat)).toBe(false)
  })
})

describe("toute phrase montrée est une phrase, pas une clé", () => {
  it("chaque avis a un titre et un détail lisibles", () => {
    const cas: QrDuTableauDeBord[] = [
      qr({ page: BROUILLON, scans: 0 }), qr({ page: BROUILLON, scans: 3 }),
      qr({ statut: "paused" }), qr({ statut: "archived" }), qr({ statut: "expired", scans: 2 }),
      { statut: "active" }, qr({ override: { type: "url", value: "https://a.test" } }),
      qr({ expireLe: "2020-01-01T00:00:00Z" }),
    ]
    for (const c of cas) {
      const a = avisDeDestination(c)
      expect(a, JSON.stringify(c)).not.toBeNull()
      expect(a!.titre.length, a!.titre).toBeGreaterThan(12)
      expect(a!.detail.length, a!.detail).toBeGreaterThan(30)
      // Pas de nom de colonne, pas de statut anglais dans ce que lit le commerçant.
      expect(`${a!.titre} ${a!.detail}`).not.toMatch(/\b(draft|published|paused|archived|status|page_id)\b/)
    }
  })
})
