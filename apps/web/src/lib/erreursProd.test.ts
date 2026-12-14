import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

// Le suivi des erreurs de production (vague 4 point 3, option maison) : ce qu'on garde
// (rien de personnel), quand on alerte (nouvelle, ou revenue après 24 h), et le plafond.

const banc = vi.hoisted(() => ({ limiteur: new Map<string, number>(), envois: [] as { to: string[]; subject: string; html: string }[], refusResend: false }))
vi.mock("@/lib/rateLimit", () => ({
  rateLimit: async (cle: string, max: number) => { const n = (banc.limiteur.get(cle) ?? 0) + 1; banc.limiteur.set(cle, n); return n <= max },
}))
vi.mock("@/lib/appelQuiNAttendPas", () => ({
  fetchBorne: async (_u: string, init: RequestInit) => {
    banc.envois.push(JSON.parse(String(init.body)))
    return new Response(null, { status: banc.refusResend ? 500 : 200 })
  },
}))

import { nettoyerMessage, lieuDe, estDuBruit, empreinteDe, signalerErreur, ALERTES_PAR_HEURE } from "./erreursProd"

/** Une fausse base qui RETIENT : nouvelle → vrai, revue → vrai seulement après 24 h. */
function base(o: { absente?: boolean; jette?: boolean } = {}) {
  const lignes = new Map<string, { occurrences: number; derniere: number }>()
  let maintenant = 0
  return {
    lignes,
    avancer: (ms: number) => { maintenant += ms },
    rpc: async (fn: string, a: Record<string, unknown>) => {
      if (o.jette) throw new Error("réseau")
      if (o.absente || fn !== "signaler_erreur") return { data: null, error: { message: "function public.signaler_erreur does not exist" } }
      const cle = String(a.p_empreinte), l = lignes.get(cle)
      if (!l) { lignes.set(cle, { occurrences: 1, derniere: maintenant }); return { data: true, error: null } }
      const revenue = maintenant - l.derniere > 24 * 3600_000
      l.occurrences++; l.derniere = maintenant
      return { data: revenue, error: null }
    },
  }
}
const err = (message = "TypeError: x is undefined", lieu = "/app/[slug]") => ({ origine: "serveur" as const, message, lieu, genre: "render" })

beforeEach(() => {
  banc.limiteur.clear(); banc.envois.length = 0; banc.refusResend = false
  vi.stubEnv("ADMIN_EMAILS", "admin@banc.invalid")
  vi.stubEnv("RESEND_API_KEY", "cle-de-banc")
  vi.spyOn(console, "error").mockImplementation(() => {})
})
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks() })

describe("rien de personnel n'est gardé", () => {
  it("le message : e-mails, identifiants, jetons, nombres et requêtes masqués, borné", () => {
    const m = nettoyerMessage("Échec pour jean.dupont@exemple.fr sur 3f2a1c9e-1b2c-4d5e-8f90-123456789abc avec sk_live_abcdef0123456789XYZ commande 98765 https://qrowg.com/p?token=secret#x")
    expect(m).not.toMatch(/jean|dupont|3f2a1c9e|sk_live|98765|token|secret/)
    expect(m).toContain("<email>"); expect(m).toContain("<id>"); expect(m).toContain("<jeton>"); expect(m).toContain("<n>")
    expect(m).toContain("https://qrowg.com/p")
    expect(nettoyerMessage("x".repeat(1000))).toHaveLength(300)
  })

  it("le lieu : chemin sans requête, identifiants remplacés", () => {
    expect(lieuDe("https://qrowg.com/dashboard/studio/3f2a1c9e-1b2c-4d5e-8f90-123456789abc?onglet=creer#x")).toBe("/dashboard/studio/:id")
    expect(lieuDe("/q/AB12345")).toBe("/q/:id")
    expect(lieuDe("/le-comptoir")).toBe("/le-comptoir")
    expect(lieuDe("")).toBe("/")
  })

  it("deux occurrences d'une même erreur ont la même empreinte, une autre erreur non", () => {
    const a = empreinteDe({ origine: "serveur", lieu: lieuDe("/q/AB12345"), message: nettoyerMessage("échec commande 12345") })
    const b = empreinteDe({ origine: "serveur", lieu: lieuDe("/q/ZZ99999"), message: nettoyerMessage("échec commande 67890") })
    expect(a).toBe(b)
    expect(a).toMatch(/^[0-9a-f]{8}$/)
    expect(empreinteDe({ origine: "navigateur", lieu: "/q/:id", message: "échec commande <n>" })).not.toBe(a)
  })

  it("les redirections et 404 de Next, le bruit des navigateurs : ignorés", async () => {
    expect(estDuBruit("x", "NEXT_REDIRECT;replace;/connexion;307;")).toBe(true)
    expect(estDuBruit("Script error.")).toBe(true)
    expect(estDuBruit("ResizeObserver loop completed with undelivered notifications.")).toBe(true)
    expect(estDuBruit("Error: The destination stream closed early.")).toBe(true)
    expect(estDuBruit("Error: The destination stream errored: base injoignable")).toBe(false)
    expect(estDuBruit("TypeError: x is undefined")).toBe(false)
    expect(await signalerErreur({ ...err(), digest: "NEXT_NOT_FOUND" }, base())).toBe("ignoree")
    expect(banc.envois).toHaveLength(0)
  })
})

describe("on est prévenu, sans être noyé", () => {
  it("nouvelle erreur : comptée, journalisée, un e-mail aux admins ; la même ensuite : comptée seulement", async () => {
    const b = base()
    expect(await signalerErreur(err(), b)).toBe("alertee")
    expect(banc.envois).toHaveLength(1)
    expect(banc.envois[0].to).toEqual(["admin@banc.invalid"])
    expect(banc.envois[0].subject).toContain("erreur serveur")
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("[ERREUR] serveur"))
    expect(await signalerErreur(err(), b)).toBe("comptee")
    expect(banc.envois).toHaveLength(1)
    expect([...b.lignes.values()][0].occurrences).toBe(2)
  })

  it("revenue après 24 h de silence : on réécrit", async () => {
    const b = base()
    await signalerErreur(err(), b)
    b.avancer(25 * 3600_000)
    expect(await signalerErreur(err(), b)).toBe("alertee")
    expect(banc.envois).toHaveLength(2)
  })

  it(`plafond : ${ALERTES_PAR_HEURE} e-mails par heure, même pour des erreurs toutes différentes`, async () => {
    const b = base()
    for (let i = 0; i < 10; i++) await signalerErreur(err(`Erreur ${"abcdefghij"[i]}`), b)
    expect(banc.envois).toHaveLength(ALERTES_PAR_HEURE)
    expect(b.lignes.size).toBe(10)
  })

  it("table pas encore créée, ou base qui jette : l'alerte part quand même, une fois par empreinte", async () => {
    for (const b of [base({ absente: true }), base({ jette: true })]) {
      banc.limiteur.clear(); banc.envois.length = 0
      expect(await signalerErreur(err(), b)).toBe("alertee")
      expect(await signalerErreur(err(), b)).toBe("comptee")
      expect(banc.envois).toHaveLength(1)
    }
  })

  it("sans admins ou sans clé d'envoi : comptée, aucun envoi, rien ne jette", async () => {
    vi.stubEnv("ADMIN_EMAILS", "")
    expect(await signalerErreur(err(), base())).toBe("comptee")
    vi.stubEnv("ADMIN_EMAILS", "admin@banc.invalid"); vi.stubEnv("RESEND_API_KEY", "")
    expect(await signalerErreur(err("autre"), base())).toBe("comptee")
    expect(banc.envois).toHaveLength(0)
    banc.refusResend = true; vi.stubEnv("RESEND_API_KEY", "cle")
    expect(await signalerErreur(err("encore"), base())).toBe("comptee")
  })

  it("l'e-mail échappe ce qu'il cite", async () => {
    await signalerErreur(err("<img src=x onerror=alert(1)>"), base())
    expect(banc.envois[0].html).not.toContain("<img src=x")
    expect(banc.envois[0].html).toContain("&lt;img")
  })
})
