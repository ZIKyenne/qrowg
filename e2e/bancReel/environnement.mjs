// L'environnement du serveur Next pendant le parcours : tout ce qui pourrait sortir
// de la machine est remplacé par une valeur de banc ou vidé. Ces valeurs passent
// avant `.env.local` (Next n'écrase pas une variable déjà posée).
const PORT_BASE = Number(process.env.BANC_PORT || 54399)
const PORT_SITE = Number(process.env.PARCOURS_PORT || 3200)
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url")
const cle = role => `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ role, iss: "banc" })}.banc`

export const BASE = `http://127.0.0.1:${PORT_BASE}`
export const SITE = `http://localhost:${PORT_SITE}`
export const PORT = PORT_SITE
export const ENVIRONNEMENT = {
  NEXT_PUBLIC_SUPABASE_URL: BASE,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: cle("anon"),
  SUPABASE_SERVICE_ROLE_KEY: cle("service_role"),
  NEXT_PUBLIC_APP_URL: SITE,
  STRIPE_SECRET_KEY: "sk_test_banc", STRIPE_WEBHOOK_SECRET: "whsec_banc", NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: "pk_test_banc",
  NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID: "price_starter_banc", NEXT_PUBLIC_STRIPE_PRO_PRICE_ID: "price_pro_banc", NEXT_PUBLIC_STRIPE_BUSINESS_PRICE_ID: "price_business_banc",
  NEXT_PUBLIC_STRIPE_STARTER_ANNUAL_PRICE_ID: "price_starter_an_banc", NEXT_PUBLIC_STRIPE_PRO_ANNUAL_PRICE_ID: "price_pro_an_banc", NEXT_PUBLIC_STRIPE_BUSINESS_ANNUAL_PRICE_ID: "price_business_an_banc",
  BANC_STRIPE: BASE,
  // L'éditeur que voient les clients. Sans cette ligne, le banc prenait le réglage de
  // `.env.local` : une autre barre du bas, et un guide livré avec ses noms à elle (v508).
  NEXT_PUBLIC_BUILDER_REDESIGN: "0",
  // Fausse clé : les e-mails aboutissent à la boîte aux lettres du banc (versLeBanc.mjs).
  RESEND_API_KEY: "re_banc",
  // Vides : aucune IA, aucun compteur distant, aucun envoi du Studio.
  ANTHROPIC_API_KEY: "", UPSTASH_REDIS_REST_URL: "", UPSTASH_REDIS_REST_TOKEN: "", STUDIO_ENVOI: "", ADMIN_EMAILS: "",
}
