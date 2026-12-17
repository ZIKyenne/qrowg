"use client"
// PublierSurInstagram (v543) — le bouton, et la confirmation qui montre ce qui va partir.
//
// Publier ne se rattrape pas depuis le Studio : le gérant voit l'image, la
// légende et le compte AVANT de confirmer, et le bouton dit ce qu'il fait.
// Rien ne part sans ce second clic. La version qu'il a sous les yeux part avec
// la demande : si la création a changé entre-temps, le serveur refuse.
// Le geste est injectable (banc d'essai : aucun appel).

import { useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { Badge } from "@/components/ui/Badge"
import { useToast } from "@/components/Toast"
import { propsAnnonce } from "@/lib/annonceAuLecteur"
import { publierSurInstagram } from "../actions"

export type GesteDePublication = (projetId: string, support: string, ecran: number, versionVue: number) => Promise<{ ok: true; statut: "publie" | "deja" | "en_cours" } | { ok: false; phrase: string }>

export function PublierSurInstagram({ projetId, support, ecran, version, compte, story, legende, apercu, dejaPublie, geste = publierSurInstagram, onPublie }: {
  projetId: string; support: string; ecran: number; version: number
  /** Le nom du compte relié (sans @). */
  compte: string
  story: boolean
  legende: string
  /** L'image qui partira, dessinée par l'éditeur (même scène que le fichier). */
  apercu: ReactNode
  /** Cette version de ce support est déjà sur Instagram. */
  dejaPublie: boolean
  geste?: GesteDePublication
  onPublie?: () => void
}) {
  const router = useRouter()
  const toast = useToast()
  const [ouvert, setOuvert] = useState(false)
  const [enCours, setEnCours] = useState(false)
  const [refus, setRefus] = useState("")
  const [fait, setFait] = useState(dejaPublie)

  async function publier() {
    setEnCours(true); setRefus("")
    const r = await Promise.resolve().then(() => geste(projetId, support, ecran, version)).catch(() => null)
    setEnCours(false)
    if (!r) { setRefus("La demande n'a pas abouti. Réessayez : le Studio vérifiera d'abord que rien n'est déjà parti."); return }
    if (!r.ok) { setRefus(r.phrase); return }
    if (r.statut === "en_cours") { setRefus("Une publication de ce visuel est déjà en route. Patientez une minute avant de réessayer."); return }
    setFait(true); setOuvert(false)
    toast.success(r.statut === "deja" ? "Ce visuel était déjà sur Instagram." : `Publié sur Instagram (@${compte}).`)
    onPublie?.()
    router.refresh()
  }

  if (fait) return <span data-instagram="publie" style={{ display: "inline-flex" }}><Badge tone="success">Sur Instagram</Badge></span>
  return (
    <>
      <Button size="sm" variant="ghost" data-instagram="publier" onClick={() => { setRefus(""); setOuvert(true) }}>Publier sur Instagram</Button>
      <Modal open={ouvert} onClose={() => { if (!enCours) setOuvert(false) }} title={story ? "Publier cette story sur Instagram ?" : "Publier ce post sur Instagram ?"} maxWidth={420}
        footer={
          <div style={{ display: "flex", gap: 8, width: "100%" }}>
            <Button variant="secondary" fullWidth disabled={enCours} onClick={() => setOuvert(false)}>Annuler</Button>
            <Button fullWidth loading={enCours} data-instagram="confirmer" onClick={publier}>{enCours ? "Publication…" : "Publier maintenant"}</Button>
          </div>
        }>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ margin: 0, fontSize: 14 }}>Sur le compte <strong>@{compte}</strong>, tout de suite. Une fois publié, le visuel se retire depuis Instagram, pas depuis le Studio.</p>
          <div style={{ display: "flex", justifyContent: "center" }}>{apercu}</div>
          {story
            ? <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Une story part sans légende, sans lien et sans autocollant : l&apos;image seule.</p>
            : <div>
                <p style={{ margin: "0 0 4px", fontSize: 13, color: "var(--muted)" }}>Légende</p>
                <p data-instagram="legende" style={{ margin: 0, fontSize: 13, whiteSpace: "pre-wrap", maxHeight: 160, overflowY: "auto" }}>{legende}</p>
              </div>}
          {refus && <p {...propsAnnonce("erreur")} style={{ margin: 0, fontSize: 13, color: "var(--danger)" }}>{refus}</p>}
        </div>
      </Modal>
    </>
  )
}
