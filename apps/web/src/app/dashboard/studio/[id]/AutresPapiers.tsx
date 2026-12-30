"use client"

// L'affiche sur un autre papier (v530) : A5, A3, ou un chevalet de table à
// plier. Ce sont des TIRAGES de l'affiche A4 — la même scène, une autre
// feuille : rien ne s'y retouche à part, et ils ne se préparent qu'à la
// demande. Un clic prépare le PDF (ou retrouve celui de cette version), puis
// le télécharge.
//
// v531 : une seconde rangée, « Pour l'imprimeur » — les mêmes formats à 300
// points par pouce, avec fonds perdus et traits de coupe. Plus longs à
// préparer (jusqu'à une vingtaine de secondes) : la rangée le dit.

import { useState } from "react"
import { LienGeste } from "./LienGeste"
import { Button } from "@/components/ui/Button"
import { genererExport } from "../actions"
import { PAPIERS, PAPIER_IDS, type PapierId } from "@/lib/studio/scene"
import { REFUS_IMPRIMEUR_EN_ESSAI } from "@/lib/studio/acces"

export function AutresPapiers({ projetId, version, depuis, ferme, essai = false }: {
  /** v541 : en essai, le fichier pour l'imprimeur reste à la formule (le serveur le refuse aussi). */
  essai?: boolean
  projetId: string; version: number; depuis: string
  /** Rien ne se tire tant que la création change, attend une vérification ou n'est plus annoncée. */
  ferme: boolean
}) {
  const [enCours, setEnCours] = useState<PapierId | null>(null)
  const [dit, setDit] = useState<{ papier: PapierId; phrase: string; erreur: boolean } | null>(null)
  // C4 (v665) : une question d'abord — qui imprime ? — puis le papier. Le détail technique est replié.
  const [qui, setQui] = useState<"moi" | "imprimeur">("moi")

  async function tirer(papier: PapierId) {
    setEnCours(papier)
    setDit(null)
    const r = await Promise.resolve().then(() => genererExport(projetId, papier)).catch(() => null)
    setEnCours(null)
    if (!r || !r.ok) { setDit({ papier, phrase: r && !r.ok ? r.phrase : "Le fichier n'a pas pu être préparé. Réessayez.", erreur: true }); return }
    if (r.export.statut === "en_cours") { setDit({ papier, phrase: "Ce fichier est déjà en préparation. Réessayez dans un instant.", erreur: false }); return }
    if (r.export.statut !== "pret") { setDit({ papier, phrase: "Le fichier n'a pas pu être préparé. Réessayez.", erreur: true }); return }
    setDit({ papier, phrase: PAPIERS[papier].imprimeur ? "fichier prêt, à envoyer tel quel à votre imprimeur." : PAPIERS[papier].aide, erreur: false })
    // v617 : un lien de téléchargement, pas une navigation — sur téléphone, le PDF ouvert à la place de
    // l'éditeur faisait quitter la création (le serveur compte le fichier de la même façon).
    const a = document.createElement("a")
    a.href = `/api/studio/fichier?projet=${projetId}&format=${papier}&version=${version}${depuis}`; a.download = ""
    document.body.appendChild(a); a.click(); a.remove()
  }

  const rangee = (titre: string, nom: string, ids: PapierId[], attr: Record<string, string>) => (
    <span role="group" aria-label={nom} {...attr} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 13, color: "var(--muted)", marginTop: 2 }}>
      {titre}
      {ids.map(p => (
        // v855 : de vrais boutons (soulignés, A5 et A3 se lisaient comme des liens alors qu'ils préparent un fichier).
        <Button key={p} type="button" size="sm" variant="secondary" title={PAPIERS[p].aide} aria-label={`${nom} : ${PAPIERS[p].libelle}`} disabled={ferme || (enCours !== null && enCours !== p)} aria-busy={enCours === p} onClick={() => tirer(p)}>
          {enCours === p ? "Préparation…" : PAPIERS[p].libelle}
        </Button>
      ))}
      {enCours && ids.includes(enCours) && PAPIERS[enCours].imprimeur && <span role="status" style={{ width: "100%", fontSize: 13 }}>Un fichier d&apos;imprimeur demande jusqu&apos;à une vingtaine de secondes.</span>}
      {dit && ids.includes(dit.papier) && <span role="status" style={{ width: "100%", fontSize: 13, color: dit.erreur ? "var(--danger)" : "var(--muted)" }}>{dit.erreur ? dit.phrase : `${PAPIERS[dit.papier].libelle} : ${dit.phrase}`}</span>}
    </span>
  )
  const petit = { fontSize: 13, color: "var(--muted)" }
  return (
    <>
      <span role="group" aria-label="Qui imprime ?" data-qui-imprime style={{ display: "flex", gap: "8px 12px", alignItems: "center", flexWrap: "wrap", ...petit }}>
        Qui imprime ?
        {(["moi", "imprimeur"] as const).map(q => (
          <LienGeste key={q} aria-pressed={qui === q} disabled={enCours !== null} onClick={() => { setQui(q); setDit(null) }}
            style={{ /* v841 : deux pastilles, le choix actif se voit (deux liens ne le disaient pas) */ textDecoration: "none", padding: "8px 14px", borderRadius: 9, minHeight: 40, ...(qui === q ? { color: "var(--ink)", fontWeight: 600, border: "1px solid color-mix(in srgb, var(--ink) 45%, transparent)", background: "var(--surface-2)" } : { color: "var(--muted)", fontWeight: 400, border: "1px solid var(--line)" }) }}>{q === "moi" ? "Moi" : "Un imprimeur"}</LienGeste>
        ))}
      </span>
      {qui === "moi"
        ? rangee("Autres papiers :", "L'affiche sur un autre papier", PAPIER_IDS.filter(p => !PAPIERS[p].imprimeur), { "data-autres-papiers": "" })
        : essai
          ? <span data-imprimeur-en-essai style={petit}>{REFUS_IMPRIMEUR_EN_ESSAI}</span>
          : <>
              <span style={petit}>Fichier à envoyer tel quel à votre imprimeur.</span>
              {rangee("Papier :", "Fichier pour l'imprimeur", PAPIER_IDS.filter(p => PAPIERS[p].imprimeur), { "data-pour-l-imprimeur": "" })}
              <details data-contenu-imprimeur style={petit}>
                <summary className="studio-pli" style={{ cursor: "pointer", minHeight: 44, display: "flex", alignItems: "center" }}>Ce que contient ce fichier</summary>
                <span style={{ display: "block", fontSize: 13 }}>{PAPIERS.imp_a4.aide.replace(/^Fichier pour l'imprimeur : t/, "T")} L&apos;A3 est à environ 210 points par pouce : une affiche se lit de loin.</span>
              </details>
            </>}
    </>
  )
}
