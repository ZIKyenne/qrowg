import { describe, it, expect } from "vitest"
import { poserLaPhoto, retirerLaPhoto } from "./photoDeProfil"
import { erreurLisible } from "./erreurLisible"

// Une fausse base et un faux stockage : ce qui est écrit, et ce qu'on en dit.
function banc(panne: { envoi?: boolean; base?: "erreur" | "muette"; effacement?: boolean } = {}) {
  const b = { avatar_url: "https://x/ancienne.jpg" as string | null, fichiers: new Set(["avatars/u1.jpg"]) }
  const erreur = { message: "row-level security (détail interne)" }
  const sb = {
    from: () => ({ update: (p: any) => ({ eq: () => ({ select: async () => {
      if (panne.base === "erreur") return { data: null, error: erreur }
      if (panne.base === "muette") return { data: [], error: null }
      b.avatar_url = p.avatar_url; return { data: [{ id: "u1" }], error: null }
    } }) }) }),
    storage: { from: () => ({
      upload: async (c: string) => panne.envoi ? { error: erreur } : (b.fichiers.add(c), { error: null }),
      remove: async (cs: string[]) => panne.effacement ? { error: erreur } : (cs.forEach(c => b.fichiers.delete(c)), { error: null }),
      getPublicUrl: (c: string) => ({ data: { publicUrl: `https://x/${c}` } }),
    }) },
  }
  return { b, sb: sb as any }
}
const phrase = (p: Promise<unknown>) => p.then(() => null, e => erreurLisible(e, "repli"))

describe("la photo de profil", () => {
  it("posée : l'adresse rendue est celle que la base garde", async () => {
    const { b, sb } = banc()
    const url = await poserLaPhoto(sb, "u1", new Blob())
    expect(url).toMatch(/^https:\/\/x\/avatars\/u1\.jpg\?v=\d+$/)
    expect(b.avatar_url).toBe(url)
  })

  it("refusée par le stockage ou par la base, même sans erreur : jamais « mise à jour »", async () => {
    expect(await phrase(poserLaPhoto(banc({ envoi: true }).sb, "u1", new Blob()))).toContain("n'a pas pu être envoyée")
    for (const base of ["erreur", "muette"] as const)
      expect(await phrase(poserLaPhoto(banc({ base }).sb, "u1", new Blob())), base).toContain("n'a pas pu être enregistrée")
  })

  it("retirée : plus d'adresse, et plus de fichier en ligne", async () => {
    const { b, sb } = banc()
    await retirerLaPhoto(sb, "u1")
    expect(b.avatar_url).toBeNull()
    expect(b.fichiers.size).toBe(0)
  })

  it("retrait refusé : on le dit, et le fichier encore affiché n'est pas effacé", async () => {
    const { b, sb } = banc({ base: "muette" })
    expect(await phrase(retirerLaPhoto(sb, "u1"))).toContain("n'a pas pu être retirée")
    expect(b.fichiers.size).toBe(1)
    expect(await phrase(retirerLaPhoto(banc({ effacement: true }).sb, "u1"))).toContain("fichier n'a pas pu être effacé")
  })
})
