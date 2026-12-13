// Équipe selon le plan (vague 0, point 9) — `accessibleOwnerIds` est la source des
// listes du tableau de bord, de `tientLaPage` (l'éditeur) et des routes serveur qui
// écrivent en service-role après avoir filtré par ces identifiants (réglages de QR,
// étiquettes, design d'impression, Ma carte). Elle demande désormais à la base
// quelles équipes sont OUVERTES (`proprietaires_accessibles`, migration
// 20261214100000) : un propriétaire revenu au gratuit ne prête plus son contenu.
//
// Avant la migration, la fonction n'existe pas : on lit l'appartenance seule, comme
// avant — le déploiement peut précéder la migration sans rien casser.

import { describe, it, expect } from "vitest"
import { accessibleOwnerIds, tientLaPage } from "./team"

const MOI = "u_membre"
const OUVERT = "u_multisites"
const FERME = "u_revenu_au_gratuit"

type Rpc = (nom: string, args: any) => Promise<{ data: any; error: any }>
function client(rpc: Rpc | "absente-du-client") {
  const appels: string[] = []
  const c: any = {
    from: (t: string) => {
      appels.push(`from:${t}`)
      // L'appartenance brute : membre des deux équipes, ouverte ou non.
      return { select: () => ({ eq: async () => ({ data: [{ teams: { owner_id: OUVERT } }, { teams: { owner_id: FERME } }], error: null }) }) }
    },
    auth: { getUser: async () => ({ data: { user: { id: MOI } } }) },
  }
  if (rpc !== "absente-du-client") c.rpc = async (nom: string, args: any) => { appels.push(`rpc:${nom}:${args.p_user}`); return rpc(nom, args) }
  return { c, appels }
}

describe("accessibleOwnerIds : une équipe ne vaut que si le plan du propriétaire la comprend", () => {
  it("la base répond : seules les équipes ouvertes comptent, sans relire l'appartenance", async () => {
    const { c, appels } = client(async () => ({ data: [{ owner_id: OUVERT }], error: null }))
    expect(await accessibleOwnerIds(c, MOI)).toEqual([MOI, OUVERT])
    expect(appels).toEqual([`rpc:proprietaires_accessibles:${MOI}`])
  })

  it("aucune équipe ouverte : soi seul", async () => {
    const { c } = client(async () => ({ data: [], error: null }))
    expect(await accessibleOwnerIds(c, MOI)).toEqual([MOI])
  })

  it("migration pas encore appliquée (fonction inconnue) : l'appartenance seule, comme avant", async () => {
    for (const code of ["PGRST202", "42883"]) {
      const { c, appels } = client(async () => ({ data: null, error: { code } }))
      expect(await accessibleOwnerIds(c, MOI), code).toEqual([MOI, OUVERT, FERME])
      expect(appels).toContain("from:team_members")
    }
  })

  it("toute autre erreur ferme : soi seul, jamais l'équipe d'un autre par défaut", async () => {
    const { c, appels } = client(async () => ({ data: null, error: { code: "57014", message: "statement timeout" } }))
    expect(await accessibleOwnerIds(c, MOI)).toEqual([MOI])
    expect(appels).not.toContain("from:team_members")
  })

  it("des lignes sans identifiant ne deviennent pas des propriétaires", async () => {
    const { c } = client(async () => ({ data: [{ owner_id: OUVERT }, {}, null, { owner_id: 42 }], error: null }))
    expect(await accessibleOwnerIds(c, MOI)).toEqual([MOI, OUVERT])
  })

  it("tientLaPage suit la même règle : la page en ligne d'une équipe fermée n'est plus « la sienne »", async () => {
    const { c } = client(async () => ({ data: [{ owner_id: OUVERT }], error: null }))
    expect(await tientLaPage(c, OUVERT)).toBe(true)
    expect(await tientLaPage(c, FERME)).toBe(false)
    expect(await tientLaPage(c, MOI)).toBe(true)
  })
})
