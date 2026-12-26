"use client"

// L'onglet « Style » de l'éditeur, sorti d'EditeurStudio.tsx (cliquet de taille).
// Ordre (cahier du 11 déc., §2) : le style actuel et « Changer de style », puis
// ce qui vaut pour TOUS les formats (couleurs, photo), puis ce qui ne vaut que
// pour le format ouvert (l'affiche imprimée n'apparaît que sur l'A4 : sur une
// story, ses réglages laissaient croire qu'ils changeaient la story), puis les
// retouches, repliées. L'état reste chez l'éditeur.

import { attenteDeLEnregistrement } from "@/lib/studio/sauvegarde"
import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { Switch } from "@/components/ui/Switch"
import type { FormatId, Element, Retouche, Retouches } from "@/lib/studio/scene"
import { modele, modelesDeLUsage, changerDeModele } from "@/lib/studio/modeles"
import type { Modele } from "@/lib/studio/gabarit"
import type { Identite } from "@/lib/studio/identite"
import type { Usage } from "@/lib/studio/changements"
import { ChoixDuStyle, ChoixDesCouleurs } from "../GalerieDesStyles"
import { RetouchesFines } from "./RetouchesFines"
import { LibertesDuStyle } from "./LibertesDuStyle"
import { ChoixDeLaPhoto } from "./ChoixDeLaPhoto"
import type { ImportDePhoto } from "./importerPhoto"
import type { PageVue } from "./EditeurStudio"
import { themeDe } from "@/lib/studio/banque"
import { placesDePhoto } from "@/lib/studio/banque/composition"

const MUTED = "var(--muted)"
const section = { display: "flex", flexDirection: "column" as const, gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }

type ChoixPhotoEtQr = { photo?: string; qr?: boolean; papier?: "clair" | ""; couleurs?: "page" | ""; attestation?: boolean; logo?: boolean; photoPlace?: string; photoEffet?: string }

export function PanneauStyle(p: {
  usage: Usage; actif: boolean; identite: Identite; page: PageVue | null
  faits: Record<string, string>; modeleId: string; modeleCourant: Modele; modifie: boolean; /** L'enregistrement a échoué : rien ne « s'enregistre » (v611). */ nonEnregistre?: boolean
  format: FormatId; onFormat: (f: FormatId) => void
  versModele: string | null; onVersModele: (id: string | null) => void; confirmerModele: () => void
  enCoursPhotoQr: boolean; photoEtQr: (choix: ChoixPhotoEtQr) => void
  importDePhoto?: ImportDePhoto; accepteUnePhoto: boolean; photoProposee: string | null; onPhotoProposee: (u: string | null) => void
  fines: boolean; onFines: (v: boolean) => void; elements: Element[]; selection: string | null; onSelection: (id: string | null) => void
  retouches: Retouches; retoucheCourante: Retouche; retoucher: (r: Partial<Retouche> | null) => void; onRetouches: (r: Retouches) => void
  /** « Prendre ce style » est parti (v609). */
  modeleEnCours?: boolean
  /** Les faits tels que l'éditeur les a en main, et de quoi les changer (libertés : enregistrées et annulables comme un texte). */
  faitsLocaux: Record<string, string>; onFaits: (faits: Record<string, string>) => void
}) {
  const fige = p.modifie || !p.actif || p.enCoursPhotoQr
  // La galerie de styles se replie derrière le style actuel ; un essai en cours la garde ouverte.
  const [styles, setStyles] = useState(false)
  // v832 : les réglages fins (police du titre, nom sur le visuel, couleur principale) se replient sous « Plus de réglages » :
  // l'onglet montre d'abord l'essentiel (style, couleurs, photo, logo, affiche). Ce qui a été changé reste annoncé, replié.
  const [plus, setPlus] = useState(false)
  const modifies = [p.faitsLocaux.police_titre && "police", p.faitsLocaux.signer === "oui" && "nom", p.faitsLocaux.accent && "couleur"].filter(Boolean).length
  const plusieursStyles = modelesDeLUsage(p.usage).length > 1
  const essai = p.versModele ? modele(p.versModele, p.usage) : null
  const theme = themeDe(p.modeleCourant.theme)
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {plusieursStyles && (
        <div role="region" aria-labelledby="mp-modele" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
            <h3 id="mp-modele" style={{ margin: 0, fontSize: 14 }}>Style · <span style={{ fontWeight: 400 }}>{p.modeleCourant.nom}</span></h3>
            {!p.versModele && (
              <Button size="sm" variant="secondary" aria-expanded={styles} aria-controls="mp-styles" onClick={() => setStyles(s => !s)}>
                {styles ? "Fermer les styles" : "Changer de style"}
              </Button>
            )}
          </div>
          {(styles || p.versModele) && (
            <div id="mp-styles" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <ChoixDuStyle libelle="Styles" titreMasque largeur={64} usage={p.usage} valeur={p.versModele ?? p.modeleId} onChange={id => p.onVersModele(id === p.modeleId ? null : id)} identite={p.identite} faits={p.faits} desactive={p.modifie} />
              {p.modifie && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>{attenteDeLEnregistrement(!!p.nonEnregistre)}</p>}
            </div>
          )}
          {essai && (() => {
            const perdues = changerDeModele(p.retouches, essai).perdues
            return (
              <div role="status" style={{ fontSize: 13 }}>
                <p style={{ margin: "0 0 8px" }}>Essai du style « {essai.nom} ». Le texte est repris tel quel. {perdues.length ? `${perdues.length} retouche(s) de mise en page seront à refaire.` : "Aucune retouche ne sera perdue."}</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Button size="sm" loading={!!p.modeleEnCours} onClick={() => { p.confirmerModele(); setStyles(false) }}>Prendre ce style</Button>
                  <Button size="sm" variant="ghost" onClick={() => p.onVersModele(null)}>Garder l&apos;actuel</Button>
                </div>
              </div>
            )
          })()}
        </div>
      )}

      {/* Pour tous les formats. */}
      {p.modeleCourant.palette && (
        <div role="region" aria-labelledby="mp-couleurs" style={section}>
          <h3 id="mp-couleurs" style={{ margin: 0, fontSize: 14 }}>Couleurs <span style={{ fontWeight: 400, color: MUTED }}>· tous les formats</span></h3>
          {/* v830 : deux choix visibles plutôt qu'un interrupteur — on voit lequel est pris, et la vignette des styles suit. */}
          <ChoixDesCouleurs valeur={p.faits.couleurs === "page" ? "page" : "style"} onChange={v => p.photoEtQr({ couleurs: v === "page" ? "page" : "" })} desactive={fige} libelles={{ style: "Couleurs du style", page: "Couleurs de ma page" }} />
          <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Le style « {p.modeleCourant.nom} » garde son décor et ses polices ; seules les couleurs changent. Les styles proposés plus haut suivent ce choix.</p>
        </div>
      )}
      {(p.page || p.faits.logo) && (
        <div role="region" aria-labelledby="mp-logo" style={section}>
          <h3 id="mp-logo" style={{ margin: 0, fontSize: 14 }}>Logo <span style={{ fontWeight: 400, color: MUTED }}>· tous les formats</span></h3>
          <Switch label="Afficher mon logo" checked={!!p.faits.logo} disabled={fige} onChange={v => p.photoEtQr({ logo: v })} />
          <p style={{ margin: 0, fontSize: 13, color: MUTED }}>L&apos;image de profil de votre page, posée près du nom de votre commerce.</p>
        </div>
      )}
      {p.accepteUnePhoto && <ChoixDeLaPhoto page={p.page} faits={p.faits} fige={p.modifie || !p.actif} enCours={p.enCoursPhotoQr} proposee={p.photoProposee} onProposee={p.onPhotoProposee} choisir={p.photoEtQr} importDePhoto={p.importDePhoto}
        places={theme ? placesDePhoto(theme) : []} placeDuStyle={theme?.photo ?? null} effetDuStyle={theme?.photoEffet ?? null} />}

      {/* Pour le seul format ouvert : l'affiche imprimée, sur l'A4 ; ailleurs, un lien qui ouvre l'A4. */}
      {p.modeleCourant.formats.includes("a4") && (p.format === "a4" ? (
        <div role="region" aria-labelledby="mp-affiche" style={section}>
          <h3 id="mp-affiche" style={{ margin: 0, fontSize: 14 }}>Affiche</h3>
          <Switch label="Fond blanc (imprimante de bureau)" checked={p.faits.papier === "clair"} disabled={fige} onChange={v => p.photoEtQr({ papier: v ? "clair" : "" })} />
          <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Peu d&apos;encre, vos couleurs assombries pour rester lisibles.</p>
          {p.page && <Switch label="QR de votre page en bas de l'affiche" checked={!!p.faits.qr} disabled={fige || (!p.faits.qr && !p.page.publiee)} onChange={v => p.photoEtQr({ qr: v })} />}
          {/* C6 (v669) : un geste au lieu d'un contournement (désactiver puis réactiver). */}
          {p.page && p.faits.qr && !p.page.qrAJour && (
            <p role="alert" data-qr-perime style={{ margin: 0, fontSize: 13, color: "var(--warning)", display: "flex", gap: "4px 10px", alignItems: "center", flexWrap: "wrap" }}>
              Ce QR ne mène plus à votre page telle qu&apos;elle est publiée.
              <Button size="sm" variant="secondary" disabled={fige} onClick={() => p.photoEtQr({ qr: true })}>Mettre à jour le QR</Button>
            </p>
          )}
          {p.page && p.faits.qr && p.page.qrAJour && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>{p.page.suivi ? "Le QR passe par QRowg : ses scans sont comptés dans vos statistiques." : "Le QR mène directement à votre page. Créez un QR de page pour compter les scans."}</p>}
          {p.page && !p.page.publiee && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Publiez votre page pour pouvoir y ajouter le QR.</p>}
        </div>
      ) : (
        <div style={section}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
            <h3 style={{ margin: 0, fontSize: 14 }}>Affiche <span style={{ fontWeight: 400, color: MUTED }}>· fond, QR</span></h3>
            <Button size="sm" variant="secondary" data-regler-affiche aria-label="Régler l'affiche A4 (fond, QR)" onClick={() => p.onFormat("a4")}>Ouvrir l&apos;A4</Button>
          </div>
        </div>
      ))}
      {p.modifie && (p.modeleCourant.formats.includes("a4") || p.accepteUnePhoto) && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>{attenteDeLEnregistrement(!!p.nonEnregistre, "la photo, le QR et le fond se débloquent")}</p>}

      <div role="region" aria-labelledby="mp-plus-titre" style={section}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
          <h3 id="mp-plus-titre" style={{ margin: 0, fontSize: 14 }}>Plus de réglages <span style={{ fontWeight: 400, color: MUTED }}>· {modifies ? `${modifies} modifié${modifies > 1 ? "s" : ""}` : "facultatif"}</span></h3>
          <Button size="sm" variant="secondary" data-plus-de-reglages aria-expanded={plus} aria-controls="mp-plus" onClick={() => setPlus(v => !v)}>{plus ? "Replier" : "Ouvrir"}</Button>
        </div>
        {!plus && <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Police du titre, nom sur le visuel, couleur principale.</p>}
        {plus && <div id="mp-plus" style={{ display: "flex", flexDirection: "column", gap: 14 }}><LibertesDuStyle modele={p.modeleCourant} identite={p.identite} faits={p.faitsLocaux} onFaits={p.onFaits} fige={!p.actif || !!p.versModele} /></div>}
      </div>

      <RetouchesFines format={p.format} ouvert={p.fines} onOuvert={p.onFines} elements={p.elements} selection={p.selection} onSelection={p.onSelection}
        retouches={p.retouches} retoucheCourante={p.retoucheCourante} retoucher={p.retoucher} modele={p.modeleCourant} onRetouches={p.onRetouches} />
      {/* v839 : « Dupliquer » vit dans « Renommer, dupliquer, versions… » (un seul endroit, le même geste). */}
    </div>
  )
}
