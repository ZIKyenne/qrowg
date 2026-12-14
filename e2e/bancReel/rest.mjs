// Ce que l'application demande à PostgREST, traduit en SQL — limité à ce qu'elle
// emploie : filtres, `or`, tables liées (par les vraies clés étrangères), comptages,
// upsert, fonctions. Un filtre inconnu LÈVE : jamais deviner ce qu'une requête visait.

export const PLAFOND = 1000   // « Max rows » de Supabase : la réponse s'arrête là, sans rien dire.

const id = n => `"${String(n).replace(/"/g, '""')}"`
const lit = v => v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`

/** Découpe au premier niveau de parenthèses. */
function morceaux(s, sep = ",") {
  const res = []; let prof = 0, cite = false, cur = ""
  for (const c of s) {
    if (c === '"') cite = !cite
    if (!cite && (c === "(" || c === "{")) prof++
    if (!cite && (c === ")" || c === "}")) prof--
    if (c === sep && !prof && !cite) { res.push(cur); cur = "" } else cur += c
  }
  if (cur) res.push(cur)
  return res.map(x => x.trim()).filter(Boolean)
}

export async function schemaDe(db) {
  const { rows: fks } = await db.query(`
    select c.conname as nom, t.relname as de, f.relname as vers,
      (select attname from pg_attribute where attrelid = c.conrelid and attnum = c.conkey[1]) as col,
      (select attname from pg_attribute where attrelid = c.confrelid and attnum = c.confkey[1]) as cible,
      exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indisunique and i.indpred is null
        and i.indnatts = 1 and i.indkey[0] = c.conkey[1]) as unique
    from pg_constraint c join pg_class t on t.oid = c.conrelid join pg_class f on f.oid = c.confrelid
    where c.contype = 'f' and t.relnamespace = 'public'::regnamespace and f.relnamespace = 'public'::regnamespace`)
  const { rows: pks } = await db.query(`
    select t.relname as table, array_agg(a.attname::text) as cols from pg_index i join pg_class t on t.oid = i.indrelid
    join pg_attribute a on a.attrelid = t.oid and a.attnum = any(i.indkey)
    where i.indisprimary and t.relnamespace = 'public'::regnamespace group by 1`)
  const { rows: fonctions } = await db.query(`
    select p.proname as nom, p.proretset as ensemble, t.typtype as genre, t.typname as retour, p.proargnames as noms,
      coalesce(p.proargmodes::text[] && '{t,b,o}', false) as colonnes,
      array(select format_type(x, null) from unnest(p.proargtypes) x) as types
    from pg_proc p join pg_type t on t.oid = p.prorettype where p.pronamespace = 'public'::regnamespace`)
  return { fks, pks: Object.fromEntries(pks.map(p => [p.table, p.cols])), fonctions }
}

/** `a->b->>c` ou `colonne`, qualifiée par l'alias de sa table. */
function colonne(nom, alias) {
  const [racine, ...chemin] = nom.split(/(->>|->)/)
  let s = `${alias}.${id(racine)}`
  for (let i = 0; i < chemin.length; i += 2) s += `${chemin[i]}${lit(chemin[i + 1])}`
  return s
}

const COMPARATEURS = { eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=" }
function condition(col, expr, alias) {
  if (expr.startsWith("not.")) return `not (${condition(col, expr.slice(4), alias)})`
  const p = expr.indexOf("."), op = expr.slice(0, p), arg = expr.slice(p + 1), c = colonne(col, alias)
  if (COMPARATEURS[op]) return `${c} ${COMPARATEURS[op]} ${lit(arg)}`
  if (op === "is") { if (!/^(null|true|false|unknown)$/.test(arg)) throw new Error("is." + arg); return `${c} is ${arg}` }
  if (op === "in") {
    const liste = morceaux(arg.slice(1, -1)).map(v => v.replace(/^"|"$/g, ""))
    return liste.length ? `${c} in (${liste.map(lit).join(",")})` : "false"
  }
  if (op === "like" || op === "ilike") return `${c} ${op} ${lit(arg.replace(/\*/g, "%"))}`
  if (op === "cs") return `${c} @> ${lit(arg)}`
  if (op === "cd") return `${c} <@ ${lit(arg)}`
  throw new Error(`filtre non pris en charge : ${col}=${expr}`)
}
function ouBien(val, alias, lien = " or ") {
  return "(" + morceaux(val.replace(/^\(|\)$/g, "")).map(m => {
    const g = /^(and|or)(\(.*\))$/.exec(m)
    if (g) return ouBien(g[2], alias, ` ${g[1]} `)
    const p = m.indexOf(".")
    return condition(m.slice(0, p), m.slice(p + 1), alias)
  }).join(lien) + ")"
}

const RESERVES = new Set(["select", "order", "limit", "offset", "on_conflict", "columns"])
let suite = 0

/** Colonnes, tables liées et conditions d'un niveau de `select`. */
function projection(schema, table, alias, select, params, prefixe = "") {
  const champs = [], conds = []
  for (const brut of morceaux(select || "*")) {
    const lien = /^(?:([\w]+):)?(\w+)((?:!\w+)*)\((.*)\)$/s.exec(brut)
    if (!lien) {
      if (brut === "*") { champs.push(`to_jsonb(${alias})`); continue }
      const [, nom, col] = /^(?:(\w+):)?(.+)$/.exec(brut)
      const nu = col.replace(/::\w+$/, "")
      const cle = nom ?? nu.split(/->>?/).at(-1)
      champs.push(`jsonb_build_object(${lit(cle)}, ${colonne(nu, alias)})`)
      continue
    }
    const [, nom, autre, indices, dedans] = lien
    const voulu = indices.split("!").filter(x => x && x !== "inner" && x !== "left")[0]
    const convient = f => !voulu || f.nom === voulu || f.col === voulu
    const versUn = schema.fks.find(f => f.de === table && f.vers === autre && convient(f))
    const versPlusieurs = schema.fks.find(f => f.vers === table && f.de === autre && convient(f))
    if (!versUn && !versPlusieurs) throw Object.assign(new Error(`Could not find a relationship between '${table}' and '${autre}' in the schema cache`), { code: "PGRST200" })
    const a = `t${++suite}`, p = `${prefixe}${nom ?? autre}.`
    const sous = projection(schema, autre, a, dedans, params, p)
    const jointure = versUn ? `${a}.${id(versUn.cible)} = ${alias}.${id(versUn.col)}` : `${a}.${id(versPlusieurs.col)} = ${alias}.${id(versPlusieurs.cible)}`
    const ou = [jointure, ...sous.conds].join(" and ")
    const tri = triDe(params.get(`${p}order`), a), lim = params.get(`${p}limit`)
    const source = `(select ${sous.champs.join(" || ")} as j from public.${id(autre)} ${a} where ${ou}${tri}${lim ? ` limit ${Number(lim)}` : ""}) s`
    champs.push(`jsonb_build_object(${lit(nom ?? autre)}, ${versUn || versPlusieurs.unique
      ? `(select s.j from ${source} limit 1)` : `(select coalesce(jsonb_agg(s.j), '[]'::jsonb) from ${source})`})`)
    if (indices.includes("!inner")) conds.push(`exists (select 1 from public.${id(autre)} ${a} where ${ou})`)
  }
  for (const [cle, val] of params) {
    if (prefixe ? !cle.startsWith(prefixe) : false) continue
    const nom = cle.slice(prefixe.length)
    if (RESERVES.has(nom)) continue
    if (nom === "or" || nom === "and") { conds.push(ouBien(val, alias, ` ${nom} `)); continue }
    if (nom.includes(".")) continue   // appartient à une table liée
    conds.push(condition(nom, val, alias))
  }
  return { champs, conds }
}
function triDe(ordre, alias) {
  if (!ordre) return ""
  return " order by " + morceaux(ordre).map(o => {
    const [col, ...sens] = o.split(".")
    return colonne(col, alias) + (sens.includes("desc") ? " desc" : " asc") + (sens.includes("nullsfirst") ? " nulls first" : sens.includes("nullslast") ? " nulls last" : "")
  }).join(", ")
}

/** La requête SQL d'un appel `/rest/v1/<table>`. */
export function requeteDe(schema, methode, table, params, corps, prefer = "") {
  const ou = c => c.length ? ` where ${c.join(" and ")}` : ""
  if (methode === "GET" || methode === "HEAD") {
    const { champs, conds } = projection(schema, table, "t", params.get("select"), params)
    const limite = Math.min(Number(params.get("limit") ?? PLAFOND), PLAFOND), de = Number(params.get("offset") ?? 0)
    return {
      sql: `select ${champs.join(" || ")} as j from public.${id(table)} t${ou(conds)}${triDe(params.get("order"), "t")} limit ${limite} offset ${de}`,
      compte: `select count(*)::int as n from public.${id(table)} t${ou(conds)}`, de,
    }
  }
  // Écritures : les filtres visent la table, le `select` ce qui est rendu.
  const sansSelect = new URLSearchParams([...params].filter(([c]) => c !== "select"))
  const { conds } = projection(schema, table, "t", "*", sansSelect)
  const rendu = projection(schema, table, "x", params.get("select"), new URLSearchParams())
  const voulu = prefer.includes("return=representation")
  const fin = voulu ? ` select ${rendu.champs.join(" || ")} as j from x` : " select null::jsonb as j from x"
  // Sans représentation demandée, PostgREST n'exige pas le droit de LIRE la ligne.
  const habiller = (dml, alias) => voulu ? `with x as (${dml} returning ${alias}.*)${fin}` : dml
  if (methode === "DELETE") return { sql: habiller(`delete from public.${id(table)} t${ou(conds)}`, "t"), voulu }
  const lignes = Array.isArray(corps) ? corps : [corps]
  const cols = [...new Set(lignes.flatMap(l => Object.keys(l)))]
  const json = lit(JSON.stringify(lignes))
  if (methode === "PATCH") {
    if (!cols.length) throw new Error("mise à jour vide")
    return { sql: habiller(`update public.${id(table)} t set ${cols.map(c => `${id(c)} = n.${id(c)}`).join(", ")} from (select * from jsonb_populate_recordset(null::public.${id(table)}, ${json}::jsonb)) n${ou(conds)}`, "t"), voulu }
  }
  if (methode === "POST") {
    const noms = cols.map(id).join(", ")
    let conflit = ""
    if (/resolution=(merge|ignore)-duplicates/.test(prefer)) {
      const cle = (params.get("on_conflict")?.split(",") ?? schema.pks[table] ?? []).map(id).join(", ")
      conflit = ` on conflict (${cle}) ` + (prefer.includes("ignore-duplicates") ? "do nothing" : `do update set ${cols.map(c => `${id(c)} = excluded.${id(c)}`).join(", ")}`)
    }
    const insertion = cols.length
      ? `insert into public.${id(table)} as t (${noms}) select ${noms} from jsonb_populate_recordset(null::public.${id(table)}, ${json}::jsonb)${conflit}`
      : `insert into public.${id(table)} as t default values`
    return { sql: habiller(insertion, "t"), voulu }
  }
  throw new Error("méthode " + methode)
}

/** La requête SQL d'un appel `/rest/v1/rpc/<fonction>`. */
/** Une liste JSON devient un tableau Postgres si la fonction en attend un, comme chez PostgREST. */
const argument = (v, type) => Array.isArray(v) && type?.endsWith("[]")
  ? `array[${v.map(lit).join(", ")}]::${type}`
  : lit(v !== null && typeof v === "object" ? JSON.stringify(v) : v)

export function appelDe(schema, nom, args) {
  const f = schema.fonctions.find(x => x.nom === nom && Object.keys(args).every(a => (x.noms ?? []).includes(a)))
  if (!f) throw Object.assign(new Error(`Could not find the function public.${nom} in the schema cache`), { code: "PGRST202" })
  const passes = Object.entries(args).map(([c, v]) => `${id(c)} => ${argument(v, f.types[f.noms.indexOf(c)])}`).join(", ")
  const compose = f.genre === "c" || f.retour === "record"
  // `returns table (une_colonne)` : PostgREST rend `{ une_colonne: … }`, pas la valeur nue.
  const source = f.colonnes ? `(select * from public.${id(nom)}(${passes}))` : `public.${id(nom)}(${passes})`
  if (f.ensemble || compose) return { sql: `select to_jsonb(r) as j from ${source} r`, forme: f.ensemble ? "liste" : "une" }
  if (f.retour === "void") return { sql: `select null::jsonb as j from (select public.${id(nom)}(${passes})) r`, forme: "vide" }
  return { sql: `select to_jsonb(public.${id(nom)}(${passes})) as j`, forme: "une" }
}
