"use client"

// L'affiche sur un autre papier (v530) : A5, A3, ou un chevalet de table à
// plier. Ce sont des TIRAGES de l'affiche A4 — la même scène, une autre
// feuille : rien ne s'y retouche à part, et ils ne se préparent qu'à la
// demande. Un clic prépare le PDF (ou retrouve celui de cette version), puis
// le télécharge.

import { useState } from "react"
import { LienGeste } from "./LienGeste"
import { genererExport } from "../actions"
import { PAPIERS, PAPIER_IDS, type PapierId } from "@/lib/studio/scene"

export function AutresPapiers({ projetId, version, depuis, ferme }: {
  projetId: string; version: number; depuis: string
  /** Rien ne se tire tant que la création change, attend une vérification ou n'est plus annoncée. */
  ferme: boolean
}) {
  const [enCours, setEnCours] = useState<PapierId | null>(null)
  const [dit, setDit] = useState<{ papier: PapierId; phrase: string; erreur: boolean } | null>(null)

  async function tirer(papier: PapierId) {
    setEnCours(papier)
    setDit(null)
    const r = await Promise.resolve().then(() => genererExport(projetId, papier)).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { setDit({ papier, phrase: r && !r.ok ? r.phrase : "Le fichier n'a pas pu être préparé. Réessayez.", erreur: true }); return }
    if (r.export.statut === "en_cours") { setDit({ papier, phrase: "Ce fichier est déjà en préparation. Réessayez dans un instant.", erreur: false }); return }
    if (r.export.statut !== "pret") { setDit({ papier, phrase: "Le fichier n'a pas pu être préparé. Réessayez.", erreur: true }); return }
    setDit({ papier, phrase: PAPIERS[papier].aide, erreur: false })
    window.location.assign(`/api/studio/fichier?projet=${projetId}&format=${papier}&version=${version}${depuis}`)
  }

  return (
    <span role="group" aria-label="L'affiche sur un autre papier" data-autres-papiers style={{ display: "flex", gap: "0 12px", alignItems: "center", flexWrap: "wrap", fontSize: 12, color: "var(--muted)", marginTop: -4 }}>
      Autres papiers :
      {PAPIER_IDS.map(p => (
        <LienGeste key={p} title={PAPIERS[p].aide} disabled={ferme || (enCours !== null && enCours !== p)} aria-busy={enCours === p} onClick={() => tirer(p)}>
          {enCours === p ? "Préparation…" : PAPIERS[p].libelle}
        </LienGeste>
      ))}
      {dit && <span role="status" style={{ width: "100%", fontSize: 12.5, color: dit.erreur ? "var(--danger)" : "var(--muted)" }}>{dit.erreur ? dit.phrase : `${PAPIERS[dit.papier].libelle} : ${dit.phrase}`}</span>}
    </span>
  )
}
