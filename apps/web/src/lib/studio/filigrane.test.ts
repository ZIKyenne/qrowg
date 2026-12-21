import { describe, it, expect } from "vitest"
import { avecFiligrane, cheminDuFichier, estUnFiligrane, fichierDEssai, TEXTE_DU_FILIGRANE } from "./filigrane"
import { controlesDeScene, FORMAT_IDS } from "./scene"
import { MODELES, modele, sceneDuProjet } from "./modeles"
import { IDENTITE_DEMO, FAITS_DEMO } from "@/app/dashboard/studio/demo"

// v541 — le filigrane d'un fichier d'essai.
const m = modele(null, "fermeture")!
const scene = (f: (typeof FORMAT_IDS)[number]) => sceneDuProjet(m, f, FAITS_DEMO.fermeture, IDENTITE_DEMO, {}, { ecran: 1, aConfirmer: [] })

describe("Studio — le filigrane d'essai", () => {
  it("barre la scène de trois mentions, sans toucher à ce qu'elle contenait", () => {
    for (const f of m.formats) {
      const nue = scene(f), marquee = avecFiligrane(nue)
      const marques = marquee.elements.filter(estUnFiligrane)
      expect(marques).toHaveLength(3)
      expect(marquee.elements.slice(0, nue.elements.length)).toEqual(nue.elements)
      for (const e of marques) {
        expect(e.lignes).toEqual([TEXTE_DU_FILIGRANE])
        expect(e.verrouille).toBe(true)
        // Dans la feuille, de bord à bord, et assez grand pour se voir sur un téléphone.
        expect(e.x).toBe(0); expect(e.w).toBe(nue.w)
        expect(e.y).toBeGreaterThan(0); expect(e.y + e.h).toBeLessThan(nue.h)
        expect(e.taille / nue.w).toBeGreaterThan(0.06)
        expect(e.opacite).toBeGreaterThan(0.25)
      }
    }
  })

  it("ne marque pas deux fois, et ne mute pas la scène reçue", () => {
    const nue = scene(m.formats[0]), n = nue.elements.length
    const une = avecFiligrane(nue)
    expect(avecFiligrane(une)).toBe(une)
    expect(nue.elements).toHaveLength(n)
  })

  // Le filigrane se pose APRÈS les contrôles (moteur et éditeur contrôlent la scène nue) : s'il leur
  // était donné quand même, il ne changerait rien au verdict sur les éléments de l'annonce.
  it("ne change pas le verdict des contrôles sur l'annonce elle-même", () => {
    for (const f of m.formats) {
      const nue = scene(f)
      expect(controlesDeScene(avecFiligrane(nue)).filter(a => !a.element.startsWith("filigrane-"))).toEqual(controlesDeScene(nue))
    }
  })

  it("aucune mention ne traverse le QR de l'affiche, sur aucun modèle", () => {
    const pente = Math.tan((24 * Math.PI) / 180)
    let vus = 0
    for (const mo of MODELES.filter(x => x.formats.includes("a4"))) {
      for (const papier of ["", "clair"]) {
        const sc = avecFiligrane(sceneDuProjet(mo, "a4", { ...(FAITS_DEMO[mo.usage] ?? {}), qr: "https://qrowg.com/q/tableRF", papier }, IDENTITE_DEMO, {}, { ecran: 1, aConfirmer: [] }))
        const qr = sc.elements.find(e => e.genre === "qr")
        if (!qr) continue
        vus++
        for (const e of sc.elements.filter(estUnFiligrane)) {
          const yc = e.y + e.h / 2, demi = e.taille * 0.6 / Math.cos((24 * Math.PI) / 180)
          // La bande de la mention, sur la largeur du QR.
          const ys = [qr.x, qr.x + qr.w].map(x => yc - pente * (x - sc.w / 2))
          const haut = Math.min(...ys) - demi, bas = Math.max(...ys) + demi
          expect(bas < qr.y || haut > qr.y + qr.h, `${mo.id}/${papier || "sombre"}/${e.id}`).toBe(true)
        }
      }
    }
    expect(vus).toBeGreaterThan(10)
  }, 120_000)

  it("un fichier d'essai se reconnaît à son dossier, et à lui seul", () => {
    const essai = cheminDuFichier("u", "p", 3, "fermeture-story-v3.png", true)
    const net = cheminDuFichier("u", "p", 3, "fermeture-story-v3.png", false)
    expect(essai).toBe("u/p/v3/essai/fermeture-story-v3.png")
    expect(net).toBe("u/p/v3/fermeture-story-v3.png")
    expect(fichierDEssai(essai)).toBe(true)
    expect(fichierDEssai(net)).toBe(false)
    // Un compte ou un fichier nommé « essai » ne trompe pas la lecture.
    expect(fichierDEssai("essai/p/v3/x.png")).toBe(false)
    expect(fichierDEssai("u/p/v3/essai")).toBe(false)
    expect(fichierDEssai(null)).toBe(false)
  })
})
