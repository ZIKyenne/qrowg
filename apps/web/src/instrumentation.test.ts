import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

// Toute erreur serveur captée par Next passe par signalerErreur : le lieu est le
// FICHIER de la route (jamais l'adresse visitée avec sa requête), et rien en edge.
const recus = vi.hoisted(() => [] as Record<string, unknown>[])
vi.mock("@/lib/erreursProd", () => ({ signalerErreur: async (e: Record<string, unknown>) => { recus.push(e); return "comptee" } }))
import { onRequestError } from "./instrumentation"

const requete = { path: "/le-comptoir?token=secret", method: "GET", headers: {} }
const contexte = { routerKind: "App Router", routePath: "/app/[slug]", routeType: "render", renderSource: "server-rendering", revalidateReason: undefined, renderType: "dynamic" } as const

beforeEach(() => { recus.length = 0; vi.stubEnv("NEXT_RUNTIME", "nodejs") })
afterEach(() => vi.unstubAllEnvs())

describe("instrumentation : onRequestError", () => {
  it("transmet nom, message, fichier de la route, genre et digest", async () => {
    await onRequestError(Object.assign(new TypeError("x is undefined"), { digest: "1234" }), requete, contexte)
    expect(recus).toEqual([{ origine: "serveur", message: "TypeError: x is undefined", lieu: "/app/[slug]", genre: "render", digest: "1234" }])
  })

  it("une valeur jetée qui n'est pas une Error est quand même signalée", async () => {
    await onRequestError("échec brut", requete, { ...contexte, routePath: "" })
    expect(recus[0]).toMatchObject({ message: "échec brut", lieu: "/le-comptoir?token=secret" })
  })

  it("en edge : rien (ni base ni e-mail là-bas)", async () => {
    vi.stubEnv("NEXT_RUNTIME", "edge")
    await onRequestError(new Error("x"), requete, contexte)
    expect(recus).toHaveLength(0)
  })
})
