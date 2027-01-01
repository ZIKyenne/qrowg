"use client"

// Onglet Réglages du Studio : vos pages, le style par défaut, ce que fait le
// Studio quand vous publiez, et l'envoi du récapitulatif. Sorti de
// StudioAccueil.tsx (cliquet de taille des fichiers).

import { PHRASE_SANS_REPONSE } from "@/lib/studio/lectures"
import { ChevronDown } from "lucide-react"
import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button, ButtonLink } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Input, Select } from "@/components/ui/Input"
import { Switch } from "@/components/ui/Switch"
import { useToast } from "@/components/Toast"
import { FORMATS, type FormatId } from "@/lib/studio/scene"
import { modelesDeLUsage, collectionDes } from "@/lib/studio/modeles"
import { formatsDansLOrdre } from "@/lib/studio/parcours"
import { DUREES_DE_L_ECRAN, SECONDES_PAR_DEFAUT, LIBELLE_MODE, LIBELLE_USAGE, libelleDuDeclencheur, MODES, reglagesModifies, USAGES_ACTIFS, USAGES_A_LA_MAIN, type Mode, type Preferences } from "@/lib/studio/preferences"
import type { Identite } from "@/lib/studio/identite"
import type { Usage } from "@/lib/studio/changements"
import { IDENTITE_DEMO } from "./demo"
import { Triptyque } from "./GalerieDesStyles"
import { useIsMobile } from "@/lib/useIsMobile"
import { limite } from "@/lib/limitesDeSaisie"
import { nomDeCouleur, nomsDesPastilles } from "@/lib/studio/nomDeCouleur"
import { couleurPropre, NUANCES } from "@/lib/studio/libertes"
import { MARQUE_VIDE } from "@/lib/studio/marque"
import { enregistrerPreferences, renvoyerConfirmation, type ConfirmationDemandee, delierInstagram } from "./actionsDuCompte"
import { Coche } from "@/components/ui/Coche"

const MUTED = "var(--muted)"

/** Ce que devient la demande de confirmation d'une autre adresse, dit au gérant. */
const PHRASE_CONFIRMATION: Record<ConfirmationDemandee, string> = {
  envoyee: "Un lien de confirmation vient de partir vers cette adresse. Rien n'y sera envoyé avant le clic.",
  coupee: "Les envois sont coupés pour l'instant : le lien de confirmation partira quand ils seront ouverts. D'ici là, rien n'est envoyé à cette adresse.",
  limite: "Trop de demandes en une heure. Réessayez plus tard.",
  sans_secret: "La confirmation d'adresse n'est pas disponible pour le moment. Rien n'est envoyé à cette adresse.",
  echec: "Le lien de confirmation n'a pas pu partir. Réessayez dans quelques minutes.",
}

/** Ce que fait chaque mode, dit là où on le choisit. */
// Dit UNE fois sous le tableau (elle se répétait sous chaque annonce).
const RETOUR_INSTAGRAM: Record<string, string> = {
  relie: "Compte Instagram relié.",
  refuse: "Vous avez refusé l'accès chez Instagram : rien n'a été relié.",
  echec: "La connexion à Instagram n'a pas abouti. Vérifiez que le compte est un compte professionnel, puis réessayez.",
  formule: "La publication directe fait partie de la formule Établissement.",
  role: "Relier un compte se fait par le propriétaire du compte ou un administrateur de l'équipe.",
  debit: "Beaucoup de tentatives en peu de temps. Réessayez dans une heure.",
}

const AIDE_MODE: Record<Mode, string> = {
  auto: "prépare dès la publication",
  proposer: "vous le propose, rien sans votre accord",
  demande: "ne fait rien seul, vous créez depuis Créer",
}

export function ReglagesDuStudio({ preferences, destinataireBrut, emailDuCompte, envoiDisponible, autoOuvert = false, ecran = null, instagram = null, delier = delierInstagram, identite, identitesDesPages = [], onVoirStyles }: { preferences: Preferences; destinataireBrut: string; emailDuCompte: string; envoiDisponible: boolean; /** C8 : « Préparer à la publication » agit pour ce compte (pilote). */ autoOuvert?: boolean; /** v540 : l'adresse de la boucle pour l'écran de la salle. */ ecran?: string | null; /** v543 : publication directe ouverte, et le compte relié s'il y en a un. */ instagram?: { compte: { nom: string; expireLe: string; expire: boolean } | null } | null; /** Double du retrait, au banc d'essai. */ delier?: () => Promise<{ ok: true } | { ok: false; phrase: string }>; identite: Identite | null; identitesDesPages?: { id: string; titre: string; identite: Identite }[]; onVoirStyles: () => void }) {
  const toast = useToast()
  const router = useRouter()
  const [p, setP] = useState(preferences)
  const [destinataire, setDestinataire] = useState(destinataireBrut)
  const [enCours, setEnCours] = useState(false)
  const [refus, setRefus] = useState("")
  const [etatConfirmation, setEtatConfirmation] = useState("")
  const [renvoi, setRenvoi] = useState(false)
  const [retrait, setRetrait] = useState(false)
  // v615 : retirer le compte ne se défait pas (il faut repasser par Instagram) : deux temps.
  const [retraitDemande, setRetraitDemande] = useState(false)
  // v543 : ce qu'a donné le retour d'Instagram (« ?instagram=relie », « refuse »…).
  const retourInstagram = useSearchParams()?.get("instagram")
  // UX §5 : téléphone = un résumé par annonce qui s'ouvre ; bureau = un tableau aligné.
  // D7 (v661) : le tableau demande 900 px — entre 640 et 900 (tablette, petite fenêtre), ses colonnes se serraient.
  const etroit = useIsMobile("lg")
  const modifie = reglagesModifies(p, preferences, destinataire, destinataireBrut)
  async function enregistrer(e: React.FormEvent) {
    e.preventDefault()
    setEnCours(true); setRefus("")
    // L7 : la marque ne part que si elle a changé (sa colonne vient d'une migration : le reste s'enregistre sans elle).
    const marqueChangee = JSON.stringify(p.marque ?? MARQUE_VIDE) !== JSON.stringify(preferences.marque ?? MARQUE_VIDE)
    const dureeChangee = (p.ecranSecondes ?? SECONDES_PAR_DEFAUT) !== (preferences.ecranSecondes ?? SECONDES_PAR_DEFAUT)
    const r = await enregistrerPreferences({ modes: p.modes, formats: p.formats, modeles: p.modeles, destinataire, envoiAuto: p.envoiAuto, instagram: p.instagram, ...(marqueChangee ? { marque: p.marque } : {}), ...(dureeChangee ? { ecranSecondes: p.ecranSecondes } : {}) }).catch(() => null)
    setEnCours(false)
    if (!r || !r.ok) { setRefus(r && !r.ok ? r.phrase : PHRASE_SANS_REPONSE); return }
    if (r.confirmation) { setEtatConfirmation(PHRASE_CONFIRMATION[r.confirmation]); toast.success("Réglages enregistrés") }
    else toast.success(r.destinataireConfirme || !destinataire ? "Réglages enregistrés" : "Réglages enregistrés. Cette adresse n'est pas encore confirmée : aucun récapitulatif n'y partira.")
    router.refresh()
  }
  async function renvoyer() {
    setRenvoi(true)
    const r = await renvoyerConfirmation().catch(() => null)
    setRenvoi(false)
    setEtatConfirmation(!r ? PHRASE_SANS_REPONSE : r.ok ? PHRASE_CONFIRMATION[r.confirmation] : r.phrase)
  }
  const enregistree = destinataireBrut.trim() !== "" && destinataire.trim().toLowerCase() === destinataireBrut.trim().toLowerCase()
  const enAttente = enregistree && !preferences.destinataireConfirme
  const formatsDe = (u: Usage) => formatsDansLOrdre([...new Set(modelesDeLUsage(u).flatMap(m => m.formats))])
  const basculer = (u: Usage, f: FormatId, v: boolean) => setP({ ...p, formats: { ...p.formats, [u]: v ? [...(p.formats[u] ?? []), f] : (p.formats[u] ?? []).filter(x => x !== f) } })
  // Formats en pastilles cochables (des interrupteurs pleine taille doublaient la hauteur).
  const formats = (u: Usage) => (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: "flex", gap: 8, flexWrap: "wrap" }}>
      <legend className="sr-only">Formats préparés · {LIBELLE_USAGE[u]}</legend>
      {formatsDe(u).map(f => {
        const actif = (p.formats[u] ?? []).includes(f)
        const seul = actif && (p.formats[u] ?? []).length === 1
        return (
          <button key={f} type="button" aria-pressed={actif} disabled={seul} title={seul ? "Au moins un format" : undefined} onClick={() => basculer(u, f, !actif)}
            style={{ minHeight: 44, padding: "0 14px", borderRadius: 99, fontSize: 13, fontWeight: 600, cursor: seul ? "default" : "pointer", color: actif ? "var(--ink)" : MUTED, background: actif ? "var(--surface-2)" : "transparent", border: actif ? "1px solid color-mix(in srgb, var(--ink) 45%, transparent)" : "1px solid var(--line)" }}>
            {actif && <Coche />}{FORMATS[f].libelle}
          </button>
        )
      })}
    </fieldset>
  )
  const carte = { padding: 14, display: "flex", flexDirection: "column" as const, gap: 10 }
  const titre = { margin: 0, fontSize: 15 }
  // Une ligne par page publiée : chaque page habille ses propres annonces.
  const commerces = identitesDesPages.length ? identitesDesPages.map(x => ({ cle: x.id, identite: x.identite })) : identite ? [{ cle: "seule", identite }] : []
  const aide = { margin: 0, fontSize: 13, color: MUTED }
  return (
    <form onSubmit={enregistrer} style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 1040 }}>
      {/* v833 : un sommaire — la page des réglages est longue ; on voit d'un coup d'œil ce qu'elle contient et on y saute. */}
      {/* v851 : au téléphone, une seule rangée qui défile (elle prenait trois lignes avant la première section). */}
      <nav aria-label="Sommaire des réglages" data-sommaire-reglages style={{ display: "flex", gap: 8, flexWrap: etroit ? "nowrap" : "wrap", overflowX: etroit ? "auto" : undefined, scrollbarWidth: "none", alignItems: "center", fontSize: 13, whiteSpace: "nowrap", margin: etroit ? "0 -16px" : undefined, padding: etroit ? "0 16px" : undefined, maskImage: etroit ? "linear-gradient(to right, #000 85%, transparent)" : undefined, WebkitMaskImage: etroit ? "linear-gradient(to right, #000 85%, transparent)" : undefined }}>
        <span style={{ color: MUTED }}>Aller à :</span>
        {([["r-commerce", commerces.length > 1 ? "Vos pages" : "Votre page"], ["r-style", "Style par défaut"], ["r-marque", "Votre marque"], ["r-quand", "Quand vous publiez"], ["r-alcool", "Alcool"],
          ...(instagram ? [["r-instagram", "Instagram"]] : []), ...(ecran ? [["r-ecran", "Écran de la salle"]] : []), ...(envoiDisponible ? [["r-recap", "Récapitulatif par e-mail"]] : [])] as [string, string][]).map(([id, nom]) => (
          <a key={id} href={`#${id}`} className="da-btn-link" style={{ minHeight: 44, padding: "0 4px" }}
            onClick={e => { e.preventDefault(); document.getElementById(id)?.scrollIntoView?.({ block: "start", behavior: "smooth" }) }}>{nom}</a>
        ))}
      </nav>
      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-commerce">
        <h2 id="r-commerce" style={titre}>{commerces.length > 1 ? `Vos pages (${commerces.length})` : "Votre page"}</h2>
        {commerces.length ? (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
            {commerces.map(({ cle, identite: id }) => (
              <li key={cle} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <span role="img" style={{ display: "flex", gap: 3 }} aria-label={`Couleurs de la page : ${[...new Set(Object.values(id.couleurs).map(nomDeCouleur))].join(", ")}`}>
                  {Object.entries(id.couleurs).map(([k, v]) => <span key={k} aria-hidden title={k} style={{ width: 16, height: 16, borderRadius: 4, background: v, border: "1px solid rgba(244,239,226,0.35)" /* v842 : les nuances quasi noires ne se voyaient pas */ }} />)}
                </span>
                <span style={{ fontSize: 14 }}>{id.nom || "Nom à compléter dans le bloc profil"}{id.adresse ? <span style={{ color: MUTED }}> · {id.adresse}</span> : null}</span>
              </li>
            ))}
          </ul>
        ) : <p style={aide}>Apparaît avec votre première page publiée.</p>}
        <p style={aide}>Repris de {commerces.length > 1 ? "chaque page" : "votre page"} : modifiez-la, vos prochaines annonces suivront. <a className="da-btn-link" href="/dashboard/pages">Modifier ma page</a></p>
        <Input label="Compte Instagram" value={p.instagram} maxLength={limite("studioInstagram")} placeholder="@votrecompte" onChange={e => setP({ ...p, instagram: e.target.value })} hint="Affiché en signature des stories et des posts." />
      </div>

      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-style">
        <h2 id="r-style" style={titre}>Style par défaut</h2>
        <p style={aide}>Pour vos prochaines annonces. Une annonce déjà faite garde le sien (onglet Style de l'annonce).</p>
        {/* Le choix du style se fait dans la galerie, en images : une seule porte
            (une liste de noms ici, avec son propre « conseillé », contredisait la galerie). */}
        {(() => {
          const c = collectionDes(p.modeles)
          return (
            <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
              {c && <div style={{ width: 260, maxWidth: "100%" }}><Triptyque c={c} identite={identite ?? IDENTITE_DEMO} echelle={0.85} /></div>}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: "1 1 200px" }}>
                <span style={{ fontSize: 15 }}>{c ? <><strong>{c.nom}</strong> <span style={{ color: MUTED }}>· {/* v849 : « Vos couleurs » contredisait « Celles de chaque style » juste dessous */}{c.ambiance && c.ambiance !== "Vos couleurs" ? c.ambiance.toLowerCase() : "sans couleurs à lui : il prend celles de votre page"}</span></> : "Plusieurs styles, choisis annonce par annonce"}</span>
                <div><Button type="button" size="sm" variant="secondary" onClick={onVoirStyles}>Changer de style</Button></div>
              </div>
            </div>
          )
        })()}
        {/* v853 : rangé sous « Style par défaut » (une carte à part, en bas, doublait ce réglage). */}
        <details data-style-par-annonce style={{ borderTop: "1px solid var(--line)", paddingTop: 4 }}>
          <summary className="studio-pli" style={{ cursor: "pointer", fontSize: 14, fontWeight: 600, minHeight: 44, display: "flex", alignItems: "center" }}>Style et formats, annonce par annonce</summary>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
            {[...new Set([...USAGES_ACTIFS, ...USAGES_A_LA_MAIN])].map(u => (
              <div key={u} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <Select label={LIBELLE_USAGE[u]} value={p.modeles[u]} onChange={e => setP({ ...p, modeles: { ...p.modeles, [u]: e.target.value } })}>
                  {modelesDeLUsage(u).map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                </Select>
                {USAGES_A_LA_MAIN.includes(u) && !USAGES_ACTIFS.includes(u) && formats(u)}
              </div>
            ))}
          </div>
        </details>
      </div>

      {/* L7 : sa marque en un réglage — posée sur chaque annonce neuve, quel que soit le style. */}
      {(() => {
        const m = p.marque ?? MARQUE_VIDE
        const regler = (suite: Partial<typeof m>) => setP({ ...p, marque: { ...m, ...suite } })
        const page = commerces[0]?.identite.couleurs
        // v843 : deux rouges presque pareils côte à côte (celui de la page et celui de la liste) — une nuance trop proche d'une déjà posée est écartée.
        const rgb = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
        const proche = (a: string, b: string) => { const x = rgb(a), y = rgb(b); return x.every(Number.isFinite) && y.every(Number.isFinite) && Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]) < 60 }
        const nuances: string[] = []
        for (const c of [page?.primaire, page?.accent, ...NUANCES].map(couleurPropre)) if (c && !nuances.some(v => v === c || proche(v, c))) nuances.push(c)
        const noms = nomsDesPastilles(nuances)
        const choix = (mis: boolean) => ({ minHeight: 44, padding: "6px 14px", borderRadius: 10, borderWidth: mis ? 2 : 1, borderStyle: "solid", borderColor: mis ? "currentColor" : "var(--line)", background: "transparent", color: "inherit", cursor: "pointer", fontSize: 14 }) as const
        const pastille = (c: string, mis: boolean) => ({ width: 44, height: 44, borderRadius: 999, background: c, borderWidth: 2, borderStyle: "solid", borderColor: mis ? "currentColor" : "var(--line)", outline: mis ? "2px solid currentColor" : "none", outlineOffset: 2, cursor: "pointer", padding: 0, color: "inherit" }) as const
        return (
          <div role="region" className="qd-carte" style={carte} aria-labelledby="r-marque" data-marque>
            <h2 id="r-marque" style={titre}>Votre marque</h2>
            <p style={aide}>S'applique à vos prochaines annonces, quel que soit le style. Celles déjà faites gardent leurs réglages.</p>
            {/* v845 : UN choix exclusif (la relecture : « trois façons de régler les couleurs »). Avant, une couleur et
                « aux couleurs de ma page » se cumulaient sans qu'on sache laquelle gagnait. */}
            {(() => {
              const source = m.couleurs === "page" ? "page" : m.accent ? "mienne" : "style"
              const OPTIONS = [["style", "Celles de chaque style", "Chaque style garde ses couleurs."], ["page", "Celles de ma page", "Tous les styles prennent les couleurs de votre page."], ["mienne", "Ma couleur", "Une couleur vive à vous, posée sur chaque style."]] as const
              return (
                <div role="group" aria-labelledby="r-marque-couleurs" data-marque-couleurs={source} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <h3 id="r-marque-couleurs" style={{ margin: 0, fontSize: 14 }}>Couleurs de vos annonces</h3>
                  <div role="radiogroup" aria-labelledby="r-marque-couleurs" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {OPTIONS.map(([v, l]) => (
                      <button key={v} type="button" role="radio" aria-checked={source === v} data-marque-source={v}
                        onClick={() => regler(v === "style" ? { accent: "", couleurs: "" } : v === "page" ? { accent: "", couleurs: "page" } : { couleurs: "", accent: m.accent || nuances[0] || "#C9A84C" })}
                        style={choix(source === v)}>{l}</button>
                    ))}
                  </div>
                  <p style={aide}>{OPTIONS.find(o => o[0] === source)![2]}</p>
                  {source === "mienne" && (
                    <div role="group" aria-label="Ma couleur" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                      {nuances.map((c, i) => <button key={c} type="button" aria-pressed={m.accent === c} aria-label={noms[i]} data-marque-accent={c} onClick={() => regler({ accent: c, couleurs: "" })} style={pastille(c, m.accent === c)} />)}
                      <label style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44, fontSize: 14 }}>
                        <input type="color" aria-label="Une autre couleur" value={m.accent || "#C9A84C"} data-marque-accent="autre" onChange={e => { const c = couleurPropre(e.target.value); if (c) regler({ accent: c, couleurs: "" }) }}
                          style={{ width: 44, height: 44, padding: 0, border: "none", background: "transparent", cursor: "pointer" }} />
                        Une autre
                      </label>
                    </div>
                  )}
                  {source === "mienne" && <p style={{ ...aide, marginTop: -2 }}>Si elle se lit mal sur un fond, le Studio garde la couleur du style.</p>}
                  <p style={{ ...aide, marginTop: -2 }}>Chaque annonce peut ensuite choisir autrement.</p>
                </div>
              )
            })()}
            <Switch label="Mon nom sur chaque visuel" checked={m.signer === "oui"} onChange={v => setP({ ...p, marque: { accent: m.accent, couleurs: m.couleurs, ...(v ? { signer: "oui" as const } : {}) } })} />
            <p style={{ ...aide, marginTop: -4 }}>Votre enseigne et votre compte Instagram écrits en bas de l&apos;image. Chaque annonce peut choisir autrement.</p>
          </div>
        )
      })()}

      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-quand">
        <h2 id="r-quand" style={titre}>Quand vous publiez votre page</h2>
        {(() => {
          const choixDuMode = (u: Usage, plein = false) => (
            <select aria-label={`Quand vous publiez · ${libelleDuDeclencheur(u)}`} className={plein ? "ui-select" : "ui-select ui-select--ajuste"} value={p.modes[u]} onChange={e => setP({ ...p, modes: { ...p.modes, [u]: e.target.value as Mode } })}>
              {/* C8 : un mode qui n'agit pas encore se dit « bientôt » et ne se choisit pas (un choix ancien reste lisible). */}
              {MODES.map(m => <option key={m} value={m} disabled={m === "auto" && !autoOuvert && p.modes[u] !== "auto"}>{LIBELLE_MODE[m]}{m === "auto" && !autoOuvert ? " (bientôt)" : ""}</option>)}
            </select>
          )
          // Téléphone : un résumé par annonce (« Soirée · Me proposer les visuels · 3 formats ») qui s'ouvre sur le mode et les formats.
          if (etroit) return (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {USAGES_ACTIFS.map((u, i) => {
                const n = (p.formats[u] ?? []).length
                return (
                  <details key={u} className="studio-depliable" style={{ borderTop: i ? "1px solid var(--line)" : undefined }}>
                    {/* Cahier §5 : une ligne qui s'ouvre se reconnaît (chevron, toute la ligne au doigt). */}
                    <summary className="studio-depliable__ligne">
                      <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                        <strong>{libelleDuDeclencheur(u)}</strong>
                        <span style={{ color: MUTED, fontSize: 13 }}>{LIBELLE_MODE[p.modes[u] ?? "demande"]} · {n} format{n > 1 ? "s" : ""}</span>
                      </span>
                      <ChevronDown aria-hidden size={18} className="studio-depliable__chevron" />
                    </summary>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "4px 0 12px" }}>
                      {choixDuMode(u, true)}
                      {formats(u)}
                    </div>
                  </details>
                )
              })}
            </div>
          )
          // Bureau : un tableau, colonnes alignées — l'annonce, ce que fait le Studio, les formats.
          const colonnes = "minmax(140px, 200px) minmax(220px, 260px) minmax(0, 1fr)"
          return (
            <div role="table" aria-labelledby="r-quand" style={{ display: "flex", flexDirection: "column" }}>
              <div role="row" style={{ display: "grid", gridTemplateColumns: colonnes, gap: 12, padding: "0 0 6px", fontSize: 13, color: MUTED, fontWeight: 600 }}>
                <span role="columnheader">Annonce</span><span role="columnheader">Ce que fait le Studio</span><span role="columnheader">Formats préparés</span>
              </div>
              {USAGES_ACTIFS.map(u => (
                <div key={u} role="row" style={{ display: "grid", gridTemplateColumns: colonnes, gap: 12, alignItems: "center", padding: "8px 0", borderTop: "1px solid var(--line)" }}>
                  <span role="rowheader" style={{ fontSize: 14, fontWeight: 600 }}>{libelleDuDeclencheur(u)}</span>
                  <span role="cell">{choixDuMode(u)}</span>
                  <span role="cell">{formats(u)}</span>
                </div>
              ))}
            </div>
          )
        })()}
        <p style={aide}>{MODES.filter(m => m !== "auto" || autoOuvert).map(m => <span key={m}><strong style={{ color: "var(--ink)", fontWeight: 600 }}>{LIBELLE_MODE[m]}</strong> : {AIDE_MODE[m]}. </span>)}</p>
      </div>

      <div role="region" className="qd-carte" style={carte} aria-labelledby="r-alcool">
        <h2 id="r-alcool" style={titre}>Annonces liées à l&apos;alcool</h2>
        {/* P0.1 : plus d'interrupteur — la mention ne se retire pas. */}
        <p style={aide}>La mention sanitaire est ajoutée d&apos;office, et chaque version attend votre relecture avant téléchargement. QRowg signale ; il ne vérifie pas la conformité à la loi.</p>
      </div>

      {instagram && <div role="region" className="qd-carte" style={carte} aria-labelledby="r-instagram" data-instagram-reglage={instagram.compte ? (instagram.compte.expire ? "expire" : "relie") : "aucun"}>
        <h2 id="r-instagram" style={titre}>Instagram</h2>
        {RETOUR_INSTAGRAM[retourInstagram ?? ""] && <p role="status" style={{ ...aide, color: retourInstagram === "relie" ? "var(--success)" : "var(--warning)" }}>{RETOUR_INSTAGRAM[retourInstagram ?? ""]}</p>}
        {!instagram.compte && <>
          <p style={aide}>Reliez le compte Instagram professionnel de votre commerce : un bouton « Publier sur Instagram » apparaîtra à côté de vos fichiers prêts. Rien ne part sans votre clic, et vous voyez l&apos;image et la légende avant de confirmer.</p>
          <div><ButtonLink href="/api/studio/instagram/connexion" size="sm" variant="secondary">Relier mon compte Instagram</ButtonLink></div>
        </>}
        {instagram.compte && <>
          <p style={aide}>
            {instagram.compte.expire
              ? <>La connexion au compte <strong>@{instagram.compte.nom}</strong> a expiré : reliez-le de nouveau pour publier.</>
              : <>Compte relié : <strong>@{instagram.compte.nom}</strong>. Le Studio publie seulement quand vous le demandez, depuis une annonce. Connexion valable jusqu&apos;au {new Date(instagram.compte.expireLe).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })}, prolongée toute seule.</>}
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {instagram.compte.expire && <ButtonLink href="/api/studio/instagram/connexion" size="sm" variant="secondary">Relier de nouveau</ButtonLink>}
            {!retraitDemande ? <Button type="button" size="sm" variant="ghost" onClick={() => setRetraitDemande(true)}>Retirer ce compte</Button> : <>
              <span role="status" data-retrait-demande style={{ flexBasis: "100%", fontSize: 13 }}>Le Studio ne pourra plus publier sur ce compte. Pour le remettre, il faudra le relier de nouveau depuis Instagram.</span>
              <Button type="button" size="sm" variant="danger" loading={retrait} onClick={async () => {
                setRetrait(true)
                const r = await Promise.resolve().then(() => delier()).catch(() => null)
                setRetrait(false); setRetraitDemande(false)
                if (r?.ok) { toast.success("Compte Instagram retiré"); router.refresh() } else toast.error(r && !r.ok ? r.phrase : "Le retrait n'a pas abouti. Réessayez.")
              }}>Oui, retirer le compte</Button>
              <Button type="button" size="sm" variant="ghost" disabled={retrait} onClick={() => setRetraitDemande(false)}>Garder le compte</Button>
            </>}
          </div>
        </>}
      </div>}

      {ecran && <div role="region" className="qd-carte" style={carte} aria-labelledby="r-ecran">
        <h2 id="r-ecran" style={titre}>Écran de la salle</h2>
        <p style={aide}>Ouvrez cette adresse dans le navigateur de la télé : vos annonces en cours y défilent en plein écran et se mettent à jour toutes seules. Seules les annonces que vous avez marquées « publiées » s&apos;y affichent ; une soirée passée en sort le lendemain.</p>
        <Input label="Adresse de l'écran" readOnly value={ecran} onFocus={e => e.currentTarget.select()} hint="Gardez-la pour vous : qui a cette adresse voit vos annonces publiées, sans compte." />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button type="button" size="sm" variant="secondary" onClick={async () => { try { await navigator.clipboard.writeText(ecran); toast.success("Adresse copiée") } catch { toast.error("La copie n'a pas abouti : sélectionnez l'adresse et copiez-la.") } }}>Copier l&apos;adresse</Button>
          <ButtonLink href={ecran} target="_blank" rel="noopener noreferrer" size="sm" variant="ghost">Voir l&apos;écran</ButtonLink>
        </div>
        {/* L11 : la boucle réglable — la durée ici ; une annonce se met en pause depuis son visuel « Écran de la salle ». */}
        <div role="radiogroup" aria-labelledby="r-ecran-duree" data-ecran-duree style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span id="r-ecran-duree" style={{ fontSize: 14 }}>Chaque annonce reste</span>
          {DUREES_DE_L_ECRAN.map(d => {
            const mis = (p.ecranSecondes ?? SECONDES_PAR_DEFAUT) === d
            return <button key={d} type="button" role="radio" aria-checked={mis} data-duree={d} onClick={() => setP({ ...p, ecranSecondes: d })}
              style={{ minHeight: 44, padding: "0 14px", borderRadius: 99, fontSize: 13, fontWeight: 600, cursor: "pointer", color: mis ? "var(--ink)" : MUTED, background: mis ? "var(--surface-2)" : "transparent", border: mis ? "1px solid color-mix(in srgb, var(--ink) 45%, transparent)" : "1px solid var(--line)" }}>{d} s</button>
          })}
        </div>
        <p style={aide}>Pour retirer une annonce de l&apos;écran sans la supprimer : dans l&apos;annonce, onglet Publier, sur la ligne « Écran de la salle », « Retirer de l&apos;écran de la salle ». « Remettre sur l&apos;écran » l&apos;y ramène.</p>
      </div>}

      {envoiDisponible && <div role="region" className="qd-carte" style={carte} aria-labelledby="r-recap">
        <h2 id="r-recap" style={titre}>Récapitulatif par e-mail</h2>
        <Input type="email" label="Adresse" value={destinataire} onChange={e => setDestinataire(e.target.value)} hint={destinataire && destinataire.toLowerCase() !== emailDuCompte.toLowerCase() ? "Une autre adresse que la vôtre reçoit d'abord un lien à confirmer : rien n'y part avant." : "Un e-mail par jour au plus quand vous publiez, avec les fichiers et la légende ; vos autres publications du jour partent groupées le lendemain matin. Chaque message porte un lien pour ne plus les recevoir."} />
        {enregistree && (
          <p role="status" style={{ margin: 0, fontSize: 13, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {enAttente ? <Badge tone="warning">En attente de confirmation</Badge> : <Badge tone="success">Adresse confirmée</Badge>}
            {enAttente && <Button type="button" size="sm" variant="ghost" loading={renvoi} onClick={renvoyer}>Renvoyer le lien</Button>}
          </p>
        )}
        {etatConfirmation && <p role="status" style={aide}>{etatConfirmation}</p>}
        <Switch label="L'envoyer automatiquement" checked={p.envoiAuto} onChange={v => setP({ ...p, envoiAuto: v })} />
      </div>}

      {refus && <p role="alert" style={{ margin: 0, color: "var(--danger)", fontSize: 13 }}>{refus}</p>}
      {/* La barre d'enregistrement n'apparaît que s'il y a quelque chose à enregistrer. */}
      {modifie && (
        <div style={{ position: "sticky", bottom: 0, zIndex: 20, padding: "10px 0 calc(10px + env(safe-area-inset-bottom))", background: "var(--bg, #0B0B0B)", borderTop: "1px solid var(--line)", display: "flex", gap: 8, justifyContent: "flex-end", alignItems: "center" }}>
          <span style={{ fontSize: 13, color: MUTED, marginRight: "auto" }}>Modifications non enregistrées</span>
          <Button type="button" size="sm" variant="ghost" onClick={() => { setP(preferences); setDestinataire(destinataireBrut); setRefus("") }}>Annuler</Button>
          <Button type="submit" size="sm" loading={enCours}>Enregistrer</Button>
        </div>
      )}
    </form>
  )
}
