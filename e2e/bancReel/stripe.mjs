// Un Stripe de banc : les trois appels que le site lui fait, une page de paiement et
// un portail cliquables, et les événements signés que Stripe enverrait ensuite.
// Rien ne part chez Stripe : `versLeBanc.mjs` détourne api.stripe.com vers ici.
import { createHmac, randomUUID } from "node:crypto"
import { BASE, SITE, ENVIRONNEMENT } from "./environnement.mjs"

const JOUR = 86400
const sessions = new Map(), portails = new Map(), abonnements = new Map()
/** Chaque événement envoyé, et ce que le site a répondu. */
export const envois = []

async function envoyer(type, objet) {
  const corps = JSON.stringify({ id: `evt_${randomUUID()}`, object: "event", type, data: { object: objet } })
  const t = Math.floor(Date.now() / 1000)
  const v1 = createHmac("sha256", ENVIRONNEMENT.STRIPE_WEBHOOK_SECRET).update(`${t}.${corps}`).digest("hex")
  const r = await fetch(`${SITE}/api/webhooks/stripe`, { method: "POST", headers: { "stripe-signature": `t=${t},v1=${v1}`, "content-type": "application/json" }, body: corps })
  envois.push({ type, statut: r.status, reponse: await r.text() })
}

// Stripe ramène le client sans attendre que le site ait reçu ses événements.
const plusTard = (...gestes) => setTimeout(async () => { for (const g of gestes) await g() }, 2000)

/** « a[b][0][c]=1 » → { a: { b: { 0: { c: "1" } } } } */
function lireFormulaire(texte) {
  const o = {}
  for (const [cle, v] of new URLSearchParams(texte)) {
    const bouts = cle.replace(/\]/g, "").split("["); let ici = o
    bouts.slice(0, -1).forEach(b => { ici = ici[b] ??= {} })
    ici[bouts.at(-1)] = v
  }
  return o
}

/** L'API : ce que le SDK appelle. */
export function api(chemin, methode, q, texte) {
  const f = lireFormulaire(texte)
  if (chemin === "checkout/sessions" && methode === "POST") {
    const id = `cs_test_${randomUUID()}`
    sessions.set(id, f)
    return [200, { id, object: "checkout.session", url: `${BASE}/caisse/${id}` }]
  }
  if (chemin === "subscriptions" && methode === "GET") return [200, { object: "list", has_more: false, url: "/v1/subscriptions", data: [...abonnements.values()].filter(a => a.customer === q.get("customer")) }]
  const vise = /^subscriptions\/(.+)$/.exec(chemin)
  if (vise && methode === "DELETE") {
    const a = abonnements.get(vise[1])
    if (!a) return [404, { error: { type: "invalid_request_error", message: "No such subscription" } }]
    a.status = "canceled"
    plusTard(() => envoyer("customer.subscription.deleted", a))
    return [200, a]
  }
  if (chemin === "billing_portal/sessions" && methode === "POST") {
    const id = `bps_${randomUUID()}`
    portails.set(id, f)
    return [200, { id, object: "billing_portal.session", url: `${BASE}/portail/${id}` }]
  }
  return [404, { error: { type: "invalid_request_error", message: `stripe/${chemin} : non simulé` } }]
}

const ecran = (titre, liens) => [200, Buffer.from(`<!doctype html><html lang="fr"><meta name="viewport" content="width=device-width"><title>${titre}</title><h1>${titre}</h1>${liens.map(([nom, href]) => `<p><a href="${href.replace(/&/g, "&amp;")}">${nom}</a></p>`).join("")}`), { "content-type": "text/html; charset=utf-8" }]
const aller = url => [303, undefined, { location: url }]

/** Ce que le client voit chez Stripe : payer, changer de formule, résilier. */
export async function ecrans(famille, id, geste) {
  if (famille === "caisse") {
    const s = sessions.get(id)
    if (!s) return [404, { message: "session inconnue" }]
    if (geste !== "payer") return ecran("Paiement de banc", [["Payer", `${BASE}/caisse/${id}/payer`], ["Revenir", s.cancel_url]])
    const maintenant = Math.floor(Date.now() / 1000), prix = s.line_items[0].price
    const a = {
      id: `sub_${randomUUID()}`, object: "subscription", customer: s.customer ?? `cus_${randomUUID()}`, status: "active", cancel_at_period_end: false, metadata: s.subscription_data.metadata,
      items: { data: [{ id: `si_${randomUUID()}`, price: { id: prix }, current_period_start: maintenant, current_period_end: maintenant + 30 * JOUR }] },
    }
    abonnements.set(a.id, a)
    // Dans cet ordre le plus souvent, chez Stripe aussi : l'abonnement, puis le paiement.
    plusTard(() => envoyer("customer.subscription.created", a), () => envoyer("checkout.session.completed", { id, object: "checkout.session", customer: a.customer, subscription: a.id, payment_status: "paid", metadata: s.metadata }))
    return aller(s.success_url.replace("{CHECKOUT_SESSION_ID}", id))
  }
  const p = portails.get(id)
  if (!p) return [404, { message: "portail inconnu" }]
  const flux = p.flow_data, retour = flux?.after_completion?.redirect?.return_url ?? p.return_url
  if (geste !== "confirmer") return ecran(`Portail de banc${flux ? ` : ${flux.type}` : ""}`, [...(flux ? [["Confirmer", `${BASE}/portail/${id}/confirmer`]] : []), ["Retour", p.return_url]])
  const visee = flux.subscription_cancel ?? flux.subscription_update_confirm, a = abonnements.get(visee.subscription)
  if (flux.type === "subscription_cancel") a.cancel_at_period_end = true
  else a.items.data[0].price = { id: visee.items[0].price }
  plusTard(() => envoyer("customer.subscription.updated", a))
  return aller(retour)
}

/** Ce qui arrive sans que le client touche à rien : la période s'achève, la carte est refusée. */
export async function leTempsPasse(quoi, client) {
  if (quoi === "etat") return [200, { envois, abonnements: [...abonnements.values()].filter(x => x.customer === client).map(x => x.status) }]
  const a = [...abonnements.values()].find(x => x.customer === client && x.status !== "canceled")
  if (!a) return [404, { message: "aucun abonnement vivant" }]
  if (quoi === "fin") { a.status = "canceled"; await envoyer("customer.subscription.deleted", a) }
  if (quoi === "refus") {
    a.status = "past_due"
    await envoyer("invoice.payment_failed", { id: `in_${randomUUID()}`, object: "invoice", customer: client, parent: { subscription_details: { subscription: a.id } } })
    await envoyer("customer.subscription.updated", a)
  }
  if (quoi === "regle") { a.status = "active"; await envoyer("customer.subscription.updated", a) }
  return [200, envois]
}
