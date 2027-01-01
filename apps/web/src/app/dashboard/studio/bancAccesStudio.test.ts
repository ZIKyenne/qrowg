import { describe, it, expect, beforeEach, vi } from "vitest"

// Cloisonnement du Studio, joué sur les VRAIES actions et la VRAIE route de
// téléchargement, contre une fausse base qui applique la RLS de la migration
// (`can_read_owner` / `can_write_owner`) :
//   · un compte d'un autre espace n'ouvre, ne télécharge, ne génère ni ne
//     modifie rien ;
//   · un membre d'équipe (editor) travaille dans le Studio du propriétaire ;
//   · une formule sans Studio garde la consultation et le téléchargement,
//     mais ne génère plus rien ;
//   · deux onglets : le second reçoit la version distante, pas d'écrasement.

const banc = vi.hoisted(() => ({
  session: null as null | { id: string; email: string },
  base: {} as Record<string, Record<string, any>[]>,
  fichiers: new Map<string, Buffer>(),
  rendus: 0,
  papiers: [] as string[],
  stockageEnPanne: false,
  /** Glisse une écriture concurrente juste avant la prochaine mise à jour de cette table (une fois). */
  avantMaj: null as null | { table: string; faire: () => void },
  /** J4 : les tables lues, quand un test les compte (null : on ne compte pas). */
  lectures: null as null | string[],
}))

vi.mock("server-only", () => ({}))
const cache = vi.hoisted(() => ({ revalidatePath: vi.fn() }))
vi.mock("next/cache", () => cache)
vi.mock("next/server", async (orig) => ({ ...(await orig<any>()), after: () => {} }))
vi.mock("@/lib/emailFrom", () => ({ EMAIL_FROM: "test" }))
vi.mock("@/lib/studio/rendreFichier", () => ({
  rendreFichier: async (scene: any, papier?: string) => { banc.rendus++; banc.papiers.push(`${scene.format}:${papier ?? ""}`); return { octets: Buffer.from(`png-${scene.format}`), type: "image/png", extension: scene.format === "a4" ? "pdf" : "png" } },
}))

const TABLES_STUDIO = ["studio_preferences", "studio_sources", "studio_jobs", "studio_projets", "studio_versions", "studio_exports", "studio_supports", "studio_envois"]
const ECRITURE_SESSION = ["studio_preferences", "studio_projets", "studio_supports"]

function proprietairesDe(moi: string, minimumEditor: boolean): Set<string> {
  const ids = new Set([moi])
  for (const m of banc.base.team_members ?? []) {
    if (m.user_id !== moi) continue
    if (minimumEditor && m.role === "viewer") continue
    const t = (banc.base.teams ?? []).find(x => x.id === m.team_id)
    if (t) ids.add(t.owner_id)
  }
  return ids
}

function requete(table: string, moi: string | null) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  let op: "select" | "update" | "insert" | "delete" = "select", patch: any = null, retour = false, tri: string | null = null, limite: number | null = null
  const t = () => (banc.base[table] ??= [])
  const lisible = (l: any) => {
    if (moi === null) return true // clé de service
    if (table === "studio_evenements") return false // RLS sans politique : serveur seul
    if (TABLES_STUDIO.includes(table)) return proprietairesDe(moi, false).has(l.user_id)
    if (table === "pages") return proprietairesDe(moi, false).has(l.user_id) || l.status === "published"
    if (table === "blocks") return proprietairesDe(moi, false).has((banc.base.pages ?? []).find(p => p.id === l.page_id)?.user_id)
    if (table === "profiles") return l.id === moi
    if (table === "qr_codes") return proprietairesDe(moi, false).has(l.user_id)
    return true
  }
  const ecrivable = (l: any) => moi === null || (ECRITURE_SESSION.includes(table) && proprietairesDe(moi, true).has(l.user_id))
  const executer = () => {
    if (op === "insert") {
      const l = { id: crypto.randomUUID(), ...patch }
      if (!ecrivable(l)) return { data: null, error: { code: "42501", message: "rls" } }
      if (table === "studio_evenements" && t().some(x => x.cle === l.cle)) return { data: null, error: { code: "23505", message: "duplicate key" } }
      t().push(l)
      return { data: retour ? [{ ...l }] : null, error: null }
    }
    if (op === "delete") {
      const ls = t().filter(l => lisible(l) && ecrivable(l) && filtres.every(f => f(l)))
      banc.base[table] = t().filter(l => !ls.includes(l))
      // Les clés étrangères « on delete cascade » de la migration du Studio.
      if (table === "studio_projets") for (const fille of ["studio_versions", "studio_exports", "studio_supports"]) banc.base[fille] = (banc.base[fille] ?? []).filter(l => !ls.some(p => p.id === l.projet_id))
      return { data: retour ? ls.map(l => ({ ...l })) : null, error: null }
    }
    if (op === "update") {
      if (banc.avantMaj?.table === table) { const f = banc.avantMaj.faire; banc.avantMaj = null; f() }
      const ls = t().filter(l => lisible(l) && ecrivable(l) && filtres.every(f => f(l)))
      ls.forEach(l => Object.assign(l, JSON.parse(JSON.stringify(patch))))
      return { data: retour ? ls.map(l => ({ ...l })) : null, error: null }
    }
    banc.lectures?.push(table)
    let ls = t().filter(l => lisible(l) && filtres.every(f => f(l)))
    if (tri) ls = [...ls].sort((a, b) => (a[tri!] > b[tri!] ? -1 : 1))
    if (limite !== null) ls = ls.slice(0, limite)
    // La jointure que fait PostgREST pour `team_members.select("teams(owner_id)")`.
    if (table === "team_members") ls = ls.map(l => ({ ...l, teams: (banc.base.teams ?? []).find(x => x.id === l.team_id) ?? null }))
    return { data: JSON.parse(JSON.stringify(ls)), error: null }
  }
  const q: any = {
    select() { if (op !== "select") retour = true; return q },
    insert(p: any) { op = "insert"; patch = p; return q },
    update(p: any) { op = "update"; patch = p; return q },
    delete() { op = "delete"; return q },
    // `faits->>photo` : le filtre JSON de PostgREST (G7).
    eq(c: string, v: unknown) { const [col, cle] = c.split("->>"); filtres.push(l => (cle ? l[col]?.[cle] : l[c]) === v); return q },
    neq(c: string, v: unknown) { filtres.push(l => l[c] !== v); return q },
    is(c: string, v: unknown) { filtres.push(l => (l[c] ?? null) === v); return q },
    in(c: string, vs: unknown[]) { filtres.push(l => vs.includes(l[c])); return q },
    order(c: string) { tri = c; return q },
    limit(n: number) { limite = n; return q },
    maybeSingle: async () => { const r = executer(); return { ...r, data: Array.isArray(r.data) ? r.data[0] ?? null : r.data } },
    then(ok: any, ko: any) { return Promise.resolve(executer()).then(ok, ko) },
  }
  return q
}

const stockage = {
  from: () => ({
    upload: async (c: string, o: Buffer) => { banc.fichiers.set(c, o); return { error: null } },
    remove: async (cs: string[]) => { if (banc.stockageEnPanne) return { error: { message: "panne" } }; cs.forEach(c => banc.fichiers.delete(c)); return { error: null } },
    // G2 : le poids réel, comme le stockage le rend (nom + metadata.size) ; en panne, une erreur.
    list: async (dossier: string, o: { search?: string } = {}) => (banc.stockageEnPanne ? { data: null, error: { message: "panne" } } : {
      data: [...banc.fichiers].filter(([c]) => c.startsWith(`${dossier}/`) && !c.slice(dossier.length + 1).includes("/") && c.includes(o.search ?? ""))
        .map(([c, b]) => ({ name: c.slice(dossier.length + 1), metadata: { size: b.length } })), error: null }),
    download: async (c: string) => (banc.fichiers.has(c) ? { data: new Blob([new Uint8Array(banc.fichiers.get(c)!)]), error: null } : { data: null, error: { message: "absent" } }),
  }),
}

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({
    auth: { getUser: async () => ({ data: { user: banc.session } }) },
    from: (t: string) => requete(t, banc.session?.id ?? "anon"),
  }),
  createAdminClient: () => ({ from: (t: string) => requete(t, null), storage: stockage }),
}))

import { GET as telecharger } from "@/app/api/studio/fichier/route"
import { GET as toutTelecharger } from "@/app/api/studio/pack/route"
import { faitsAvecLegende, legendeFinale } from "@/lib/studio/legendePerso"
import { nuancesProposees } from "@/lib/studio/libertes"
import { couleursSures } from "@/lib/studio/scene"
import { legende } from "@/lib/studio/modeles"
import { retirerPhotoImportee, fichiersPrepares, declarerAlcool, enregistrerProjet, trancherConflit, genererExport, genererDesExports, marquerSupport, dupliquerProjet, confirmerLaDate, trancherLeRetrait, marquerRelu, choisirPhotoEtQr, restaurerEtat, changerModeleDuProjet, renommerProjet, supprimerProjet, versionsDuProjet, revenirALaVersion, attesterPhoto, prevoirLaStory, lienDeRelecture, mettreEnSerie } from "./actions"
import { seriesDeLaSemaine } from "@/lib/studio/moteur"
import { createAdminClient as adminDuBanc } from "@/lib/supabase/server"
import { enregistrerPreferences, renvoyerConfirmation, creerManuellement } from "./actionsDuCompte"
import { publicationPossible } from "@/lib/studio/projets"

const ALICE = { id: "alice", email: "alice@resto.test" } // propriétaire, Multi-sites
const BOB = { id: "bob", email: "bob@autre.test" }       // autre espace, Multi-sites aussi
const EVE = { id: "eve", email: "eve@resto.test" }       // membre editor de l'équipe d'Alice
const VIC = { id: "vic", email: "vic@resto.test" }       // membre LECTEUR (viewer) de l'équipe d'Alice
const ADA = { id: "ada", email: "ada@resto.test" }       // membre admin de l'équipe d'Alice
const P = "11111111-1111-4111-8111-111111111111"
const FAITS = { surtitre: "Fermeture exceptionnelle", debut: "2026-12-24", fin: "2026-12-26", reouverture: "2026-12-27", message: "", nom: "The Red Fish", adresse: "", instagram: "" }
const ID = { nom: "The Red Fish", adresse: "", instagram: "", logo: "", photo: "", police: "serif", couleurs: { fond: "#0B0B0B", surface: "#0B0B0B", texte: "#F2E8D5", primaire: "#C8102E", accent: "#C8102E", discret: "#BDB4A4" } }

const url = (q: string) => new Request(`https://qrowg.test/api/studio/fichier?${q}`) as any

beforeEach(() => {
  banc.avantMaj = null
  banc.session = null
  banc.rendus = 0
  banc.papiers = []
  banc.stockageEnPanne = false
  banc.fichiers = new Map([[`alice/${P}/v1/fermeture-24-decembre-story-v1.png`, Buffer.from("PNG-ALICE")]])
  banc.base = {
    profiles: [{ id: "alice", plan: "business" }, { id: "bob", plan: "business" }, { id: "eve", plan: "free" }],
    teams: [{ id: "t1", owner_id: "alice" }],
    team_members: [{ team_id: "t1", user_id: "eve", role: "editor" }, { team_id: "t1", user_id: "vic", role: "viewer" }, { team_id: "t1", user_id: "ada", role: "admin" }],
    studio_projets: [{ id: P, user_id: "alice", page_id: null, usage: "fermeture", source_type: "page", source_cle: "fermeture-x", revision_source: 2, modele_id: "encadree-fermeture", modele_version: 1, identite: ID, faits_origine: { ...FAITS }, faits: { ...FAITS }, conflits: [], alertes: [], retouches: {}, version: 1, etat: "pret" }],
    studio_exports: [{ id: "e1", projet_id: P, user_id: "alice", version: 1, format: "story", ecran: 1, statut: "pret", chemin: `alice/${P}/v1/fermeture-24-decembre-story-v1.png`, fichier: "fermeture-24-decembre-story-v1.png", tentatives: 1 }],
    studio_supports: [{ projet_id: P, support: "story", user_id: "alice", statut: "a_faire", historique: [] }],
  }
})

describe("Studio — ce qui peut sortir (P0.1, P0.2)", () => {
  const pack = () => toutTelecharger(new Request(`https://qrowg.test/api/studio/pack?projet=${P}`) as any)
  it("date à confirmer, alcool non relu, retrait à trancher : ni fichier, ni .zip (409, la phrase dit quoi faire)", async () => {
    banc.session = ALICE
    for (const etat of [{ a_confirmer: ["date"], etat: "a_confirmer" }, { alcool: true, relu_version: null, etat: "a_relire" }, { etat: "source_annulee" }]) {
      Object.assign(banc.base.studio_projets[0], { a_confirmer: [], alcool: false, relu_version: null }, etat)
      const r = await telecharger(url(`projet=${P}&format=story`))
      expect(r.status).toBe(409)
      expect((await r.json()).error).toMatch(/d'abord|relisez/)
      expect((await pack()).status).toBe(409)
    }
    // Relue pour CETTE version : le fichier sort.
    Object.assign(banc.base.studio_projets[0], { etat: "pret", alcool: true, relu_version: 1 })
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(200)
  })

  it("jamais un ancien rendu : la version courante seulement, même faute du nouveau", async () => {
    banc.session = ALICE
    banc.base.studio_projets[0].version = 2
    // Sans version demandée, la v1 prête n'est PAS servie à la place de la v2.
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(404)
    const r = await telecharger(url(`projet=${P}&format=story&version=1`))
    expect(r.status).toBe(409)
    expect((await r.json()).error).toBe("Le visuel a changé. Ouvrez la dernière version.")
  })

  it("« Marquer comme publié » sur une version dépassée est refusé, en disant si c'est la date ; répété, il ne fait rien", async () => {
    banc.session = ALICE
    banc.base.studio_versions = [{ projet_id: P, version: 1, user_id: "alice", faits: { ...FAITS, debut: "2026-12-23" } }]
    banc.base.studio_projets[0].version = 2
    expect(await marquerSupport(P, "story", "publie", 1)).toEqual({ ok: false, phrase: "La date a changé. Ouvrez la dernière version." })
    expect(banc.base.studio_supports[0].statut).toBe("a_faire")
    banc.base.studio_versions = [{ projet_id: P, version: 1, user_id: "alice", faits: { ...FAITS } }]
    expect(await marquerSupport(P, "story", "publie", 1)).toEqual({ ok: false, phrase: "Le visuel a changé. Ouvrez la dernière version." })
    expect(await marquerSupport(P, "story", "publie", 2)).toEqual({ ok: true })
    expect(await marquerSupport(P, "story", "publie", 2)).toEqual({ ok: true })
    expect(banc.base.studio_supports[0]).toMatchObject({ statut: "publie", version_publiee: 2 })
    expect(banc.base.studio_supports[0].historique).toHaveLength(1)
  })

  it("course : la version change ENTRE la lecture et l'écriture → la déclaration est refusée et le support repasse « à relire »", async () => {
    banc.session = ALICE
    // Pendant que « Marquer comme publié » écrit, la page corrige la date : version 2.
    banc.avantMaj = { table: "studio_supports", faire: () => { Object.assign(banc.base.studio_projets[0], { version: 2, faits: { ...FAITS, debut: "2026-12-26" } }) } }
    expect(await marquerSupport(P, "story", "publie", 1)).toEqual({ ok: false, phrase: "La date a changé. Ouvrez la dernière version." })
    expect(banc.base.studio_supports[0]).toMatchObject({ statut: "publie", version_publiee: 1, a_relire: true })
  })

  it("course : deux déclarations simultanées — la seconde ne réécrit pas la ligne que la première vient de changer", async () => {
    banc.session = ALICE
    banc.avantMaj = { table: "studio_supports", faire: () => { Object.assign(banc.base.studio_supports[0], { statut: "ecarte", historique: [{ statut: "ecarte" }] }) } }
    expect(await marquerSupport(P, "story", "publie", 1)).toMatchObject({ ok: false, phrase: expect.stringMatching(/Une autre déclaration/) })
    expect(banc.base.studio_supports[0]).toMatchObject({ statut: "ecarte", historique: [{ statut: "ecarte" }] })
  })
})

describe("Studio — cloisonnement", () => {
  it("tout télécharger : un .zip des fichiers prêts de la version, avec la légende ; cloisonné comme un fichier", async () => {
    const pack = () => toutTelecharger(new Request(`https://qrowg.test/api/studio/pack?projet=${P}`) as any)
    expect((await pack()).status).toBe(401)
    banc.session = BOB
    expect((await pack()).status).toBe(404)
    for (const qui of [ALICE, EVE]) {
      banc.session = qui
      const r = await pack()
      expect(r.status).toBe(200)
      expect(r.headers.get("content-type")).toBe("application/zip")
      expect(r.headers.get("content-disposition")).toMatch(/attachment; filename="[a-z0-9-]+-v1\.zip"/)
      const JSZip = (await import("jszip")).default
      const z = await JSZip.loadAsync(Buffer.from(await r.arrayBuffer()))
      expect(Object.keys(z.files).sort()).toEqual(["fermeture-24-decembre-story-v1.png", "legende-instagram.txt"])
      expect(await z.file("fermeture-24-decembre-story-v1.png")!.async("string")).toBe("PNG-ALICE")
      expect(await z.file("legende-instagram.txt")!.async("string")).toMatch(/24/)
    }
    // Mesure : le .zip compte un fichier récupéré par support (voie « pack »), une fois ; « À faire » se lit dans l'origine.
    expect(banc.base.studio_evenements.filter((x: any) => x.nom === "fichier_recupere").map((x: any) => [x.cle, x.origine]))
      .toEqual([[`fichier:${P}:story:1:pack`, "pack"]])
    expect((await toutTelecharger(new Request(`https://qrowg.test/api/studio/pack?projet=${P}&depuis=afaire`) as any)).status).toBe(200)
    expect(banc.base.studio_evenements.filter((x: any) => x.nom === "fichier_recupere").at(-1)).toMatchObject({ origine: "pack_afaire", format: "story" })
    // Une version sans fichier prêt : rien à emballer.
    banc.base.studio_projets[0].version = 2
    expect((await pack()).status).toBe(404)
  })

  it("sans session : 401 au téléchargement, refus aux actions", async () => {
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(401)
    expect(await genererExport(P, "post")).toMatchObject({ ok: false })
  })

  it("le propriétaire télécharge son fichier privé, avec un nom lisible", async () => {
    banc.session = ALICE
    const r = await telecharger(url(`projet=${P}&format=story`))
    expect(r.status).toBe(200)
    expect(r.headers.get("content-disposition")).toContain("fermeture-24-decembre-story-v1.png")
    expect(r.headers.get("cache-control")).toContain("private")
    expect(Buffer.from(await r.arrayBuffer()).toString()).toBe("PNG-ALICE")
  })

  it("un autre espace : 404 au téléchargement, et aucune action ne lit, rend ou écrit", async () => {
    banc.session = BOB
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(404)
    expect(await genererExport(P, "post")).toMatchObject({ ok: false })
    expect(await enregistrerProjet(P, 1, { faits: { message: "piraté" } })).toMatchObject({ ok: false })
    expect(await marquerSupport(P, "story", "publie")).toMatchObject({ ok: false })
    expect(await dupliquerProjet(P)).toMatchObject({ ok: false })
    expect(banc.rendus).toBe(0)
    expect(banc.base.studio_projets[0].faits.message).toBe("")
    expect(banc.base.studio_projets).toHaveLength(1)
    expect(banc.base.studio_supports[0].statut).toBe("a_faire")
  })

  it("mesure : le premier téléchargement d'une version compte UN pack récupéré, au compte propriétaire, sans contenu", async () => {
    banc.session = EVE
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(200)
    banc.session = ALICE
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(200)
    expect(banc.base.studio_evenements.filter((x: any) => x.nom === "pack_recupere")).toEqual([expect.objectContaining({ nom: "pack_recupere", cle: `recup:${P}:1`, user_id: "alice", projet_id: P, format: "story" })])
    // v480 : le fichier récupéré, par support et version ; la feuille de partage compte à part (signal technique).
    expect((await telecharger(url(`projet=${P}&format=story&via=partage`))).status).toBe(200)
    const fichiers = banc.base.studio_evenements.filter((x: any) => x.nom === "fichier_recupere")
    expect(fichiers.map((x: any) => [x.cle, x.origine, x.user_id])).toEqual([[`fichier:${P}:story:1:telechargement`, "telechargement", "alice"], [`fichier:${P}:story:1:partage`, "partage", "alice"]])
    expect(JSON.stringify(banc.base.studio_evenements)).not.toMatch(/Red Fish|Fermeture|"2026-12-24"/) // la date du fait, pas l'horodatage du jour
    banc.session = BOB
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(404)
    expect(banc.base.studio_evenements).toHaveLength(3)
  })

  it("D4 : le fichier pris d'avance n'est pas compté ; le partage parti de lui l'est, sans renvoyer le fichier", async () => {
    banc.session = ALICE
    const avance = await telecharger(url(`projet=${P}&format=story&precharge=1`))
    expect(avance.status).toBe(200)
    expect(Buffer.from(await avance.arrayBuffer()).toString()).toBe("PNG-ALICE")
    expect(banc.base.studio_evenements ?? [], "préchargé : ni pack, ni fichier récupéré").toHaveLength(0)
    expect(banc.base.studio_exports[0].telecharge_le, "ni « téléchargé le »").toBeUndefined()
    const note = await telecharger(url(`projet=${P}&format=story&via=partage&noter=1`))
    expect(note.status).toBe(204)
    expect(banc.base.studio_evenements.filter((x: any) => x.nom === "fichier_recupere").map((x: any) => x.origine)).toEqual(["partage"])
    // Le cloisonnement ne change pas : un autre espace n'obtient ni le fichier, ni la note.
    banc.session = BOB
    expect((await telecharger(url(`projet=${P}&format=story&precharge=1`))).status).toBe(404)
    expect((await telecharger(url(`projet=${P}&format=story&noter=1`))).status).toBe(404)
  })

  it("J3 : une préparation groupée ne recharge la page qu'une fois, à la fin — et seulement pour qui a accès", async () => {
    banc.session = ALICE
    cache.revalidatePath.mockClear()
    expect(await genererExport(P, "post")).toMatchObject({ ok: true })
    expect(cache.revalidatePath, "un fichier seul : rechargé comme avant").toHaveBeenCalledTimes(1)
    cache.revalidatePath.mockClear()
    for (const f of ["story", "post", "a4"]) expect(await genererExport(P, f, true, 1, false, false)).toMatchObject({ ok: true })
    expect(cache.revalidatePath, "dans le lot : aucun rechargement").not.toHaveBeenCalled()
    expect(await fichiersPrepares(P)).toEqual({ ok: true })
    expect(cache.revalidatePath).toHaveBeenCalledTimes(1)
    expect(cache.revalidatePath).toHaveBeenCalledWith(`/dashboard/studio/${P}`)
    cache.revalidatePath.mockClear()
    banc.session = BOB
    expect(await fichiersPrepares(P)).toMatchObject({ ok: false })
    expect(cache.revalidatePath).not.toHaveBeenCalled()
  })

  it("préparation automatique (v524) : son propre plafond, qui ne mange pas celui des demandes du gérant", async () => {
    banc.session = ALICE
    expect(await genererExport(P, "post")).toMatchObject({ ok: true, export: { statut: "pret" } })
    // Quarante préparations automatiques dans l'heure, pas une de plus.
    for (let i = 0; i < 40; i++) expect(await genererExport(P, "post", false, 1, true), `auto ${i + 1}`).toMatchObject({ ok: true })
    expect(await genererExport(P, "post", false, 1, true)).toMatchObject({ ok: false, phrase: expect.stringMatching(/Beaucoup de demandes/) })
    // Le gérant, lui, peut toujours demander son fichier.
    expect(await genererExport(P, "post")).toMatchObject({ ok: true, export: { statut: "pret" } })
    // Un « auto » qui n'est pas exactement vrai compte comme une demande ordinaire.
    expect(await genererExport(P, "post", false, 1, "oui" as unknown as boolean)).toMatchObject({ ok: true })
  })

  it("un membre editor de l'équipe travaille dans le Studio du propriétaire", async () => {
    banc.session = EVE
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(200)
    const r = await genererExport(P, "post")
    expect(r).toMatchObject({ ok: true, export: { statut: "pret" } })
    expect(await marquerSupport(P, "story", "publie")).toEqual({ ok: true })
    expect(banc.base.studio_supports[0]).toMatchObject({ statut: "publie", version_publiee: 1 })
  })

  it("v530 — les papiers de l'affiche : A5, A3 et chevalet se tirent de l'A4 à la demande, se téléchargent, et ne comptent pas parmi les formats", async () => {
    banc.session = ALICE
    for (const [papier, suffixe] of [["a5", "affiche-a5"], ["a3", "affiche-a3"], ["chevalet", "chevalet-de-table"], ["imp_a5", "imprimeur-a5"], ["imp_a4", "imprimeur-a4"], ["imp_a3", "imprimeur-a3"]] as const) {
      // Jamais par la préparation automatique : un papier est un geste du gérant.
      expect(await genererExport(P, papier, false, 1, true), papier).toMatchObject({ ok: false, phrase: "Format inconnu." })
      const r = await genererExport(P, papier)
      expect(r, papier).toMatchObject({ ok: true, export: { format: papier, statut: "pret", fichier: `fermeture-24-decembre-${suffixe}-v1.pdf` } })
      // La scène rendue est celle de l'affiche A4, posée sur ce papier.
      expect(banc.papiers.at(-1)).toBe(`a4:${papier}`)
      const t = await telecharger(url(`projet=${P}&format=${papier}`))
      expect(t.status, papier).toBe(200)
      expect(t.headers.get("content-type")).toBe("application/pdf")
      expect(t.headers.get("content-disposition")).toContain(`${suffixe}-v1.pdf`)
    }
    // Une seconde demande retrouve le fichier : rien n'est rendu deux fois.
    const avant = banc.rendus
    expect(await genererExport(P, "a5")).toMatchObject({ ok: true, export: { statut: "pret" } })
    expect(banc.rendus).toBe(avant)
    // Un nom qui n'est ni un format ni un papier est refusé, à l'action comme à la route.
    expect(await genererExport(P, "a2")).toMatchObject({ ok: false, phrase: "Format inconnu." })
    expect((await telecharger(url(`projet=${P}&format=a2`))).status).toBe(400)
    // Un autre espace n'en tire rien.
    banc.session = BOB
    expect(await genererExport(P, "chevalet")).toMatchObject({ ok: false })
    expect((await telecharger(url(`projet=${P}&format=a5`))).status).toBe(404)
  })

  it("propriétaire revenu sous Multi-sites : son équipe ne touche plus à rien (l'équipe est une fonction du plan)", async () => {
    banc.base.profiles[0].plan = "pro"
    for (const membre of [EVE, ADA]) {
      banc.session = membre
      expect(await marquerSupport(P, "story", "publie"), membre.id).toMatchObject({ ok: false })
      expect(await enregistrerPreferences({ envoiAuto: true }), membre.id).toMatchObject({ ok: false })
    }
    expect(banc.base.studio_supports[0].statut).toBe("a_faire")
    // …le propriétaire, lui, garde la main sur ce qui ne dépend pas de la formule.
    banc.session = ALICE
    expect(await marquerSupport(P, "story", "publie")).toEqual({ ok: true })
  })

  it("formule passée sous Établissement : consultation et téléchargement gardés, plus aucune génération", async () => {
    banc.base.profiles[0].plan = "starter"
    banc.session = ALICE
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(200)
    expect(await genererExport(P, "post")).toMatchObject({ ok: false, phrase: expect.stringMatching(/Établissement/) })
    expect(await enregistrerPreferences({ envoiAuto: true })).toMatchObject({ ok: false })
    expect(banc.rendus).toBe(0)
  })

  it("J2 (éditeur) : deux fichiers dans une action, rendus et rangés ; jamais plus de deux, jamais un papier, jamais pour un autre espace", async () => {
    banc.session = ALICE
    const avant = banc.rendus
    const r = await genererDesExports(P, [{ format: "post", ecran: 1 }, { format: "a4", ecran: 1 }])
    expect(r).toMatchObject({ ok: true, exports: [{ format: "post", statut: "pret" }, { format: "a4", statut: "pret" }] })
    // Un fichier déjà prêt n'est pas refait : au moins un rendu, au plus deux.
    const apres = banc.rendus
    expect(apres - avant).toBeGreaterThanOrEqual(1)
    expect(apres - avant).toBeLessThanOrEqual(2)
    expect(await genererDesExports(P, [{ format: "post", ecran: 1 }, { format: "a4", ecran: 1 }, { format: "story", ecran: 1 }])).toMatchObject({ ok: false })
    expect(await genererDesExports(P, [{ format: "a5", ecran: 1 }])).toMatchObject({ ok: false, phrase: "Format inconnu." })
    expect(await genererDesExports(P, [{ format: "post", ecran: 0 }])).toMatchObject({ ok: false, phrase: "Écran inconnu." })
    banc.session = BOB
    expect(await genererDesExports(P, [{ format: "post", ecran: 1 }])).toMatchObject({ ok: false })
    expect(banc.rendus, "aucun rendu refusé ne part").toBe(apres)
  })

  it("J10 : sans formule, aucune action ne crée de version (elle resterait sans fichiers) ; les fichiers d'avant restent téléchargeables", async () => {
    banc.base.profiles[0].plan = "starter"
    banc.session = ALICE
    const avant = banc.base.studio_projets[0].version
    for (const [nom, r] of [
      ["trancherConflit", await trancherConflit(P, avant, "message", "studio")],
      ["confirmerLaDate", await confirmerLaDate(P, avant)],
      ["attesterPhoto", await attesterPhoto(P, avant, "sans")],
      ["enregistrerProjet", await enregistrerProjet(P, avant, { faits: { message: "x" } })],
    ] as const) expect(r, nom).toMatchObject({ ok: false, phrase: expect.stringMatching(/Établissement/) })
    expect(banc.base.studio_projets[0].version).toBe(avant)
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(200)
  })

  it("annonce retirée de la page ou mise de côté : aucun fichier ne se prépare, même un à un", async () => {
    banc.session = ALICE
    banc.base.studio_projets[0].etat = "source_annulee"
    expect(await genererExport(P, "post")).toMatchObject({ ok: false, phrase: expect.stringMatching(/plus sur votre page/) })
    banc.base.studio_projets[0].etat = "ecarte"
    expect(await genererExport(P, "post")).toMatchObject({ ok: false, phrase: expect.stringMatching(/mise de côté/) })
    expect(banc.rendus).toBe(0)
  })

  it("J4 : un enregistrement lit la formule une fois (propriétaire comme membre) et les supports une fois", async () => {
    for (const [qui, version] of [[ALICE, 1], [EVE, 2]] as const) {
      banc.session = qui
      banc.lectures = []
      const r = await enregistrerProjet(P, version, { faits: { message: `Texte ${version}` } })
      expect(r).toMatchObject({ ok: true, projet: { version: version + 1 } })
      const fois = (t: string) => banc.lectures!.filter(x => x === t).length
      expect(fois("profiles")).toBe(1)
      expect(fois("studio_supports")).toBe(1)
      expect(fois("studio_projets")).toBe(1)
    }
    banc.lectures = null
  })

  it("deux onglets : le second reçoit la version distante, rien n'est écrasé", async () => {
    banc.session = ALICE
    const a = await enregistrerProjet(P, 1, { faits: { message: "Onglet A" } })
    expect(a).toMatchObject({ ok: true, projet: { version: 2 } })
    const b = await enregistrerProjet(P, 1, { faits: { message: "Onglet B" } })
    expect(b).toMatchObject({ ok: false, conflit: { version: 2, faits: { message: "Onglet A" } } })
    expect(banc.base.studio_projets[0].faits.message).toBe("Onglet A")
  })

  it("entrées refusées : champ inconnu, date invalide, retouche hors modèle, format inconnu", async () => {
    banc.session = ALICE
    expect(await enregistrerProjet(P, 1, { faits: { inconnu: "x" } })).toMatchObject({ ok: false })
    expect(await enregistrerProjet(P, 1, { faits: { debut: "24/12" } })).toMatchObject({ ok: false })
    expect(await enregistrerProjet(P, 1, { retouches: { story: { element_fantome: { dx: 0.1 } } } })).toMatchObject({ ok: false })
    expect(await genererExport(P, "reel")).toMatchObject({ ok: false })
    expect((await telecharger(url(`projet=${P}&format=../../etc`))).status).toBe(400)
    expect(banc.base.studio_projets[0].version).toBe(1)
  })

  it("préférences : seule l'adresse de connexion est confirmée d'office", async () => {
    banc.session = ALICE
    expect(await enregistrerPreferences({ destinataire: "alice@resto.test" })).toEqual({ ok: true, destinataireConfirme: true })
    // Une autre adresse attend son lien signé ; envois coupés (pas de STUDIO_ENVOI) : le lien ne part pas.
    vi.stubEnv("STUDIO_SECRET", "secret-du-banc"); vi.stubEnv("STUDIO_ENVOI", "")
    expect(await enregistrerPreferences({ destinataire: "quelquun@ailleurs.test" })).toEqual({ ok: true, destinataireConfirme: false, confirmation: "coupee" })
    expect(await renvoyerConfirmation()).toEqual({ ok: true, confirmation: "coupee" })
    vi.stubEnv("STUDIO_SECRET", ""); vi.stubEnv("CRON_SECRET", "")
    expect(await renvoyerConfirmation(), "sans secret serveur, aucun lien n'est signé").toEqual({ ok: true, confirmation: "sans_secret" })
    vi.unstubAllEnvs()
    expect(await enregistrerPreferences({ destinataire: "pas-une-adresse" })).toMatchObject({ ok: false })
  })

  it("préférences : la casse ne change pas le destinataire ; un compte Instagram trop long est refusé, jamais tronqué", async () => {
    banc.session = ALICE
    expect(await enregistrerPreferences({ destinataire: "alice@resto.test" })).toEqual({ ok: true, destinataireConfirme: true })
    // Une adresse TIERCE, déjà confirmée par son lien : changer sa casse ne la remet pas en attente.
    Object.assign(banc.base.studio_preferences[0], { destinataire: "gerant@ailleurs.test", destinataire_confirme_le: "2026-12-01T00:00:00Z" })
    expect(await enregistrerPreferences({ destinataire: "Gerant@Ailleurs.test" }), "même adresse : la confirmation reste").toEqual({ ok: true, destinataireConfirme: true })
    expect(banc.base.studio_preferences[0].destinataire_confirme_le).toBe("2026-12-01T00:00:00Z")
    expect(await enregistrerPreferences({ instagram: "@" + "a".repeat(35) })).toMatchObject({ ok: false })
    expect(await enregistrerPreferences({ instagram: "@the.red.fish" })).toMatchObject({ ok: true })
  })
})

describe("Studio — rôles d'équipe (relecture sécurité du 8 décembre)", () => {
  it("un LECTEUR voit, mais n'écrit, ne rend, ne prépare et n'envoie rien", async () => {
    banc.session = VIC
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(200)
    const role = { ok: false, phrase: expect.stringMatching(/consulter le Studio, pas de le modifier/) }
    expect(await genererExport(P, "post")).toEqual(role)
    expect(await enregistrerProjet(P, 1, { faits: { message: "lecteur" } })).toEqual(role)
    expect(await marquerSupport(P, "story", "publie")).toEqual(role)
    expect(await dupliquerProjet(P)).toEqual(role)
    expect(await enregistrerPreferences({ modes: { fermeture: "auto" } })).toEqual(role)
    expect(await creerManuellement("plat", "encadree-plat", { titre: "x" })).toEqual(role)
    expect(banc.rendus).toBe(0)
    expect(banc.base.studio_projets).toHaveLength(1)
    expect(banc.base.studio_projets[0].faits.message).toBe("")
  })

  it("un ÉDITEUR règle les modes, pas l'envoi (destinataire, envoi automatique, mention sanitaire)", async () => {
    banc.session = EVE
    expect(await enregistrerPreferences({ modes: { fermeture: "auto" } })).toMatchObject({ ok: true })
    const reglages = { ok: false, phrase: expect.stringMatching(/propriétaire du compte ou un administrateur/) }
    expect(await enregistrerPreferences({ destinataire: "eve@resto.test" }), "se désigner destinataire des récaps").toEqual(reglages)
    expect(await enregistrerPreferences({ envoiAuto: true })).toEqual(reglages)
    // P0.1 : la mention sanitaire n'est plus un réglage ; le vieux champ est ignoré, par tous.
    expect(await enregistrerPreferences({ mentionAlcool: false })).toMatchObject({ ok: true })
    expect(banc.base.studio_preferences[0].mention_alcool).toBeUndefined()
    expect(banc.base.studio_preferences[0].destinataire ?? null).toBeNull()
    expect(await renvoyerConfirmation()).toEqual(reglages)
  })

  it("un ADMIN règle l'envoi, mais sa propre adresse n'est pas confirmée d'office (seule celle du propriétaire l'est)", async () => {
    banc.session = ADA
    expect(await enregistrerPreferences({ destinataire: "ada@resto.test" })).toMatchObject({ ok: true, destinataireConfirme: false })
    banc.session = ALICE
    expect(await enregistrerPreferences({ destinataire: "alice@resto.test" })).toMatchObject({ ok: true, destinataireConfirme: true })
  })

  it("toute écriture passe par le serveur, après le contrôle du rôle (aucune par le client du navigateur)", async () => {
    const src = (await import("node:fs")).readFileSync(new URL("./actions.ts", import.meta.url), "utf8")
    expect(src.match(/e\.supabase\.from\("studio_[a-z]+"\)\.(update|insert|upsert|delete)/g) ?? []).toEqual([])
  })
})

describe("Studio — décisions du gérant sur une soirée (étape 2)", () => {
  const S = "22222222-2222-4222-8222-222222222222"
  const SOIREE = { surtitre: "Soirée", titre: "Happy hour cocktails", date: "2026-12-27", heure: "21h", description: "", prix: "", lieu: "", statut: "prevue", date_initiale: "", message: "", mention: "", nom: "The Red Fish", adresse: "", instagram: "" }
  const soiree = (o: Record<string, any> = {}) => ({ id: S, user_id: "alice", page_id: null, usage: "soiree", source_type: "page", source_cle: "p:soiree-x", revision_source: 2, modele_id: "encadree-soiree", modele_version: 1, identite: ID, faits_origine: { ...SOIREE }, faits: { ...SOIREE }, conflits: [], alertes: [], retouches: {}, version: 1, etat: "pret", a_confirmer: [], alcool: false, relu_version: null, ...o })

  it("P2.2 : « Prévoir pour… » pose le jour de la story d'annonce, borné à la soirée ; un autre espace est refusé", async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-11T10:00:00Z"))
    try {
      banc.session = ALICE
      banc.base.studio_projets.push(soiree())
      banc.base.studio_supports = (banc.base.studio_supports ?? []).filter((x: any) => x.projet_id !== S)
      expect(await prevoirLaStory(S, "2026-12-24")).toEqual({ ok: true })
      const story = () => banc.base.studio_supports.find((x: any) => x.projet_id === S && x.support === "story")!
      expect(story()).toMatchObject({ statut: "a_faire", echeance: "2026-12-24" })
      expect(await prevoirLaStory(S, "2026-12-28")).toMatchObject({ ok: false, phrase: expect.stringMatching(/avant la soirée/) })
      expect(await prevoirLaStory(S, "2026-12-10")).toMatchObject({ ok: false, phrase: expect.stringMatching(/passé/) })
      expect(await prevoirLaStory(S, "pas une date")).toMatchObject({ ok: false })
      expect(story().echeance).toBe("2026-12-24")
      // Changer, puis retirer.
      expect(await prevoirLaStory(S, "2026-12-11")).toEqual({ ok: true })
      expect(await prevoirLaStory(S, null)).toEqual({ ok: true })
      expect(story().echeance).toBeNull()
      banc.session = BOB
      expect(await prevoirLaStory(S, "2026-12-24")).toMatchObject({ ok: false })
    } finally { vi.useRealTimers() }
  })

  it("P0.1 : une correction qui parle de vin est repérée (mention posée, relecture) ; la mention ne se vide pas ; le gérant peut déclarer l'alcool", async () => {
    banc.session = ALICE
    banc.base.studio_projets.push(soiree({ faits: { ...SOIREE, titre: "Quiz musical" } }))
    const ligne = () => banc.base.studio_projets.find((x: any) => x.id === S)!
    const r = await enregistrerProjet(S, 1, { faits: { description: "Un verre de vin offert" } })
    expect(r).toMatchObject({ ok: true, projet: { alcool: true, etat: "a_relire", version: 2, faits: { mention: expect.stringMatching(/abus d'alcool/) } } })
    expect(await enregistrerProjet(S, 2, { faits: { mention: "" } })).toEqual({ ok: false, phrase: "La mention sanitaire est obligatoire sur une annonce qui parle d'alcool." })
    expect(ligne().faits.mention).toMatch(/abus d'alcool/)
    // Déclaration sur une soirée que le repérage a manquée.
    ligne().alcool = false; ligne().faits = { ...SOIREE, titre: "Soirée Fred", mention: "" }
    expect(await declarerAlcool(S, 2)).toMatchObject({ ok: true, projet: { alcool: true, etat: "a_relire", version: 3, faits: { mention: expect.stringMatching(/abus/) } } })
    // Un étranger ne déclare rien.
    banc.session = BOB
    expect(await declarerAlcool(S, 3)).toMatchObject({ ok: false })
  })
  const ligne = () => banc.base.studio_projets.find(p => p.id === S)!
  const rappel = () => banc.base.studio_supports.find(x => x.projet_id === S && x.support === "rappel")!
  beforeEach(() => {
    banc.base.studio_supports.push(
      { projet_id: S, support: "post", user_id: "alice", statut: "a_faire", historique: [] },
      { projet_id: S, support: "rappel", user_id: "alice", statut: "a_faire", historique: [], echeance: null },
    )
  })

  it("date à confirmer : impossible de déclarer publié ; confirmée, le rappel prend son échéance", async () => {
    banc.base.studio_projets.push(soiree({ a_confirmer: ["date"], etat: "a_confirmer" }))
    banc.session = ALICE
    expect(await marquerSupport(S, "post", "publie")).toMatchObject({ ok: false, phrase: expect.stringMatching(/Confirmez/) })
    const r = await confirmerLaDate(S, 1)
    expect(r).toMatchObject({ ok: true, projet: { a_confirmer: [], etat: "pret", version: 2 } })
    expect(rappel().echeance).toBe("2026-12-27")
    expect(await marquerSupport(S, "post", "publie")).toEqual({ ok: true })
    // v480 : la confirmation et la DÉCLARATION se mesurent, sans contenu.
    const evts = banc.base.studio_evenements.map((x: any) => [x.nom, x.cle, x.origine, x.format ?? null])
    expect(evts).toEqual([["date_confirmee", `confirme:${S}:2`, "bouton", null], ["publication_declaree", `declare:${S}:post:2`, "premiere", "post"]])
    // Sans l'horodatage de la mesure : du 20 au 29 décembre 2026, il contient lui-même « 2026-12-2 » (vu le 20 déc.).
    expect(JSON.stringify(banc.base.studio_evenements.map(({ cree_le: _, ...reste }: any) => reste))).not.toMatch(/titre|2026-12-2|Red Fish/)
    // Une date corrigée après confirmation : comptée comme correction.
    const p2 = banc.base.studio_projets.find((x: any) => x.id === S)
    const r2 = await enregistrerProjet(S, p2!.version, { faits: { heure: "22:30" } })
    expect(r2).toMatchObject({ ok: true })
    expect(banc.base.studio_evenements.at(-1)).toMatchObject({ nom: "date_corrigee", projet_id: S })
  })

  it("recette : HEURE seule à confirmer (date sûre) — un geste la confirme, sans exiger de date retapée", async () => {
    banc.base.studio_projets.push(soiree({ a_confirmer: ["heure"], etat: "a_confirmer" }))
    banc.session = ALICE
    expect(await marquerSupport(S, "post", "publie")).toMatchObject({ ok: false })
    expect(await confirmerLaDate(S, 1)).toMatchObject({ ok: true, projet: { a_confirmer: [], etat: "pret", version: 2 } })
    expect(await marquerSupport(S, "post", "publie")).toEqual({ ok: true })
  })

  it("date et heure lues : un geste confirme les deux ; une heure TAPÉE par le gérant est confirmée par lui", async () => {
    banc.base.studio_projets.push(soiree({ a_confirmer: ["date", "heure"], etat: "a_confirmer" }))
    banc.session = ALICE
    expect(await marquerSupport(S, "post", "publie")).toMatchObject({ ok: false, phrase: expect.stringMatching(/la date et l'heure/) })
    expect(await confirmerLaDate(S, 1)).toMatchObject({ ok: true, projet: { a_confirmer: [], etat: "pret", version: 2 } })
    ligne().a_confirmer = ["heure"]; ligne().etat = "a_confirmer"
    expect(await enregistrerProjet(S, 2, { faits: { heure: "22h30" } })).toMatchObject({ ok: true, projet: { a_confirmer: [], faits: { heure: "22h30" } } })
  })

  it("alcool : relecture de LA version exigée ; une version périmée ne se confirme pas", async () => {
    banc.base.studio_projets.push(soiree({ alcool: true, etat: "a_relire", version: 3 }))
    banc.session = ALICE
    expect(await marquerSupport(S, "post", "publie")).toMatchObject({ ok: false, phrase: expect.stringMatching(/alcool/) })
    expect(await marquerRelu(S, 2)).toMatchObject({ ok: false })
    expect(await marquerRelu(S, 3)).toMatchObject({ ok: true, projet: { relu_version: 3, etat: "pret", version: 3 } })
    expect(await marquerSupport(S, "post", "publie")).toEqual({ ok: true })
  })

  it("soirée retirée : annoncer l'annulation sort le rappel de la file ; « ne rien annoncer » écarte tout", async () => {
    banc.base.studio_projets.push(soiree({ etat: "source_annulee", alertes: ["Cette annonce a été retirée de votre page. Rien n'a été envoyé."] }))
    banc.session = ALICE
    const r = await trancherLeRetrait(S, 1, { choix: "annuler" })
    expect(r).toMatchObject({ ok: true, projet: { faits: { statut: "annulee" }, version: 2, alertes: [] } })
    expect(rappel().statut).toBe("ecarte")
    expect(banc.base.studio_supports.find(x => x.projet_id === S && x.support === "post")!.statut).toBe("a_faire")
    ligne().etat = "source_annulee"
    expect(await trancherLeRetrait(S, 2, { choix: "ecarter" })).toMatchObject({ ok: true, projet: { etat: "ecarte" } })
    expect(banc.base.studio_supports.filter(x => x.projet_id === S).every(x => x.statut === "ecarte")).toBe(true)
  })

  it("report : la date vient du gérant, elle est validée ; une date absente est refusée", async () => {
    banc.base.studio_projets.push(soiree({ etat: "source_annulee" }))
    banc.session = ALICE
    expect(await trancherLeRetrait(S, 1, { choix: "reporter", date: "" })).toMatchObject({ ok: false })
    expect(await trancherLeRetrait(S, 1, { choix: "reporter", date: "<script>" })).toMatchObject({ ok: false })
    expect(await trancherLeRetrait(S, 1, { choix: "reporter", date: "2027-01-09" })).toMatchObject({ ok: true, projet: { faits: { statut: "reportee", date: "2027-01-09", date_initiale: "2026-12-27" } } })
    expect(rappel().echeance).toBe("2027-01-09")
  })

  it("un autre espace ne confirme, ne tranche ni ne relit rien", async () => {
    banc.base.studio_projets.push(soiree({ etat: "source_annulee", a_confirmer: ["date"], alcool: true }))
    banc.session = BOB
    expect(await confirmerLaDate(S, 1)).toMatchObject({ ok: false })
    expect(await trancherLeRetrait(S, 1, { choix: "annuler" })).toMatchObject({ ok: false })
    expect(await marquerRelu(S, 1)).toMatchObject({ ok: false })
    expect(ligne()).toMatchObject({ version: 1, etat: "source_annulee", relu_version: null })
  })
})

describe("Studio — bêta : page, photo et QR (étape 3)", () => {
  const PAGE = "22222222-2222-4222-8222-222222222222"
  const PAGE_BOB = "33333333-3333-4333-8333-333333333333"
  const STOCK = "https://base.supabase.test/storage/v1/object/public/page-assets/"
  const PHOTO = `${STOCK}alice/burger.jpg`
  const projet = () => banc.base.studio_projets.find(x => x.id === P)!

  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://base.supabase.test")
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://qrowg.test")
    banc.base.pages = [
      { id: PAGE, user_id: "alice", slug: "the-red-fish", title: "The Red Fish", status: "published", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", fontDisplay: "Playfair Display" } },
      { id: PAGE_BOB, user_id: "bob", slug: "fournil", title: "Fournil", status: "published", theme: { bg: "#F7F1E6", text: "#3B2A1E", primary: "#9C4A1A", fontDisplay: "DM Sans" } },
    ]
    banc.base.blocks = [
      { id: "b1", page_id: PAGE, type: "profile", content: { name: "The Red Fish", avatar: `${STOCK}alice/logo.png` }, is_visible: true, position: 0 },
      { id: "b2", page_id: PAGE, type: "gallery", content: { images: [{ src: PHOTO }, { src: "https://ailleurs.test/x.jpg" }] }, is_visible: true, position: 1 },
      { id: "b3", page_id: PAGE_BOB, type: "profile", content: { name: "Fournil des Halles", avatar: `${STOCK}bob/pain.jpg` }, is_visible: true, position: 0 },
    ]
    banc.base.qr_codes = [
      { short_code: "pause1", status: "paused", page_id: PAGE, user_id: "alice", created_at: "1" },
      { short_code: "tableRF", status: "active", page_id: PAGE, user_id: "alice", created_at: "2" },
    ]
    projet().page_id = PAGE
  })

  it("photo : seulement une photo PUBLIÉE sur la page du projet, sur le stockage QRowg", async () => {
    banc.session = ALICE
    projet().modele_id = "encadree-fermeture"
    expect(await choisirPhotoEtQr(P, 1, { photo: "https://ailleurs.test/x.jpg" })).toMatchObject({ ok: false })
    expect(await choisirPhotoEtQr(P, 1, { photo: `${STOCK}bob/pain.jpg` })).toMatchObject({ ok: false })
    // P0.1 : sans attestation de droits, la photo n'entre pas.
    expect(await choisirPhotoEtQr(P, 1, { photo: PHOTO })).toMatchObject({ ok: false, phrase: expect.stringMatching(/droits/) })
    expect(await choisirPhotoEtQr(P, 1, { photo: PHOTO, attestation: true })).toMatchObject({ ok: true, projet: { version: 2, faits: { photo: PHOTO, photo_droits: PHOTO } } })
    // Reprendre la même photo ne redemande rien ; la retirer efface l'attestation.
    expect(await choisirPhotoEtQr(P, 2, { photo: "" })).toMatchObject({ ok: true, projet: { faits: { photo: "" } } })
    expect(projet().faits.photo_droits).toBeUndefined()
  })

  it("brouillon séparé (D1-B) : une photo ajoutée au brouillon, pas encore publiée, n'entre pas", async () => {
    banc.session = ALICE
    projet().modele_id = "encadree-fermeture"
    const NOUVELLE = `${STOCK}alice/terrasse.jpg`
    // En ligne : la galerie sans la nouvelle photo. Dans le brouillon : avec.
    const enLigne = structuredClone(banc.base.blocks.filter(b => b.page_id === PAGE))
    banc.base.pages[0].version_publiee = { title: "The Red Fish", theme: banc.base.pages[0].theme, blocks: enLigne }
    banc.base.blocks.find(b => b.id === "b2")!.content.images.push({ src: NOUVELLE })
    expect(await choisirPhotoEtQr(P, 1, { photo: NOUVELLE, attestation: true })).toMatchObject({ ok: false, phrase: expect.stringMatching(/pas publiée/) })
    expect(await choisirPhotoEtQr(P, 1, { photo: PHOTO, attestation: true })).toMatchObject({ ok: true })
  })

  it("photo importée (v521) : acceptée dans le dossier du propriétaire ou du membre connecté, avec attestation — jamais ailleurs", async () => {
    banc.session = ALICE
    projet().modele_id = "encadree-fermeture"
    const IMPORT = `${STOCK}alice/studio-1797346800000-k3j9x2ab.jpg`
    banc.fichiers.set("alice/studio-1797346800000-k3j9x2ab.jpg", Buffer.from("JPEG"))
    banc.fichiers.set("eve/studio-1797346900000-zz81qp4m.jpg", Buffer.from("JPEG"))
    // Sans attestation, elle n'entre pas plus qu'une photo de la page.
    expect(await choisirPhotoEtQr(P, 1, { photo: IMPORT })).toMatchObject({ ok: false, phrase: expect.stringMatching(/droits/) })
    // Le dossier d'un autre compte, un autre nom de fichier, un autre format : refusés.
    for (const src of [`${STOCK}bob/studio-1797346800000-k3j9x2ab.jpg`, `${STOCK}alice/terrasse-1797346800000.jpg`, `${STOCK}alice/studio-1797346800000-k3j9x2ab.png`, `${STOCK}alice/../bob/studio-1797346800000-k3j9x2ab.jpg`, "https://ailleurs.test/alice/studio-1797346800000-k3j9x2ab.jpg"])
      expect(await choisirPhotoEtQr(P, 1, { photo: src, attestation: true }), src).toMatchObject({ ok: false })
    expect(projet().faits.photo ?? "").toBe("")
    expect(await choisirPhotoEtQr(P, 1, { photo: IMPORT, attestation: true })).toMatchObject({ ok: true, projet: { version: 2, faits: { photo: IMPORT, photo_droits: IMPORT } } })
    // Un membre de l'équipe importe dans SON dossier : accepté pour la création de l'espace.
    banc.session = EVE
    const DE_EVE = `${STOCK}eve/studio-1797346900000-zz81qp4m.jpg`
    expect(await choisirPhotoEtQr(P, 2, { photo: DE_EVE, attestation: true })).toMatchObject({ ok: true, projet: { version: 3, faits: { photo: DE_EVE, photo_droits: DE_EVE } } })
    // Le propriétaire ne peut pas pour autant désigner le dossier d'un membre qui n'est pas lui.
    banc.session = ALICE
    expect(await choisirPhotoEtQr(P, 3, { photo: `${STOCK}ada/studio-1797346900000-zz81qp4m.jpg`, attestation: true })).toMatchObject({ ok: false })
  })

  it("photo importée : une annonce sans page l'accepte ; le QR et une photo de page, eux, demandent toujours la page", async () => {
    banc.session = ALICE
    projet().modele_id = "encadree-fermeture"
    projet().page_id = null
    const IMPORT = `${STOCK}alice/studio-1797346800000-k3j9x2ab.jpg`
    banc.fichiers.set("alice/studio-1797346800000-k3j9x2ab.jpg", Buffer.from("JPEG"))
    expect(await choisirPhotoEtQr(P, 1, { photo: PHOTO, attestation: true })).toMatchObject({ ok: false, phrase: expect.stringMatching(/aucune de vos pages/) })
    expect(await choisirPhotoEtQr(P, 1, { photo: IMPORT, attestation: true, qr: true })).toMatchObject({ ok: false, phrase: expect.stringMatching(/aucune de vos pages/) })
    expect(await choisirPhotoEtQr(P, 1, { photo: IMPORT, attestation: true })).toMatchObject({ ok: true, projet: { version: 2, faits: { photo: IMPORT } } })
    expect(await choisirPhotoEtQr(P, 2, { photo: "" })).toMatchObject({ ok: true, projet: { version: 3, faits: { photo: "" } } })
    expect(projet().faits.photo_droits).toBeUndefined()
  })

  it("annuler couvre tout (v523) : revenir à l'état d'avant un changement de style et de photo, en une seule version", async () => {
    banc.session = ALICE
    projet().modele_id = "encadree-fermeture"
    const depart = { modele_id: "encadree-fermeture", faits: { ...projet().faits }, retouches: { story: { surtitre: { dy: 0.05 } } } }
    projet().retouches = depart.retouches
    expect(await choisirPhotoEtQr(P, 1, { photo: PHOTO, attestation: true, qr: true })).toMatchObject({ ok: true, projet: { version: 2 } })
    expect(await changerModeleDuProjet(P, 2, "directe-fermeture")).toMatchObject({ ok: true, projet: { version: 3, modele_id: "directe-fermeture" } })
    const avecPhoto = { modele_id: "directe-fermeture", faits: { ...projet().faits }, retouches: projet().retouches ?? {} }
    // Annuler deux fois : retour au départ — style, photo, QR, attestation et retouches.
    const r = await restaurerEtat(P, 3, depart)
    expect(r).toMatchObject({ ok: true, projet: { version: 4, modele_id: "encadree-fermeture", retouches: { story: { surtitre: { dy: 0.05 } } } } })
    expect(projet().faits.photo ?? "").toBe("")
    expect(projet().faits.qr ?? "").toBe("")
    expect(projet().faits.photo_droits).toBeUndefined()
    // Rétablir : la photo revient — mais pas sans attestation, puisqu'elle avait été effacée.
    expect(await restaurerEtat(P, 4, avecPhoto)).toMatchObject({ ok: false, phrase: expect.stringMatching(/droits/) })
    expect(await restaurerEtat(P, 4, { ...avecPhoto, attestation: true })).toMatchObject({ ok: true, projet: { version: 5, modele_id: "directe-fermeture", faits: { photo: PHOTO, photo_droits: PHOTO, qr: "https://qrowg.test/q/tableRF" } } })
  })

  it("la légende du gérant (v525) : rangée sans nouvelle version, périmée dès que l'annonce change, retirée quand il y renonce", async () => {
    banc.session = ALICE
    const faits = { ...projet().faits }
    const proposee = legende("fermeture", faits)
    const avec = faitsAvecLegende("fermeture", faits, "Fermé quelques jours, on revient vite.\n\n#fermeture")
    // Seule la légende change : même version — les fichiers prêts le restent.
    expect(await enregistrerProjet(P, 1, { faits: avec, retouches: {} })).toMatchObject({ ok: true, projet: { version: 1, faits: { legende: avec.legende, legende_source: proposee } } })
    expect(legendeFinale("fermeture", projet().faits)).toMatchObject({ texte: avec.legende, perimee: false })
    // L'annonce change : nouvelle version ; sa légende reste rangée mais ne part plus.
    expect(await enregistrerProjet(P, 1, { faits: { ...avec, message: "Retour le 5 janvier." } })).toMatchObject({ ok: true, projet: { version: 2, faits: { legende: avec.legende } } })
    const apres = legendeFinale("fermeture", projet().faits)
    expect(apres).toMatchObject({ perimee: true })
    expect(apres.texte).toMatch(/5 janvier/)
    expect(apres.texte).not.toMatch(/on revient vite/)
    // Trop longue, ou pas un texte : refus, rien n'est écrit.
    expect(await enregistrerProjet(P, 2, { faits: { ...projet().faits, legende: "x".repeat(2201) } })).toMatchObject({ ok: false, phrase: expect.stringMatching(/légende/i) })
    expect(await enregistrerProjet(P, 2, { faits: { ...projet().faits, legende: { piege: 1 } } })).toMatchObject({ ok: false })
    // Il y renonce (ou annule) : l'éditeur renvoie les faits sans légende, elle est retirée — sans nouvelle version.
    const { legende: _l, legende_source: _s, ...sans } = projet().faits
    expect(await enregistrerProjet(P, 2, { faits: sans })).toMatchObject({ ok: true, projet: { version: 2 } })
    expect(projet().faits.legende).toBeUndefined()
    expect(projet().faits.legende_source).toBeUndefined()
    // Le verrou de version tient aussi pour la légende seule ; et personne d'autre n'écrit.
    expect(await enregistrerProjet(P, 1, { faits: { ...sans, legende: "Vieil onglet." } })).toMatchObject({ ok: false, phrase: expect.stringMatching(/modifiée ailleurs/) })
    for (const qui of [BOB, VIC, null]) { banc.session = qui; expect(await enregistrerProjet(P, 2, { faits: { ...sans, legende: "Pas à moi." } })).toMatchObject({ ok: false }) }
    expect(projet().faits.legende).toBeUndefined()
  })

  it("J13 : une légende qui parle d'alcool est repérée comme le reste : nouvelle version, relecture demandée", async () => {
    banc.session = ALICE
    const faits = { ...projet().faits }
    expect(projet().alcool).toBeFalsy()
    const avec = faitsAvecLegende("fermeture", faits, "Fermé quelques jours : on rouvre avec un apéro offert !")
    const r = await enregistrerProjet(P, 1, { faits: avec, retouches: {} })
    expect(r).toMatchObject({ ok: true, projet: { version: 2, alcool: true, etat: "a_relire" } })
    expect(projet().faits.legende).toBe(avec.legende)
  })

  it("les libertés (v526) : texte libre, police du titre et accent sont rangés, bornés, et s'effacent quand l'éditeur ne les renvoie plus", async () => {
    banc.session = ALICE
    const faits = { ...projet().faits }
    const fond = couleursSures(projet().identite?.couleurs).fond
    const accent = nuancesProposees(fond)[0]
    expect(await enregistrerProjet(P, 1, { faits: { ...faits, libre: "Réouverture en fanfare", police_titre: "accent", accent: accent.toLowerCase() } }))
      .toMatchObject({ ok: true, projet: { version: 2, faits: { libre: "Réouverture en fanfare", police_titre: "accent", accent } } })
    const avec = { ...projet().faits }
    // Hors du style, pas une couleur, une adresse glissée, la couleur du fond, un texte libre trop long : refus, rien n'est écrit.
    for (const piege of [{ police_titre: "comic" }, { police_titre: "titre" }, { accent: "red" }, { accent: "url(https://piege.test/x.png)" }, { accent: fond }, { libre: "x".repeat(200) }])
      expect(await enregistrerProjet(P, 2, { faits: { ...avec, ...piege } }), JSON.stringify(piege)).toMatchObject({ ok: false })
    expect(projet().version).toBe(2)
    // Renvoyés tels quels avec un autre changement : gardés.
    expect(await enregistrerProjet(P, 2, { faits: { ...avec, message: "À très vite." } })).toMatchObject({ ok: true, projet: { version: 3, faits: { police_titre: "accent", accent } } })
    // « Annuler » : l'éditeur renvoie les faits d'avant, sans ces clés — elles s'effacent.
    expect(await enregistrerProjet(P, 3, { faits })).toMatchObject({ ok: true, projet: { version: 4 } })
    for (const k of ["police_titre", "accent"]) expect(projet().faits[k], k).toBeUndefined()
    for (const qui of [BOB, VIC, null]) { banc.session = qui; expect(await enregistrerProjet(P, 4, { faits: { ...faits, accent } })).toMatchObject({ ok: false }) }
    expect(projet().faits.accent).toBeUndefined()
  })

  it("revenir à un état : rien de ce que dit le navigateur n'est cru", async () => {
    banc.session = ALICE
    projet().modele_id = "encadree-fermeture"
    const etat = (faits: Record<string, unknown>, o: Record<string, unknown> = {}) => ({ modele_id: "encadree-fermeture", faits: { ...projet().faits, ...faits }, retouches: {}, attestation: true, ...o })
    // Une photo d'ailleurs, d'un autre espace, ou d'un dossier qui n'est pas le sien.
    for (const photo of ["https://ailleurs.test/x.jpg", `${STOCK}bob/pain.jpg`, `${STOCK}bob/studio-1797346800000-k3j9x2ab.jpg`])
      expect(await restaurerEtat(P, 1, etat({ photo })), photo).toMatchObject({ ok: false })
    // Un QR « restauré » vers une adresse piégée : c'est la destination de la page qui est écrite.
    expect(await restaurerEtat(P, 1, etat({ qr: "https://piege.test" }))).toMatchObject({ ok: true, projet: { version: 2, faits: { qr: "https://qrowg.test/q/tableRF" } } })
    // Un logo « restauré » : celui de la page, pas l'adresse reçue.
    expect(await restaurerEtat(P, 2, etat({ logo: "https://piege.test/logo.png" }))).toMatchObject({ ok: true, projet: { version: 3, faits: { logo: `${STOCK}alice/logo.png` } } })
    // Réglages hors liste, style inconnu ou d'une autre annonce, champ inventé, retouche d'un élément inconnu, texte trop long.
    expect(await restaurerEtat(P, 3, etat({ papier: "rose" }))).toMatchObject({ ok: false })
    expect(await restaurerEtat(P, 3, etat({ photo_place: "partout" }))).toMatchObject({ ok: false })
    expect(await restaurerEtat(P, 3, etat({}, { modele_id: "inconnu-fermeture" }))).toMatchObject({ ok: false })
    expect(await restaurerEtat(P, 3, etat({}, { modele_id: "encadree-soiree" }))).toMatchObject({ ok: false })
    expect(await restaurerEtat(P, 3, etat({ invente: "x" }))).toMatchObject({ ok: false })
    expect(await restaurerEtat(P, 3, etat({ surtitre: "x".repeat(500) }))).toMatchObject({ ok: false })
    expect(await restaurerEtat(P, 3, etat({}, { retouches: { story: { inconnu: { dx: 0.1 } } } }))).toMatchObject({ ok: false })
    expect(projet().version).toBe(3)
    // Une version périmée est refusée, comme pour un enregistrement.
    expect(await restaurerEtat(P, 1, etat({}))).toMatchObject({ ok: false, phrase: expect.stringMatching(/modifiée ailleurs/) })
    // Un autre espace, un lecteur, personne : rien.
    for (const qui of [BOB, VIC, null]) { banc.session = qui; expect(await restaurerEtat(P, 3, etat({}))).toMatchObject({ ok: false }) }
    expect(projet().version).toBe(3)
  })

  it("P0.1 : une photo sans attestation bloque le téléchargement ; « J'ai les droits » ou « sans photo » débloque", async () => {
    banc.session = ALICE
    projet().modele_id = "encadree-fermeture"
    projet().faits = { ...projet().faits, photo: PHOTO }
    expect(publicationPossible(projet() as any).ok).toBe(false)
    expect(await attesterPhoto(P, 1, "droits")).toMatchObject({ ok: true, projet: { version: 2, faits: { photo_droits: PHOTO } } })
    expect(publicationPossible(projet() as any).ok).toBe(true)
    projet().faits = { ...projet().faits, photo_droits: "autre" }
    expect(await attesterPhoto(P, 2, "sans")).toMatchObject({ ok: true, projet: { faits: { photo: "" } } })
    banc.session = BOB
    expect(await attesterPhoto(P, 3, "droits")).toMatchObject({ ok: false })
  })

  it("QR : le serveur pose le QR actif de la page (scans comptés), jamais une adresse du navigateur", async () => {
    banc.session = ALICE
    const r = await choisirPhotoEtQr(P, 1, { qr: true })
    expect(r).toMatchObject({ ok: true, projet: { faits: { qr: "https://qrowg.test/q/tableRF" } } })
    // Le QR actif mis en pause : la page elle-même devient la destination.
    banc.base.qr_codes[1].status = "paused"
    expect(await choisirPhotoEtQr(P, 2, { qr: true })).toMatchObject({ ok: true, projet: { faits: { qr: "https://qrowg.test/the-red-fish" } } })
    expect(await choisirPhotoEtQr(P, 3, { qr: false })).toMatchObject({ ok: true, projet: { faits: { qr: "" } } })
    // Une retouche ne peut pas glisser une adresse : « qr » n'est pas un champ éditable.
    expect(await enregistrerProjet(P, 4, { faits: { qr: "https://piege.test" } })).toMatchObject({ ok: false })
    // L'éditeur renvoie tous les faits : le QR posé par le serveur, inchangé, ne bloque pas l'enregistrement.
    expect(await enregistrerProjet(P, 4, { faits: { ...projet().faits, message: "Venez nombreux" } })).toMatchObject({ ok: true, projet: { version: 5, faits: { qr: "", message: "Venez nombreux" } } })
  })

  it("fond blanc de l'A4 : deux valeurs seulement, permis sans page rattachée, jamais par une retouche", async () => {
    banc.session = ALICE
    expect(await choisirPhotoEtQr(P, 1, { papier: "rose" as any })).toMatchObject({ ok: false })
    projet().page_id = null
    expect(await choisirPhotoEtQr(P, 1, { papier: "clair" })).toMatchObject({ ok: true, projet: { version: 2, faits: { papier: "clair" } } })
    expect(await choisirPhotoEtQr(P, 2, { papier: "" })).toMatchObject({ ok: true, projet: { faits: { papier: "" } } })
    expect(await enregistrerProjet(P, 3, { faits: { papier: "clair" } })).toMatchObject({ ok: false })
  })

  it("page non publiée : pas de QR (il mènerait à un mur)", async () => {
    banc.base.pages[0].status = "draft"
    banc.session = ALICE
    expect(await choisirPhotoEtQr(P, 1, { qr: true })).toMatchObject({ ok: false, phrase: expect.stringMatching(/Publiez/) })
  })

  it("création à la main : identité de LA page choisie ; une page d'un autre espace est refusée", async () => {
    banc.session = ALICE
    expect(await creerManuellement("cocktail", "directe-cocktail", { surtitre: "Nouveauté", titre: "Spritz rouge", nom: "" }, { pageId: PAGE, qr: true, photo: PHOTO })).toMatchObject({ ok: false, phrase: expect.stringMatching(/droits/) })
    const r = await creerManuellement("cocktail", "directe-cocktail", { surtitre: "Nouveauté", titre: "Spritz rouge", nom: "" }, { pageId: PAGE, qr: true, photo: PHOTO, attestation: true })
    expect(r).toMatchObject({ ok: true })
    const cree = banc.base.studio_projets.find(x => x.id === (r as any).id)!
    expect(cree).toMatchObject({ page_id: PAGE, usage: "cocktail", alcool: true, faits: { nom: "The Red Fish", photo: PHOTO, qr: "https://qrowg.test/q/tableRF", mention: expect.stringMatching(/modération/) } })
    expect(cree.identite.couleurs.fond).toBe("#0B0B0B")
    expect(cree.etat).toBe("a_relire")
    expect(await creerManuellement("plat", "encadree-plat", { surtitre: "Plat du jour", titre: "Burger", nom: "x" }, { pageId: PAGE_BOB })).toMatchObject({ ok: false })
    expect(await creerManuellement("plat", "encadree-plat", { surtitre: "Plat du jour", titre: "Burger", nom: "x" }, { photo: PHOTO })).toMatchObject({ ok: false })
  })

  it("recrutement sans alcool, sans page : prêt, nom obligatoire", async () => {
    banc.session = ALICE
    expect(await creerManuellement("recrutement", "encadree-recrutement", { surtitre: "On recrute", titre: "Serveur", contact: "CV au comptoir", nom: "" })).toMatchObject({ ok: false })
    const r = await creerManuellement("recrutement", "encadree-recrutement", { surtitre: "On recrute", titre: "Serveur", contact: "CV au comptoir", nom: "The Red Fish" })
    expect(r).toMatchObject({ ok: true })
    expect(banc.base.studio_projets.find(x => x.id === (r as any).id)).toMatchObject({ etat: "pret", alcool: false, page_id: null })
  })

  it("L7 — la marque : enregistrée validée, puis posée sur l'annonce créée à la main ; une couleur invalide est refusée", async () => {
    banc.session = ALICE
    expect(await enregistrerPreferences({ marque: { accent: "rouge" } })).toEqual({ ok: false, phrase: "Cette couleur n'est pas valide." })
    expect(await enregistrerPreferences({ marque: { accent: "#1f6feb", couleurs: "page" } })).toMatchObject({ ok: true })
    expect(banc.base.studio_preferences[0].marque).toEqual({ accent: "#1F6FEB", couleurs: "page" })
    // Les autres réglages ne l'effacent pas : elle n'est réécrite que demandée.
    expect(await enregistrerPreferences({ envoiAuto: false })).toMatchObject({ ok: true })
    expect(banc.base.studio_preferences[0].marque).toEqual({ accent: "#1F6FEB", couleurs: "page" })
    const r = await creerManuellement("recrutement", "encadree-recrutement", { surtitre: "On recrute", titre: "Serveur", contact: "CV au comptoir", nom: "The Red Fish" })
    expect(r).toMatchObject({ ok: true })
    // Encadrée n'a pas de couleurs à elle (elle prend déjà celles de la page) : seule la couleur principale est posée.
    const faits = banc.base.studio_projets.find(x => x.id === (r as any).id)!.faits
    expect(faits.accent).toBe("#1F6FEB")
    expect(faits.couleurs).toBeUndefined()
  })

  it("L10 — le lien à relire : pour l'annonce de son espace seulement, et seulement avec le secret du Studio", async () => {
    vi.stubEnv("STUDIO_SECRET", "secret-du-banc")
    banc.session = BOB
    expect(await lienDeRelecture(P)).toMatchObject({ ok: false })
    banc.session = ALICE
    const r = await lienDeRelecture(P)
    expect(r).toMatchObject({ ok: true, jours: 7 })
    expect((r as { lien: string }).lien).toContain(`/auth/apercu?p=${P}&e=`)
    vi.stubEnv("STUDIO_SECRET", "")
    expect(await lienDeRelecture(P)).toMatchObject({ ok: false, phrase: expect.stringMatching(/pas disponible/) })
  })

  it("L11 — la durée de l'écran : 8, 12 ou 20 s, écrite seulement demandée ; une autre est refusée", async () => {
    banc.session = ALICE
    expect(await enregistrerPreferences({ ecranSecondes: 15 })).toEqual({ ok: false, phrase: "Durée d'affichage inconnue." })
    expect(await enregistrerPreferences({ ecranSecondes: 20 })).toMatchObject({ ok: true })
    expect(banc.base.studio_preferences[0].ecran).toEqual({ secondes: 20 })
    expect(await enregistrerPreferences({ envoiAuto: false })).toMatchObject({ ok: true })
    expect(banc.base.studio_preferences[0].ecran).toEqual({ secondes: 20 })
  })

  it("v529 — les sept nouvelles annonces se créent à la main ; un champ obligatoire vide est refusé, l'alcool est repéré", async () => {
    banc.session = ALICE
    const NOM = { nom: "The Red Fish" }
    const minimum: Record<string, Record<string, string>> = {
      promo: { surtitre: "Promotion", titre: "Le deuxième café offert" }, menu: { surtitre: "Menu du jour", p1_nom: "Blanquette", p1_prix: "14 €", p3_nom: "Tarte" },
      match: { surtitre: "Match en direct", titre: "La finale", date: "2026-12-19" }, avis: { surtitre: "Avis client", titre: "Parfait." },
      concours: { surtitre: "Jeu concours", titre: "Un dîner pour deux", description: "Aimez cette publication." },
      privatisation: { surtitre: "Privatisation", titre: "La salle", contact: "Au comptoir" }, annonce: { surtitre: "Information", titre: "La terrasse rouvre" },
    }
    for (const [usage, faits] of Object.entries(minimum)) {
      const r = await creerManuellement(usage, `encadree-${usage}`, { ...faits, ...NOM })
      expect(r, usage).toMatchObject({ ok: true })
      const ligne = banc.base.studio_projets.find(x => x.id === (r as any).id)
      expect(ligne, usage).toMatchObject({ usage, etat: "pret", alcool: false, page_id: null, modele_id: `encadree-${usage}`, source_type: "manuel" })
      expect(ligne!.faits, usage).toMatchObject(faits)
      // Le fait obligatoire propre à l'annonce : sans lui, rien n'est créé.
      const requis = Object.keys(faits).find(k => k !== "surtitre")!
      expect(await creerManuellement(usage, `encadree-${usage}`, { ...faits, ...NOM, [requis]: "" }), `${usage} sans ${requis}`).toMatchObject({ ok: false })
    }
    expect(await creerManuellement("match", "encadree-match", { ...minimum.match, ...NOM, date: "19/12" })).toMatchObject({ ok: false, phrase: expect.stringMatching(/date valide/) })
    const promo = await creerManuellement("promo", "encadree-promo", { surtitre: "Happy hour", titre: "La pinte de bière à 5 €", ...NOM })
    expect(banc.base.studio_projets.find(x => x.id === (promo as any).id)).toMatchObject({ alcool: true })
    expect(banc.base.studio_projets.find(x => x.id === (promo as any).id)!.faits.mention).toBeTruthy()
  })

  it("un autre espace ne pose ni photo ni QR sur la création d'Alice", async () => {
    banc.session = BOB
    expect(await choisirPhotoEtQr(P, 1, { qr: true })).toMatchObject({ ok: false })
    expect(projet().faits.qr).toBeUndefined()
  })

  it("préférences : une collection règle tous les usages ; un mode sur un usage à la demande est refusé", async () => {
    banc.session = ALICE
    expect(await enregistrerPreferences({ modeles: { plat: "directe-plat", cocktail: "directe-cocktail", recrutement: "directe-recrutement", programme: "directe-programme" } })).toMatchObject({ ok: true })
    expect(banc.base.studio_preferences[0].modeles).toMatchObject({ plat: "directe-plat", programme: "directe-programme" })
    expect(await enregistrerPreferences({ modeles: { plat: "directe-cocktail" } })).toMatchObject({ ok: false })
    // v537 : le plat se règle (un produit ajouté à la carte le déclenche) ; le cocktail reste à la demande.
    expect(await enregistrerPreferences({ modes: { plat: "auto" } })).toMatchObject({ ok: true })
    expect(await enregistrerPreferences({ modes: { cocktail: "auto" } })).toMatchObject({ ok: false })
  })
})

describe("Studio — gérer ses créations (v527)", () => {
  const projet = () => banc.base.studio_projets.find(x => x.id === P)
  const FICHIER = `alice/${P}/v1/fermeture-24-decembre-story-v1.png`

  it("renommer : le nom se range sans nouvelle version, se vide, se borne ; l'enregistrement de l'éditeur ne l'efface ni ne le change", async () => {
    banc.session = ALICE
    expect(await renommerProjet(P, "  Noël \n 2026  ")).toEqual({ ok: true, intitule: "Noël 2026" })
    expect(projet()).toMatchObject({ version: 1, faits: { intitule: "Noël 2026", debut: "2026-12-24" } })
    // Les fichiers prêts le restent : même version.
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(200)
    expect(await renommerProjet(P, "x".repeat(61))).toMatchObject({ ok: false, phrase: expect.stringMatching(/60 signes/) })
    // L'éditeur renvoie ses faits : sans le nom, ou avec un nom périmé — celui de la base reste.
    expect(await enregistrerProjet(P, 1, { faits: { ...FAITS, message: "À très vite" } })).toMatchObject({ ok: true, projet: { version: 2, faits: { intitule: "Noël 2026", message: "À très vite" } } })
    expect(await enregistrerProjet(P, 2, { faits: { ...FAITS, message: "À bientôt", intitule: "Autre" } })).toMatchObject({ ok: true, projet: { version: 3, faits: { intitule: "Noël 2026" } } })
    banc.session = EVE
    expect(await renommerProjet(P, "")).toEqual({ ok: true, intitule: "" })
    expect("intitule" in projet()!.faits).toBe(false)
    for (const qui of [BOB, VIC, null]) { banc.session = qui; expect(await renommerProjet(P, "Piraté")).toMatchObject({ ok: false }) }
    expect("intitule" in projet()!.faits).toBe(false)
  })

  it("renommer : des faits écrits entre la lecture et l'écriture ne sont pas écrasés", async () => {
    banc.session = ALICE
    banc.avantMaj = { table: "studio_projets", faire: () => { Object.assign(projet()!, { version: 2, faits: { ...FAITS, message: "Écrit ailleurs" } }) } }
    expect(await renommerProjet(P, "Noël")).toMatchObject({ ok: false, phrase: expect.stringMatching(/Réessayez/) })
    expect(projet()!.faits).toMatchObject({ message: "Écrit ailleurs" })
    expect(projet()!.faits.intitule).toBeUndefined()
  })

  // B10 (v616) : la légende et le nom s'écrivent SANS changer de version ; le verrou de version seul les laissait s'écraser.
  it("renommer pendant qu'une légende s'écrit (même version) : refusé, la légende reste ; le renommage remet maj_le à l'heure", async () => {
    banc.session = ALICE
    Object.assign(projet()!, { maj_le: "2026-12-20T10:00:00.000Z" })
    banc.avantMaj = { table: "studio_projets", faire: () => { Object.assign(projet()!, { faits: { ...projet()!.faits, legende: "Écrite ailleurs" }, maj_le: "2026-12-20T10:00:01.000Z" }) } }
    expect(await renommerProjet(P, "Noël")).toMatchObject({ ok: false, phrase: expect.stringMatching(/Réessayez/) })
    expect(projet()).toMatchObject({ version: 1, faits: { legende: "Écrite ailleurs" } })
    expect(projet()!.faits.intitule).toBeUndefined()
    expect(await renommerProjet(P, "Noël")).toMatchObject({ ok: true })
    expect(projet()!.maj_le).not.toBe("2026-12-20T10:00:01.000Z")
  })

  it("enregistrer une légende pendant qu'on renomme depuis la liste (même version) : refusé avec la version distante, le nom reste", async () => {
    banc.session = ALICE
    Object.assign(projet()!, { maj_le: "2026-12-20T10:00:00.000Z" })
    const avecLegende = faitsAvecLegende("fermeture", projet()!.faits, "Ma légende à moi", [])
    banc.avantMaj = { table: "studio_projets", faire: () => { Object.assign(projet()!, { faits: { ...projet()!.faits, intitule: "Noël" }, maj_le: "2026-12-20T10:00:01.000Z" }) } }
    const r = await enregistrerProjet(P, 1, { faits: avecLegende })
    expect(r).toMatchObject({ ok: false, conflit: { faits: { intitule: "Noël" } } })
    expect(projet()).toMatchObject({ version: 1, faits: { intitule: "Noël" } })
    expect(projet()!.faits.legende).toBeUndefined()
  })

  it("dupliquer : la copie porte le nom de l'original suivi de « (copie) »", async () => {
    banc.session = ALICE
    const r = await dupliquerProjet(P)
    expect(r).toMatchObject({ ok: true })
    const copie = banc.base.studio_projets.find(x => x.id === (r as { id: string }).id)!
    expect(copie.faits.intitule).toMatch(/^Fermeture.* \(copie\)$/)
    expect(projet()!.faits.intitule).toBeUndefined()
  })

  it("dupliquer (v593) : la copie d'une annonce à confirmer ou qui parle d'alcool n'est pas « prête »", async () => {
    banc.session = ALICE
    const copieDe = async () => { const r = await dupliquerProjet(P); expect(r).toMatchObject({ ok: true }); return banc.base.studio_projets.find(x => x.id === (r as { id: string }).id)! }
    // Rien à confirmer, pas d'alcool : prête.
    expect((await copieDe()).etat).toBe("pret")
    // Une date lue sur la page reste à confirmer sur la copie.
    Object.assign(projet()!, { a_confirmer: ["date"], etat: "a_confirmer" })
    expect(await copieDe()).toMatchObject({ etat: "a_confirmer", a_confirmer: ["date"], version: 1 })
    // Une annonce qui parle d'alcool, déjà relue : la copie est une nouvelle version 1, à relire.
    Object.assign(projet()!, { a_confirmer: [], alcool: true, relu_version: projet()!.version, etat: "pret" })
    expect(await copieDe()).toMatchObject({ etat: "a_relire", alcool: true, relu_version: null })
    // Un conflit de l'original ne suit pas la copie : elle repart de ses propres faits.
    Object.assign(projet()!, { alcool: false, conflits: [{ champ: "titre", page: "A", studio: "B" }], etat: "conflit" })
    expect(await copieDe()).toMatchObject({ etat: "pret", conflits: [] })
  })

  it("dupliquer pour une autre date (E7) : la copie prend la date, perd l'annulation ou le report de l'original, et n'a plus de date à confirmer", async () => {
    banc.session = ALICE
    // Une annonce sans date unique (fermeture) : refusé, rien n'est créé.
    const avant = banc.base.studio_projets.length
    expect(await dupliquerProjet(P, "2027-01-09")).toMatchObject({ ok: false, phrase: expect.stringMatching(/date/) })
    expect(banc.base.studio_projets.length).toBe(avant)
    Object.assign(projet()!, {
      usage: "soiree", modele_id: "encadree-soiree", etat: "a_confirmer", a_confirmer: ["date", "heure"],
      faits: { titre: "Quiz", date: "2026-12-05", heure: "21h", statut: "reportee", date_initiale: "2026-11-28", date_source: "samedi 5", nom: "Le Comptoir" },
    })
    // Une date qui n'existe pas : refusé.
    expect(await dupliquerProjet(P, "2027-02-30")).toMatchObject({ ok: false })
    expect(banc.base.studio_projets.length).toBe(avant)
    const r = await dupliquerProjet(P, "2027-01-09")
    expect(r).toMatchObject({ ok: true })
    const copie = banc.base.studio_projets.find(x => x.id === (r as { id: string }).id)!
    expect(copie.faits).toMatchObject({ titre: "Quiz", date: "2027-01-09", heure: "21h", nom: "Le Comptoir" })
    for (const parti of ["statut", "date_initiale", "date_source", "intitule"]) expect(copie.faits[parti], parti).toBeUndefined()
    // La date est choisie à la main : plus à confirmer ; l'heure, lue sur la page, le reste.
    expect(copie.a_confirmer).toEqual(["heure"])
    expect(copie.version).toBe(1)
    // L'original n'a pas bougé.
    expect(projet()!.faits).toMatchObject({ date: "2026-12-05", statut: "reportee" })
  })

  it("supprimer : propriétaire ou administrateur seulement ; la création d'abord et tout ce qui la suit, puis ses fichiers — elle seule", async () => {
    const AUTRE = "44444444-4444-4444-8444-444444444444", CHEZ_BOB = "55555555-5555-4555-8555-555555555555"
    banc.base.studio_projets.push({ ...projet()!, id: AUTRE, source_cle: "fermeture-y" }, { ...projet()!, id: CHEZ_BOB, user_id: "bob" })
    banc.base.studio_exports.push({ id: "e2", projet_id: AUTRE, user_id: "alice", version: 1, format: "story", ecran: 1, statut: "pret", chemin: "alice/autre.png", fichier: "autre.png", tentatives: 1 })
    banc.base.studio_versions = [{ projet_id: P, version: 1, user_id: "alice", modele_id: "encadree-fermeture", faits: { ...FAITS }, retouches: {} }, { projet_id: AUTRE, version: 1, user_id: "alice", modele_id: "encadree-fermeture", faits: { ...FAITS }, retouches: {} }]
    banc.fichiers.set("alice/autre.png", Buffer.from("AUTRE"))
    // Ni un autre espace, ni un lecteur, ni un visiteur ; un éditeur écrit mais ne supprime pas.
    for (const qui of [BOB, VIC, null, EVE]) { banc.session = qui; expect(await supprimerProjet(P), String(qui?.id)).toMatchObject({ ok: false }) }
    banc.session = EVE
    expect(await supprimerProjet(P)).toMatchObject({ phrase: expect.stringMatching(/propriétaire.*administrateur/) })
    expect(banc.base.studio_projets).toHaveLength(3)
    // J8 : le stockage ne répond pas — la création part quand même (la ligne d'abord, jamais une annonce sans
    // ses fichiers) ; ses fichiers restent, que plus personne ne voit, et le suivi des erreurs le dit.
    banc.session = ADA
    const PANNE = "66666666-6666-4666-8666-666666666666"
    banc.base.studio_projets.push({ ...projet()!, id: PANNE, source_cle: "fermeture-z" })
    banc.base.studio_exports.push({ id: "e3", projet_id: PANNE, user_id: "alice", version: 1, format: "story", ecran: 1, statut: "pret", chemin: "alice/panne.png", fichier: "panne.png", tentatives: 1 })
    banc.fichiers.set("alice/panne.png", Buffer.from("PANNE"))
    banc.stockageEnPanne = true
    expect(await supprimerProjet(PANNE)).toEqual({ ok: true })
    expect(banc.base.studio_projets.some(x => x.id === PANNE)).toBe(false)
    expect(banc.fichiers.has("alice/panne.png")).toBe(true)
    banc.stockageEnPanne = false
    expect(await supprimerProjet(P)).toEqual({ ok: true })
    expect(projet()).toBeUndefined()
    expect(banc.fichiers.has(FICHIER)).toBe(false)
    expect(banc.base.studio_exports.map(x => x.id)).toEqual(["e2"])
    expect(banc.base.studio_supports).toHaveLength(0)
    expect(banc.base.studio_versions.map(x => x.projet_id)).toEqual([AUTRE])
    // Le voisin et la création d'un autre espace n'ont pas bougé.
    expect(banc.base.studio_projets.map(x => x.id).sort()).toEqual([AUTRE, CHEZ_BOB].sort())
    expect(banc.fichiers.has("alice/autre.png")).toBe(true)
    // Une seconde fois : plus rien à supprimer.
    expect(await supprimerProjet(P)).toMatchObject({ ok: false })
    // Une formule sans Studio peut toujours retirer ses créations.
    banc.base.profiles[0].plan = "free"
    banc.session = ALICE
    expect(await supprimerProjet(AUTRE)).toEqual({ ok: true })
  })

  it("versions : la liste vient de la base, sans la version courante ; y revenir crée une nouvelle version, garde le nom et vide ce qui a été ajouté depuis", async () => {
    banc.session = ALICE
    const V1 = { ...FAITS, debut: "2026-12-23", message: "Bonnes fêtes" }
    banc.base.studio_versions = [
      { projet_id: P, version: 1, user_id: "alice", cree_le: "2026-12-01T10:00:00Z", modele_id: "encadree-fermeture", faits: V1, retouches: { story: { surtitre: { dy: 0.05 } } } },
      { projet_id: P, version: 2, user_id: "alice", cree_le: "2026-12-02T10:00:00Z", modele_id: "directe-fermeture", faits: { ...FAITS }, retouches: {} },
      { projet_id: P, version: 3, user_id: "alice", cree_le: "2026-12-03T10:00:00Z", modele_id: "directe-fermeture", faits: { ...FAITS }, retouches: {} },
      { projet_id: "ailleurs", version: 1, user_id: "bob", cree_le: "2026-12-01T10:00:00Z", modele_id: "encadree-fermeture", faits: { ...FAITS, message: "Chez Bob" }, retouches: {} },
    ]
    Object.assign(projet()!, { version: 3, modele_id: "directe-fermeture", faits: { ...FAITS, libre: "Entrée libre", intitule: "Noël 2026", accent: "#FFE39A" } })
    const l = await versionsDuProjet(P)
    expect(l).toMatchObject({ ok: true, versions: [{ version: 2, modele_id: "directe-fermeture" }, { version: 1, le: "2026-12-01T10:00:00Z", faits: { message: "Bonnes fêtes" } }] })
    // Ni la version courante, ni une version inconnue, ni une version d'une autre création.
    expect(await revenirALaVersion(P, 3, 3)).toMatchObject({ ok: false })
    expect(await revenirALaVersion(P, 3, 9)).toMatchObject({ ok: false, phrase: "Cette version n'existe plus." })
    // Un autre onglet a écrit entre-temps : pas d'écrasement.
    expect(await revenirALaVersion(P, 2, 1)).toMatchObject({ ok: false, phrase: expect.stringMatching(/modifiée ailleurs/) })
    const r = await revenirALaVersion(P, 3, 1)
    expect(r).toMatchObject({ ok: true, projet: { version: 4, modele_id: "encadree-fermeture", retouches: { story: { surtitre: { dy: 0.05 } } }, faits: { debut: "2026-12-23", message: "Bonnes fêtes", intitule: "Noël 2026", libre: "" } } })
    expect(projet()!.faits.accent).toBeUndefined()
    // L'historique n'est pas réécrit.
    expect(banc.base.studio_versions.filter(v => v.projet_id === P).map(v => v.version)).toEqual([1, 2, 3])
    for (const qui of [BOB, VIC, null]) {
      banc.session = qui
      expect(await versionsDuProjet(P)).toMatchObject({ ok: false })
      expect(await revenirALaVersion(P, 4, 2)).toMatchObject({ ok: false })
    }
    expect(projet()!.version).toBe(4)
  })

  it("versions : une annonce qui a changé de nature depuis ne se reprend pas, et la phrase le dit", async () => {
    banc.session = ALICE
    banc.base.studio_versions = [{ projet_id: P, version: 1, user_id: "alice", cree_le: "2026-12-01T10:00:00Z", modele_id: "encadree-fermeture", faits: { ...FAITS, statut: "prevue" }, retouches: {} }]
    Object.assign(projet()!, { version: 2, faits: { ...FAITS, statut: "annulee" } })
    expect(await revenirALaVersion(P, 2, 1)).toMatchObject({ ok: false, phrase: expect.stringMatching(/changé de nature/) })
    expect(projet()!.version).toBe(2)
  })
})

describe("Studio — L5 : une série", () => {
  const Q = "33333333-3333-4333-8333-333333333333"
  const QUIZ = { surtitre: "Soirée", titre: "Soirée quiz", date: "2026-12-17", heure: "20h", description: "", prix: "", lieu: "", statut: "prevue", date_initiale: "", message: "", mention: "", nom: "The Red Fish", adresse: "", instagram: "", intitule: "Quiz du jeudi" }
  const quiz = () => banc.base.studio_projets.find(x => x.id === Q)!
  const suivantes = () => banc.base.studio_projets.filter(x => x.id !== Q && x.usage === "soiree")
  beforeEach(() => {
    banc.base.studio_projets.push({ id: Q, user_id: "alice", page_id: null, usage: "soiree", source_type: "manuel", source_cle: "manuel-q", revision_source: 0, modele_id: "encadree-soiree", modele_version: 1, identite: ID, faits_origine: { ...QUIZ }, faits: { ...QUIZ }, conflits: [], alertes: [], retouches: {}, version: 4, etat: "pret", a_confirmer: [], alcool: false, relu_version: null })
  })

  it("lancer : le drapeau se pose sans nouvelle version ; refusé hors de l'espace, pour une annonce sans date, et ignoré par l'enregistrement de l'éditeur", async () => {
    banc.session = ALICE
    expect(await mettreEnSerie(Q, true)).toEqual({ ok: true, serie: true })
    expect(quiz()).toMatchObject({ version: 4, faits: { serie: "hebdo", intitule: "Quiz du jeudi" } })
    // L'éditeur renvoie des faits périmés (sans la série, ou avec) : celle de la base reste.
    expect(await enregistrerProjet(Q, 4, { faits: { ...QUIZ, description: "Six manches" } })).toMatchObject({ ok: true, projet: { faits: { serie: "hebdo" } } })
    expect(await mettreEnSerie(P, true)).toMatchObject({ ok: false, phrase: expect.stringMatching(/datée/) })
    for (const qui of [BOB, VIC, null]) { banc.session = qui; expect(await mettreEnSerie(Q, false)).toMatchObject({ ok: false }) }
    expect(quiz().faits.serie).toBe("hebdo")
    banc.session = ALICE
    expect(await mettreEnSerie(Q, false)).toEqual({ ok: true, serie: false })
    expect("serie" in quiz().faits).toBe(false)
    // Une copie ne porte jamais la série de l'original.
    await mettreEnSerie(Q, true)
    const r = await dupliquerProjet(Q, "2027-01-07")
    expect(banc.base.studio_projets.find(x => x.id === (r as { id: string }).id)!.faits.serie).toBeUndefined()
  })

  it("le passage du lendemain : la suivante naît au même jour, date à confirmer, et prend la série — une seule fois", async () => {
    quiz().faits = { ...QUIZ, serie: "hebdo" }
    // Le jour même : rien encore.
    expect(await seriesDeLaSemaine(adminDuBanc(), new Date("2026-12-17T20:00:00Z"))).toBe(0)
    expect(await seriesDeLaSemaine(adminDuBanc(), new Date("2026-12-18T08:00:00Z"))).toBe(1)
    const [s] = suivantes()
    expect(s).toMatchObject({ user_id: "alice", source_type: "manuel", version: 1, etat: "a_confirmer", a_confirmer: ["date"], modele_id: "encadree-soiree", faits: { date: "2026-12-24", titre: "Soirée quiz", intitule: "Quiz du jeudi", serie: "hebdo" } })
    expect(quiz().faits.serie).toBeUndefined()
    expect(banc.base.studio_supports.some(x => x.projet_id === s.id)).toBe(true)
    // Un second passage le même jour ne refait rien.
    expect(await seriesDeLaSemaine(adminDuBanc(), new Date("2026-12-18T09:00:00Z"))).toBe(0)
    expect(suivantes()).toHaveLength(1)
  })

  it("mise de côté ou formule sans Studio : la série attend", async () => {
    quiz().faits = { ...QUIZ, serie: "hebdo" }
    quiz().etat = "ecarte"
    expect(await seriesDeLaSemaine(adminDuBanc(), new Date("2026-12-18T08:00:00Z"))).toBe(0)
    quiz().etat = "pret"
    banc.base.profiles[0].plan = "free"
    expect(await seriesDeLaSemaine(adminDuBanc(), new Date("2026-12-18T08:00:00Z"))).toBe(0)
    expect(quiz().faits.serie).toBe("hebdo")
    expect(suivantes()).toHaveLength(0)
  })
})

describe("un fichier « prêt » dont l'objet a disparu se refait (v600)", () => {
  it("le téléchargement échoue une fois, la ligne passe en échec, la demande suivante rend vraiment le fichier", async () => {
    banc.session = ALICE
    banc.fichiers.clear()
    const r = await telecharger(url(`projet=${P}&format=story`))
    expect(r.status).toBe(502)
    expect((await r.json()).error).toMatch(/s'y refait/)
    expect(banc.base.studio_exports[0]).toMatchObject({ statut: "echec", erreur: "Fichier absent du stockage." })
    // Avant : « prêt » rendait la main sans rien rendre, et l'erreur revenait à chaque clic.
    const avant = banc.rendus
    expect(await genererExport(P, "story")).toMatchObject({ ok: true, export: { statut: "pret" } })
    expect(banc.rendus).toBe(avant + 1)
    expect((await telecharger(url(`projet=${P}&format=story`))).status).toBe(200)
  })
})

describe("Studio — G2 : le serveur relit le poids d'une photo importée", () => {
  const STOCK = "https://base.supabase.test/storage/v1/object/public/page-assets/"
  const NOM = "studio-1797346800000-k3j9x2ab.jpg"
  const IMPORT = `${STOCK}alice/${NOM}`
  const projet = () => banc.base.studio_projets.find(x => x.id === P)!
  beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://base.supabase.test"); projet().modele_id = "encadree-fermeture" })

  it("trop lourde ou absente : refusée avec sa raison ; légère : acceptée ; stockage en panne : la saisie passe", async () => {
    banc.session = ALICE
    banc.fichiers.set(`alice/${NOM}`, Buffer.alloc(6 * 1024 * 1024 + 1))
    expect(await choisirPhotoEtQr(P, 1, { photo: IMPORT, attestation: true })).toMatchObject({ ok: false, phrase: expect.stringContaining("trop lourde") })
    banc.fichiers.delete(`alice/${NOM}`)
    expect(await choisirPhotoEtQr(P, 1, { photo: IMPORT, attestation: true })).toMatchObject({ ok: false, phrase: expect.stringContaining("plus dans vos photos") })
    expect(projet().faits.photo ?? "").toBe("")
    banc.stockageEnPanne = true
    expect(await choisirPhotoEtQr(P, 1, { photo: IMPORT, attestation: true }), "panne : le fichier dira sa raison à la fabrication").toMatchObject({ ok: true, projet: { version: 2 } })
    banc.stockageEnPanne = false
    banc.fichiers.set(`alice/${NOM}`, Buffer.from("JPEG"))
    expect(await choisirPhotoEtQr(P, 2, { photo: "" })).toMatchObject({ ok: true })
    expect(await choisirPhotoEtQr(P, 3, { photo: IMPORT, attestation: true })).toMatchObject({ ok: true, projet: { version: 4, faits: { photo: IMPORT } } })
  })

  it("F6 (v749) — partir d'une photo : créée avec la photo importée, même sans page ; droits, dossier, poids et type d'annonce vérifiés", async () => {
    // Le plafond de créations est une mémoire du module : les tests d'avant l'ont entamé. Deux heures plus tard, il est neuf.
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(Date.now() + 2 * 3_600_000)
    banc.session = ALICE
    banc.fichiers.set(`alice/${NOM}`, Buffer.from("JPEG"))
    const plat = { surtitre: "Plat du jour", titre: "Blanquette", nom: "The Red Fish" }
    expect(await creerManuellement("plat", "encadree-plat", plat, { photo: IMPORT })).toMatchObject({ ok: false, phrase: expect.stringMatching(/droits/) })
    expect(await creerManuellement("horaires", "encadree-horaires", {}, { photo: IMPORT, attestation: true })).toMatchObject({ ok: false, phrase: expect.stringMatching(/ne porte pas de photo/) })
    // La photo d'un autre compte (le dossier de Bob) : pas une photo importée par cet espace.
    expect(await creerManuellement("plat", "encadree-plat", plat, { photo: `${STOCK}bob/${NOM}`, attestation: true })).toMatchObject({ ok: false })
    const r = await creerManuellement("plat", "encadree-plat", plat, { photo: IMPORT, attestation: true })
    expect(r).toMatchObject({ ok: true })
    const cree = banc.base.studio_projets.find(x => x.id === (r as { id: string }).id)!
    expect(cree.faits).toMatchObject({ photo: IMPORT, photo_droits: IMPORT, titre: "Blanquette" })
    expect(cree.faits.photo_droits_le).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    // Trop lourde : refusée avec sa raison.
    banc.fichiers.set(`alice/${NOM}`, Buffer.alloc(6 * 1024 * 1024 + 1))
    expect(await creerManuellement("plat", "encadree-plat", plat, { photo: IMPORT, attestation: true })).toMatchObject({ ok: false, phrase: expect.stringContaining("trop lourde") })
    vi.useRealTimers()
  })

  it("revenir à une version dont la photo importée a été retirée : refusé, la phrase le dit", async () => {
    banc.session = ALICE
    const depart = { modele_id: "encadree-fermeture", faits: { ...projet().faits, photo: IMPORT, photo_droits: IMPORT }, retouches: {}, attestation: true }
    expect(await restaurerEtat(P, 1, depart)).toMatchObject({ ok: false, phrase: expect.stringContaining("plus dans vos photos") })
    banc.fichiers.set(`alice/${NOM}`, Buffer.from("JPEG"))
    expect(await restaurerEtat(P, 1, depart)).toMatchObject({ ok: true, projet: { faits: { photo: IMPORT } } })
  })
})

describe("Studio — G7 : retirer une photo importée", () => {
  const STOCK = "https://base.supabase.test/storage/v1/object/public/page-assets/"
  const NOM = "studio-1765000000000-a1b2c3.jpg"
  const URL_ALICE = `${STOCK}alice/${NOM}`
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://base.supabase.test")
    banc.fichiers.set(`alice/${NOM}`, Buffer.from("JPEG"))
  })

  it("libre : le fichier part ; portée par une annonce ou une version : elle reste, la phrase dit pourquoi", async () => {
    banc.session = ALICE
    banc.base.studio_projets[0].faits = { ...banc.base.studio_projets[0].faits, photo: URL_ALICE }
    const porte = await retirerPhotoImportee(URL_ALICE)
    expect(porte).toMatchObject({ ok: false, phrase: expect.stringContaining("sert encore à une annonce") })
    expect(banc.fichiers.has(`alice/${NOM}`)).toBe(true)

    banc.base.studio_projets[0].faits = { ...banc.base.studio_projets[0].faits, photo: "" }
    banc.base.studio_versions = [{ projet_id: P, version: 1, user_id: "alice", faits: { photo: URL_ALICE } }]
    expect(await retirerPhotoImportee(URL_ALICE)).toMatchObject({ ok: false, phrase: expect.stringContaining("version précédente") })
    expect(banc.fichiers.has(`alice/${NOM}`)).toBe(true)

    banc.base.studio_versions = []
    expect(await retirerPhotoImportee(URL_ALICE)).toEqual({ ok: true })
    expect(banc.fichiers.has(`alice/${NOM}`), "le fichier a quitté le stockage").toBe(false)
  })

  it("jamais la photo d'un autre : ni d'un autre espace, ni d'un autre membre, ni une adresse qui n'est pas un import", async () => {
    banc.session = BOB
    expect(await retirerPhotoImportee(URL_ALICE)).toMatchObject({ ok: false })
    banc.session = EVE
    expect(await retirerPhotoImportee(URL_ALICE), "membre de l'équipe : pas son dossier").toMatchObject({ ok: false })
    banc.session = ALICE
    expect(await retirerPhotoImportee(`${STOCK}alice/burger.jpg`), "une photo de page n'est pas un import").toMatchObject({ ok: false })
    expect(await retirerPhotoImportee(`${STOCK}alice/../bob/${NOM}`)).toMatchObject({ ok: false })
    expect(banc.fichiers.has(`alice/${NOM}`)).toBe(true)
  })
})
