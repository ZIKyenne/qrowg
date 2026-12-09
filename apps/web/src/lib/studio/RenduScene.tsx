// RenduScene — dessine une scène résolue (lib/studio/scene).
//
// UN SEUL composant pour l'aperçu du navigateur ET pour le moteur serveur
// (next/og) qui produit les PNG et le PDF. Il n'emploie donc que ce que ce
// moteur sait dessiner : boîtes `display:flex`, positions absolues, couleurs
// pleines, bordures, rayons, lignes de texte déjà coupées par `composer`, une
// photo en <img> (côté serveur : données inline, voir rendreFichier) et le QR
// en <svg> vectoriel.
// Aucun hook, aucune mesure : il pose ce que la scène a décidé.

import type { Scene } from "./scene"
import { photoAutorisee, prefixeDesImages } from "./photo"

/**
 * Une photo ne se charge que si elle est déjà en données (rendu serveur) ou
 * hébergée dans le stockage des images de page de QRowg : l'aperçu ne va
 * chercher aucune adresse tierce, même si une ligne en base en contenait une.
 */
const photoAffichable = (src: string) => /^data:image\/(png|jpeg);base64,/.test(src) || photoAutorisee(src, prefixeDesImages(process.env.NEXT_PUBLIC_SUPABASE_URL))

export type PolicesDuRendu = { titreSerif: string; titreSans: string; corps: string }
export const POLICES_SERVEUR: PolicesDuRendu = { titreSerif: "Cormorant", titreSans: "DMSans", corps: "DMSans" }

export function RenduScene({ scene, largeur, polices, selection }: { scene: Scene; largeur: number; polices: PolicesDuRendu; selection?: string | null }) {
  const k = largeur / scene.w
  const hauteur = Math.round(scene.h * k)
  return (
    // Une IMAGE de l'annonce : décorative pour les technologies d'assistance —
    // son conteneur la nomme (« Aperçu Story : … »), sinon le texte de l'affiche
    // serait lu en double. Le moteur serveur (satori) ignore l'attribut.
    <div aria-hidden="true" style={{ width: largeur, height: hauteur, display: "flex", position: "relative", backgroundColor: scene.fond, overflow: "hidden" }}>
      {scene.elements.map(e => {
        const base = { position: "absolute" as const, left: e.x * k, top: e.y * k, width: e.w * k, height: e.h * k, display: "flex" }
        const contour = selection === e.id ? { outline: `${Math.max(1, 2 * k * 2)}px dashed #C9A84C`, outlineOffset: 2 } : {}
        if (e.genre === "photo" && e.photo) {
          return (
            <div key={e.id} data-element={e.id} style={{ ...base, ...contour, backgroundColor: e.fond ?? "transparent", borderRadius: e.rayon * k, overflow: "hidden" }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- le moteur serveur ne connaît que <img> */}
              {photoAffichable(e.photo.src) && <img src={e.photo.src} alt="" width={Math.round(e.w * k)} height={Math.round(e.h * k)}
                style={{ width: e.w * k, height: e.h * k, objectFit: "cover", objectPosition: `${Math.round(e.photo.x * 100)}% ${Math.round(e.photo.y * 100)}%` }} />}
            </div>
          )
        }
        if (e.genre === "qr" && e.qr) {
          return (
            <div key={e.id} data-element={e.id} style={{ ...base, ...contour, backgroundColor: e.qr.clair, borderRadius: e.rayon * k }}>
              <svg width={e.w * k} height={e.h * k} viewBox={`0 0 ${e.qr.modules} ${e.qr.modules}`} shapeRendering="crispEdges">
                <path d={e.qr.chemin} fill={e.qr.sombre} />
              </svg>
            </div>
          )
        }
        if (e.genre !== "texte") {
          return (
            <div key={e.id} data-element={e.id} style={{
              ...base, ...contour,
              backgroundColor: e.fond ?? "transparent",
              // Le moteur serveur refuse une propriété présente mais `undefined` : on ne la pose que si elle existe.
              ...(e.bordure ? { border: `${Math.max(1, e.epaisseur * k)}px solid ${e.bordure}` } : {}),
              borderRadius: e.rayon * k,
            }} />
          )
        }
        const famille = e.police === "titre" ? (scene.police === "serif" ? polices.titreSerif : polices.titreSans) : polices.corps
        const justify = e.align === "left" ? "flex-start" : e.align === "right" ? "flex-end" : "center"
        return (
          <div key={e.id} data-element={e.id} style={{ ...base, ...contour, flexDirection: "column", justifyContent: "center", alignItems: justify }}>
            {e.lignes.map((l, i) => (
              <div key={i} style={{
                display: "flex", whiteSpace: "pre", color: e.couleur, fontFamily: famille, fontWeight: e.poids,
                fontSize: e.taille * k, lineHeight: `${e.taille * e.interligne * k}px`, letterSpacing: e.espacement * k,
              }}>{l}</div>
            ))}
          </div>
        )
      })}
    </div>
  )
}
