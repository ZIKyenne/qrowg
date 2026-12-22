"use client"

// Les fichiers d'une création : les préparer un par un, tous d'un coup, ou —
// depuis v524 — tout seuls, dès qu'on ouvre l'onglet « Publier » et après
// chaque enregistrement, avec une progression. Sorti d'EditeurStudio.tsx
// (cliquet de taille des fichiers).
//
// Garde-fous de la préparation automatique :
//   - elle s'arrête si la création change de version en route (les fichiers
//     suivent alors la nouvelle version, au tour suivant) ;
//   - un fichier n'est tenté qu'UNE fois par version : un échec ne boucle pas,
//     le bouton reste là pour réessayer ;
//   - elle a son propre plafond côté serveur (`auto`), pour ne jamais manger
//     celui des préparations que le gérant lance lui-même ;
//   - elle ne dit rien quand elle échoue : pas de message pour un geste que
//     personne n'a fait.

import { useEffect, useRef, useState } from "react"
import { fichiersPrepares, genererDesExports, genererExport } from "../actions"
import type { FormatId } from "@/lib/studio/scene"
import type { ExportVu } from "./EditeurStudio"
import { causeDeLEchec } from "@/lib/studio/causeDEchec"

/** Après l'ouverture ou un enregistrement, le calme laissé avant de préparer (ms). */
export const DELAI_PREPARATION = 1200
/** J2 : les fichiers partent deux par deux, dans une seule action (le navigateur n'en envoie qu'une à la fois). */
export const PAR_LOT = 2

export type AFaire = { f: FormatId; n: number }
type Messages = { error: (m: string) => void; success: (m: string) => void }

export function useFichiers({ projetId, exportsDepart, version, toast, onEnCours }: {
  projetId: string; exportsDepart: ExportVu[]; version: number; toast: Messages
  /** Le geste en cours, pour l'éditeur (« export-story-1 », « manquants », « tout », ou rien). */
  onEnCours: (cle: string | null) => void
}) {
  const [exports, setExports] = useState(exportsDepart)
  useEffect(() => { setExports(exportsDepart) }, [exportsDepart])
  /** La préparation groupée en route : combien de fichiers faits, sur combien. */
  const [prepa, setPrepa] = useState<{ fait: number; total: number; auto: boolean } | null>(null)
  /** LE PLAFOND SE DIT (v607) : la préparation automatique refusée par le plafond horaire s'arrêtait sans un mot. */
  const [pause, setPause] = useState(false)
  const occupe = useRef(false)
  const tentes = useRef(new Set<string>())
  const versionCourante = useRef(version)
  versionCourante.current = version

  const poser = (f: FormatId, n: number, v: number, e: { statut: string; fichier: string | null; erreur?: string | null }) =>
    setExports(xs => [...xs.filter(x => !(x.format === f && x.version === v && (x.ecran ?? 1) === n)), { format: f, ecran: n, version: v, statut: e.statut, fichier: e.fichier, erreur: e.erreur ?? null }])
  const retirer = (f: FormatId, n: number, v: number) => setExports(xs => xs.filter(x => !(x.format === f && x.version === v && (x.ecran ?? 1) === n && x.statut === "en_cours" && !x.fichier)))
  const demander = (f: FormatId, relancer: boolean, n: number, auto = false, rafraichir = true) => Promise.resolve().then(() => genererExport(projetId, f, relancer, n, auto, rafraichir)).catch(() => null)
  type Reponse = Awaited<ReturnType<typeof demander>>
  /** Un lot : un fichier seul par l'action d'un fichier ; deux par une seule action, rendus ensemble côté serveur. */
  async function demanderLeLot(lot: readonly AFaire[], relancer: boolean, auto: boolean): Promise<Reponse[]> {
    if (lot.length === 1) return [await demander(lot[0].f, relancer, lot[0].n, auto, false)]
    const r = await Promise.resolve().then(() => genererDesExports(projetId, lot.map(x => ({ format: x.f, ecran: x.n })), auto)).catch(() => null)
    if (!r) return lot.map(() => null)
    if (!r.ok) return lot.map(() => r)
    return lot.map((_, i) => { const e = r.exports[i]; return !e ? null : "ok" in e ? e : { ok: true as const, export: e } })
  }

  async function produire(f: FormatId, relancer: boolean, n = 1) {
    onEnCours(`export-${f}-${n}`)
    const r = (await demander(f, relancer, n)) ?? { ok: false as const, phrase: "Le fichier n'a pas pu être produit. Réessayez." }
    onEnCours(null)
    if (!r.ok) { toast.error(r.phrase); return }
    setPause(false)
    poser(f, n, version, r.export)
    if (r.export.statut === "echec") toast.error(`Ce format n'a pas pu être produit. ${causeDeLEchec(r.export.erreur)}`)
  }

  /** Une liste de fichiers, deux par deux (J2 ; le serveur borne les rendus). `relancer` : reprendre des échecs. */
  async function preparer(liste: readonly AFaire[], o: { auto?: boolean; relancer?: boolean } = {}) {
    const auto = !!o.auto, v = version
    const aFaire = auto ? liste.filter(x => !tentes.current.has(`${v}:${x.f}-${x.n}`)) : [...liste]
    if (occupe.current || !aFaire.length) return
    occupe.current = true
    if (!auto) onEnCours(o.relancer ? "tout" : "manquants")
    setPrepa({ fait: 0, total: aFaire.length, auto })
    let ko = 0, fait = 0, ailleurs = 0
    for (let i = 0; i < aFaire.length; i += PAR_LOT) {
      // La création a changé pendant qu'on préparait : ces fichiers-là ne serviraient plus.
      if (versionCourante.current !== v) break
      const lot = aFaire.slice(i, i + PAR_LOT)
      for (const { f, n } of lot) {
        tentes.current.add(`${v}:${f}-${n}`)
        if (!o.relancer) poser(f, n, v, { statut: "en_cours", fichier: null })
      }
      const reponses = await demanderLeLot(lot, !!o.relancer, auto)
      let arreter = false, dit = ""
      lot.forEach(({ f, n }, k) => {
        const r = reponses[k]
        if (!r || !r.ok) {
          if (!o.relancer) retirer(f, n, v)
          ko++
          // Un refus du lot entier ne se dit qu'une fois.
          if (r && !r.ok && !auto && r.phrase !== dit) { toast.error(r.phrase); dit = r.phrase }
          if (r && !r.ok && auto && r.pause) setPause(true)
          if (auto || r) arreter = true
          return
        }
        // « En cours » : un autre traitement rend déjà ce fichier (v601) — ce n'est pas un échec.
        setPause(false)
        if (r.export.statut === "en_cours") ailleurs++
        else if (r.export.statut !== "pret") ko++
        poser(f, n, v, r.export)
        setPrepa({ fait: ++fait, total: aFaire.length, auto })
      })
      if (arreter) break
    }
    occupe.current = false
    setPrepa(null)
    // J3 : un seul rechargement pour le lot (chaque fichier en déclenchait un) ; rien de fait, rien à recharger.
    if (fait) void Promise.resolve().then(() => fichiersPrepares(projetId)).catch(() => {})
    if (auto) return
    onEnCours(null)
    const b = bilanDeLaPreparation(ko, ailleurs, !!o.relancer)
    toast[b.ton](b.phrase)
  }

  return { exports, prepa, pause, produire, preparer }
}

/** Ce que l'on dit à la fin d'une préparation demandée : un échec d'abord, puis ce qui se rend encore ailleurs (v601). */
export function bilanDeLaPreparation(ko: number, ailleurs: number, relancer: boolean): { ton: "error" | "success"; phrase: string } {
  const n = (k: number) => (k > 1 ? `${k} fichiers` : "1 fichier")
  if (ko) return { ton: "error", phrase: `${n(ko)} ${ko > 1 ? "n'ont" : "n'a"} pas pu être ${relancer ? (ko > 1 ? "produits" : "produit") : ko > 1 ? "préparés" : "préparé"}. Réessayez dans un instant.` }
  if (ailleurs) return { ton: "success", phrase: `${n(ailleurs)} ${ailleurs > 1 ? "sont" : "est"} encore en préparation : ${ailleurs > 1 ? "ils arrivent" : "il arrive"} d'ici quelques minutes.` }
  return { ton: "success", phrase: "Tous les fichiers sont prêts" }
}

/** Le déclencheur : dès que c'est permis et qu'il manque des fichiers, après un court calme. */
export function usePreparationAuto({ manquants, permis, version, preparer }: {
  manquants: readonly AFaire[]; permis: boolean; version: number
  preparer: (liste: readonly AFaire[], o: { auto: boolean }) => Promise<void>
}) {
  const cle = manquants.map(x => `${x.f}-${x.n}`).join(",")
  const dernier = useRef({ manquants, preparer })
  dernier.current = { manquants, preparer }
  useEffect(() => {
    if (!permis || !cle) return
    const t = setTimeout(() => { void dernier.current.preparer(dernier.current.manquants, { auto: true }) }, DELAI_PREPARATION)
    return () => clearTimeout(t)
  }, [cle, permis, version])
}
