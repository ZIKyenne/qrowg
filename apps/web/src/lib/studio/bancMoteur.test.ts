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
vi.mock("@/lib/emailFrom", () => ({ EMAIL_FROM: "QRowg <test@example.com>" }))

import { observerPublication, executerTache, apresPublication, assurerExport, preparerRecap, reprendre, preparerALaDemande, type Env } from "./moteur"
import { avecFermeture } from "@/app/dashboard/builder/shared-renderer/models/fermetureDuCommerce"
import { fileDesRappels, MENTION_ALCOOL } from "./projets"

const UNIQUES: Record<string, string[][]> = {
  studio_sources: [["page_id"]],
  studio_jobs: [["page_id", "revision"]],
  studio_projets: [["user_id", "source_cle", "usage"]],
  studio_versions: [["projet_id", "version"]],
  studio_exports: [["projet_id", "version", "format", "ecran"]],
  studio_supports: [["projet_id", "support"]],
  studio_envois: [["cle"]],
  studio_preferences: [["user_id"]],
  studio_evenements: [["cle"]],
}

let base: Record<string, Record<string, any>[]>
let fichiers: Map<string, Buffer>
let seq = 0

function requete(table: string) {
  const filtres: ((l: Record<string, any>) => boolean)[] = []
  let op: "select" | "update" | "insert" = "select", patch: any = null, retour = false, tri: [string, boolean] | null = null, limite: number | null = null
  const t = () => (base[table] ??= [])
  const executer = () => {
    if (op === "insert") {
      const lignes = (Array.isArray(patch) ? patch : [patch]).map((p: any) => ({ id: `${table}-${++seq}`, ...p }))
      for (const l of lignes) for (const cols of UNIQUES[table] ?? []) {
        if (t().some(x => cols.every(c => x[c] === l[c]))) return { data: null, error: { code: "23505", message: "duplicate key" } }
      }
      t().push(...lignes)
      return { data: retour ? lignes.map((l: any) => ({ ...l })) : null, error: null }
    }
    if (op === "update") {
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
  storage: {
    from: () => ({
      upload: async (chemin: string, octets: Buffer) => { fichiers.set(chemin, octets); return { error: null } },
      download: async (chemin: string) => (fichiers.has(chemin) ? { data: new Blob([new Uint8Array(fichiers.get(chemin)!)]), error: null } : { data: null, error: { message: "absent" } }),
    }),
  },
}

const PROPRIO = "proprio-1"
const PAGE = "page-1"
const NOW = new Date("2026-12-01T09:00:00Z")
const HORAIRES = { mode: "Jour par jour", mon: "❌", tue: "11h - 00h00", wed: "11h - 00h00", thu: "11h - 00h00", fri: "11h - 2h00", sat: "10h - 2h00", sun: "11h - 22h00", exception: "" }
const env: Env = { pilote: PROPRIO, envoi: undefined, resendKey: undefined, appUrl: "https://qrowg.test", from: "test" }

let rendus: string[]
let envois: { payload: any; cle: string }[]
let panneA4 = false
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
  seq = 0; rendus = []; envois = []; panneA4 = false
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
    base.profiles[0].plan = "pro"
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
    const r = await assurerExport(admin, base.studio_projets[0].id, "a4", deps, true)
    expect(r.statut).toBe("pret")
    expect(rendus).toEqual(["a4"])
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
    await assurerExport(admin, base.studio_projets[0].id, "a4", deps, true)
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
    await assurerExport(admin, base.studio_projets[0].id, "a4", deps, true)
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
    expect(p.faits).toMatchObject({ h1_jours: "Lundi", h1_heures: "❌", h2_jours: "Du mardi au jeudi", h5_jours: "Dimanche", h5_heures: "Fermé", date_effet: "", nom: "The Red Fish" })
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
