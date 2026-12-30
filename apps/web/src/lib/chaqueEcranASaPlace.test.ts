// chaqueEcranASaPlace.test.ts — un nouvel onglet ne s'ajoute pas « à côté » (30 déc.).
//
// Les modules à venir (messagerie complète, planning, pointeuse, écran TV…) vont
// ajouter des écrans sous /dashboard. Le risque n'est pas d'en oublier un dans le
// code : c'est de le construire sans lui donner de place, ou de lui créer une
// section à lui seul. Les deux sont arrivés : le sous-domaine n'était atteignable
// par aucun lien, l'équipe vivait dans les Paramètres.
//
// Cette garde oblige à trancher. Tout dossier d'écran de /dashboard est :
//   · soit une entrée de SECTIONS (lib/sectionsDuProduit.ts), dans la section de
//     son MÉTIER — c'est le cas normal ;
//   · soit rangé ci-dessous, HORS_MENU, avec la raison pour laquelle aucun menu
//     n'y mène.
// Un écran neuf qui n'est ni l'un ni l'autre fait échouer ce test.

import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { SECTIONS, SECTIONS_DU_PLUS, racineDuFil } from "./sectionsDuProduit"

const DASHBOARD = path.resolve(__dirname, "../app/dashboard")

const HORS_MENU: Record<string, string> = {
  builder: "l'éditeur s'ouvre depuis une page (Mes pages), jamais seul",
  onboarding: "parcours de premier lancement, ouvert par l'atterrissage",
  avatar: "atelier d'avatar, ouvert depuis le profil",
  goals: "redirige vers la section Objectifs du tableau de bord",
  "qr-codes": "studio QR, ouvert depuis Mes pages (entrée « aussi » de Mes pages)",
  croissance: "administrateurs seulement (notFound pour les autres)",
  kit: "administrateurs seulement (notFound pour les autres)",
  pilotage: "administrateurs seulement (notFound pour les autres)",
  signalements: "administrateurs seulement (notFound pour les autres)",
  "ui-demo": "revue interne des primitives, 404 en production",
  "[...introuvable]": "attrape-tout des adresses inconnues → not-found dans la coquille",
}

function dossiersDEcran(): string[] {
  return fs.readdirSync(DASHBOARD).sort()
    .filter(n => fs.statSync(path.join(DASHBOARD, n)).isDirectory() && fs.existsSync(path.join(DASHBOARD, n, "page.tsx")))
}

const dansLeMenu = new Set(
  SECTIONS.flatMap(s => s.items.flatMap(i => [i.href, ...(i.aussi ?? [])]))
    .map(h => h.replace(/^\/dashboard\/?/, "").split("/")[0])
    .filter(Boolean),
)

describe("chaque écran de l'espace connecté a sa place", () => {
  it("tout écran est dans une section de métier, ou hors menu avec sa raison", () => {
    const sansPlace = dossiersDEcran().filter(d => !dansLeMenu.has(d) && !(d in HORS_MENU))
    expect(sansPlace, "écran sans place : ajoutez-le à la section de son métier dans sectionsDuProduit.ts, ou à HORS_MENU avec la raison").toEqual([])
  })

  it("la liste HORS_MENU ne garde pas d'écran disparu ni d'écran pourtant au menu", () => {
    const presents = new Set(dossiersDEcran())
    expect(Object.keys(HORS_MENU).filter(d => !presents.has(d))).toEqual([])
    expect(Object.keys(HORS_MENU).filter(d => dansLeMenu.has(d) && d !== "qr-codes")).toEqual([])
  })

  it("un écran hors menu « ouvert depuis » un autre a bien un lien qui y mène", () => {
    // v1327 : l'atelier d'avatar n'avait plus aucune porte quand le bandeau du profil
    // a été retiré. Un écran sans menu ET sans lien est une fonctionnalité perdue.
    const OUVERTS_DEPUIS = ["builder", "onboarding", "avatar", "qr-codes"]
    const sources: string[] = []
    ;(function walk(d: string) {
      for (const n of fs.readdirSync(d).sort()) {
        const p = path.join(d, n)
        if (fs.statSync(p).isDirectory()) { if (!/e2e-harness|node_modules/.test(n)) walk(p) }
        else if (/\.tsx?$/.test(n) && !/\.test\./.test(n)) sources.push(fs.readFileSync(p, "utf8"))
      }
    })(path.resolve(__dirname, ".."))
    const tout = sources.join("\n")
    const orphelins = OUVERTS_DEPUIS.filter(d => {
      const propre = fs.readdirSync(path.join(DASHBOARD, d)).sort()
        .filter(n => /\.tsx?$/.test(n)).map(n => fs.readFileSync(path.join(DASHBOARD, d, n), "utf8")).join("\n")
      // Une mention ailleurs que dans l'écran lui-même.
      const re = new RegExp(`["'\`]/dashboard/${d.replace("-", "\\-")}(?=[/?#"'\`])`, "g")
      return (tout.match(re)?.length ?? 0) <= (propre.match(re)?.length ?? 0)
    })
    expect(orphelins).toEqual([])
  })

  it("chaque entrée du menu mène à un écran qui existe (aucune porte vers le vide)", () => {
    const presents = new Set(dossiersDEcran())
    const manquants = SECTIONS.flatMap(s => s.items)
      .map(i => i.href.replace(/^\/dashboard\/?/, "").split("/")[0])
      .filter(d => d && !presents.has(d))
    expect(manquants).toEqual([])
  })

  it("une section reste lisible d'un coup d'œil : au plus 6 entrées", () => {
    // Au-delà, c'est le signe qu'un métier nouveau mérite sa section (règle de
    // l'en-tête de sectionsDuProduit) plutôt qu'une ligne de plus.
    for (const s of SECTIONS) expect(s.items.length, s.label).toBeLessThanOrEqual(6)
  })

  it("chaque entrée dit ce qu'elle contient, et deux entrées ne portent pas le même nom", () => {
    const items = SECTIONS.flatMap(s => s.items)
    for (const i of items) expect(i.sub.trim().length, i.label).toBeGreaterThan(0)
    const noms = items.map(i => i.label)
    expect(noms.filter((n, k) => noms.indexOf(n) !== k)).toEqual([])
    // La feuille « Plus » n'a pas de groupe vide.
    for (const g of SECTIONS_DU_PLUS) expect(g.items.length, g.label).toBeGreaterThan(0)
  })
})

describe("le fil d'Ariane situe l'écran dans son groupe (v1352)", () => {
  const section = (cle: string) => SECTIONS.find(s => s.key === cle)!
  const ecran = (cle: string, href: string) => section(cle).items.find(i => i.href === href)!
  it("un écran qui partage son groupe : « Groupe › Écran »", () => {
    expect(racineDuFil(section("reglages"), ecran("reglages", "/dashboard/settings"))).toBe("Paramètres")
    expect(racineDuFil(section("visuels"), ecran("visuels", "/dashboard/print-studio"))).toBe("Visuels")
  })
  it("un groupe réduit à son écran : l'écran seul, pas « Statistiques › Statistiques »", () => {
    expect(racineDuFil(section("stats"), ecran("stats", "/dashboard/analytics"))).toBeNull()
    expect(racineDuFil(section("accueil"), ecran("accueil", "/dashboard"))).toBeNull()
  })
  it("dans un groupe de plusieurs écrans, aucun ne porte le nom du groupe", () => {
    // « Paramètres › Paramètres » (corrigé en v1303 : l'écran s'appelle « Compte »).
    // Le jour où Équipe accueille le planning et la pointeuse, son écran actuel
    // devra prendre un nom à lui (« Membres ») : ce test le rappellera.
    const doublons = SECTIONS.filter(s => s.items.length > 1 && s.items.some(i => i.label === s.label)).map(s => s.label)
    expect(doublons).toEqual([])
  })
  it("rien de reconnu : pas de racine", () => {
    expect(racineDuFil(undefined, undefined)).toBeNull()
  })
})
