"use client"
// profile — Le bloc le plus pose de toutes les pages : photo, nom, accroche,
// badges. Il porte aussi le <h1> de la page publiee quand il a un nom.
//
// Deux ecarts corriges en migrant :
//  • la page masque le bloc entier quand rien n'est rempli ; l'apercu dessinait
//    quand meme le cadre et ses deux champs vides ;
//  • l'avatar de l'apercu etait un <img> brut — l'auteur telechargeait sa photo
//    en pleine taille pour une vignette, a chaque ouverture.
import { profil } from "../../models/profilEtTexte"
import { sharedImageModel } from "../../models/sharedImage"
import { avatarShapeStyle, avatarDecoStyle, profileBadgeStyle } from "../../../types"
import { PublicSharedImage } from "../../primitives/PublicImage"
import { EditorSharedImage } from "../../primitives/EditorImage"
import { texteFige } from "../../primitives/TexteInline"
import { texteEditable } from "../../primitives/EditorTexte"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { sz, editorCtx, publicCtx, type RenduTexte, type UnifiedCtx, type EditorAdapterProps, type PublicAdapterProps } from "../../renderTypes"

function Vue({ u, c, accent, Texte }: { u: UnifiedCtx; c: Record<string, any>; accent: string; Texte: RenduTexte }) {
  const p = profil(c)!
  const cote = sz(u, 96)
  const forme = avatarShapeStyle(c.avatar_shape)
  const deco = avatarDecoStyle(c.avatar_shape, c.avatar_border, c.avatar_shadow, u.G)
  const photo = sharedImageModel(p.avatar, { alt: p.nom })
  const styleImg = { width: cote, height: cote, ...forme, ...deco, objectFit: "cover" as const, margin: `0 auto ${sz(u, 14)}px`, display: "block" }
  const couverture = sharedImageModel(p.couverture, { alt: "" })
  const avecCouverture = !!couverture.src
  const avecAvatar = p.montrerAvatar && !!photo.src
  // Le logo chevauche le bas de la couverture, cerclé du fond de la page.
  // (Un fond en dégradé : sa première couleur.)
  const fondPage = String(u.theme?.bg || "").match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/i)?.[0] ?? "#0A0A0A"
  const styleAvatar = avecCouverture
    ? { ...styleImg, position: "relative" as const, marginTop: -cote / 2, boxShadow: `0 0 0 ${sz(u, 4)}px ${fondPage}${deco.boxShadow ? ", " + deco.boxShadow : ""}` }
    : styleImg
  const styleCouverture = { width: "100%", height: "100%", objectFit: "cover" as const, display: "block" }
  return (
    <div style={{ fontFamily: u.FONT_B }}>
      {avecCouverture && (
        <div style={{ margin: `${sz(u, 12)}px ${sz(u, 12)}px 0`, borderRadius: sz(u, 16), overflow: "hidden", aspectRatio: "16 / 9", background: u.FILL }}>
          {u.mode === "public"
            ? <PublicSharedImage model={couverture} width={960} height={540} sizes="(max-width: 520px) 100vw, 520px" style={styleCouverture} />
            : <EditorSharedImage model={couverture} width={960} height={540} sizes="520px" style={styleCouverture} />}
        </div>
      )}
    <div style={{ textAlign: "center", padding: `${avecCouverture ? (avecAvatar ? 0 : sz(u, 18)) : sz(u, 32)}px ${sz(u, 20)}px ${sz(u, 20)}px` }}>
      {/* Une photo, ou rien : plus d'initiale dans un disque coloré (30 déc.). */}
      {avecAvatar && (u.mode === "public"
        ? <PublicSharedImage model={photo} width={192} height={192} sizes="96px" style={styleAvatar} />
        : <EditorSharedImage model={photo} width={192} height={192} sizes="96px" style={styleAvatar} />)}
      {p.nom && (u.titrePrincipal
        ? <h1 style={{ color: u.TEXT, fontSize: sz(u, 26), fontWeight: 700, margin: `0 0 ${sz(u, 5)}px`, fontFamily: u.FONT_D }}>{p.nom}</h1>
        : <Texte valeur={p.nom} cle="name" balise="p" placeholder="Votre nom (masqué si vide)"
            style={{ color: u.TEXT, fontSize: sz(u, 26), fontWeight: 700, margin: `0 0 ${sz(u, 5)}px`, fontFamily: u.FONT_D }} />)}
      {p.accroche && <Texte valeur={p.accroche} cle="tagline" balise="p" placeholder="Votre accroche"
        style={{ color: u.MUTED, fontSize: sz(u, 14), margin: p.badges.length ? `0 0 ${sz(u, 10)}px` : 0, fontFamily: u.FONT_B }} />}
      {p.badges.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: sz(u, 6), justifyContent: "center" }}>
          {p.badges.map((b, i) => {
            const bs = profileBadgeStyle(b, u.G)
            return <span key={i} style={{ background: bs.bg, border: `1px solid ${u.lisible(bs.border, 3)}`, borderRadius: 20, padding: `${sz(u, 4)}px ${sz(u, 14)}px`, fontSize: sz(u, 12), color: u.lisible(bs.color), fontWeight: 600, fontFamily: u.FONT_B }}>{b}</span>
          })}
        </div>
      )}
    </div>
    </div>
  )
}

export function EditorProfile({ content, ctx }: EditorAdapterProps) {
  const u = editorCtx(ctx)
  if (!profil(content)) return <div style={{ padding: "10px 16px" }}><BlockEmptyState icon="👤" label="Ajoutez votre nom ou votre photo" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={u.MUTED} /></div>
  return <Vue u={u} c={content} accent={ctx.accent} Texte={texteEditable(ctx.canEdit, ctx.edit)} />
}
export function PublicProfile({ content, ctx }: PublicAdapterProps) {
  if (!profil(content)) return null
  return <Vue u={publicCtx(ctx)} c={content} accent={(ctx.theme as any)?.accent || ctx.G} Texte={texteFige} />
}
