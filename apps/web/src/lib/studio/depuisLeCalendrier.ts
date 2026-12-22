// depuisLeCalendrier.ts — le calendrier sert à créer (E3).
//
// Un jour libre du calendrier, ou un rendez-vous du mois (« Noël »), ouvre
// « Créer » avec ce qu'il sait : la date, le nom de la fête, son style. Le lien
// ne porte que ces trois choses ; l'onglet les relit ici (bornées, une date
// passée ou inventée est ignorée), les pose UNE fois, puis les retire de
// l'adresse : le style d'une fête n'est pas imposé aux types choisis ensuite.
// Module PUR (importé côté navigateur et serveur).

import type { Champ } from "./gabarit"
import { dateValide } from "./gestion"

export type DemandeDuCalendrier = { date: string | null; nom: string | null; style: string | null }

const NOM_MAX = 60
const STYLE = /^[a-z0-9-]{1,40}$/

/** Le lien qui ouvre « Créer » depuis le calendrier. */
export function lienVersCreer(o: { date: string; nom?: string; style?: string }): string {
  const q = new URLSearchParams({ onglet: "creer", date: o.date })
  if (o.nom) q.set("nom", o.nom)
  if (o.style) q.set("style", o.style)
  return `/dashboard/studio?${q.toString()}`
}

/**
 * Ce que l'adresse demande, relu et borné. `aujourdhui` (AAAA-MM-JJ, jour du commerce) :
 * une date passée est ignorée ; vide, aucune borne (essai sans compte).
 */
export function lireLaDemande(params: { get(k: string): string | null } | null | undefined, aujourdhui: string): DemandeDuCalendrier {
  const brut = (k: string) => (params?.get(k) ?? "").trim()
  const d = brut("date"), n = brut("nom").replace(/\s+/g, " "), s = brut("style")
  return {
    date: dateValide(d) && (!aujourdhui || d >= aujourdhui) ? d : null,
    nom: n ? Array.from(n).slice(0, NOM_MAX).join("") : null,
    style: STYLE.test(s) ? s : null,
  }
}

/** Y a-t-il quelque chose à poser ? */
export const demandeVide = (d: DemandeDuCalendrier) => !d.date && !d.nom && !d.style

/**
 * Les champs que la demande remplit dans un type d'annonce : la date dans son
 * premier champ de date (« Premier jour fermé » d'une fermeture), le nom dans
 * son titre s'il en a un. Rien n'écrase ce que le gérant a déjà tapé.
 */
export function champsPreremplis(champs: readonly Champ[], d: DemandeDuCalendrier, deja: Readonly<Record<string, string>> = {}): Record<string, string> {
  const sortie: Record<string, string> = {}
  const date = champs.find(c => c.type === "date")
  if (d.date && date && !deja[date.id]) sortie[date.id] = d.date
  const titre = champs.find(c => c.id === "titre")
  if (d.nom && titre && !deja.titre) sortie.titre = Array.from(d.nom).slice(0, titre.max).join("")
  return sortie
}
