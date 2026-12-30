"use client"

// L'onglet « Publier » de l'éditeur : une ligne par support, son fichier
// dessous — télécharger (ou partager), puis dire « c'est publié ». Sorti de
// EditeurStudio en v528 (finition) : l'éditeur garde l'état et les gestes,
// ce fichier ne fait que les montrer.

import { attenteDeLEnregistrement } from "@/lib/studio/sauvegarde"
import type { ReactNode } from "react"
import { Button, ButtonLink } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Input } from "@/components/ui/Input"
import { Switch } from "@/components/ui/Switch"
import { LienGeste } from "./LienGeste"
import { AutresPapiers } from "./AutresPapiers"
import { RenduScene } from "@/lib/studio/RenduScene"
import { avecFiligrane } from "@/lib/studio/filigrane"
import { SUPPORTS_INSTAGRAM, STORIES_INSTAGRAM } from "@/lib/studio/instagram"
import { legendeFinale } from "@/lib/studio/legendePerso"
import { PublierSurInstagram, type GesteDePublication } from "./PublierSurInstagram"
import { FORMATS, type FormatId } from "@/lib/studio/scene"
import { modele, sceneDuProjet, ecransDu, jourEcrit } from "@/lib/studio/modeles"
import { echeanceDAnnonceDuCalendrier, echeanceDeStoryValable, type Projet, SUPPORTS_PAR_FORMAT } from "@/lib/studio/projets"
import { blocageDeLaCreation, echeanceDeLAnnonce, motsDuPartage, nomDuFormat, ouvrirLaMiseAJour, tempsDuVisuel, TEMPS_DU_VISUEL } from "@/lib/studio/parcours"
import { POLICES_APERCU } from "../polices"
import type { EtatProjetVu } from "../actions"
import type { ExportVu, ProjetInitial, SupportVu } from "./EditeurStudio"
import type { AFaire } from "./useFichiers"
import { causeDeLEchec } from "@/lib/studio/causeDEchec"
import { Check, Circle } from "lucide-react"

const MUTED = "var(--muted)"
/** Le bouton doré du support actif : repéré par les tests et par « ouvrir sur la cible ». */
const principale = (oui: boolean) => (oui ? { "data-action-principale": "" } : {})

export type PublierProps = {
  depart: ProjetInitial; serveur: EtatProjetVu; modeleCourant: NonNullable<ReturnType<typeof modele>>
  aujourdhui: string; depuis: string
  /** Des changements attendent d'être enregistrés : rien ne se prépare ni ne se déclare. */
  modifie: boolean; nonEnregistre?: boolean; passee: boolean; bloque: boolean; plusAnnoncee: boolean; partageable: boolean
  blocage: ReturnType<typeof blocageDeLaCreation>; resoudre: () => void
  /** Le geste en cours (« export-story-1 », « partage-post-1 », « prevoir »…). */
  enCours: string | null
  /** La préparation automatique a buté sur le plafond horaire (v607). */
  pause?: boolean
  prepa: { fait: number; total: number; auto: boolean } | null
  format: FormatId; setFormat: (f: FormatId) => void; setSelection: (id: string | null) => void
  formatsVus: FormatId[]; supports: SupportVu[]; supportDe: (f: FormatId) => SupportVu | undefined
  suivis: SupportVu[]; publies: number; prets: number; attendus: number
  exports: ExportVu[]; exportDe: (f: FormatId, n?: number) => ExportVu | undefined; enEchec: ExportVu[]; manquants: AFaire[]
  bloquantsDe: (f: FormatId, n: number) => string[]
  recuperes: Set<string>; recuperer: (f: FormatId, n: number) => void
  produire: (f: FormatId, relancer: boolean, n?: number) => unknown; preparerManquants: () => unknown; relancerTout: () => unknown
  partager: (f: FormatId, n: number) => unknown; repliPartage: string | null
  support: (s: string, statut: "publie" | "ecarte" | "a_faire") => unknown
  photoEtQr: (choix: { papier?: "clair" | "" }) => unknown
  prevoir: boolean; setPrevoir: (v: boolean) => void; jourPrevu: string; setJourPrevu: (v: string) => void; prevoirStory: (jour: string | null) => unknown
  rappelerDansLAgenda: (jour: string, quoi?: "rappel" | "annonce") => void
  ecartsPublies: Record<string, string[]>
  /** v539 : les scans du QR propre à l'affiche, phrase écrite par le serveur. */
  affiche?: string | null
  /** v543 : double du geste de publication, au banc d'essai. */
  gesteInstagram?: GesteDePublication
  /** La légende, montée par l'éditeur (elle écrit dans son état). */
  legende: ReactNode
}

export function PanneauPublier(c: PublierProps) {
  const { serveur, depart, enCours, pause, modifie, nonEnregistre, passee, bloque, prepa, plusAnnoncee, aujourdhui, publies, prets, suivis, manquants, blocage, support, setSelection, setPrevoir, setJourPrevu, setFormat, recuperer, produire, jourPrevu, format, exportDe, enEchec, depuis, resoudre, rappelerDansLAgenda, prevoirStory, partageable, modeleCourant, bloquantsDe, supports, supportDe, repliPartage, relancerTout, recuperes, prevoir, preparerManquants, photoEtQr, partager, legende, formatsVus, ecartsPublies, attendus, exports } = c
  // v851 : « manquants » laissait croire qu'il fallait ces fichiers pour publier. Quand tout ce qui est à publier est prêt,
  // le reste est dit pour ce qu'il est : d'autres formats, en option.
  const suivisPrets = suivis.length > 0 && manquants.every(m => { const x = supportDe(m.f); return !x || x.statut === "ecarte" })
  const libelleManquants = suivisPrets
    ? (manquants.length > 1 ? `Préparer aussi les ${manquants.length} autres fichiers (facultatif)` : "Préparer aussi l'autre fichier (facultatif)")
    : (manquants.length > 1 ? `Préparer les ${manquants.length} fichiers manquants` : "Préparer le fichier manquant")
  // Un format « à publier » est suivi (pas écarté) ; s'il n'y en a aucun, tout reste visible comme avant.
  const estSuivi = (f: FormatId) => { const x = supportDe(f); return !!x && x.statut !== "ecarte" }
  const principaux = formatsVus.some(estSuivi) ? formatsVus.filter(estSuivi) : formatsVus
  const autres = formatsVus.filter(f => !principaux.includes(f))
  const autresOuverts = autres.includes(format)
  const ligne = (f: FormatId, i: number) => {
          const s = supportDe(f)
          const sur = ecransDu(modeleCourant, f, serveur.faits)
          // UX §4 : sur le support ACTIF (celui de l'aperçu), UNE action dorée — celle de l'étape où il en est :
          // préparer → réessayer → partager (sinon télécharger) → « C'est publié » une fois le fichier récupéré.
          // Les autres supports gardent leurs gestes, sans or. Déclarer reste un geste explicite.
          const actif = format === f
          const aDeclarer = !!s && !passee && (s.statut !== "publie" || s.a_relire)
          const recupere = (n: number) => recuperes.has(`${serveur.version}-${f}-${n}`) || !!exportDe(f, n)?.telecharge_le
          const etapeDe = (n: number): "preparer" | "reessayer" | "partager" | "telecharger" | "publie" | null => {
            if (!actif || passee || modifie) return null
            const ex = exportDe(f, n)
            const produit = depart.actif && !plusAnnoncee
            if (!ex) return produit && !bloquantsDe(f, n).length ? "preparer" : null
            if (ex.statut === "echec") return produit ? "reessayer" : null
            if (ex.statut !== "pret" || bloque) return null
            if (!recupere(n)) return partageable ? "partager" : "telecharger"
            return aDeclarer && sur === 1 ? "publie" : null
          }
          // Plusieurs écrans (programme) : l'or va au PREMIER écran qui attend un geste, pas à chacun.
          const ecransDuSupport = Array.from({ length: sur }, (_, k) => k + 1)
          const premierAAgir = ecransDuSupport.find(n => etapeDe(n) !== null)
          const primaireDe = (n: number) => (n === premierAAgir ? etapeDe(n) : null)
          const toutRecupere = ecransDuSupport.every(recupere)
          // Le déclarer publié (ou revenir en arrière).
          // Fichiers fermés par une vérification : déclarer publié est impossible, le bouton grisé n'est plus montré.
          const actionPublie = (doree: boolean) => s && !passee && !(bloque && blocage && !modifie && aDeclarer) ? (
            aDeclarer
              ? <Button size="sm" variant={doree ? "primary" : s.a_relire ? "secondary" : "ghost"} {...principale(doree)} disabled={bloque || modifie} loading={enCours === `support-${s.support}-publie`} onClick={() => support(s.support, "publie")}>{s.a_relire ? "J'ai publié la nouvelle version" : f === "a4" || f === "paysage" ? "Marquer comme affiché" : "Marquer comme publié"}</Button>
              : <Button size="sm" variant="ghost" loading={enCours === `support-${s.support}-a_faire`} onClick={() => support(s.support, "a_faire")}>Remettre à publier</Button>
          ) : null
          return (
            <li key={f} data-cible={`format:${f}`} style={{ display: "flex", gap: 10, padding: "8px 0", borderTop: i ? "1px solid var(--line)" : undefined, alignItems: "flex-start" }}>
              {/* La vignette du fichier : un clic le montre en grand dans l'aperçu. */}
              <button type="button" onClick={() => { setFormat(f); setSelection(null) }} aria-label={`Voir « ${nomDuFormat(f)} » dans l'aperçu`} aria-pressed={format === f}
                style={{ flexShrink: 0, width: 56, minHeight: 44, display: "flex", justifyContent: "center", alignItems: "center", padding: 0, lineHeight: 0, cursor: "pointer", background: "none", borderRadius: 5, overflow: "hidden", border: format === f ? "2px solid color-mix(in srgb, var(--ink) 45%, transparent)" : "2px solid transparent" }}>
                <RenduScene scene={(sc => (depart.essai ? avecFiligrane(sc) : sc))(sceneDuProjet(modeleCourant, f, serveur.faits, depart.identite, serveur.retouches, { ecran: 1, aConfirmer: serveur.a_confirmer }))} largeur={f === "story" || f === "rappel" ? 40 : f === "paysage" ? 56 : 52} polices={POLICES_APERCU} />
              </button>
              <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{nomDuFormat(f)}</span>
                {s?.statut === "publie" && <Badge tone={s.a_relire || serveur.etat === "source_annulee" ? "warning" : "success"}>{serveur.etat === "source_annulee" ? "Publié · à retirer" : s.a_relire ? "Publié · ancienne version" : "Publié"}</Badge>}
                {s?.statut === "ecarte" && <Badge tone="neutral">Pas publié</Badge>}
                {/* Choix rare : un lien discret plutôt qu'un troisième bouton par fichier. */}
                {/* v841 : le geste rare passe dans un « ⋯ » par ligne (le même lien souligné, quatre fois, à droite). */}
                {s && !passee && s.statut === "a_faire" && (
                  <details className="studio-plus" style={{ marginLeft: "auto", position: "relative" }}>
                    <summary aria-label={`Plus d'actions : ${nomDuFormat(f)}`} style={{ listStyle: "none", cursor: "pointer", minWidth: 44, minHeight: 44, display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: 9, fontSize: 18, color: MUTED }}>⋯</summary>
                    <div style={{ position: "absolute", right: 0, top: "100%", zIndex: 5, padding: "6px 10px", borderRadius: 9, border: "1px solid var(--line)", background: "var(--surface-2, #121110)", whiteSpace: "nowrap", boxShadow: "0 6px 24px rgba(0,0,0,.45)" }}>
                      <LienGeste discret attente={enCours === `support-${s.support}-ecarte`} onClick={() => support(s.support, "ecarte")}>
                        Je n'utilise pas ce visuel
                      </LienGeste>
                    </div>
                  </details>
                )}
              </div>
              {/* L11 : la boucle de l'écran de la salle prend toute annonce publiée ; ici, celle-ci se met en pause (ou revient). */}
              {f === "paysage" && !passee && (!s || s.statut === "ecarte") && (
                <span data-ecran-pause={s?.statut === "ecarte" ? "oui" : "non"} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 13, color: MUTED, marginTop: -2 }}>
                  {s?.statut === "ecarte"
                    ? <>Hors de l&apos;écran de la salle.<LienGeste attente={enCours === "support-ecran-a_faire"} onClick={() => support("ecran", "a_faire")}>Remettre sur l&apos;écran</LienGeste></>
                    : <>{/* v849 : dire l'état avant le geste (« Retirer » sans contexte ne se comprenait pas) */}Passe sur l&apos;écran de la salle avec vos annonces publiées.<LienGeste discret attente={enCours === "support-ecran-ecarte"} onClick={() => support("ecran", "ecarte")}>Ne pas l&apos;y montrer</LienGeste></>}
                </span>
              )}
              {/* C2 : les trois temps du visuel, en clair. Publié (ou écarté), le badge suffit. */}
              {s && s.statut === "a_faire" && !passee && (() => {
                const t = tempsDuVisuel({ prepare: ecransDuSupport.every(n => exportDe(f, n)?.statut === "pret"), recupere: toutRecupere, publie: false })
                return (
                  <span data-temps={t.faits} aria-label={t.phrase} role="img" style={{ display: "flex", columnGap: 14, rowGap: 4, alignItems: "center", flexWrap: "wrap", fontSize: 13, marginTop: -2 }}>{/* Sans « · » : replié, il restait seul en tête de ligne (26 déc., 320 px). */}
                    {TEMPS_DU_VISUEL.map((nom, k) => (
                      <span key={nom} aria-hidden style={{ display: "inline-flex", gap: 6, alignItems: "center", color: k < t.faits ? "var(--success)" : k === t.faits ? "var(--gold, #C9A84C)" /* v849 : l'étape suivante en or, pas en blanc (on la croyait faite) */ : MUTED, fontWeight: k === t.faits ? 600 : 400 }}>
                        {/* v841 : coche (fait), rond (à faire) — des numéros mêlés aux coches se lisaient mal. */}
                        {k < t.faits ? <Check size={13} strokeWidth={2.4} aria-hidden /> : <Circle size={11} strokeWidth={2} aria-hidden />}{nom}
                      </span>
                    ))}
                  </span>
                )
              })()}
              {/* P1.4 : diffusé puis changé — ce qui a bougé, et la version à rediffuser. */}
              {s?.statut === "publie" && s.a_relire && !passee && (
                <span role="status" style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, marginTop: -2 }}>
                  {(ecartsPublies[s.support] ?? []).map(l => <span key={l} style={{ color: "var(--warning)" }}>{l}</span>)}
                  <LienGeste onClick={() => { setFormat(f); setSelection(null); document.querySelector("[data-apercu-studio]")?.scrollIntoView({ block: "center", behavior: "smooth" }) }}>
                    {ouvrirLaMiseAJour(s.support)}
                  </LienGeste>
                </span>
              )}
              {f === "a4" && sur === 1 && c.affiche && <p data-scans-affiche style={{ margin: 0, fontSize: 13, color: MUTED }}>{c.affiche}</p>}
              {/* v850 : les options d'impression de l'affiche regroupées dans un seul cadre (fond blanc, autres papiers, imprimeur). */}
              {f === "a4" && (!passee || (sur === 1 && depart.actif && !plusAnnoncee)) && (
                <div role="group" aria-label="Impression de l'affiche" data-impression style={{ display: "flex", flexDirection: "column", gap: 8, borderLeft: "2px solid var(--line)", paddingLeft: 12, marginTop: 2 }}>
                {/* P1.6 : sur la ligne de l'affiche, le fond blanc à portée et le geste d'après. */}
                {f === "a4" && !passee && (
                  <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 13, color: MUTED }}>
                    <Switch label="Fond blanc" checked={serveur.faits.papier === "clair"} disabled={modifie || !depart.actif || enCours === "photo-qr"} onChange={clair => { setFormat("a4"); setSelection(null); photoEtQr({ papier: clair ? "clair" : "" }) }} />
                    Imprimez en A4, puis testez le QR.
                  </span>
                )}
                {/* v530 : la même affiche en A5, en A3, ou en chevalet de table — tirée à la demande. */}
                {f === "a4" && sur === 1 && depart.actif && !plusAnnoncee && (
                  <AutresPapiers projetId={depart.id} version={serveur.version} depuis={depuis} ferme={modifie || bloque} essai={!!depart.essai} />
                )}
                </div>
              )}
              {/* P2.2 : « Prévoir pour… » — le jour où publier la story d'annonce, choisi par le gérant. */}
              {s?.support === "story" && s.statut === "a_faire" && depart.usage === "soiree" && !passee && !bloque && (() => {
                const prevue = echeanceDeStoryValable(s.echeance, { usage: depart.usage, faits: serveur.faits, a_confirmer: serveur.a_confirmer, etat: serveur.etat as Projet["etat"] }, aujourdhui)
                if (prevoir) return (
                  <span role="group" aria-label="Prévoir la story d'annonce" style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
                    <Input type="date" label="Prévoir pour le" value={jourPrevu} min={aujourdhui} max={serveur.faits.date} onChange={e => setJourPrevu(e.target.value)} />
                    <Button size="sm" variant="secondary" disabled={!jourPrevu} loading={enCours === "prevoir"} onClick={() => prevoirStory(jourPrevu)}>Enregistrer</Button>
                    <Button size="sm" variant="ghost" onClick={() => setPrevoir(false)}>Annuler</Button>
                  </span>
                )
                return (
                  <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 13, color: MUTED, marginTop: -4 }}>
                    {prevue ? <>{prevue === aujourdhui ? "À publier aujourd'hui" : `À publier le ${jourEcrit(prevue)}`}
                      {prevue !== aujourdhui && <LienGeste onClick={() => rappelerDansLAgenda(prevue, "annonce")}>Ajouter à mon agenda</LienGeste>}
                      <LienGeste discret onClick={() => { setJourPrevu(prevue); setPrevoir(true) }}>Changer</LienGeste>
                      <LienGeste discret disabled={enCours === "prevoir"} onClick={() => prevoirStory(null)}>Retirer</LienGeste>
                    </> : <>
                      {s.echeance && <span style={{ color: "var(--warning)" }}>Le jour prévu ne convient plus.</span>}
                      {/* v536 : sans jour choisi, le calendrier en donne un — trois jours avant la soirée. */}
                      {(() => {
                        const conseille = echeanceDAnnonceDuCalendrier({ usage: depart.usage, faits: serveur.faits, a_confirmer: serveur.a_confirmer, etat: serveur.etat as Projet["etat"] }, aujourdhui)
                        return conseille ? <span data-annonce-conseillee={conseille}>{conseille === aujourdhui ? "À publier aujourd'hui : la soirée approche." : `Conseillé : à publier le ${jourEcrit(conseille)}, trois jours avant.`}</span> : null
                      })()}
                      <LienGeste onClick={() => { setJourPrevu(echeanceDeLAnnonce(serveur.faits.date, aujourdhui) ?? aujourdhui); setPrevoir(true) }}>Choisir le jour de publication…</LienGeste>
                    </>}
                  </span>
                )
              })()}
              {/* L'échéance du rappel sur sa ligne, avec de quoi ne pas l'oublier. */}
              {s?.support === "rappel" && s.statut === "a_faire" && s.echeance && (
                <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 13, color: MUTED, marginTop: -4 }}>
                  À publier le {jourEcrit(s.echeance)}
                  {!passee && !bloque && (
                    <LienGeste onClick={() => rappelerDansLAgenda(s.echeance!)}>
                      Me le rappeler
                    </LienGeste>
                  )}
                </span>
              )}
              {Array.from({ length: sur }, (_, k) => k + 1).map(n => {
                const ex = exportDe(f, n)
                const cle = `export-${f}-${n}`
                const bloquants = bloquantsDe(f, n)
                const primaire = primaireDe(n)
                return (
                  <div key={cle} style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {(sur > 1 || FORMATS[f].sortie === "pdf") && <span style={{ fontSize: 13, color: MUTED }}>{sur > 1 ? `Écran ${n}/${sur}` : "PDF"}</span>}
                    {ex?.statut === "pret" ? (
                      <>
                        {bloque
                          // 26 déc. : répétée sur chaque ligne, la vérification se lisait quatre fois. Elle reste
                          // sur la ligne du format affiché (elle y ramène une fois faite) et en tête du panneau.
                          ? blocage && !modifie
                            ? actif ? <Button size="sm" variant="secondary" onClick={resoudre}>{blocage.action}</Button> : null
                            : <Button size="sm" variant="secondary" disabled title="Fichiers fermés">Télécharger</Button>
                          : <ButtonLink size="sm" variant={primaire === "telecharger" ? "primary" : "secondary"} {...principale(primaire === "telecharger")} onClick={() => recuperer(f, n)} href={`/api/studio/fichier?projet=${depart.id}&format=${f}&version=${serveur.version}&ecran=${n}${depuis}`}>Télécharger</ButtonLink>}
                        {partageable && !bloque && <Button size="sm" variant={primaire === "partager" ? "primary" : "ghost"} {...principale(primaire === "partager")} loading={enCours === `partage-${f}-${n}`} onClick={() => partager(f, n)}>Partager</Button>}
                        {/* v543 : publication directe — compte relié, formule complète, rien à enregistrer ni à vérifier. */}
                        {depart.instagram && !depart.essai && depart.actif && !bloque && !modifie && !passee && !plusAnnoncee && SUPPORTS_INSTAGRAM[SUPPORTS_PAR_FORMAT[f]] === f && (
                          <PublierSurInstagram key={`ig-${f}-${n}-${serveur.version}`} projetId={depart.id} support={SUPPORTS_PAR_FORMAT[f]} ecran={n} version={serveur.version} compte={depart.instagram.nom}
                            story={STORIES_INSTAGRAM.has(SUPPORTS_PAR_FORMAT[f])} legende={legendeFinale(depart.usage, serveur.faits, serveur.a_confirmer).texte} geste={c.gesteInstagram}
                            dejaPublie={depart.instagram.publiees.includes(`${SUPPORTS_PAR_FORMAT[f]}-${n}`)}
                            apercu={<RenduScene scene={sceneDuProjet(modeleCourant, f, serveur.faits, depart.identite, serveur.retouches, { ecran: n, aConfirmer: serveur.a_confirmer })} largeur={f === "story" || f === "rappel" ? 150 : 220} polices={POLICES_APERCU} />} />
                        )}
                        {repliPartage === `${f}-${n}` && !bloque && (
                          <span role="status" style={{ width: "100%", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 13 }}>
                            {motsDuPartage(f).repli}
                            <ButtonLink size="sm" variant="ghost" onClick={() => recuperer(f, n)} href={`/api/studio/fichier?projet=${depart.id}&format=${f}&version=${serveur.version}&ecran=${n}${depuis}`}>{motsDuPartage(f).bouton}</ButtonLink>
                          </span>
                        )}
                      </>
                    ) : ex?.statut === "echec" ? (
                      <span data-cible="echec" style={{ display: "contents" }}><Badge tone="warning">Échec</Badge><Button size="sm" variant={primaire === "reessayer" ? "primary" : "secondary"} {...principale(primaire === "reessayer")} loading={enCours === cle} disabled={modifie || !depart.actif || plusAnnoncee} onClick={() => produire(f, true, n)}>Réessayer</Button>
                        {/* G1 : la cause, en clair, sous la ligne — elle était chargée mais jamais montrée. */}
                        <span data-cause-echec style={{ width: "100%", fontSize: 13, color: MUTED }}>{causeDeLEchec(ex.erreur)}</span></span>
                    ) : ex?.statut === "en_cours" ? (
                      <><Badge tone="neutral">En cours…</Badge>{/* Un rendu interrompu se reprend : le serveur refuse tant qu'il tourne vraiment (3 min). */}<Button size="sm" variant="ghost" loading={enCours === cle} disabled={modifie || !depart.actif || plusAnnoncee} onClick={() => produire(f, true, n)}>Relancer si bloqué</Button></>
                    ) : plusAnnoncee ? null : (
                      <Button size="sm" variant={primaire === "preparer" ? "primary" : "secondary"} {...principale(primaire === "preparer")} loading={enCours === cle} disabled={modifie || !depart.actif || bloquants.length > 0} onClick={() => produire(f, false, n)}>{enCours === cle ? "Préparation en cours…" : "Préparer le fichier"}</Button>
                    )}
                    {sur === 1 && actionPublie(primaire === "publie")}
                    {!ex && bloquants.length > 0 && !modifie && <p role="status" style={{ margin: 0, width: "100%", fontSize: 13, color: "var(--danger)" }}>À corriger d&apos;abord : {bloquants.join(" ")}</p>}
                  </div>
                )
              })}
              {sur > 1 && s && !passee && <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{actionPublie(actif && toutRecupere && aDeclarer && !bloque && !modifie)}</div>}
              </div>
            </li>
          )
  }
  const boutonManquants = manquants.length > 0 && depart.actif && (
    <Button variant="ghost" fullWidth loading={enCours === "manquants" || !!prepa?.auto} disabled={(!!enCours && enCours !== "manquants") || !!prepa?.auto} onClick={preparerManquants}>
      {enCours === "manquants" ? "Préparation en cours…" : libelleManquants}
    </Button>
  )
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {modifie && <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>{attenteDeLEnregistrement(!!nonEnregistre, "les fichiers suivront cette nouvelle version")}</p>}
      {prepa && (
        <p role="status" data-preparation style={{ margin: 0, fontSize: 13, color: MUTED, display: "flex", flexDirection: "column", gap: 4 }}>
          <span>Préparation des fichiers… {prepa.fait} sur {prepa.total}</span>
          <span aria-hidden style={{ height: 4, borderRadius: 2, background: "var(--line)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: `${Math.round((prepa.fait / prepa.total) * 100)}%`, background: "var(--gold, #C9A84C)", transition: "width .3s" }} /></span>
        </p>
      )}
      {passee && <p role="status" style={{ margin: 0, fontSize: 13, color: MUTED }}>{depart.usage === "soiree" ? "Cette soirée est passée" : depart.usage === "fermeture" ? "Cette fermeture est terminée" : "Cette période est terminée"} : plus rien à publier. {bloque ? "Ses fichiers n'ont jamais été validés : ils restent fermés." : "Les fichiers restent téléchargeables."}</p>}
      {(serveur.etat === "source_annulee" || serveur.faits.statut === "annulee" || serveur.faits.statut === "reportee") && supports.some(x => x.statut === "publie") && !passee && (
        <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>Les visuels déjà diffusés restent à retirer.</p>
      )}
      {blocage && !modifie && (
        <div role="status" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 13 }}>
          <span style={{ color: "var(--warning)" }}>Les fichiers s&apos;ouvrent après cette vérification.</span>
          <Button size="sm" onClick={resoudre}>{blocage.action}</Button>
        </div>
      )}
      {suivis.length > 0 && !passee && (
        <div role="status" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 14 }}>{publies === suivis.length ? <strong>Tout est publié</strong> : <><strong>{publies} publié{publies > 1 ? "s" : ""} sur {suivis.length} à publier</strong>{formatsVus.length > suivis.length && <span style={{ color: MUTED }}> · les autres formats sont en option</span>}</>}</span>
          <span aria-hidden style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <span style={{ display: "block", height: "100%", width: `${Math.round((publies / suivis.length) * 100)}%`, background: "var(--success)", transition: "width .3s" }} />
          </span>
        </div>
      )}
      {/* UX §4, v837 : les gestes groupés, ensemble, EN TÊTE — « Tout télécharger » ne se cherche plus au bas d'une longue liste. */}
      {((manquants.length > 0 && depart.actif && !(suivisPrets && autres.length)) || (prets > 1 && !modifie && !bloque) || (enEchec.length > 1 && !plusAnnoncee)) && (
        <div role="group" aria-labelledby="tous-les-fichiers" style={{ borderBottom: "1px solid var(--line)", paddingBottom: 10, display: "flex", flexDirection: "column", gap: 8 }}>
          <h3 id="tous-les-fichiers" style={{ margin: 0, fontSize: 14 }}>Tous les fichiers</h3>
          {pause && manquants.length > 0 && depart.actif && (
            <p role="status" data-pause style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>La préparation automatique est en pause : beaucoup de fichiers ont été demandés en peu de temps. Elle reprend dans l&apos;heure ; le bouton ci-dessous reste disponible.</p>
          )}
          {/* v856 : les fichiers facultatifs passent APRÈS « Télécharger » (l'action utile d'abord). */}
          {!suivisPrets && boutonManquants}
          {enEchec.length > 1 && !plusAnnoncee && (
            <Button variant="secondary" fullWidth loading={enCours === "tout"} disabled={modifie || !depart.actif || (!!enCours && enCours !== "tout")} onClick={relancerTout}>Réessayer les {enEchec.length} fichiers en échec</Button>
          )}
          {/* Tout d'un coup : un .zip des fichiers prêts et la légende. */}
          {prets > 1 && !modifie && !bloque && (
            <ButtonLink href={`/api/studio/pack?projet=${depart.id}${depuis}`} variant="secondary" fullWidth onClick={() => exports.filter(x => x.statut === "pret" && x.version === serveur.version).forEach(x => recuperer(x.format, x.ecran ?? 1))} /* v849 : récupérer ce qui est prêt est le but de l'écran — il passe devant « Préparer » */>
              {prets === attendus ? `Tout télécharger (${prets} fichiers + légende)` : `Télécharger les ${prets} prêts + légende`}
            </ButtonLink>
          )}
          {/* v857 : facultatifs prêts à préparer → le bouton vit dans « Autres formats » (sauf s'il n'y a pas de repli). */}
          {suivisPrets && !autres.length && boutonManquants}
        </div>
      )}
      {/* v857 : les formats à publier d'abord ; les autres (carré, écran, affiche…) repliés — l'onglet faisait 2 700 px. */}
      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column" }}>
        {principaux.map((f, i) => ligne(f, i))}
      </ul>
      {autres.length > 0 && (
        <details data-autres-formats open={autresOuverts || undefined} style={{ borderTop: "1px solid var(--line)" }}>
          <summary className="studio-pli" style={{ cursor: "pointer", fontSize: 14, fontWeight: 600, padding: "12px 0" }}>
            <span>Autres formats <span style={{ fontWeight: 400, color: MUTED }}>· {autres.map(nomDuFormat).join(", ")} (facultatif)</span></span>
          </summary>
          {suivisPrets && boutonManquants && <div style={{ paddingBottom: 8 }}>{boutonManquants}</div>}
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column" }}>
            {autres.map((f, i) => ligne(f, i))}
          </ul>
        </details>
      )}
      {legende}
    </div>
  )
}
