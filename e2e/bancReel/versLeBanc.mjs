// Chargé avant le serveur Next du banc (NODE_OPTIONS) : tout appel à api.stripe.com
// aboutit au Stripe de banc. Le produit n'a aucun réglage pour ça, et c'est voulu :
// une adresse de paiement ne se change pas par une variable.
import http from "node:http"
import https from "node:https"

const base = new URL(process.env.BANC_STRIPE), dAvant = https.request
https.request = function (options, ...reste) {
  if (options?.host !== "api.stripe.com") return dAvant.call(this, options, ...reste)
  const r = http.request({ host: base.hostname, port: base.port, path: options.path, method: options.method, headers: options.headers })
  // Le SDK attend la fin de la poignée de main TLS pour envoyer le corps.
  r.once("socket", s => { if (s.connecting) s.once("connect", () => s.emit("secureConnect")) })
  return r
}
