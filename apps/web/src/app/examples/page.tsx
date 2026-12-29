"use client"

// Exemples — refonte du 10 septembre.
//
// Cette page montrait six entreprises inventées (« Brasserie Le Moulin »,
// « Thomas Dupont · Dev ») avec des aperçus dessinés qui ne s'ouvraient sur rien :
// un visiteur venu voir à quoi ressemble une page QRowg repartait sans en avoir
// vu une seule, et le site affichait des clients qui n'existent pas.
//
// Désormais elle liste les MODÈLES RÉELS du produit (page-templates.ts, la même
// source que la galerie et l'éditeur), et chacun s'ouvre sur une vraie page rendue
// par le moteur public — /examples/<clé>.

import { PiedDeSiteCourt } from "@/components/PiedDeSiteCourt"
import { useMemo, useState } from "react"
import { ButtonLink } from "@/components/ui/Button"
import Link from "next/link"
import EnTeteSite from "@/components/EnTeteSite"
// Un seul catalogue de modèles, le même que la galerie et l'éditeur (vague 4, point 5, lot 2).
import { CATALOGUE_DES_MODELES as PAGE_TEMPLATES, MODELES_DE_GALERIE, modeleDeGalerie } from "../dashboard/templates/registreDesModeles"
import { SECTEURS_GALERIE, SECTEURS_PRINCIPAUX, appartientAuSecteur, compteParSecteur, secteursDuModele } from "../dashboard/templates/classementDesModeles"
import { creerUrl, creerUrlModele, SECTEUR_PAR_MODELE } from "../creer/entry"
import { Icone } from "@/components/ui/Icone"

const G = "#C9A84C"
const INK = "#F5F0E8"
const MUT = "var(--texte-discret)"
const BG = "#080808"

// v985 : la même grille de secteurs que la galerie (/creer), avec le même
// prédicat et les mêmes compteurs. /examples avait son propre regroupement
// (« Restauration 25 ») quand la galerie disait « Restaurant 24 · Bar 6 · Café 3 ».
const classable = (cle: string) => modeleDeGalerie(cle)
const COMPTES = compteParSecteur(MODELES_DE_GALERIE)
const GROUPES = SECTEURS_GALERIE.filter(s => s.id === "Tous" || (COMPTES[s.id] ?? 0) > 0)
const libelleDuSecteur = (cle: string) => {
  const m = classable(cle)
  const id = m ? secteursDuModele(m)[0] : undefined
  return SECTEURS_GALERIE.find(s => s.id === id)?.label ?? ""
}

/**
 * L'aperçu d'un modèle : sa VRAIE page, capturée.
 *
 * ── Ce que le lot v190 a remplacé ──────────────────────────────────────────
 *
 * C'était un dessin : une barre de titre, une pastille ronde, trois barres
 * grises de longueurs différentes et un rectangle doré. Les couleurs venaient
 * bien du thème du modèle — le commentaire disait « rien d'inventé » — mais la
 * MISE EN PAGE, elle, était inventée, et la même pour les trente-quatre.
 *
 * Un visiteur qui voit trente-quatre squelettes identiques n'apprend rien sur
 * les modèles, et lit ce qu'un squelette veut dire : « on n'avait pas de vraies
 * captures ».
 *
 * Or chaque modèle a déjà une page de démonstration réelle, à
 * `/examples/{clé}`. `scripts/apercus-modeles.mjs` les ouvre dans un navigateur
 * à 390 px, retire le bandeau de démonstration — qui appartient à la vitrine,
 * pas au modèle — et capture le haut de la page. 34 images, 702 Ko au total.
 *
 * L'image est décorative : la carte porte déjà le nom du modèle, son secteur et
 * sa description en texte. `alt=""` évite de faire lire deux fois la même chose
 * à un lecteur d'écran.
 */
function Vignette({ cle, theme }: { cle: string; theme: { bg: string } }) {
  return (
    <div style={{
      borderRadius: 9, overflow: "hidden", background: theme.bg,
      border: "1px solid rgba(255,255,255,0.07)",
    }}>
      <img
        src={`/apercus/${cle}.jpg`}
        alt=""
        width={390}
        height={264}
        loading="lazy"
        decoding="async"
        // La capture s'arrête au milieu d'un bloc : un fondu sur le dernier
        // cinquième rend la coupe volontaire plutôt qu'accidentelle.
        style={{ width: "100%", height: "auto", display: "block", maskImage: "linear-gradient(to bottom, #000 78%, transparent)", WebkitMaskImage: "linear-gradient(to bottom, #000 78%, transparent)" }}
      />
    </div>
  )
}

export default function ExamplesPage() {
  const [groupe, setGroupe] = useState("Tous")
  const [plusDeSecteurs, setPlusDeSecteurs] = useState(false)
  const nbEnPlus = GROUPES.filter(g => !SECTEURS_PRINCIPAUX.has(g.id)).length
  const liste = useMemo(
    () => groupe === "Tous" ? PAGE_TEMPLATES : PAGE_TEMPLATES.filter(t => { const m = classable(t.key); return !!m && appartientAuSecteur(m, groupe) }),
    [groupe],
  )

  return (
    <div style={{ background: BG, minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      <style>{`
        * { box-sizing:border-box; }
        body { background:${BG}; }
        .filter-btn { display:inline-flex; align-items:center; min-height:44px; padding:0 16px; border-radius:9px;
          font-size:13px; font-weight:600; cursor:pointer; font-family:inherit; white-space:nowrap;
          background:transparent; border:1px solid var(--line); color:var(--muted); transition:border-color .2s, color .2s, background .2s; }
        .filter-btn:hover { border-color:var(--line-strong); color:var(--ink); }
        .filter-btn[aria-pressed="true"] { background:var(--surface-2); border-color:var(--line-strong); color:var(--ink); box-shadow:inset 0 -2px 0 var(--accent); }
        .filter-btn:focus-visible { outline:2px solid rgba(201,168,76,0.6); outline-offset:3px; }
        .ex-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; max-width:1100px; margin:0 auto; }
        @media(max-width:900px){ .ex-grid { grid-template-columns:repeat(2,1fr); } }
        @media(max-width:600px){ .ex-grid { grid-template-columns:1fr; }
          /* v928 : au téléphone, les 13 métiers sur une rangée qui défile — sur plusieurs lignes,
             ils remplissaient tout l'écran avant le premier exemple. */
          .ex-filtres { flex-wrap:nowrap !important; justify-content:flex-start !important; overflow-x:auto; scrollbar-width:none; margin:0 -22px !important; padding:0 22px 4px; }
          .ex-filtres::-webkit-scrollbar { display:none; }
          .ex-sec.ex-sec-filtres { padding-bottom:18px !important; }
          .ex-filtres .filter-btn { flex-shrink:0; white-space:nowrap; } .ex-hero { padding:110px 22px 44px !important; } .ex-sec { padding:0 22px 56px !important; } .ex-fin { padding-left:22px !important; padding-right:22px !important; } }
        .ex-card { display:flex; flex-direction:column; gap:12px; padding:14px; border-radius:14px;
          background:var(--surface); border:1px solid var(--line); transition:border-color .2s, background .2s; }
        .ex-card:hover { border-color:var(--line-strong); background:var(--surface-2); }
        .ex-voir { display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:var(--cible-pouce); flex:1;
          border-radius:9px; background:var(--surface-2); border:1px solid var(--line-strong); color:var(--ink);
          font-size:13px; font-weight:600; text-decoration:none; }
        .ex-voir:hover { border-color:color-mix(in srgb, var(--accent) 50%, transparent); color:var(--accent); }
        .ex-utiliser { display:inline-flex; align-items:center; justify-content:center; min-height:var(--cible-pouce); padding:0 10px; flex:1;
          border-radius:9px; background:transparent; border:1px solid color-mix(in srgb, var(--accent) 55%, transparent); color:var(--accent); font-size:13px; font-weight:700; text-decoration:none; }
        /* 29 déc. : contour doré, comme sur /creer — jamais d'or plein répété dans une liste. */
        .ex-utiliser:hover { background:color-mix(in srgb, var(--accent) 10%, transparent); }
      `}</style>

      <EnTeteSite page="templates" />

      {/* Le contenu de la page : tout ce qui suit la navigation. La charpente de la page publiée, posée au lot
          v156, étendue ici aux pages qu'un inconnu atteint (lot v158). */}
      <main id="contenu" tabIndex={-1}>
        {/* Titre */}
        <section className="ex-hero" style={{ padding: "126px 48px 44px", textAlign: "center" }}>
          <div style={{ maxWidth: 720, margin: "0 auto" }}>
            <h1 style={{
              fontFamily: "var(--police-titre)", fontSize: "clamp(30px,3.8vw,52px)", color: INK,
              fontWeight: 700, lineHeight: 1.1, letterSpacing: "var(--approche-titre)", margin: "0 0 18px",
            }}>
              Modèles de pages
            </h1>
            <p style={{ color: MUT, fontSize: 17, lineHeight: 1.7, margin: "0 auto", maxWidth: 560 }}>
              Chaque modèle s'ouvre tel que vos clients le verront après avoir scanné le QR code. Choisissez-en un et remplacez le contenu par le vôtre.
            </p>
            <p style={{ color: "var(--faint)", fontSize: 13, margin: "14px 0 0" }}>
              {PAGE_TEMPLATES.length} modèles · contenus de démonstration
            </p>
          </div>
        </section>

        {/* Filtres */}
        <section className="ex-sec ex-sec-filtres" style={{ padding: "0 48px 20px" }}>
          <div role="group" aria-label="Filtrer par métier" className="ex-filtres" style={{
            display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", maxWidth: 1100, margin: "0 auto",
          }}>
            {GROUPES.filter(g => plusDeSecteurs || SECTEURS_PRINCIPAUX.has(g.id) || g.id === groupe).map(g => (
              <button key={g.id} type="button" className="filter-btn" aria-pressed={groupe === g.id} onClick={() => setGroupe(g.id)}>
                {g.label}
                {g.id !== "Tous" && <span style={{ marginLeft: 6, opacity: 0.6, fontVariantNumeric: "tabular-nums" }}>{COMPTES[g.id]}</span>}
              </button>
            ))}
            {nbEnPlus > 0 && <button type="button" aria-expanded={plusDeSecteurs} onClick={() => setPlusDeSecteurs(v => !v)} style={{ background: "none", border: "none", padding: "0 6px", minHeight: 36, color: "var(--muted)", fontSize: 14, fontWeight: 500, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3, flexShrink: 0 }}>{plusDeSecteurs ? "Moins de secteurs" : `Plus de secteurs (${nbEnPlus})`}</button>}
          </div>
        </section>

        {/* Grille */}
        <section className="ex-sec" style={{ padding: "0 48px 72px" }}>
          <div className="ex-grid">
            {liste.map(t => (
              <article key={t.key} className="ex-card" aria-labelledby={`ex-${t.key}`}>
                <Vignette cle={t.key} theme={t.theme as any} />
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Icone nom={t.emoji} taille={18} />
                  <div style={{ minWidth: 0 }}>
                    <h2 id={`ex-${t.key}`} style={{ color: INK, fontSize: 15, fontWeight: 700, margin: 0, lineHeight: 1.25 }}>{t.label}</h2>
                    <p style={{ color: "var(--faint)", fontSize: 12, margin: "2px 0 0" }}>{libelleDuSecteur(t.key)}</p>
                  </div>
                </div>
                <p style={{ color: MUT, fontSize: 13, lineHeight: 1.55, margin: 0, flex: 1 }}>{t.desc.split(" — ")[0]}</p>
                <div style={{ display: "flex", gap: 8 }}>
                  <Link href={`/examples/${t.key}`} className="ex-voir">Aperçu</Link>
                  <Link href={creerUrlModele(t.key, SECTEUR_PAR_MODELE[t.key])} className="ex-utiliser">Utiliser ce modèle</Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Fin */}
        <section className="ex-fin" style={{ padding: "0 48px 88px", textAlign: "center" }}>
          <div style={{
            maxWidth: 620, margin: "0 auto", background: "var(--surface)",
            border: "1px solid var(--line-strong)", borderRadius: 18, padding: "36px 32px",
          }}>
            <h2 style={{ fontFamily: "var(--police-titre)", fontSize: "clamp(22px,2.6vw,32px)", color: INK, fontWeight: 700, margin: "0 0 12px", lineHeight: 1.2 }}>
              Partez d'un modèle
            </h2>
            <p style={{ color: MUT, fontSize: 15, lineHeight: 1.7, margin: "0 0 24px" }}>
              Remplacez les textes et les photos, puis publiez. Le QR code se génère avec la page.
            </p>
            <ButtonLink href={creerUrl()} className="cta-souple">Composer ma page <span aria-hidden="true">→</span></ButtonLink>
          </div>
        </section>
      </main>
      {/* v982 : la page finissait sur du noir, sans retour ni contact. */}
      <PiedDeSiteCourt liens={[{ href: "/", libelle: "Accueil" }, { href: "/features", libelle: "Fonctionnalités" }, { href: "/upgrade", libelle: "Tarifs" }, { href: "/contact", libelle: "Contact" }]} />
    </div>
  )
}
