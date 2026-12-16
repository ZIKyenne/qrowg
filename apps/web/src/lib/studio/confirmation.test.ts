import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"

// Une adresse de récapitulatif qui n'est pas celle de connexion ne reçoit rien
// avant que sa propriétaire ait confirmé — par un lien signé, qui ne porte pas
// l'adresse, expire, et ne vaut que pour l'adresse enregistrée.

import { adresseMasquee, confirmerParLien, DUREE_DU_LIEN_MS, emailDeConfirmation, lienDeConfirmation, lireLeLien, verdictDuLien } from "./confirmation"
import { decisionEnvoi, preferencesLues } from "./preferences"

const SECRET = "secret-de-test-du-studio"
const COMPTE = "11111111-2222-4333-8444-555555555555"
const NOW = new Date("2026-12-07T10:00:00Z")
const lien = (adresse = "Associe@Bar.fr", now = NOW, secret = SECRET) => {
  const url = lienDeConfirmation("https://qrowg.test/", COMPTE, adresse, now, secret)!
  return { url, lu: lireLeLien(Object.fromEntries(new URL(url).searchParams))! }
}
const enregistree = (adresse: string | null, confirmee = false) => ({ adresse, confirmee })

describe("le lien de confirmation", () => {
  it("vaut pour l'adresse enregistrée (casse ignorée), pas pour une autre", () => {
    const { lu } = lien()
    expect(verdictDuLien(lu, enregistree("associe@bar.fr"), NOW, SECRET)).toBe("ok")
    expect(verdictDuLien(lu, enregistree("autre@bar.fr"), NOW, SECRET), "adresse changée depuis l'envoi").toBe("invalide")
    expect(verdictDuLien(lu, enregistree(null), NOW, SECRET)).toBe("invalide")
  })

  it("ne porte pas l'adresse : elle ne finit pas dans les journaux d'accès", () => {
    const { url } = lien("associe@bar.fr")
    expect(url).toMatch(/^https:\/\/qrowg\.test\/auth\/destinataire\?u=/)
    expect(decodeURIComponent(url)).not.toMatch(/associe|bar\.fr|@/)
  })

  it("expire après sept jours ; un second clic sur une adresse confirmée n'est pas une erreur", () => {
    const { lu } = lien()
    expect(verdictDuLien(lu, enregistree("associe@bar.fr"), new Date(NOW.getTime() + DUREE_DU_LIEN_MS - 1000), SECRET)).toBe("ok")
    expect(verdictDuLien(lu, enregistree("associe@bar.fr"), new Date(NOW.getTime() + DUREE_DU_LIEN_MS + 1000), SECRET)).toBe("expire")
    expect(verdictDuLien(lu, enregistree("associe@bar.fr", true), NOW, SECRET)).toBe("deja")
  })

  it("falsifié (échéance repoussée, autre compte, autre secret) : refusé", () => {
    const { lu } = lien()
    expect(verdictDuLien({ ...lu, echeance: lu.echeance + 86400_000 }, enregistree("associe@bar.fr"), NOW, SECRET)).toBe("invalide")
    expect(verdictDuLien({ ...lu, compte: "99999999-2222-4333-8444-555555555555" }, enregistree("associe@bar.fr"), NOW, SECRET)).toBe("invalide")
    expect(verdictDuLien(lu, enregistree("associe@bar.fr"), NOW, "autre-secret")).toBe("invalide")
  })

  it("sans secret serveur : aucun lien n'est signé, aucun n'est accepté", () => {
    expect(lienDeConfirmation("https://qrowg.test", COMPTE, "a@b.fr", NOW, "")).toBeNull()
    expect(verdictDuLien(lien().lu, enregistree("associe@bar.fr"), NOW, "")).toBe("invalide")
  })

  it("des paramètres qui ne ressemblent à rien ne sont pas lus", () => {
    expect(lireLeLien({})).toBeNull()
    expect(lireLeLien({ u: "pas un id!", x: "1765000000000", j: "a".repeat(43) })).toBeNull()
    expect(lireLeLien({ u: COMPTE, x: "demain", j: "a".repeat(43) })).toBeNull()
    expect(lireLeLien({ u: COMPTE, x: "1765000000000", j: "<script>" })).toBeNull()
    expect(lireLeLien({ u: [COMPTE, COMPTE], x: "1765000000000", j: "a".repeat(43) })).toBeNull()
  })

  it("adresse masquée : reconnaissable, pas recopiable", () => {
    expect(adresseMasquee("associe@bar.fr")).toBe("as•••@bar.fr")
    expect(adresseMasquee("a@bar.fr")).toBe("a•••@bar.fr")
    expect(adresseMasquee("nimporte")).toBe("•••")
  })

  it("l'e-mail échappe le nom du commerce et porte le lien", () => {
    const m = emailDeConfirmation({ commerce: "<b>Bar</b> & Co", lien: "https://qrowg.test/auth/destinataire?u=x" })
    expect(m.sujet).toBe("<b>Bar</b> & Co souhaite vous envoyer ses visuels")
    expect(m.html).toContain("&lt;b&gt;Bar&lt;/b&gt; &amp; Co")
    expect(m.html).not.toContain("<b>Bar</b>")
    expect(m.html).toContain("https://qrowg.test/auth/destinataire?u=x")
  })
})

// ── L'écriture : fausse base qui applique les filtres ───────────────────────

function fausseBase(ligne: Record<string, any> | null, avantEcriture?: (l: Record<string, any>) => void) {
  const ecrites: Record<string, any>[] = []
  const base = {
    from: () => {
      const filtres: ((l: any) => boolean)[] = []
      let patch: Record<string, any> | null = null
      const q: any = {
        select: () => q,
        update: (p: Record<string, any>) => { patch = p; return q },
        eq: (c: string, v: unknown) => { filtres.push(l => l[c] === v); return q },
        is: (c: string, v: unknown) => { filtres.push(l => (l[c] ?? null) === v); return q },
        maybeSingle: async () => ({ data: ligne && filtres.every(f => f(ligne)) ? { ...ligne } : null, error: null }),
        then: (ok: any) => {
          if (patch && ligne) avantEcriture?.(ligne)
          const touche = !!(patch && ligne && filtres.every(f => f(ligne)))
          if (touche) { Object.assign(ligne!, patch); ecrites.push(patch!) }
          return Promise.resolve({ data: touche ? [{ user_id: ligne!.user_id }] : [], error: null }).then(ok)
        },
      }
      return q
    },
  }
  return { base, ecrites }
}

describe("confirmer : le geste écrit, et seulement pour l'adresse signée", () => {
  it("lien valable : la date de confirmation est posée, et l'envoi devient possible", async () => {
    const ligne = { user_id: COMPTE, destinataire: "associe@bar.fr", destinataire_confirme_le: null, envoi_auto: true }
    expect(decisionEnvoi(preferencesLues(ligne), false, "1")).toMatchObject({ envoyer: false, raison: "non_confirme" })
    const { base, ecrites } = fausseBase(ligne)
    expect(await confirmerParLien(base, lien("associe@bar.fr").lu, NOW, SECRET)).toBe("ok")
    expect(ecrites).toEqual([{ destinataire_confirme_le: NOW.toISOString() }])
    expect(decisionEnvoi(preferencesLues(ligne), false, "1")).toEqual({ envoyer: true })
  })

  it("adresse changée ENTRE la lecture et l'écriture : rien n'est confirmé", async () => {
    const ligne = { user_id: COMPTE, destinataire: "associe@bar.fr", destinataire_confirme_le: null }
    const { base, ecrites } = fausseBase(ligne, l => { l.destinataire = "pirate@ailleurs.fr" })
    expect(await confirmerParLien(base, lien("associe@bar.fr").lu, NOW, SECRET)).toBe("invalide")
    expect(ecrites).toEqual([])
    expect(ligne.destinataire_confirme_le).toBeNull()
  })

  it("lien expiré ou d'une ancienne adresse : aucune écriture", async () => {
    const ligne = { user_id: COMPTE, destinataire: "nouvelle@bar.fr", destinataire_confirme_le: null }
    const { base, ecrites } = fausseBase(ligne)
    expect(await confirmerParLien(base, lien("associe@bar.fr").lu, NOW, SECRET)).toBe("invalide")
    expect(await confirmerParLien(base, lien("nouvelle@bar.fr").lu, new Date(NOW.getTime() + DUREE_DU_LIEN_MS + 1), SECRET)).toBe("expire")
    expect(ecrites).toEqual([])
  })
})

describe("secret", () => {
  it("un secret DÉDIÉ : le secret des crons ne signe pas les liens", async () => {
    const { secretDuStudio } = await import("./confirmation")
    const avant = { s: process.env.STUDIO_SECRET, c: process.env.CRON_SECRET }
    process.env.STUDIO_SECRET = ""; process.env.CRON_SECRET = "cron"
    expect(secretDuStudio()).toBe("")
    process.env.STUDIO_SECRET = "dedie"
    expect(secretDuStudio()).toBe("dedie")
    process.env.STUDIO_SECRET = avant.s; process.env.CRON_SECRET = avant.c
  })
})

describe("garde : ouvrir le lien ne confirme rien", () => {
  const lire = (p: string) => fs.readFileSync(path.join(__dirname, "../..", p), "utf8")
  it("la page ne fait que LIRE ; seule l'action postée par le bouton écrit", () => {
    const page = lire("app/auth/destinataire/page.tsx")
    expect(page).not.toMatch(/confirmerParLien|\.update\(/)
    expect(page).toMatch(/<form action=\{confirmerDestinataire\}/)
    expect(lire("app/auth/destinataire/actions.ts")).toMatch(/confirmerParLien/)
  })
  it("le lien ne part que si les envois sont ouverts, et jamais vers l'adresse de connexion (déjà vérifiée)", () => {
    const a = lire("app/dashboard/studio/actionsDuCompte.ts") // v528 : les réglages du compte ont leur fichier
    const f = a.slice(a.indexOf("async function demanderConfirmation"), a.indexOf("export async function renvoyerConfirmation"))
    expect(f.indexOf('env.envoi !== "1"')).toBeGreaterThan(-1)
    expect(f.indexOf('env.envoi !== "1"')).toBeLessThan(f.indexOf("envoyerParDefaut("))
    expect(a).toMatch(/aConfirmer = !!d && !confirme/)
  })
})
