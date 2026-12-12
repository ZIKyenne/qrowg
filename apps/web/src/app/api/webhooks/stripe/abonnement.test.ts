import { describe, it, expect } from "vitest"
import { readFileSync, readdirSync, existsSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

// Ces tests lisent les FICHIERS, pas des valeurs recopiees. Une regle pinee sur une
// constante recopiee ne prouve rien : le bug de production etait justement que le
// code et le test etaient d'accord entre eux, et que seule la base disait non.

// Chemins deduits de l'emplacement DU TEST, pas du repertoire courant : vitest est
// lance tantot depuis apps/web, tantot depuis la racine du depot.
const ici = dirname(fileURLToPath(import.meta.url))
const route = readFileSync(join(ici, "route.ts"), "utf-8")

function remonterVers(cible: string): string {
  let d = ici
  for (let i = 0; i < 10; i++) {
    if (existsSync(join(d, cible))) return join(d, cible)
    d = dirname(d)
  }
  throw new Error(`introuvable en remontant : ${cible}`)
}
const migrations = remonterVers(join("supabase", "migrations"))

describe("l'abonnement s'enregistre vraiment", () => {
  it("une contrainte UNIQUE existe sur subscriptions(user_id)", () => {
    // Sans elle, l'UPSERT du webhook est refuse par Postgres en 42P10 :
    // « there is no unique or exclusion constraint matching the ON CONFLICT
    // specification ». Verifie sur la base de production le 31/08/2026.
    const sql = readdirSync(migrations).sort()
      .filter(f => f.endsWith(".sql"))
      .map(f => readFileSync(join(migrations, f), "utf-8"))
      .join("\n")
    const pose = /create\s+unique\s+index[^;]*\bon\b[^;]*\bsubscriptions\b\s*\(\s*user_id\s*\)/i.test(sql)
      || /alter\s+table[^;]*subscriptions[^;]*add\s+constraint[^;]*unique\s*\(\s*user_id\s*\)/i.test(sql)
    expect(pose).toBe(true)
  })

  it("chaque ecriture du webhook est verifiee", () => {
    // supabase-js ne leve pas d'exception : une ecriture refusee revient dans un
    // objet { error }. Non lu, le webhook repondait « received: true » a Stripe
    // sans avoir rien ecrit, et l'evenement etait perdu definitivement.
    // v406 : les QR aussi — les écritures sur instant_qrs ne passaient pas par ecrire().
    const lignes = route.split("\n")
    const nonVerifiees = lignes.filter(l =>
      /\bsupabase\s*\n?\s*\.?from\("(profiles|subscriptions|qr_codes|instant_qrs)"\)/.test(l) &&
      /\.(update|upsert|insert|delete)\(/.test(l) &&
      !/ecrire\(/.test(l),
    )
    expect(nonVerifiees).toEqual([])
  })

  // JOUÉS depuis v491 (bancWebhook.test.ts, base qui refuse comme Postgres :
  // 42P10 sur une cible sans contrainte, 23505 sur un doublon) : la cible de
  // conflit user_id (checkout ET événements d'abonnement), aucun statut supposé
  // par le paiement (« trialing » en dur, écrasement d'un statut déjà donné), les
  // dates lues sur la ligne d'abonnement. 6 mutants sur 6 détectés par le banc seul.

  // « Aucune conversion de date sans garde » : JOUÉ depuis v406 (bancWebhook.test.ts,
  // « Stripe sans dates de période ») — 200, aucune date inventée.

  // « Un échec d'écriture fait répondre 500 » : JOUÉ (bancWebhook.test.ts, profils,
  // abonnements, QR de page et QR modifiables refusés, puis rejeu qui répare).

  // « subscription.created est écouté » : JOUÉ (bancWebhook.test.ts, « Stripe dans le désordre »).
})
