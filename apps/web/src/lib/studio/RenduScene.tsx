// RenduScene — dessine une scène résolue (lib/studio/scene).
//
// UN SEUL composant pour l'aperçu du navigateur ET pour le moteur serveur
// (next/og) qui produit les PNG et le PDF. Il n'emploie donc que ce que ce
// moteur sait dessiner : boîtes `display:flex`, positions absolues, couleurs
// pleines, bordures, rayons, lignes de texte déjà coupées par `composer`, une
// photo en <img> (côté serveur : données inline, voir rendreFichier) et le QR
// en <svg> vectoriel.
// Aucun hook, aucune mesure : il pose ce que la scène a décidé.

import type { ElementPose, Scene } from "./scene"
import { photoAutorisee, prefixeDesImages } from "./photo"
import { POLICES, POLICE_IDS, graisse, type PoliceId } from "./typo"

/**
 * Une photo ne se charge que si elle est déjà en données (rendu serveur) ou
 * hébergée dans le stockage des images de page de QRowg : l'aperçu ne va
 * chercher aucune adresse tierce, même si une ligne en base en contenait une.
 */
const photoAffichable = (src: string) => /^data:image\/(png|jpeg);base64,/.test(src) || photoAutorisee(src, prefixeDesImages(process.env.NEXT_PUBLIC_SUPABASE_URL))

/** La famille CSS de chaque police : le nom enregistré côté serveur, la classe next/font côté aperçu. */
export type PolicesDuRendu = Record<PoliceId, string>
export const POLICES_SERVEUR: PolicesDuRendu = Object.fromEntries(POLICE_IDS.map(id => [id, POLICES[id].famille])) as PolicesDuRendu

/** Les effets de la banque de thèmes, posés seulement s'ils existent (le moteur serveur refuse une propriété `undefined`). */
function effets(e: ElementPose, k: number, w: number): React.CSSProperties {
  return {
    ...(e.degrade ? { backgroundImage: e.degrade } : {}),
    ...(e.opacite !== undefined ? { opacity: e.opacite } : {}),
    ...(e.rotation ? { transform: `rotate(${e.rotation}deg)` } : {}),
    ...(e.lueur && e.genre !== "texte" ? { boxShadow: `0 0 ${Math.round(w * 0.018 * k)}px ${e.lueur}` } : {}),
  }
}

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
        const contour = selection === e.id ? { outline: `${Math.max(1, 2 * k * 2)}px dashed #C9A84C`, outlineOffset: 2, boxShadow: "0 0 0 2px rgba(17,17,17,0.85)" } : {}
        if (e.genre === "photo" && e.photo) {
          return (
            <div key={e.id} data-element={e.id} style={{ ...base, ...contour, backgroundColor: e.fond ?? "transparent", borderRadius: e.rayon * k, overflow: "hidden" }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- le moteur serveur ne connaît que <img> */}
              {photoAffichable(e.photo.src) && (() => {
                // Zoom (v518) : la photo déborde de son cadre, décalée pour garder visible le point choisi.
                const z = e.photo.zoom ?? 1, w = e.w * k * z, h = e.h * k * z
                return <img src={e.photo.src} alt="" width={Math.round(w)} height={Math.round(h)}
                  style={{
                    // maxWidth : la feuille globale borne les images à 100 % de leur parent — une photo zoomée restait
                    // à la largeur du cadre dans l'aperçu, alors que le fichier, lui, la zoomait (v522).
                    width: w, height: h, maxWidth: w, objectFit: "cover", objectPosition: `${Math.round(e.photo.x * 100)}% ${Math.round(e.photo.y * 100)}%`,
                    ...(z > 1 ? { position: "absolute" as const, left: -(w - e.w * k) * e.photo.x, top: -(h - e.h * k) * e.photo.y } : {}),
                    // Noir et blanc : le moteur du fichier connaît ce filtre (vérifié sur un vrai PNG), pas les modes de fusion.
                    ...(e.photo.nb ? { filter: "grayscale(1)" } : {}),
                  }} />
              })()}
              {photoAffichable(e.photo.src) && e.photo.voile && <div style={{ position: "absolute", left: 0, top: 0, width: e.w * k, height: e.h * k, backgroundColor: e.photo.voile }} />}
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
        if (e.genre === "dessin" && e.dessin) {
          const d = e.dessin
          // Le tracé garde SES proportions, centré dans son cadre. Le navigateur le fait de lui-même
          // (`preserveAspectRatio` par défaut), satori non : il étirait une vague de 18 × 1 en hautes
          // arches dans le FICHIER, alors que l'aperçu montrait une ligne au pied de l'image — et ces
          // arches passaient sous le nom et la mention sanitaire. La taille est donc posée ici, pour les deux.
          const t = Math.min((e.w * k) / d.vbW, (e.h * k) / d.vbH)
          return (
            <div key={e.id} data-element={e.id} style={{ ...base, ...contour, alignItems: "center", justifyContent: "center", ...(e.opacite !== undefined ? { opacity: e.opacite } : {}), ...(e.rotation ? { transform: `rotate(${e.rotation}deg)` } : {}) }}>
              <svg width={d.vbW * t} height={d.vbH * t} viewBox={`0 0 ${d.vbW} ${d.vbH}`}>
                {d.plein
                  ? <path d={d.chemin} fill={e.couleur} />
                  : <path d={d.chemin} fill="none" stroke={e.couleur} strokeWidth={d.trait} strokeLinecap="round" strokeLinejoin="round" />}
              </svg>
            </div>
          )
        }
        if (e.genre !== "texte") {
          return (
            <div key={e.id} data-element={e.id} style={{
              ...base, ...contour,
              // Un dégradé porte ses propres couleurs (transparence comprise) : pas de fond plein dessous.
              backgroundColor: e.degrade ? "transparent" : e.fond ?? "transparent",
              ...effets(e, k, scene.w),
              // Le moteur serveur refuse une propriété présente mais `undefined` : on ne la pose que si elle existe.
              ...(e.bordure ? { border: `${Math.max(1, e.epaisseur * k)}px solid ${e.bordure}` } : {}),
              borderRadius: e.rayon * k,
            }} />
          )
        }
        const g = graisse(e.policeId, e.poids)
        const justify = e.align === "left" ? "flex-start" : e.align === "right" ? "flex-end" : "center"
        const halo = e.lueur ? `0 0 ${Math.round(e.taille * 0.35 * k)}px ${e.lueur}` : e.ombre ? `${Math.round(e.taille * 0.06 * k)}px ${Math.round(e.taille * 0.06 * k)}px 0 ${e.ombre}` : null
        return (
          <div key={e.id} data-element={e.id} style={{ ...base, ...contour, flexDirection: "column", justifyContent: "center", alignItems: justify, ...(e.opacite !== undefined ? { opacity: e.opacite } : {}), ...(e.rotation ? { transform: `rotate(${e.rotation}deg)` } : {}) }}>
            {e.lignes.map((l, i) => {
              // Titre mêlé (v519) : chaque ligne a son corps, et l'une d'elles peut avoir sa police.
              const corps = e.tailles?.[i] ?? e.taille
              const autre = e.accent?.ligne === i ? e.accent.policeId : null
              const gl = autre ? graisse(autre, e.poids) : g
              return (
                <div key={i} style={{
                  display: "flex", whiteSpace: "pre", color: e.couleur, fontFamily: polices[autre ?? e.policeId] ?? polices.dmsans, fontWeight: gl.poids, ...(gl.style === "italic" ? { fontStyle: "italic" } : {}),
                  fontSize: corps * k, lineHeight: `${corps * e.interligne * k}px`, ...(e.ecarts?.[i] ? { marginTop: e.ecarts[i] * k } : {}), letterSpacing: e.taille ? e.espacement * (corps / e.taille) * k : 0,
                  ...(halo ? { textShadow: halo } : {}),
                }}>{l}</div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
