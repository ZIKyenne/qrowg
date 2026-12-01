import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { sansCommentaires } from "./codeSeul"
import { classerLesRoutes, estUnePierreTombale, PORTES_DU_DEHORS } from "./portesDuProduit"

// Garde de classe : une route que plus personne n'appelle doit se voir.
//
// Le 18 novembre, v276 a supprimé l'ancien Studio QR et a listé dans son
// message ce qu'il fallait rattraper. Deux appels ont échappé à la liste, et
// `/api/qr-stats/[id]` — évolution d'un QR, top appareil, top pays, courbe,
// export — est restée treize jours sans que personne ne l'appelle. Son code
// restait vert : c'est le seul genre de régression que ni le compilateur ni les
// tests ne voient, puisqu'il n'y a plus rien à exécuter.

const SRC = __dirname.replace(/[\\/]lib$/, "")
const RACINE = path.join(SRC, "../../..")

/** Les routes du produit, telles que les dossiers les nomment. */
function routesDuProduit(): string[] {
  const out: string[] = []
  const marcher = (d: string) => {
    for (const n of fs.readdirSync(d).sort()) {
      const p = path.join(d, n)
      if (fs.statSync(p).isDirectory()) marcher(p)
      else if (n === "route.ts") {
        out.push(path.relative(path.join(SRC, "app"), d).split(path.sep).join("/"))
      }
    }
  }
  marcher(path.join(SRC, "app", "api"))
  return out
}

/** Tout le source hors tests, commentaires retirés — chaînes gardées : c'est là que vit un chemin d'appel. */
function codeDuProduit(): { fichier: string; code: string }[] {
  const out: { fichier: string; code: string }[] = []
  const marcher = (d: string) => {
    for (const n of fs.readdirSync(d).sort()) {
      const p = path.join(d, n)
      if (fs.statSync(p).isDirectory()) { if (n !== "e2e-harness") marcher(p); continue }
      if (!/\.tsx?$/.test(n) || /\.test\./.test(n) || n.endsWith(".test-aide.ts")) continue
      const fichier = path.relative(SRC, p).split(path.sep).join("/")
      out.push({ fichier, code: sansCommentaires(fs.readFileSync(p, "utf8")) })
    }
  }
  marcher(SRC)
  return out
}

const ROUTES = routesDuProduit()
const CODE = codeDuProduit()
const VERCEL = fs.readFileSync(path.join(RACINE, "vercel.json"), "utf8")
const CODE_DES_ROUTES = Object.fromEntries(ROUTES.map(r => [
  r,
  sansCommentaires(fs.readFileSync(path.join(SRC, "app", r, "route.ts"), "utf8")),
]))
const CLASSEMENT = classerLesRoutes({ routes: ROUTES, codeDuProduit: CODE, vercel: VERCEL, codeDesRoutes: CODE_DES_ROUTES })

describe("garde de classe : aucune route n'est orpheline", () => {
  it("chaque route est appelée, planifiée, ou inscrite au registre avec sa raison", () => {
    expect(
      CLASSEMENT.orphelines,
      "plus personne ne l'appelle : soit l'écran qui le faisait a disparu (et c'est une fonctionnalité perdue), soit la route doit partir",
    ).toEqual([])
  })

  it("et le registre ne garde pas de porte sur une route disparue", () => {
    expect(CLASSEMENT.fantomes, "inscrite au registre, absente du dossier").toEqual([])
  })

  it("chaque porte du dehors dit qui frappe, et pourquoi elle reste ouverte", () => {
    for (const p of PORTES_DU_DEHORS) {
      expect(p.qui.length, p.route).toBeGreaterThan(2)
      expect(p.raison.length, `${p.route} : une raison trop courte n'en est pas une`).toBeGreaterThan(60)
    }
    expect(new Set(PORTES_DU_DEHORS.map(p => p.route)).size, "une route inscrite deux fois").toBe(PORTES_DU_DEHORS.length)
  })

  it("une route retirée répond 410, et ne fait plus que ça", () => {
    // Deux anciens relais d'e-mails anonymes : l'envoi est reparti dans
    // /api/leads, et ces adresses ne répondent plus que « n'existe plus », le
    // temps que les anciens bundles des navigateurs passent.
    expect(CLASSEMENT.pierresTombales.sort()).toEqual(["api/emails/lead-confirmation", "api/emails/new-lead"])
    for (const r of CLASSEMENT.pierresTombales) {
      expect(CODE_DES_ROUTES[r], r).toMatch(/status: 410/)
      expect(CODE_DES_ROUTES[r], `${r} : une pierre tombale n'écrit pas en base`).not.toMatch(/\.from\(/)
    }
  })

  it("le balayage voit bien le produit — sinon il ne prouve rien", () => {
    expect(ROUTES.length, "des routes").toBeGreaterThan(40)
    expect(CODE.length, "du source").toBeGreaterThan(300)
    expect(CLASSEMENT.appelees.length, "et la plupart sont appelées par le produit").toBeGreaterThan(30)
    expect(CLASSEMENT.planifiees, "les tâches de vercel.json").toContain("api/cron/purge-apercus")
    expect(CLASSEMENT.duDehors, "le webhook de Stripe n'est appelé que par Stripe").toContain("api/webhooks/stripe")
    // Et le retrait des commentaires compte : la route supprimée en v423 reste
    // citée dans des commentaires d'historique. Si le balayage les lisait, une
    // route morte passerait pour vivante.
    const citeeEnCommentaire = fs.readFileSync(path.join(SRC, "lib/reponseAttendue.ts"), "utf8")
    expect(citeeEnCommentaire, "l'exemple d'écriture cite encore l'ancienne route").toContain("/api/qr-stats/")
    expect(sansCommentaires(citeeEnCommentaire), "mais pas dans le code").not.toContain("/api/qr-stats/")
  })
})

describe("le classement, règle par règle", () => {
  const base = { vercel: '{"crons":[{"path":"/api/cron/ménage"}]}' }

  it("appelée par un écran, une lib, ou une autre route", () => {
    const r = classerLesRoutes({
      ...base,
      routes: ["api/pages/create"],
      codeDuProduit: [{ fichier: "app/dashboard/page.tsx", code: 'fetch("/api/pages/create")' }],
      portes: [],
    })
    expect(r.appelees).toEqual(["api/pages/create"])
    expect(r.orphelines).toEqual([])
  })

  it("une route qui ne fait que se nommer elle-même n'est pas appelée", () => {
    const r = classerLesRoutes({
      ...base,
      routes: ["api/qr-stats/[id]"],
      codeDuProduit: [{ fichier: "app/api/qr-stats/[id]/route.ts", code: 'serverError("/api/qr-stats/[id]")' }],
      portes: [],
    })
    expect(r.orphelines, "c'était exactement le cas de la fiche d'un QR").toEqual(["api/qr-stats/[id]"])
  })

  it("un segment dynamique n'empêche pas de la reconnaître", () => {
    const r = classerLesRoutes({
      ...base,
      routes: ["api/qr-stats/[id]"],
      codeDuProduit: [{ fichier: "app/dashboard/x.tsx", code: "fetch(`/api/qr-stats/${id}?period=7`)" }],
      portes: [],
    })
    expect(r.appelees).toEqual(["api/qr-stats/[id]"])
  })

  it("planifiée dans vercel.json", () => {
    const r = classerLesRoutes({ ...base, routes: ["api/cron/ménage"], codeDuProduit: [], portes: [] })
    expect(r.planifiees).toEqual(["api/cron/ménage"])
  })

  it("une tâche à moitié nommée ne compte pas pour planifiée", () => {
    const r = classerLesRoutes({ ...base, routes: ["api/cron/ména"], codeDuProduit: [], portes: [] })
    expect(r.orphelines, "le chemin de vercel.json se lit en entier, guillemets compris").toEqual(["api/cron/ména"])
  })

  it("inscrite au registre : un tiers l'appelle, et on dit lequel", () => {
    const r = classerLesRoutes({
      ...base,
      routes: ["api/webhooks/stripe"],
      codeDuProduit: [],
      portes: [{ route: "api/webhooks/stripe", qui: "Stripe", raison: "x".repeat(70) }],
    })
    expect(r.duDehors).toEqual(["api/webhooks/stripe"])
    expect(r.orphelines).toEqual([])
  })

  it("retirée : elle ne répond plus que 410", () => {
    const r = classerLesRoutes({
      ...base, routes: ["api/jadis"], codeDuProduit: [], portes: [],
      codeDesRoutes: { "api/jadis": 'return NextResponse.json({ error: "Cette route n\'existe plus." }, { status: 410 })' },
    })
    expect(r.pierresTombales).toEqual(["api/jadis"])
    expect(r.orphelines).toEqual([])
  })

  it("mais une route qui répond 410 ET agit encore doit se justifier", () => {
    // Une pierre tombale qui écrit en base n'en est pas une : si elle garde un
    // effet, c'est qu'elle sert encore à quelqu'un — et il faut dire à qui.
    expect(estUnePierreTombale('{ status: 410 }')).toBe(true)
    expect(estUnePierreTombale('admin.from("leads").insert(x); return j({ status: 410 })')).toBe(false)
    expect(estUnePierreTombale('new Resend(k).emails.send(m); return j({ status: 410 })')).toBe(false)
    expect(estUnePierreTombale('return j({ status: 404 })'), "410 veut dire « parti », pas « pas trouvé »").toBe(false)
    expect(estUnePierreTombale("const n = 4100; return j({ status: n })"), "4100 n'est pas 410").toBe(false)
  })

  it("inscrite mais disparue : une porte fantôme", () => {
    const r = classerLesRoutes({
      ...base,
      routes: [],
      codeDuProduit: [],
      portes: [{ route: "api/jadis", qui: "personne", raison: "x".repeat(70) }],
    })
    expect(r.fantomes).toEqual(["api/jadis"])
  })
})
