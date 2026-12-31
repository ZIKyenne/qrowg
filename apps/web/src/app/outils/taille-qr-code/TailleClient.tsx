"use client"
import { typoFr } from "@/lib/typographieFr"
// L'îlot interactif du calculateur. Aucun appel réseau : tout est du calcul.
import { useMemo, useState, type CSSProperties } from "react"
import { calculerTaille, distanceMaximaleCm, modulesDeLaVersion, versionPourContenu, SUPPORTS } from "./taille"

const G = "#C9A84C", INK = "#F5F0E8", MUT = "var(--texte-discret)", BOR = "var(--line-strong)"

const CONTENUS = [
  { cle: "court", nom: "Une adresse courte", exemple: "qrowg.com/marcel", caracteres: 24 },
  { cle: "moyen", nom: "Une adresse longue", exemple: "un lien avec des paramètres de suivi", caracteres: 110 },
  { cle: "long", nom: "Un texte ou une fiche contact", exemple: "vCard, réseau Wi-Fi, message", caracteres: 300 },
]

const cm = (mm: number) => `${Math.round(mm) / 10} cm`.replace(".", ",")

export default function TailleClient() {
  const [supportCle, setSupportCle] = useState("menu")
  const [contenuCle, setContenuCle] = useState("court")
  const [distance, setDistance] = useState<number>(30)
  const [libre, setLibre] = useState(false)

  const contenu = CONTENUS.find(c => c.cle === contenuCle) || CONTENUS[0]
  const modules = useMemo(() => modulesDeLaVersion(versionPourContenu(contenu.caracteres)), [contenu])
  const d = libre ? distance : (SUPPORTS.find(s => s.cle === supportCle)?.distanceCm ?? 30)
  const calcul = useMemo(() => calculerTaille(d, modules), [d, modules])

  const champ: CSSProperties = {
    width: "100%", background: "rgba(255,255,255,0.04)", border: `1px solid ${BOR}`, color: INK,
    borderRadius: 12, padding: "11px 13px", fontSize: 15, fontFamily: "inherit",
  }
  const label: CSSProperties = { color: MUT, fontSize: 13, fontWeight: 700, display: "block", marginBottom: 7 }
  const carte: CSSProperties = { background: "rgba(255,255,255,0.025)", border: `1px solid ${BOR}`, borderRadius: 18, padding: 20 }
  // Lot v201 — un voile blanc à 4 % posé sur une carte déjà teintée d'or : le
  // fond composé montait à rgb(56,50,34), et le gris du produit y tombait à
  // 3,43:1. Mesuré au pixel, pas déduit des styles. Un fond opaque sombre rend
  // le contraste prévisible quel que soit ce qu'il y a dessous.
  const pastille: CSSProperties = { background: "rgba(8,8,8,0.55)", border: `1px solid ${BOR}`, borderRadius: 9, padding: "8px 13px", color: MUT, fontSize: 13 }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ ...carte, display: "grid", gap: 16 }}>
        <div>
          <label htmlFor="support" style={label}>{typoFr("Où le code sera-t-il posé ?")}</label>
          <select
            id="support" className="ui-select" value={libre ? "libre" : supportCle}
            onChange={e => {
              if (e.target.value === "libre") { setLibre(true); return }
              setLibre(false); setSupportCle(e.target.value)
            }}
          >
            {SUPPORTS.map(s => (
              <option key={s.cle} value={s.cle} style={{ background: "#101010" }}>
                {s.nom}
              </option>
            ))}
            <option value="libre" style={{ background: "#101010" }}>Autre support (je donne la distance)</option>
          </select>
          {!libre && (
            <p style={{ color: MUT, fontSize: 13, margin: "8px 0 0" }}>
              {(() => { const s = SUPPORTS.find(x => x.cle === supportCle); return s ? `Scanné à ${s.distanceCm}\u00a0cm. ${s.note}` : null })()}
            </p>
          )}
        </div>

        {libre && (
          <div>
            <label htmlFor="distance" style={label}>{typoFr("À quelle distance le scanne-t-on ? (")}{d} cm)</label>
            <input
              id="distance" type="range" min={10} max={500} step={5} value={distance}
              onChange={e => setDistance(Number(e.target.value))}
              style={{ width: "100%", accentColor: G }}
            />
          </div>
        )}

        <div>
          {/* Q10 — ce sélecteur portait `id="contenu"`, comme le <main> de la page :
              le lien d'évitement (`#contenu`) et ce libellé visaient donc le MÊME
              identifiant, le navigateur retenait le premier, et le sélecteur
              s'annonçait sans nom. L'identifiant du repère de page ne se partage pas. */}
          <label htmlFor="taille-contenu" style={label}>{typoFr("Que contient le code ?")}</label>
          <select id="taille-contenu" className="ui-select" value={contenuCle} onChange={e => setContenuCle(e.target.value)}>
            {CONTENUS.map(c => (
              <option key={c.cle} value={c.cle} style={{ background: "#101010" }}>{c.nom}</option>
            ))}
          </select>
          <p style={{ color: MUT, fontSize: 13, margin: "8px 0 0", maxWidth: "62ch" }}>
            {typoFr("Exemple : ")}{CONTENUS.find(c => c.cle === contenuCle)?.exemple}. Plus le contenu est long, plus le code a de carrés, et plus il doit être imprimé grand.
          </p>
        </div>
      </div>

      {/* Lot v201 — le halo doré montait le fond à rgb(33,30,21) et le gris du
          produit y tombait à 4,48:1, sous le seuil. Le halo passe de 12 % à 7 % :
          il se voit encore, et le texte repasse au-dessus. Mesuré au pixel. */}
      <div style={{ ...carte, background: "rgba(255,255,255,0.03)", textAlign: "center" }}>
        <p style={{ color: MUT, fontSize: 13, fontWeight: 700, margin: 0 }}>Côté minimal conseillé</p>
        <p style={{ color: G, fontSize: "clamp(40px,9vw,62px)", fontWeight: 700, letterSpacing: "-0.02em", margin: "8px 0 4px", lineHeight: 1 }}>
          {cm(calcul.coteMm)}
        </p>
        <p style={{ color: INK, fontSize: 15, margin: "0 0 14px" }}>
          soit un carré de {cm(calcul.coteMm)} sur {cm(calcul.coteMm)}
        </p>
        <p style={{ color: MUT, fontSize: 14, lineHeight: 1.65, margin: "0 auto", maxWidth: 460 }}>
          {typoFr(calcul.explication)}
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 18 }}>
          <span style={pastille}>{calcul.modules} carrés de côté</span>
          <span style={pastille}>{typoFr("chaque carré : ")}{String(calcul.moduleMm).replace(".", ",")} mm</span>
          <span style={pastille}>se lit jusqu&apos;à {distanceMaximaleCm(calcul.coteMm)} cm</span>
        </div>
      </div>

      <p style={{ color: MUT, fontSize: 13, lineHeight: 1.7, margin: "0 auto", textAlign: "center", maxWidth: "var(--mesure-texte)" }}>
        {typoFr("Ajoutez une marge blanche tout autour, large d'environ quatre carrés, soit à peu près l'épaisseur d'un des trois grands carrés d'angle. Puis imprimez un exemplaire et scannez-le vraiment : aucun calcul ne connaît votre encre ni votre papier.")}
      </p>
    </div>
  )
}
