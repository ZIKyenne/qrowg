// jeton.ts — le jeton d'un compte relié, chiffré avant d'être écrit (v543).
//
// Le jeton d'Instagram donne le droit de publier au nom du commerce : c'est un
// MOYEN D'ACCÈS. Il n'entre en base que chiffré (AES-256-GCM, vecteur neuf à
// chaque écriture), avec une clé dérivée du secret du Studio — jamais le secret
// lui-même, pour qu'une fuite de la clé ne signe pas les liens du Studio.
// Le compte est lié au chiffré (donnée associée) : un jeton recopié sur la
// ligne d'un autre compte ne se déchiffre pas.
// Sans secret, on refuse : rien n'est jamais écrit en clair.

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto"

const VERSION = "v1"
const cle = (secret: string) => createHash("sha256").update(`studio-jeton:${secret}`).digest()

export function chiffrerLeJeton(jeton: string, compte: string, secret: string): string | null {
  if (!secret || !jeton || !compte) return null
  const iv = randomBytes(12)
  const c = createCipheriv("aes-256-gcm", cle(secret), iv)
  c.setAAD(Buffer.from(compte))
  const corps = Buffer.concat([c.update(jeton, "utf8"), c.final()])
  return [VERSION, iv.toString("base64url"), c.getAuthTag().toString("base64url"), corps.toString("base64url")].join(".")
}

/** Le jeton en clair, ou null au moindre doute (secret changé, ligne altérée, autre compte). */
export function dechiffrerLeJeton(chiffre: string | null | undefined, compte: string, secret: string): string | null {
  if (!secret || !chiffre || !compte) return null
  const [v, iv, marque, corps] = chiffre.split(".")
  if (v !== VERSION || !iv || !marque || !corps) return null
  try {
    const d = createDecipheriv("aes-256-gcm", cle(secret), Buffer.from(iv, "base64url"))
    d.setAAD(Buffer.from(compte))
    d.setAuthTag(Buffer.from(marque, "base64url"))
    return Buffer.concat([d.update(Buffer.from(corps, "base64url")), d.final()]).toString("utf8") || null
  } catch {
    return null
  }
}
