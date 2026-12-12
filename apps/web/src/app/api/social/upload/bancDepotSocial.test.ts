import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

// Le dépôt des visuels sociaux JOUÉ sur la vraie route (remplace la citation
// de gardes.test.ts « timingSafeEqual / SOCIAL_UPLOAD_TOKEN »). Cette route
// écrit dans un bucket PUBLIC, sur notre domaine : qui y dépose, quoi, et sous
// quel nom, c'est tout l'enjeu.

const banc = vi.hoisted(() => ({
  deposes: [] as { bucket: string; chemin: string; type: string; octets: number }[],
  refus: false,
}))
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    storage: {
      from: (bucket: string) => ({
        upload: async (chemin: string, corps: Buffer, o: { contentType: string }) => {
          if (banc.refus) return { error: { message: "bucket plein : détail interne" } }
          banc.deposes.push({ bucket, chemin, type: o.contentType, octets: corps.length })
          return { error: null }
        },
        getPublicUrl: (chemin: string) => ({ data: { publicUrl: `https://cdn.banc.invalid/${bucket}/${chemin}` } }),
      }),
    },
  }),
}))

const JETON = "jeton-de-banc-0123456789"
async function deposer(o: { jeton?: string | null; type?: string; nom?: string; champNom?: string; octets?: number; sansFichier?: boolean } = {}) {
  const { POST } = await import("./route")
  const { NextRequest } = await import("next/server")
  const form = new FormData()
  if (!o.sansFichier) form.append("file", new File([new Uint8Array(o.octets ?? 64)], o.nom ?? "visuel.png", { type: o.type ?? "image/png" }))
  if (o.champNom !== undefined) form.append("name", o.champNom)
  const headers: Record<string, string> = {}
  if (o.jeton !== null) headers["x-upload-token"] = o.jeton ?? JETON
  const res = await POST(new NextRequest("http://x/api/social/upload", { method: "POST", body: form, headers }))
  return { statut: res.status, corps: await res.json() as Record<string, unknown> }
}

beforeEach(() => {
  vi.stubEnv("SOCIAL_UPLOAD_TOKEN", JETON)
  banc.deposes.length = 0
  banc.refus = false
  vi.spyOn(console, "error").mockImplementation(() => {})
})
afterEach(() => { vi.unstubAllEnvs() })

describe("la porte : fermée par défaut, ouverte au seul jeton", () => {
  it("jeton non configuré : 503 pour tout le monde, même avec un jeton", async () => {
    vi.stubEnv("SOCIAL_UPLOAD_TOKEN", "")
    expect((await deposer()).statut).toBe(503)
    expect((await deposer({ jeton: "" })).statut).toBe(503)
    expect(banc.deposes).toEqual([])
  })

  it("sans jeton, jeton faux, jeton plus court ou plus long : 401, rien de déposé", async () => {
    for (const jeton of [null, "", "faux", JETON.slice(0, -1), JETON + "x", JETON.toUpperCase()]) {
      expect((await deposer({ jeton })).statut, String(jeton)).toBe(401)
    }
    expect(banc.deposes).toEqual([])
  })

  it("le bon jeton dépose et rend une adresse publique", async () => {
    const r = await deposer()
    expect(r.statut).toBe(200)
    expect(r.corps.url).toMatch(/^https:\/\/cdn\.banc\.invalid\/page-assets\/social\/\d{4}-\d{2}-\d{2}\/visuel\.png$/)
    expect(banc.deposes).toEqual([expect.objectContaining({ bucket: "page-assets", type: "image/png", octets: 64 })])
  })
})

describe("ce qui entre", () => {
  it("seuls jpeg, png, webp et mp4 passent", async () => {
    for (const type of ["text/html", "image/svg+xml", "application/javascript", ""]) {
      expect((await deposer({ type, nom: "x.png" })).statut, type).toBe(400)
    }
    for (const type of ["image/jpeg", "image/png", "image/webp", "video/mp4"]) {
      expect((await deposer({ type })).statut, type).toBe(200)
    }
  })

  it("15 Mo au plus", async () => {
    expect((await deposer({ octets: 15 * 1024 * 1024 + 1 })).statut).toBe(400)
    expect(banc.deposes).toEqual([])
  })

  it("sans fichier : 400", async () => {
    expect((await deposer({ sansFichier: true })).statut).toBe(400)
  })
})

describe("sous quel nom", () => {
  it("le nom ne sort jamais du dossier du jour (traversée de chemin)", async () => {
    await deposer({ champNom: "../../../auth/../avatars/x.png" })
    const chemin = banc.deposes[0].chemin
    expect(chemin).toMatch(/^social\/\d{4}-\d{2}-\d{2}\/[a-z0-9-]+\.png$/)
    expect(chemin).not.toContain("..")
  })

  it("l'extension vient du type réel, jamais du nom fourni", async () => {
    await deposer({ type: "image/png", champNom: "page.html" })
    expect(banc.deposes[0].chemin).toMatch(/\/page\.png$/)
  })

  it("accents et caractères exotiques : un nom sûr ; rien d'utilisable : « visuel »", async () => {
    await deposer({ champNom: "Soirée Été <script>.jpg", type: "image/jpeg" })
    await deposer({ champNom: "%%%", type: "image/jpeg" })
    expect(banc.deposes.map(d => d.chemin.split("/").pop())).toEqual(["soiree-ete-script.jpg", "visuel.jpg"])
  })
})

it("un refus du stockage : 500 sans détail interne", async () => {
  banc.refus = true
  const r = await deposer()
  expect(r.statut).toBe(500)
  expect(JSON.stringify(r.corps)).not.toContain("bucket plein")
})
