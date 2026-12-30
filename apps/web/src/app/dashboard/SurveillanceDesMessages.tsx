"use client"

// Un message qui arrive se voit, quel que soit l'écran (Étape 4, voir
// lib/alerteDeMessage). Monté DANS le ToastProvider de la coquille : il relit
// le nombre de non-lus toutes les 30 s tant que l'onglet est visible, prévient
// quand il monte, et tient le titre de l'onglet à jour.
//
// Sur l'écran Messages, la liste se tient déjà à jour toute seule : pas de
// notification par-dessus ce qu'on a sous les yeux.

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { accessibleOwnerIds } from "@/lib/team"
import { attente } from "@/lib/reponseAttendue"
import { useToast } from "@/components/Toast"
import { arrives, phraseDeLArrivee, titreAvecNonLus, RELIRE_LES_NON_LUS_MS, type DernierMessage } from "@/lib/alerteDeMessage"

export default function SurveillanceDesMessages({ userId, pathname, nonLus, onNonLus }: {
  userId: string | null; pathname: string; nonLus: number; onNonLus: (n: number) => void
}) {
  const toast = useToast()
  const router = useRouter()
  const precedent = useRef<number | null>(null)
  const surMessages = pathname === "/dashboard/leads"

  // Le compte connu sert de point de départ : seule une HAUSSE après lui prévient.
  // Le 0 du premier rendu n'est pas un compte (la coquille ne l'a pas encore lu) :
  // il ne compte pas, sinon la première relecture annoncerait tous les non-lus.
  const premierRendu = useRef(true)
  useEffect(() => {
    if (premierRendu.current) { premierRendu.current = false; return }
    precedent.current = nonLus
  }, [nonLus])

  useEffect(() => {
    if (!userId) return
    const supabase = createClient()
    const a = attente()
    const relire = async () => {
      if (document.visibilityState !== "visible") return
      const ownerIds = await accessibleOwnerIds(supabase, userId)
      const { count } = await supabase.from("leads").select("id", { count: "exact", head: true }).in("user_id", ownerIds).eq("is_read", false)
      if (!a.encoreAttendue() || typeof count !== "number") return
      const nouveaux = arrives(precedent.current, count)
      precedent.current = count
      onNonLus(count)
      if (!nouveaux || surMessages) return
      const { data } = await supabase.from("leads").select("type, name, message").in("user_id", ownerIds).eq("is_read", false)
        .order("created_at", { ascending: false }).limit(1)
      if (!a.encoreAttendue()) return
      toast.info(phraseDeLArrivee((data?.[0] ?? null) as DernierMessage | null, nouveaux), {
        action: { label: "Voir", onClick: () => router.push("/dashboard/leads") },
      })
    }
    const t = setInterval(relire, RELIRE_LES_NON_LUS_MS)
    const auRetour = () => { if (document.visibilityState === "visible") relire() }
    document.addEventListener("visibilitychange", auRetour)
    return () => { a.abandonner(); clearInterval(t); document.removeEventListener("visibilitychange", auRetour) }
  }, [userId, surMessages, onNonLus, toast, router])

  // Le titre de l'onglet porte le nombre : Next réécrit le titre en changeant
  // d'écran, on le repose juste après.
  useEffect(() => {
    const poser = () => { const t = titreAvecNonLus(document.title, nonLus); if (t !== document.title) document.title = t }
    poser()
    const id = window.setTimeout(poser, 150)
    return () => window.clearTimeout(id)
  }, [nonLus, pathname])

  return null
}
