import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { sansCommentaires } from "./codeSeul"
import {
  adressesDuNom, adresseAffichee, cheminDuNom, hoteDeLApp, nomDansLeChemin,
  SOUS_DOMAINES_ACTIFS,
} from "./adressesDuNom"

// Les adresses d'un nom d'utilisateur. Relevé du 30 novembre 2026 : le produit
// en affichait DEUX, cliquables et copiables, et aucune ne répondait —
// `nom.qrowg.com` en NXDOMAIN (pas de joker DNS chez OVH), `qrowg.com/@nom` en
// 404 (pas de route). Ce fichier tient la règle : on n'affiche que ce qui
// répond.

const lire = (chemin: string) => readFileSync(join(__dirname, "..", chemin), "utf8")

describe("l'hôte du produit", () => {
  it("se déduit de l'URL configurée, protocole, chemin et port retirés", () => {
    expect(hoteDeLApp("https://qrowg.com")).toBe("qrowg.com")
    expect(hoteDeLApp("http://localhost:3000")).toBe("localhost")
    expect(hoteDeLApp("https://qrowg.com/dashboard")).toBe("qrowg.com")
  })

  it("une variable absente ou vide ne donne pas un hôte vide", () => {
    for (const v of [undefined, "", "   "]) expect(hoteDeLApp(v)).toBe("qrowg.com")
  })
})

describe("ce qu'un nom ouvre", () => {
  it("sans joker DNS, une seule adresse : le chemin", () => {
    expect(adressesDuNom("chez-moi", { dnsActif: false, hote: "qrowg.com" })).toEqual([
      { forme: "chemin", affichee: "qrowg.com/@chez-moi", url: "https://qrowg.com/@chez-moi" },
    ])
  })

  it("avec le joker DNS, le sous-domaine passe devant — et le chemin reste", () => {
    const a = adressesDuNom("chez-moi", { dnsActif: true, hote: "qrowg.com" })
    expect(a.map(x => x.affichee)).toEqual(["chez-moi.qrowg.com", "qrowg.com/@chez-moi"])
  })

  it("le défaut est le monde réel : pas de joker, donc pas de sous-domaine affiché", () => {
    // Si ce test tombe, c'est que NEXT_PUBLIC_SOUS_DOMAINES a été posé. Alors
    // `nslookup nimportequoi.qrowg.com` doit répondre — sinon on remet le lien
    // mort que ce lot a retiré.
    expect(SOUS_DOMAINES_ACTIFS).toBe(false)
    expect(adressesDuNom("chez-moi", { hote: "qrowg.com" }).map(x => x.forme)).toEqual(["chemin"])
  })

  it("un nom qui n'ouvre rien n'ouvre RIEN : la liste est vide, pas un lien vide", () => {
    for (const n of [null, undefined, "", "   ", "ab", "-abc", "abc-", "ADMIN", "admin", "www", "chez moi", "a".repeat(31)]) {
      expect(adressesDuNom(n, { dnsActif: true, hote: "qrowg.com" }), String(n)).toEqual([])
    }
  })

  it("le nom est normalisé une seule fois, par la règle commune", () => {
    expect(adressesDuNom("  Chez-Moi  ", { hote: "qrowg.com" })[0].affichee).toBe("qrowg.com/@chez-moi")
  })

  it("chaque adresse porte son url complète, jamais à recomposer par l'appelant", () => {
    for (const a of adressesDuNom("chez-moi", { dnsActif: true, hote: "qrowg.com" })) {
      expect(a.url).toBe(`https://${a.affichee}`)
    }
  })
})

describe("le chemin d'un nom", () => {
  it("s'écrit avec une arobase", () => {
    expect(cheminDuNom("chez-moi")).toBe("/@chez-moi")
    expect(adresseAffichee("chemin", "chez-moi", "qrowg.com")).toBe("qrowg.com/@chez-moi")
    expect(adresseAffichee("sousDomaine", "chez-moi", "qrowg.com")).toBe("chez-moi.qrowg.com")
  })

  it("se relit, encodé ou non, avec ou sans slash final", () => {
    for (const p of ["/@chez-moi", "/%40chez-moi", "/%40chez-moi/", "/@chez-moi//"]) {
      expect(nomDansLeChemin(p), p).toBe("chez-moi")
    }
  })

  it("un chemin ordinaire n'est pas l'adresse d'un nom", () => {
    for (const p of ["/", "/chez-moi", "/guides", "/dashboard/subdomain", "/q/abc", "/a@b", "/@", "/%40"]) {
      expect(nomDansLeChemin(p), p).toBeNull()
    }
  })

  it("un second segment n'est pas l'adresse d'un nom", () => {
    // `/@chez-moi/carte` demandait autre chose : servir la page principale
    // serait répondre à côté.
    for (const p of ["/@chez-moi/carte", "/@chez-moi/a/b", "/%40chez-moi/carte"]) {
      expect(nomDansLeChemin(p), p).toBeNull()
    }
  })

  it("la validité du nom n'est PAS jugée ici : le moteur de résolution tranche seul", () => {
    // Deux juges finissent par juger différemment. `/@admin` doit arriver au
    // moteur, qui sait répondre « associé à aucun compte » — pas disparaître en
    // route dans un 404 générique.
    expect(nomDansLeChemin("/@admin")).toBe("admin")
    expect(nomDansLeChemin("/@ab")).toBe("ab")
    expect(nomDansLeChemin("/@%3Cb%3Ex%3C/b%3E")).toBeNull()
    expect(nomDansLeChemin("/@%3Cb%3E")).toBe("<b>")
  })
})

describe("garde : aucun écran ne fabrique une adresse lui-même", () => {
  const ecrans = [
    "app/dashboard/subdomain/SubdomainPanel.tsx",
    "app/dashboard/profile/page.tsx",
  ] as const

  it("plus un seul `nom.qrowg.com` composé à la main", () => {
    for (const f of ecrans) {
      const code = sansCommentaires(lire(f))
      // `${x}.${APP}` et `${x}.qrowg.com` : les deux formes qu'avait l'écran.
      expect(code, f).not.toMatch(/\$\{[^}]+\}\.\$\{APP\}/)
      expect(code, f).not.toMatch(/\$\{[^}]+\}\.qrowg\.com/)
    }
  })

  it("l'écran des adresses ne lit QUE la liste de celles qui répondent", () => {
    const code = sansCommentaires(lire("app/dashboard/subdomain/SubdomainPanel.tsx"))
    expect(code).toContain("adressesDuNom(currentUsername)")
    expect(code).toContain("const principale = adresses[0] ?? null")
    // La carte « adresse active » n'existe pas sans adresse vivante.
    expect(code).toContain("{currentUsername && principale && !editing ? (")
    // Un href ne se compose plus : il vient de la liste.
    expect(code).toContain("href={principale.url}")
  })

  it("la promesse « indexable par Google » a disparu : une redirection ne s'indexe pas", () => {
    expect(lire("app/dashboard/subdomain/SubdomainPanel.tsx")).not.toContain("indexable par Google")
  })

  it("le middleware fait passer les deux portes par le même moteur", () => {
    const code = sansCommentaires(lire("middleware.ts"))
    expect(code).toContain("const nom = nomDansLeChemin(pathname)")
    expect(code).toContain('versLeMoteurDesNoms(req, nom, "chemin", pathname)')
    expect(code).toContain('versLeMoteurDesNoms(req, subdomain, "sousDomaine", pathname)')
    // Une seule fabrication de l'URL du moteur : deux copies finiraient par
    // ne plus passer les mêmes paramètres.
    expect(code.match(/api\/subdomain\/resolve/g) ?? []).toHaveLength(1)
  })
})
