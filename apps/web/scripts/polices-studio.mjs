// Régénère src/lib/studio/policesEmbarquees.ts depuis src/lib/studio/polices/*.woff.
// Usage : node scripts/polices-studio.mjs (depuis apps/web).
// Les polices sont sous licence SIL Open Font License (Fontsource) : voir polices/LICENCES.md.
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const racine = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "studio")
const dossier = join(racine, "polices")
const fichiers = readdirSync(dossier).filter(f => f.endsWith(".woff")).sort()
const entete = `// GÉNÉRÉ depuis lib/studio/polices/*.woff par scripts/polices-studio.mjs — ne pas éditer à la main.
// Les polices du rendu, embarquées dans le code : le rendu tourne dans une action
// serveur où \`readFileSync(new URL(..., import.meta.url))\` échoue une fois empaqueté
// (production du 7 déc. : 100 % des exports en échec, « Received an instance of URL »).
// Aucun fichier à tracer, aucune lecture disque. Garde : policesEmbarquees.test.ts.
import "server-only"

export const POLICES_EMBARQUEES: Record<${fichiers.map(f => JSON.stringify(f)).join(" | ")}, string> = {
`
const corps = fichiers.map(f => `  ${JSON.stringify(f)}: "${readFileSync(join(dossier, f)).toString("base64")}",`).join("\n")
writeFileSync(join(racine, "policesEmbarquees.ts"), `${entete}${corps}\n}\n`)
console.log(`${fichiers.length} polices embarquées`)

// ── Métriques : la largeur réelle de chaque signe (v514) ─────────────────────
// La composition mesurait le texte avec une largeur MOYENNE par police, prise
// large par prudence : les titres rétrécissaient ou passaient à la ligne bien
// avant d'atteindre le bord. Ici, les chasses sont lues dans les fichiers
// (tables cmap et hmtx), en millièmes de corps. Module pur, lu aussi par le
// navigateur : aucun octet de police, quelques centaines de nombres.
import { inflateSync } from "node:zlib"

const SIGNES = (() => {
  let s = ""
  for (let c = 0x20; c <= 0x7e; c++) s += String.fromCharCode(c)
  // Ni l'espace insécable ni le trait d'union conditionnel : invisibles dans un fichier, et
  // l'insécable ne s'écrit que dans lib/typographieFr (la mesure la compte comme une espace).
  for (let c = 0xa1; c <= 0xff; c++) if (c !== 0xad) s += String.fromCharCode(c)
  return s + "ŒœŸ‘’“”–—…€•‹›"
})()

function tables(woff) {
  if (woff.toString("latin1", 0, 4) !== "wOFF") throw new Error("pas un fichier WOFF 1")
  const t = {}
  for (let i = 0, n = woff.readUInt16BE(12); i < n; i++) {
    const o = 44 + i * 20
    const debut = woff.readUInt32BE(o + 4), comp = woff.readUInt32BE(o + 8), orig = woff.readUInt32BE(o + 12)
    const brut = woff.subarray(debut, debut + comp)
    t[woff.toString("latin1", o, o + 4)] = comp < orig ? inflateSync(brut) : brut
  }
  return t
}

/** Code Unicode → glyphe, d'après la meilleure sous-table (format 12, sinon 4). */
function glyphes(cmap) {
  const sous = []
  for (let i = 0, n = cmap.readUInt16BE(2); i < n; i++) {
    const o = 4 + i * 8
    sous.push({ plateforme: cmap.readUInt16BE(o), codage: cmap.readUInt16BE(o + 2), debut: cmap.readUInt32BE(o + 4), format: cmap.readUInt16BE(cmap.readUInt32BE(o + 4)) })
  }
  const unicode = s => s.plateforme === 0 || (s.plateforme === 3 && (s.codage === 1 || s.codage === 10))
  const s = sous.find(x => unicode(x) && x.format === 12) ?? sous.find(x => unicode(x) && x.format === 4)
  if (!s) throw new Error("aucune sous-table cmap lisible")
  const d = s.debut
  if (s.format === 12) {
    const groupes = []
    for (let i = 0, n = cmap.readUInt32BE(d + 12); i < n; i++) groupes.push([cmap.readUInt32BE(d + 16 + i * 12), cmap.readUInt32BE(d + 20 + i * 12), cmap.readUInt32BE(d + 24 + i * 12)])
    return c => { const g = groupes.find(([a, b]) => c >= a && c <= b); return g ? g[2] + c - g[0] : 0 }
  }
  const seg = cmap.readUInt16BE(d + 6) / 2
  const fin = d + 14, depart = fin + seg * 2 + 2, delta = depart + seg * 2, plage = delta + seg * 2
  return c => {
    for (let i = 0; i < seg; i++) {
      if (c > cmap.readUInt16BE(fin + i * 2)) continue
      const a = cmap.readUInt16BE(depart + i * 2)
      if (c < a) return 0
      const dlt = cmap.readInt16BE(delta + i * 2), r = cmap.readUInt16BE(plage + i * 2)
      if (!r) return (c + dlt) & 0xffff
      const g = cmap.readUInt16BE(plage + i * 2 + r + (c - a) * 2)
      return g ? (g + dlt) & 0xffff : 0
    }
    return 0
  }
}

function chasses(fichier) {
  const t = tables(readFileSync(join(dossier, fichier)))
  const em = t.head.readUInt16BE(18), nb = t.hhea.readUInt16BE(34)
  const glyphe = glyphes(t.cmap)
  const chasse = g => Math.round((t.hmtx.readUInt16BE(Math.min(g, nb - 1) * 4) * 1000) / em)
  let signes = "", largeurs = []
  for (const s of SIGNES) {
    const g = glyphe(s.codePointAt(0))
    if (!g) continue // absent de la police : mesuré au plus large (voir `defaut`)
    signes += s; largeurs.push(chasse(g))
  }
  if (!signes.includes("e") || !signes.includes("É")) throw new Error(`${fichier} : alphabet français introuvable`)
  return { signes, largeurs, defaut: Math.max(...largeurs) }
}

const lignes = fichiers.map(f => { const m = chasses(f); return `  ${JSON.stringify(f)}: { signes: ${JSON.stringify(m.signes)}, largeurs: [${m.largeurs.join(",")}], defaut: ${m.defaut} },` })
writeFileSync(join(racine, "metriques.ts"), `// GÉNÉRÉ depuis lib/studio/polices/*.woff par scripts/polices-studio.mjs — ne pas éditer à la main.
// La chasse de chaque signe, en millièmes de corps, lue dans les fichiers de police.
// \`defaut\` : la chasse la plus large, pour un signe que la police ne dessine pas.
// Module PUR. Garde : metriques.test.ts.

export type Metriques = { signes: string; largeurs: number[]; defaut: number }

export const METRIQUES: Record<${fichiers.map(f => JSON.stringify(f)).join(" | ")}, Metriques> = {
${lignes.join("\n")}
}
`)
console.log(`${fichiers.length} polices mesurées`)
