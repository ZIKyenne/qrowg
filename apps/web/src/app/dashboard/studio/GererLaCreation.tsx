"use client"

// Gérer une annonce (v527) : la renommer, la copier, la mettre de côté (E7, depuis la liste), revenir à une
// version précédente, la supprimer. Une seule fenêtre, ouverte depuis la liste (⋯) et
// depuis l'éditeur — les mêmes gestes aux deux endroits.
//
// Supprimer est le seul geste sans retour : il se confirme dans la fenêtre,
// en disant ce qui part avec la création.

import { useEffect, useRef, useState } from "react"
import { Modal } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { RenduScene } from "@/lib/studio/RenduScene"
import { jourEcrit, modele, sceneDuProjet } from "@/lib/studio/modeles"
import { titreDuProjet } from "@/lib/studio/titres"
import { aUneDate, dateDeVersion, dateValide, faitsRenommes, resumeDeVersion, INTITULE_MAX, type VersionVue } from "@/lib/studio/gestion"
import type { Identite } from "@/lib/studio/identite"
import type { Retouches } from "@/lib/studio/scene"
import type { Usage } from "@/lib/studio/changements"
import { POLICES_APERCU } from "./polices"
import { PHRASE_SANS_REPONSE } from "@/lib/studio/lectures"
import { libelleNePlusSuivre } from "@/lib/studio/miseDeCote"
import { enSerie, phraseDeLaSerie, refusDeSerie } from "@/lib/studio/serie"
import { dupliquerProjet, mettreDeCote, mettreEnSerie, renommerProjet, revenirALaVersion, supprimerProjet, versionsDuProjet, type EtatProjetVu } from "./actions"

const MUTED = "var(--muted)"

/** Les gestes du serveur ; doublés au banc d'essai. */
export type GestesDeGestion = { renommer: typeof renommerProjet; dupliquer: typeof dupliquerProjet; supprimer: typeof supprimerProjet; versions: typeof versionsDuProjet; revenir: typeof revenirALaVersion; mettreDeCote?: typeof mettreDeCote; serie?: typeof mettreEnSerie }
// Lus à l'ouverture de la fenêtre, pas au chargement du module : un écran qui ne l'ouvre jamais ne les touche pas.
const gestesDuServeur = (): GestesDeGestion => ({ renommer: renommerProjet, dupliquer: dupliquerProjet, supprimer: supprimerProjet, versions: versionsDuProjet, revenir: revenirALaVersion, mettreDeCote, serie: mettreEnSerie })

export type CreationGeree = { id: string; usage: Usage; faits: Record<string, string>; version: number; modele_id: string; retouches?: Retouches; identite: Identite; sourceType?: string; nonSuivie?: boolean }

export function GererLaCreation({ creation: c, actif = true, peutSupprimer = true, onFermer, onRenomme, onDuplique, onSupprime, onSerie, retour, miseDeCote, gestes: gestesRecus }: {
  creation: CreationGeree
  /** Formule sans Studio : on peut encore supprimer, rien d'autre. */
  actif?: boolean
  /** v622 (E7) : seuls le propriétaire et les administrateurs suppriment (le serveur le refuse aussi) — sinon, le geste n'est pas montré. */
  peutSupprimer?: boolean
  onFermer: () => void
  onRenomme: (intitule: string) => void
  onDuplique: (id: string) => void
  onSupprime: () => void
  /** L5 : la série lancée ou arrêtée. */
  onSerie?: (oui: boolean) => void
  /** Dans l'éditeur seulement : revenir à une version. `empeche` dit pourquoi ce n'est pas possible maintenant. */
  retour?: { empeche?: string; onRevenu: (projet: EtatProjetVu) => void }
  /** E7 (depuis la liste) : la création est-elle de côté, et que faire une fois le geste fait. */
  miseDeCote?: { deCote: boolean; onChange: (deCote: boolean) => void }
  gestes?: GestesDeGestion
}) {
  const [gestes] = useState(() => gestesRecus ?? gestesDuServeur())
  const automatique = titreDuProjet({ usage: c.usage, faits: faitsRenommes(c.faits, "") })
  const [nom, setNom] = useState(c.faits.intitule ?? "")
  const [enCours, setEnCours] = useState<string | null>(null)
  // v622 (E7) : le refus s'affiche SOUS le bouton qui l'a provoqué, pas en bas de la fenêtre.
  const [refus, setRefus] = useState<{ quoi: string; phrase: string } | null>(null)
  const refusDe = (...quois: string[]) => refus && quois.some(q => refus.quoi.startsWith(q)) ? <p role="alert" style={{ margin: 0, fontSize: 13, color: "var(--danger)" }}>{refus.phrase}</p> : null
  const [aSupprimer, setASupprimer] = useState(false)
  // I4 : le bouton touché disparaît à l'ouverture de la confirmation — le focus va sur « Garder »
  // (le geste sans risque), et revient sur « Supprimer… » si l'on garde.
  const garder = useRef<HTMLButtonElement>(null)
  const ouvrirSuppression = useRef<HTMLButtonElement>(null)
  const ouverteUneFois = useRef(false)
  useEffect(() => {
    if (aSupprimer) { ouverteUneFois.current = true; garder.current?.focus() }
    else if (ouverteUneFois.current) ouvrirSuppression.current?.focus()
  }, [aSupprimer])
  /** E7 : la date d'une copie « pour une autre date » ; vide, la copie garde celle de l'original. */
  const [dateCopie, setDateCopie] = useState("")
  const datee = aUneDate(c.usage) && dateValide(dateCopie)
  const [versions, setVersions] = useState<VersionVue[] | null>(null)
  /** L5 : l'annonce revient-elle chaque semaine ? */
  const [serie, setSerie] = useState(() => enSerie(c.faits))
  const refusSerie = refusDeSerie(c.usage, c.faits)
  useEffect(() => { setNom(c.faits.intitule ?? "") }, [c.faits.intitule])

  // UN GESTE À LA FOIS (v597, repris ici en v839 avec le seul bouton « Dupliquer ») : l'état React arrive
  // un rendu trop tard, deux touchers rapprochés faisaient deux copies.
  const enVol = useRef(false)
  async function faire<R extends { ok: boolean; phrase?: string }>(quoi: string, geste: () => Promise<R>): Promise<(R & { ok: true }) | null> {
    if (enVol.current) return null
    enVol.current = true
    setEnCours(quoi); setRefus(null)
    const r = await geste().catch(() => null)
    enVol.current = false
    setEnCours(null)
    if (!r || !r.ok) { setRefus({ quoi, phrase: r?.phrase ?? PHRASE_SANS_REPONSE }); return null }
    return r as R & { ok: true }
  }
  const renommer = async () => { const r = await faire("renommer", () => gestes.renommer(c.id, nom)); if (r) { setNom(r.intitule); onRenomme(r.intitule) } }
  const dupliquer = async () => { const r = await faire("dupliquer", () => (datee ? gestes.dupliquer(c.id, dateCopie) : gestes.dupliquer(c.id))); if (r) onDuplique(r.id) }
  const supprimer = async () => { const r = await faire("supprimer", () => gestes.supprimer(c.id)); if (r) onSupprime() }
  const voirLesVersions = async () => { const r = await faire("versions", () => gestes.versions(c.id)); if (r) setVersions(r.versions) }
  const basculer = async () => {
    if (!miseDeCote || !gestes.mettreDeCote) return
    const vers = !miseDeCote.deCote
    const r = await faire("de-cote", () => gestes.mettreDeCote!(c.id, vers))
    if (r) miseDeCote.onChange(vers)
  }
  // A7 : pour une annonce venue de la page, « Supprimer » devient « Ne plus suivre » (la trace reste, rien ne renaît).
  const nePlusSuivre = miseDeCote && gestes.mettreDeCote && !c.nonSuivie ? libelleNePlusSuivre(c.usage, c.sourceType) : null
  const cesserDeSuivre = async () => {
    if (!miseDeCote || !gestes.mettreDeCote) return
    const r = await faire("suivi", () => gestes.mettreDeCote!(c.id, true, { nePlusSuivre: true }))
    if (r) miseDeCote.onChange(true)
  }
  const basculerSerie = async () => {
    if (!gestes.serie) return
    const r = await faire("serie", () => gestes.serie!(c.id, !serie))
    if (r) { setSerie(r.serie); onSerie?.(r.serie) }
  }
  const revenir = async (v: number) => { const r = await faire(`revenir-${v}`, () => gestes.revenir(c.id, c.version, v)); if (r && retour) { retour.onRevenu(r.projet); onFermer() } }

  const nomChange = nom.trim() !== (c.faits.intitule ?? "")
  const section = { display: "flex", flexDirection: "column", gap: 8, paddingTop: 14, borderTop: "1px solid var(--line)" } as const
  const titreDeSection = { margin: 0, fontSize: 14, fontWeight: 600, color: "var(--ink)" } as const

  return (
    <Modal open onClose={onFermer} title="Gérer cette annonce" maxWidth={520}>
      <div data-gestion style={{ display: "flex", flexDirection: "column", gap: 14, fontSize: 14, color: "var(--ink)" }}>
        <form onSubmit={e => { e.preventDefault(); if (nomChange && !enCours) void renommer() }} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Input label="Nom de l'annonce" value={nom} maxLength={INTITULE_MAX} disabled={!actif} placeholder={automatique} onChange={e => setNom(e.target.value)}
            hint={`Pour vous y retrouver dans la liste : il n'apparaît pas sur le visuel. Vide, le nom automatique revient : « ${automatique} ».`} />
          <div><Button type="submit" size="sm" variant="secondary" data-geste="renommer" disabled={!actif || !nomChange || !!enCours} loading={enCours === "renommer"}>Renommer</Button></div>
          {refusDe("renommer")}
        </form>

        <div style={section}>
          <h3 style={titreDeSection}>Dupliquer</h3>
          <p style={{ margin: 0, fontSize: 13, color: MUTED, lineHeight: 1.5 }}>Une copie indépendante, au même style et avec les mêmes textes. Rien n'y est marqué comme publié.</p>
          {aUneDate(c.usage) && (
            <Input type="date" label="Pour une autre date (facultatif)" value={dateCopie} disabled={!actif} data-date-copie onChange={e => setDateCopie(e.target.value)}
              hint={datee ? "La copie prend cette date ; une annulation ou un report de l'original ne la suit pas." : "Laissez vide pour garder la date de l'original."} />
          )}
          <div><Button size="sm" variant="secondary" data-geste="dupliquer" onClick={dupliquer} disabled={!actif || !!enCours} loading={enCours === "dupliquer"}>{datee ? `Dupliquer pour le ${jourEcrit(dateCopie)}` : "Dupliquer cette annonce"}</Button></div>
          {refusDe("dupliquer")}
        </div>

        {aUneDate(c.usage) && gestes.serie && (
          <div style={section} data-serie={serie ? "oui" : "non"}>
            <h3 style={titreDeSection}>Chaque semaine</h3>
            <p style={{ margin: 0, fontSize: 13, color: MUTED, lineHeight: 1.5 }}>{refusSerie && !serie ? refusSerie : phraseDeLaSerie(c.faits.date, serie)}</p>
            <div><Button size="sm" variant="secondary" data-geste={serie ? "arreter-serie" : "lancer-serie"} onClick={basculerSerie} disabled={(!serie && (!actif || !!refusSerie)) || !!enCours} loading={enCours === "serie"}>{serie ? "Arrêter la série" : "Refaire chaque semaine"}</Button></div>
            {refusDe("serie")}
          </div>
        )}

        {miseDeCote && (
          <div style={section} data-mise-de-cote>
            <h3 style={titreDeSection}>{miseDeCote.deCote ? "Reprendre" : "Mettre de côté"}</h3>
            <p style={{ margin: 0, fontSize: 13, color: MUTED, lineHeight: 1.5 }}>
              {miseDeCote.deCote
                ? "Elle revient dans vos rappels, sur l'écran de la salle et dans le calendrier, là où elle en était."
                : "Elle sort de vos rappels, de l'écran de la salle et du calendrier. Rien n'est supprimé : vous la reprenez quand vous voulez."}
            </p>
            <div><Button size="sm" variant="secondary" data-geste={miseDeCote.deCote ? "reprendre" : "mettre-de-cote"} onClick={basculer} disabled={(!actif && miseDeCote.deCote) || !!enCours} loading={enCours === "de-cote"}>{miseDeCote.deCote ? "Reprendre cette annonce" : "Mettre de côté"}</Button></div>
            {refusDe("de-cote")}
          </div>
        )}

        {retour && (
          <div style={section} data-versions>
            <h3 style={titreDeSection}>Versions précédentes</h3>
            {versions === null ? (
              <>
                <p style={{ margin: 0, fontSize: 13, color: MUTED, lineHeight: 1.5 }}>Chaque version dont les fichiers ont été préparés est gardée. Y revenir crée une nouvelle version : l'actuelle n'est pas perdue.</p>
                <div><Button size="sm" variant="secondary" data-geste="versions" onClick={voirLesVersions} disabled={!!enCours} loading={enCours === "versions"}>Voir les versions précédentes</Button></div>
              </>
            ) : versions.length === 0 ? (
              <p role="status" style={{ margin: 0, fontSize: 13, color: MUTED, lineHeight: 1.5 }}>Aucune version précédente : une version est gardée dès que ses fichiers ont été préparés, puis remplacée par une autre.</p>
            ) : (
              <>
                {retour.empeche && <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--warning)" }}>{retour.empeche}</p>}
                <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
                  {versions.map(v => {
                    const m = modele(v.modele_id, c.usage)
                    const lignes = resumeDeVersion(c.usage, v, { modele_id: c.modele_id, faits: c.faits, retouches: c.retouches })
                    return (
                      <li key={v.version} data-version={v.version} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                        {m && (
                          <div aria-hidden style={{ width: 44, flexShrink: 0, borderRadius: 4, overflow: "hidden", lineHeight: 0 }}>
                            <RenduScene scene={sceneDuProjet(m, m.formats.includes("story") ? "story" : m.formats[0], v.faits, c.identite, (v.retouches ?? {}) as Retouches)} largeur={44} polices={POLICES_APERCU} />
                          </div>
                        )}
                        <span style={{ flex: "1 1 180px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                          <strong style={{ fontSize: 14 }}>Version {v.version}{dateDeVersion(v.le) ? <span style={{ fontWeight: 400, color: MUTED }}> · {dateDeVersion(v.le)}</span> : null}</strong>
                          {(lignes.length ? lignes : ["Même image que la version actuelle"]).map(l => <span key={l} style={{ fontSize: 13, color: MUTED, lineHeight: 1.4, overflowWrap: "anywhere" }}>{l}</span>)}
                        </span>
                        {/* Même image : y revenir ne changerait rien — pas de bouton. */}
                        {lignes.length > 0 && <Button size="sm" variant="secondary" data-geste="revenir" onClick={() => revenir(v.version)} disabled={!actif || !!enCours || !!retour.empeche} loading={enCours === `revenir-${v.version}`}>Revenir à cette version</Button>}
                      </li>
                    )
                  })}
                </ol>
              </>
            )}
            {refusDe("versions", "revenir")}
          </div>
        )}

        {nePlusSuivre && (
          <div style={section} data-ne-plus-suivre>
            <h3 style={titreDeSection}>Ne plus suivre</h3>
            <p style={{ margin: 0, fontSize: 13, color: MUTED, lineHeight: 1.5 }}>Elle reste dans votre liste, mise de côté. Les changements de votre page ne la modifient plus et ne la recréent plus. Vous pouvez la reprendre quand vous voulez.</p>
            <div><Button size="sm" variant="secondary" data-geste="ne-plus-suivre" onClick={cesserDeSuivre} disabled={!!enCours} loading={enCours === "suivi"}>{nePlusSuivre}</Button></div>
            {refusDe("suivi")}
          </div>
        )}

        {peutSupprimer && !nePlusSuivre && <div style={section}>
          <h3 style={titreDeSection}>Supprimer</h3>
          {!aSupprimer ? (
            <div><Button ref={ouvrirSuppression} size="sm" variant="danger" data-geste="supprimer" onClick={() => { setASupprimer(true); setRefus(null) }} disabled={!!enCours}>Supprimer cette annonce…</Button></div>
          ) : (
            <div role="alertdialog" aria-label="Confirmer la suppression" aria-describedby="suppression-portee" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <p id="suppression-portee" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>
                « {titreDuProjet(c)} » sera supprimée pour de bon, avec ses fichiers, ses versions et son suivi de publication. Ce qui est déjà publié sur vos réseaux n'est pas touché.
                {c.sourceType !== "manuel" ? " Si cette annonce change à nouveau sur votre page, le Studio en préparera une nouvelle." : ""}
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Button size="sm" variant="danger" data-geste="confirmer-suppression" onClick={supprimer} disabled={!!enCours} loading={enCours === "supprimer"}>Supprimer définitivement</Button>
                <Button ref={garder} size="sm" variant="ghost" data-geste="garder" onClick={() => setASupprimer(false)} disabled={!!enCours}>Garder</Button>
              </div>
            </div>
          )}
          {refusDe("supprimer")}
        </div>}
      </div>
    </Modal>
  )
}
