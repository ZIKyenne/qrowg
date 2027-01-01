"use client"

import { ButtonLink } from "@/components/ui/Button"

// Le 404 des pages publiées — et, en pratique, le SEUL 404 que le site montre :
// le segment [slug] attrape toutes les adresses d'un seul niveau, donc le grand
// not-found de la racine ne sert que pour /a/b/c.
//
// Qui arrive ici : quelqu'un qui vient de scanner un QR dont la page a été
// dépubliée — un client debout devant une vitrine, téléphone à la main. On lui
// dit ce qui se passe, sans lui vendre quoi que ce soit. La proposition de
// composer une page est reléguée en bas, en petit, pour le cas (fréquent) où la
// personne est le commerçant lui-même qui teste son propre QR.
export default function NotFound() {
  return (
    <main style={{ minHeight: "100dvh", background: "#080808", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "DM Sans, sans-serif", padding: 24 }}>
      {/* 30 déc. : plus de « 404 » doré de 80 px — ce chiffre ne dit rien à un client qui
          vient de scanner ; il reste en petit, pour qui le cherche (comme app/not-found). */}
      <p style={{ color: "var(--muted)", fontSize: 14, fontWeight: 600, margin: "0 0 12px" }}>Erreur 404</p>
      <p style={{ color: "#F5F0E8", fontSize: 20, fontWeight: 600, margin: "0 0 8px" }}>Page introuvable</p>
      <p style={{ color: "#A8A190", fontSize: 14, margin: "0 0 28px", textAlign: "center", maxWidth: 340, lineHeight: 1.55 }}>
        Cette page n&apos;existe pas ou n&apos;est plus publiée. Si vous venez de scanner un QR code, elle a peut-être été mise en pause ou retirée.
      </p>
      <ButtonLink href="/">Retour à l&apos;accueil</ButtonLink>
      <p style={{ color: "#8A8478", fontSize: 12.5, margin: "26px 0 0", textAlign: "center", lineHeight: 1.5 }}>
        C&apos;est votre page ?{" "}
        <a href="/auth/login" style={{ color: "#A8A190", textDecoration: "underline" }}>Connectez-vous pour la republier</a>
      </p>
      <p style={{ fontSize: 12.5, margin: "12px 0 0", textAlign: "center", lineHeight: 1.5 }}>
        <a href="/creer" style={{ color: "#A8A190", textDecoration: "underline" }}>Composer votre propre page</a>
      </p>
    </main>
  )
}
