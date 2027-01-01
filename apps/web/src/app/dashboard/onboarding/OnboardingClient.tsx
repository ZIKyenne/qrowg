"use client"

// Onboarding par objectif — wizard 2 étapes : objectif → secteur (facultatif) → génération.
// On génère une page pré-remplie (blocs + CTA) + un QR + un objectif de conversion, puis on
// atterrit dans le builder. Réutilise POST /api/templates/use + POST /api/goals (aucune migration).
import { useState, useEffect } from "react"
import { messageDeRoute } from "@/lib/messageDeRoute"
import { messageApresCreation, qrVisitable } from "@/lib/qrEnBrouillon"
import { useToast } from "@/components/Toast"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ArrowRight, UtensilsCrossed, CalendarDays, Star, Megaphone, Phone, Mail, Link2, ShoppingBag, Image as ImageIcon, Martini, Scissors, Hammer, Brush, Briefcase, Circle } from "lucide-react"
import type { LucideIcon } from "lucide-react"

// 28 décembre : les cartes portaient des émojis (🍽️ 📅 ⭐…), qui rendaient
// l'écran enfantin et différent sur chaque téléphone. Une icône au trait, de la
// même famille que le reste de l'application, à la place.
const ICONE_DU_CHOIX: Record<string, LucideIcon> = {
  menu: UtensilsCrossed, reservation: CalendarDays, avis: Star, evenement: Megaphone, appels: Phone,
  contact: Mail, reseaux: Link2, vente: ShoppingBag, portfolio: ImageIcon,
  restaurant: UtensilsCrossed, bar: Martini, beaute: Scissors, commerce: ShoppingBag, artisan: Hammer,
  createur: Brush, pro: Briefcase,
}
function IconeDuChoix({ cle, taille }: { cle: string; taille: number }) {
  const I = ICONE_DU_CHOIX[cle] ?? Circle
  return <I size={taille} strokeWidth={1.75} aria-hidden="true" />
}
import { OBJECTIVES, composeRecipe, secteursPour, type Objective, type Sector } from "./objectives"
import { propsAnnonce } from "@/lib/annonceAuLecteur"
import { Input } from "@/components/ui/Input"
import { limite } from "@/lib/limitesDeSaisie"
import CarteALaCreation from "@/components/CarteALaCreation"
import { avecLaCarteCollee, produitsDExemple, type SectionLue } from "../builder/shared-renderer/models/lectureDeCarte"
import { menuSectionViewModel } from "../builder/shared-renderer/models/menuSection"
import { menuTabsViewModel } from "../builder/shared-renderer/models/menuTabs"
import { aUneCarte } from "../builder/shared-renderer/models/epuises"

const G = "var(--accent)"
const INK = "var(--ink)"
const MUT = "#A8A190"
const MENU = OBJECTIVES.find(o => o.key === "menu")

export default function OnboardingClient() {
  const router = useRouter()
  const toast = useToast()
  const [chosen, setChosen] = useState<Objective | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  // « Vous avez déjà une carte ? » : collée ici, elle remplace les produits d'exemple.
  const [carte, setCarte] = useState<SectionLue[] | null>(null)
  // U3 (23 nov.) : le nom du commerce vient du commerçant, jamais du secteur.
  const [nom, setNom] = useState("")

  // Pré-sélection d'objectif via ?objectif=<clé> (deep-link depuis une page SEO).
  // Saute directement à l'étape 2 (secteur) si la clé correspond à un objectif connu.
  useEffect(() => {
    const key = new URLSearchParams(window.location.search).get("objectif")
    if (!key) return
    const match = OBJECTIVES.find(o => o.key === key)
    if (match) setChosen(match)
  }, [])

  async function generate(o: Objective, s?: Sector) {
    if (busy) return
    setBusy(true); setErr(null)
    const recette = composeRecipe(o, s, nom)
    const { templateName, goal, theme } = recette
    const blocks = avecLaCarteCollee(recette.blocks, carte)
    try {
      const res = await fetch("/api/templates/use", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: `goal_${o.key}${s ? "_" + s.key : ""}`, templateName, theme, blocks }),
      })
      const d = await res.json().catch(() => ({} as any))
      if (!res.ok || !d.pageId) { setErr(messageDeRoute(res.status, d, "Création impossible pour le moment.")); setBusy(false); return }
      // L'écran promet « Page + blocs + QR + objectif ». Quand le quota de QR
      // actifs est atteint, le QR arrive en brouillon : on le dit (lot v98).
      if (!qrVisitable(d)) toast.info(messageApresCreation(d))
      if (goal) {
        fetch("/api/goals", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: goal.name, goal_type: goal.goal_type, target_match: goal.target_match, page_id: d.pageId }),
        }).catch(() => {})
      }
      // Une page à carte s'ouvre sur Ma carte : on y remplit ses produits au
      // téléphone, l'éditeur reste à un toucher pour le reste.
      router.push(aUneCarte(blocks) ? `/dashboard/pages/${d.pageId}/carte` : `/dashboard/builder/${d.pageId}`)
    } catch {
      setErr(messageDeRoute(0, null)); setBusy(false)
    }
  }

  const tile: React.CSSProperties = {
    position: "relative", textAlign: "left", background: "rgba(255,255,255,0.025)",
    border: "1px solid var(--line)", borderRadius: 18, padding: "20px 20px 18px",
    cursor: "pointer", transition: "transform .15s var(--mo-ease-spring), border-color .15s, background .15s",
    display: "flex", flexDirection: "column", gap: 8,
  }
  const hoverIn = (e: React.MouseEvent) => { if (busy) return; const el = e.currentTarget as HTMLElement; el.style.borderColor = "var(--line-strong)"; el.style.background = "var(--surface-2)" }
  const hoverOut = (e: React.MouseEvent) => { const el = e.currentTarget as HTMLElement; el.style.transform = "none"; el.style.borderColor = "var(--line)"; el.style.background = "rgba(255,255,255,0.025)" }

  return (
    <div style={{ position: "relative", minHeight: "100dvh", padding: "0 22px 60px", overflowX: "hidden" }}>

      {busy && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(8,8,8,0.72)", backdropFilter: "blur(4px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
          <div style={{ width: 30, height: 30, border: "3px solid color-mix(in srgb, var(--accent) 25%, transparent)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "mo-spin 0.8s linear infinite" }} />
          <p style={{ color: INK, fontSize: 15, fontWeight: 700, margin: 0 }}>Création de votre page…</p>
          <p style={{ color: MUT, fontSize: 13, margin: 0 }}>Page + blocs + QR + objectif</p>
        </div>
      )}

      <div style={{ position: "relative", zIndex: 1, maxWidth: 900, margin: "0 auto" }}>
        <div style={{ paddingTop: 26, marginBottom: 6 }}>
          {chosen ? (
            <button type="button" onClick={() => { if (!busy) setChosen(null) }} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: MUT, background: "none", border: "none", cursor: "pointer", fontSize: 13, minHeight: 44, padding: "0 6px", marginLeft: -6 }}>
              <ArrowLeft size={16} /> Changer d'objectif
            </button>
          ) : (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Link href="/dashboard?vue=1" style={{ display: "inline-flex", alignItems: "center", color: MUT, textDecoration: "none", fontSize: 13, fontWeight: 600, minHeight: 44, padding: "0 6px", marginRight: -6 }}>
                Plus tard
              </Link>
            </div>
          )}
        </div>

        {/* En-tête */}
        <div style={{ textAlign: "center", maxWidth: 660, margin: "8px auto 30px" }}>
          <p style={{ color: "var(--muted)", fontSize: 13, fontWeight: 600, margin: 0 }}>
            {chosen ? "Étape 2 sur 2" : "Étape 1 sur 2"}
          </p>
          <h1 style={{ color: INK, fontSize: "clamp(24px,4.6vw,38px)", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.12, margin: "12px 0 12px", textWrap: "balance" }}>
            {chosen ? <>Votre objectif : {chosen.label.toLowerCase()}</> : "Que voulez-vous faire ?"}
          </h1>
          <p style={{ color: MUT, fontSize: "clamp(14px,2.2vw,16px)", lineHeight: 1.6, margin: 0 }}>
            {chosen ? "Choisissez votre type de commerce : la page arrive remplie d'exemples qui vous ressemblent." : "Choisissez ce qui compte le plus : on prépare votre page et son QR."}
          </p>
        </div>

        {err && (
          <div {...propsAnnonce("erreur")} style={{ maxWidth: 640, margin: "0 auto 20px", background: "color-mix(in srgb, var(--danger) 8%, transparent)", border: "1px solid color-mix(in srgb, var(--danger) 30%, transparent)", borderRadius: 12, padding: "12px 16px", color: "#FF9B9B", fontSize: 13.5, textAlign: "center" }}>{err}</div>
        )}

        {/* Étape 1 — objectif.
            1er janv. 2027 (plan d'affaires) : six mois pour les bars et les restaurants. Leur
            chemin n'est plus une carte parmi neuf : c'est le premier choix, en grand ; les autres
            objectifs restent en dessous, pour qui fait autre chose. */}
        {!chosen && MENU && (
          <button type="button" className="ob-principal" onClick={() => setChosen(MENU)}
            style={{ ...tile, width: "100%", minHeight: 0, flexDirection: "row", alignItems: "center", gap: 16, padding: "22px 22px", borderColor: "var(--line-strong)", marginBottom: 28 }}
            onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
            <span style={{ color: "var(--muted)", lineHeight: 0, flexShrink: 0 }}><IconeDuChoix cle="menu" taille={28} /></span>
            <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: 1 }}>
              <span style={{ color: INK, fontSize: 18, fontWeight: 700 }}>Mettre ma carte en ligne</span>
              <span style={{ color: MUT, fontSize: 14, lineHeight: 1.5 }}>Bar, restaurant, café, fast-food : votre carte derrière le QR de vos tables. Vous pouvez coller celle que vous avez déjà.</span>
            </span>
            <ArrowRight size={20} strokeWidth={2} aria-hidden="true" style={{ color: MUT, flexShrink: 0 }} />
          </button>
        )}
        {!chosen && (
          <h2 style={{ color: INK, fontSize: 15, fontWeight: 700, margin: "0 0 12px" }}>Ou commencer par autre chose</h2>
        )}
        {!chosen && (
          <div className="ob-objectifs" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
            {/* Téléphone (26 déc.) : neuf cartes de 165 px faisaient 1 900 px. En ligne — icône à gauche,
                sans l'accroche qui redisait la description — la liste tient en deux écrans.
                29 déc. : l'accroche dorée est retirée aussi sur ordinateur. */}
            <style>{`@media(max-width:620px){.ob-objectifs{gap:8px!important}.ob-objectif{display:grid!important;grid-template-columns:36px 1fr;column-gap:12px;row-gap:2px;align-items:center;min-height:0!important;padding:14px 16px!important}.ob-objectif>.ob-emoji{grid-row:span 2}}`}</style>
            {OBJECTIVES.filter(o => o !== MENU).map(o => (
              <button key={o.key} type="button" className="ob-objectif" onClick={() => setChosen(o)} style={{ ...tile, minHeight: 150 }} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
                <span className="ob-emoji" style={{ color: "var(--muted)", lineHeight: 0 }}><IconeDuChoix cle={o.key} taille={24} /></span>
                <span style={{ color: INK, fontSize: 16.5, fontWeight: 700 }}>{o.label}</span>
                <span style={{ color: MUT, fontSize: 13, lineHeight: 1.5, flex: 1 }}>{o.desc}</span>
              </button>
            ))}
          </div>
        )}

        {/* Étape 2 — secteur (facultatif) */}
        {chosen && (
          <>
            {/* 1er janv. 2027 : le nom d'abord, puis la carte (parcours « nom → carte → en ligne »). */}
            <div style={{ maxWidth: 420, margin: "0 0 18px" }}>
              <Input label="Nom de votre commerce" value={nom} onChange={e => setNom(e.target.value)} maxLength={limite("titreDePage")}
                autoComplete="organization" enterKeyHint="done" placeholder="Ex. : le nom sur votre devanture"
                hint="Il s'affiche en tête de votre page. Vous pourrez le changer plus tard." />
            </div>
            {/* Objectif à carte (« Présenter un menu ») : la page peut naître avec SES produits. */}
            {(() => {
              const recette = composeRecipe(chosen).blocks
              const exemples = produitsDExemple(recette, { section: menuSectionViewModel, onglets: menuTabsViewModel })
              return aUneCarte(recette) ? <div style={{ margin: "0 0 18px" }}><CarteALaCreation exemples={exemples} onChange={setCarte} /></div> : null
            })()}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
              {secteursPour(chosen.key).map(s => (
                <button key={s.key} type="button" disabled={busy} onClick={() => generate(chosen, s)} style={{ ...tile, minHeight: 96, flexDirection: "row", alignItems: "center", gap: 13 }} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
                  <span style={{ color: "var(--muted)", lineHeight: 0, flexShrink: 0 }}><IconeDuChoix cle={s.key} taille={22} /></span>
                  <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                    <span style={{ color: INK, fontSize: 15, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.label}</span>
                    <span style={{ color: MUT, fontSize: 12 }}>{s.tagline}</span>
                  </span>
                </button>
              ))}
            </div>
            <div style={{ textAlign: "center", marginTop: 20 }}>
              <button type="button" disabled={busy} onClick={() => generate(chosen)} style={{ background: "none", border: "none", color: MUT, cursor: busy ? "default" : "pointer", fontSize: 13.5, fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 3 }}>
                Continuer sans choisir
              </button>
            </div>
          </>
        )}

        {/* Le raccourci « page vierge » vivait ici en 14 px de haut. Il a été
            retiré du menu « Créer » — partir d'une page blanche est le pire
            départ pour qui n'a jamais fait de site — il n'a pas plus sa place
            ici. Reste la galerie, avec une vraie cible tactile. */}
        {!chosen && (
          <p style={{ textAlign: "center", color: MUT, fontSize: 13, marginTop: 26 }}>
            Vous préférez partir d'un modèle ?{" "}
            <Link href="/dashboard/templates" style={{ color: G, textDecoration: "none", fontWeight: 700, display: "inline-flex", alignItems: "center", minHeight: 44, padding: "0 6px" }}>Voir les modèles</Link>
          </p>
        )}
      </div>
    </div>
  )
}
