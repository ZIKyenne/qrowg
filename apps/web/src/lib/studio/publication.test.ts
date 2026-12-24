import { describe, it, expect, beforeEach, vi } from "vitest"

// Banc de la publication directe (v543). Une fausse base qui tient les
// contraintes d'unicité de la migration (c'est sur elle que repose « jamais
// deux fois »), un faux stockage, et un FAUX INSTAGRAM qui note chaque appel :
// aucun appel réel ne part d'ici. Les cas sont ceux du cadrage — doublon,
// réponse perdue, verrous de relecture, formule, jeton.

vi.mock("server-only", () => ({}))
vi.mock("@/lib/erreursProd", () => ({ signalerErreur: async () => "comptee" }))
vi.mock("@/lib/emailFrom", () => ({ EMAIL_FROM: "QRowg <test@example.com>" }))

import { BUDGET_MS, cheminDeLaCopie, compteDeLEtat, compteRelie, delierLeCompte, departDeConnexion, ESSAIS_D_ATTENTE, prolongerLesJetons, publicationOuverte, publier, purgerCopiesDePublication, relierLeCompte, type EnvPublication } from "./publication"
import { adresseDeConnexion, phraseDuRefus, type Appel } from "./instagram"
import { chiffrerLeJeton, dechiffrerLeJeton } from "./jeton"
import { modele } from "./modeles"
import { MENTION_ALCOOL } from "./projets"
import { IDENTITE_DEMO } from "@/app/dashboard/studio/demo"

// ── Fausse base ──────────────────────────────────────────────────────────────
const UNIQUES: Record<string, string[]> = {
  studio_publications: ["projet_id", "version", "support", "ecran", "reseau"],
  studio_comptes_sociaux: ["user_id", "reseau"],
  studio_supports: ["projet_id", "support"],
  studio_evenements: ["cle"],
}
let base: Record<string, Record<string, any>[]>
let fichiers: Map<string, Buffer>
let depots: string[]
let seq = 0
function requete(table: string) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  let op = "select", patch: any = null, retour = false, limite: number | null = null
  const t = () => (base[table] ??= [])
  const executer = () => {
    if (op === "insert" || op === "upsert") {
      const l = { id: `${table}-${++seq}`, ...patch }
      const u = UNIQUES[table]
      const i = u ? t().findIndex(x => u.every(c => x[c] === l[c])) : -1
      if (i >= 0) { if (op === "insert") return { data: null, error: { code: "23505" } }; Object.assign(t()[i], patch); return { data: null, error: null } }
      t().push(l)
      return { data: retour ? [{ ...l }] : null, error: null }
    }
    const ls = t().filter(l => filtres.every(f => f(l)))
    if (op === "delete") { base[table] = t().filter(l => !ls.includes(l)); return { data: null, error: null } }
    if (op === "update") { ls.forEach(l => Object.assign(l, JSON.parse(JSON.stringify(patch)))); return { data: retour ? ls.map(l => ({ ...l })) : null, error: null } }
    return { data: JSON.parse(JSON.stringify(limite === null ? ls : ls.slice(0, limite))), error: null }
  }
  const q: any = {
    select() { if (op !== "select") retour = true; return q },
    insert(p: any) { op = "insert"; patch = p; return q },
    upsert(p: any) { op = "upsert"; patch = p; return q },
    update(p: any) { op = "update"; patch = p; return q },
    delete() { op = "delete"; return q },
    eq(c: string, v: unknown) { filtres.push(l => l[c] === v); return q },
    lt(c: string, v: any) { filtres.push(l => l[c] < v); return q },
    gt(c: string, v: any) { filtres.push(l => l[c] > v); return q },
    order() { return q },
    limit(n: number) { limite = n; return q },
    maybeSingle: async () => { const r = executer(); return { ...r, data: Array.isArray(r.data) ? r.data[0] ?? null : r.data } },
    then(ok: any, ko: any) { return Promise.resolve(executer()).then(ok, ko) },
  }
  return q
}
const admin = {
  from: (t: string) => requete(t),
  storage: { from: () => ({
    upload: async (chemin: string, octets: Buffer) => { fichiers.set(chemin, octets); depots.push(chemin); return { error: null } },
    remove: async (chemins: string[]) => { chemins.forEach(c => fichiers.delete(c)); return { error: null } },
    download: async (chemin: string) => (fichiers.has(chemin) ? { data: new Blob([new Uint8Array(fichiers.get(chemin)!)]), error: null } : { data: null, error: { message: "absent" } }),
    createSignedUrl: async (chemin: string, s: number) => ({ data: { signedUrl: `https://stock.test/signe/${chemin}?expire=${s}` }, error: null }),
  }) },
}

// ── Faux Instagram ───────────────────────────────────────────────────────────
type Note = { url: string; methode: string; corps: Record<string, string> }
let appels: Note[]
/** Ce que le faux Instagram répond aux lectures d'état, dans l'ordre (le dernier se répète). */
let etats: string[]
/** `media_publish` : « ok », « perdue » (publié chez Instagram, réponse jamais arrivée) ou « refus ». */
let publication: "ok" | "perdue" | "refus"
let publieChezInstagram: string[]
let jetonMort = false
const repondre = (statut: number, corps: unknown) => ({ ok: statut < 400, status: statut, json: async () => corps })
const appeler: Appel = async (url, init) => {
  const u = new URL(url)
  const corps = Object.fromEntries([...(init?.body ?? u.searchParams)])
  appels.push({ url: `${u.origin}${u.pathname}`, methode: init?.method ?? "GET", corps })
  if (jetonMort) return repondre(400, { error: { code: 190, message: "Error validating access token: Session has expired" } })
  if (u.pathname === "/oauth/access_token") return repondre(200, { access_token: "court-1", user_id: 17841400000000001, permissions: ["instagram_business_basic", "instagram_business_content_publish"] })
  if (u.pathname === "/access_token") return repondre(200, { access_token: "IGLONG-secret-1", token_type: "bearer", expires_in: 5184000 })
  if (u.pathname === "/refresh_access_token") return repondre(200, { access_token: "IGLONG-secret-2", token_type: "bearer", expires_in: 5184000 })
  if (u.pathname.endsWith("/me")) return repondre(200, { user_id: "17841400000000001", username: "lecomptoirdessai", account_type: "BUSINESS" })
  if (u.pathname.endsWith("/media_publish")) {
    if (publication === "refus") return repondre(400, { error: { code: 9007, message: "Media ID is not available" } })
    publieChezInstagram.push(corps.creation_id)
    if (publication === "perdue") throw new Error("socket hang up")
    return repondre(200, { id: "17900000000000099" })
  }
  if (u.pathname.endsWith("/media")) return repondre(200, { id: `1800000000000${appels.filter(a => a.url.endsWith("/media")).length}` })
  // Lecture d'un conteneur.
  const id = u.pathname.split("/").pop()!
  if (publieChezInstagram.includes(id)) return repondre(200, { status_code: "PUBLISHED" })
  return repondre(200, { status_code: etats.length > 1 ? etats.shift() : etats[0] })
}
const deps = { appeler, attendre: async () => {}, versJpeg: (png: Buffer) => Buffer.concat([Buffer.from([0xff, 0xd8]), png]) }

// ── Le compte, la création, son fichier ──────────────────────────────────────
const PROPRIO = "11111111-1111-4111-8111-111111111111", GERANT = "22222222-2222-4222-8222-222222222222"
const NOW = new Date("2026-12-17T10:00:00Z")
const env: EnvPublication = { drapeau: "1", appId: "app-1", appSecret: "secret-app", secret: "secret-du-banc", appUrl: "https://qrowg.test" }
const M = modele(null, "soiree")!
const FAITS = { surtitre: "Soirée", titre: "Soirée années 80-90", date: "2026-12-19", heure: "21h", description: "Le DJ de la maison aux platines.", prix: "Entrée libre", lieu: "", statut: "prevue", message: "", mention: "", nom: "Le Comptoir d'essai" }
const projet = () => base.studio_projets[0]
function fichierPret(format: string, version = 1, essai = false) {
  const chemin = `${PROPRIO}/p-1/v${version}/${essai ? "essai/" : ""}soiree-${format}-v${version}.png`
  fichiers.set(chemin, Buffer.from(`png:${format}`))
  base.studio_exports.push({ projet_id: "p-1", version, format, ecran: 1, statut: "pret", chemin, fichier: `soiree-${format}-v${version}.png` })
}
const go = (support = "post", plus: Record<string, unknown> = {}) => publier(admin, { projetId: "p-1", support, par: GERANT, ...plus }, env, deps, NOW)
const vers = (fin: string) => appels.filter(a => a.url.endsWith(fin))

beforeEach(() => {
  seq = 0; appels = []; etats = ["FINISHED"]; publication = "ok"; publieChezInstagram = []; jetonMort = false; depots = []
  fichiers = new Map()
  base = {
    profiles: [{ id: PROPRIO, plan: "business" }],
    studio_projets: [{ id: "p-1", user_id: PROPRIO, usage: "soiree", modele_id: M.id, modele_version: M.version, identite: IDENTITE_DEMO, faits: { ...FAITS }, faits_origine: { ...FAITS }, conflits: [], alertes: [], retouches: {}, version: 1, etat: "pret", a_confirmer: [], alcool: false, relu_version: null, source_type: "page", source_cle: "s-1", revision_source: 1 }],
    studio_exports: [],
    studio_comptes_sociaux: [{ user_id: PROPRIO, reseau: "instagram", compte_id: "17841400000000001", nom: "lecomptoirdessai", jeton: chiffrerLeJeton("IGLONG-secret-1", PROPRIO, env.secret!), expire_le: "2027-02-01T00:00:00Z", connecte_le: "2026-12-01T00:00:00Z", maj_le: "2026-12-01T00:00:00Z" }],
  }
  for (const f of M.formats) if (f !== "a4") fichierPret(f)
})

describe("Publication directe — éteinte par défaut", () => {
  it("il faut le drapeau, l'application ET le secret : sinon rien n'est ouvert", () => {
    expect(publicationOuverte(env)).toBe(true)
    for (const manque of ["drapeau", "appId", "appSecret", "secret"] as const) expect(publicationOuverte({ ...env, [manque]: undefined })).toBe(false)
    expect(publicationOuverte({ ...env, drapeau: "true" })).toBe(false)
  })

  it("fermée : aucune publication, aucun appel, aucune ligne — et aucune adresse de connexion", async () => {
    const ferme = { ...env, drapeau: undefined }
    expect(await publier(admin, { projetId: "p-1", support: "post", par: GERANT }, ferme, deps, NOW)).toMatchObject({ statut: "refus" })
    expect(departDeConnexion(ferme, PROPRIO, GERANT, NOW)).toBeNull()
    expect(await relierLeCompte(admin, PROPRIO, "code", ferme, deps, NOW)).toMatchObject({ ok: false })
    expect(await prolongerLesJetons(admin, NOW, ferme, deps)).toEqual({ prolonges: 0, perdus: 0 })
    expect(appels).toEqual([])
    expect(base.studio_publications ?? []).toEqual([])
  })
})

describe("Publication directe — un post part, une seule fois", () => {
  it("le post : conteneur depuis une adresse signée en JPEG, légende, publication, suivi « publié »", async () => {
    expect(await go()).toEqual({ statut: "publie" })
    const [media] = vers("/media")
    expect(media.methode).toBe("POST")
    expect(media.corps.image_url).toMatch(/^https:\/\/stock\.test\/signe\/.+\/publication\/post-1\.jpg\?expire=600$/)
    expect(media.corps.caption).toContain("années 80-90")
    expect(media.corps.media_type).toBeUndefined()
    expect(media.corps.access_token).toBe("IGLONG-secret-1")
    expect(vers("/media_publish")).toHaveLength(1)
    expect(vers("/media_publish")[0].corps.creation_id).toBe("18000000000001")
    // L'ordre : le conteneur, sa lecture, puis seulement la publication.
    expect(appels.map(a => a.url.split("/").pop())).toEqual(["media", "18000000000001", "media_publish"])
    expect(base.studio_publications).toHaveLength(1)
    expect(base.studio_publications[0]).toMatchObject({ statut: "publie", support: "post", version: 1, ecran: 1, reseau: "instagram", media_id: "17900000000000099", par: GERANT, user_id: PROPRIO })
    expect(base.studio_supports[0]).toMatchObject({ support: "post", statut: "publie", version_publiee: 1, a_relire: false })
    expect(base.studio_supports[0].historique.at(-1)).toMatchObject({ statut: "publie", version: 1, par: GERANT, via: "instagram" })
    // La copie JPEG est partie du stockage ; le fichier du gérant, lui, est resté.
    expect(depots).toHaveLength(1)
    expect(fichiers.has(depots[0])).toBe(false)
    expect([...fichiers.keys()].some(c => c.endsWith("soiree-post-v1.png"))).toBe(true)
  })

  it("redemandé : « déjà », sans un seul appel de plus", async () => {
    await go()
    const n = appels.length
    expect(await go()).toEqual({ statut: "deja" })
    expect(appels).toHaveLength(n)
    expect(base.studio_publications).toHaveLength(1)
  })

  it("la story part sans légende, en STORIES", async () => {
    expect(await go("story")).toEqual({ statut: "publie" })
    const [media] = vers("/media")
    expect(media.corps.media_type).toBe("STORIES")
    expect(media.corps.caption).toBeUndefined()
  })

  it("chaque support a sa propre publication ; une nouvelle version peut repartir", async () => {
    await go("post"); await go("story")
    expect(base.studio_publications.map(p => p.support).sort()).toEqual(["post", "story"])
    projet().version = 2
    fichierPret("post", 2)
    expect(await go("post")).toEqual({ statut: "publie" })
    expect(base.studio_publications).toHaveLength(3)
    expect(vers("/media_publish")).toHaveLength(3)
  })

  it("l'affiche A4 et l'écran ne se publient pas sur Instagram", async () => {
    for (const s of ["affiche", "ecran", "legende", "n-importe-quoi"]) expect(await go(s)).toMatchObject({ statut: "refus" })
    expect(appels).toEqual([])
  })
})

describe("Publication directe — jamais deux fois", () => {
  it("un second clic pendant que le premier travaille : « en cours », rien n'est renvoyé", async () => {
    base.studio_publications = [{ id: "pub-1", projet_id: "p-1", version: 1, support: "post", ecran: 1, reseau: "instagram", statut: "en_cours", conteneur_id: null, tentatives: 1, maj_le: new Date(NOW.getTime() - 20_000).toISOString() }]
    expect(await go()).toEqual({ statut: "en_cours" })
    expect(appels).toEqual([])
  })

  it("deux clics au même instant : un seul inscrit la ligne, l'autre s'arrête", async () => {
    const [a, b] = await Promise.all([go(), go()])
    expect([a.statut, b.statut].sort()).toEqual(["en_cours", "publie"])
    expect(vers("/media_publish")).toHaveLength(1)
    expect(base.studio_publications).toHaveLength(1)
  })

  it("la réponse de publication se perd : le Studio vérifie, voit « publié », et n'envoie pas une seconde fois", async () => {
    publication = "perdue"
    expect(await go()).toEqual({ statut: "publie" })
    expect(vers("/media_publish")).toHaveLength(1)
    expect(base.studio_publications[0]).toMatchObject({ statut: "publie", media_id: null })
    expect(base.studio_supports[0].statut).toBe("publie")
  })

  it("une publication interrompue puis reprise : le conteneur déjà publié est reconnu, rien ne repart", async () => {
    base.studio_publications = [{ id: "pub-1", projet_id: "p-1", version: 1, support: "post", ecran: 1, reseau: "instagram", statut: "en_cours", conteneur_id: "18000000000077", tentatives: 1, maj_le: new Date(NOW.getTime() - 10 * 60_000).toISOString() }]
    publieChezInstagram = ["18000000000077"]
    expect(await go()).toEqual({ statut: "publie" })
    expect(vers("/media")).toEqual([])
    expect(vers("/media_publish")).toEqual([])
    expect(base.studio_publications[0]).toMatchObject({ statut: "publie", tentatives: 2 })
  })

  it("Instagram tarde à préparer l'image : échec dit « rien n'a été publié », et le nouvel essai reprend le MÊME conteneur", async () => {
    etats = ["IN_PROGRESS"]
    const r = await go()
    expect(r).toMatchObject({ statut: "refus" })
    expect((r as { phrase: string }).phrase).toMatch(/rien n'a été publié/)
    expect(vers("/media_publish")).toEqual([])
    expect(appels.filter(a => a.url.endsWith("/18000000000001"))).toHaveLength(ESSAIS_D_ATTENTE)
    expect(base.studio_publications[0]).toMatchObject({ statut: "echec", conteneur_id: "18000000000001" })
    expect(base.studio_supports ?? []).toEqual([])
    etats = ["FINISHED"]
    expect(await go()).toEqual({ statut: "publie" })
    expect(vers("/media")).toHaveLength(1)
    expect(vers("/media_publish")[0].corps.creation_id).toBe("18000000000001")
  })

  it("Instagram refuse la publication : échec, le support n'est pas marqué publié", async () => {
    publication = "refus"
    expect(await go()).toMatchObject({ statut: "refus" })
    expect(base.studio_publications[0].statut).toBe("echec")
    expect(base.studio_supports ?? []).toEqual([])
  })

  it("K4 : Instagram tarde — la copie JPEG RESTE (il la télécharge peut-être encore) ; publiée, elle part", async () => {
    etats = ["IN_PROGRESS"]
    await go()
    expect(fichiers.has(depots[0]), "conteneur en préparation : la copie reste").toBe(true)
    etats = ["FINISHED"]
    expect(await go()).toEqual({ statut: "publie" })
    expect(fichiers.has(depots[0])).toBe(false)
  })

  it("J8 (v748) : une copie gardée puis abandonnée part au passage du lendemain — pas le jour même, pas celle d'une publication reprise", async () => {
    etats = ["IN_PROGRESS"]
    await go()
    const copie = depots[0]
    expect(copie).toBe(cheminDeLaCopie(base.studio_publications[0] as any))
    const touchee = Date.parse(base.studio_publications[0].maj_le)
    // Le jour même : Instagram la télécharge peut-être encore.
    expect(await purgerCopiesDePublication(admin as any, new Date(touchee + 3_600_000))).toBe(0)
    expect(fichiers.has(copie)).toBe(true)
    // Le lendemain : retirée ; un second passage ne casse rien.
    expect(await purgerCopiesDePublication(admin as any, new Date(touchee + 30 * 3_600_000))).toBe(1)
    expect(fichiers.has(copie)).toBe(false)
    // Hors de la fenêtre (une semaine plus tard) : plus relue.
    expect(await purgerCopiesDePublication(admin as any, new Date(touchee + 7 * 86_400_000))).toBe(0)
  })

  it("K4 : un refus d'Instagram se lit en français ; le message d'origine part au suivi, pas au gérant", async () => {
    publication = "refus"
    const r = await go()
    expect((r as { phrase: string }).phrase).toBe(phraseDuRefus(9007, 400))
    expect((r as { phrase: string }).phrase).not.toMatch(/Media ID|not available/)
    expect(base.studio_publications[0].erreur).toContain("Media ID is not available")
  })

  it("K4 : le budget de temps — sans le temps de publier ET vérifier, on s'arrête avant, rien de publié, copie gardée", async () => {
    let t = 0
    const lente = { ...deps, horloge: () => (t += 8_000) }
    etats = ["FINISHED"]
    const r = await publier(admin, { projetId: "p-1", support: "post", par: GERANT }, env, lente, NOW)
    expect((r as { phrase: string }).phrase).toMatch(/rien n'a été publié/)
    expect(vers("/media_publish")).toEqual([])
    expect(fichiers.has(depots[0])).toBe(true)
    expect(BUDGET_MS).toBeLessThan(60_000)
    // Au toucher suivant, avec du temps : le MÊME conteneur part.
    expect(await go()).toEqual({ statut: "publie" })
    expect(vers("/media")).toHaveLength(1)
  })

  it("un conteneur en erreur chez Instagram est abandonné, pas publié", async () => {
    etats = ["ERROR"]
    expect(await go()).toMatchObject({ statut: "refus" })
    expect(vers("/media_publish")).toEqual([])
  })
})

describe("Publication directe — les verrous", () => {
  const sansAppel = async (attendu: RegExp, support = "post", plus: Record<string, unknown> = {}) => {
    const r = await go(support, plus)
    expect(r.statut).toBe("refus")
    expect((r as { phrase: string }).phrase).toMatch(attendu)
    expect(appels).toEqual([])
    expect(base.studio_publications ?? []).toEqual([])
  }

  it("une formule sans Studio complet ne publie pas, même avec un compte relié", async () => {
    for (const plan of ["free", "starter", "pro", null]) { base.profiles[0].plan = plan; await sansAppel(/Multi-sites/) }
  })

  it("un fichier d'essai (filigrane) ne sort jamais vers Instagram", async () => {
    base.studio_exports = []
    fichierPret("post", 1, true)
    await sansAppel(/n'est pas prêt/)
  })

  it("sans fichier prêt pour CETTE version : refus (jamais l'ancien visuel)", async () => {
    projet().version = 2
    await sansAppel(/n'est pas prêt/)
  })

  it("une annonce qui parle d'alcool doit être relue pour cette version", async () => {
    Object.assign(projet(), { alcool: true, relu_version: null, faits: { ...FAITS, mention: MENTION_ALCOOL } })
    await sansAppel(/relisez cette version/)
    projet().relu_version = 1
    expect(await go()).toEqual({ statut: "publie" })
    expect(vers("/media")[0].corps.caption).toContain(MENTION_ALCOOL)
  })

  it("une date à confirmer, un conflit, une annonce retirée de la page : refus", async () => {
    projet().a_confirmer = ["date"]
    await sansAppel(/Confirmez d'abord la date/)
    Object.assign(projet(), { a_confirmer: [], conflits: [{ champ: "date", site: "a", studio: "b" }] })
    await sansAppel(/Choisissez d'abord/)
    Object.assign(projet(), { conflits: [], etat: "source_annulee" })
    await sansAppel(/n'est plus sur votre page/)
  })

  it("la création a changé depuis que le gérant l'a ouverte : on ne publie pas autre chose que ce qu'il a vu", async () => {
    projet().version = 2
    fichierPret("post", 2)
    await sansAppel(/a changé depuis/, "post", { versionVue: 1 })
    expect(await go("post", { versionVue: 2 })).toEqual({ statut: "publie" })
  })

  it("aucun compte relié, connexion expirée, secret changé : on le dit, sans appeler Instagram", async () => {
    const compte = base.studio_comptes_sociaux[0]
    base.studio_comptes_sociaux = []
    await sansAppel(/Aucun compte Instagram/)
    base.studio_comptes_sociaux = [{ ...compte, expire_le: "2026-12-16T00:00:00Z" }]
    await sansAppel(/a expiré/)
    base.studio_comptes_sociaux = [{ ...compte, jeton: chiffrerLeJeton("IGLONG-secret-1", PROPRIO, "ancien-secret") }]
    await sansAppel(/a expiré/)
  })

  it("Instagram ne reconnaît plus le jeton : la phrase envoie relier le compte, et ne contient rien de secret", async () => {
    jetonMort = true
    const r = await go()
    expect(r).toMatchObject({ statut: "refus" })
    expect((r as { phrase: string }).phrase).toMatch(/Reliez-le de nouveau/)
    expect(JSON.stringify([r, base.studio_publications])).not.toContain("IGLONG")
    // K4 : le compte est noté expiré tout de suite — les réglages proposent « Relier de nouveau ».
    expect(base.studio_comptes_sociaux[0].expire_le).toBe(NOW.toISOString())
    expect(await compteRelie(admin, PROPRIO, NOW)).toMatchObject({ expire: true })
  })

  it("K4 : les refus génériques de l'API se traduisent ; un code inconnu garde son numéro, jamais l'anglais", () => {
    expect(phraseDuRefus(4, 400)).toMatch(/limite le nombre de demandes/)
    expect(phraseDuRefus(undefined, 429)).toMatch(/limite le nombre de demandes/)
    expect(phraseDuRefus(10, 400)).toMatch(/n'autorise pas la publication/)
    expect(phraseDuRefus(200, 400)).toMatch(/n'autorise pas la publication/)
    expect(phraseDuRefus(368, 400)).toMatch(/bloqué cette action/)
    expect(phraseDuRefus(undefined, 503)).toMatch(/problème de son côté/)
    expect(phraseDuRefus(36003, 400)).toBe("Instagram a refusé la demande (code 36003). Réessayez ; si cela recommence, téléchargez l'image et publiez-la depuis Instagram.")
  })
})

describe("Publication directe — le compte relié", () => {
  it("l'état signé vaut pour CETTE personne, CE compte, dix minutes", () => {
    const depart = departDeConnexion(env, PROPRIO, GERANT, NOW)!
    const u = new URL(depart)
    expect(`${u.origin}${u.pathname}`).toBe("https://www.instagram.com/oauth/authorize")
    expect(u.searchParams.get("client_id")).toBe("app-1")
    expect(u.searchParams.get("redirect_uri")).toBe("https://qrowg.test/api/studio/instagram/retour")
    expect(u.searchParams.get("scope")).toBe("instagram_business_basic,instagram_business_content_publish")
    expect(depart).not.toContain("secret-app")
    const etat = u.searchParams.get("state")!
    expect(compteDeLEtat(etat, GERANT, NOW, env.secret)).toBe(PROPRIO)
    expect(compteDeLEtat(etat, "quelqu-un-d-autre", NOW, env.secret)).toBeNull()
    expect(compteDeLEtat(etat, GERANT, new Date(NOW.getTime() + 11 * 60_000), env.secret)).toBeNull()
    expect(compteDeLEtat(etat, GERANT, NOW, "autre-secret")).toBeNull()
    expect(compteDeLEtat(etat.replace(PROPRIO, "33333333-3333-4333-8333-333333333333"), GERANT, NOW, env.secret)).toBeNull()
    expect(compteDeLEtat(null, GERANT, NOW, env.secret)).toBeNull()
    expect(compteDeLEtat(etat, GERANT, NOW, undefined)).toBeNull()
    expect(adresseDeConnexion("a", "https://x.test/r", "e")).toContain("response_type=code")
  })

  it("relier : le code devient un jeton long, écrit CHIFFRÉ ; l'écran n'en reçoit que le nom et l'échéance", async () => {
    base.studio_comptes_sociaux = []
    expect(await relierLeCompte(admin, PROPRIO, "code-du-retour", env, deps, NOW)).toEqual({ ok: true, nom: "lecomptoirdessai" })
    expect(appels.map(a => a.url)).toEqual(["https://api.instagram.com/oauth/access_token", "https://graph.instagram.com/access_token", "https://graph.instagram.com/v26.0/me"])
    expect(appels[0].corps).toMatchObject({ client_id: "app-1", client_secret: "secret-app", grant_type: "authorization_code", code: "code-du-retour", redirect_uri: "https://qrowg.test/api/studio/instagram/retour" })
    const l = base.studio_comptes_sociaux[0]
    expect(l).toMatchObject({ user_id: PROPRIO, reseau: "instagram", compte_id: "17841400000000001", nom: "lecomptoirdessai" })
    expect(l.jeton).not.toContain("IGLONG")
    expect(dechiffrerLeJeton(l.jeton, PROPRIO, env.secret!)).toBe("IGLONG-secret-1")
    expect(Date.parse(l.expire_le) - NOW.getTime()).toBe(5184000 * 1000)
    const vu = await compteRelie(admin, PROPRIO, NOW)
    expect(vu).toEqual({ nom: "lecomptoirdessai", expireLe: l.expire_le, expire: false })
    expect(JSON.stringify(vu)).not.toContain("jeton")
  })

  it("relier de nouveau remplace la ligne ; une formule sans Studio complet ne relie rien", async () => {
    await relierLeCompte(admin, PROPRIO, "code-2", env, deps, NOW)
    expect(base.studio_comptes_sociaux).toHaveLength(1)
    base.profiles[0].plan = "free"
    appels = []
    expect(await relierLeCompte(admin, PROPRIO, "code-3", env, deps, NOW)).toMatchObject({ ok: false })
    expect(appels).toEqual([])
  })

  it("retirer le compte efface le jeton ; publier ensuite est refusé", async () => {
    expect(await delierLeCompte(admin, PROPRIO)).toBe(true)
    expect(base.studio_comptes_sociaux).toEqual([])
    expect(await compteRelie(admin, PROPRIO, NOW)).toBeNull()
    expect(await go()).toMatchObject({ statut: "refus" })
  })

  it("le cron prolonge un jeton qui expire dans moins de quinze jours, pas les autres", async () => {
    const l = base.studio_comptes_sociaux[0]
    // Échéance lointaine : rien.
    expect(await prolongerLesJetons(admin, NOW, env, deps)).toEqual({ prolonges: 0, perdus: 0 })
    expect(appels).toEqual([])
    // Dans dix jours : prolongé, rechiffré.
    l.expire_le = new Date(NOW.getTime() + 10 * 86_400_000).toISOString()
    expect(await prolongerLesJetons(admin, NOW, env, deps)).toEqual({ prolonges: 1, perdus: 0 })
    expect(appels[0]).toMatchObject({ url: "https://graph.instagram.com/refresh_access_token", corps: { grant_type: "ig_refresh_token", access_token: "IGLONG-secret-1" } })
    expect(dechiffrerLeJeton(l.jeton, PROPRIO, env.secret!)).toBe("IGLONG-secret-2")
    expect(Date.parse(l.expire_le) - NOW.getTime()).toBe(5184000 * 1000)
    // Déjà expiré : il faut relier de nouveau, on n'appelle pas.
    appels = []
    l.expire_le = new Date(NOW.getTime() - 86_400_000).toISOString()
    expect(await prolongerLesJetons(admin, NOW, env, deps)).toEqual({ prolonges: 0, perdus: 0 })
    expect(appels).toEqual([])
  })

  it("un jeton écrit il y a moins de 24 h ne se prolonge pas (règle d'Instagram) ; un jeton refusé est compté perdu", async () => {
    const l = base.studio_comptes_sociaux[0]
    l.expire_le = new Date(NOW.getTime() + 5 * 86_400_000).toISOString()
    l.maj_le = new Date(NOW.getTime() - 3600_000).toISOString()
    expect(await prolongerLesJetons(admin, NOW, env, deps)).toEqual({ prolonges: 0, perdus: 0 })
    expect(appels).toEqual([])
    l.maj_le = "2026-12-01T00:00:00Z"
    jetonMort = true
    expect(await prolongerLesJetons(admin, NOW, env, deps)).toEqual({ prolonges: 0, perdus: 1 })
  })
})
