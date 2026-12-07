import { describe, it, expect, beforeEach, vi } from "vitest"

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

const UNIQUES: Record<string, string[][]> = {
  studio_sources: [["page_id"]],
  studio_jobs: [["page_id", "revision"]],
  studio_projets: [["user_id", "source_cle", "usage"]],
  studio_versions: [["projet_id", "version"]],
  studio_exports: [["projet_id", "version", "format"]],
  studio_supports: [["projet_id", "support"]],
  studio_envois: [["cle"]],
  studio_preferences: [["user_id"]],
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
