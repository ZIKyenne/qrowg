import { describe, it, expect } from "vitest"
import { BUDGET_DU_PASSAGE_MS, passerLeCron, resumeDuPassage, type EtapesDuPassage } from "./passageDuCron"

/** Des étapes fausses qui notent leur passage et font avancer une horloge fausse. */
function banc(couts: Partial<Record<keyof EtapesDuPassage, number>> = {}, pannes: (keyof EtapesDuPassage)[] = []) {
  let t = 0
  const ordre: string[] = []
  let limiteRecue: number | null = null
  const etape = <T>(nom: keyof EtapesDuPassage, rend: T) => async () => {
    ordre.push(nom); t += couts[nom] ?? 1000
    if (pannes.includes(nom)) throw new Error("panne")
    return rend
  }
  const etapes: EtapesDuPassage = {
    recaps: etape("recaps", { envoyes: 2, remis: 0 }),
    purge: etape("purge", 5),
    jetons: etape("jetons", null),
    calendrier: etape("calendrier", { proposes: 1, prepares: 1 }),
    reprise: async jusqua => { limiteRecue = jusqua; return etape("reprise", 3)() },
  }
  return { etapes, horloge: () => t, ordre, limite: () => limiteRecue }
}

describe("J7 : le passage quotidien du Studio ne perd plus sa fin", () => {
  it("J9 : chaque étape en panne rejoint le suivi des erreurs, sous son nom ; un suivi en panne ne casse pas le passage", async () => {
    const b = banc({}, ["purge", "reprise"])
    const vues: string[] = []
    const r = await passerLeCron({ ...b.etapes, signaler: async (etape, e) => { vues.push(`${etape} — ${(e as Error).message}`); throw new Error("suivi en panne") } }, 0, b.horloge)
    expect(vues).toEqual(["purge — panne", "reprise — panne"])
    expect(r.pannes).toEqual(["purge", "reprise"])
    expect(r.groupes).toBe(2)
  })
  it("L5 : les séries passent avec le léger, avant le calendrier ; en panne, le reste continue", async () => {
    const b = banc()
    const r = await passerLeCron({ ...b.etapes, series: async () => { throw new Error("x") } }, 0, b.horloge)
    expect(r.pannes).toEqual(["séries"])
    expect(r.reprises).toBe(3)
    const r2 = await passerLeCron({ ...banc().etapes, series: async () => 4 }, 0, banc().horloge)
    expect(r2.series).toBe(4)
  })
  it("le léger d'abord, le lourd ensuite ; la reprise reçoit la limite du budget", async () => {
    const b = banc()
    const r = await passerLeCron(b.etapes, 0, b.horloge)
    expect(b.ordre).toEqual(["recaps", "purge", "jetons", "calendrier", "reprise"])
    expect(b.limite()).toBe(BUDGET_DU_PASSAGE_MS)
    expect(r).toEqual({ groupes: 2, purges: 5, programmes: 2, reprises: 3, pannes: [], remises: [] })
  })

  it("un arriéré qui mange le budget : les e-mails et la purge sont déjà faits, le lourd est remis", async () => {
    const b = banc({ calendrier: BUDGET_DU_PASSAGE_MS })
    const r = await passerLeCron(b.etapes, 0, b.horloge)
    expect(b.ordre).toEqual(["recaps", "purge", "jetons", "calendrier"])
    expect(r.remises).toEqual(["reprise"])
    expect(r.groupes).toBe(2)
    expect(r.purges).toBe(5)
  })

  it("une étape en panne n'empêche pas les suivantes ; la panne est nommée dans la trace", async () => {
    const b = banc({}, ["recaps", "calendrier"])
    const r = await passerLeCron(b.etapes, 0, b.horloge)
    expect(b.ordre).toEqual(["recaps", "purge", "jetons", "calendrier", "reprise"])
    expect(r.pannes).toEqual(["récapitulatifs", "calendrier"])
    expect(r.reprises).toBe(3)
    const resume = resumeDuPassage(r)
    expect(resume.statut).toBe("erreur")
    expect(resume.detail).toMatch(/en panne : récapitulatifs, calendrier/)
  })

  it("le résumé : « rien » quand rien n'est fait, « ok » sinon, et ce qui est remis est dit", () => {
    const vide = { groupes: 0, purges: 0, programmes: 0, reprises: 0, pannes: [], remises: [] }
    expect(resumeDuPassage(vide).statut).toBe("rien")
    expect(resumeDuPassage({ ...vide, purges: 1 }).statut).toBe("ok")
    expect(resumeDuPassage({ ...vide, remises: ["reprise"] }).detail).toMatch(/remis au prochain passage : reprise/)
    // L5 : une annonce de série préparée compte comme un passage utile, et se dit.
    expect(resumeDuPassage({ ...vide, series: 2 })).toMatchObject({ statut: "ok", detail: expect.stringMatching(/2 annonce\(s\) de la semaine suivante/) })
  })
})
