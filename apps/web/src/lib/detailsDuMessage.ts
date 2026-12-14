// detailsDuMessage.ts — les réponses d'un formulaire que la carte du message ne montre pas déjà.
//
// Le nom, l'e-mail, le téléphone et le texte ont leur place sur la carte. Le
// formulaire les renvoie aussi dans `data`, sous le libellé du champ : le texte
// du client s'affichait deux fois (v509). Module PUR.

const DEJA_SUR_LA_CARTE = new Set(["nom", "email", "e-mail", "telephone", "téléphone"])

export function detailsDuMessage(l: { message: string | null; data: Record<string, any> | null }): [string, any][] {
  const texte = (l.message || "").trim()
  return Object.entries(l.data || {}).filter(([k, v]) =>
    !DEJA_SUR_LA_CARTE.has(k.toLowerCase()) && !(texte && typeof v === "string" && v.trim() === texte))
}
