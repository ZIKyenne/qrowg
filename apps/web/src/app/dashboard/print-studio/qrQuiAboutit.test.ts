import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { alerteAvantImpression } from "./qrQuiAboutit"

// U6 (revue du 23 nov.) : le Print Studio imprimait sans un mot un QR en pause,
// en brouillon ou dont la page n'était pas publiée.
const NOW = Date.parse("2026-11-23T12:00:00Z")

describe("avant d'imprimer, le QR mène-t-il quelque part ?", () => {
  it("actif, page publiée : rien à dire", () => {
    expect(alerteAvantImpression({ statut: "active", statutPage: "published" }, true, NOW)).toBeNull()
    expect(alerteAvantImpression({}, false, NOW)).toBeNull()
  })
  it("en pause, en brouillon, expiré : on le dit, avec le geste", () => {
    expect(alerteAvantImpression({ statut: "paused" }, true, NOW)).toMatchObject({ action: "Réactiver ce QR", lien: "/dashboard/pages" })
    expect(alerteAvantImpression({ statut: "draft" }, false, NOW)).toMatchObject({ action: "Activer ce QR", lien: "/dashboard/qr-link" })
    expect(alerteAvantImpression({ statut: "expired" }, false, NOW)?.texte).toContain("expiré")
    expect(alerteAvantImpression({ statut: "active", expireLe: "2026-11-01T00:00:00Z" }, false, NOW)?.texte).toContain("expiré")
    expect(alerteAvantImpression({ statut: "active", expireLe: "2026-12-01T00:00:00Z" }, false, NOW)).toBeNull()
  })
  it("QR actif mais page en brouillon : la page à publier", () => {
    expect(alerteAvantImpression({ statut: "active", statutPage: "draft" }, true, NOW)?.action).toBe("Publier la page")
  })

  // ── Ce que la recopie des règles avait laissé passer (mesuré le 2 déc.) ──
  describe("quand la destination du QR a été renvoyée ailleurs", () => {
    it("vers un lien : plus d'ordre de publier une page que le scan ne visite pas", () => {
      // L'ancienne version lisait le statut de la page d'origine et disait
      // « publiez-la ». Le scan, lui, part vers le lien : rien à faire.
      expect(alerteAvantImpression({
        statut: "active", statutPage: "draft", override: { type: "url", value: "https://ailleurs.test" },
      }, true, NOW)).toBeNull()
    })

    it("vers une autre page dont on connaît l'état : c'est CELLE-LÀ qu'on juge", () => {
      expect(alerteAvantImpression({
        statut: "active", statutPage: "published", override: { type: "page", value: "p2" }, statutPageVisee: "draft",
      }, true, NOW)?.action).toBe("Publier la page")
      expect(alerteAvantImpression({
        statut: "active", statutPage: "draft", override: { type: "page", value: "p2" }, statutPageVisee: "published",
      }, true, NOW)).toBeNull()
    })

    it("vers une autre page dont on ne sait rien : on se taît, on n'invente pas", () => {
      expect(alerteAvantImpression({
        statut: "active", statutPage: "draft", override: { type: "page", value: "p2" },
      }, true, NOW)).toBeNull()
    })

    it("un lien au schéma interdit ne tient pas lieu de destination", () => {
      expect(alerteAvantImpression({
        statut: "active", statutPage: "draft", override: { type: "url", value: "javascript:alert(1)" },
      }, true, NOW)?.action).toBe("Publier la page")
    })
  })

  it("un QR archivé ne s'imprime plus en silence", () => {
    // « archived » n'était pas dans la liste recopiée : le support partait à
    // l'imprimeur sans un mot, pour un code qui rend un 410.
    expect(alerteAvantImpression({ statut: "archived", statutPage: "published" }, true, NOW)?.texte).toContain("archivé")
  })

  it("un état de page non lu ne déclenche pas d'alarme — l'écran ne devine pas", () => {
    // `statutPage` absent veut dire « la jointure n'a rien rendu », pas « non
    // publiée » : un QR de page EN A toujours une, et l'inventer en brouillon
    // mettrait une alerte rouge sur des supports parfaitement imprimables.
    expect(alerteAvantImpression({ statut: "active", statutPage: null }, true, NOW)).toBeNull()
    expect(alerteAvantImpression({ statut: "active" }, true, NOW)).toBeNull()
  })

  it("et un QR de lien ne reçoit jamais « pas de destination » : il porte la sienne", () => {
    // Sa destination est dans `instant_qrs.payload`, que le juge de `qr_codes`
    // ne lit pas. Se taire est le bon comportement, pas un trou.
    expect(alerteAvantImpression({ statut: "active" }, false, NOW)).toBeNull()
  })
  it("le studio lit les statuts et affiche l'alerte aux trois endroits, sans bloquer l'export", () => {
    const c = readFileSync(join(__dirname, "PrintStudioClient.tsx"), "utf8")
    // Vague 3 : la même lecture, plus le style du QR (COLONNES_DU_STYLE).
    // v431 : plus `dest_override`, sans quoi l'alerte juge une page que le scan
    // ne visite pas.
    expect(c.split("select(`short_code, label, status, expires_at, dest_override, pages(title, slug, status), ${COLONNES_DU_STYLE}`)").length - 1).toBe(2)
    expect(c, "la destination renvoyée doit arriver jusqu'au juge").toContain("override: r.dest_override }, true)")
    expect(c).toContain('select("id, label, kind, payload, dynamic, short_code, status, expires_at")')
    expect(c.match(/blocAlerteQr\}/g)?.length).toBe(3)
    expect(c).toContain('disabled={!ok || !qrReady} leftIcon={<Download size={18} />}')
  })
})
