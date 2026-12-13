"use client"
// La version en ligne vue depuis l'éditeur (D1-B, brouillon séparé).
//
// L'éditeur lit `version_publiee` avec la page (`select("*")` : colonne absente
// avant la migration = page lue en direct, comme avant). Il compare à chaque rendu
// le brouillon à ce qui est en ligne : « Mettre à jour la page » ne s'allume que s'il
// y a vraiment quelque chose à publier. Après une publication réussie, la version
// connue est RELUE en base : une frappe pendant la publication n'est pas publiée,
// et ne doit pas passer pour l'être.

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { versionDe, differeDeLaVersion, type VersionPubliee } from "@/lib/versionEnLigne"
import { normalizePageTheme } from "./types"
import { blockToRow, type SaveBlock } from "./savePage"
import type { EtatEnLigne } from "./builderUx"

export function useVersionEnLigne(p: { pageId: string | undefined; pageStatus: string; pageName: string; theme: unknown; blocks: SaveBlock[] }) {
  // Absente avant la migration (colonne inconnue) ou nulle : page lue en direct.
  const [version, setVersion] = useState<VersionPubliee | null>(null)

  /** À la lecture de la page (`select("*")`) : sa version publiée, s'il y en a une. */
  const charger = useCallback((ligne: Record<string, unknown> | null | undefined) => setVersion(versionDe(ligne)), [])

  // Appelée depuis le contrôleur de publication, créé une seule fois : l'identifiant
  // de page passe par une référence, jamais par une valeur figée à la création.
  const pageIdRef = useRef(p.pageId); useEffect(() => { pageIdRef.current = p.pageId }, [p.pageId])
  /** Après « Publier » réussi : relit ce qui est réellement en ligne. */
  const publiee = useCallback(async () => {
    const id = pageIdRef.current
    if (!id) return
    const { data } = await createClient().from("pages").select("*").eq("id", id).maybeSingle()
    if (data) setVersion(versionDe(data as Record<string, unknown>))
  }, [])

  const { pageStatus, pageName, theme, blocks } = p

  const etat: EtatEnLigne = useMemo(() => {
    const brouillonSepare = pageStatus === "published" && !!version
    if (!brouillonSepare || !version) return { brouillonSepare, aPublier: false }
    // Le thème de l'éditeur est normalisé au chargement : on compare à forme égale,
    // sinon un ancien format se croirait toujours « modifié ».
    const enLigne = { ...version, theme: normalizePageTheme(version.theme as any) }
    return { brouillonSepare, aPublier: differeDeLaVersion(enLigne, brouillonCourant({ pageName, theme, blocks })) }
  }, [version, pageStatus, pageName, theme, blocks])

  return { etat, charger, publiee }
}

function brouillonCourant(p: { pageName: string; theme: unknown; blocks: SaveBlock[] }) {
  return { title: p.pageName, theme: p.theme, blocks: p.blocks.map((b, i) => blockToRow(b, i, "")) }
}
