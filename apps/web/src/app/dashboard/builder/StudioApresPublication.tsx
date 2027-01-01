"use client"

// Après une publication réussie d'un compte Établissement : le Studio QRowg a pris
// le changement en compte. Un lien, rien de plus — la préparation se fait en
// arrière-plan et ne retarde pas la publication.

import { useEffect, useState } from "react"
import { ButtonLink } from "@/components/ui/Button"
import { publishPage } from "./publishActions"
import { X } from "lucide-react"

const EVENEMENT = "qrowg:studio-suivi"

/** Publie (même action serveur), puis signale au bandeau le lien de suivi Studio s'il y en a un. */
export async function publierEtSuivre(pageId: string) {
  const r = await publishPage(pageId)
  if (r.ok && r.studio && typeof window !== "undefined") window.dispatchEvent(new CustomEvent(EVENEMENT, { detail: r.studio }))
  return r
}

export function StudioApresPublication() {
  const [lien, setLien] = useState<string | null>(null)
  useEffect(() => {
    const ecouter = (e: Event) => setLien(String((e as CustomEvent).detail ?? "") || null)
    window.addEventListener(EVENEMENT, ecouter)
    return () => window.removeEventListener(EVENEMENT, ecouter)
  }, [])
  const onFermer = () => setLien(null)
  if (!lien) return null
  return (
    <div role="status" style={{ position: "fixed", bottom: "calc(18px + env(safe-area-inset-bottom))", left: "50%", transform: "translateX(-50%)", zIndex: 380, background: "var(--surface-2, #121110)", border: "1px solid var(--line)", borderRadius: 12, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, maxWidth: "calc(100vw - 28px)" }}>
      <span style={{ color: "var(--ink)", fontSize: 13 }}>Publication transmise au Studio : si elle change une fermeture, vos horaires ou une soirée, vos visuels s&apos;y préparent.</span>
      <ButtonLink href={lien} size="sm" variant="secondary">Voir</ButtonLink>
      <button type="button" onClick={onFermer} aria-label="Fermer" style={{ background: "none", border: "none", color: "var(--ink)", cursor: "pointer", fontSize: 15, lineHeight: 1, padding: 4, minWidth: 44, minHeight: 44 }}><X size={18} aria-hidden="true" style={{ display: "block", margin: "auto" }} /></button>
    </div>
  )
}
