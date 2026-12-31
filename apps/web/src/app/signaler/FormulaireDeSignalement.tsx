"use client"
import { typoFr } from "@/lib/typographieFr"
import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/Button"
import { Input, Textarea } from "@/components/ui/Input"
import { effetDe, refusDuServeur } from "@/lib/effetConfirme"
import { propsAnnonce } from "@/lib/annonceAuLecteur"
import { MOTIFS, DETAILS_MAX, CONTACT_MAX, type Motif, type Cible } from "@/lib/signalement"

const ETIQUETTE: React.CSSProperties = { display: "block", fontSize: 14, fontWeight: 600, margin: "0 0 8px" }

export default function FormulaireDeSignalement({ cible, reference }: { cible: Cible; reference: string }) {
  const [motif, setMotif] = useState<Motif | "">("")
  const [details, setDetails] = useState("")
  const [contact, setContact] = useState("")
  const [envoi, setEnvoi] = useState<"repos" | "en_cours" | "fait">("repos")
  const [refus, setRefus] = useState<string | null>(null)

  async function envoyer(e: FormEvent) {
    e.preventDefault()
    if (!motif) { setRefus("Choisissez un motif."); return }
    setEnvoi("en_cours"); setRefus(null)
    const r = await effetDe("/api/signalements", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cible, reference, motif, details, contact }),
    })
    const non = refusDuServeur(r, "Le signalement n'a pas pu être envoyé. Réessayez dans un instant.")
    if (non) { setRefus(non); setEnvoi("repos"); return }
    setEnvoi("fait")
  }

  if (envoi === "fait") {
    return (
      <p {...propsAnnonce("info")} style={{ fontSize: 16, lineHeight: 1.65, color: "var(--ink)", border: "1px solid var(--line-strong)", borderRadius: 12, padding: "18px 20px" }}>
        {typoFr("Merci, votre signalement est enregistré. Il sera examiné ; si le contenu est dangereux, il sera suspendu.")}
      </p>
    )
  }

  return (
    <form onSubmit={envoyer} noValidate>
      <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 22px" }}>
        Vous signalez {cible === "page" ? "la page" : "le QR code"} <code style={{ color: "var(--ink)" }}>{reference}</code>.
      </p>
      <fieldset style={{ border: 0, padding: 0, margin: "0 0 22px" }}>
        <legend style={ETIQUETTE}>Motif</legend>
        {(Object.keys(MOTIFS) as Motif[]).map(m => (
          <label key={m} style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 44, fontSize: 15, cursor: "pointer" }}>
            <input type="radio" name="motif" value={m} checked={motif === m} onChange={() => setMotif(m)} style={{ width: 18, height: 18, flexShrink: 0, accentColor: "var(--accent)" }} />
            {MOTIFS[m]}
          </label>
        ))}
      </fieldset>
      <div style={{ margin: "0 0 20px" }}>
        <Textarea id="details" label={<>Ce qui ne va pas {motif === "autre" ? "" : <span style={{ fontWeight: 400, color: "var(--muted)" }}>(facultatif)</span>}</>} value={details} onChange={e => setDetails(e.target.value)} maxLength={DETAILS_MAX} rows={4} />
      </div>
      <div style={{ margin: "0 0 24px" }}>
        <Input id="contact" type="email" inputMode="email" autoComplete="email" label={<>Votre e-mail <span style={{ fontWeight: 400, color: "var(--muted)" }}>(facultatif, pour vous répondre)</span></>} value={contact} onChange={e => setContact(e.target.value)} maxLength={CONTACT_MAX} />
      </div>
      {refus && <p {...propsAnnonce("erreur")} style={{ color: "var(--danger)", fontSize: 14, margin: "0 0 16px" }}>{refus}</p>}
      <Button type="submit" loading={envoi === "en_cours"} fullWidth>Envoyer le signalement</Button>
    </form>
  )
}
