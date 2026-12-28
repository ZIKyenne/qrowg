"use client"

import { promesseMesure, detailMesure, limiteMesure } from "@/lib/ceQueMesureLeProduit"
import { useInView } from "../homeUi"
import { Icone } from "@/components/ui/Icone"

// Revue interne du 9 septembre : « Comment ça marche » (6 étapes) et « Tout ce
// qu'il faut pour convertir » (6 cartes) se recouvraient. 28 décembre : le
// sommaire numéroté 01–06 redisait les six cartes juste dessous, et chaque carte
// finissait par le même lien « Comment ça marche → » ouvrant une fenêtre. Il
// reste six cartes, lues d'un coup d'œil, sans rien à ouvrir.

const FEATURES = [
  {
    icon: "rapide",
    tag: "Éditeur simple",
    title: "Créez votre page sans rien coder",
    desc: "Un éditeur en glisser-déposer, des blocs prêts à l'emploi : votre page est en ligne en 5 minutes.",
    detail: {
      role: "Un éditeur visuel où vous assemblez votre page en glissant des blocs (titre, photo, liens, boutons) — aucune ligne de code.",
      example: "Un coach ajoute sa photo, ses tarifs et un bouton « Réserver » en quelques clics, depuis son téléphone.",
      benefit: "Vous êtes autonome : plus besoin d'un développeur ni d'attendre des semaines pour publier.",
    },
  },
  {
    icon: "dynamique",
    tag: "QR dynamique",
    title: "Un QR code que vous modifiez à volonté",
    desc: "Changez la destination, le contenu et les liens quand vous voulez — sans jamais réimprimer votre QR code.",
    detail: {
      role: "Le QR code pointe vers votre page QRowg. Vous modifiez la page, le QR code imprimé reste valable.",
      example: "Un restaurant imprime le QR sur ses tables une seule fois, puis change son menu chaque semaine.",
      benefit: "Vous économisez les réimpressions et vous corrigez une erreur en 30 secondes.",
    },
  },
  {
    icon: "statistiques",
    tag: "Statistiques",
    // Q20 — « Sachez exactement qui scanne » promettait une identité que le
    // produit ne connaît pas : il mesure des tendances agrégées. Le titre et le
    // détail viennent maintenant de lib/ceQueMesureLeProduit.
    title: promesseMesure(),
    desc: `${detailMesure()}, en temps réel. Vous pilotez vos résultats.`,
    detail: {
      role: `Un tableau de bord qui mesure les scans, les vues, les appareils et d'où viennent vos visiteurs. ${limiteMesure()}`,
      example: "Un commerce voit que 70 % des scans viennent de sa vitrine le week-end, et adapte ses promos.",
      benefit: "Vous prenez des décisions sur des chiffres réels, pas au feeling.",
    },
  },
  {
    icon: "cible",
    tag: "Conversion",
    title: "Transformez vos visiteurs en clients",
    desc: "Boutons WhatsApp, réservation, paiement, formulaire de contact… toutes vos actions au même endroit.",
    detail: {
      role: "Des boutons d'action prêts à l'emploi : appel, WhatsApp, réservation, paiement, formulaire de contact.",
      example: "Un artisan place un bouton « Demander un devis » qui ouvre directement WhatsApp.",
      benefit: "Chaque visite a une chance de devenir un contact ou une vente.",
    },
  },
  {
    icon: "creatif",
    tag: "Modèles",
    title: "Démarrez avec un modèle fait pour votre métier",
    desc: "Restaurant, indépendant, coach, artiste, immobilier, commerce : un modèle adapté à votre activité.",
    detail: {
      role: "Des modèles déjà conçus par métier, qu'il suffit de personnaliser avec vos informations.",
      example: "Une agence immobilière part du modèle « fiche de bien » et publie une annonce en 5 minutes.",
      benefit: "Vous ne partez jamais d'une page blanche et le résultat est pro dès le départ.",
    },
  },
  {
    icon: "entreprise",
    tag: "Marque professionnelle",
    title: "Affichez votre propre marque",
    desc: "Votre domaine personnalisé, sans mention QRowg, avec un design premium. Une image irréprochable.",
    detail: {
      role: "Votre page sur votre propre nom de domaine, sans aucune mention QRowg.",
      example: "Un cabinet utilise carte.soncabinet.fr : ses clients ne voient que sa marque.",
      benefit: "Une image 100 % professionnelle qui inspire confiance et crédibilité.",
    },
  },
] as const

export function FeaturesSection() {
  const { ref, visible } = useInView(0.06)
  return (
    <section
      id="features"
      ref={ref}
      aria-labelledby="features-title"
      style={{ padding: "var(--rythme-section) var(--gouttiere)", position: "relative", zIndex: 1 }}
    >
      <style>{`
        .feat-grid { max-width:1140px; margin:0 auto; display:grid; grid-template-columns:repeat(3,1fr); gap:16px; }
        /* Lot v196 — les cartes d'une rangée ne partageaient aucune ligne.
           « Démarrez avec un modèle fait pour votre métier » tient sur deux
           lignes, ses deux voisines sur une : le paragraphe commençait donc
           plus bas dans cette carte que dans les autres. Le lien du bas était
           déjà rattrapé par margin-top:auto ; le milieu de la carte, non.
           La règle subgrid fait partager les quatre rangées (icône · titre ·
           texte · lien) à toutes les cartes d'une même ligne. Repli en colonne
           flex pour les navigateurs qui ne la connaissent pas : on retrouve
           alors l'ancien comportement, jamais une carte cassée. */
        .feat-card { display:grid; grid-template-rows:subgrid; grid-row:span 3; gap:12px; }
        @supports not (grid-template-rows: subgrid) {
          .feat-card { display:flex; flex-direction:column; gap:12px; }
        }
        @media (max-width: 900px) { .feat-grid { grid-template-columns:repeat(2,1fr); } }
        @media (max-width: 580px) {
          .feat-grid { grid-template-columns:1fr; }
        }
      `}</style>

      {/* En-tête */}
      <div style={{
        maxWidth: "var(--largeur-page)", margin: "0 auto 36px", textAlign: "center",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.6s ease, transform 0.6s ease",
      }}>
        <h2 id="features-title" style={{
          fontFamily: "var(--police-titre)",
          fontSize: "clamp(28px, 3.4vw, 44px)",
          color: "#F5F0E8", fontWeight: 700, margin: "0 auto",
          lineHeight: 1.1, maxWidth: "var(--mesure-titre)", letterSpacing: "var(--approche-titre)",
        }}>
          Ce que QRowg fait pour vous
        </h2>
      </div>

      {/* Les 6 cartes, toutes de la même taille, à plat */}
      <div className="feat-grid">
        {FEATURES.map((f, i) => {
          return (
            <div
              key={f.tag}
              className="feat-card"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--line)",
                borderRadius: 14,
                padding: "22px 22px 24px",
                position: "relative",
                transform: visible ? "translateY(0)" : "translateY(20px)",
                opacity: visible ? 1 : 0,
                transition: `opacity 0.5s ease ${i * 60}ms, transform 0.5s ease ${i * 60}ms`,
              }}
            >
              
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                  background: "rgba(255,255,255,0.05)", border: "1px solid var(--line)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
                }} aria-hidden><Icone nom={f.icon} taille={20} couleur="var(--accent)" /></div>
                {/* L'étiquette « ÉDITEUR SIMPLE » a été retirée au lot v189 : elle
                    répétait le titre juste en dessous (« Créez votre page sans rien
                    coder »). Deux titres par carte, six fois de suite, c'est ce qui
                    fait lire une grille comme un gabarit. L'icône et le titre
                    suffisent. Le champ `tag` reste : la fenêtre explicative s'en sert
                    comme surtitre, là où il n'y a pas de doublon. */}
              </div>
              <h3 style={{ color: "#F5F0E8", fontSize: 16, fontWeight: 700, margin: 0, lineHeight: 1.3, textWrap: "balance" as const }}>{f.title}</h3>
              <p style={{ color: "var(--muted)", fontSize: 14, margin: 0, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          )
        })}
      </div>

    </section>
  )
}
