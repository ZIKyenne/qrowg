"use client"

// L9 — les favoris, lus APRÈS le montage (le serveur ne les connaît pas : le premier rendu doit être le même des deux côtés),
// et partagés entre la galerie et le choix du style d'une annonce ouverts dans la même page.

import { useCallback, useEffect, useState } from "react"
import { lireJson, ecrireJson } from "@/lib/memoireDuNavigateur"
import { COLLECTIONS } from "@/lib/studio/modeles"
import { CLE_FAVORIS, basculerFavori, favorisLus } from "@/lib/studio/favoris"

const EVENEMENT = "studio:favoris"
const IDS = COLLECTIONS.map(c => c.id)
const lus = () => favorisLus(lireJson<unknown>(CLE_FAVORIS, []), IDS)

export function useFavoris(): { favoris: string[]; basculer: (id: string) => { plein: boolean; garde: boolean } } {
  const [favoris, setFavoris] = useState<string[]>([])
  useEffect(() => {
    setFavoris(lus())
    const relire = () => setFavoris(lus())
    window.addEventListener(EVENEMENT, relire)
    window.addEventListener("storage", relire)
    return () => { window.removeEventListener(EVENEMENT, relire); window.removeEventListener("storage", relire) }
  }, [])
  const basculer = useCallback((id: string) => {
    const r = basculerFavori(lus(), id)
    if (r.plein) return { plein: true, garde: true }
    // Le navigateur refuse de se souvenir (navigation privée) : l'étoile reste ce qu'elle était, l'appelant le dit.
    const garde = ecrireJson(CLE_FAVORIS, r.favoris)
    if (garde) { setFavoris(r.favoris); window.dispatchEvent(new Event(EVENEMENT)) }
    return { plein: false, garde }
  }, [])
  return { favoris, basculer }
}
