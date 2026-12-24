"use client"

// Un geste secondaire écrit comme un lien (« Me le rappeler », « Changer »,
// « Je n'utilise pas ce visuel »…). Le quatrième niveau de la famille de boutons du
// produit (`.da-btn-link`), avec une cible tactile de 44 px : l'éditeur en
// portait une dizaine faits main, de 28 à 32 px (finition, v528).

import type { ButtonHTMLAttributes } from "react"

export function LienGeste({ discret = false, attente = false, style, className, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { /** Un choix rare : gris, sans gras. */ discret?: boolean; /** G5 : le geste est parti, la réponse n'est pas revenue — désactivé, annoncé, points de suspension. */ attente?: boolean }) {
  if (attente) p = { ...p, disabled: true, "aria-busy": true }
  return (
    <button type="button" className={`da-btn-link${className ? " " + className : ""}`} data-lien-geste
      style={{ minHeight: 44, minWidth: 44, padding: "0 2px", fontSize: 13, justifyContent: "center", textDecoration: "underline", textUnderlineOffset: 3, ...(discret ? { color: "var(--muted)", fontWeight: 400 } : {}), ...(p.disabled ? { opacity: 0.5, cursor: "not-allowed" } : {}), ...style }} {...p}>{children}{attente && "…"}</button>
  )
}
