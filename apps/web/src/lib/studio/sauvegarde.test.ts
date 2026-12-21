import { describe, it, expect } from "vitest"
import { natureDuChangement, photoAttestee } from "./sauvegarde"

const serveur = { faits: { titre: "Soirée", photo: "", qr: "" }, retouches: {}, modele_id: "encadree-soiree" }

describe("ce que l'éditeur doit envoyer", () => {
  it("rien n'a bougé : rien à envoyer", () => {
    expect(natureDuChangement({ ...serveur }, serveur)).toBe("rien")
    // Un ancien brouillon, sans style : le style du serveur vaut pour lui.
    expect(natureDuChangement({ faits: serveur.faits, retouches: {} }, serveur)).toBe("rien")
  })
  it("un texte ou une retouche : une saisie", () => {
    expect(natureDuChangement({ ...serveur, faits: { ...serveur.faits, titre: "Soirée 80" } }, serveur)).toBe("saisie")
    expect(natureDuChangement({ ...serveur, retouches: { story: { titre: { dy: 0.1 } } } }, serveur)).toBe("saisie")
  })
  it("le style, la photo, le QR, le fond… : un retour à un état, que le serveur revalide", () => {
    expect(natureDuChangement({ ...serveur, modele_id: "directe-soiree" }, serveur)).toBe("etat")
    for (const k of ["photo", "qr", "logo", "papier", "couleurs", "photo_place", "photo_effet"])
      expect(natureDuChangement({ ...serveur, faits: { ...serveur.faits, [k]: "x" } }, serveur), k).toBe("etat")
    // Mêlé à une saisie, c'est toujours un état : une seule écriture porte les deux.
    expect(natureDuChangement({ ...serveur, modele_id: "directe-soiree", faits: { ...serveur.faits, titre: "Autre" } }, serveur)).toBe("etat")
  })
  it("une clé absente et une clé vide se valent : pas d'aller-retour sans fin avec le serveur", () => {
    expect(natureDuChangement({ ...serveur, faits: { titre: "Soirée" } }, serveur)).not.toBe("etat")
  })
  it("une photo n'est attestée que si l'attestation porte sur ELLE", () => {
    expect(photoAttestee({ photo: "a.jpg", photo_droits: "a.jpg" })).toBe(true)
    expect(photoAttestee({ photo: "a.jpg", photo_droits: "b.jpg" })).toBe(false)
    expect(photoAttestee({ photo: "" })).toBe(false)
  })
})

import { attenteDeLEnregistrement, delaiDeReprise } from "./sauvegarde"

describe("ce qu'on dit pendant qu'un changement attend (v611)", () => {
  it("en cours : « s'enregistrent » ; en échec : jamais", () => {
    expect(attenteDeLEnregistrement(false)).toBe("Un instant : vos changements s'enregistrent.")
    expect(attenteDeLEnregistrement(false, "les fichiers suivront cette nouvelle version")).toBe("Un instant : vos changements s'enregistrent, puis les fichiers suivront cette nouvelle version.")
    expect(attenteDeLEnregistrement(true)).toBe("Vos changements ne sont pas enregistrés.")
    expect(attenteDeLEnregistrement(true, "la photo, le QR et le fond se débloquent")).toBe("Vos changements ne sont pas enregistrés : une fois enregistrés, la photo, le QR et le fond se débloquent.")
    expect(attenteDeLEnregistrement(true, "x")).not.toMatch(/s'enregistrent/)
  })
  it("la reprise s'espace : 8 s, 20 s, puis chaque minute", () => {
    expect([0, 1, 2, 3, 9].map(delaiDeReprise)).toEqual([8000, 20000, 60000, 60000, 60000])
  })
})
