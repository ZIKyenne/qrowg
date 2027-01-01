// 1er janv. 2027 : un compte à rebours d'exemple ne vise jamais une date passée :
// la prochaine occurrence du jour donné (cette année, sinon l'an prochain).
export function prochaineDate(moisJour: string, heure: string, maintenant = new Date()): string {
  const annee = maintenant.getFullYear()
  const cetteAnnee = new Date(`${annee}-${moisJour}T${heure}`)
  return `${cetteAnnee.getTime() > maintenant.getTime() ? annee : annee + 1}-${moisJour}T${heure}`
}
