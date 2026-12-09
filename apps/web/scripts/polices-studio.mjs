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
