// Une migration qui ne se lit pas — garde de classe (13 déc., v503).
//
// `20261214100000_equipe_selon_le_plan.sql` est partie à l'éditeur SQL avec
// `... as $` au lieu de `as $$` : un `String.replace` de script avait lu `$$`
// comme le motif « un dollar ». Postgres a refusé l'ensemble (42601), rien n'a
// été appliqué — mais c'est le propriétaire qui l'a vu, pas la suite.
//
// Un corps de fonction s'ouvre et se ferme par le même délimiteur : dans chaque
// fichier, `$$` va par paires, et aucune ligne ne finit sur un `$` seul.

import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"

const DOSSIER = path.resolve(__dirname, "../../../../supabase/migrations")
const sansCommentaires = (sql: string) => sql.split("\n").map(l => l.replace(/--.*$/, "")).join("\n")

export function fautesDeDelimiteur(sql: string): string[] {
  const s = sansCommentaires(sql)
  const fautes: string[] = []
  if (((s.match(/\$\$/g) ?? []).length) % 2 !== 0) fautes.push("`$$` en nombre impair")
  s.split("\n").forEach((l, i) => { if (/(^|[^$\w])\$\s*$/.test(l)) fautes.push(`ligne ${i + 1} finit sur un \`$\` seul`) })
  return fautes
}

describe("garde de classe : une migration se lit d'un bout à l'autre", () => {
  it("chaque fichier ferme ce qu'il ouvre", () => {
    const fichiers = fs.readdirSync(DOSSIER).filter(f => f.endsWith(".sql")).sort()
    expect(fichiers.length).toBeGreaterThan(50)
    const fautes = fichiers.flatMap(f => fautesDeDelimiteur(fs.readFileSync(path.join(DOSSIER, f), "utf8")).map(x => `${f} : ${x}`))
    expect(fautes).toEqual([])
  })

  it("contre-épreuve : la faute du 13 déc. crie", () => {
    expect(fautesDeDelimiteur("create function f() returns int language sql as $\n  select 1\n$$;").length).toBeGreaterThan(0)
    expect(fautesDeDelimiteur("create function f() returns int language sql as $$\n  select 1\n$$;")).toEqual([])
    expect(fautesDeDelimiteur("do $p$ begin perform 1; end $p$;")).toEqual([])
  })
})
