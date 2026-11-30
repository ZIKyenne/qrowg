// supportProuve.ts — L'attribution par support se PROUVE, elle ne se déclare pas.
//
// Le produit range chaque visite, chaque clic et chaque message sous le support
// physique qui a amené le visiteur : la table, la vitrine, le flyer. C'est tout
// l'écran « Par support » (lib/supportFunnel) : scans → vues → clics → messages,
// une ligne par support. Un chiffre faux y est pire qu'un chiffre absent — le
// commerçant réimprime le flyer qui « marche ».
//
// Relevé du 30 novembre, en jouant /api/track et /api/leads :
//
//  · /api/track lisait le code dans l'URL de la page appelante (en-tête
//    Referer), ET À DÉFAUT celui annoncé dans le corps de la requête. Le code
//    d'un support est public — il est imprimé sur l'affiche et visible dans
//    l'URL après chaque scan — et l'identifiant de la page est dans le HTML de
//    la page publique. Il suffisait donc de poster
//
//      {"type":"view","pageId":"<uuid>","qrSource":"<code lu sur l'affiche>"}
//
//    pour inscrire autant de scans qu'on veut sous le support de son choix. Et
//    le tout premier envoyait « Votre premier scan sur QRowg » au commerçant,
//    alors que lib/sourceVue annonçait l'inverse : « il partait jusqu'ici sur la
//    seule parole du client ». La parole du client était encore écoutée, par
//    l'autre oreille.
//
//  · /api/leads ne vérifiait RIEN : `qr_source` était le texte du corps, borné à
//    40 caractères. Un message pouvait donc être attribué à un support qui
//    n'existe pas, et l'écran affichait une ligne nommée d'après un code que le
//    commerçant n'a jamais imprimé.
//
// La règle, désormais la même aux deux portes : le code vient de l'URL de la
// page appelante, et il doit MENER à cette page. Le navigateur pose cette URL
// complète (paramètres compris) sur une requête de même origine — c'est à quoi
// sert `Referrer-Policy: strict-origin-when-cross-origin`, posé par next.config.
//
// Ce que ça ne fait pas : rendre l'attribution infalsifiable. Ces routes sont
// publiques par nature, et un appel légitime se rejoue. Ce qui change, c'est
// qu'il faut avoir ouvert la page avec le code pour être compté dessous.

import { codeDansUrl } from "@/lib/sourceVue"

type Admin = { from: (table: string) => any }

/**
 * Ce code de support mène-t-il à CETTE page ?
 *
 * Il mène à la page du QR, ou à celle que pointe une destination modifiée
 * (« override » de type page) — les deux comptent, parce que les deux amènent
 * bien le visiteur ici.
 */
export async function codeMeneALaPage(admin: Admin, code: string, pageId: string): Promise<boolean> {
  try {
    const { data } = await admin
      .from("qr_codes").select("page_id, dest_override")
      .eq("short_code", code).maybeSingle()
    if (!data) return false
    if (data.page_id === pageId) return true
    const o = data.dest_override as { type?: string; value?: string } | null
    return o?.type === "page" && o.value === pageId
  } catch { return false }
}

/**
 * Le support de cette visite, prouvé — ou null.
 *
 * `referer` : l'en-tête de la requête, c'est-à-dire l'URL de la page publique
 * qui appelle. Ne lève jamais : sans preuve, l'événement est enregistré, mais
 * sous aucun support.
 */
export async function supportDeLaVisite(admin: Admin, referer: unknown, pageId: string): Promise<string | null> {
  const code = codeDansUrl(referer)
  if (!code) return null
  return (await codeMeneALaPage(admin, code, pageId)) ? code : null
}
