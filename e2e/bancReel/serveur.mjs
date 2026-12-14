// Un Supabase de banc : la vraie base (migrations du dépôt) derrière les mêmes
// adresses que Supabase — connexion, REST, fichiers. Le navigateur ET le serveur
// Next lui parlent ; rien ne sort de la machine.
//
//   node e2e/bancReel/serveur.mjs      (port 54399, ou BANC_PORT)
//
// `POST /banc/sql` exécute une requête en administrateur : c'est par là qu'un test
// lit ce qui est VRAIMENT en base. Écoute sur 127.0.0.1 uniquement.
import { createServer } from "node:http"
import { createHmac, randomUUID } from "node:crypto"
import { baseNeuve } from "./postgres.mjs"
import { schemaDe, requeteDe, appelDe } from "./rest.mjs"
import { api as stripeApi, ecrans as stripeEcrans, leTempsPasse } from "./stripe.mjs"

const PORT = Number(process.env.BANC_PORT || 54399)
const b64 = o => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url")
const jeton = charge => {
  const t = `${b64({ alg: "HS256", typ: "JWT" })}.${b64(charge)}`
  return `${t}.${createHmac("sha256", "secret-de-banc").update(t).digest("base64url")}`
}
const lireJeton = t => { try { return JSON.parse(Buffer.from(t.split(".")[1], "base64url").toString()) } catch { return null } }

const { db, echecs } = await baseNeuve()
for (const e of echecs) console.error("[banc] migration refusée :", e.fichier, "—", e.message)
const schema = await schemaDe(db)
const fichiers = new Map()
const courrier = []

// PGlite n'a qu'une connexion : chaque appel est une transaction, l'une après l'autre.
let file = Promise.resolve()
const enFile = f => { const r = file.then(f, f); file = r.catch(() => {}); return r }
const enTant = (claims, f) => enFile(() => db.transaction(async tx => {
  const role = ["anon", "authenticated", "service_role"].includes(claims?.role) ? claims.role : "anon"
  await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims ?? { role })])
  await tx.exec(`set local role ${role}`)
  return f(tx)
}))

const CORS = {
  "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,PATCH,PUT,DELETE,OPTIONS",
  "access-control-expose-headers": "content-range, x-supabase-api-version",
}
const utilisateur = u => ({
  id: u.id, aud: "authenticated", role: "authenticated", email: u.email, phone: "", email_confirmed_at: u.email_confirmed_at, confirmed_at: u.email_confirmed_at,
  app_metadata: u.raw_app_meta_data, user_metadata: u.raw_user_meta_data, identities: [{ id: u.id, provider: "email", user_id: u.id, identity_data: { email: u.email } }],
  created_at: u.created_at, updated_at: u.updated_at, is_anonymous: false,
})
const session = u => {
  const exp = Math.floor(Date.now() / 1000) + 3600
  return { access_token: jeton({ sub: u.id, email: u.email, role: "authenticated", aud: "authenticated", exp, session_id: randomUUID() }), token_type: "bearer", expires_in: 3600, expires_at: exp, refresh_token: `r-${u.id}`, user: utilisateur(u) }
}
const admin = (sql, p) => enFile(() => db.query(sql, p)).then(r => r.rows)

async function auth(chemin, methode, q, corps, porteur) {
  if (chemin === "signup") {
    const [deja] = await admin("select 1 from auth.users where email = lower($1)", [corps.email])
    if (deja) return [422, { code: 422, error_code: "user_already_exists", msg: "User already registered" }]
    const [u] = await admin(`insert into auth.users(email, encrypted_password, raw_user_meta_data, email_confirmed_at)
      values (lower($1), extensions.crypt($2, extensions.gen_salt('bf', 4)), $3, now()) returning *`, [corps.email, corps.password, corps.data ?? {}])
    return [200, session(u)]
  }
  if (chemin === "token") {
    const type = q.get("grant_type")
    const [u] = type === "password"
      ? await admin("select * from auth.users where email = lower($1) and encrypted_password = extensions.crypt($2, encrypted_password)", [corps.email, corps.password])
      : await admin("select * from auth.users where 'r-' || id = $1", [corps.refresh_token ?? ""])
    return u ? [200, session(u)] : [400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" }]
  }
  if (chemin === "user" && methode === "GET") {
    const [u] = porteur?.sub ? await admin("select * from auth.users where id = $1", [porteur.sub]) : []
    return u ? [200, utilisateur(u)] : [401, { code: 401, error_code: "bad_jwt", msg: "invalid JWT" }]
  }
  if (chemin === "logout") return [204]
  const vise = /^admin\/users\/([0-9a-f-]{36})$/.exec(chemin)
  if (vise && methode === "DELETE") {
    if (porteur?.role !== "service_role") return [403, { code: 403, error_code: "not_admin", msg: "User not allowed" }]
    const [u] = await admin("delete from auth.users where id = $1 returning *", [vise[1]])
    return u ? [200, {}] : [404, { code: 404, error_code: "user_not_found", msg: "User not found" }]
  }
  return [404, { msg: `auth/${chemin} : non simulé` }]
}

const STATUT = { "42501": 403, "23505": 409, "23503": 409, PGRST116: 406, PGRST202: 404, "42P01": 404 }
async function rest(chemin, methode, q, corps, entetes, porteur) {
  const prefer = entetes.prefer ?? "", unSeul = (entetes.accept ?? "").includes("pgrst.object")
  return enTant(porteur, async tx => {
    let lignes, total = null, de = 0, forme = "liste"
    if (chemin.startsWith("rpc/")) {
      const a = appelDe(schema, chemin.slice(4), corps ?? Object.fromEntries(q))
      lignes = (await tx.query(a.sql)).rows; forme = a.forme
      if (forme === "vide") return [204]
      if (forme === "une") return [200, lignes[0]?.j ?? null]
    } else {
      const r = requeteDe(schema, methode, chemin, q, corps, prefer)
      if (prefer.includes("count=exact") && r.compte) total = (await tx.query(r.compte)).rows[0].n
      de = r.de ?? 0
      if (methode === "HEAD") return [200, undefined, { "content-range": `*/${total ?? "*"}` }]
      lignes = (await tx.query(r.sql)).rows
      if (methode !== "GET" && !r.voulu) return [methode === "POST" ? 201 : 204]
    }
    const data = lignes.map(l => l.j)
    if (unSeul) {
      if (data.length !== 1) throw Object.assign(new Error("JSON object requested, multiple (or no) rows returned"), { code: "PGRST116", detail: `The result contains ${data.length} rows` })
      return [methode === "POST" ? 201 : 200, data[0]]
    }
    return [methode === "POST" && !chemin.startsWith("rpc/") ? 201 : 200, data, { "content-range": `${data.length ? `${de}-${de + data.length - 1}` : "*"}/${total ?? "*"}` }]
  })
}

async function stockage(chemin, methode, octets, entetes) {
  const m = /^object\/(?:public\/|sign\/)?(.+)$/.exec(chemin)
  if (chemin.startsWith("object/list/")) return [200, []]
  if (m && (methode === "POST" || methode === "PUT")) { fichiers.set(m[1], { octets, type: entetes["content-type"] }); return [200, { Key: m[1], path: m[1] }] }
  if (m && methode === "GET") { const f = fichiers.get(m[1]); return f ? [200, f.octets, { "content-type": f.type }] : [404, { message: "absent" }] }
  if (methode === "DELETE") return [200, []]
  return [404, { message: `storage/${chemin} : non simulé` }]
}

createServer(async (req, res) => {
  const repondre = (statut, corps, entetes = {}) => {
    res.writeHead(statut, { ...CORS, "content-type": "application/json", ...entetes })
    res.end(corps === undefined || methode === "HEAD" ? undefined : Buffer.isBuffer(corps) ? corps : JSON.stringify(corps))
  }
  const url = new URL(req.url, "http://banc"), methode = req.method
  if (methode === "OPTIONS") return repondre(204)
  const bouts = []; for await (const b of req) bouts.push(b)
  const octets = Buffer.concat(bouts)
  try {
    const [, famille, version, ...fin] = url.pathname.split("/"), chemin = fin.join("/")
    if (famille === "banc") {
      if (version === "pret") return repondre(200, { echecs })
      if (version === "sql") return repondre(200, await admin(octets.toString()))
      if (version === "courrier") return repondre(200, courrier.filter(m => [m.to].flat().includes(decodeURIComponent(fin[0]))))
      if (version === "stripe") return repondre(...await leTempsPasse(fin[0], fin[1]))
    }
    if (famille === "resend") { courrier.push(JSON.parse(octets.toString())); return repondre(200, { id: randomUUID() }) }
    if (famille === "v1") return repondre(...stripeApi([version, ...fin].join("/"), methode, url.searchParams, octets.toString()))
    if (famille === "caisse" || famille === "portail") return repondre(...await stripeEcrans(famille, version, fin[0]))
    if (famille === "storage") return repondre(...await stockage(chemin, methode, octets, req.headers))
    const corps = octets.length ? JSON.parse(octets.toString()) : undefined
    const porteur = lireJeton((req.headers.authorization ?? "").replace(/^Bearer /, "")) ?? lireJeton(String(req.headers.apikey ?? ""))
    if (famille === "auth") return repondre(...await auth(chemin, methode, url.searchParams, corps, porteur))
    if (famille === "rest") return repondre(...await rest(chemin, methode, url.searchParams, corps, req.headers, porteur))
    return repondre(404, { message: "non simulé : " + url.pathname })
  } catch (e) {
    if (process.env.BANC_BAVARD) console.error("[banc]", methode, req.url, "→", e.code, e.message)
    repondre(STATUT[e.code] ?? 400, { code: e.code ?? "BANC", message: e.message, details: e.detail ?? null, hint: e.hint ?? null })
  }
}).listen(PORT, "127.0.0.1", () => console.log(`[banc] prêt sur ${PORT}, ${echecs.length} migration(s) refusée(s)`))
