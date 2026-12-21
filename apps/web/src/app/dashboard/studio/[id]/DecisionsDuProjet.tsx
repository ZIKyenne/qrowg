"use client"

// Ce que le gérant doit décider avant qu'une création soit prête — et rien
// d'autre : une date lue dans sa page à confirmer, une soirée retirée de sa
// page (annulation ? report ? rien ?), une annonce liée à l'alcool à relire.
// Aucune de ces décisions ne modifie la page publique.

import { attenteDeLEnregistrement } from "@/lib/studio/sauvegarde"
import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { useToast } from "@/components/Toast"
import { jourEcrit } from "@/lib/studio/modeles"
import { libelleDeConfirmation } from "@/lib/studio/parcours"
import type { Usage } from "@/lib/studio/changements"
import { photoAAttester, ATTESTATION_PHOTO } from "@/lib/studio/projets"
import { attesterPhoto, confirmerLaDate, marquerRelu, trancherLeRetrait, type EtatProjetVu } from "../actions"

type Props = { projetId: string; usage: Usage; serveur: EtatProjetVu; modifie: boolean; nonEnregistre?: boolean; actif: boolean; onMaj: (p: EtatProjetVu) => void; onCorriger?: () => void; /** Voir les visuels de cette version (aperçu agrandi) : regarder n'est pas relire. */ onVoir?: () => void }

// Chaque décision est une rangée compacte d'un même volet repliable « Avant de
// publier » : replié, il dit en une ligne ce qui reste à régler, sans manger la page.
// Une rangée = le constat à gauche, ses boutons à droite (ils passent dessous sur téléphone).
const carte = { padding: "8px 12px", fontSize: 13, display: "flex", flexWrap: "wrap" as const, alignItems: "center", justifyContent: "space-between", gap: "6px 12px", borderTop: "1px solid var(--line)" }
const ligne = { display: "flex", gap: 8, flexWrap: "wrap" as const, alignItems: "center" }

export function DecisionsDuProjet({ projetId, usage, serveur, modifie, nonEnregistre = false, actif, onMaj, onCorriger, onVoir }: Props) {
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

  const attendre = modifie ? <span style={{ color: "var(--muted)", fontSize: 13, width: "100%" }}>{attenteDeLEnregistrement(nonEnregistre)}</span> : null
  const dateAConfirmer = serveur.a_confirmer.includes("date")
  const heureAConfirmer = serveur.a_confirmer.includes("heure")
  const relecture = serveur.alcool && serveur.relu_version !== serveur.version

  const retiree = serveur.etat === "source_annulee"
  const aConfirmer = (dateAConfirmer || heureAConfirmer) && !retiree
  const aRelire = relecture && !retiree && serveur.etat !== "ecarte"
  const photo = photoAAttester(serveur.faits) && !retiree && serveur.etat !== "ecarte"
  const points = [
    retiree && (usage === "soiree" ? "soirée retirée de votre page" : "retirée de votre page"),
    aConfirmer && (dateAConfirmer && heureAConfirmer ? "confirmer date et heure" : heureAConfirmer ? "confirmer l'heure" : "confirmer la date"),
    aRelire && "relire (alcool)",
    photo && "droits sur la photo",
  ].filter((x): x is string => !!x)
  const aDecider = points.length > 0
  return (
    <>
      {serveur.etat === "ecarte" && (
        <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Création mise de côté : rien n&apos;a été annoncé. Elle reste consultable ici.</p>
      )}
      {aDecider && <details open={retiree || undefined} className="qd-carte" style={{ padding: 0, overflow: "hidden" }}>
        <summary style={{ cursor: "pointer", padding: "9px 12px", display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap", listStyle: "revert" }}>
          <h2 style={{ margin: 0, fontSize: 14, display: "inline" }}>Avant de publier</h2>
          <span style={{ fontSize: 13, color: "var(--warning)" }}>{points.length} point{points.length > 1 ? "s" : ""} : {points.join(" · ")}</span>
        </summary>
        <div>

      {serveur.etat === "source_annulee" && usage === "soiree" && (
        <div role="group" aria-label="Soirée retirée de votre page" data-cible="retrait" style={carte}>
          <span><strong>Cette soirée n&apos;est plus sur votre page.</strong> Rien n&apos;a été envoyé. Que s&apos;est-il passé ?</span>
          <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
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
        <div role="group" aria-label="Retirée de votre page" data-cible="retrait" style={carte}>
          <span><strong>Ce que cette création annonçait n&apos;est plus sur votre page.</strong> Rien n&apos;a été envoyé.</span>
          <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button size="sm" variant="ghost" disabled={!actif || modifie} loading={enCours === "ecarter"} onClick={() => agir("ecarter", () => trancherLeRetrait(projetId, serveur.version, { choix: "ecarter" }))}>Mettre de côté</Button>
          </span>
          {attendre}
        </div>
      )}

      {(dateAConfirmer || heureAConfirmer) && serveur.etat !== "source_annulee" && (
        <div role="group" aria-label={dateAConfirmer && heureAConfirmer ? "Date et heure à confirmer" : heureAConfirmer ? "Heure à confirmer" : "Date à confirmer"} data-cible="date" style={carte}>
          <span>
            {/* P1.3 : le texte de la page d'où la date a été lue, sous les yeux de qui confirme. */}
            {serveur.faits.date_source ? (<>Dans votre page : « <strong>{serveur.faits.date_source}</strong> »</>) : dateAConfirmer && (<>
              {serveur.faits.statut === "reportee" ? "Nouvelle date" : "Date devinée"} :{" "}
              <strong>{serveur.faits.date ? jourEcrit(serveur.faits.date) : "aucune"}</strong>
            </>)}
            {/* L'heure se voit au moment de confirmer, qu'elle soit à confirmer ou non. */}
            {serveur.faits.date_source ? null : serveur.faits.heure && (dateAConfirmer || heureAConfirmer) ? <>{dateAConfirmer ? " · " : "Heure devinée : "}<strong>{serveur.faits.heure}</strong></> : heureAConfirmer ? <>Heure devinée : <strong>aucune</strong></> : null}
            <span style={{ color: "var(--muted)" }}>{dateAConfirmer ? " · le rappel du jour J part une fois confirmée." : " · rien ne part avant votre accord."}</span>
          </span>
          <span style={ligne}>
            <Button size="sm" variant="secondary" disabled={modifie || (dateAConfirmer && !serveur.faits.date)} loading={enCours === "date"} onClick={() => agir("date", () => confirmerLaDate(projetId, serveur.version))}>{libelleDeConfirmation(serveur.a_confirmer, serveur.faits, jourEcrit)}</Button>
            {onCorriger && <Button size="sm" variant="ghost" onClick={onCorriger}>Corriger</Button>}
          </span>
          {attendre}
        </div>
      )}

      {relecture && serveur.etat !== "source_annulee" && serveur.etat !== "ecarte" && (
        <div role="group" aria-label="Relecture (alcool)" data-cible="alcool" style={carte}>
          <span><strong>Alcool</strong> : relisez texte, mention sanitaire et visuel. <span style={{ color: "var(--muted)" }}>QRowg ne vérifie pas la conformité à la loi.</span></span>
          <span style={ligne}>
            {onVoir && <Button size="sm" variant="ghost" onClick={onVoir} aria-haspopup="dialog">Voir les visuels</Button>}
            <Button size="sm" variant="secondary" disabled={modifie} loading={enCours === "relu"} onClick={() => agir("relu", () => marquerRelu(projetId, serveur.version))}>J&apos;ai relu la version {serveur.version}</Button>
          </span>
          {attendre}
        </div>
      )}
      {photo && (
        <div role="group" aria-label="Droits sur la photo" data-cible="photo" style={carte}>
          <span><strong>Photo</strong> : {ATTESTATION_PHOTO.charAt(0).toLowerCase() + ATTESTATION_PHOTO.slice(1)} <span style={{ color: "var(--muted)" }}>Vos justificatifs restent chez vous.</span></span>
          <span style={ligne}>
            <Button size="sm" variant="secondary" disabled={!actif || modifie} loading={enCours === "photo"} onClick={() => agir("photo", () => attesterPhoto(projetId, serveur.version, "droits"))}>J&apos;ai les droits</Button>
            <Button size="sm" variant="ghost" disabled={!actif || modifie} loading={enCours === "sans-photo"} onClick={() => agir("sans-photo", () => attesterPhoto(projetId, serveur.version, "sans"))}>Utiliser sans photo</Button>
          </span>
          {attendre}
        </div>
      )}
        </div>
      </details>}
    </>
  )
}
