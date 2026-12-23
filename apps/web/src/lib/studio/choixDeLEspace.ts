// choixDeLEspace.ts — J11 (décision du 23 déc.) : quel Studio ouvrir pour un membre de plusieurs équipes ?
//
// La règle, sans sélecteur : SON ESPACE D'ABORD. Dans l'ordre :
//   1. l'espace demandé, s'il fait partie des siens (un lien qui nomme un propriétaire, un retour d'Instagram) ;
//   2. son propre Studio, s'il est complet ;
//   3. sinon le Studio complet d'un propriétaire dont il est membre — l'essai de son propre compte ne doit pas
//      lui cacher le Studio de son équipe — et, s'il y en a plusieurs, toujours le même : le plus petit
//      identifiant. La base rend les équipes dans un ordre qu'elle ne garantit pas ; le même compte ouvrait un
//      jour l'un, un jour l'autre ;
//   4. sinon le sien (essai ou rien).
// Un sélecteur d'espace ne viendra que si un vrai cas se présente. Module PUR.

import type { Acces } from "./acces"

export function proprietaireDuStudio(moi: string, ids: readonly string[], acces: ReadonlyMap<string, Acces>, demande?: string | null): string {
  if (demande && ids.includes(demande)) return demande
  if (acces.get(moi) === "complet") return moi
  const complets = ids.filter(id => id !== moi && acces.get(id) === "complet").sort()
  return complets[0] ?? moi
}
