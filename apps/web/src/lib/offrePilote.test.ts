import { describe, it, expect } from "vitest"
import { accorderPilote, estPilote, PLACES_PILOTE, DUREE_PILOTE_JOURS } from "./offrePilote"

const T = Date.parse("2027-01-10T10:00:00Z")
const J = 864e5
const iso = (ms: number) => new Date(ms).toISOString()

describe("offre pilote : 3 mois d'Établissement offerts aux 20 premiers", () => {
  it("un compte gratuit reçoit 90 jours et retrouvera sa formule gratuite", () => {
    const r = accorderPilote({ plan: "free", pro_bonus_until: null, plan_before_bonus: null }, 0, T)
    expect(r).toEqual({ ok: true, maj: { pro_bonus_until: iso(T + DUREE_PILOTE_JOURS * J), plan_before_bonus: "free" } })
  })
  it("un mois de parrainage en cours s'ajoute, la formule d'avant reste celle d'avant", () => {
    const r = accorderPilote({ plan: "pro", pro_bonus_until: iso(T + 10 * J), plan_before_bonus: "starter" }, 3, T)
    expect(r).toEqual({ ok: true, maj: { pro_bonus_until: iso(T + 100 * J), plan_before_bonus: "starter" } })
  })
  it("refus : places prises, déjà pilote, déjà Multi-sites", () => {
    expect(accorderPilote({ plan: "free", pro_bonus_until: null, plan_before_bonus: null }, PLACES_PILOTE, T)).toEqual({ ok: false, refus: "places" })
    expect(accorderPilote({ plan: "pro", pro_bonus_until: iso(T + 60 * J), plan_before_bonus: "free" }, 1, T)).toEqual({ ok: false, refus: "deja" })
    expect(accorderPilote({ plan: "business", pro_bonus_until: null, plan_before_bonus: null }, 0, T)).toEqual({ ok: false, refus: "multi-sites" })
  })
  it("un mois de parrainage seul n'est pas un pilote", () => {
    expect(estPilote({ pro_bonus_until: iso(T + 30 * J) }, T)).toBe(false)
    expect(estPilote({ pro_bonus_until: iso(T + 45 * J) }, T)).toBe(true)
    expect(estPilote({ pro_bonus_until: null }, T)).toBe(false)
  })
})
