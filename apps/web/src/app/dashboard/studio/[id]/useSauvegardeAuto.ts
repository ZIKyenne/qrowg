"use client"

// L'éditeur enregistre tout seul (v523). Sorti d'EditeurStudio.tsx (cliquet de
// taille des fichiers) ; l'état de la création reste chez l'éditeur.
//
// Un seul envoi à la fois. Ce qui est modifié PENDANT l'envoi n'est pas écrasé
// par la réponse (c'est l'éditeur qui décide, avec `cleEnvoyee`). Un refus
// n'est pas retenté tant que rien n'a changé.

import { useEffect, useRef, useState } from "react"
import { enregistrerProjet, restaurerEtat, type EtatProjetVu } from "../actions"
import { DELAI_AUTO, delaiDeReprise, natureDuChangement, photoAttestee, type EtatEditable } from "@/lib/studio/sauvegarde"

/** B2 : au-delà, « ← Studio » part sans attendre la réponse (le brouillon du navigateur garde le texte). */
export const DEPART_MAX = 8000

const ECHEC = { ok: false as const, phrase: "L'enregistrement a échoué. Vérifiez votre connexion puis réessayez." }

export function useSauvegardeAuto<E extends EtatEditable>({ projetId, local, serveur, actif, suspendu, onEnvoi, onRefus, onAccepte }: {
  projetId: string; local: E; serveur: EtatProjetVu; actif: boolean
  /** Rien ne part tant que c'est vrai (un essai de style est à l'écran). */
  suspendu: boolean
  /** `manuel` : le bouton « Enregistrer », pas le déclencheur automatique. */
  onEnvoi: (enCours: boolean, manuel: boolean) => void
  onRefus: (phrase: string, envoye: E, conflit?: EtatProjetVu) => void
  onAccepte: (projet: EtatProjetVu, cleEnvoyee: string, manuel: boolean) => void
}) {
  const [sauvegarde, setSauvegarde] = useState(false)
  /** L'état (sérialisé) que le serveur a refusé. */
  const [echec, setEchec] = useState<string | null>(null)
  const cleLocale = JSON.stringify(local)
  const nature = natureDuChangement(local, serveur)
  const modifie = nature !== "rien"
  const enVol = useRef(false)
  /** Le dernier échec vient-il du réseau (l'appel n'a pas abouti), et non d'un refus du serveur ? */
  const panneReseau = useRef(false)
  /** Reprise seule, à délai croissant (v611) : le réseau peut être là et le serveur indisponible — aucun signal « online ». */
  const reprise = useRef<{ essais: number; minuteur: ReturnType<typeof setTimeout> | null }>({ essais: 0, minuteur: null })
  const courant = useRef({ local, serveur })
  courant.current = { local, serveur }

  async function enregistrer(auto = false) {
    if (enVol.current) return
    const { local: envoye, serveur: base } = courant.current
    const quoi = natureDuChangement(envoye, base)
    if (quoi === "rien") return
    const cleEnvoyee = JSON.stringify(envoye)
    enVol.current = true; setSauvegarde(true); onEnvoi(true, !auto)
    // Style, photo, QR, fond… : seul le serveur les écrit — il revalide tout l'état visé (« Annuler » y revient ainsi).
    const r = (await Promise.resolve().then(() => quoi === "etat"
      ? restaurerEtat(projetId, base.version, { modele_id: envoye.modele_id ?? base.modele_id, faits: envoye.faits, retouches: envoye.retouches, attestation: photoAttestee(envoye.faits) })
      : enregistrerProjet(projetId, base.version, { faits: envoye.faits, retouches: envoye.retouches })).catch(() => ECHEC)) ?? ECHEC
    enVol.current = false; setSauvegarde(false); onEnvoi(false, !auto)
    if (reprise.current.minuteur) clearTimeout(reprise.current.minuteur)
    reprise.current.minuteur = null
    if (!r.ok && r === ECHEC) reprise.current.minuteur = setTimeout(() => { if (panneReseau.current) { panneReseau.current = false; setEchec(null) } }, delaiDeReprise(reprise.current.essais++))
    if (r.ok || r !== ECHEC) reprise.current.essais = 0
    if (!r.ok) { panneReseau.current = r === ECHEC; setEchec(cleEnvoyee); onRefus(r.phrase, envoye, "conflit" in r ? r.conflit : undefined); return }
    setEchec(null)
    onAccepte(r.projet, cleEnvoyee, !auto)
  }

  // Le déclencheur : quelques secondes après la dernière modification ; tout de suite pour un retour d'état
  // (un « Annuler » sur le style ou la photo ne doit pas rester en suspens) ; et quand l'écran passe derrière.
  const dernier = useRef(enregistrer)
  dernier.current = enregistrer
  useEffect(() => {
    if (!modifie || !actif || sauvegarde || echec === cleLocale || suspendu) return
    const t = setTimeout(() => { void dernier.current(true) }, nature === "etat" ? 0 : DELAI_AUTO)
    return () => clearTimeout(t)
  }, [cleLocale, modifie, nature, sauvegarde, echec, suspendu, actif, serveur.version])
  useEffect(() => {
    const cache = () => { if (document.visibilityState === "hidden") void dernier.current(true) }
    document.addEventListener("visibilitychange", cache)
    return () => document.removeEventListener("visibilitychange", cache)
  }, [])
  // AU RETOUR DU RÉSEAU (v602) : un envoi tombé pendant une coupure n'était jamais retenté tant que rien ne changeait.
  // Un refus du serveur (texte trop long…) n'est pas concerné : le renvoyer tel quel ne servirait à rien.
  useEffect(() => {
    const retour = () => { if (panneReseau.current) { panneReseau.current = false; setEchec(null) } }
    window.addEventListener("online", retour)
    const r = reprise.current
    return () => { window.removeEventListener("online", retour); if (r.minuteur) clearTimeout(r.minuteur) }
  }, [])
  // EN QUITTANT L'ÉDITEUR (v590) : « ← Studio » est une navigation interne — ni `beforeunload` ni `visibilitychange`.
  // Le minuteur s'effaçait avec l'écran : ce qui venait d'être tapé restait hors du serveur (seul le brouillon du
  // navigateur le gardait). Ce qui attend part donc au démontage ; un essai de style ou un refus n'y changent rien.
  const aEnvoyer = useRef(false)
  aEnvoyer.current = modifie && actif && !suspendu && echec !== cleLocale
  useEffect(() => () => { if (aEnvoyer.current) void dernier.current(true) }, [])

  // B2 (fin) : « ← Studio » ATTEND que tout soit parti. L'envoi au démontage ne suffisait pas : un envoi déjà
  // en vol le faisait ignorer, et ce qui avait été tapé pendant ce vol restait hors du serveur. Le départ suit
  // donc l'état : un envoi en vol, on attend ; il reste une modification, elle part ; tout est parti, on s'en va.
  // Un refus s'affiche et l'on reste (le gérant le lit) ; un second toucher part quand même. Plafond : 8 s.
  const [depart, setDepart] = useState<{ partir: () => void } | null>(null)
  const enEchec = modifie && echec === cleLocale
  function partirApres(partir: () => void) {
    if (enEchec || !(modifie || sauvegarde)) { partir(); return }
    setDepart({ partir })
  }
  useEffect(() => {
    if (!depart) return
    const plafond = setTimeout(() => { setDepart(null); depart.partir() }, DEPART_MAX)
    return () => clearTimeout(plafond)
  }, [depart])
  useEffect(() => {
    if (!depart || sauvegarde) return
    if (enEchec) { setDepart(null); return }
    if (modifie && actif && !suspendu) { void dernier.current(true); return }
    setDepart(null); depart.partir()
  }, [depart, sauvegarde, enEchec, modifie, actif, suspendu, cleLocale, serveur.version])

  return { enregistrer, modifie, sauvegarde, enEchec, partirApres, enDepart: depart !== null }
}
