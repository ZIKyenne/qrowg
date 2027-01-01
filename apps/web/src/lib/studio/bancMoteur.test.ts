import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"

// Banc du moteur Studio : le parcours « fermeture exceptionnelle » joué de bout
// en bout contre une fausse base qui tient les CONTRAINTES D'UNICITÉ de la
// migration (c'est sur elles que repose l'idempotence) et un faux stockage.
// Le rendu et l'envoi sont injectés : on compte les appels, on provoque des
// pannes. Les points couverts sont ceux du brief :
//   brouillon silencieux · publication + retry sans doublon · correction de
//   date (bonne date locale, retouches conservées) · deux révisions
//   rapprochées · A4 en échec pendant que les PNG restent téléchargeables,
//   puis relancé seul · mail jamais envoyé deux fois · formule sans Studio.

vi.mock("server-only", () => ({}))
const signalees: string[] = []
vi.mock("@/lib/erreursProd", () => ({ signalerErreur: async (e: { message: string }) => { signalees.push(e.message); return "comptee" } }))
vi.mock("@/lib/emailFrom", () => ({ EMAIL_FROM: "QRowg <test@example.com>" }))

import { couperLeRecap, lireLeLien } from "./desabonnement"
import { qrVectoriel } from "./qr"
import { recapsGroupes, TENTATIVES_DU_GROUPE, programmesDuCalendrier, observerPublication, executerTache, apresPublication, assurerExport, preparerRecap, reprendre, preparerALaDemande, purgerAnciensFichiers, TENTATIVES_MAX, type Env } from "./moteur"
import { avecFermeture } from "@/app/dashboard/builder/shared-renderer/models/fermetureDuCommerce"
import { fileDesRappels, MENTION_ALCOOL, programmeRealigne, deciderRetrait, appliquerChangement, ENTREES_MAX } from "./projets"
import { comparer } from "./changements"
import { soireesDeLaPage } from "./soirees"
import { ardoiseEcrite, ardoiseNeuve, type PlatSaisi } from "@/app/dashboard/builder/shared-renderer/models/ardoiseDuJour"

const UNIQUES: Record<string, string[][]> = {
  studio_sources: [["page_id"]],
  studio_jobs: [["page_id", "revision"]],
  studio_projets: [["user_id", "source_cle", "usage"]],
  studio_versions: [["projet_id", "version"]],
  studio_exports: [["projet_id", "version", "format", "ecran"]],
  studio_supports: [["projet_id", "support"]],
  studio_envois: [["cle"]],
  studio_tirages: [["projet_id", "emplacement"]],
  qr_codes: [["short_code"]],
  studio_preferences: [["user_id"]],
  studio_evenements: [["cle"]],
}

let base: Record<string, Record<string, any>[]>
let fichiers: Map<string, Buffer>
let seq = 0
/** Une table que la base n'a pas (migration non appliquée) : toute requête y rend une erreur. */
let tableAbsente: string | null = null

function requete(table: string) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  let op: "select" | "update" | "insert" | "delete" = "select", patch: any = null, retour = false, tri: [string, boolean] | null = null, limite: number | null = null
  const t = () => (base[table] ??= [])
  const executer = () => {
    if (table === tableAbsente) return { data: null, error: { code: "42P01", message: "relation does not exist" } }
    if (op === "insert") {
      const lignes = (Array.isArray(patch) ? patch : [patch]).map((p: any) => ({ id: `${table}-${++seq}`, ...(table === "studio_envois" ? { cree_le: new Date().toISOString() } : {}), ...p }))
      for (const l of lignes) for (const cols of UNIQUES[table] ?? []) {
        if (t().some(x => cols.every(c => x[c] === l[c]))) return { data: null, error: { code: "23505", message: "duplicate key" } }
      }
      t().push(...lignes)
      return { data: retour ? lignes.map((l: any) => ({ ...l })) : null, error: null }
    }
    if (op === "delete") { base[table] = t().filter(l => !filtres.every(f => f(l))); return { data: null, error: null } }
    if (op === "update") {
      if (inscriptionRefusee && table === "studio_exports" && patch.statut === "pret") return { data: null, error: { message: "base indisponible" } }
      const ls = t().filter(l => filtres.every(f => f(l)))
      ls.forEach(l => Object.assign(l, JSON.parse(JSON.stringify(patch))))
      return { data: retour ? ls.map(l => ({ ...l })) : null, error: null }
    }
    let ls = t().filter(l => filtres.every(f => f(l)))
    if (tri) { const [c, asc] = tri; ls = [...ls].sort((a, b) => (a[c] > b[c] ? 1 : -1) * (asc ? 1 : -1)) }
    if (limite !== null) ls = ls.slice(0, limite)
    return { data: JSON.parse(JSON.stringify(ls)), error: null }
  }
  const q: any = {
    select() { if (op !== "select") retour = true; return q },
    insert(p: any) { op = "insert"; patch = p; return q },
    update(p: any) { op = "update"; patch = p; return q },
    delete() { op = "delete"; return q },
    lt(c: string, v: any) { filtres.push(l => (l[c] ?? 0) < v); return q },
    gt(c: string, v: any) { filtres.push(l => l[c] > v); return q },
    gte(c: string, v: any) { filtres.push(l => l[c] >= v); return q },
    eq(c: string, v: unknown) { filtres.push(l => l[c] === v); return q },
    neq(c: string, v: unknown) { filtres.push(l => l[c] !== v); return q },
    in(c: string, vs: unknown[]) { filtres.push(l => vs.includes(l[c])); return q },
    order(c: string, o?: { ascending?: boolean }) { tri = [c, o?.ascending !== false]; return q },
    limit(n: number) { limite = n; return q },
    maybeSingle: async () => { const r = executer(); return { ...r, data: Array.isArray(r.data) ? r.data[0] ?? null : r.data } },
    then(ok: any, ko: any) { return Promise.resolve(executer()).then(ok, ko) },
  }
  return q
}

const admin = {
  from: (t: string) => requete(t),
  rpc: async (_nom: string, a: { p_code: string }) => ({ data: !(base.qr_codes ?? []).some(q => q.short_code === a.p_code), error: null }),
  storage: {
    from: () => ({
      upload: async (chemin: string, octets: Buffer) => { fichiers.set(chemin, octets); return { error: null } },
      remove: async (chemins: string[]) => { chemins.forEach(c => fichiers.delete(c)); return { error: null } },
      download: async (chemin: string) => (fichiers.has(chemin) ? { data: new Blob([new Uint8Array(fichiers.get(chemin)!)]), error: null } : { data: null, error: { message: "absent" } }),
    }),
  },
}

const PROPRIO = "proprio-1"
const PAGE = "page-1"
const NOW = new Date("2026-12-01T09:00:00Z")
const HORAIRES = { mode: "Jour par jour", mon: "❌", tue: "11h - 00h00", wed: "11h - 00h00", thu: "11h - 00h00", fri: "11h - 2h00", sat: "10h - 2h00", sun: "11h - 22h00", exception: "" }
const env: Env = { pilote: PROPRIO, envoi: undefined, resendKey: undefined, secret: "secret-du-banc", appUrl: "https://qrowg.test", from: "test" }

let rendus: string[]
let envois: { payload: any; cle: string }[]
let panneA4 = false
/** La base refuse d'inscrire un visuel « prêt », alors que le fichier, lui, est rangé. */
let inscriptionRefusee = false
const deps = {
  rendre: async (scene: any) => {
    rendus.push(scene.format)
    if (scene.format === "a4" && panneA4) throw new Error("rendu A4 indisponible")
    return { octets: Buffer.from(`${scene.format}:${JSON.stringify(scene.elements.map((e: any) => e.lignes))}`), type: scene.format === "a4" ? "application/pdf" : "image/png", extension: (scene.format === "a4" ? "pdf" : "png") as "png" | "pdf" }
  },
  envoyer: async (payload: any, o: { idempotencyKey: string }) => { envois.push({ payload, cle: o.idempotencyKey }); return { id: `re_${envois.length}` } },
}

function ecrireFermeture(debut: string, fin: string | null) {
  const b = base.blocks.find(x => x.type === "opening_hours")!
  const r = avecFermeture(b.content, debut, fin, NOW)
  if (!r.ok) throw new Error(r.phrase)
  b.content = r.content
}
const publier = () => apresPublication(admin, PAGE, "publication", env, deps)

// Le moteur lit l'horloge (« soirées à venir ») : le banc la fige à NOW. Sans
// ça, une soirée du 6 décembre devenait « passée » le 8 et le banc virait au
// rouge un matin, sans qu'une ligne ait changé.
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(NOW) })
afterEach(() => { vi.useRealTimers() })

beforeEach(() => {
  seq = 0; rendus = []; envois = []; panneA4 = false; inscriptionRefusee = false; tableAbsente = null
  fichiers = new Map()
  base = {
    pages: [{ id: PAGE, user_id: PROPRIO, slug: "the-red-fish", title: "The Red Fish", status: "published", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }],
    profiles: [{ id: PROPRIO, plan: "business" }],
    blocks: [
      { id: "b-prof", page_id: PAGE, type: "profile", position: 0, is_visible: true, content: { name: "The Red Fish" } },
      { id: "b-h", page_id: PAGE, type: "opening_hours", position: 1, is_visible: true, content: { ...HORAIRES } },
    ],
    studio_preferences: [{ user_id: PROPRIO, modes: { fermeture: "auto" }, formats: { fermeture: ["story", "post", "a4"] }, destinataire: "gerant@example.com", destinataire_confirme_le: "2026-12-01T00:00:00Z", envoi_auto: true }],
  }
})

describe("Studio — parcours « fermeture exceptionnelle »", () => {
  it("page en brouillon : rien n'est observé, rien n'est rendu", async () => {
    base.pages[0].status = "draft"
    ecrireFermeture("2026-12-24", "2026-12-26")
    expect(await publier()).toEqual({ statut: "ignore", raison: "non_publiee" })
    expect(base.studio_jobs ?? []).toEqual([])
    expect(rendus).toEqual([])
  })

  it("formule sans Studio : rien n'est écrit", async () => {
    base.profiles[0].plan = "starter"
    ecrireFermeture("2026-12-24", "2026-12-26")
    expect(await publier()).toEqual({ statut: "ignore", raison: "formule" })
    expect(base.studio_sources ?? []).toEqual([])
  })

  it("première publication observée : photo prise, aucun pack (pas d'inondation à l'activation)", async () => {
    expect(await publier()).toMatchObject({ statut: "premiere", revision: 1 })
    expect(base.studio_jobs ?? []).toEqual([])
  })

  it("fermeture publiée → tâche, projet, story + post + A4 privés, récapitulatif préparé (pas envoyé sans STUDIO_ENVOI)", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    const o = await publier()
    expect(o).toMatchObject({ statut: "tache", revision: 2, etat: "en_file" })
    expect(base.studio_jobs).toHaveLength(1)
    expect(base.studio_jobs[0].statut).toBe("termine")
    expect(base.studio_projets).toHaveLength(1)
    const p = base.studio_projets[0]
    expect(p.faits).toMatchObject({ debut: "2026-12-24", fin: "2026-12-26", reouverture: "2026-12-27", nom: "The Red Fish" })
    expect(p.identite.couleurs.primaire).toBe("#C8102E")
    expect(base.studio_exports.map(e => [e.format, e.statut]).sort()).toEqual([["a4", "pret"], ["post", "pret"], ["story", "pret"]])
    expect([...fichiers.keys()].sort()).toEqual([
      `${PROPRIO}/${p.id}/v1/fermeture-24-decembre-affiche-a4-v1.pdf`,
      `${PROPRIO}/${p.id}/v1/fermeture-24-decembre-post-v1.png`,
      `${PROPRIO}/${p.id}/v1/fermeture-24-decembre-story-v1.png`,
    ])
    expect(base.studio_supports.map(s => s.support).sort()).toEqual(["affiche", "post", "story"])
    expect(base.studio_envois).toHaveLength(1)
    expect(base.studio_envois[0].statut).toBe("prepare")
    expect(envois).toEqual([])
  })

  it("L7 : la marque du gérant part avec l'annonce née du suivi de la page ; sans marque, rien n'est ajouté", async () => {
    base.studio_preferences[0].marque = { accent: "#1F6FEB", couleurs: "" }
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    expect(base.studio_projets).toHaveLength(1)
    expect(base.studio_projets[0].faits.accent).toBe("#1F6FEB")
    expect(base.studio_projets[0].faits_origine.accent).toBeUndefined()
  })

  it("retry de la même révision : aucun doublon (tâche, projet, export, récap)", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    const tache = base.studio_jobs[0]
    tache.statut = "echec" // simulons une reprise
    await executerTache(admin, tache.id, NOW, env, deps)
    await reprendre(admin, new Date(NOW.getTime() + 3600_000), env, {}, deps)
    expect(base.studio_jobs).toHaveLength(1)
    expect(base.studio_projets).toHaveLength(1)
    expect(base.studio_exports).toHaveLength(3)
    expect(base.studio_envois).toHaveLength(1)
    expect(rendus.sort()).toEqual(["a4", "post", "story"]) // rien n'est rendu deux fois
    // Republier sans changement : rien de nouveau.
    expect(await publier()).toMatchObject({ statut: "sans_changement" })
    expect(base.studio_jobs).toHaveLength(1)
  })

  it("correction de date : même projet, version 2, bonne date locale, retouches gardées, v1 conservée", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    const p = base.studio_projets[0]
    p.retouches = { story: { periode: { dy: 0.04 } } }
    base.studio_supports.find(s => s.support === "story")!.statut = "publie"
    base.studio_supports.find(s => s.support === "story")!.version_publiee = 1
    ecrireFermeture("2026-12-24", "2026-12-27")
    await publier()
    expect(base.studio_projets).toHaveLength(1)
    expect(p.version).toBe(2)
    expect(p.faits.fin).toBe("2026-12-27")
    expect(p.faits.reouverture).toBe("2026-12-29") // lundi fermé chez le Red Fish
    expect(p.retouches).toEqual({ story: { periode: { dy: 0.04 } } })
    expect(base.studio_exports.filter(e => e.version === 1)).toHaveLength(3)
    expect(base.studio_exports.filter(e => e.version === 2 && e.statut === "pret")).toHaveLength(3)
    // La story déjà publiée n'est pas modifiée : elle est à relire.
    expect(base.studio_supports.find(s => s.support === "story")).toMatchObject({ statut: "publie", version_publiee: 1, a_relire: true })
    expect(base.studio_versions.map(v => v.version).sort()).toEqual([1, 2])
    // v480 : le départ du délai « page modifiée → redéclaration », une fois, sans contenu.
    const relus = (base.studio_evenements ?? []).filter(e => e.nom === "support_a_relire")
    expect(relus.map(e => [e.cle, e.format])).toEqual([[`relire:${p.id}:story:2`, "story"]])
  })

  it("deux révisions rapprochées traitées dans le désordre : la plus ancienne n'écrase rien et son mail est remplacé", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    const o2 = await observerPublication(admin, PAGE, "publication", NOW, env) as any
    ecrireFermeture("2026-12-24", "2026-12-28")
    const o3 = await observerPublication(admin, PAGE, "publication", NOW, env) as any
    const prodEnv = { ...env, envoi: "1", resendKey: "re_test" }
    await executerTache(admin, o3.tacheId, NOW, prodEnv, deps)
    await executerTache(admin, o2.tacheId, NOW, prodEnv, deps)
    expect(base.studio_projets).toHaveLength(1)
    // La r3 a créé le projet ; la r2 (ajout) arrive après : ignorée comme obsolète.
    expect(base.studio_projets[0].faits.fin).toBe("2026-12-28")
    expect(base.studio_projets[0].revision_source).toBe(3)
    expect(envois).toHaveLength(1)
    expect(envois[0].payload.subject).toMatch(/Vos visuels sont prêts/)
    expect(base.studio_envois.find(e => e.revision === 2)?.statut).toBe("remplace")
  })

  it("A4 en échec : les PNG sont prêts et téléchargeables ; l'A4 se relance SEUL", async () => {
    await publier()
    panneA4 = true
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    expect(base.studio_jobs[0].statut).toBe("partiel")
    const ex = (f: string) => base.studio_exports.find(e => e.format === f)!
    expect(ex("story").statut).toBe("pret")
    expect(ex("post").statut).toBe("pret")
    expect(ex("a4")).toMatchObject({ statut: "echec", erreur: "rendu A4 indisponible" })
    expect(fichiers.has(ex("story").chemin)).toBe(true)
    panneA4 = false
    rendus = []
    const r = await assurerExport(admin, base.studio_projets[0].id, "a4", deps)
    expect(r.statut).toBe("pret")
    expect(rendus).toEqual(["a4"])
  })

  it("un visuel rendu mais non inscrit en base n'est pas annoncé « prêt » : il ne se téléchargerait pas", async () => {
    await publier()
    panneA4 = true
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    panneA4 = false
    inscriptionRefusee = true
    const id = base.studio_projets[0].id
    expect(await assurerExport(admin, id, "a4", deps)).toMatchObject({ statut: "echec", fichier: null })
    inscriptionRefusee = false
    expect((await assurerExport(admin, id, "a4", deps)).statut).toBe("pret")
  })

  it("le filet relance un fichier en échec SANS tâche derrière (création à la demande), et lui seul", async () => {
    await publier()
    panneA4 = true
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    base.studio_jobs = [] // comme une annonce faite à la demande : aucune tâche
    const a4 = base.studio_exports.find(e => e.format === "a4")!
    expect(a4.statut).toBe("echec")
    panneA4 = false
    rendus = []
    // Trop tôt : l'utilisateur vient peut-être de cliquer « Relancer ».
    await reprendre(admin, new Date(Date.parse(a4.maj_le) + 60_000), env, {}, deps)
    expect(rendus).toEqual([])
    await reprendre(admin, new Date(Date.parse(a4.maj_le) + 3600_000), env, {}, deps)
    expect(rendus).toEqual(["a4"])
    expect(a4.statut).toBe("pret")
    // Plus rien à reprendre ensuite.
    await reprendre(admin, new Date(Date.parse(a4.maj_le) + 7200_000), env, {}, deps)
    expect(rendus).toEqual(["a4"])
  })

  it("le filet ne relance ni un fichier d'une ancienne version, ni au-delà des tentatives", async () => {
    await publier()
    panneA4 = true
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    base.studio_jobs = []
    const a4 = base.studio_exports.find(e => e.format === "a4")!
    const plusTard = new Date(Date.parse(a4.maj_le) + 3600_000)
    rendus = []
    base.studio_projets[0].version = 2
    await reprendre(admin, plusTard, env, {}, deps)
    expect(rendus).toEqual([])
    base.studio_projets[0].version = 1
    a4.tentatives = 4
    await reprendre(admin, plusTard, env, {}, deps)
    expect(rendus).toEqual([])
  })

  it("des tâches à bout d'essais ne masquent pas les suivantes (v513)", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    const vraie = base.studio_jobs[0]
    // Quinze tâches mortes, plus anciennes que la vraie : elles occupaient toute la file.
    base.studio_jobs.unshift(...Array.from({ length: 15 }, (_, i) => ({ id: `morte-${i}`, user_id: PROPRIO, page_id: PAGE, revision: 900 + i, statut: "echec", tentatives: TENTATIVES_MAX, maj_le: "2026-11-01T00:00:00Z", changements: [] })))
    vraie.statut = "echec"; vraie.tentatives = 1
    await reprendre(admin, new Date(NOW.getTime() + 3600_000), env, { max: 15 }, deps)
    expect(vraie.statut).toBe("termine")
  })

  it("J7 : passé sa limite, la reprise ne commence plus rien — ni tâche, ni fichier", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    const t = base.studio_jobs[base.studio_jobs.length - 1]
    t.statut = "echec"; t.tentatives = 1
    const rendusAvant = rendus.length
    expect(await reprendre(admin, new Date(NOW.getTime() + 3600_000), env, { max: 15, jusqua: Date.now() - 1 }, deps)).toBe(0)
    expect(t.statut).toBe("echec")
    expect(rendus.length).toBe(rendusAvant)
    // Sans limite, la même tâche est reprise.
    await reprendre(admin, new Date(NOW.getTime() + 3600_000), env, { max: 15 }, deps)
    expect(t.statut).toBe("termine")
  })

  it("le fichier en échec d'une ancienne version quitte la file au lieu d'y rester en tête", async () => {
    await publier()
    panneA4 = true
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    base.studio_jobs = []
    const a4 = base.studio_exports.find(e => e.format === "a4")!
    base.studio_projets[0].version = 2
    await reprendre(admin, new Date(Date.parse(a4.maj_le) + 3600_000), env, {}, deps)
    expect(base.studio_exports.some(e => e.id === a4.id)).toBe(false)
    expect(base.studio_exports.filter(e => e.statut === "pret"), "les fichiers prêts ne sont pas touchés").toHaveLength(2)
  })

  it("la purge retire les fichiers des versions remplacées depuis un mois, jamais la version courante", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    const avant = base.studio_exports.length
    expect(avant).toBe(3)
    const dansDeuxMois = new Date(NOW.getTime() + 60 * 86_400_000)
    expect(await purgerAnciensFichiers(admin, dansDeuxMois), "version courante : rien ne part").toBe(0)
    base.studio_projets[0].version = 2
    expect(await purgerAnciensFichiers(admin, new Date(NOW.getTime() + 10 * 86_400_000)), "trop récent").toBe(0)
    expect(await purgerAnciensFichiers(admin, dansDeuxMois)).toBe(3)
    expect(base.studio_exports).toEqual([])
    expect(fichiers.size).toBe(0)
  })

  it("J8 : cent cinquante fichiers anciens mais courants ne bloquent plus la purge — elle avance jusqu'aux remplacés", async () => {
    const vieux = new Date(NOW.getTime() - 90 * 86_400_000)
    const date = (i: number) => new Date(vieux.getTime() + i * 60_000).toISOString()
    base.studio_projets = [{ id: "stable", version: 1 }, { id: "change", version: 3 }]
    base.studio_exports = [
      ...Array.from({ length: 150 }, (_, i) => ({ id: `s${i}`, projet_id: "stable", version: 1, statut: "pret", chemin: `u/stable/v1/${i}.png`, maj_le: date(i) })),
      ...Array.from({ length: 5 }, (_, i) => ({ id: `c${i}`, projet_id: "change", version: 2, statut: "pret", chemin: `u/change/v2/${i}.png`, maj_le: date(200 + i) })),
    ]
    for (const x of base.studio_exports) fichiers.set(x.chemin, Buffer.from("x"))
    expect(await purgerAnciensFichiers(admin, NOW)).toBe(5)
    expect(base.studio_exports).toHaveLength(150)
    expect([...fichiers.keys()].some(c => c.includes("change"))).toBe(false)
  })

  it("une panne de rendu rejoint le suivi des erreurs", async () => {
    await publier()
    panneA4 = true
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    expect(signalees.some(m => m.includes("Studio") && m.includes("rendu A4 indisponible"))).toBe(true)
  })

  it("J9 : un rendu qui échoue à sa dernière tentative est dit abandonné, une fois", async () => {
    await publier()
    panneA4 = true
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    const id = base.studio_projets[0].id
    const abandons = () => signalees.filter(m => m.includes("rendu a4 abandonné")).length
    for (let i = 0; i < 6 && !abandons(); i++) {
      const ex = base.studio_exports.find((x: any) => x.format === "a4")
      if (ex) ex.maj_le = new Date(0).toISOString()
      await assurerExport(admin, id, "a4", deps)
    }
    expect(base.studio_exports.find((x: any) => x.format === "a4")?.tentatives).toBe(4)
    expect(abandons()).toBe(1)
    expect(signalees.find(m => m.includes("abandonné"))).not.toMatch(/Comptoir|fermeture|24/i)
  })

  it("le récapitulatif ne part qu'une fois, même relancé, et la clé d'idempotence est transmise", async () => {
    const prodEnv = { ...env, envoi: "1", resendKey: "re_test" }
    await apresPublication(admin, PAGE, "publication", prodEnv, deps)
    ecrireFermeture("2026-12-24", "2026-12-26")
    await apresPublication(admin, PAGE, "publication", prodEnv, deps)
    expect(envois).toHaveLength(1)
    expect(envois[0].cle).toBe(`studio-${PAGE}:2:gerant@example.com`)
    expect(envois[0].payload.attachments.map((a: any) => a.filename).sort()).toEqual(["fermeture-24-decembre-affiche-a4-v1.pdf", "fermeture-24-decembre-post-v1.png", "fermeture-24-decembre-story-v1.png"])
    expect(envois[0].payload.text).toBeTruthy()
    // Relance d'un export, puis du récap : rien ne repart.
    await assurerExport(admin, base.studio_projets[0].id, "a4", deps)
    await preparerRecap(admin, base.studio_jobs[0].id, prodEnv, deps, true)
    expect(envois).toHaveLength(1)
  })

  it("le contenu saisi est échappé dans le mail", async () => {
    const prodEnv = { ...env, envoi: "1", resendKey: "re_test" }
    base.blocks[0].content.name = `<img src=x onerror=alert(1)>`
    await apresPublication(admin, PAGE, "publication", prodEnv, deps)
    ecrireFermeture("2026-12-24", null)
    await apresPublication(admin, PAGE, "publication", prodEnv, deps)
    expect(envois[0].payload.html).not.toContain("<img src=x")
  })

  it("mode « Me proposer » (hors pilote) : la tâche attend la confirmation, rien n'est créé avant", async () => {
    const horsPilote = { ...env, pilote: "" }
    await apresPublication(admin, PAGE, "publication", horsPilote, deps)
    ecrireFermeture("2026-12-24", "2026-12-26")
    const o = await apresPublication(admin, PAGE, "publication", horsPilote, deps)
    expect(o).toMatchObject({ statut: "tache", etat: "a_confirmer" })
    expect(base.studio_projets ?? []).toEqual([])
    await reprendre(admin, new Date(NOW.getTime() + 3600_000), horsPilote, {}, deps)
    expect(base.studio_projets ?? []).toEqual([]) // le filet ne confirme pas à la place du gérant
    await executerTache(admin, base.studio_jobs[0].id, NOW, horsPilote, deps, { confirmee: true })
    expect(base.studio_projets).toHaveLength(1)
  })

  it("à la demande : une fermeture déjà en ligne avant l'activation se prépare, puis se met à jour", async () => {
    ecrireFermeture("2026-12-24", "2026-12-26")
    base.studio_preferences[0].modes = { fermeture: "demande" }
    await publier() // première observation
    const r = await preparerALaDemande(admin, PAGE, NOW, env, deps)
    expect(r.projets).toHaveLength(1)
    expect(base.studio_exports.filter(e => e.statut === "pret")).toHaveLength(3)
    // Une correction publiée ensuite actualise CE projet (même clé), en mode demande… sans rien générer d'office.
    ecrireFermeture("2026-12-24", "2026-12-28")
    expect(await publier()).toMatchObject({ statut: "tache", etat: "ignore" })
    const r2 = await preparerALaDemande(admin, PAGE, NOW, env, deps)
    expect(r2.projets).toEqual(r.projets)
  })

  it("une panne de base pendant le traitement n'atteint jamais la publication", async () => {
    const casse = { ...admin, from: () => { throw new Error("base injoignable") } }
    await expect(apresPublication(casse, PAGE, "publication", env, deps)).resolves.toBeNull()
  })
})

// ── Étape 2 : soirées, programmes, rappels, annulations, reports ────────────

describe("Studio — soirées et programme, de la publication au rappel", () => {
  const evenement = (id: string, position: number, content: Record<string, string>, page = PAGE) => ({ id, page_id: page, type: "event_info", position, is_visible: true, content })
  const bloc = (id: string) => base.blocks.find(b => b.id === id)!
  const projet = (usage: string, titre?: string) => base.studio_projets.find(p => p.usage === usage && (!titre || String(p.faits.titre ?? "").includes(titre)))!
  const support = (p: any, s: string) => base.studio_supports.find(x => x.projet_id === p.id && x.support === s)!
  const file = () => fileDesRappels(base.studio_supports as any[], new Map(base.studio_projets.map(p => [p.id, p as any])), "2026-12-01")
  const prodEnv = { ...env, envoi: "1", resendKey: "re_test" }

  async function deuxSoirees(e: Env = env) {
    base.studio_preferences[0].modes = { fermeture: "auto", soiree: "auto", programme: "auto" }
    base.studio_preferences[0].formats = { fermeture: ["story", "post", "a4"], soiree: ["post", "story", "rappel"], programme: ["story", "post"] }
    await apresPublication(admin, PAGE, "publication", e, deps) // première observation : rien
    base.blocks.push(
      evenement("b-s1", 2, { name: "Soirée quiz", date: "2026-12-12", time: "21h", price: "" }),
      evenement("b-s2", 3, { name: "Années 80-90", date: "2026-12-19", time: "21h", price: "5 €" }),
    )
    return apresPublication(admin, PAGE, "publication", e, deps)
  }

  it("deux soirées publiées ensemble → un pack par soirée + le programme du mois, un seul récapitulatif", async () => {
    expect(await deuxSoirees()).toMatchObject({ statut: "tache", etat: "en_file" })
    expect(base.studio_projets.map(p => p.usage).sort()).toEqual(["programme", "soiree", "soiree"])
    expect(projet("programme").faits).toMatchObject({ titre: "Programme de décembre", nombre: "2", e1_titre: "Soirée quiz", e2_titre: "Années 80-90" })
    expect(base.studio_exports.filter(e => e.statut === "pret")).toHaveLength(3 + 3 + 2)
    expect(support(projet("soiree", "Années"), "rappel")).toMatchObject({ statut: "a_faire", echeance: "2026-12-19" })
    expect(file().map(r => r.echeance)).toEqual(["2026-12-12", "2026-12-19"])
    expect(base.studio_envois).toHaveLength(1)
    expect([...fichiers.keys()].some(k => k.endsWith("annees-80-90-story-rappel-v1.png"))).toBe(true)
  })

  it("corriger la 2e soirée : SON pack et le programme suivent, sans doublon ; la 1re n'est pas touchée", async () => {
    await deuxSoirees()
    const s1 = projet("soiree", "quiz"), s2 = projet("soiree", "Années"), prog = projet("programme")
    s1.retouches = { post: { titre: { dy: 0.02 } } }
    const avantS1 = JSON.stringify(s1)
    const exportsS1 = base.studio_exports.filter(e => e.projet_id === s1.id).length
    rendus = []
    bloc("b-s2").content.time = "22h"
    await publier()
    expect(base.studio_projets).toHaveLength(3)
    expect(s2).toMatchObject({ version: 2, faits: { heure: "22h" } })
    expect(prog).toMatchObject({ version: 2, faits: { e2_heure: "22h", e1_heure: "21h" } })
    expect(JSON.stringify(s1)).toBe(avantS1) // ni version, ni retouches, ni faits
    expect(base.studio_exports.filter(e => e.projet_id === s1.id)).toHaveLength(exportsS1)
    expect(rendus.sort()).toEqual(["post", "post", "rappel", "story", "story"]) // pack de la 2e + programme, rien d'autre
  })

  it("« ANNULÉ » écrit sur la page : annonce d'annulation prête, rappel sorti de la file, programme qui le dit", async () => {
    await deuxSoirees()
    const s2 = projet("soiree", "Années")
    bloc("b-s2").content.name = "ANNULÉ — Années 80-90"
    await publier()
    expect(base.studio_projets).toHaveLength(3) // la même soirée, pas une nouvelle
    expect(s2.faits).toMatchObject({ statut: "annulee", titre: "Années 80-90" })
    expect(s2.alertes.join(" ")).toMatch(/annulée/)
    expect(support(s2, "rappel")).toMatchObject({ statut: "ecarte" })
    expect(support(s2, "rappel").historique.at(-1)).toMatchObject({ raison: "soiree_annulee" })
    expect(support(s2, "post")).toMatchObject({ statut: "a_faire" }) // l'annonce d'annulation reste à publier
    expect(file().map(r => r.projetId)).toEqual([projet("soiree", "quiz").id])
    expect(projet("programme").faits.e2_statut).toBe("annulee")
    expect(base.studio_exports.some(e => e.projet_id === s2.id && e.version === 2 && e.statut === "pret")).toBe(true)
  })

  it("soirée RETIRÉE de la page : rien n'est annoncé ni rendu, le rappel quitte la file, le gérant tranchera", async () => {
    await deuxSoirees()
    const s2 = projet("soiree", "Années")
    rendus = []
    base.blocks = base.blocks.filter(b => b.id !== "b-s2")
    await publier()
    expect(s2.etat).toBe("source_annulee")
    expect(base.studio_exports.filter(e => e.projet_id === s2.id && e.version > 1)).toEqual([])
    expect(support(s2, "rappel").echeance).toBeNull()
    expect(file().map(r => r.projetId)).toEqual([projet("soiree", "quiz").id])
    expect(projet("programme").faits).toMatchObject({ nombre: "1", e1_titre: "Soirée quiz", e2_titre: "" })
    expect(rendus.sort()).toEqual(["post", "story"]) // seul le programme est refait
  })

  it("date changée APRÈS une publication déclarée : à relire, nouvelle date à confirmer, rien de diffusé n'est modifié", async () => {
    await deuxSoirees()
    const s1 = projet("soiree", "quiz")
    Object.assign(support(s1, "post"), { statut: "publie", version_publiee: 1 })
    const fichierV1 = base.studio_exports.find(e => e.projet_id === s1.id && e.format === "post")!.chemin
    bloc("b-s1").content.date = "2026-12-13"
    await publier()
    expect(s1).toMatchObject({ version: 2, etat: "a_confirmer", a_confirmer: ["date"], faits: { date: "2026-12-13" } })
    expect(s1.alertes.join(" ")).toMatch(/déjà annoncée/)
    expect(support(s1, "post")).toMatchObject({ statut: "publie", version_publiee: 1, a_relire: true })
    expect(support(s1, "rappel").echeance).toBeNull() // pas de rappel sur une date non confirmée
    expect(fichiers.has(fichierV1)).toBe(true) // le fichier diffusé existe toujours, intact
  })

  it("annonce liée à l'alcool : mention sanitaire, et aucun fichier joint au mail avant relecture", async () => {
    base.studio_preferences[0].modes = { soiree: "auto" }
    base.studio_preferences[0].formats = { soiree: ["post", "story"] }
    await apresPublication(admin, PAGE, "publication", prodEnv, deps)
    base.blocks.push(evenement("b-v", 2, { name: "Dégustation de vins nature", date: "2026-12-10", time: "19h" }))
    await apresPublication(admin, PAGE, "publication", prodEnv, deps)
    const p = projet("soiree")
    expect(p).toMatchObject({ alcool: true, etat: "a_relire", faits: { mention: MENTION_ALCOOL } })
    expect(envois).toHaveLength(1)
    expect(envois[0].payload.attachments).toEqual([])
    expect(envois[0].payload.html).toMatch(/parle d&#39;alcool|parle d'alcool/)
  })

  it("deux pages du même compte annoncent la même soirée : deux projets, jamais l'un écrasant l'autre", async () => {
    base.studio_preferences[0].modes = { soiree: "auto" }
    base.pages.push({ ...base.pages[0], id: "page-2", slug: "the-red-fish-2" })
    base.blocks.push({ ...base.blocks[1], id: "b-h2", page_id: "page-2" })
    await publier()
    await apresPublication(admin, "page-2", "publication", env, deps)
    base.blocks.push(evenement("b-a", 2, { name: "Quiz", date: "2026-12-12" }), evenement("b-b", 2, { name: "Quiz", date: "2026-12-12" }, "page-2"))
    await publier()
    await apresPublication(admin, "page-2", "publication", env, deps)
    const soirees = base.studio_projets.filter(p => p.usage === "soiree")
    expect(soirees).toHaveLength(2)
    expect(soirees.map(p => p.page_id).sort()).toEqual([PAGE, "page-2"])
    expect(new Set(soirees.map(p => p.source_cle)).size).toBe(2)
  })

  it("programme dense (six soirées) : story et post en deux écrans, nommés 1sur2 / 2sur2", async () => {
    base.studio_preferences[0].modes = { soiree: "auto", programme: "auto" }
    base.studio_preferences[0].formats = { soiree: ["post"], programme: ["story", "post"] }
    await publier()
    for (let i = 1; i <= 6; i++) base.blocks.push(evenement(`b-d${i}`, 1 + i, { name: `Soirée ${i}`, date: `2026-12-${String(2 + i * 4).padStart(2, "0")}` }))
    await publier()
    const prog = projet("programme")
    expect(prog.faits.nombre).toBe("6")
    const ex = base.studio_exports.filter(e => e.projet_id === prog.id)
    expect(ex.map(e => `${e.format}-${e.ecran}`).sort()).toEqual(["post-1", "post-2", "story-1", "story-2"])
    expect(ex.every(e => e.statut === "pret")).toBe(true)
    expect(ex.map(e => e.fichier).sort()).toContain("programme-decembre-story-2sur2-v1.png")
  })

  it("à la demande : les soirées à venir de la page et leur programme, sans attendre une publication", async () => {
    base.studio_preferences[0].modes = { soiree: "demande", programme: "demande" }
    base.studio_preferences[0].formats = { soiree: ["post"], programme: ["story"] }
    base.blocks.push(evenement("b-s1", 2, { name: "Soirée quiz", date: "2026-12-12" }), evenement("b-s2", 3, { name: "Années 80-90", date: "2026-12-19" }))
    await publier() // première observation : la page annonçait déjà ses soirées
    expect(base.studio_projets ?? []).toEqual([])
    const r = await preparerALaDemande(admin, PAGE, NOW, env, deps, "soirees")
    expect(r.projets).toHaveLength(3)
    expect(base.studio_projets.map(p => p.usage).sort()).toEqual(["programme", "soiree", "soiree"])
    // Relancer ne duplique rien.
    expect((await preparerALaDemande(admin, PAGE, NOW, env, deps, "soirees")).projets.sort()).toEqual([...r.projets].sort())
    expect(base.studio_projets).toHaveLength(3)
  })

  it("J2 : les fichiers d'une annonce se rendent deux par deux, la version n'est figée qu'une fois", async () => {
    base.studio_preferences[0].modes = { soiree: "demande", programme: "demande" }
    base.studio_preferences[0].formats = { soiree: ["post", "story", "a4", "carre"], programme: [] }
    base.blocks.push(evenement("b-s1", 2, { name: "Soirée quiz", date: "2026-12-12" }))
    await publier()
    let enCours = 0, maxi = 0
    const espion = { ...deps, rendre: async (s: any) => { enCours++; maxi = Math.max(maxi, enCours); await new Promise(r => setTimeout(r, 5)); try { return await deps.rendre(s) } finally { enCours-- } } }
    const r = await preparerALaDemande(admin, PAGE, NOW, env, espion, "soirees")
    expect(maxi).toBe(2)
    const id = r.projets.find(i => base.studio_projets.find(p => p.id === i)?.usage === "soiree")!
    expect(base.studio_exports.filter(x => x.projet_id === id && x.statut === "pret").length).toBeGreaterThanOrEqual(3)
    const versions = (base.studio_versions ?? []).filter(v => v.projet_id === id)
    expect(versions.map(v => v.version)).toEqual([...new Set(versions.map(v => v.version))])
  })

  it("J1 : passé le temps donné, toutes les annonces sont faites mais aucun rendu ne commence — remis à l'ouverture", async () => {
    base.studio_preferences[0].modes = { soiree: "demande", programme: "demande" }
    base.studio_preferences[0].formats = { soiree: ["post"], programme: ["story"] }
    base.blocks.push(evenement("b-s1", 2, { name: "Soirée quiz", date: "2026-12-12" }), evenement("b-s2", 3, { name: "Années 80-90", date: "2026-12-19" }))
    await publier()
    const avant = rendus.length
    const r = await preparerALaDemande(admin, PAGE, NOW, env, deps, "soirees", { jusqua: Date.now() - 1 })
    expect(r.projets).toHaveLength(3)
    expect(r.remis).toBe(3)
    expect(rendus.length).toBe(avant)
    // Sans limite, la même demande prépare les fichiers, sans refaire de création.
    const r2 = await preparerALaDemande(admin, PAGE, NOW, env, deps, "soirees")
    expect(r2.remis).toBeUndefined()
    expect(rendus.length).toBeGreaterThan(avant)
    expect(base.studio_projets).toHaveLength(3)
  })

  it("P1.5 : UNE soirée choisie par sa clé — un seul projet, pas de programme, et la même clé rouvre le même", async () => {
    base.studio_preferences[0].modes = { soiree: "demande", programme: "demande" }
    base.studio_preferences[0].formats = { soiree: ["post"], programme: ["story"] }
    base.blocks.push(evenement("b-s1", 2, { name: "Soirée quiz", date: "2026-12-12" }), evenement("b-s2", 3, { name: "Années 80-90", date: "2026-12-19" }))
    await publier()
    const cle = (base.studio_sources[0].faits.soirees as { cle: string; titre: string }[]).find(s => s.titre === "Années 80-90")!.cle
    const r = await preparerALaDemande(admin, PAGE, NOW, env, deps, "soirees", { cle })
    expect(r.projets).toHaveLength(1)
    expect(base.studio_projets.map(p => [p.usage, p.faits.titre])).toEqual([["soiree", "Années 80-90"]])
    expect((await preparerALaDemande(admin, PAGE, NOW, env, deps, "soirees", { cle })).projets).toEqual(r.projets)
    expect(base.studio_projets).toHaveLength(1)
    expect(await preparerALaDemande(admin, PAGE, NOW, env, deps, "soirees", { cle: "inconnue" })).toMatchObject({ projets: [], raison: "aucune_soiree" })
  })

  it("recette « page et soirée » : une soirée parmi trois, choisie deux fois EN MÊME TEMPS (double clic, deux onglets) → un seul projet", async () => {
    base.studio_preferences[0].modes = { soiree: "demande", programme: "demande" }
    base.studio_preferences[0].formats = { soiree: ["post"], programme: ["story"] }
    base.blocks.push(
      evenement("b-s1", 2, { name: "Soirée quiz", date: "2026-12-12" }),
      evenement("b-s2", 3, { name: "Années 80-90", date: "2026-12-19" }),
      evenement("b-s3", 4, { name: "Karaoké", date: "2026-12-26" }),
    )
    await publier()
    const cle = (base.studio_sources[0].faits.soirees as { cle: string; titre: string }[]).find(s => s.titre === "Karaoké")!.cle
    const [a, b] = await Promise.all([
      preparerALaDemande(admin, PAGE, NOW, env, deps, "soirees", { cle }),
      preparerALaDemande(admin, PAGE, NOW, env, deps, "soirees", { cle }),
    ])
    expect(base.studio_projets.map(p => p.faits.titre)).toEqual(["Karaoké"])
    expect(new Set([...a.projets, ...b.projets])).toEqual(new Set([base.studio_projets[0].id]))
    expect(base.studio_exports.filter(e => e.statut === "pret").map(e => e.format)).toEqual(["post"])
  })
})

// ── Relecture sécurité : le QR imprimé ne mène que chez QRowg ───────────────

describe("Studio — QR imprimé", () => {
  it("une ligne qui porterait le QR d'un site tiers : l'affiche sort SANS QR ; celui de QRowg passe", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    const p = base.studio_projets[0]
    const scenes: any[] = []
    const espion = { ...deps, rendre: async (s: any) => { scenes.push(s); return deps.rendre(s) } }
    p.faits = { ...p.faits, qr: "https://hameconnage.test/q" }; p.version = 2
    await assurerExport(admin, p.id, "a4", espion)
    expect(scenes.at(-1).elements.some((e: any) => e.genre === "qr")).toBe(false)
    p.faits = { ...p.faits, qr: "https://qrowg.com/q/tableRF" }; p.version = 3
    await assurerExport(admin, p.id, "a4", espion)
    expect(scenes.at(-1).elements.some((e: any) => e.genre === "qr")).toBe(true)
  })
})

// ── Mesure de l'usage ────────────────────────────────────────────────────────

describe("Studio — mesure de l'usage (événements invariants)", () => {
  const evts = (nom?: string) => (base.studio_evenements ?? []).filter(e => !nom || e.nom === nom)

  it("une publication : une préparation, un rendu réussi par fichier (durée, poids), aucun contenu ; un retry ne recompte rien", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    expect(evts("preparation_demarree")).toEqual([expect.objectContaining({ user_id: PROPRIO, origine: "publication" })])
    expect(evts("export_reussi").map(e => e.format).sort()).toEqual(["a4", "post", "story"])
    for (const e of evts("export_reussi")) { expect(e.octets).toBeGreaterThan(0); expect(e.duree_ms).toBeGreaterThanOrEqual(0); expect(e.usage).toBe("fermeture") }
    expect(JSON.stringify(base.studio_evenements)).not.toMatch(/Red Fish|Fermeture exceptionnelle|2026-12-2|Reims|gerant@/)
    const n = evts().length
    await apresPublication(admin, PAGE, "publication", env, deps) // même révision : rien de neuf
    await executerTache(admin, base.studio_jobs[0].id, NOW, env, deps)
    expect(evts()).toHaveLength(n)
  })

  it("rendu A4 en échec puis relancé : un échec et un succès, chacun compté une fois", async () => {
    await publier()
    panneA4 = true
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    expect(evts("export_echoue")).toEqual([expect.objectContaining({ format: "a4" })])
    panneA4 = false
    await assurerExport(admin, base.studio_projets[0].id, "a4", deps)
    expect(evts("export_reussi").filter(e => e.format === "a4")).toHaveLength(1)
  })

  it("deuxième création exportée un AUTRE jour : notée une fois par compte ; même jour : non", async () => {
    base.studio_preferences[0].modes = { fermeture: "auto", horaires: "auto" }
    base.studio_preferences[0].formats = { fermeture: ["post"], horaires: ["post"] }
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    // Même jour, une autre création : pas encore « revenu ».
    base.blocks.find(b => b.id === "b-h")!.content.sun = "Fermé"
    await publier()
    expect(evts("seconde_creation_autre_jour")).toEqual([])
    // Trois jours plus tard, une nouvelle création.
    vi.setSystemTime(new Date(NOW.getTime() + 3 * 864e5))
    base.blocks.find(b => b.id === "b-h")!.content.sat = "10h - 1h00"
    ecrireFermeture("2026-12-30", "2026-12-31")
    await publier()
    expect(evts("seconde_creation_autre_jour")).toEqual([expect.objectContaining({ cle: `seconde:${PROPRIO}`, user_id: PROPRIO })])
  })

  it("table absente ou base en panne : la mesure se tait, la préparation continue", async () => {
    const sansTable = { ...admin, from: (t: string) => (t === "studio_evenements" ? (() => { throw new Error("relation does not exist") })() : admin.from(t)) }
    await apresPublication(sansTable, PAGE, "publication", env, deps)
    ecrireFermeture("2026-12-24", "2026-12-26")
    expect(await apresPublication(sansTable, PAGE, "publication", env, deps)).toMatchObject({ statut: "tache" })
    expect(base.studio_exports.filter(e => e.statut === "pret")).toHaveLength(3)
  })
})

// ── Horaires permanents ──────────────────────────────────────────────────────

describe("Studio — horaires permanents", () => {
  const horaires = () => base.blocks.find(b => b.id === "b-h")!
  beforeEach(() => {
    base.studio_preferences[0].modes = { fermeture: "auto", horaires: "auto" }
    base.studio_preferences[0].formats = { fermeture: ["story", "post", "a4"], horaires: ["post", "story", "a4"] }
  })

  it("horaires changés → un visuel et l'affiche de porte, clé de la page ; corrigés → le MÊME projet suit", async () => {
    await publier()
    horaires().content = { ...HORAIRES, sun: "Fermé" }
    expect(await publier()).toMatchObject({ statut: "tache", etat: "en_file" })
    expect(base.studio_projets).toHaveLength(1)
    const p = base.studio_projets[0]
    expect(p.usage).toBe("horaires")
    expect(String(p.source_cle)).toContain(PAGE)
    expect(p.faits).toMatchObject({ h1_jours: "Lundi", h1_heures: "Fermé", h2_jours: "Du mardi au jeudi", h5_jours: "Dimanche", h5_heures: "Fermé", date_effet: "", nom: "The Red Fish" })
    expect([...fichiers.keys()].map(k => k.split("/").pop()).sort()).toEqual(["horaires-affiche-a4-v1.pdf", "horaires-post-v1.png", "horaires-story-v1.png"])
    // La date d'effet donnée dans le Studio survit à la correction suivante (elle n'est pas un fait du site).
    p.faits = { ...p.faits, date_effet: "2027-01-05" }
    horaires().content = { ...HORAIRES, sun: "Fermé", sat: "10h - 1h00" }
    await publier()
    expect(base.studio_projets).toHaveLength(1)
    expect(base.studio_projets[0]).toMatchObject({ version: 2 })
    expect(base.studio_projets[0].faits).toMatchObject({ date_effet: "2027-01-05" })
  })

  it("ponctuation seule (tirets, casse) : la photo suit, aucun pack", async () => {
    await publier()
    horaires().content = { ...HORAIRES, tue: "11h – 00h00", wed: "11h-00h00", sun: "11h - 22h" }
    expect(await publier()).not.toMatchObject({ statut: "tache" })
    expect(base.studio_projets ?? []).toEqual([])
    expect(rendus).toEqual([])
  })

  it("à la demande : les horaires déjà en ligne se préparent sans attendre un changement", async () => {
    base.studio_preferences[0].modes = { horaires: "demande" }
    await publier()
    const r = await preparerALaDemande(admin, PAGE, NOW, env, deps, "horaires")
    expect(r.projets).toHaveLength(1)
    expect((await preparerALaDemande(admin, PAGE, NOW, env, deps, "horaires")).projets).toEqual(r.projets)
    base.blocks = base.blocks.filter(b => b.id !== "b-h")
    expect(await preparerALaDemande(admin, PAGE, NOW, env, deps, "horaires")).toMatchObject({ projets: [], raison: "aucun_horaire" })
  })
})

// v534 — le Studio lit la carte : l'ardoise du jour écrite dans Ma carte propose « Menu du jour ».
describe("Studio — l'ardoise du jour", () => {
  const MARDI = [{ nom: "Blanquette de veau", prix: "14 €", desc: "Riz pilaf" }, { nom: "Tarte tatin", prix: "6 €", desc: "" }]
  const MERCREDI = [{ nom: "Pot-au-feu", prix: "15 €", desc: "" }, { nom: "Île flottante", prix: "6 €", desc: "" }, { nom: "Café gourmand", prix: "7 €", desc: "" }]
  const ardoise = () => base.blocks.find(b => b.type === "plat_du_jour")
  /** Le geste de Ma carte : l'ardoise écrite ou réécrite, datée du jour du commerce. */
  function ecrire(plats: PlatSaisi[]) {
    const b = ardoise()
    const r = b ? ardoiseEcrite(b.content, plats, new Date()) : ardoiseNeuve(plats, new Date(), null)
    if (!r.ok) throw new Error(r.phrase)
    if (b) b.content = r.content
    else base.blocks.push({ id: "b-ard", page_id: PAGE, type: "plat_du_jour", position: 2, is_visible: true, content: r.content })
  }
  const lendemain = () => vi.setSystemTime(new Date("2026-12-02T09:00:00Z"))
  const menus = () => (base.studio_projets ?? []).filter(p => p.usage === "menu")
  beforeEach(() => {
    base.studio_preferences[0].modes = { fermeture: "auto", menu: "auto" }
    base.studio_preferences[0].formats = { fermeture: ["story", "post", "a4"], menu: ["post", "story"] }
  })

  it("une ardoise déjà en ligne quand le Studio découvre la page : photographiée, rien n'est annoncé", async () => {
    ecrire(MARDI)
    expect(await publier()).toMatchObject({ statut: "premiere" })
    expect(base.studio_sources[0].faits.ardoise).toEqual({ date: "2026-12-01", titre: "L'ardoise du jour", permanente: false, plats: [{ nom: "Blanquette de veau", prix: "14 €" }, { nom: "Tarte tatin", prix: "6 €" }] })
    expect(menus()).toEqual([])
  })

  it("une photo prise avant la v534 ne connaissait pas l'ardoise : sa première lecture n'annonce rien, la suivante oui", async () => {
    await publier()
    delete base.studio_sources[0].faits.ardoise
    ecrire(MARDI)
    expect(await publier()).toMatchObject({ statut: "sans_changement" })
    expect(base.studio_sources[0].faits.ardoise.plats).toHaveLength(2)
    ecrire([MARDI[0]])
    expect(await publier()).toMatchObject({ statut: "tache" })
    expect(menus()).toHaveLength(1)
  })

  it("ardoise écrite → « Menu du jour » : une ligne par plat, son prix, son jour ; les fichiers sont préparés", async () => {
    await publier()
    ecrire(MARDI)
    const o = await publier()
    expect(o).toMatchObject({ statut: "tache", etat: "en_file" })
    expect((o as any).changements).toMatchObject([{ usage: "menu", cle: "ardoise", genre: "ajout", champs: ["date", "titre", "plats"] }])
    expect(menus()).toHaveLength(1)
    const p = menus()[0]
    expect(p).toMatchObject({ source_type: "page", source_cle: `${PAGE}:ardoise`, version: 1, etat: "pret" })
    expect(p.faits).toMatchObject({ surtitre: "L'ardoise du jour", quand: "Mardi 1 décembre", p1_nom: "Blanquette de veau", p1_prix: "14 €", p2_nom: "Tarte tatin", p2_prix: "6 €", p3_nom: "", formule: "", nom: "The Red Fish" })
    expect(rendus.sort()).toEqual(["post", "story"])
  })

  it("réécrite le même jour → le MÊME projet, version 2 ; à la ponctuation près → rien", async () => {
    await publier(); ecrire(MARDI); await publier()
    ecrire([{ ...MARDI[0], prix: "13 €" }, MARDI[1]])
    expect(await publier()).toMatchObject({ statut: "tache", changements: [{ usage: "menu", genre: "modification", champs: ["plats"] }] })
    expect(menus()).toHaveLength(1)
    expect(menus()[0]).toMatchObject({ version: 2 })
    expect(menus()[0].faits.p1_prix).toBe("13 €")
    ecrire([{ ...MARDI[0], nom: "blanquette de veau !", prix: "13€" }, MARDI[1]])
    expect(await publier()).toMatchObject({ statut: "sans_changement" })
    expect(menus()[0]).toMatchObject({ version: 2 })
  })

  it("le lendemain : l'ardoise d'hier n'est plus montrée (rien à dire) ; celle du jour reprend le même projet, sans heurter les retouches d'hier", async () => {
    await publier(); ecrire(MARDI); await publier()
    // Hier, le gérant a retouché une ligne et le titre dans le Studio.
    menus()[0].faits = { ...menus()[0].faits, p1_nom: "Blanquette de veau à l'ancienne", surtitre: "Le menu du midi" }
    lendemain()
    expect(await publier()).toMatchObject({ statut: "sans_changement" })
    expect(base.studio_sources[0].faits.ardoise).toBeNull()
    expect(menus()[0]).toMatchObject({ version: 1, etat: "pret" })
    ecrire(MERCREDI)
    expect(await publier()).toMatchObject({ statut: "tache", changements: [{ usage: "menu", genre: "ajout" }] })
    expect(menus()).toHaveLength(1)
    const p = menus()[0]
    expect(p).toMatchObject({ version: 2, etat: "pret", conflits: [] })
    expect(p.faits).toMatchObject({ surtitre: "Le menu du midi", quand: "Mercredi 2 décembre", p1_nom: "Pot-au-feu", p2_nom: "Île flottante", p3_nom: "Café gourmand", p3_prix: "7 €" })
  })

  it("mode « Me proposer » : une proposition par ardoise — celle d'aujourd'hui remplace celle d'hier, et une vieille proposition ne ressort pas un vieux menu", async () => {
    base.studio_preferences[0].modes = { menu: "proposer" }
    await publier(); ecrire(MARDI)
    const hier = await publier() as any
    expect(hier).toMatchObject({ statut: "tache", etat: "a_confirmer" })
    expect(menus()).toEqual([])
    lendemain(); ecrire(MERCREDI)
    const jour = await publier() as any
    expect(jour).toMatchObject({ statut: "tache", etat: "a_confirmer" })
    expect(base.studio_jobs.filter(t => t.statut === "a_confirmer").map(t => t.id)).toEqual([jour.tacheId])
    expect(base.studio_jobs.find(t => t.id === hier.tacheId)).toMatchObject({ statut: "ignore" })
    // Même confirmée de force, la proposition d'hier ne fabrique rien : la page ne montre plus ce menu.
    base.studio_jobs.find(t => t.id === hier.tacheId)!.statut = "a_confirmer"
    await executerTache(admin, hier.tacheId, new Date(), env, deps, { confirmee: true })
    expect(menus()).toEqual([])
    await executerTache(admin, jour.tacheId, new Date(), env, deps, { confirmee: true })
    expect(menus()).toHaveLength(1)
    expect(menus()[0].faits.p1_nom).toBe("Pot-au-feu")
  })

  it("une ardoise « jusqu'à nouvel ordre » : annoncée sans jour, et pas réannoncée le lendemain", async () => {
    await publier(); ecrire(MARDI)
    ardoise()!.content.validite = "Jusqu'à nouvel ordre"
    await publier()
    expect(menus()[0].faits.quand).toBe("")
    lendemain()
    expect(await publier()).toMatchObject({ statut: "sans_changement" })
    expect(menus()[0]).toMatchObject({ version: 1 })
  })

  it("réglée « Préparer sur demande » : l'ardoise ne déclenche rien", async () => {
    base.studio_preferences[0].modes = { menu: "demande" }
    await publier(); ecrire(MARDI)
    expect(await publier()).toMatchObject({ statut: "tache", etat: "ignore", changements: [] })
    expect(menus()).toEqual([])
  })
})

// Relecture du moteur (8 décembre) : chaque scénario ci-dessous reproduisait un
// défaut, constaté sur ce même banc avant correction.
describe("Studio — relecture du moteur", () => {
  const ev = (id: string, position: number, content: Record<string, string>) => ({ id, page_id: PAGE, type: "event_info", position, is_visible: true, content })
  const tl = (content: Record<string, string>) => ({ id: "b-tl", page_id: PAGE, type: "timeline", position: 2, is_visible: true, content })
  const regler = (modes: any, formats: any) => { base.studio_preferences[0].modes = modes; base.studio_preferences[0].formats = formats }
  const projets = (usage?: string) => (base.studio_projets ?? []).filter(p => !usage || p.usage === usage)
  const file = () => fileDesRappels(base.studio_supports as any[], new Map(projets().map(p => [p.id, p as any])), "2026-12-01")

  it("une soirée « reportée » sans nouvelle date n'a plus de rappel à l'ancienne date", async () => {
    regler({ soiree: "auto" }, { soiree: ["post", "rappel"] })
    await publier()
    base.blocks.push(ev("b-s1", 2, { name: "Années 80", date: "2026-12-19", time: "21h" }))
    await publier()
    expect(file()).toHaveLength(1)
    base.blocks.find(b => b.id === "b-s1")!.content.name = "REPORTÉ — Années 80"
    await publier()
    expect(projets("soiree")[0].faits.statut).toBe("reportee")
    expect(file()).toHaveLength(0)
  })

  it("une annulation levée (« ANNULÉ » retiré) rend son rappel à la soirée", async () => {
    regler({ soiree: "auto" }, { soiree: ["post", "rappel"] })
    await publier()
    base.blocks.push(ev("b-s1", 2, { name: "Années 80", date: "2026-12-19", time: "21h" }))
    await publier()
    base.blocks.find(b => b.id === "b-s1")!.content.name = "ANNULÉ Années 80"; await publier()
    expect(file()).toHaveLength(0)
    base.blocks.find(b => b.id === "b-s1")!.content.name = "Années 80"; await publier()
    expect(base.studio_supports.find(s => s.support === "rappel")!.statut).toBe("a_faire")
    expect(file()).toHaveLength(1)
  })

  it("une fermeture TERMINÉE n'absorbe pas la suivante : Noël puis Nouvel An = deux annonces", () => {
    const avant: any = { v: 1, fuseau: "Europe/Paris", horaires: null, soirees: [], fermeture: { cle: "fermeture-2026-12-24-r2", debut: "2026-12-24", fin: "2026-12-26", reouverture: "2026-12-27", texte: "x" } }
    const apres: any = { ...avant, fermeture: { debut: "2026-12-31", fin: "2027-01-02", reouverture: null, texte: "y" } }
    const c = comparer(avant, apres, 5, "2026-12-27")
    expect(c.changements.map(x => x.genre)).toEqual(["ajout"])
    expect(c.faits.fermeture!.cle).toBe("fermeture-2026-12-31-r5")
    // Avant la fin de la première, c'est toujours une correction de la même.
    expect(comparer(avant, apres, 5, "2026-12-20").changements.map(x => x.genre)).toEqual(["modification"])
  })

  it("timeline : toutes les lignes que la page rend sont lues (plus de plafond à 12)", () => {
    const c: Record<string, string> = {}
    for (let n = 1; n <= 14; n++) { c[`e${n}_date`] = `${n + 5} décembre`; c[`e${n}_title`] = `Soirée ${n}` }
    const s = soireesDeLaPage([{ id: "t", type: "timeline", content: c, is_visible: true, position: 0 }], NOW)
    expect(s.map(x => x.titre).slice(-2)).toEqual(["Soirée 13", "Soirée 14"])
  })

  it("un usage réglé « À la demande » n'est pas préparé parce qu'une fermeture automatique l'accompagne", async () => {
    regler({ fermeture: "auto", soiree: "demande" }, { fermeture: ["story"], soiree: ["post"] })
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    base.blocks.push(ev("b-s1", 2, { name: "Années 80", date: "2026-12-19", time: "21h" }))
    await publier()
    expect(projets().map(p => p.usage)).toEqual(["fermeture"])
  })

  it("dans une même publication, la part « proposée » attend le gérant pendant que la part automatique est prête", async () => {
    regler({ fermeture: "auto", soiree: "proposer" }, { fermeture: ["story"], soiree: ["post"] })
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    base.blocks.push(ev("b-s1", 2, { name: "Années 80", date: "2026-12-19", time: "21h" }))
    const o: any = await publier()
    expect(projets().map(p => p.usage)).toEqual(["fermeture"])
    const t = base.studio_jobs.find(j => j.id === o.tacheId)!
    expect(t.statut).toBe("a_confirmer")
    expect(t.changements.map((c: any) => c.usage)).toEqual(["soiree"])
    // Une reprise automatique ne la prépare pas ; la confirmation, si.
    expect((await executerTache(admin, o.tacheId, new Date(), env, deps)).statut).toBe("a_confirmer")
    await executerTache(admin, o.tacheId, new Date(), env, deps, { confirmee: true })
    expect(projets().map(p => p.usage).sort()).toEqual(["fermeture", "soiree"])
  })

  it("une proposition confirmée APRÈS que la page a retiré la fermeture ne la ressuscite pas", async () => {
    regler({ fermeture: "proposer" }, { fermeture: ["story"] })
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    const o1: any = await publier()
    base.blocks.find(b => b.type === "opening_hours")!.content.exception = ""
    await publier()
    await executerTache(admin, o1.tacheId, new Date(), env, deps, { confirmee: true })
    expect(projets()).toHaveLength(0)
    expect(base.studio_exports ?? []).toHaveLength(0)
  })

  it("le récapitulatif n'est pas « remplacé » par une révision plus récente qui ne fait que proposer autre chose", async () => {
    regler({ soiree: "auto", horaires: "proposer" }, { soiree: ["post"] })
    const e2 = { ...env, envoi: "1", resendKey: "k" }
    await apresPublication(admin, PAGE, "publication", e2, deps)
    base.blocks.push(ev("b-s1", 2, { name: "Années 80", date: "2026-12-19", time: "21h" }))
    const o1: any = await observerPublication(admin, PAGE, "publication", NOW, e2)
    base.blocks.find(b => b.type === "opening_hours")!.content.sun = "12h - 20h"
    expect(await observerPublication(admin, PAGE, "publication", NOW, e2)).toMatchObject({ etat: "a_confirmer" })
    await executerTache(admin, o1.tacheId, NOW, e2, deps)
    expect(base.studio_envois.map(x => x.statut)).toEqual(["envoye"])
    expect(envois).toHaveLength(1)
  })

  it("deux publications qui se croisent : la photo garde la plus récente (la page est relue à chaque essai)", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    let fait = false
    const lent = { ...admin, from: (t: string) => {
      const q = admin.from(t)
      // Les blocs sont lus (fermeture du 24)… puis une autre publication (le 23)
      // passe entière avant que cette observation n'écrive sa photo.
      if (t === "blocks" && !fait) {
        fait = true
        const lire = q.then.bind(q)
        q.then = (ok: any, ko: any) => lire(async (r: any) => { ecrireFermeture("2026-12-23", "2026-12-26"); await publier(); return r }).then(ok, ko)
      }
      return q
    } }
    await apresPublication(lent as any, PAGE, "publication", env, deps)
    expect(base.studio_sources[0].faits.fermeture.debut).toBe("2026-12-23")
  })

  it("une tâche impossible à inscrire fait reculer la photo : le changement n'est pas perdu", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    const panne = { ...admin, from: (t: string) => {
      const q = admin.from(t)
      if (t === "studio_jobs") q.insert = () => ({ select: () => ({ maybeSingle: async () => ({ data: null, error: { code: "08006", message: "connexion perdue" } }) }) })
      return q
    } }
    expect(await apresPublication(panne as any, PAGE, "publication", env, deps)).toMatchObject({ statut: "ignore" })
    expect(base.studio_sources[0].revision).toBe(1)
    expect(await publier()).toMatchObject({ statut: "tache", etat: "en_file" })
    expect(projets("fermeture")).toHaveLength(1)
  })

  it("une soirée retirée par erreur puis remise reprend SON projet (pas de second)", async () => {
    regler({ soiree: "auto" }, { soiree: ["post"] })
    await publier()
    base.blocks.push(ev("b-s1", 2, { name: "Années 80", date: "2026-12-19", time: "21h" }))
    await publier()
    const b = base.blocks.pop()!
    await publier()
    expect(projets("soiree")[0].etat).toBe("source_annulee")
    base.blocks.push(b)
    await publier()
    expect(projets("soiree")).toHaveLength(1)
    expect(projets("soiree")[0].etat).not.toBe("source_annulee")
  })

  it("une ligne de timeline PASSÉE réécrite est une nouvelle soirée : l'annonce publiée n'est pas réécrite", async () => {
    regler({ soiree: "auto" }, { soiree: ["post"] })
    await publier()
    base.blocks.push(tl({ e1_date: "5 décembre", e1_title: "Quiz" }))
    await publier()
    base.studio_supports.forEach(s => { s.statut = "publie"; s.version_publiee = 1 })
    vi.setSystemTime(new Date("2026-12-08T09:00:00Z"))
    base.blocks.find(b => b.id === "b-tl")!.content = { e1_date: "19 décembre", e1_title: "Karaoké" }
    await publier()
    const quiz = projets("soiree").find(p => p.faits.titre === "Quiz")!
    expect(quiz.version).toBe(1)
    expect(quiz.faits.date).toBe("2026-12-05")
    expect(projets("soiree").map(p => p.faits.titre).sort()).toEqual(["Karaoké", "Quiz"])
    expect(base.studio_supports.filter(s => s.projet_id === quiz.id).every(s => !s.a_relire)).toBe(true)
  })

  it("programme : une soirée insérée en tête ne déplace pas les corrections faites au Studio", () => {
    const S = (cle: string, date: string, titre: string) => ({ cle, blocId: cle, rang: 1, titre, date, dateTexte: date, heure: "21h", description: "", prix: "", lieu: "", icone: "", certitude: "structuree", statut: "prevue" }) as any
    const id: any = { nom: "N", adresse: "", instagram: "" }
    const per = { type: "mois", debut: "2026-12-01", fin: "2026-12-31" } as const
    const ch1: any = { usage: "programme", cle: "p", genre: "ajout", avant: null, apres: { periode: per, soirees: [S("a", "2026-12-05", "Quiz"), S("b", "2026-12-12", "Blind test"), S("c", "2026-12-19", "Années 80")] }, champs: [] }
    const p = (appliquerChangement(null, ch1, 2, id, { id: "encadree-programme", version: 1 }) as any).projet
    p.faits.e2_titre = "Blind test géant" // correction Studio de la soirée b
    const ch2: any = { ...ch1, genre: "modification", apres: { periode: per, soirees: [S("a", "2026-12-05", "Quiz"), S("n", "2026-12-08", "Karaoké"), S("b", "2026-12-12", "Blind test"), S("c", "2026-12-19", "Années 80")] } }
    const d: any = appliquerChangement(p, ch2, 3, id, { id: "encadree-programme", version: 1 })
    expect(d.projet.conflits).toEqual([])
    expect([d.projet.faits.e2_titre, d.projet.faits.e3_titre, d.projet.faits.e4_titre]).toEqual(["Karaoké", "Blind test géant", "Années 80"])
    expect(programmeRealigne(p, ["z"]).faits.e1_titre).toBe("")
  })

  it(`un programme de plus de ${ENTREES_MAX} soirées le dit au lieu de couper en silence`, async () => {
    regler({ soiree: "auto", programme: "auto" }, { soiree: [], programme: ["post"] })
    await publier()
    const c: Record<string, string> = {}
    for (let n = 1; n <= 18; n++) { c[`e${n}_date`] = `${n + 1} décembre`; c[`e${n}_title`] = `Soirée ${n}` }
    base.blocks.push(tl(c))
    await publier()
    expect(projets("programme")[0].alertes.some((a: string) => a.startsWith("Ce programme compte 18 soirées"))).toBe(true)
  })

  it("une fermeture retirée de la page peut être mise de côté (pas seulement une soirée)", () => {
    const p: any = { usage: "fermeture", etat: "source_annulee", alertes: [], faits: {}, version: 2, a_confirmer: [] }
    expect(deciderRetrait(p, { choix: "ecarter" })).toMatchObject({ etat: "ecarte" })
    expect(deciderRetrait(p, { choix: "annuler" })).toBeNull()
  })

  it("une tâche « en cours » abandonnée n'est reprise qu'UNE fois, même par deux reprises simultanées", async () => {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    const o: any = await observerPublication(admin, PAGE, "publication", NOW, env)
    Object.assign(base.studio_jobs.find(j => j.id === o.tacheId)!, { statut: "en_cours", maj_le: "2026-11-30T08:00:00Z" })
    const r = await Promise.all([executerTache(admin, o.tacheId, NOW, env, deps), executerTache(admin, o.tacheId, NOW, env, deps)])
    expect(r.map(x => x.statut).sort()).toEqual(["deja_pris", "termine"])
  })
})

describe("Studio — le programme du mois suivant, sans publication (v536)", () => {
  const evenement = (id: string, position: number, content: Record<string, string>) => ({ id, page_id: PAGE, type: "event_info", position, is_visible: true, content })
  const LE_20 = new Date("2026-12-20T06:45:00Z"), LE_26 = new Date("2026-12-26T06:45:00Z"), LE_27 = new Date("2026-12-27T07:30:00Z")
  const programmes = () => base.studio_projets.filter(p => p.usage === "programme")

  /** Deux soirées de janvier déjà en ligne quand le Studio découvre la page : la première lecture n'annonce rien. */
  async function pageAvecJanvier(mode?: string) {
    base.studio_preferences[0].modes = { fermeture: "auto", soiree: "auto", ...(mode ? { programme: mode } : {}) }
    base.studio_preferences[0].formats = { fermeture: ["story", "post", "a4"], soiree: ["post", "story", "rappel"], programme: ["story", "post"] }
    base.blocks.push(
      evenement("b-j1", 2, { name: "Galette des rois", date: "2027-01-09", time: "20h", price: "" }),
      evenement("b-j2", 3, { name: "Blind test", date: "2027-01-23", time: "21h", price: "" }),
    )
    expect(await publier()).toMatchObject({ statut: "premiere" })
    expect(base.studio_jobs ?? []).toHaveLength(0)
  }

  it("loin de la fin du mois : rien ; dans la dernière semaine : une proposition, une seule", async () => {
    await pageAvecJanvier()
    expect(await programmesDuCalendrier(admin, LE_20, env, {}, deps)).toEqual({ proposes: 0, prepares: 0 })
    expect(base.studio_jobs ?? []).toHaveLength(0)
    expect(await programmesDuCalendrier(admin, LE_26, env, {}, deps)).toEqual({ proposes: 1, prepares: 0 })
    expect(base.studio_jobs).toHaveLength(1)
    expect(base.studio_jobs[0]).toMatchObject({ origine: "calendrier", statut: "a_confirmer", page_id: PAGE, revision: 2 })
    expect(base.studio_jobs[0].changements).toMatchObject([{ usage: "programme", cle: "programme-mois-2027-01-01", declenche: "proposer" }])
    expect(base.studio_sources[0].revision).toBe(2)
    expect(programmes()).toHaveLength(0)
    // Le lendemain (et le cron rejoué) : la proposition existe, rien ne s'ajoute.
    expect(await programmesDuCalendrier(admin, LE_27, env, {}, deps)).toEqual({ proposes: 0, prepares: 0 })
    expect(base.studio_jobs).toHaveLength(1)
    // Le gérant accepte : le programme de janvier est préparé.
    expect(await executerTache(admin, base.studio_jobs[0].id, LE_27, env, deps, { confirmee: true })).toMatchObject({ statut: "termine" })
    expect(programmes()).toHaveLength(1)
    expect(programmes()[0].faits).toMatchObject({ titre: "Programme de janvier", nombre: "2", periode_debut: "2027-01-01", periode_fin: "2027-01-31", e1_titre: "Galette des rois", e2_titre: "Blind test" })
    expect(await programmesDuCalendrier(admin, new Date("2026-12-28T06:45:00Z"), env, {}, deps)).toEqual({ proposes: 0, prepares: 0 })
    expect(base.studio_jobs).toHaveLength(1)
  })

  it("réglage « automatique » (compte pilote) : préparé sans un geste, fichiers compris, une seule fois", async () => {
    await pageAvecJanvier("auto")
    rendus = []
    expect(await programmesDuCalendrier(admin, LE_26, env, {}, deps)).toEqual({ proposes: 0, prepares: 1 })
    expect(base.studio_jobs[0]).toMatchObject({ origine: "calendrier", statut: "termine" })
    expect(programmes()).toHaveLength(1)
    expect(base.studio_exports.filter(e => e.projet_id === programmes()[0].id && e.statut === "pret")).toHaveLength(2)
    expect(await programmesDuCalendrier(admin, LE_27, env, {}, deps)).toEqual({ proposes: 0, prepares: 0 })
    expect(programmes()).toHaveLength(1)
    // Aucun e-mail ne part (STUDIO_ENVOI absent).
    expect(envois).toHaveLength(0)
  })

  it("une proposition refusée, ou un programme mis de côté, n'est jamais reproposé", async () => {
    await pageAvecJanvier()
    await programmesDuCalendrier(admin, LE_26, env, {}, deps)
    Object.assign(base.studio_jobs[0], { statut: "ignore" })
    expect(await programmesDuCalendrier(admin, LE_27, env, {}, deps)).toEqual({ proposes: 0, prepares: 0 })
    // Même sans trace de la tâche : un programme de janvier mis de côté suffit à ne pas revenir.
    base.studio_jobs = []
    base.studio_projets = [{ id: "p-ecarte", user_id: PROPRIO, page_id: PAGE, usage: "programme", source_cle: `${PAGE}:programme-mois-2027-01-01`, etat: "ecarte", faits: { periode_type: "mois", periode_debut: "2027-01-01", periode_fin: "2027-01-31" } }]
    expect(await programmesDuCalendrier(admin, LE_27, env, {}, deps)).toEqual({ proposes: 0, prepares: 0 })
    expect(base.studio_jobs).toHaveLength(0)
  })

  it("rien pour : un programme réglé « à la demande », une page dépubliée, une formule sans Studio, une seule soirée", async () => {
    await pageAvecJanvier("demande")
    expect(await programmesDuCalendrier(admin, LE_26, env, {}, deps)).toEqual({ proposes: 0, prepares: 0 })
    base.studio_preferences[0].modes.programme = "proposer"
    base.pages[0].status = "draft"
    expect(await programmesDuCalendrier(admin, LE_26, env, {}, deps)).toEqual({ proposes: 0, prepares: 0 })
    base.pages[0].status = "published"
    base.profiles[0].plan = "free"
    expect(await programmesDuCalendrier(admin, LE_26, env, {}, deps)).toEqual({ proposes: 0, prepares: 0 })
    base.profiles[0].plan = "business"
    base.studio_sources[0].faits.soirees = base.studio_sources[0].faits.soirees.slice(0, 1)
    expect(await programmesDuCalendrier(admin, LE_26, env, {}, deps)).toEqual({ proposes: 0, prepares: 0 })
    expect(base.studio_jobs ?? []).toHaveLength(0)
    expect(base.studio_sources[0].revision).toBe(1)
  })

  it("une publication après la proposition repart de la bonne révision, sans doublon", async () => {
    await pageAvecJanvier()
    await programmesDuCalendrier(admin, LE_26, env, {}, deps)
    base.blocks.push(evenement("b-j3", 4, { name: "Soirée jeux", date: "2027-01-30", time: "20h", price: "" }))
    const o = await apresPublication(admin, PAGE, "publication", env, deps)
    expect(o).toMatchObject({ statut: "tache", revision: 3 })
    expect(base.studio_jobs.map(j => j.revision).sort()).toEqual([2, 3])
  })
})

describe("Studio — lire la carte : nouveauté, prix changé, produit retiré (v537)", () => {
  const plats = () => (base.studio_projets ?? []).filter(p => p.usage === "plat")
  const carte = () => base.blocks.find(b => b.id === "b-carte")!
  const taches = () => base.studio_jobs ?? []

  /** Une carte de trois produits déjà en ligne quand le Studio découvre la page : la première lecture n'annonce rien. */
  async function pageAvecCarte(mode = "auto") {
    base.studio_preferences[0].modes = { fermeture: "auto", plat: mode }
    base.blocks.push({ id: "b-carte", page_id: PAGE, type: "menu_section", position: 5, is_visible: true, content: {
      category: "Plats", item1_name: "Burger maison", item1_price: "12 €", item1_desc: "", item2_name: "Salade César", item2_price: "11 €", item2_desc: "", item3_name: "Tiramisu", item3_price: "7 €", item3_desc: "",
    } })
    expect(await publier()).toMatchObject({ statut: "premiere" })
    expect(taches()).toHaveLength(0)
  }
  const ajouter = (n: number, nom: string, prix: string, desc = "") => Object.assign(carte().content, { [`item${n}_name`]: nom, [`item${n}_price`]: prix, [`item${n}_desc`]: desc })

  it("un produit ajouté → l'annonce « Nouveau à la carte », post et story prêts", async () => {
    await pageAvecCarte()
    ajouter(4, "Risotto aux cèpes", "16 €", "Cèpes frais, parmesan")
    expect(await publier()).toMatchObject({ statut: "tache", etat: "en_file" })
    expect(plats()).toHaveLength(1)
    expect(plats()[0]).toMatchObject({ source_type: "page", source_cle: `${PAGE}:plat-risotto aux cèpes`, version: 1, etat: "pret" })
    expect(plats()[0].faits).toMatchObject({ surtitre: "Nouveau à la carte", titre: "Risotto aux cèpes", prix: "16 €", description: "Cèpes frais, parmesan", nom: "The Red Fish" })
    expect(base.studio_exports.filter(e => e.projet_id === plats()[0].id && e.statut === "pret").map(e => e.format).sort()).toEqual(["post", "story"])
  })

  it("mode « me proposer » (par défaut) : une proposition, rien n'est créé avant l'accord", async () => {
    await pageAvecCarte("proposer")
    ajouter(4, "Risotto aux cèpes", "16 €")
    expect(await publier()).toMatchObject({ statut: "tache", etat: "a_confirmer" })
    expect(plats()).toHaveLength(0)
    // Entre-temps le prix est corrigé : aucune annonce n'existe encore, donc aucune tâche de plus…
    ajouter(4, "Risotto aux cèpes", "17 €")
    expect(await publier()).toMatchObject({ statut: "sans_changement" })
    expect(taches()).toHaveLength(1)
    // …et l'annonce confirmée porte le prix que la carte affiche MAINTENANT.
    expect(await executerTache(admin, taches()[0].id, NOW, env, deps, { confirmee: true })).toMatchObject({ statut: "termine" })
    expect(plats()[0].faits).toMatchObject({ titre: "Risotto aux cèpes", prix: "17 €" })
  })

  it("le prix d'un produit SANS annonce change : rien (personne n'affiche une hausse de prix)", async () => {
    await pageAvecCarte()
    ajouter(1, "Burger maison", "13 €")
    expect(await publier()).toMatchObject({ statut: "sans_changement" })
    expect(taches()).toHaveLength(0)
    expect(plats()).toHaveLength(0)
    // La photo, elle, a retenu le nouveau prix : il ne reviendra pas comme un changement.
    expect(base.studio_sources[0].faits.carte.find((p: any) => p.nom === "Burger maison").prix).toBe("13 €")
  })

  it("le prix d'un produit DÉJÀ annoncé change : la même annonce, version 2, sans doublon", async () => {
    await pageAvecCarte()
    ajouter(4, "Risotto aux cèpes", "16 €")
    await publier()
    ajouter(4, "Risotto aux cèpes", "18 €")
    expect(await publier()).toMatchObject({ statut: "tache" })
    expect(plats()).toHaveLength(1)
    expect(plats()[0]).toMatchObject({ version: 2, faits: { prix: "18 €", surtitre: "Nouveau à la carte" } })
    expect(base.studio_versions.filter(v => v.projet_id === plats()[0].id).map(v => v.version).sort()).toEqual([1, 2])
  })

  it("le produit annoncé quitte la carte : l'annonce attend une décision ; un produit sans annonce part en silence", async () => {
    await pageAvecCarte()
    ajouter(4, "Risotto aux cèpes", "16 €")
    await publier()
    ajouter(4, "", "")
    ajouter(3, "", "")
    expect(await publier()).toMatchObject({ statut: "tache" })
    expect(base.studio_jobs.at(-1)!.changements.map((c: any) => `${c.genre}:${c.cle}`)).toEqual(["suppression:plat-risotto aux cèpes"])
    expect(plats()[0]).toMatchObject({ etat: "source_annulee" })
    expect(plats()[0].alertes.join(" ")).toMatch(/n'est plus sur votre carte/)
  })

  it("une carte refaite d'un coup (plus de trois ajouts), ou un produit renommé : aucune proposition", async () => {
    await pageAvecCarte()
    for (let i = 4; i <= 7; i++) ajouter(i, `Nouveau ${i}`, "10 €")
    expect(await publier()).toMatchObject({ statut: "sans_changement" })
    ajouter(1, "Burger de la maison", "12 €")
    expect(await publier()).toMatchObject({ statut: "sans_changement" })
    expect(plats()).toHaveLength(0)
    expect(taches()).toHaveLength(0)
  })

  it("réglé « à la demande » : un ajout ne laisse rien", async () => {
    await pageAvecCarte("demande")
    ajouter(4, "Risotto aux cèpes", "16 €")
    await publier()
    expect(plats()).toHaveLength(0)
    expect(taches().filter(t => t.statut !== "ignore")).toHaveLength(0)
  })

  it("une page suivie avant la v537 (photo sans carte) : la première publication retient la carte sans rien annoncer", async () => {
    await pageAvecCarte()
    delete base.studio_sources[0].faits.carte
    ajouter(4, "Risotto aux cèpes", "16 €")
    expect(await publier()).toMatchObject({ statut: "sans_changement" })
    expect(base.studio_sources[0].faits.carte).toHaveLength(4)
    ajouter(5, "Fondant au chocolat", "8 €")
    expect(await publier()).toMatchObject({ statut: "tache" })
    expect(plats().map(p => p.faits.titre)).toEqual(["Fondant au chocolat"])
  })
})

describe("Studio — le récapitulatif regroupé et désabonnable (v538)", () => {
  const prodEnv = { ...env, envoi: "1", resendKey: "re_test" }
  const MATIN = new Date("2026-12-02T06:45:00Z")
  const publierEnProd = () => apresPublication(admin, PAGE, "publication", prodEnv, deps)
  const statuts = () => base.studio_envois.map(e => e.statut)
  /** Deux publications le 1er décembre : une fermeture, puis une seconde. */
  async function deuxPublications() {
    await publierEnProd()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publierEnProd()
    vi.setSystemTime(new Date("2026-12-01T15:00:00Z"))
    ecrireFermeture("2026-12-31", null)
    await publierEnProd()
  }
  const lienDuMessage = (i = 0) => new URL(String(envois[i].payload.html).match(/href="([^"]*\/auth\/destinataire\/arret[^"]*)"/)![1].replace(/&amp;/g, "&"))

  it("chaque message porte son lien d'arrêt et les en-têtes « un clic »", async () => {
    await publierEnProd()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publierEnProd()
    expect(envois).toHaveLength(1)
    const u = lienDuMessage()
    expect(u.searchParams.get("u")).toBe(PROPRIO)
    expect(u.toString()).not.toContain("gerant")
    expect(envois[0].payload.html).toContain("Ne plus recevoir ces e-mails")
    expect(envois[0].payload.headers["List-Unsubscribe"]).toMatch(/^<https:\/\/qrowg\.test\/api\/studio\/desabonnement\?u=proprio-1&j=[\w-]+>$/)
    expect(envois[0].payload.headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click")
  })

  it("sans secret serveur, pas de lien d'arrêt : rien ne part, même demandé à la main", async () => {
    const sansSecret = { ...prodEnv, secret: undefined }
    await apresPublication(admin, PAGE, "publication", sansSecret, deps)
    ecrireFermeture("2026-12-24", "2026-12-26")
    await apresPublication(admin, PAGE, "publication", sansSecret, deps)
    expect(envois).toHaveLength(0)
    expect(statuts()).toEqual(["prepare"])
    expect(await preparerRecap(admin, base.studio_jobs[0].id, sansSecret, deps, true)).toEqual({ statut: "prepare", raison: "sans_desabonnement" })
    expect(envois).toHaveLength(0)
  })

  it("deux publications le même jour : un seul message, le second attend le lendemain matin", async () => {
    await deuxPublications()
    expect(envois).toHaveLength(1)
    expect(statuts()).toEqual(["envoye", "regroupe"])
    // La tâche du matin repasse le jour même : rien ne part encore.
    expect(await recapsGroupes(admin, new Date("2026-12-01T22:00:00Z"), prodEnv, {}, deps)).toEqual({ envoyes: 0, remis: 0 })
    expect(envois).toHaveLength(1)
    // Le lendemain matin : un message groupé.
    expect(await recapsGroupes(admin, MATIN, prodEnv, {}, deps)).toEqual({ envoyes: 1, remis: 0 })
    expect(envois).toHaveLength(2)
    expect(envois[1].cle).toBe(`studio-groupe-${PROPRIO}-2026-12-02`)
    expect(envois[1].payload.html).toContain("en un seul message")
    expect(envois[1].payload.html).toContain("Ne plus recevoir ces e-mails")
    expect(envois[1].payload.headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click")
    expect(statuts()).toEqual(["envoye", "envoye"])
    // Rejouée : rien ne repart.
    expect(await recapsGroupes(admin, MATIN, prodEnv, {}, deps)).toEqual({ envoyes: 0, remis: 0 })
    expect(envois).toHaveLength(2)
  })

  it("trois publications retenues : un seul message groupé, chaque annonce une fois", async () => {
    await deuxPublications()
    vi.setSystemTime(new Date("2026-12-01T18:00:00Z"))
    ecrireFermeture("2026-12-31", "2027-01-02")
    await publierEnProd()
    expect(envois).toHaveLength(1)
    expect(statuts().filter(x => x === "regroupe").length).toBeGreaterThanOrEqual(1)
    await recapsGroupes(admin, MATIN, prodEnv, {}, deps)
    expect(envois).toHaveLength(2)
    const titres = String(envois[1].payload.html).match(/<h2/g) ?? []
    expect(titres.length).toBe(new Set(base.studio_envois.filter(e => e.fournisseur_id === "re_2").flatMap(e => e.projets.map((p: any) => p.id))).size)
    expect(statuts()).not.toContain("regroupe")
  })

  it("le lendemain, la première publication repart tout de suite", async () => {
    await deuxPublications()
    await recapsGroupes(admin, MATIN, prodEnv, {}, deps)
    vi.setSystemTime(new Date("2026-12-02T10:00:00Z"))
    ecrireFermeture("2027-01-05", null)
    await publierEnProd()
    expect(envois).toHaveLength(3)
    expect(envois[2].cle).toMatch(/^studio-page-1:\d+:gerant@example\.com$/)
    // … et la suivante du même jour attend à son tour.
    vi.setSystemTime(new Date("2026-12-02T16:00:00Z"))
    ecrireFermeture("2027-01-05", "2027-01-07")
    await publierEnProd()
    expect(envois).toHaveLength(3)
    expect(statuts().at(-1)).toBe("regroupe")
  })

  it("« Envoyer maintenant » n'attend pas le lendemain", async () => {
    await deuxPublications()
    const retenu = base.studio_envois.find(e => e.statut === "regroupe")!
    const tache = base.studio_jobs.find(j => j.revision === retenu.revision)!
    expect(await preparerRecap(admin, tache.id, prodEnv, deps, true)).toEqual({ statut: "envoye" })
    expect(envois).toHaveLength(2)
    expect(await recapsGroupes(admin, MATIN, prodEnv, {}, deps)).toEqual({ envoyes: 0, remis: 0 })
  })

  it("envoi coupé, réglage retiré, adresse changée ou formule perdue : le message retenu ne part pas, il redevient « préparé »", async () => {
    for (const casser of [
      () => recapsGroupes(admin, MATIN, { ...prodEnv, envoi: undefined }, {}, deps),
      () => { base.studio_preferences[0].envoi_auto = false; return recapsGroupes(admin, MATIN, prodEnv, {}, deps) },
      () => { base.studio_preferences[0].destinataire = "autre@example.com"; return recapsGroupes(admin, MATIN, prodEnv, {}, deps) },
      () => { base.profiles[0].plan = "starter"; return recapsGroupes(admin, MATIN, prodEnv, {}, deps) },
    ]) {
      vi.setSystemTime(NOW); seq = 0; envois = []
      for (const t of ["studio_envois", "studio_jobs", "studio_projets", "studio_sources", "studio_exports", "studio_supports", "studio_versions", "studio_evenements"]) base[t] = []
      Object.assign(base.studio_preferences[0], { destinataire: "gerant@example.com", envoi_auto: true }); base.profiles[0].plan = "business"
      base.blocks.find(b => b.type === "opening_hours")!.content = { ...HORAIRES }
      await deuxPublications()
      expect(statuts()).toEqual(["envoye", "regroupe"])
      expect(await casser()).toEqual({ envoyes: 0, remis: 1 })
      expect(envois).toHaveLength(1)
      expect(statuts()).toEqual(["envoye", "prepare"])
    }
  })

  it("un message groupé refusé par le fournisseur est retenté le lendemain, trois fois au plus", async () => {
    await deuxPublications()
    const refus = { ...deps, envoyer: async () => ({ erreur: "fournisseur indisponible" }) }
    for (let j = 0; j < TENTATIVES_DU_GROUPE; j++) {
      expect(statuts()).toEqual(["envoye", "regroupe"])
      await recapsGroupes(admin, new Date(MATIN.getTime() + j * 86_400_000), prodEnv, {}, refus)
    }
    expect(statuts()).toEqual(["envoye", "echec"])
    expect(envois).toHaveLength(1)
  })

  it("K1 : un message groupé coupé en route ne reste pas « en cours » : repris le matin suivant (après une heure seulement)", async () => {
    await deuxPublications()
    const retenu = base.studio_envois.find(e => e.statut === "regroupe")!
    // L'instance s'arrête pendant l'appel au fournisseur : la ligne reste réclamée.
    Object.assign(retenu, { statut: "envoi_en_cours", envoye_le: MATIN.toISOString() })
    const unePeuApres = new Date(MATIN.getTime() + 30 * 60_000)
    expect(await recapsGroupes(admin, unePeuApres, prodEnv, {}, deps), "moins d'une heure : peut-être encore en route").toEqual({ envoyes: 0, remis: 0 })
    expect(retenu.statut).toBe("envoi_en_cours")
    const lendemain = new Date(MATIN.getTime() + 86_400_000)
    expect(await recapsGroupes(admin, lendemain, prodEnv, {}, deps)).toEqual({ envoyes: 1, remis: 0 })
    expect(statuts()).toEqual(["envoye", "envoye"])
    expect(envois).toHaveLength(2)
  })

  it("K1 : déjà repris trois fois, il finit « en échec » au lieu de tourner sans fin", async () => {
    await deuxPublications()
    const retenu = base.studio_envois.find(e => e.statut === "regroupe")!
    Object.assign(retenu, { statut: "envoi_en_cours", envoye_le: MATIN.toISOString(), tentatives: TENTATIVES_DU_GROUPE })
    expect(await recapsGroupes(admin, new Date(MATIN.getTime() + 86_400_000), prodEnv, {}, deps)).toEqual({ envoyes: 0, remis: 0 })
    expect(retenu).toMatchObject({ statut: "echec", erreur: "envoi interrompu" })
    expect(envois).toHaveLength(1)
  })

  it("K1 : « Envoyer maintenant » ne reprend pas un envoi commencé il y a moins de 10 minutes, même sur une ligne ancienne ; deux touchers simultanés n'envoient qu'une fois", async () => {
    await deuxPublications()
    const retenu = base.studio_envois.find(e => e.statut === "regroupe")!
    const tache = base.studio_jobs.find(j => j.revision === retenu.revision)!
    vi.setSystemTime(new Date("2026-12-03T10:00:00Z"))
    // Ligne créée il y a deux jours, envoi commencé il y a 5 minutes : pas bloqué, en route.
    Object.assign(retenu, { statut: "envoi_en_cours", envoye_le: new Date("2026-12-03T09:55:00Z").toISOString(), tentatives: 1 })
    expect(await preparerRecap(admin, tache.id, prodEnv, deps, true, new Date())).toEqual({ statut: "prepare", raison: "deja_en_cours" })
    expect(envois).toHaveLength(1)
    // Commencé il y a 20 minutes : bloqué. Deux touchers en même temps : un seul envoi.
    retenu.envoye_le = new Date("2026-12-03T09:40:00Z").toISOString()
    const r = await Promise.all([preparerRecap(admin, tache.id, prodEnv, deps, true, new Date()), preparerRecap(admin, tache.id, prodEnv, deps, true, new Date())])
    expect(r.filter(x => x.statut === "envoye")).toHaveLength(1)
    expect(envois).toHaveLength(2)
  })

  it("le lien d'arrêt retire l'adresse : plus rien ne part, ni groupé ni à la publication", async () => {
    await deuxPublications()
    const u = lienDuMessage()
    const l = lireLeLien(Object.fromEntries(u.searchParams))!
    // Un lien trafiqué ne désabonne personne.
    expect(await couperLeRecap(admin, { ...l, jeton: l.jeton.replace(/.$/, c => (c === "A" ? "B" : "A")) }, "secret-du-banc")).toBe("introuvable")
    expect(base.studio_preferences[0].destinataire).toBe("gerant@example.com")
    expect(await couperLeRecap(admin, l, "secret-du-banc")).toBe("fait")
    expect(base.studio_preferences[0]).toMatchObject({ destinataire: null, destinataire_confirme_le: null, envoi_auto: false })
    expect(statuts()).toEqual(["envoye", "prepare"])
    expect(await couperLeRecap(admin, l, "secret-du-banc")).toBe("introuvable")
    expect(await recapsGroupes(admin, MATIN, prodEnv, {}, deps)).toEqual({ envoyes: 0, remis: 0 })
    vi.setSystemTime(new Date("2026-12-02T10:00:00Z"))
    ecrireFermeture("2027-01-05", null)
    await publierEnProd()
    expect(envois).toHaveLength(1)
  })

  it("une adresse changée depuis l'envoi : l'ancien lien ne désabonne pas la nouvelle", async () => {
    await deuxPublications()
    const l = lireLeLien(Object.fromEntries(lienDuMessage().searchParams))!
    base.studio_preferences[0].destinataire = "associe@example.com"
    expect(await couperLeRecap(admin, l, "secret-du-banc")).toBe("introuvable")
    expect(base.studio_preferences[0].destinataire).toBe("associe@example.com")
  })
})

describe("Studio — un QR par affiche (v539)", () => {
  const QR_DE_LA_PAGE = "https://qrowg.com/q/pageRF"
  afterEach(() => { vi.unstubAllEnvs() })
  // La scène ne garde pas l'adresse, seulement le dessin du QR : on reconnaît une adresse à son dessin.
  const qrDe = (scene: any) => {
    const e = scene.elements.find((x: any) => x.genre === "qr")
    if (!e) return undefined
    const adresses = [QR_DE_LA_PAGE, ...(base.qr_codes ?? []).map(q => `https://qrowg.com/q/${q.short_code}`)]
    return adresses.find(a => qrVectoriel(a)?.chemin === e.qr.chemin) ?? "inconnu"
  }
  /** Une fermeture préparée, dont l'affiche porte le QR de la page ; rend les scènes dessinées ensuite. */
  async function afficheAvecQr() {
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    const p = base.studio_projets[0]
    p.faits = { ...p.faits, qr: QR_DE_LA_PAGE }; p.version = 2
    const scenes: any[] = []
    const espion = { ...deps, rendre: async (sc: any) => { scenes.push(sc); return deps.rendre(sc) } }
    return { p, scenes, espion }
  }

  it("sans le drapeau : l'affiche garde le QR de la page, aucun QR n'est créé", async () => {
    const { p, scenes, espion } = await afficheAvecQr()
    await assurerExport(admin, p.id, "a4", espion)
    expect(qrDe(scenes.at(-1))).toBe(QR_DE_LA_PAGE)
    expect(base.qr_codes ?? []).toEqual([])
    expect(base.studio_tirages ?? []).toEqual([])
  })

  it("avec le drapeau : l'A4 porte SON QR, créé une fois, actif, nommé, sur la même page", async () => {
    vi.stubEnv("STUDIO_QR_TIRAGE", "1")
    const { p, scenes, espion } = await afficheAvecQr()
    await assurerExport(admin, p.id, "a4", espion)
    expect(base.qr_codes).toHaveLength(1)
    const qr = base.qr_codes[0]
    expect(qr).toMatchObject({ page_id: PAGE, user_id: PROPRIO, status: "active" })
    expect(qr.label).toMatch(/^Affiche · /)
    expect(qr.label.length).toBeLessThanOrEqual(60)
    expect(qrDe(scenes.at(-1))).toBe(`https://qrowg.com/q/${qr.short_code}`)
    expect(base.studio_tirages).toEqual([expect.objectContaining({ projet_id: p.id, qr_code_id: qr.id, version: 2, emplacement: "affiche" })])
    // Le post et la story ne portent pas le QR de l'affiche.
    await assurerExport(admin, p.id, "post", espion)
    expect(qrDe(scenes.at(-1))).not.toBe(`https://qrowg.com/q/${qr.short_code}`)
  })

  it("une correction (version suivante), puis l'A5 : le MÊME QR — celui qui est déjà imprimé", async () => {
    vi.stubEnv("STUDIO_QR_TIRAGE", "1")
    const { p, scenes, espion } = await afficheAvecQr()
    await assurerExport(admin, p.id, "a4", espion)
    const code = base.qr_codes[0].short_code
    p.version = 3
    await assurerExport(admin, p.id, "a4", espion)
    await assurerExport(admin, p.id, "a5", espion)
    expect(base.qr_codes).toHaveLength(1)
    expect(base.studio_tirages).toHaveLength(1)
    expect(base.studio_tirages[0].version).toBe(3)
    expect(scenes.slice(-2).map(qrDe)).toEqual([`https://qrowg.com/q/${code}`, `https://qrowg.com/q/${code}`])
  })

  it("une affiche SANS QR n'en reçoit pas", async () => {
    vi.stubEnv("STUDIO_QR_TIRAGE", "1")
    const { p, scenes, espion } = await afficheAvecQr()
    p.faits = { ...p.faits, qr: "" }
    await assurerExport(admin, p.id, "a4", espion)
    expect(qrDe(scenes.at(-1))).toBeUndefined()
    expect(base.qr_codes ?? []).toEqual([])
  })

  it("migration non appliquée : le fichier sort quand même, avec le QR de la page, et aucun QR orphelin ne reste", async () => {
    vi.stubEnv("STUDIO_QR_TIRAGE", "1")
    tableAbsente = "studio_tirages"
    const { p, scenes, espion } = await afficheAvecQr()
    expect(await assurerExport(admin, p.id, "a4", espion)).toMatchObject({ statut: "pret" })
    expect(qrDe(scenes.at(-1))).toBe(QR_DE_LA_PAGE)
    expect(base.qr_codes).toEqual([])
  })

  it("QR de l'affiche mis en pause, redirigé ailleurs, ou page dépubliée : l'affiche suivante reprend le QR de la page", async () => {
    vi.stubEnv("STUDIO_QR_TIRAGE", "1")
    const { p, scenes, espion } = await afficheAvecQr()
    await assurerExport(admin, p.id, "a4", espion)
    const qr = base.qr_codes[0]
    for (const casser of [() => { qr.status = "paused" }, () => { qr.status = "active"; qr.dest_override = { type: "url", value: "https://ailleurs.test" } }, () => { qr.dest_override = null; base.pages[0].status = "draft" }]) {
      casser(); p.version++
      await assurerExport(admin, p.id, "a4", espion)
      expect(qrDe(scenes.at(-1))).toBe(QR_DE_LA_PAGE)
    }
    expect(base.qr_codes).toHaveLength(1)
  })

  it("formule au plafond de QR actifs : pas de QR de plus, l'affiche garde celui de la page", async () => {
    vi.stubEnv("STUDIO_QR_TIRAGE", "1")
    const { p, scenes, espion } = await afficheAvecQr()
    base.profiles[0].plan = "free"
    await assurerExport(admin, p.id, "a4", espion)
    expect(qrDe(scenes.at(-1))).toBe(QR_DE_LA_PAGE)
    expect((base.studio_tirages ?? [])).toEqual([])
  })

  it("deux fichiers demandés en même temps : un seul QR reste", async () => {
    vi.stubEnv("STUDIO_QR_TIRAGE", "1")
    const { p, espion } = await afficheAvecQr()
    await Promise.all([assurerExport(admin, p.id, "a4", espion), assurerExport(admin, p.id, "a5", espion)])
    expect(base.studio_tirages).toHaveLength(1)
    expect(base.qr_codes).toHaveLength(1)
    expect(base.qr_codes[0].id).toBe(base.studio_tirages[0].qr_code_id)
  })
})


describe("Studio — l'essai avec filigrane (v541)", () => {
  afterEach(() => { vi.unstubAllEnvs() })
  const enEssai: Env = { ...env, essai: "1" }
  const gratuit = () => { base.profiles[0].plan = "free" }
  const marquee = (sc: any) => sc.elements.some((e: any) => String(e.id).startsWith("filigrane-"))
  const espionner = () => { const scenes: any[] = []; return { scenes, espion: { ...deps, rendre: async (sc: any, papier?: any) => { scenes.push(sc); return deps.rendre(sc) } } } }
  /** Une fermeture publiée par un compte gratuit, drapeau allumé. */
  async function fermetureEnEssai() {
    gratuit()
    vi.stubEnv("STUDIO_ESSAI", "1")
    await apresPublication(admin, PAGE, "publication", enEssai, deps)
    ecrireFermeture("2026-12-24", "2026-12-26")
    return apresPublication(admin, PAGE, "publication", enEssai, deps)
  }

  it("sans le drapeau, un compte gratuit reste ignoré : rien ne naît", async () => {
    gratuit()
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    const o = await publier()
    expect(o).toMatchObject({ statut: "ignore", raison: "formule" })
    expect(base.studio_projets ?? []).toEqual([])
    expect(base.studio_sources ?? []).toEqual([])
  })

  it("avec le drapeau, la création naît de la page — sans fichier rendu, sans récapitulatif", async () => {
    await fermetureEnEssai()
    expect(base.studio_projets).toHaveLength(1)
    expect(base.studio_projets[0]).toMatchObject({ usage: "fermeture", user_id: PROPRIO })
    expect(rendus).toEqual([])
    expect(base.studio_exports ?? []).toEqual([])
    expect(base.studio_envois ?? []).toEqual([])
    expect(envois).toEqual([])
    expect(base.studio_jobs.at(-1)!.statut).toBe("termine")
  })

  it("le fichier demandé porte le filigrane et se range dans le dossier d'essai", async () => {
    await fermetureEnEssai()
    const p = base.studio_projets[0]
    const { scenes, espion } = espionner()
    const r = await assurerExport(admin, p.id, "story", espion)
    expect(r.statut).toBe("pret")
    expect(marquee(scenes[0])).toBe(true)
    const ex = base.studio_exports[0]
    expect(ex.chemin).toBe(`${PROPRIO}/${p.id}/v${p.version}/essai/${ex.fichier}`)
    expect(fichiers.has(ex.chemin)).toBe(true)
    // Demandé de nouveau : le même fichier, pas un second rendu.
    await assurerExport(admin, p.id, "story", espion)
    expect(scenes).toHaveLength(1)
  })

  it("la formule Multi-sites ne reçoit jamais de filigrane, drapeau allumé ou non", async () => {
    vi.stubEnv("STUDIO_ESSAI", "1")
    await apresPublication(admin, PAGE, "publication", enEssai, deps)
    ecrireFermeture("2026-12-24", "2026-12-26")
    const { scenes, espion } = espionner()
    await apresPublication(admin, PAGE, "publication", enEssai, espion)
    expect(scenes.length).toBeGreaterThan(0)
    expect(scenes.some(marquee)).toBe(false)
    expect(base.studio_exports.every((x: any) => !String(x.chemin).includes("/essai/"))).toBe(true)
  })

  it("en essai, le fichier pour l'imprimeur est refusé sans rien rendre ni rien inscrire", async () => {
    await fermetureEnEssai()
    const p = base.studio_projets[0]
    const { scenes, espion } = espionner()
    const r = await assurerExport(admin, p.id, "imp_a4", espion)
    expect(r.statut).toBe("echec")
    expect(r.erreur).toMatch(/Établissement/)
    expect(scenes).toEqual([])
    expect(base.studio_exports ?? []).toEqual([])
    // Les autres papiers (A5, chevalet) restent permis, en filigrane.
    const a5 = await assurerExport(admin, p.id, "a5", espion)
    expect(a5.statut).toBe("pret")
    expect(marquee(scenes[0])).toBe(true)
  })

  it("en essai, l'affiche garde le QR de la page même si le QR par affiche est allumé", async () => {
    await fermetureEnEssai()
    vi.stubEnv("STUDIO_QR_TIRAGE", "1")
    const p = base.studio_projets[0]
    p.faits = { ...p.faits, qr: "https://qrowg.com/q/pageRF" }
    await assurerExport(admin, p.id, "a4", deps)
    expect(base.qr_codes ?? []).toEqual([])
    expect(base.studio_tirages ?? []).toEqual([])
  })

  it("passé à la formule, le fichier d'essai est refait sans filigrane et l'ancien quitte le stockage", async () => {
    await fermetureEnEssai()
    const p = base.studio_projets[0]
    await assurerExport(admin, p.id, "story", deps)
    const ancien = base.studio_exports[0].chemin as string
    expect(fichiers.has(ancien)).toBe(true)
    base.profiles[0].plan = "business"
    const { scenes, espion } = espionner()
    const r = await assurerExport(admin, p.id, "story", espion)
    expect(r.statut).toBe("pret")
    expect(scenes).toHaveLength(1)
    expect(marquee(scenes[0])).toBe(false)
    expect(base.studio_exports).toHaveLength(1)
    expect(base.studio_exports[0].chemin).not.toContain("/essai/")
    expect(fichiers.has(ancien)).toBe(false)
    expect(fichiers.has(base.studio_exports[0].chemin)).toBe(true)
  })

  it("revenu à une formule sans Studio, un fichier net déjà rendu reste servi tel quel", async () => {
    vi.stubEnv("STUDIO_ESSAI", "1")
    await publier()
    ecrireFermeture("2026-12-24", "2026-12-26")
    await publier()
    const p = base.studio_projets[0]
    gratuit()
    const { scenes, espion } = espionner()
    const r = await assurerExport(admin, p.id, "story", espion)
    expect(r.statut).toBe("pret")
    expect(scenes).toEqual([])
  })

  it("le drapeau éteint après coup : la tâche d'un compte gratuit est ignorée, pas exécutée", async () => {
    gratuit()
    await apresPublication(admin, PAGE, "publication", enEssai, deps)
    ecrireFermeture("2026-12-24", "2026-12-26")
    const o = await observerPublication(admin, PAGE, "publication", NOW, enEssai)
    expect(o.statut).toBe("tache")
    const r = await executerTache(admin, (o as any).tacheId, NOW, env, deps, { confirmee: true })
    expect(r.statut).toBe("ignore")
    expect(base.studio_projets ?? []).toEqual([])
  })

  it("à la demande, en essai : la création naît, aucun fichier n'est rendu d'avance", async () => {
    gratuit()
    vi.stubEnv("STUDIO_ESSAI", "1")
    ecrireFermeture("2026-12-24", "2026-12-26")
    const r = await preparerALaDemande(admin, PAGE, NOW, enEssai, deps, "fermeture")
    expect(r.projets).toHaveLength(1)
    expect(rendus).toEqual([])
  })
})
