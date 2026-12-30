import { describe, it, expect } from "vitest"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { SECTIONS } from "@/lib/sectionsDuProduit"

/**
 * v1375 — Un écran porte en titre le nom par lequel on l'a ouvert dans le menu.
 * « QR codes » ouvrait « Créer un QR code » sous le fil « QR vers un lien » ;
 * « Domaines » ouvrait « Domaines personnalisés », « Atelier d'impression »
 * ouvrait « Que voulez-vous imprimer ? ». Trois noms pour un lieu : on se perd.
 *
 * Exceptions assumées, avec leur raison :
 */
const EXCEPTIONS: Record<string, string> = {
  "/dashboard": "l'accueil salue (« Bonjour, Léa ») ; le menu dit « Tableau de bord »",
  "/dashboard/profile": "la fiche du compte porte le nom de la personne",
  "/dashboard/subdomain": "le titre suit l'interrupteur des sous-domaines (« Adresse QRowg » ou « Sous-domaine »)",
}

const titresDe = (dir: string): string[] => readdirSync(dir).sort().flatMap(n => {
  const p = join(dir, n)
  if (statSync(p).isDirectory()) return []
  if (!/\.tsx$/.test(n) || /\.test\./.test(n)) return []
  return [...readFileSync(p, "utf8").matchAll(/<PageHeader[^>]*?title=(?:"([^"]+)"|\{[^}]*?:\s*"([^"]+)"\})/g)].map(m => m[1] ?? m[2])
})

describe("le titre d'un écran est son nom dans le menu", () => {
  for (const item of SECTIONS.flatMap(s => s.items)) {
    if (EXCEPTIONS[item.href]) continue
    it(`${item.href} s'intitule « ${item.label} »`, () => {
      const titres = titresDe(join(__dirname, "..", ...item.href.split("/").filter(Boolean)))
      expect(titres, `titres trouvés : ${titres.join(" | ")}`).toContain(item.label)
    })
  }
})
