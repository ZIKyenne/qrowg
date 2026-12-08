"use client"

// Ce que le gérant doit décider avant qu'une création soit prête — et rien
// d'autre : une date lue dans sa page à confirmer, une soirée retirée de sa
// page (annulation ? report ? rien ?), une annonce liée à l'alcool à relire.
// Aucune de ces décisions ne modifie la page publique.

import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { useToast } from "@/components/Toast"
import { jourEcrit } from "@/lib/studio/modeles"
import type { Usage } from "@/lib/studio/changements"
import { confirmerLaDate, marquerRelu, trancherLeRetrait, type EtatProjetVu } from "../actions"

type Props = { projetId: string; usage: Usage; serveur: EtatProjetVu; modifie: boolean; actif: boolean; onMaj: (p: EtatProjetVu) => void }

const carte = { padding: "10px 12px", fontSize: 13, display: "flex", flexDirection: "column" as const, gap: 8 }

export function DecisionsDuProjet({ projetId, usage, serveur, modifie, actif, onMaj }: Props) {
  const toast = useToast()
  const [enCours, setEnCours] = useState<string | null>(null)
  const [nouvelleDate, setNouvelleDate] = useState("")
  const [report, setReport] = useState(false)

  async function agir(cle: string, f: () => Promise<{ ok: true; projet: EtatProjetVu } | { ok: false; phrase: string }>) {
    setEnCours(cle)
    const r = await f().catch(() => ({ ok: false as const, phrase: "Réessayez : la connexion a été interrompue." }))
    setEnCours(null)
    if (!r.ok) { toast.error(r.phrase); return }
    onMaj(r.projet)
  }

  const attendre = modifie ? <span style={{ color: "var(--muted)", fontSize: 12 }}>Enregistrez d&apos;abord vos changements.</span> : null
  const dateAConfirmer = serveur.a_confirmer.includes("date")
  const relecture = serveur.alcool && serveur.relu_version !== serveur.version

  return (
    <>
      {serveur.etat === "ecarte" && (
        <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Création mise de côté : rien n&apos;a été annoncé. Elle reste consultable ici.</p>
      )}

      {serveur.etat === "source_annulee" && usage === "soiree" && (
        <div role="alert" className="qd-carte" style={carte}>
          <span><strong>Cette soirée n&apos;est plus sur votre page.</strong> Rien n&apos;a été envoyé. Que s&apos;est-il passé ?</span>
          <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Button size="sm" variant="secondary" disabled={!actif || modifie} loading={enCours === "annuler"} onClick={() => agir("annuler", () => trancherLeRetrait(projetId, serveur.version, { choix: "annuler" }))}>Annoncer l&apos;annulation</Button>
            <Button size="sm" variant="secondary" disabled={!actif || modifie} onClick={() => setReport(true)} aria-expanded={report}>Annoncer un report</Button>
            <Button size="sm" variant="ghost" disabled={!actif || modifie} loading={enCours === "ecarter"} onClick={() => agir("ecarter", () => trancherLeRetrait(projetId, serveur.version, { choix: "ecarter" }))}>Ne rien annoncer</Button>
          </span>
          {report && (
            <span style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
              <Input type="date" label="Nouvelle date" value={nouvelleDate} onChange={e => setNouvelleDate(e.target.value)} />
              <Button size="sm" disabled={!nouvelleDate} loading={enCours === "reporter"} onClick={() => agir("reporter", () => trancherLeRetrait(projetId, serveur.version, { choix: "reporter", date: nouvelleDate }))}>Préparer l&apos;annonce du report</Button>
            </span>
          )}
          {attendre}
        </div>
      )}

      {serveur.etat === "source_annulee" && usage !== "soiree" && (
        <div role="alert" className="qd-carte" style={carte}>
          <span><strong>Ce que cette création annonçait n&apos;est plus sur votre page.</strong> Rien n&apos;a été envoyé.</span>
          <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Button size="sm" variant="ghost" disabled={!actif || modifie} loading={enCours === "ecarter"} onClick={() => agir("ecarter", () => trancherLeRetrait(projetId, serveur.version, { choix: "ecarter" }))}>Mettre de côté</Button>
          </span>
          {attendre}
        </div>
      )}

      {dateAConfirmer && serveur.etat !== "source_annulee" && (
        <div role="alert" className="qd-carte" style={carte}>
          <span>
            {serveur.faits.statut === "reportee" ? "Nouvelle date du report" : "Date lue dans le texte de votre page"} :{" "}
            <strong>{serveur.faits.date ? jourEcrit(serveur.faits.date) : "aucune"}</strong>.{" "}
            {serveur.faits.statut === "reportee" ? "Elle ne s'affiche qu'une fois confirmée." : "Vérifiez-la : le rappel du jour J n'est programmé qu'une fois la date confirmée."}
          </span>
          <span style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <Button size="sm" variant="secondary" disabled={modifie || !serveur.faits.date} loading={enCours === "date"} onClick={() => agir("date", () => confirmerLaDate(projetId, serveur.version))}>Confirmer cette date</Button>
            <span style={{ color: "var(--muted)", fontSize: 12 }}>Sinon, corrigez-la dans « Infos de l&apos;annonce ».</span>
          </span>
          {attendre}
        </div>
      )}

      {relecture && serveur.etat !== "source_annulee" && serveur.etat !== "ecarte" && (
        <div role="alert" className="qd-carte" style={carte}>
          <span><strong>Annonce liée à l&apos;alcool.</strong> Relisez cette version (texte, mention sanitaire, visuel) avant de la diffuser. QRowg la signale ; il ne vérifie pas sa conformité à la loi.</span>
          <span><Button size="sm" variant="secondary" disabled={modifie} loading={enCours === "relu"} onClick={() => agir("relu", () => marquerRelu(projetId, serveur.version))}>J&apos;ai relu la version {serveur.version}</Button></span>
          {attendre}
        </div>
      )}
    </>
  )
}
