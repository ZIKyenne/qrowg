"use client"
import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { effetDe, refusDuServeur } from "@/lib/effetConfirme"
import { propsAnnonce } from "@/lib/annonceAuLecteur"
import { MOTIFS, estUrgent, type Motif } from "@/lib/signalement"
import { largeurAvecGouttiere } from "@/lib/largeurDesEcrans"

type Ligne = { id: string; cible: "page" | "qr"; reference: string; motif: Motif; details: string | null; contact: string | null; statut: "nouveau" | "suspendu" | "classe"; cree_le: string }
const STATUT = { nouveau: "À traiter", suspendu: "Suspendu", classe: "Classé" } as const
const adresse = (l: Ligne) => (l.cible === "page" ? `/${l.reference}` : `/q/${l.reference}`)

export default function Moderation() {
  const [lignes, setLignes] = useState<Ligne[] | null>(null)
  const [refus, setRefus] = useState<string | null>(null)
  const [enCours, setEnCours] = useState<string | null>(null)

  const charger = useCallback(async () => {
    const r = await effetDe("/api/admin/signalements")
    const non = refusDuServeur(r, "Les signalements n'ont pas pu être lus.")
    if (non) { setRefus(non); return }
    setLignes(((r.corps as { signalements?: Ligne[] })?.signalements) ?? [])
  }, [])
  useEffect(() => { void charger() }, [charger])

  async function agir(l: Ligne, action: "suspendre" | "retablir" | "classer") {
    setEnCours(l.id); setRefus(null)
    const r = await effetDe("/api/admin/signalements", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: l.id, action }) })
    const non = refusDuServeur(r, "L'action n'a pas abouti.")
    setEnCours(null)
    if (non) { setRefus(non); return }
    await charger()
  }

  return (
    <div style={{ maxWidth: largeurAvecGouttiere("liste"), marginRight: "auto", padding: "var(--qd-gouttiere)" }}>
      <PageHeader title="Signalements" sub="Suspendre : la page ou le QR ne s'affiche plus et ne redirige plus, pour tout le monde. Ouvrez les adresses avec prudence." />
      {refus && <p {...propsAnnonce("erreur")} style={{ color: "var(--danger)", margin: "0 0 16px" }}>{refus}</p>}
      {lignes === null && !refus && <p {...propsAnnonce("info")}>Chargement…</p>}
      {lignes?.length === 0 && <p {...propsAnnonce("info")}>Aucun signalement.</p>}
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
        {lignes?.map(l => (
          <li key={l.id} style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "14px 16px" }}>
            <p style={{ margin: "0 0 6px", fontWeight: 700 }}>
              {estUrgent(l.motif) && <span style={{ color: "var(--danger)" }}>Urgent · </span>}
              {MOTIFS[l.motif]} — <span style={{ fontWeight: 400 }}>{STATUT[l.statut]}</span>
            </p>
            <p style={{ margin: "0 0 6px", fontSize: 14 }}>
              {l.cible === "page" ? "Page" : "QR"} <a href={adresse(l)} target="_blank" rel="noopener noreferrer nofollow" style={{ color: "var(--action, #C9A84C)" }}>{adresse(l)}</a>
              <span style={{ color: "var(--texte-discret)" }}> · {new Date(l.cree_le).toLocaleString("fr-FR")}</span>
            </p>
            {l.details && <p style={{ margin: "0 0 6px", fontSize: 14 }}>« {l.details} »</p>}
            <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--texte-discret)" }}>{l.contact ? `Contact : ${l.contact}` : "Aucun contact laissé."}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {l.statut !== "suspendu" && <Button size="sm" variant="danger" loading={enCours === l.id} onClick={() => agir(l, "suspendre")}>Suspendre</Button>}
              {l.statut === "suspendu" && <Button size="sm" variant="secondary" loading={enCours === l.id} onClick={() => agir(l, "retablir")}>Rétablir</Button>}
              {l.statut === "nouveau" && <Button size="sm" variant="ghost" loading={enCours === l.id} onClick={() => agir(l, "classer")}>Classer sans suite</Button>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
