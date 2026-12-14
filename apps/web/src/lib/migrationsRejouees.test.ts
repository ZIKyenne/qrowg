// Le dépôt sait-il refaire la base ? (14 déc., v508)
//
// Les migrations s'appliquent à la main : personne ne les avait jamais rejouées
// depuis zéro. Deux ne passaient pas, des colonnes écrites par le code n'étaient
// créées nulle part, et la contrainte de `page_events` refusait en silence chaque
// clic sur la signature. Ici, un vrai Postgres (en mémoire) les joue toutes.
import { describe, it, expect, beforeAll } from "vitest"
import { baseNeuve } from "../../../../e2e/bancReel/postgres.mjs"
import { KIND_SIGNATURE } from "./signatureQrowg"

const MOI = "11111111-1111-4111-8111-111111111111", PAGE = "22222222-2222-4222-8222-222222222222"
let db: any, echecs: { fichier: string; message: string }[]

const enTant = (role: string, sub: string | null, sql: string) => db.transaction(async (tx: any) => {
  await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role, sub })])
  await tx.exec(`set local role ${role}`)
  return (await tx.query(sql)).rows
})

describe("les migrations refont la base, d'un bout à l'autre", () => {
  beforeAll(async () => {
    ({ db, echecs } = await baseNeuve())
    await db.exec(`insert into auth.users(id, email) values ('${MOI}', 'a@banc.test')`)
    await db.exec(`insert into pages(id, user_id, title, slug, status) values ('${PAGE}', '${MOI}', 'Le Comptoir', 'le-comptoir', 'published')`)
  }, 120_000)

  it("aucune n'est refusée", () => expect(echecs).toEqual([]))

  it("chaque type d'événement que l'application envoie est accepté", async () => {
    for (const kind of ["scroll", "impression", "dwell", "tap", KIND_SIGNATURE])
      await db.query("insert into page_events(page_id, kind, ref) values ($1, $2, '-')", [PAGE, kind])
    await expect(db.query("insert into page_events(page_id, kind, ref) values ($1, 'inconnu', '-')", [PAGE])).rejects.toThrow(/page_events_kind_check/)
  })

  it("les colonnes que le scan écrit existent", async () => {
    const { rows } = await db.query("select column_name c from information_schema.columns where table_name = 'scans' and column_name like 'utm_%' order by 1")
    expect(rows.map((r: any) => r.c)).toEqual(["utm_campaign", "utm_medium", "utm_source"])
  })

  it("un visiteur ne lit aucune page directement, même publiée ; son propriétaire lit la sienne", async () => {
    await expect(enTant("anon", null, "select id from pages")).rejects.toThrow(/permission denied/)
    expect(await enTant("authenticated", "33333333-3333-4333-8333-333333333333", "select id from pages")).toEqual([])
    expect(await enTant("authenticated", MOI, "select id from pages")).toEqual([{ id: PAGE }])
  })
})
