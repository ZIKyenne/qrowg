"use client"
import Link from "next/link"
import { ButtonLink } from "@/components/ui/Button"
import EnTeteSite from "@/components/EnTeteSite"

import { creerUrl } from "./creer/entry"

// Page introuvable (28 décembre).
//
// Avant : un QR lumineux qui flottait, une pastille « 404 » orange, des liens
// précédés d'étoiles « ✦ », un en-tête à part avec un autre logo, et un
// tutoiement (« ton prochain QRowg ») que le reste du site n'emploie pas.
// Maintenant : l'en-tête du site, une phrase qui dit ce qui s'est passé, deux
// sorties, et les quatre liens utiles.

const INK = "#F5F0E8"
const MUT = "var(--texte-discret)"

export default function NotFound() {
  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <EnTeteSite page="autre" />
      <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "64px 24px" }}>
        <div style={{ maxWidth: 520, width: "100%", textAlign: "center" }}>
          <p style={{ color: MUT, fontSize: 14, fontWeight: 600, margin: "0 0 12px" }}>Erreur 404</p>
          <h1 style={{
            fontFamily: "var(--police-titre)", fontSize: "clamp(28px, 5vw, 44px)",
            color: INK, fontWeight: 700, lineHeight: 1.15, letterSpacing: "var(--approche-titre)", margin: "0 0 14px",
          }}>
            Cette page n'existe pas.
          </h1>
          <p style={{ color: MUT, fontSize: 16, lineHeight: 1.6, margin: "0 auto 32px", maxWidth: 420 }}>
            L'adresse est peut-être mal saisie, ou la page a été retirée.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 40 }}>
            <ButtonLink href="/" variant="secondary">Retour à l'accueil</ButtonLink>
            <ButtonLink href={creerUrl()}>Composer ma page</ButtonLink>
          </div>
          <nav aria-label="Liens utiles" style={{ display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap" }}>
            {[
              ["Fonctionnalités", "/features"],
              ["Modèles", "/examples"],
              ["Tarifs", "/#pricing"],
              ["Contact", "/contact"],
            ].map(([label, href]) => (
              <Link key={href} href={href} style={{ color: MUT, fontSize: 14, textDecoration: "underline", textUnderlineOffset: 3, minHeight: 44, display: "inline-flex", alignItems: "center" }}>{label}</Link>
            ))}
          </nav>
        </div>
      </main>
    </div>
  )
}
