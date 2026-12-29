"use client"
// opening_hours — Les horaires, le bloc que le client scanne debout devant la
// porte pour savoir si c'est ouvert. Deux ecarts corriges en migrant :
//
//  · l'apercu abregeait « Lun — Ven » la ou la page ecrit « Lundi — Vendredi » ;
//  · la note de bas de tableau n'etait publiee QUE s'il restait au moins une
//    ligne d'horaire. Un commercant ferme pour conges — exception saisie, plus
//    aucune plage — perdait sa note en ligne, alors que l'apercu la montrait.
//
// Le surlignage du jour courant n'existait que sur la page publiee : l'auteur ne
// pouvait pas voir cette fonction. Il est desormais rendu des deux cotes.
import { CalendarDays } from "lucide-react"
import { useEffect, useState } from "react"
import { horaires, estAujourdhui, estFerme } from "../../models/horairesGalerieReseaux"
import { openStatus } from "../../../types"
import { teinteLisible } from "../../../couleurLisible"
import { chezLeCommerce, dateChezLeCommerce, fuseauDuBloc, fuseauDuVisiteur, memeHeureQue, mentionFuseau } from "@/lib/heureDuCommerce"
import { etatDesConges } from "@/lib/congesDates"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { sz, editorCtx, publicCtx, type UnifiedCtx, type EditorAdapterProps, type PublicAdapterProps } from "../../renderTypes"
import { surTitreLong } from "../../surTitre"

/** Le badge « Ouvert / Fermé ». L'heure ne se lit qu'APRES le montage : le
 *  serveur rend la page puis la met en cache, son heure serait fausse. */
function Badge({ u, c, grand }: { u: UnifiedCtx; c: Record<string, any>; grand?: boolean }) {
  const [st, setSt] = useState<ReturnType<typeof openStatus>>(null)
  const [ailleurs, setAilleurs] = useState(false)
  const fuseau = fuseauDuBloc(c)
  useEffect(() => {
    const maj = () => {
      const maintenant = new Date()
      setSt(openStatus(c, maintenant, fuseau))
      setAilleurs(!memeHeureQue(maintenant, fuseau, fuseauDuVisiteur()))
    }
    maj()
    const t = setInterval(maj, 60000)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.mon_fri, c.saturday, c.sunday, c.mon, c.tue, c.wed, c.thu, c.fri, c.sat, c.sun, c.mode, fuseau])
  if (!st) return null
  return (
    <span data-statut-ouverture={st.open ? "ouvert" : "ferme"} style={{ display: "inline-flex", alignItems: "center", gap: sz(u, 6), background: `${st.color}18`, border: `1px solid ${u.lisible(st.color, 3)}55`, color: u.lisible(st.color), borderRadius: 20, padding: `${sz(u, grand ? 7 : 4)}px ${sz(u, grand ? 15 : 12)}px`, fontSize: sz(u, grand ? 15 : 12), fontWeight: 700, fontFamily: u.FONT_B }}>
      <span style={{ width: sz(u, 7), height: sz(u, 7), borderRadius: "50%", background: u.lisible(st.color, 3), boxShadow: `0 0 6px ${st.color}` }} />{st.label}
      {ailleurs && <span style={{ fontWeight: 500, opacity: 0.85 }}>· {mentionFuseau(fuseau)}</span>}
    </span>
  )
}

function Vue({ u, c, sansEntete }: { u: UnifiedCtx; c: Record<string, any>; sansEntete?: boolean }) {
  const h = horaires(c)!
  // -1 tant que l'heure n'est pas connue : le serveur et le navigateur rendent
  // alors le meme HTML (pas de remplacement complet a l'hydratation).
  const [jour, setJour] = useState(-1)
  const fuseauBloc = fuseauDuBloc(c)
  useEffect(() => { setJour(chezLeCommerce(new Date(), fuseauBloc).jour) }, [fuseauBloc])
  // Un message d'exception dont la période est passée n'est plus publié : il
  // contredisait le badge (cf. lib/congesDates.ts). Le texte reste dans
  // l'éditeur, où AlertesPublication dit au commerçant ce qu'il en est.
  const [perimee, setPerimee] = useState(false)
  useEffect(() => {
    setPerimee(etatDesConges(c.exception, dateChezLeCommerce(new Date(), fuseauBloc)).etat === "terminee")
  }, [c.exception, fuseauBloc])
  const exception = perimee ? "" : h.exception
  const note = h.note && (
    <div style={{ padding: `${sz(u, 9)}px ${sz(u, 16)}px`, background: `${u.G}05` }}>
      <p style={{ color: u.MUTED, fontSize: sz(u, 13.5), margin: 0, fontStyle: "italic", fontFamily: u.FONT_B }}>{h.note}</p>
    </div>
  )
  return (
    <div style={{ padding: sansEntete ? `${sz(u, 10)}px 0 0` : `${sz(u, 6)}px ${sz(u, 24)}px ${sz(u, 16)}px`, fontFamily: u.FONT_B }}>
      {!sansEntete && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: sz(u, 10), margin: `0 0 ${sz(u, 10)}px`, flexWrap: "wrap" }}>
          {h.titre ? <h2 style={{ color: u.MUTED, fontSize: sz(u, 11), textTransform: "uppercase", letterSpacing: 2, margin: 0, fontFamily: u.FONT_B, ...surTitreLong(h.titre, u.scale) }}>{h.titre}</h2> : <span />}
          <Badge u={u} c={c} />
        </div>
      )}
      {exception && (
        <div style={{ display: "flex", alignItems: "center", gap: sz(u, 8), background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.3)", borderRadius: 11, padding: `${sz(u, 10)}px ${sz(u, 13)}px`, marginBottom: sz(u, 10) }}>
          <CalendarDays aria-hidden size={sz(u, 16)} color="#FBBF24" style={{ flexShrink: 0 }} />
          <p style={{ color: "#FBBF24", fontSize: sz(u, 12.5), fontWeight: 600, margin: 0, fontFamily: u.FONT_B }}>{exception}</p>
        </div>
      )}
      {h.lignes.length > 0 ? (
        <div style={{ background: u.FILL, border: `1px solid ${u.LINE}`, borderRadius: 13, overflow: "hidden" }}>
          {h.lignes.map((l, i) => {
            const aujourdhui = estAujourdhui(l.jour, jour)
            const ferme = estFerme(l.heures)
            return (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: sz(u, 12), padding: `${sz(u, 11)}px ${sz(u, 16)}px`, background: aujourdhui ? `${u.G}0c` : "transparent", borderBottom: i < h.lignes.length - 1 ? `1px solid ${u.LINE}` : "none" }}>
                <span style={{ color: aujourdhui ? u.TEXT : u.MUTED, fontSize: sz(u, 13), fontWeight: aujourdhui ? 700 : 400, fontFamily: u.FONT_B, minWidth: 0 }}>{l.label}{aujourdhui && <span style={{ display: "block", color: teinteLisible(u.G, 0x0c / 255, u.theme.bg || u.SURFACE, 5.2), fontSize: sz(u, 11), fontWeight: 700, marginTop: sz(u, 2), whiteSpace: "nowrap" }}>Aujourd&apos;hui</span>}</span>
                <span style={{ color: ferme ? u.MUTED : u.TEXT, fontSize: sz(u, 13), fontWeight: 600, fontFamily: u.FONT_B, opacity: ferme ? 0.65 : 1, textAlign: "right", flexShrink: 0, maxWidth: "62%" }}>{l.heures}</span>
              </div>
            )
          })}
          {note}
        </div>
      // Une note sans tableau reste publiee : elle etait perdue en ligne.
      ) : note && <div style={{ background: u.FILL, border: `1px solid ${u.LINE}`, borderRadius: 13, overflow: "hidden" }}>{note}</div>}
    </div>
  )
}

/**
 * Le bandeau compact (lot fast-food 2, 19 nov.) : le statut en GRAND, en haut de
 * page, et le tableau replié dessous. Les MÊMES horaires que le tableau — une
 * seule saisie, rien qui puisse diverger. `<details>` natif : il se déplie au
 * clavier et avant même que le JavaScript n'arrive.
 */
function Bandeau({ u, c }: { u: UnifiedCtx; c: Record<string, any> }) {
  return (
    <div style={{ padding: `${sz(u, 10)}px ${sz(u, 24)}px ${sz(u, 12)}px`, fontFamily: u.FONT_B }}>
      <details data-horaires-bandeau="" style={{ background: u.FILL, border: `1px solid ${u.LINE}`, borderRadius: 14, padding: `${sz(u, 6)}px ${sz(u, 14)}px` }}>
        <summary style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: sz(u, 10), minHeight: 44, cursor: "pointer", listStyle: "none", flexWrap: "wrap" }}>
          <Badge u={u} c={c} grand />
          <span style={{ color: u.MUTED, fontSize: sz(u, 13), fontWeight: 600 }}>{horaires(c)?.titre || "Horaires de la semaine"} ▾</span>
        </summary>
        <Vue u={u} c={c} sansEntete />
      </details>
    </div>
  )
}
const enBandeau = (c: Record<string, any>) => String(c.affichage || "") === "Bandeau compact"

export function EditorOpeningHours({ content, ctx }: EditorAdapterProps) {
  const u = editorCtx(ctx)
  if (!horaires(content)) return <div style={{ padding: "10px 16px" }}><BlockEmptyState icon="🕐" label="Saisissez vos horaires" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={u.MUTED} /></div>
  return enBandeau(content) ? <Bandeau u={u} c={content} /> : <Vue u={u} c={content} />
}
export function PublicOpeningHours({ content, ctx }: PublicAdapterProps) {
  if (!horaires(content)) return null
  const u = publicCtx(ctx)
  return enBandeau(content) ? <Bandeau u={u} c={content} /> : <Vue u={u} c={content} />
}
