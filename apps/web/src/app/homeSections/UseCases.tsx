"use client"

import { ArrowRight } from "lucide-react"
import { useState } from "react"
import { ButtonLink } from "@/components/ui/Button"
import { useInView } from "../homeUi"
import { Icone } from "@/components/ui/Icone"
import { creerUrl, creerUrlModele } from "../creer/entry"

// Audit du 14 novembre 2026 (D) : « Composer ma page restaurant » menait à
// /creer, filtre « Tous », Freelance en tête. Chaque cas d'usage passe
// désormais par l'usage SEO équivalent : même secteur, même modèle présélectionné.
// Audit D2 : un cas d'usage qui énumère des blocs ouvre le modèle qui les CONTIENT
// (vérifié par casDUsage.test) — pas une galerie où la promesse se perd.
// 1er janv. 2027 (plan d'affaires) : six mois pour les bars et les restaurants seulement.
// Les six métiers d'avant (indépendant, créateur, immobilier, événement…) sont partis :
// l'accueil ne montre plus que le secteur visé, chaque cas ouvre le modèle qui tient sa démo.
export const MODELE_DU_CAS: Record<string, string> = { restaurant: "resto_bistrot", bar: "resto_pub", fastfood: "resto_fastfood" }

/** Ce que la démo annonce → le type de bloc du modèle qui le tient. */
export const BLOC_DE_LA_DEMO: Record<string, string> = {
  "Carte des plats": "menu_section", "Réservations": "table_booking", "Avis Google": "google_review",
  "Avis clients": "testimonials", "Réseaux sociaux": "social_links", "Horaires": "opening_hours", "Itinéraire": "google_maps_embed",
  "Carte des boissons": "carte_boissons", "Happy hour": "happy_hour", "Wi-Fi": "wifi",
  "Carte illustrée": "carte_illustree", "Annonce du jour": "announcement", "Bouton de commande": "cta_button",
}

export const USAGE_DU_CAS: Record<string, string> = {
  restaurant: "restaurant", bar: "bar", fastfood: "food-truck",
}

const USE_CASES = [
  {
    id: "restaurant",
    icon: "restaurant",
    label: "Restaurant",
    title: "Votre carte, vos réservations et vos avis sur une page.",
    desc: "Vos clients scannent, consultent votre menu à jour, réservent et laissent un avis.",
    blocks: [
      { icon:"menu", label:"Carte des plats",   note:"Mise à jour sans réimprimer" },
      { icon:"reservation", label:"Réservations",      note:"Lien direct vers votre système" },
      { icon:"avis", label:"Avis Google",        note:"Un bouton pour en laisser un" },
      { icon:"lien", label:"Réseaux sociaux",   note:"Instagram, Facebook en un geste" },
      { icon:"horaires", label:"Horaires",          note:"Modifiables à tout moment" },
      { icon:"lieu", label:"Itinéraire",         note:"Google Maps intégré" },
    ],
    cta: "Composer ma page restaurant",
  },
  {
    id: "bar",
    icon: "bar",
    label: "Bar",
    title: "La carte des boissons, l'happy hour et le Wi-Fi au même endroit.",
    desc: "Le QR de la table ouvre votre carte à jour. Vous changez un prix ou l'heure de l'happy hour, c'est fait partout.",
    blocks: [
      { icon:"menu", label:"Carte des boissons", note:"Prix modifiables à tout moment" },
      { icon:"promotion", label:"Happy hour",      note:"« En cours » s'affiche tout seul" },
      { icon:"wifi", label:"Wi-Fi",               note:"Le code, sans le demander au comptoir" },
      { icon:"horaires", label:"Horaires",        note:"Fermetures exceptionnelles comprises" },
      { icon:"lien", label:"Réseaux sociaux",     note:"Instagram, Facebook en un geste" },
      { icon:"lieu", label:"Itinéraire",          note:"Google Maps intégré" },
    ],
    cta: "Composer ma page bar",
  },
  {
    id: "fastfood",
    icon: "fastfood",
    label: "Fast-food",
    title: "Une carte en photos qui donne faim, et la commande à un geste.",
    desc: "Vos menus avec leurs photos et leurs prix, l'offre du jour en haut, le bouton pour commander.",
    blocks: [
      { icon:"menu", label:"Carte illustrée",     note:"Photos, prix, badges" },
      { icon:"annonce", label:"Annonce du jour",  note:"Le menu du moment en tête" },
      { icon:"livraison", label:"Bouton de commande", note:"Vers votre lien de commande" },
      { icon:"horaires", label:"Horaires",        note:"Ouvert ou fermé, en direct" },
      { icon:"lien", label:"Réseaux sociaux",     note:"Instagram, TikTok en un geste" },
      { icon:"lieu", label:"Itinéraire",          note:"Google Maps intégré" },
    ],
    cta: "Composer ma page fast-food",
  },
] as const

export function UseCasesSection() {
  const { ref, visible } = useInView(0.06)
  const [active, setActive] = useState(0)
  const uc = USE_CASES[active]

  return (
    <section id="examples" ref={ref} aria-labelledby="uc-title"
      style={{ padding: "var(--rythme-section) var(--gouttiere)", position: "relative", zIndex: 1 }}>
      <style>{`
        .uc-tabs  { display:flex; gap:8px; flex-wrap:wrap; justify-content:center; }
        .uc-tab   { display:flex; align-items:center; gap:7px; padding:0 18px; min-height:var(--cible-pouce); border-radius:999px;
                    cursor:pointer; border:1px solid; transition:all 0.2s ease; font-size:13px; font-weight:500;
                    background:transparent; white-space:nowrap; }
        .uc-tab:focus-visible{ outline:2px solid rgba(201,168,76,0.6); outline-offset:3px; border-radius:999px; }
        .uc-blocks{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); column-gap:28px; }
        @media(max-width:640px){
          .uc-tabs { gap:8px!important; }
          .uc-tab  { padding:0 14px!important; font-size:13px!important; }
          
        }
        @keyframes ucFade{ from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* Header */}
      <div style={{
        maxWidth: "var(--largeur-page)", margin: "0 auto 36px", textAlign: "center",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.6s ease, transform 0.6s ease",
      }}>
        <h2 id="uc-title" style={{
          fontFamily: "var(--police-titre)",
          fontSize: "clamp(28px, 3.4vw, 44px)",
          color: "#F5F0E8", fontWeight: 700,
          margin: "0 auto 16px", lineHeight: 1.1,
          maxWidth: "var(--mesure-titre)", letterSpacing: "var(--approche-titre)",
        }}>
          Fait pour les bars et les restaurants
        </h2>
        <p style={{ color: "var(--texte-discret)", fontSize: 16,
          maxWidth: "var(--mesure-texte)", margin: "0 auto", lineHeight: 1.65 }}>
          Partez d'une page déjà construite pour votre établissement.
        </p>
      </div>

      <div style={{ maxWidth: "var(--largeur-page)", margin: "0 auto" }}>

        {/* Tabs */}
        <div className="uc-tabs" style={{
          marginBottom: 28,
          opacity: visible ? 1 : 0,
          transition: "opacity 0.6s ease 0.15s",
        }}>
          {USE_CASES.map((uc_item, i) => (
            <button
              key={uc_item.id}
              onClick={() => setActive(i)}
              aria-pressed={active === i}
              aria-label={uc_item.label}
              className="uc-tab"
              style={{
                color: active === i ? "var(--ink)" : "rgba(245,240,232,0.65)",
                // L'onglet, la carte et son étiquette appartiennent au PRODUIT.
                // Ils prenaient la couleur du métier sélectionné : orange pour
                // Restaurant, violet pour Artiste, rose pour Événement… Six
                // teintes étrangères à la charte, et le site changeait d'identité
                // à chaque clic. La maquette du téléphone, elle, GARDE la couleur
                // du métier : c'est l'aperçu de SA page, et c'est vrai.
                borderColor: active === i ? "var(--line-strong)" : "rgba(255,255,255,0.1)",
                background: active === i
                  ? "var(--surface-2)"
                  : "rgba(255,255,255,0.02)",
                boxShadow: "none",
                fontFamily: "inherit",
              }}
            >
              <Icone nom={uc_item.icon} taille={16} />
              {uc_item.label}
            </button>
          ))}
        </div>

        {/* Contenu actif */}
        <div key={uc.id} style={{
          display: "grid", gridTemplateColumns: "1fr 1.8fr", gap: 40,
          // Lot v196. Mesuré à 1280 et 1440 px : colonne gauche 466 px, colonne
          // droite 221 px. `alignItems: "start"` laissait donc **245 px de vide**
          // sous la grille des blocs, au milieu de la section, sur toutes les
          // largeurs de bureau. Centrée, la colonne courte se lit comme un choix ;
          // collée en haut, elle se lit comme un trou.
          alignItems: "center",
          animation: "ucFade 0.35s ease",
        }} className="uc-content">
          {/* Une colonne : la carte de gauche ne colle plus. Restée « sticky », elle
              glissait par-dessus la liste des blocs au défilement (26 déc., 390 px). */}
          <style>{`@media(max-width:800px){.uc-content{grid-template-columns:1fr!important;}.uc-info{position:static!important;}.uc-blocks{grid-template-columns:1fr!important;}}`}</style>

          {/* Info gauche */}
          <div className="uc-info" style={{
            background: "rgba(255,255,255,0.018)",
            border: "1px solid var(--line-strong)",
            borderRadius: 16, padding: "22px 22px",
            position: "sticky", top: 88,
          }}>
            {/* Header card */}
            {/* L'icône du métier est déjà dans l'onglet choisi : plus de carré qui la répète. */}
            <div style={{ marginBottom: 16 }}>
              <div>
                <h3 style={{ color: "#F5F0E8", fontSize: 16, fontWeight: 700,
                  margin: 0, lineHeight: 1.3 }}>{uc.title}</h3>
              </div>
            </div>

            <p style={{ color: "var(--texte-discret)", fontSize: 14,
              lineHeight: 1.65, marginBottom: 16 }}>{uc.desc}</p>

            <div style={{ height: 1, marginBottom: 16, background: "var(--line)" }} />

            <ButtonLink href={MODELE_DU_CAS[uc.id] ? creerUrlModele(MODELE_DU_CAS[uc.id], uc.label) : creerUrl(USAGE_DU_CAS[uc.id])} size="sm" variant="secondary" fullWidth rightIcon={<ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" className="da-ic da-ic-arrow" />}>{uc.cta}</ButtonLink>
          </div>

          {/* Grille de blocs droite */}
          <div>
            <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 16 }}>
              Blocs inclus dans ce modèle
            </p>
            <div className="uc-blocks">
              {/* 1er janv. 2027 : six petites cartes encadrées, chacune son icône en tête,
                  lisaient comme un gabarit ; une liste à filets, lue d'un coup d'œil. */}
              {uc.blocks.map((block, i) => (
                <div key={block.label} style={{
                  borderTop: "1px solid var(--line)", padding: "12px 0",
                  display: "flex", alignItems: "flex-start", gap: 12,
                  animationDelay: i * 0.04 + "s",
                  animation: "ucFade 0.35s ease both",
                }}>
                  <span aria-hidden="true" style={{ flexShrink: 0, marginTop: 2, color: "var(--muted)", display: "inline-flex" }}><Icone nom={block.icon} taille={16} couleur="var(--muted)" /></span>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ color: "#F5F0E8", fontSize: 14, fontWeight: 600, margin: 0 }}>{block.label}</p>
                    <p style={{ color: "var(--muted)", fontSize: 13, margin: "2px 0 0", lineHeight: 1.45 }}>{block.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}

// ── FAQ section ───────────────────────────────────────────────────────────────
