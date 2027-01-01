"use client"
import { menuDeroulant } from "@/components/ui/menuDeroulant"
import { IconeDeBloc } from "@/components/ui/IconeDeBloc"
import { propsInterrupteur } from "@/components/ui/interrupteur"
import { ButtonLink, Button } from "@/components/ui/Button"
import { Reglage } from "@/components/ui/Reglage"
import Vignette from "@/components/Vignette"
import { useState, useRef } from "react"
import { zoneDeTouche } from "@/lib/cibleTactile"
import { Camera, Check, ChevronDown, ChevronUp, Play, Plus, Trash2, Copy, X, ExternalLink, RotateCcw } from "lucide-react"
import { BLOCK_CATEGORIES, PRESET_CATEGORIES, SOCIAL_NETWORKS, SOCIAL_PRESETS, SOCIAL_URL_TEMPLATES, AVAILABILITY_STATUSES, availabilityStatus, profileBadgeStyle, productBadgeStyle, priceDiscount, countdownParts, stockStatus, paymentBrand, paymentLink, starRow, openStatus, DAY_KEYS, mapEmbedUrl, calendarLinks, spotifyEmbedUrl, youtubeId, docTypeMeta, docActionLabel, announcementMeta, optionLabel, blockDecoration, BLOCK_GRADIENTS, BLOCK_RADIUS_OPTIONS, BLOCK_SHADOW_OPTIONS, BLOCK_SPACE_OPTIONS, BLOCK_WIDTH_OPTIONS, BLOCK_ANIM_OPTIONS, BLOCK_ANIM_SPEED_OPTIONS, BLOCK_HOVER_OPTIONS, BLOCK_LOOP_OPTIONS, BLOCK_INTENSITY_OPTIONS, ctaButtonStyle, CTA_ANIM_CSS, stickyActionHref, GOOGLE_FONTS, hexToRgb, rgbToHsl, contrastRatio, wcagLevel, avatarShapeStyle, avatarDecoStyle, avatarBgStyle, bannerBackgroundStyle, bannerHeight, bannerImageStyle, bannerTitleStyle, bannerOverlayLayers, bannerFrame, BANNER_ANIM_CSS, motifDeFond, type Block, type BlockContent, type PageTheme } from "./types"
import { ANCIENS_NOMS_THEMES } from "./anciensNomsThemes"
import { BLOCK_HINTS, PRESET_THEMES, IDENTITY_PRESETS, ACTION_PRESETS, COMMERCE_PRESETS, MEDIA_PRESETS, INFO_PRESETS, BLOCK_STYLE_PRESETS } from "./editorPresets"
import { BLOCK_DEFS } from "./blockDefs"
import { G, MUTED } from "./builderConstants"
import { useToast } from "@/components/Toast"
import { canPageIntro, getPlan, minPlanFor, PLANS } from "@/lib/plans"
import PageIntro from "@/components/pageIntro/PageIntro"
import BannerStudio from "./BannerStudio"
import ImageUpload from "./ImageUpload"
import { BADGES_DE_CARTE } from "./shared-renderer/models/carteIllustree"
import { TraductionsCarte } from "./TraductionsCarte"
import { JOURS_HAPPY } from "./shared-renderer/models/happyHour"
import { BADGES_BOISSON } from "./shared-renderer/models/carteBoissons"
import { CATEGORIES_ADRESSE } from "./shared-renderer/models/livretAccueil"
import { EquipementsAcocher } from "./EquipementsAcocher"
import { EditeurDuMoment } from "./EditeurDuMoment"
import { etatArdoise, jourDuCommerce, jourLisible, VALIDITE_JOUR, VALIDITE_PERMANENTE } from "./shared-renderer/models/platDuJour"
import FileUpload from "./FileUpload"
import { parseMenuPaste } from "./menuImport"
import { ecrireJson, lireJson } from "@/lib/memoireDuNavigateur"
import { propsAnnonce } from "@/lib/annonceAuLecteur"
import { jugerLaSaisie, jugerLaLongueur } from "./jugementDuChamp"
import { ChampDestination } from "./ChampDestination"
import { nomDeLaLigne } from "./nomDeLaLigne"
import { repetitionDeclaree, decouperLaCle, libelleDAjout } from "./repetitionDeclaree"
import { useFermetureModale } from "@/lib/useFermetureModale"
import { Icone } from "@/components/ui/Icone"
  import { plafondDesLignes, PLAFOND_PAR_DEFAUT, PLAFOND_DES_LIGNES } from "./shared-renderer/models/plafondDesLignes"

  // Prompt « parfait » à donner à une IA (ChatGPT) : l'utilisateur colle ce prompt + une photo de sa
  // carte, l'IA renvoie des lignes que notre parseur importe directement. Format aligné sur menuImport.ts.
  const MENU_AI_PROMPT = `Tu es un assistant qui transcrit un menu à partir d'une photo.
Je vais t'envoyer une ou plusieurs photos de ma carte (restaurant, bar, café).

Transcris CHAQUE plat ou boisson en UNE ligne, avec 3 colonnes séparées par un point-virgule « ; » :
Nom;Prix;Description

Règles STRICTES :
- Une seule ligne par article, rien d'autre.
- N'invente RIEN : recopie fidèlement les noms, prix et descriptions visibles. Si une info manque, laisse la colonne vide mais garde les « ; ».
- Garde les prix tels quels (ex : 12€, 6,50€).
- Pas d'en-tête, pas de titres de catégories, pas de puces, pas de numéros, aucun texte avant ou après.
- Réponds UNIQUEMENT avec les lignes, dans un bloc de code.

Exemple de sortie attendue :
Margherita;11€;Tomate, mozzarella, basilic
Tiramisu;6,50€;Fait maison`

  // Bouton d'aide + pop-up « remplir le menu avec une photo (IA) ». Réutilisable (menu simple ET
  // grande carte à onglets) : l'utilisateur copie le prompt, l'envoie à ChatGPT avec une photo, puis
  // colle la réponse dans le champ d'import.
  function MenuAiHelp() {
    const [helpOpen, setHelpOpen] = useState(false)
    const [copied, setCopied] = useState(false)
    // Échap ferme ce qui se ferme en cliquant à côté (lot v139).
    useFermetureModale(helpOpen, () => setHelpOpen(false))
    const copyPrompt = async () => { try { await navigator.clipboard.writeText(MENU_AI_PROMPT); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* noop */ } }
    return (
      <>
        <Button type="button" onClick={() => setHelpOpen(true)} size="sm"><Camera size={13} /> Pas de tableur ? Photographiez votre carte (IA)</Button>
        {helpOpen && (
          <div onClick={() => setHelpOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 520, background: "rgba(0,0,0,0.72)", backdropFilter: "blur(5px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
            <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 460, maxHeight: "88vh", overflowY: "auto", background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 18, padding: 18, boxShadow: "0 20px 60px rgba(0,0,0,0.7)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ width: 30, height: 30, borderRadius: 9, background: "var(--surface-2)", border: "1px solid var(--line-strong)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}><Camera size={16} /></span>
                <p style={{ flex: 1, color: "var(--ink)", fontSize: 15, fontWeight: 700, margin: 0 }}>Remplir le menu avec une photo (IA)</p>
                <button onClick={() => setHelpOpen(false)} aria-label="Fermer" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: MUTED, cursor: "pointer", width: 28, height: 28 }}><X size={14} /></button>
              </div>
              <ol style={{ color: "var(--ink)", fontSize: 13, lineHeight: 1.6, margin: "0 0 12px", paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4 }}>
                <li>Copiez le texte ci-dessous.</li>
                <li>Ouvrez ChatGPT, collez ce texte et <b>ajoutez une photo</b> de votre carte.</li>
                <li>Copiez la réponse de ChatGPT.</li>
                <li>Collez-la dans le champ d'import de la section, puis validez.</li>
              </ol>
              <div style={{ position: "relative", background: "var(--field)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 12px", marginBottom: 10 }}>
                <pre style={{ color: "#D8D2C4", fontSize: 11, lineHeight: 1.5, margin: 0, whiteSpace: "pre-wrap", fontFamily: "monospace", maxHeight: 220, overflowY: "auto" }}>{MENU_AI_PROMPT}</pre>
              </div>
              <div style={{ display: "flex", gap: 9 }}>
                <button type="button" onClick={copyPrompt}
                  className={copied ? undefined : "da-btn-primary da-btn-primary--sm"}
                  style={copied ? { flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "11px", borderRadius: 10, border: "none", background: "color-mix(in srgb, var(--success) 15%, transparent)", color: "var(--success)", fontSize: 13, fontWeight: 700, cursor: "pointer" } : { flex: 1, justifyContent: "center" }}>
                  {copied ? <><Check size={15} /> Copié</> : <><Copy size={15} /> <span>Copier le texte</span></>}
                </button>
                <ButtonLink href="https://chatgpt.com" target="_blank" rel="noopener noreferrer" variant="ghost" size="sm" rightIcon={<ExternalLink size={14} aria-hidden />}>Ouvrir ChatGPT</ButtonLink>
              </div>
              <p style={{ color: MUTED, fontSize: 12, margin: "11px 0 0", lineHeight: 1.5 }}>
                Astuce : pour un menu à plusieurs catégories, demandez une liste par catégorie et collez chacune dans sa section.
              </p>
            </div>
          </div>
        )}
      </>
    )
  }

  // Import d'un menu depuis un tableur (copier-coller). Écrit item{i}_name/price/desc et nettoie les
  // items au-delà. Rendu au-dessus du répéteur de plats. Le parseur est pur + testé (menuImport.ts).
  function MenuImport({ block, onChange }: { block: Block; onChange: (key: string, val: string) => void }) {
    const [open, setOpen] = useState(false)
    const [text, setText] = useState("")
    const [msg, setMsg] = useState("")
    const [msgOk, setMsgOk] = useState(false)
    // Carte illustrée (lot fast-food) : le même collage, quatre colonnes
    // (la catégorie va sur CHAQUE produit), et il AJOUTE à la suite — remplacer
    // décalerait les photos déjà posées sur le mauvais produit.
    const carte = block.type === "carte_illustree"
    // Même plafond que le répéteur de plats : un collage ne doit pas écrire une
    // ligne que la page ne rendra pas (lot v148).
    const MAX = plafondDesLignes(carte ? "carte_illustree" : "menu_section")
    const doImport = () => {
      if (carte) {
        let dernier = 0
        for (let i = 1; i <= MAX; i++) if (String(block.content[`p${i}_name`] || "").trim()) dernier = i
        const place = MAX - dernier
        const items = parseMenuPaste(text, place)
        if (place === 0) { setMsgOk(false); setMsg(`La carte est pleine (${MAX} produits).`); return }
        if (items.length === 0) { setMsgOk(false); setMsg("Aucune ligne détectée. Collez un produit par ligne (Nom, Prix, Description, Catégorie).") ; return }
        items.forEach((it, k) => {
          const i = dernier + k + 1
          onChange(`p${i}_name`, it.name); onChange(`p${i}_price`, it.price)
          onChange(`p${i}_desc`, it.desc); onChange(`p${i}_cat`, it.category)
        })
        setMsgOk(true); setMsg(`${items.length} produit${items.length > 1 ? "s" : ""} ajouté${items.length > 1 ? "s" : ""} à la suite`)
        setText("")
        return
      }
      const items = parseMenuPaste(text, MAX)
      if (items.length === 0) { setMsgOk(false); setMsg("Aucune ligne détectée. Collez un produit par ligne (Nom, Prix, Description).") ; return }
      items.forEach((it, k) => {
        const i = k + 1
        onChange(`item${i}_name`, it.name)
        onChange(`item${i}_price`, it.price)
        onChange(`item${i}_desc`, it.desc)
      })
      // Nettoie les produits existants au-delà de l'import (évite les résidus).
      for (let i = items.length + 1; i <= MAX; i++) {
        if (block.content[`item${i}_name`] || block.content[`item${i}_price`] || block.content[`item${i}_desc`]) {
          onChange(`item${i}_name`, ""); onChange(`item${i}_price`, ""); onChange(`item${i}_desc`, "")
        }
      }
      const cat = items.find(it => it.category)?.category
      if (cat && !block.content.category) onChange("category", cat)
      setMsgOk(true); setMsg(`${items.length} produit${items.length > 1 ? "s" : ""} importé${items.length > 1 ? "s" : ""}`)
      setText("")
    }
    const inputStyle: React.CSSProperties = { width: "100%", background: "var(--field)", border: "1px solid var(--line-strong)", borderRadius: 8, padding: "10px 11px", minHeight: 44, color: "var(--ink)", fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "DM Sans, sans-serif" }
    return (
      <div style={{ border: "1px solid var(--line-strong)", borderRadius: 12, background: "var(--surface)", overflow: "hidden" }}>
        <button type="button" className="cible-doigt" onClick={() => setOpen(o => !o)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "11px 12px", background: "transparent", border: "none", color: "var(--ink)", fontSize: 13, fontWeight: 700, cursor: "pointer", textAlign: "left" }}>
          Importer depuis un tableur
          <ChevronDown size={16} style={{ marginLeft: "auto", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
        </button>
        {open && (
          <div style={{ padding: "0 12px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
            <p style={{ color: MUTED, fontSize: 12, margin: 0, lineHeight: 1.5 }}>
              Copiez vos plats depuis Excel, Google Sheets ou Numbers et collez-les ci-dessous. Une ligne
              par plat, colonnes dans l'ordre : <b>Nom</b>, <b>Prix</b>, <b>Description</b>{carte && <>, <b>Catégorie</b></>}. Idéal pour les gros menus.
              {carte && " Les produits s'ajoutent à la suite ; ajoutez ensuite photos et badges."}
            </p>
            <MenuAiHelp />
            <textarea aria-label="Menu collé depuis un tableur" value={text} onChange={e => { setText(e.target.value); setMsg("") }} rows={6}
              placeholder={"Margherita\t11€\tTomate, mozzarella\nRegina\t13€\tJambon, champignons"}
              style={{ ...inputStyle, fontFamily: "monospace", whiteSpace: "pre", resize: "vertical" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button type="button" onClick={doImport} disabled={!text.trim()} className="da-btn-primary da-btn-primary--sm">
                <Plus size={15} /> <span>{carte ? "Ajouter les produits" : "Importer les produits"}</span>
              </button>
              {msg && <span {...propsAnnonce("info")} style={{ color: msgOk ? "var(--success)" : "var(--warning)", fontSize: 11.5, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>{msgOk && <Check size={13} strokeWidth={2.4} aria-hidden />}{msg}</span>}
            </div>
          </div>
        )}
      </div>
    )
  }

  function GalleryImagesEditor({ block, onChange }: { block: Block; onChange: (key: string, val: string) => void }) {
    const M = "var(--muted)", TXT = "var(--ink)", GG = "var(--accent, #C9A84C)"
    const isCarousel = block.type === "image_carousel"
    const KEYS = ["img1", "img2", "img3", "img4", "img5", "img6", "img7", "img8", "img9", "img10", "img11", "img12"]
    const MAX = KEYS.length
    const imgs: string[] = KEYS.map(k => block.content[k]).filter(Boolean) as string[]
    const write = (arr: string[]) => KEYS.forEach((k, i) => onChange(k, arr[i] || ""))
    const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= imgs.length) return; const a = [...imgs];[a[i], a[j]] = [a[j], a[i]]; write(a) }
    const replaceAt = (i: number, url: string) => { if (!url) { write(imgs.filter((_, j) => j !== i)); return } const a = [...imgs]; a[i] = url; write(a) }
    const add = (url: string) => { if (url && imgs.length < MAX) write([...imgs, url]) }
    const inputStyle: React.CSSProperties = { width: "100%", background: "var(--field)", border: "1px solid var(--line-strong)", borderRadius: 8, padding: "9px 11px", minHeight: 44, color: TXT, fontSize: 12, outline: "none", boxSizing: "border-box" }
    const Seg = ({ opts, val, k }: { opts: { k: string; l: string }[]; val: string; k: string }) => (
      <div style={{ display: "flex", gap: 4, background: "rgba(255,255,255,0.04)", borderRadius: 9, padding: 3 }}>
        {opts.map(o => <Button key={o.k} type="button" onClick={() => onChange(k, o.k)} variant="secondary" size="sm">{o.l}</Button>)}
      </div>
    )
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
        <div>
          <Reglage nom="Titre (optionnel)" style={{ color: M, fontSize: 12, display: "block", marginBottom: 5, fontWeight: 500 }}>{id => <input id={id} value={block.content.title || ""} placeholder={isCarousel ? "Mes photos" : "Ma galerie"} onChange={e => onChange("title", e.target.value)} style={inputStyle} />}</Reglage>
        </div>
        {isCarousel ? (
          <div><label style={{ color: M, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Défilement automatique</label><Seg k="auto_play" val={block.content.auto_play || "no"} opts={[{ k: "no", l: "Non" }, { k: "yes", l: "Oui" }]} /></div>
        ) : (<>
          <div><label style={{ color: M, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Affichage</label><Seg k="layout" val={block.content.layout || "grid"} opts={[{ k: "grid", l: "Grille" }, { k: "masonry", l: "Mosaïque" }, { k: "compact", l: "Compact" }]} /></div>
          <div><label style={{ color: M, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Colonnes (ordinateur)</label><Seg k="columns" val={block.content.columns || "3"} opts={[{ k: "2", l: "2" }, { k: "3", l: "3" }, { k: "4", l: "4" }]} /></div>
          <div><label style={{ color: M, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Colonnes (mobile)</label><Seg k="columns_mobile" val={block.content.columns_mobile || "2"} opts={[{ k: "1", l: "1" }, { k: "2", l: "2" }, { k: "3", l: "3" }]} /></div>
        </>)}
        <div>
          <label style={{ color: M, fontSize: 12, display: "flex", justifyContent: "space-between", marginBottom: 6, fontWeight: 500 }}><span>Images</span><span>{imgs.length}/{MAX}</span></label>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {imgs.map((img, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ display: "flex" }}>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="Monter" aria-label="Monter" style={{ ...zoneDeTouche(), cursor: (i === 0) ? "default" : "pointer", color: (i === 0) ? "rgba(255,255,255,0.15)" : M }}><ChevronUp size={14} aria-hidden /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === imgs.length - 1} title="Descendre" aria-label="Descendre" style={{ ...zoneDeTouche(), cursor: (i === imgs.length - 1) ? "default" : "pointer", color: (i === imgs.length - 1) ? "rgba(255,255,255,0.15)" : M }}><ChevronDown size={14} aria-hidden /></button>
                </span>
                <Vignette src={img} alt="" style={{ width: 44, height: 44, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} />
                <span style={{ flex: 1, color: M, fontSize: 12 }}>Image {i + 1}</span>
                <button type="button" onClick={() => replaceAt(i, "")} title="Retirer" style={{ background: "color-mix(in srgb, var(--danger) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--danger) 20%, transparent)", borderRadius: 6, width: 24, height: 24, cursor: "pointer", color: "var(--danger)", flexShrink: 0 }}><X size={16} aria-hidden="true" style={{ display: "block", margin: "auto" }} /></button>
              </div>
            ))}
          </div>
          {imgs.length < MAX && <div style={{ marginTop: 8 }}><ImageUpload value="" onChange={add} hint="Ajouter une image" /></div>}
        </div>
      </div>
    )
  }

  function SkillsEditor({ content, onChange }: { content: BlockContent; onChange: (key: string, val: string) => void }) {
    const M = "var(--muted)", TXT = "var(--ink)", GG = "var(--accent, #C9A84C)"
    const tags: string[] = String(content.tags || "").split(",").map(t => t.trim()).filter(Boolean)
    const [input, setInput] = useState("")
    const commit = (arr: string[]) => onChange("tags", arr.join(", "))
    const add = (v: string) => { const t = v.trim(); if (!t) return; if (!tags.some(x => x.toLowerCase() === t.toLowerCase())) commit([...tags, t]); setInput("") }
    const remove = (i: number) => commit(tags.filter((_, j) => j !== i))
    const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= tags.length) return; const a = [...tags];[a[i], a[j]] = [a[j], a[i]]; commit(a) }
    const PRESETS: { label: string; tags: string[] }[] = [
      { label: "Créatif", tags: ["Photographie", "Retouche", "Direction artistique"] },
      { label: "Dév / Tech", tags: ["React", "TypeScript", "UI/UX"] },
      { label: "Coach", tags: ["Coaching", "Nutrition", "Motivation"] },
      { label: "Marketing", tags: ["SEO", "Contenu", "Réseaux sociaux"] },
      { label: "Resto / Bar", tags: ["Cuisine", "Cocktails", "Fait maison"] },
      { label: "Entreprise", tags: ["Conseil", "Stratégie", "Gestion"] },
    ]
    const inputStyle: React.CSSProperties = { width: "100%", background: "var(--field)", border: "1px solid var(--line-strong)", borderRadius: 8, padding: "9px 11px", minHeight: 44, color: TXT, fontSize: 12, outline: "none", boxSizing: "border-box" }
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
        <div>
          <Reglage nom="Titre (optionnel)" style={{ color: M, fontSize: 12, display: "block", marginBottom: 5, fontWeight: 500 }}>{id => <input id={id} value={content.title || ""} placeholder="Mes compétences" onChange={e => onChange("title", e.target.value)} style={inputStyle} />}</Reglage>
        </div>
        <div>
          <label style={{ color: M, fontSize: 12, display: "flex", justifyContent: "space-between", marginBottom: 6, fontWeight: 500 }}><span>Compétences</span><span style={{ color: M, fontSize: 11 }}>{tags.length}</span></label>
          {tags.length === 0 && <p style={{ color: M, fontSize: 12, margin: "0 0 8px", fontStyle: "italic" }}>Aucune compétence. Ajoutez-en ci-dessous ou via un modèle.</p>}
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {tags.map((t, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "6px 8px" }}>
                <span style={{ display: "flex" }}>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="Monter" aria-label="Monter" style={{ ...zoneDeTouche(), cursor: (i === 0) ? "default" : "pointer", color: (i === 0) ? "rgba(255,255,255,0.15)" : M }}><ChevronUp size={14} aria-hidden /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === tags.length - 1} title="Descendre" aria-label="Descendre" style={{ ...zoneDeTouche(), cursor: (i === tags.length - 1) ? "default" : "pointer", color: (i === tags.length - 1) ? "rgba(255,255,255,0.15)" : M }}><ChevronDown size={14} aria-hidden /></button>
                </span>
                <span style={{ flex: 1, color: TXT, fontSize: 13, fontWeight: 600 }}>{t}</span>
                <button type="button" onClick={() => remove(i)} title="Supprimer" style={{ background: "color-mix(in srgb, var(--danger) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--danger) 20%, transparent)", borderRadius: 6, width: 22, height: 22, cursor: "pointer", color: "var(--danger)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><X size={16} aria-hidden="true" style={{ display: "block", margin: "auto" }} /></button>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
            <input aria-label="Nouvelle compétence" value={input} placeholder="Ajouter une compétence…" onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); add(input) } }} style={inputStyle} />
            <Button type="button" onClick={() => add(input)} disabled={!input.trim()} variant="secondary" size="sm">+</Button>
          </div>
        </div>
        <div>
          <label style={{ color: M, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Modèles rapides (ajoute les compétences)</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {PRESETS.map(p => (
              <Button key={p.label} type="button" onClick={() => commit([...tags, ...p.tags.filter(t => !tags.some(x => x.toLowerCase() === t.toLowerCase()))])} size="sm">+ {p.label}</Button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  function AvailabilityEditor({ content, onChange }: { content: BlockContent; onChange: (key: string, val: string) => void }) {
    const M = "var(--muted)", TXT = "var(--ink)", GG = "var(--accent, #C9A84C)"
    const cur = content.status || "available"
    const sc = availabilityStatus(cur, content.dot_color)
    const inputStyle: React.CSSProperties = { width: "100%", background: "var(--field)", border: "1px solid var(--line-strong)", borderRadius: 8, padding: "9px 11px", minHeight: 44, color: TXT, fontSize: 12, outline: "none", boxSizing: "border-box" }
    const msgSuggestions = ["Ouvert aux nouvelles missions", "Disponible cette semaine", "Complet ce mois-ci", "Réponse en moins de 24 heures", "Sur réservation uniquement"]
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
        <div>
          <label style={{ color: M, fontSize: 12, display: "block", marginBottom: 7, fontWeight: 500 }}>Statut</label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            {AVAILABILITY_STATUSES.map(st => {
              const on = cur === st.key
              return (
                <button key={st.key} type="button" onClick={() => onChange("status", st.key)}
                  style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 10px", borderRadius: 8, cursor: "pointer", textAlign: "left" as const, background: on ? `color-mix(in srgb, ${st.color} 8%, transparent)` : "rgba(255,255,255,0.03)", border: `1px solid ${on ? `color-mix(in srgb, ${st.color} 40%, transparent)` : "rgba(255,255,255,0.08)"}`, color: on ? TXT : M, fontSize: 11, fontWeight: on ? 700 : 500 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: st.color, flexShrink: 0 }} />
                  <span style={{ lineHeight: 1.2 }}>{st.label}</span>
                </button>
              )
            })}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <label style={{ color: M, fontSize: 12, fontWeight: 500 }}>Couleur de la pastille</label>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            {content.dot_color && <Button type="button" onClick={() => onChange("dot_color", "")} title="Couleur auto" variant="ghost" size="sm">Auto</Button>}
            <label style={{ width: 26, height: 26, borderRadius: 7, border: "1px solid rgba(255,255,255,0.15)", background: sc.color, cursor: "pointer", position: "relative", overflow: "hidden", flexShrink: 0 }}>
              <input type="color" aria-label="Couleur de la pastille" value={sc.color} onChange={e => onChange("dot_color", e.target.value)} style={{ position: "absolute", inset: -4, width: 40, height: 40, border: "none", padding: 0, cursor: "pointer", opacity: 0 }} />
            </label>
          </div>
        </div>
        <div>
          <Reglage nom="Message" style={{ color: M, fontSize: 12, display: "block", marginBottom: 5, fontWeight: 500 }}>{id => <input id={id} value={content.message || ""} placeholder="Ouvert aux nouvelles missions" onChange={e => onChange("message", e.target.value)} style={inputStyle} />}</Reglage>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 6 }}>
            {msgSuggestions.map(m => <Button key={m} type="button" onClick={() => onChange("message", m)} size="sm">{m}</Button>)}
          </div>
        </div>
        <div>
          <Reglage nom="Disponible à partir de (optionnel)" style={{ color: M, fontSize: 12, display: "block", marginBottom: 5, fontWeight: 500 }}>{id => <input id={id} value={content.available_from || ""} placeholder="Dès le 1er mars" onChange={e => onChange("available_from", e.target.value)} style={inputStyle} />}</Reglage>
        </div>
        <div>
          <Reglage nom="Bouton (optionnel)" style={{ color: M, fontSize: 12, display: "block", marginBottom: 5, fontWeight: 500 }}>{id => <input id={id} value={content.cta_label || ""} placeholder="Prendre contact" onChange={e => onChange("cta_label", e.target.value)} style={{ ...inputStyle, marginBottom: 6 }} />}</Reglage>
          <input aria-label="Adresse du bouton" value={content.cta_url || ""} placeholder="https://calendly.com/…" onChange={e => onChange("cta_url", e.target.value)} style={inputStyle} />
        </div>
      </div>
    )
  }

  // Clés de champs considérées comme « mise en page » (onglet dédié), le reste = « contenu ».
  const LAYOUT_FIELD_KEYS = new Set(["align", "layout", "width", "height", "columns", "cols", "disposition", "orientation", "size"])
  const isLayoutField = (key: string) => LAYOUT_FIELD_KEYS.has(key) || key.endsWith("_align")
  // Revue du 9 septembre (P0) : AUCUN réglage visuel dans Contenu. Un champ d'apparence
  // (forme, contour, fond, ombre, couleur, style, coins, cadre, voile…) vit dans Style.
  // Décidé par la clé ET le type : « Rayon (km) » de la carte (texte, key radius) reste du contenu.
  const APPARENCE_RE = /(^|_)(shape|style|radius|border|shadow|bg|overlay|frame|glow|ring|font|variant|opacity|gradient|effect)(_|$)|color/
  type ChampDef = { key: string; type?: string; role?: "contenu" | "miseEnPage" | "apparence" }
  export const isAppearanceField = (f: ChampDef) => {
    if (isLayoutField(f.key)) return false
    if (f.type === "color") return true
    if (f.key.startsWith("overlay")) return true
    if (f.type === "text" || f.type === "textarea" || f.type === "url" || f.type === "image") return false
    return APPARENCE_RE.test(f.key)
  }
  // Lot v145 : un champ qui DIT ce qu'il règle est cru sur parole. La devinette
  // par le nom de la clé reste, pour les mille six cents champs qu'elle range
  // déjà bien — mais elle ne tranche plus quand le champ a parlé.
  const ROLE_VERS_ONGLET = { contenu: "content", miseEnPage: "layout", apparence: "apparence" } as const
  export const champDe = (f: ChampDef): "content" | "layout" | "apparence" =>
    f.role ? ROLE_VERS_ONGLET[f.role] : isLayoutField(f.key) ? "layout" : isAppearanceField(f) ? "apparence" : "content"
  // Blocs à éditeur personnalisé : leur UI complète reste sous l'onglet Contenu.
  const CUSTOM_EDITOR_TYPES = new Set(["arrivage", "creneaux_du_jour", "attente_live", "equipements", "bonnes_adresses", "numeros_utiles", "carte_boissons", "happy_hour", "plat_du_jour", "carte_illustree", "cover_banner", "skills", "gallery", "image_carousel", "availability", "social_links", "menu_section", "product_catalog", "services_list", "team", "google_reviews_block", "stats_block", "event_guests", "multi_contact", "business_certifications", "reassurance", "info_table", "concerts", "portfolio_work", "partners", "process_steps", "tabs_block", "accordion_block", "favorite_links", "video_testimonials", "event_program", "popular_products", "discography", "timeline", "documents", "packs", "brands", "services_pricing", "values", "certifications", "youtube_gallery", "languages", "expertise", "trust_badge", "on_site_services", "advantages", "logo_wall", "multi_cta", "business_stats"])
  // Clés d'apparence copiables d'un bloc à l'autre (hors __name interne).
  export const STYLE_COPY_KEYS = ["__grad", "__bg", "__intensity", "__border", "__radius", "__shadow", "__glow", "__glass", "__space", "__width", "__anim", "__anim_speed", "__hover", "__loop"]

  // Contrôle segmenté sombre (pastilles) — remplace les <select> natifs. `on` gère les valeurs
  // héritées via optionLabel (ex: "warning" -> pastille "Attention").
  export function Segmented({ value, options, onChange, ariaLabel, active = "var(--accent)", muted = "var(--muted)" }: { value: string; options: string[]; onChange: (v: string) => void; ariaLabel?: string; active?: string; muted?: string }) {
    // Segmenteur (8 septembre, maquette) : conteneur champ + contour fin, segment actif = surface
    // claire + texte encre (le filet d'accent du bas est parti le 30 déc., v1290 : un choix de
    // formulaire est neutre, l'or est réservé aux onglets et aux actions). Plus d'or plein : l'or reste au bouton primaire.
    // Source unique -> tous les segmenteurs de l'inspecteur (Afficher/Masquer, coins, largeur, ECC…) suivent.
    void active
    return (
      <div role="group" aria-label={ariaLabel} style={{ display: "flex", flexWrap: "wrap", gap: 3, background: "var(--field)", border: "1px solid var(--line)", borderRadius: 9, padding: 3 }}>
        {options.map(o => {
          const on = value === o || optionLabel(value) === o
          return <button key={o} type="button" aria-pressed={on} onClick={() => onChange(o)} className={on ? "cible-doigt" : "da-seg-btn cible-doigt"}
            style={{ flex: "1 1 auto", minWidth: 0, minHeight: 32, padding: "6px 9px", borderRadius: 7, border: `1px solid ${on ? "var(--line-strong)" : "transparent"}`, cursor: "pointer", background: on ? "var(--surface-2)" : "transparent", color: on ? "var(--ink)" : muted, fontSize: 11.5, fontWeight: on ? 600 : 500, whiteSpace: "nowrap", transition: "background .18s ease, color .18s ease" }}>{optionLabel(o)}</button>
        })}
      </div>
    )
  }

  /** Un champ d'une ligne répétée. `avant` remplace le préfixe du bloc (lot v149). */
  type ChampDuRepeteur = { suffix: string; avant?: string; nom?: string; kind?: "text" | "url" | "image" | "file" | "textarea"; placeholder?: string; options?: string[] }

  // Repeteur generique config-driven : liste dynamique d'items (ajouter/supprimer/reordonner) au-dela
  // des champs numerotes fixes. Conserve les cles plates <prefix><i>_<suffix> (aucune migration ; le
  // renderer public de chaque bloc doit lire <prefix>1..<prefix>N dynamiquement, cf Menu/Produits).
  function RepeaterEditor({ block, onChange, prefix, noun, fields, addLabel, topFields = [], bottomFields = [] }: {
    block: Block; onChange: (key: string, val: string) => void
    prefix: string; noun: string; addLabel: string
    fields: ChampDuRepeteur[]
    topFields?: { key: string; label: string; placeholder?: string; options?: string[] }[]
    bottomFields?: { key: string; label: string; placeholder?: string; options?: string[] }[]
  }) {
    const c = block.content
    // Lot v148 : le plafond vient du RENDU, pas d'un nombre posé ici. Il valait
    // 50 pour tout le monde, avec sa raison écrite (« aucun item créé mais non
    // rendu ») — et la raison était fausse : la rangée d'icônes s'arrête à six,
    // les sections de menu à vingt. Proposer une septième ligne qui ne
    // s'affichera jamais est une promesse fausse, et muette.
    const MAX = plafondDesLignes(block.type)
    // Cle plate : <avant><i>_<suffix>, ou <avant><i> si le suffixe est vide (ex : adv1, logo1).
    //
    // Lot v149 : `avant` peut être posé par le champ lui-même. Le produit écrit
    // ses clés répétées de deux façons — `c1_title` met le numéro après le
    // préfixe du bloc, `name1` le met après le NOM DU CHAMP — et le répéteur ne
    // parlait que de la première. Une clé répétée s'écrit donc `<avant><n>` ou
    // `<avant><n>_<après>` : une seule forme à deux trous.
    const key = (i: number, f: ChampDuRepeteur) => { const a = f.avant ?? prefix; return f.suffix ? `${a}${i}_${f.suffix}` : `${a}${i}` }
    // Deux champs peuvent partager un suffixe vide (`logo1`, `name1`) : l'item
    // est donc indexé par une identité propre au champ, pas par son suffixe.
    const idc = (f: ChampDuRepeteur) => f.avant ? (f.suffix ? `${f.avant}_${f.suffix}` : f.avant) : f.suffix
    const item = (i: number) => Object.fromEntries(fields.map(f => [idc(f), c[key(i, f)] || ""])) as Record<string, string>
    const writeItem = (i: number, v: Record<string, string>) => fields.forEach(f => onChange(key(i, f), v[idc(f)] || ""))
    // Ce qui existe déjà se voit, MÊME au-delà du plafond. Une page peut porter
    // dix points forts écrits avant ce lot : la page n'en montrait que six, et
    // les quatre autres doivent rester modifiables — les masquer effacerait du
    // texte que quelqu'un a tapé. Le plafond ferme l'AJOUT, pas la lecture.
    let derived = 0
    for (let i = 1; i <= PLAFOND_PAR_DEFAUT; i++) { if (fields.some(f => c[key(i, f)])) derived = i }
    const [rows, setRows] = useState(() => Math.max(1, derived))
    const count = Math.max(rows, derived)
    const inputStyle: React.CSSProperties = { width: "100%", background: "var(--field)", border: "1px solid var(--line-strong)", borderRadius: 8, padding: "9px 11px", minHeight: 44, color: "var(--ink)", fontSize: 12, outline: "none", boxSizing: "border-box", fontFamily: "DM Sans, sans-serif" }
    const foc = (on: boolean) => (e: React.FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = on ? "color-mix(in srgb, var(--ink) 45%, transparent)" : "var(--line-strong)" }
    const iconBtn = (disabled: boolean): React.CSSProperties => ({ width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)", color: disabled ? "rgba(255,255,255,0.2)" : "var(--ink)", cursor: disabled ? "default" : "pointer", flexShrink: 0 })
    const lbl: React.CSSProperties = { color: MUTED, fontSize: 12, display: "block", marginBottom: 5, fontWeight: 500 }
    const deleteItem = (idx: number) => {
      for (let j = idx; j < count; j++) writeItem(j, item(j + 1))
      writeItem(count, {})
      setRows(Math.max(1, count - 1))
    }
    const moveItem = (idx: number, dir: -1 | 1) => { const a = item(idx), b = item(idx + dir); writeItem(idx, b); writeItem(idx + dir, a) }
    const renderLone = (t: { key: string; label: string; placeholder?: string; options?: string[] }) => (
      <div key={t.key}>
        {/* Une étiquette désigne un champ. Devant un groupe de boutons, ce n'en
            est pas une : c'est le nom du groupe, et il se pose autrement (v123). */}
        {t.options
          ? <><span style={lbl}>{t.label}</span><Segmented ariaLabel={t.label} value={c[t.key] || t.options[0]} options={t.options} onChange={v => onChange(t.key, v)} /></>
          : <Reglage nom={t.label} style={lbl}>{id => <input id={id} value={c[t.key] || ""} onChange={e => onChange(t.key, e.target.value)} placeholder={t.placeholder} style={inputStyle} onFocus={foc(true)} onBlur={foc(false)} />}</Reglage>}
      </div>
    )
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {topFields.map(renderLone)}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {Array.from({ length: count }, (_, k) => k + 1).map(i => {
            const it = item(i)
            return (
              <div key={i} style={{ border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 11, background: "rgba(255,255,255,0.02)", display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {/* Lot v144 : la ligne porte le nom de ce qu'elle contient —
                      « Wi-Fi », pas « Icône 1 ». Le numéro reste tant qu'il n'y
                      a rien à lire. */}
                  <span title={`${noun} ${i}`} style={{ flex: 1, color: MUTED, fontSize: 12, fontWeight: 700, letterSpacing: 0.4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{nomDeLaLigne(fields.map(f => ({ suffix: idc(f), kind: f.kind })), it, `${noun} ${i}`)}</span>
                  <button type="button" onClick={() => moveItem(i, -1)} disabled={i === 1} aria-label="Monter" className="cible-doigt-carre" style={iconBtn(i === 1)}><ChevronUp size={16} /></button>
                  <button type="button" onClick={() => moveItem(i, 1)} disabled={i === count} aria-label="Descendre" className="cible-doigt-carre" style={iconBtn(i === count)}><ChevronDown size={16} /></button>
                  <button type="button" onClick={() => deleteItem(i)} aria-label="Supprimer" className="cible-doigt-carre da-btn-icon da-btn-icon--danger" style={{ flexShrink: 0, borderRadius: 8 }}><Trash2 className="da-ic da-ic-trash" size={15} /></button>
                </div>
                {/* Un champ qui porte un nom le garde : les blocs rangés ici par
                    dérivation (lot v149) arrivaient de la liste générique, où
                    chaque champ était nommé — « Carte 1 — Titre ». Le perdre
                    laisserait une étiquette désigner le vide (lot v123). */}
                {fields.map(f => {
                  const n = f.nom
                  const nomme = (enfant: React.ReactNode) => n
                    ? <div key={idc(f)}><span style={{ ...lbl, marginBottom: 4 }}>{n}</span>{enfant}</div>
                    : <div key={idc(f)}>{enfant}</div>
                  if (f.kind === "image") return nomme(<ImageUpload value={it[idc(f)]} nom={n} onChange={url => onChange(key(i, f), url)} />)
                  if (f.kind === "file") return nomme(<FileUpload value={it[idc(f)]} onChange={url => onChange(key(i, f), url)} />)
                  if (f.kind === "textarea") return n
                    ? <div key={idc(f)}><Reglage nom={n} style={lbl}>{id => <textarea id={id} value={it[idc(f)]} onChange={e => onChange(key(i, f), e.target.value)} placeholder={f.placeholder} rows={5} style={{ ...inputStyle, fontFamily: "monospace", whiteSpace: "pre", resize: "vertical" }} />}</Reglage></div>
                    : <textarea key={idc(f)} aria-label={f.nom || f.placeholder || f.suffix} value={it[idc(f)]} onChange={e => onChange(key(i, f), e.target.value)} placeholder={f.placeholder} rows={5} style={{ ...inputStyle, fontFamily: "monospace", whiteSpace: "pre", resize: "vertical" }} />
                  if (f.options) return (
                    <div key={idc(f)}>
                      {(n || f.placeholder) && <span style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4, fontWeight: 500 }}>{n ?? f.placeholder}</span>}
                      <Segmented ariaLabel={n ?? f.placeholder} value={it[idc(f)]} options={f.options} onChange={v => onChange(key(i, f), v)} />
                    </div>
                  )
                  return n
                    ? <div key={idc(f)}><Reglage nom={n} style={lbl}>{id => <input id={id} type={f.kind === "url" ? "url" : "text"} value={it[idc(f)]} onChange={e => onChange(key(i, f), e.target.value)} placeholder={f.placeholder} style={inputStyle} onFocus={foc(true)} onBlur={foc(false)} />}</Reglage></div>
                    : <input key={idc(f)} aria-label={f.nom || f.placeholder || f.suffix} type={f.kind === "url" ? "url" : "text"} value={it[idc(f)]} onChange={e => onChange(key(i, f), e.target.value)} placeholder={f.placeholder} style={inputStyle} onFocus={foc(true)} onBlur={foc(false)} />
                })}
              </div>
            )
          })}
        </div>
        {count < MAX
          ? <button type="button" onClick={() => setRows(Math.min(MAX, count + 1))}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, minHeight: 46, border: "1px dashed var(--line-strong)", borderRadius: 11, background: "transparent", color: "var(--ink)", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              <Plus size={16} /> {addLabel}
            </button>
          : <p {...propsAnnonce()} style={{ textAlign: "center", color: MUTED, fontSize: 12, margin: 0, padding: "11px", border: "1px dashed rgba(255,255,255,0.12)", borderRadius: 11 }}>Ce bloc affiche {MAX} {MAX > 1 ? "éléments" : "élément"} au maximum.</p>}
        {count > MAX && <p {...propsAnnonce()} style={{ color: "var(--danger)", fontSize: 12, margin: 0, lineHeight: 1.4 }}>Les lignes au-delà de la {MAX}<sup>e</sup> ne s&apos;affichent pas sur la page publiée.</p>}
        {bottomFields.map(renderLone)}
      </div>
    )
  }

  export function EditPanel({ block, onChange, only }: { block: Block; onChange: (key: string, val: string) => void; only?: "content" | "layout" | "apparence" }) {
    // Accordeon de l'editeur social_links : un groupe de reseaux ouvert a la fois (evite 78 champs empiles).
    const [openNetGroup, setOpenNetGroup] = useState<string | null>(null)
    // Réseau choisi d'un toucher parmi les plus courants, pas encore rempli (20 nov.).
    const [reseauEnCours, setReseauEnCours] = useState<string | null>(null)
    // Cartes repliables pour les champs numerotes ("Plat 1 — Nom" -> carte "Plat 1"). Presentation seule.
    const [openCards, setOpenCards] = useState<Set<string>>(() => new Set())
    const def = BLOCK_DEFS[block.type]
    if (!def) return null
    // Les éditeurs personnalisés ne s'affichent que côté Contenu (leur mise en page passe par les réglages universels).
    if ((only === "layout" || only === "apparence") && CUSTOM_EDITOR_TYPES.has(block.type)) return null
    const inputStyle: React.CSSProperties = { width: "100%", background: "var(--field)", border: "1px solid var(--line-strong)", borderRadius: 8, padding: "9px 11px", minHeight: 44, color: "var(--ink)", fontSize: 12, outline: "none", boxSizing: "border-box", fontFamily: "DM Sans, sans-serif" }

    if (block.type === "cover_banner") {
      return <BannerStudio content={block.content} onChange={onChange} />
    }

    if (block.type === "skills") {
      return <SkillsEditor content={block.content} onChange={onChange} />
    }

    if (block.type === "gallery" || block.type === "image_carousel") {
      return <GalleryImagesEditor block={block} onChange={onChange} />
    }

    if (block.type === "availability") {
      return <AvailabilityEditor content={block.content} onChange={onChange} />
    }

    // Rangée d'icônes : elle tombait dans la liste générique de champs, qui
    // déroule les six emplacements à plat — « Icône 5 », « Icône 6 » visibles
    // alors que la page n'en montre que quatre (revue du 20 septembre, F11/F12).
    // Le geste existait déjà pour trente-neuf autres blocs (lot v144).
    // Le répéteur tient le CONTENU. La mise en page et l'apparence restent aux
    // onglets qui les portent — sans ce garde-fou, le même éditeur s'afficherait
    // dans les trois (défaut introduit au lot v144, relevé au v145).
    if (block.type === "icon_row" && (!only || only === "content")) {
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <RepeaterEditor block={block} onChange={onChange} prefix="i" noun="Point fort" addLabel="Ajouter un point fort"
            topFields={[{ key: "title", label: "Titre", placeholder: "Sur place" }]}
            fields={[{ suffix: "label", placeholder: "Wi-Fi" }, { suffix: "emoji", placeholder: "Icône (facultatif)" }, { suffix: "image", kind: "image" }]} />
        </div>
      )
    }

    if (block.type === "menu_section") {
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <MenuImport block={block} onChange={onChange} />
          {/* « Produit », comme Ma carte et la carte illustrée : un cocktail n'est pas un plat. */}
          <RepeaterEditor block={block} onChange={onChange} prefix="item" noun="Produit" addLabel="Ajouter un produit"
            topFields={[{ key: "category", label: "Nom de la section", placeholder: "Entrées, Plats, Desserts…" }, { key: "menu_display", label: "Affichage", options: ["Liste", "Grande carte dépliable"] }, { key: "item_columns", label: "Colonnes", options: ["1 colonne", "2 colonnes"] }]}
            fields={[{ suffix: "name", placeholder: "Nom du produit" }, { suffix: "price", placeholder: "Prix, ex. 12,50 €" }, { suffix: "desc", placeholder: "Description (facultatif)" }]} />
        </div>
      )
    }

    // Beauté (19 nov.) : créneaux du jour et attente en direct — l'information
    // DU MOMENT, datée ou horodatée automatiquement.
    if (block.type === "creneaux_du_jour" || block.type === "attente_live" || block.type === "arrivage") {
      return <EditeurDuMoment block={block} onChange={onChange} />
    }

    // Livret d'accueil (19 nov.) : équipements à cocher, adresses et numéros au
    // répéteur.
    if (block.type === "equipements") {
      const c = block.content as Record<string, any>
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Reglage nom="Titre" style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 5, fontWeight: 500 }}>{id => <input id={id} className="ui-input" value={c.title || ""} placeholder="Équipements" onChange={e => onChange("title", e.target.value)} />}</Reglage>
          <EquipementsAcocher block={block} onChange={onChange} />
          <Reglage nom="Autres équipements (un par ligne)" style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 5, fontWeight: 500 }}>{id => <textarea id={id} className="ui-textarea" rows={3} value={c.autres || ""} placeholder="Vélos à disposition" onChange={e => onChange("autres", e.target.value)} />}</Reglage>
        </div>
      )
    }
    if (block.type === "bonnes_adresses") {
      return (
        <RepeaterEditor block={block} onChange={onChange} prefix="a" noun="Adresse" addLabel="Ajouter une adresse"
          topFields={[{ key: "title", label: "Titre", placeholder: "Nos bonnes adresses" }]}
          fields={[
            { suffix: "name", nom: "Nom", placeholder: "Chez Paulette" },
            { suffix: "cat", nom: "Catégorie", options: CATEGORIES_ADRESSE.map(x => x.nom) },
            { suffix: "distance", nom: "Distance", placeholder: "5 min à pied" },
            { suffix: "tip", nom: "Votre conseil", placeholder: "Le meilleur poisson du port, réservez le soir." },
            { suffix: "address", nom: "Adresse (pour l'itinéraire)", placeholder: "2 quai du Port, 13002 Marseille" },
            { suffix: "url", nom: "Site (optionnel)", kind: "url", placeholder: "https://…" },
          ]} />
      )
    }
    if (block.type === "numeros_utiles") {
      return (
        <RepeaterEditor block={block} onChange={onChange} prefix="n" noun="Numéro" addLabel="Ajouter un numéro"
          topFields={[
            { key: "title", label: "Titre", placeholder: "Numéros utiles" },
            { key: "urgences", label: "Numéros d'urgence (112, 15, 17, 18, 114)", options: ["Oui", "Non"] },
          ]}
          fields={[
            { suffix: "name", nom: "Nom", placeholder: "Votre hôte" },
            { suffix: "phone", nom: "Téléphone", placeholder: "06 12 34 56 78" },
          ]} />
      )
    }

    // Carte des boissons (19 nov.) : une boisson = une carte du répéteur ; les
    // rubriques et les deux colonnes de prix se nomment en haut.
    if (block.type === "carte_boissons") {
      return (
        <RepeaterEditor block={block} onChange={onChange} prefix="b" noun="Boisson" addLabel="Ajouter une boisson"
          topFields={[
            { key: "title", label: "Titre", placeholder: "Nos boissons" },
            { key: "subtitle", label: "Sous-titre (optionnel)", placeholder: "Sélection du moment" },
            { key: "col1", label: "Première colonne de prix", placeholder: "Verre" },
            { key: "col2", label: "Seconde colonne de prix (vide = une seule)", placeholder: "Bouteille" },
            { key: "note", label: "Note (optionnel)", placeholder: "L'abus d'alcool est dangereux pour la santé." },
          ]}
          fields={[
            { suffix: "name", nom: "Nom", placeholder: "Saint-Joseph" },
            { suffix: "type", nom: "Rubrique", placeholder: "Rouges, Blancs, Cocktails, Bières…" },
            { suffix: "origin", nom: "Origine", placeholder: "Vallée du Rhône" },
            { suffix: "detail", nom: "Détail", placeholder: "Syrah, ou les ingrédients d'un cocktail" },
            { suffix: "p1", nom: "Prix 1 (verre)", placeholder: "7 €" },
            { suffix: "p2", nom: "Prix 2 (bouteille)", placeholder: "34 €" },
            { suffix: "badge", nom: "Badge", options: ["Aucun", ...BADGES_BOISSON] },
          ]} />
      )
    }

    // Happy hour (19 nov.) : les offres en cartes du répéteur (boisson, prix
    // habituel barré, prix happy hour).
    if (block.type === "happy_hour") {
      return (
        <RepeaterEditor block={block} onChange={onChange} prefix="h" noun="Offre" addLabel="Ajouter une offre"
          topFields={[
            { key: "title", label: "Titre", placeholder: "Happy hour" },
            { key: "jours", label: "Jours", options: [...JOURS_HAPPY] },
            { key: "creneau", label: "Créneau (« 22h - 01h » passe minuit)", placeholder: "17h - 20h" },
            { key: "offre", label: "L'offre en une phrase", placeholder: "Toutes les pintes à 5 €" },
            { key: "note", label: "Note (optionnel)", placeholder: "Au comptoir et en terrasse" },
          ]}
          fields={[
            { suffix: "name", nom: "Boisson", placeholder: "Pinte blonde" },
            { suffix: "normal", nom: "Prix habituel", placeholder: "7 €" },
            { suffix: "happy", nom: "Prix happy hour", placeholder: "5 €" },
          ]} />
      )
    }

    // Ardoise du jour (19 nov.) : chaque modification d'un plat remet la date de
    // l'ardoise à AUJOURD'HUI (jour du commerce) ; un bouton la renouvelle sans
    // rien retaper. Le bandeau dit si elle est en ligne.
    if (block.type === "plat_du_jour") {
      const c = block.content as Record<string, any>
      const aujourdhui = jourDuCommerce(new Date(), c)
      const avecDate = (k: string, v: string) => { onChange(k, v); if (/^d\d+_/.test(k)) onChange("date", aujourdhui) }
      const etat = etatArdoise(c, new Date())
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {etat !== "vide" && (
            <div role="status" data-etat-ardoise={etat} style={{ display: "flex", flexDirection: "column", gap: 8, padding: 12, borderRadius: 12, border: `1px solid ${etat === "perimee" ? "color-mix(in srgb, var(--warning) 45%, transparent)" : "var(--line)"}`, background: etat === "perimee" ? "color-mix(in srgb, var(--warning) 10%, transparent)" : "transparent" }}>
              <p style={{ margin: 0, color: etat === "perimee" ? "var(--warning)" : "var(--success)", fontSize: 13, fontWeight: 700 }}>
                {etat === "perimee" ? `Invisible en ligne : c'est l'ardoise du ${jourLisible(String(c.date || ""))}.`
                  : etat === "permanente" ? "En ligne, jusqu'à nouvel ordre." : "En ligne aujourd'hui."}
              </p>
              {etat === "perimee" && <Button type="button" size="sm" onClick={() => onChange("date", aujourdhui)}>C&apos;est l&apos;ardoise d&apos;aujourd&apos;hui</Button>}
            </div>
          )}
          <RepeaterEditor block={block} onChange={avecDate} prefix="d" noun="Plat" addLabel="Ajouter un plat"
            topFields={[
              { key: "title", label: "Titre", placeholder: "L'ardoise du jour" },
              { key: "validite", label: "Affichée", options: [VALIDITE_JOUR, VALIDITE_PERMANENTE] },
              { key: "note", label: "Note (optionnel)", placeholder: "Servi de 12 h à 14 h 30" },
            ]}
            fields={[
              { suffix: "name", nom: "Plat", placeholder: "Blanquette de veau" },
              { suffix: "price", nom: "Prix", placeholder: "14 €" },
              { suffix: "desc", nom: "Description", placeholder: "Riz basmati, carottes fondantes" },
            ]} />
        </div>
      )
    }

    // Carte illustrée (lot fast-food) : un produit = une carte du répéteur, avec
    // sa photo, son badge (liste fermée) et sa catégorie — les pastilles de la
    // page publique en découlent, avec leur compte.
    if (block.type === "carte_illustree") {
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <MenuImport block={block} onChange={onChange} />
        <TraductionsCarte block={block} onChange={onChange} />
        <RepeaterEditor block={block} onChange={onChange} prefix="p" noun="Produit" addLabel="Ajouter un produit"
          topFields={[
            { key: "title", label: "Titre (optionnel)", placeholder: "Notre carte" },
            { key: "subtitle", label: "Sous-titre (optionnel)", placeholder: "Tout est fait maison, sur place" },
            { key: "layout", label: "Affichage", options: ["Liste", "Grille"] },
            { key: "show_search", label: "Recherche (dès 7 produits)", options: ["Oui", "Non"] },
            { key: "allergen_note", label: "Mention allergènes en bas", options: ["Oui", "Non"] },
          ]}
          fields={[
            { suffix: "name", nom: "Nom", placeholder: "Sandwich grec" },
            { suffix: "price", nom: "Prix", placeholder: "8,50 €" },
            { suffix: "cat", nom: "Catégorie", placeholder: "Sandwiches, Burgers, Boissons…" },
            { suffix: "image", nom: "Photo", kind: "image" },
            { suffix: "desc", nom: "Description", placeholder: "Viande grillée, crudités, sauce maison" },
            { suffix: "badge", nom: "Badge", options: ["Aucun", ...BADGES_DE_CARTE] },
            { suffix: "extras", nom: "Suppléments (séparés par des virgules)", placeholder: "Fromage 1 €, Bacon 1,50 €, Sauce algérienne" },
            { suffix: "allergens", nom: "Allergènes", placeholder: "gluten, lait, sésame" },
          ]} />
        </div>
      )
    }

    if (block.type === "menu_tabs") {
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ border: "1px solid var(--line-strong)", borderRadius: 12, background: "var(--surface-2)", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            <p style={{ color: MUTED, fontSize: 12, margin: 0, lineHeight: 1.5 }}>
              Une <b>section = un onglet</b>. Collez les produits d'une section (depuis un tableur ou ChatGPT),
              un par ligne : <b>Nom;Prix;Description</b>. Idéal pour les gros menus (150+ produits).
            </p>
            <MenuAiHelp />
          </div>
          <RepeaterEditor block={block} onChange={onChange} prefix="sec" noun="Section" addLabel="Ajouter une section"
            topFields={[
              { key: "title", label: "Titre général (sert d'en-tête si repliable)", placeholder: "Boissons, Nourriture…" },
              { key: "menu_collapsible", label: "Repliable (la première carte de la page reste ouverte)", options: ["Oui", "Non"] },
              { key: "text_size", label: "Taille du texte", options: ["Compact", "Normal", "Grand"] },
              { key: "row_density", label: "Densité", options: ["Serré", "Normal", "Aéré"] },
              { key: "item_columns", label: "Colonnes", options: ["1 colonne", "2 colonnes"] },
            ]}
            fields={[
              { suffix: "title", placeholder: "Nom de la section (ex : Cocktails)" },
              { suffix: "items", kind: "textarea", placeholder: "Un produit par ligne :\nMojito;10€;Havana, menthe, citron\nPina Colada;10€;Ananas, coco" },
            ]} />
        </div>
      )
    }

    if (block.type === "product_catalog") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="p" noun="Produit" addLabel="Ajouter un produit"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Nos produits" }]}
        bottomFields={[{ key: "cta_label", label: "Texte du bouton", placeholder: "Acheter" }]}
        fields={[{ suffix: "img", kind: "image" }, { suffix: "name", placeholder: "Nom du produit" }, { suffix: "price", placeholder: "29€" }, { suffix: "desc", placeholder: "Description courte" }, { suffix: "url", kind: "url", placeholder: "https://… (lien d'achat)" }]} />
    }

    if (block.type === "services_list") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="s" noun="Service" addLabel="Ajouter un service"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Mes services" }]}
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "name", placeholder: "Nom du service" }, { suffix: "desc", placeholder: "Description courte" }]} />
    }

    if (block.type === "team") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="m" noun="Membre" addLabel="Ajouter un membre"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Notre équipe" }, { key: "layout", label: "Disposition", options: ["Liste", "Grille"] }]}
        fields={[{ suffix: "photo", kind: "image" }, { suffix: "name", placeholder: "Nom" }, { suffix: "role", placeholder: "Rôle / poste" }, { suffix: "bio", placeholder: "Présentation courte" }, { suffix: "phone", placeholder: "Téléphone (optionnel)" }, { suffix: "email", placeholder: "E-mail (optionnel)" }, { suffix: "linkedin", placeholder: "Lien LinkedIn (facultatif)" }]} />
    }

    if (block.type === "google_reviews_block") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="r" noun="Avis" addLabel="Ajouter un avis"
        topFields={[{ key: "title", label: "Titre", placeholder: "Avis clients" }, { key: "avg_rating", label: "Note moyenne", placeholder: "4.8" }, { key: "total_reviews", label: "Nombre d'avis affiché", placeholder: "127" }]}
        bottomFields={[{ key: "google_url", label: "Lien « Voir sur Google »", placeholder: "https://…" }]}
        fields={[{ suffix: "name", placeholder: "Nom du client" }, { suffix: "text", placeholder: "Son avis" }, { suffix: "stars", placeholder: "Note sur 5 (ex : 5)" }]} />
    }

    if (block.type === "stats_block") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="s" noun="Statistique" addLabel="Ajouter une statistique"
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "value", placeholder: "Valeur (ex : 10k+)" }, { suffix: "label", placeholder: "Libellé (ex : clients)" }]} />
    }

    if (block.type === "event_guests") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="g" noun="Invité" addLabel="Ajouter un invité"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Nos invités" }]}
        fields={[{ suffix: "photo", kind: "image" }, { suffix: "name", placeholder: "Nom" }, { suffix: "role", placeholder: "Rôle / titre (optionnel)" }, { suffix: "desc", placeholder: "Description (optionnel)" }]} />
    }

    if (block.type === "multi_contact") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="c" noun="Contact" addLabel="Ajouter un contact"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Nous contacter" }]}
        fields={[{ suffix: "photo", kind: "image" }, { suffix: "name", placeholder: "Nom" }, { suffix: "role", placeholder: "Rôle / poste (optionnel)" }, { suffix: "phone", placeholder: "Téléphone (optionnel)" }, { suffix: "email", placeholder: "E-mail (optionnel)" }]} />
    }

    if (block.type === "business_certifications") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="c" noun="Certification" addLabel="Ajouter une certification"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Nos certifications" }]}
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "name", placeholder: "Nom de la certification" }, { suffix: "org", placeholder: "Organisme (optionnel)" }, { suffix: "year", placeholder: "Année (optionnel)" }]} />
    }

    if (block.type === "reassurance") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="g" noun="Garantie" addLabel="Ajouter une garantie"
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "label", placeholder: "Titre (ex : Livraison offerte)" }, { suffix: "desc", placeholder: "Détail (optionnel)" }]} />
    }

    if (block.type === "info_table") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="r" noun="Ligne" addLabel="Ajouter une ligne"
        topFields={[{ key: "title", label: "Titre du tableau", placeholder: "Informations" }]}
        fields={[{ suffix: "label", placeholder: "Intitulé (ex : Horaires)" }, { suffix: "value", placeholder: "Valeur (ex : 9h – 18h)" }]} />
    }

    if (block.type === "concerts") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="c" noun="Date" addLabel="Ajouter une date"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Prochaines dates" }]}
        fields={[{ suffix: "date", placeholder: "Date (ex : 12 JUIN)" }, { suffix: "city", placeholder: "Ville" }, { suffix: "venue", placeholder: "Salle / lieu (optionnel)" }, { suffix: "url", kind: "url", placeholder: "Lien billetterie (optionnel)" }]} />
    }

    if (block.type === "portfolio_work") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="work" noun="Réalisation" addLabel="Ajouter une réalisation"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Mes réalisations" }]}
        bottomFields={[{ key: "cta_label", label: "Bouton (optionnel)", placeholder: "Voir plus" }, { key: "cta_url", label: "Lien du bouton", placeholder: "https://…" }]}
        fields={[{ suffix: "img", kind: "image" }, { suffix: "title", placeholder: "Titre" }, { suffix: "desc", placeholder: "Description (optionnel)" }]} />
    }

    if (block.type === "partners") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="logo" noun="Partenaire" addLabel="Ajouter un partenaire"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Ils nous font confiance" }]}
        fields={[{ suffix: "img", kind: "image" }, { suffix: "name", placeholder: "Nom (affiché si pas de logo)" }]} />
    }

    if (block.type === "process_steps") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="s" noun="Étape" addLabel="Ajouter une étape"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Comment ça marche" }]}
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "title", placeholder: "Titre de l'étape" }, { suffix: "desc", placeholder: "Description" }]} />
    }

    if (block.type === "tabs_block") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="tab" noun="Onglet" addLabel="Ajouter un onglet"
        fields={[{ suffix: "label", placeholder: "Titre de l'onglet" }, { suffix: "content", placeholder: "Contenu" }]} />
    }

    if (block.type === "accordion_block") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="a" noun="Question" addLabel="Ajouter une question"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Questions fréquentes" }]}
        fields={[{ suffix: "title", placeholder: "Question" }, { suffix: "content", placeholder: "Réponse" }]} />
    }

    if (block.type === "favorite_links") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="link_" noun="Lien" addLabel="Ajouter un lien"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Mes liens favoris" }]}
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "label", placeholder: "Libellé" }, { suffix: "url", kind: "url", placeholder: "https://…" }]} />
    }

    if (block.type === "video_testimonials") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="t" noun="Témoignage" addLabel="Ajouter un témoignage"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Ils témoignent" }]}
        fields={[{ suffix: "video_url", kind: "url", placeholder: "Lien vidéo YouTube" }, { suffix: "name", placeholder: "Nom" }, { suffix: "company", placeholder: "Entreprise (optionnel)" }, { suffix: "quote", placeholder: "Citation (optionnel)" }]} />
    }

    if (block.type === "event_program") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="s" noun="Créneau" addLabel="Ajouter un créneau"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Programme" }]}
        fields={[{ suffix: "time", placeholder: "Heure (ex : 14h)" }, { suffix: "title", placeholder: "Titre" }, { suffix: "desc", placeholder: "Description (optionnel)" }]} />
    }

    if (block.type === "popular_products") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="p" noun="Produit" addLabel="Ajouter un produit"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Nos best-sellers" }]}
        fields={[{ suffix: "rank", placeholder: "Badge (ex. : Meilleure vente)" }, { suffix: "img", kind: "image" }, { suffix: "name", placeholder: "Nom du produit" }, { suffix: "price", placeholder: "Prix" }, { suffix: "sales", placeholder: "Ventes (ex : 1200 vendus)" }, { suffix: "url", kind: "url", placeholder: "Lien (optionnel)" }]} />
    }

    if (block.type === "discography") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="a" noun="Sortie" addLabel="Ajouter une sortie"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Discographie" }]}
        fields={[{ suffix: "cover", kind: "image" }, { suffix: "title", placeholder: "Titre de l'album" }, { suffix: "year", placeholder: "Année" }, { suffix: "type", placeholder: "Type (Album, EP, Single)" }, { suffix: "url", kind: "url", placeholder: "Lien d'écoute" }]} />
    }

    if (block.type === "timeline") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="e" noun="Événement" addLabel="Ajouter un événement"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Mon parcours" }, { key: "layout", label: "Disposition", options: ["Verticale", "Horizontale"] }]}
        fields={[{ suffix: "icon", placeholder: "Emoji (optionnel)" }, { suffix: "date", placeholder: "Date (ex : 2024)" }, { suffix: "title", placeholder: "Titre" }, { suffix: "desc", placeholder: "Description (optionnel)" }, { suffix: "link_url", placeholder: "Lien externe (optionnel, https://…)" }, { suffix: "link_label", placeholder: "Texte du lien (ex : Voir l'événement)" }]} />
    }

    if (block.type === "documents") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="d" noun="Document" addLabel="Ajouter un document"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Mes documents" }]}
        fields={[{ suffix: "title", placeholder: "Nom du document" }, { suffix: "desc", placeholder: "Description (optionnel)" }, { suffix: "url", kind: "file" }, { suffix: "type", placeholder: "Type (PDF, Contrat…)" }, { suffix: "meta", placeholder: "Info (ex : 2 Mo)" }]} />
    }

    if (block.type === "packs") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="pack" noun="Formule" addLabel="Ajouter une formule"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Nos formules" }]}
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "name", placeholder: "Nom de la formule" }, { suffix: "price", placeholder: "Prix" }, { suffix: "content", placeholder: "Ce qui est inclus" }, { suffix: "url", kind: "url", placeholder: "Lien (optionnel)" }]} />
    }

    if (block.type === "brands") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="brand" noun="Marque" addLabel="Ajouter une marque"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Nos marques" }]}
        fields={[{ suffix: "icon", placeholder: "Emoji / initiale (si pas de logo)" }, { suffix: "name", placeholder: "Nom de la marque" }]} />
    }

    if (block.type === "services_pricing") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="s" noun="Tarif" addLabel="Ajouter un tarif"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Nos tarifs" }]}
        fields={[{ suffix: "name", placeholder: "Prestation" }, { suffix: "price", placeholder: "Prix" }, { suffix: "duration", placeholder: "Durée (optionnel)" }, { suffix: "desc", placeholder: "Description (optionnel)" }]} />
    }

    if (block.type === "values") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="v" noun="Valeur" addLabel="Ajouter une valeur"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Nos valeurs" }]}
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "label", placeholder: "Titre" }, { suffix: "desc", placeholder: "Description (optionnel)" }]} />
    }

    if (block.type === "certifications") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="cert_" noun="Certification" addLabel="Ajouter une certification"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Mes certifications" }]}
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "name", placeholder: "Nom de la certification" }, { suffix: "org", placeholder: "Organisme (optionnel)" }, { suffix: "year", placeholder: "Année (optionnel)" }]} />
    }

    if (block.type === "youtube_gallery") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="video" noun="Vidéo" addLabel="Ajouter une vidéo"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Mes vidéos" }]}
        fields={[{ suffix: "url", kind: "url", placeholder: "Lien YouTube" }, { suffix: "title", placeholder: "Titre de la vidéo (optionnel)" }]} />
    }

    if (block.type === "languages") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="lang_" noun="Langue" addLabel="Ajouter une langue"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Langues" }]}
        fields={[{ suffix: "flag", placeholder: "Drapeau emoji (ex : 🇫🇷)" }, { suffix: "name", placeholder: "Langue" }, { suffix: "level", placeholder: "Niveau", options: ["Natif", "Courant", "Avance", "Intermediaire", "Debutant"] }]} />
    }

    if (block.type === "expertise") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="s" noun="Expertise" addLabel="Ajouter une expertise"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Mes expertises" }]}
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "name", placeholder: "Compétence" }, { suffix: "level", placeholder: "Niveau (1 à 5)", options: ["1", "2", "3", "4", "5"] }]} />
    }

    if (block.type === "trust_badge") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="b" noun="Badge" addLabel="Ajouter un badge"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Garanties" }]}
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "label", placeholder: "Libellé" }]} />
    }

    if (block.type === "on_site_services") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="s" noun="Service" addLabel="Ajouter un service"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Sur place" }]}
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "label", placeholder: "Service (ex : Wi-Fi gratuit)" }]} />
    }

    if (block.type === "advantages") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="adv" noun="Avantage" addLabel="Ajouter un avantage"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Nos avantages" }]}
        fields={[{ suffix: "", placeholder: "Avantage (ex : Livraison en 24h)" }]} />
    }

    if (block.type === "logo_wall") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="logo" noun="Logo" addLabel="Ajouter un logo"
        topFields={[{ key: "title", label: "Titre de la section", placeholder: "Ils nous font confiance" }]}
        fields={[{ suffix: "", kind: "image" }, { suffix: "name", placeholder: "Nom (affiché si pas de logo)" }]} />
    }

    if (block.type === "multi_cta") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="btn" noun="Bouton" addLabel="Ajouter un bouton"
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "label", placeholder: "Texte du bouton" }, { suffix: "url", kind: "url", placeholder: "Lien (https://, tel:, mailto:)" }]} />
    }

    if (block.type === "business_stats") {
      return <RepeaterEditor block={block} onChange={onChange} prefix="stat" noun="Chiffre clé" addLabel="Ajouter un chiffre"
        fields={[{ suffix: "icon", placeholder: "Icône (facultatif)" }, { suffix: "value", placeholder: "Valeur (ex : 500+)" }, { suffix: "label", placeholder: "Libellé (ex : clients)" }]} />
    }

    if (block.type === "social_links") {
      const disp = block.content.display || "list"
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div>
            <label style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Affichage</label>
            {/* Le choix actif ne se voyait pas (20 nov.) : trois boutons identiques,
                l'état « on » calculé puis jamais utilisé. Le segmenteur de l'inspecteur le montre. */}
            {(() => {
              const AFF = [{ k: "list", l: "Liste" }, { k: "grid", l: "Grille" }, { k: "icons", l: "Icônes" }]
              return <Segmented ariaLabel="Affichage" value={AFF.find(o => o.k === disp)?.l ?? "Liste"} options={AFF.map(o => o.l)}
                onChange={l => onChange("display", AFF.find(o => o.l === l)!.k)} />
            })()}
          </div>
          {(() => {
            const GROUP_LABELS: Record<string, string> = { social: "Réseaux sociaux", messaging: "Messagerie", video: "Vidéo", music: "Musique", podcast: "Podcast", creative: "Créatif & portfolio", ecommerce: "Boutique", freelance: "Indépendants & pro", payment: "Paiement & pourboire", local: "Local & avis", dev: "Développeur", generic: "Autres liens" }
            const GROUP_ORDER = ["social", "messaging", "video", "music", "podcast", "creative", "ecommerce", "freelance", "payment", "local", "dev", "generic"]
            const filled = SOCIAL_NETWORKS.filter(n => block.content[n.key])
            const renderNet = (n: typeof SOCIAL_NETWORKS[number]) => (
              <div key={n.key}>
                <Reglage nom={<span style={{ color: "var(--ink)", fontWeight: 600 }}>{n.label}</span>} style={{ color: MUTED, fontSize: 12, display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>{id => <input id={id} type="text" inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} autoFocus={reseauEnCours === n.key && !block.content[n.key]} value={block.content[n.key]||""} onChange={e => onChange(n.key, e.target.value)}
                  // Un pseudo suffit : `socialHref` fabrique l'adresse du réseau (lot v169).
                  placeholder={SOCIAL_URL_TEMPLATES[n.key] ? "@pseudo ou lien complet" : `https://${n.key}.com/...`}
                  style={{ ...inputStyle, borderColor: block.content[n.key] ? `color-mix(in srgb, ${n.color} 31%, transparent)` : "var(--line-strong)" }}
                  onFocus={e => e.target.style.borderColor = `color-mix(in srgb, ${n.color} 50%, transparent)`}
                  onBlur={e => e.target.style.borderColor = block.content[n.key] ? `color-mix(in srgb, ${n.color} 31%, transparent)` : "var(--line-strong)"} />}</Reglage>
                {block.content[n.key] && (
                  <div style={{ display: "flex", gap: 6, marginTop: 5 }}>
                    <input aria-label={`Libellé affiché (${n.label})`} value={block.content[n.key+"__label"]||""} onChange={e => onChange(n.key+"__label", e.target.value)} placeholder={`Libellé (${n.label})`} style={{ ...inputStyle, flex: 1, fontSize: 11, padding: "7px 9px" }} />
                    <input aria-label={`Nombre d'abonnés (${n.label})`} value={block.content[n.key+"__count"]||""} onChange={e => onChange(n.key+"__count", e.target.value)} placeholder="Abonnés (ex : 12,5k)" style={{ ...inputStyle, width: 130, fontSize: 11, padding: "7px 9px" }} />
                  </div>
                )}
              </div>
            )
            const grpHeader: React.CSSProperties = { color: MUTED, fontSize: 13, fontWeight: 700, margin: "2px 2px 6px" }
            // Les réseaux de presque tous les commerces, d'un toucher (20 nov.) : avant,
            // il fallait ouvrir « Réseaux sociaux » dans une liste de douze familles
            // pour trouver Instagram. Les douze familles restent dessous, intactes.
            const COURANTS = ["instagram", "facebook", "tiktok", "youtube", "linkedin"]
            const courants = SOCIAL_NETWORKS.filter(n => COURANTS.includes(n.key) && !block.content[n.key] && n.key !== reseauEnCours)
            // Le réseau choisi reste à SA place pendant la frappe : s'il passait dans
            // « Réseaux ajoutés » au premier caractère, le champ serait remonté
            // ailleurs et le clavier se fermerait.
            const enCours = reseauEnCours ? SOCIAL_NETWORKS.find(n => n.key === reseauEnCours) : undefined
            return (
              <>
                {enCours && <div className="reseau-en-cours">{renderNet(enCours)}</div>}
                {courants.length > 0 && (
                  <div role="group" aria-label="Réseaux courants" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {courants.map(n => (
                      <button key={n.key} type="button" onClick={() => setReseauEnCours(n.key)} className="cible-doigt"
                        style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 36, padding: "6px 12px", borderRadius: 999, border: "1px solid var(--line-strong)", background: "var(--surface-2)", color: "var(--ink)", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                        + {n.label}
                      </button>
                    ))}
                  </div>
                )}
                {filled.some(n => n.key !== reseauEnCours) && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <p style={grpHeader}>Réseaux ajoutés · {filled.length}</p>
                    {filled.filter(n => n.key !== reseauEnCours).map(renderNet)}
                  </div>
                )}
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <p style={grpHeader}>{filled.length ? "Ajouter un autre réseau" : "Choisir un réseau"}</p>
                  {GROUP_ORDER.map(g => {
                    const nets = SOCIAL_NETWORKS.filter(n => (n as any).group === g && !block.content[n.key] && n.key !== reseauEnCours)
                    if (!nets.length) return null
                    const open = openNetGroup === g
                    return (
                      <div key={g}>
                        <button type="button" onClick={() => setOpenNetGroup(open ? null : g)}
                          style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, minHeight: 46, padding: "10px 12px", borderRadius: 10, border: `1px solid ${open ? "color-mix(in srgb, var(--accent) 40%, transparent)" : "rgba(255,255,255,0.08)"}`, background: open ? "color-mix(in srgb, var(--accent) 6%, transparent)" : "rgba(255,255,255,0.02)", color: "var(--ink)", cursor: "pointer", textAlign: "left" }}>
                          <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{GROUP_LABELS[g] || g}</span>
                          <span style={{ fontSize: 11, color: MUTED }}>{nets.length}</span>
                          <ChevronDown size={16} color={MUTED} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s", flexShrink: 0 }} />
                        </button>
                        {open && (
                          <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "10px 2px 6px" }}>
                            {nets.map(renderNet)}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </>
            )
          })()}
        </div>
      )
    }

    // Lot v149 : une répétition DÉCLARÉE se lit, elle ne se réécrit pas.
    //
    // Le lot v144 avait laissé vingt-sept blocs dans cette liste générique, au
    // motif que « chacun a ses suffixes à lui ». En lisant vraiment les clés,
    // ce n'est pas ce qu'elles disent : elles s'écrivent toutes `<avant><n>` ou
    // `<avant><n>_<après>`, et chaque libellé nomme déjà sa ligne et son champ
    // — « Avis 1 — Nom », « Carte 3 — Texte », « Ville 2 ». Ce qui manquait
    // n'était pas une capacité, c'était d'avoir lu.
    //
    // Le répéteur tient le CONTENU ; la mise en page et l'apparence restent aux
    // onglets qui les portent (règle du lot v145).
    //
    // Et une condition de plus, trouvée en vérifiant : **le rendu doit lire ses
    // emplacements DYNAMIQUEMENT.** Dix blocs lisent les leurs en dur —
    // `amount1`, `amount2`, `amount3` — et leur offrir un bouton « Ajouter »
    // écrirait un `amount4` que rien ne lit. C'est exactement la promesse fausse
    // que le lot v148 vient de fermer. La preuve qu'un rendu a été mesuré, c'est
    // qu'il a un plafond déclaré : un bloc absent de `PLAFOND_DES_LIGNES` n'est
    // pas routé, et il reste dans le cliquet.
    const repetition = (!only || only === "content") && block.type in PLAFOND_DES_LIGNES ? repetitionDeclaree(def.fields) : null
    const ajout = repetition ? libelleDAjout(repetition.nom) : null
    const repete = repetition && ajout ? repetition : null
    const clesRepetees = new Set<string>(
      repete ? def.fields.map(f => f.key).filter(k => { const d = decouperLaCle(k); return !!d && repete.champs.some(c => c.avant === d.avant && c.apres === d.apres) }) : [])
    const scoped = def.fields.filter(f => !clesRepetees.has(f.key)).filter(f => only ? champDe(f as ChampDef) === only : true)
    if ((only === "layout" || only === "apparence") && scoped.length === 0) return null
    const visibleFields = scoped.filter(field => {
      const si = (field as any).showIf
      if (!si) return true
      // Valeur effective : si le champ contrôleur n'est pas encore défini, on retombe sur
      // sa valeur par défaut (1re option d'un select) — sinon les pages existantes masqueraient
      // à tort les champs dont le contrôleur n'a jamais été touché.
      const ctrl = def.fields.find(f => f.key === si.key) as any
      const v = block.content[si.key] ?? ctrl?.options?.[0]
      if (si.equals !== undefined) return v === si.equals
      if (Array.isArray(si.in)) return si.in.includes(v)
      return true
    })
    // Regroupe les champs numerotes ("Plat 1 — Nom", "Produit 2 — Prix"...) en cartes repliables.
    // Presentation seule : meme content/onChange, aucun changement de data-model ni de rendu public.
    const DASH = " — "
    const cardOrder: string[] = []
    const cardMap: Record<string, typeof visibleFields> = {}
    const loneFields: typeof visibleFields = []
    for (const f of visibleFields) {
      const di = f.label.indexOf(DASH)
      if (di > 0) { const g = f.label.slice(0, di); if (!cardMap[g]) { cardMap[g] = []; cardOrder.push(g) } cardMap[g].push(f) }
      else loneFields.push(f)
    }
    const useCards = cardOrder.length >= 2
    const renderField = (field: typeof scoped[number], labelOverride?: string) => {
      // Le nom du réglage, écrit une fois : ce qui suit peut être un champ, un
      // groupe de boutons, un envoi d'image — chaque forme le porte à sa façon,
      // et aucune ne laisse une étiquette désigner le vide (lot v123).
      const nom = labelOverride ?? field.label
      return (
          <div key={field.key}>
            <span style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 5, fontWeight: 500 }}>{nom}</span>
            {field.type === "textarea"
              ? <textarea aria-label={nom} value={block.content[field.key]||""} onChange={e => onChange(field.key, e.target.value)}
                  placeholder={field.placeholder} rows={3}
                  style={{ ...inputStyle, resize: "vertical" }}
                  onFocus={e => e.target.style.borderColor = "color-mix(in srgb, var(--ink) 45%, transparent)"}
                  onBlur={e => e.target.style.borderColor = "var(--line-strong)"} />
              : field.type === "select"
              ? (field.options && field.options.length <= 5
                  ? <Segmented ariaLabel={nom} value={block.content[field.key] || field.options[0]} options={field.options} onChange={v => onChange(field.key, v)} />
                  : <select aria-label={nom} value={block.content[field.key]||field.options?.[0]} onChange={e => onChange(field.key, e.target.value)} style={menuDeroulant(inputStyle)}>
                      {field.options?.map(o => <option key={o} value={o}>{optionLabel(o)}</option>)}
                    </select>)
              : field.type === "color"
              ? <div style={{ display: "flex", gap: 7 }}>
                  <input type="color" aria-label={nom} value={block.content[field.key]||"#C9A84C"} onChange={e => onChange(field.key, e.target.value)} style={{ width: 34, height: 32, border: "none", borderRadius: 6, cursor: "pointer", padding: 0 }} />
                  <input type="text" aria-label={`${nom} (code couleur)`} value={block.content[field.key]||""} onChange={e => onChange(field.key, e.target.value)} placeholder={field.placeholder} style={{ ...inputStyle, flex: 1 }} onFocus={e => e.target.style.borderColor = "color-mix(in srgb, var(--ink) 45%, transparent)"} onBlur={e => e.target.style.borderColor = "var(--line-strong)"} />
                </div>
              : field.type === "image"
              ? <ImageUpload value={block.content[field.key]||""} onChange={url => onChange(field.key, url)} nom={field.label} hint={field.hint} cropAspect={(field as any).cropAspect} />
              : field.type === "file"
              ? <FileUpload value={block.content[field.key]||""} onChange={url => onChange(field.key, url)} hint={field.hint} />
              : field.type === "datetime"
              ? <input type="datetime-local" aria-label={nom} value={block.content[field.key]||""} onChange={e => onChange(field.key, e.target.value)} style={inputStyle} onFocus={e => e.target.style.borderColor = "color-mix(in srgb, var(--ink) 45%, transparent)"} onBlur={e => e.target.style.borderColor = "var(--line-strong)"} />
              : field.type === "url" && (field as any).destination
              ? <ChampDestination Segmented={Segmented} nom={nom} blocId={block.id} valeur={String(block.content[field.key] || "")} onChange={v => onChange(field.key, v)} />
              : <input type={field.type==="url" ? "url" : "text"} aria-label={nom} value={block.content[field.key]||""}
                  onChange={e => onChange(field.key, e.target.value)}
                  placeholder={field.placeholder} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = "color-mix(in srgb, var(--ink) 45%, transparent)"}
                  onBlur={e => e.target.style.borderColor = "var(--line-strong)"} />}
            {field.hint && field.type !== "image" && field.type !== "file" && <p style={{ color: MUTED, fontSize: 12, margin: "3px 0 0", lineHeight: 1.4 }}>{field.hint}</p>}
            {/* Ce que la règle de publication dira de cette saisie (lot v141).
                Le verdict vient de `destinationUtile`, `adresseEmailValide` et
                `lienTelephone` — les trois règles qui décident vraiment — et
                non d'une quatrième écrite ici, qui contredirait les autres. */}
            {(() => {
              const j = jugerLaSaisie(field.type, field.key, String(block.content[field.key] || ""))
              if (!j) return null
              return (
                <div {...propsAnnonce(j.ton === "refus" ? "erreur" : "info")} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 4 }}>
                  <span style={{ color: j.ton === "ok" ? "var(--success)" : "var(--warning)", fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 5 }}>{j.ton === "ok" && <Check size={13} strokeWidth={2.4} aria-hidden />}{j.phrase}</span>
                  {j.tester && <a href={j.tester} target="_blank" rel="noopener noreferrer" style={{ color: G, fontSize: 12, fontWeight: 700, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}>Tester <ExternalLink size={12} aria-hidden /></a>}
                </div>
              )
            })()}
            {/* Compteur + lisibilité mobile pour les textes longs (bio, à propos…) */}
            {field.type === "textarea" && !(field as any).maxRecommended && (() => {
              const len = (block.content[field.key] || "").length
              if (!len) return null
              // Revue du 9 septembre : un compteur, et une alerte seulement quand elle sert.
              // Lot v141 : et un conseil ne porte pas la couleur d'une contrainte.
              const l = jugerLaLongueur(len)
              return (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                  <span style={{ color: l?.ton === "contrainte" ? "var(--warning)" : MUTED, fontSize: 12, fontWeight: l?.ton === "contrainte" ? 600 : 400 }}>{l?.phrase}</span>
                  <span style={{ color: MUTED, fontSize: 12 }}>{len} car.</span>
                </div>
              )
            })()}
            {/* Compteur X/max pour champs à longueur conseillée (accroche…).
                Lot v141 : « trop long » est une contrainte du produit, « vous pouvez
                en dire plus » un conseil — et un nom de onze lettres n'est ni l'un
                ni l'autre. */}
            {(field as any).maxRecommended && (() => {
              const len = (block.content[field.key] || "").length
              if (!len) return null
              const max = (field as any).maxRecommended as number
              const l = jugerLaLongueur(len, max)
              return (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                  <span style={{ color: l?.ton === "contrainte" ? "var(--danger)" : MUTED, fontSize: 12, fontWeight: l?.ton === "contrainte" ? 600 : 400 }}>{l?.phrase}</span>
                  <span style={{ color: len > max ? "var(--danger)" : MUTED, fontSize: 12 }}>{len}/{max}</span>
                </div>
              )
            })()}
            {/* Suggestions curées — pour ne jamais partir d'un champ vide */}
            {(field as any).suggestions && ((field as any).suggestionsMode === "append" || (block.content[field.key] || "").trim() === "") && (
              <div className="exemples-rangee" style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 6 }}>
                <span style={{ color: MUTED, fontSize: 11, alignSelf: "center", marginRight: 1, flexShrink: 0 }}>Exemples&nbsp;:</span>
                {((field as any).suggestions as string[]).map(sug => {
                  const append = (field as any).suggestionsMode === "append"
                  const parts = (block.content[field.key] || "").split(/[,\n]/).map((s: string) => s.trim()).filter(Boolean)
                  const active = append && parts.includes(sug)
                  return (
                    <button key={sug} type="button" title={active ? `Retirer : ${sug}` : `Ajouter : ${sug}`}
                      onClick={() => {
                        if (!append) { onChange(field.key, sug); return }
                        if (active) onChange(field.key, parts.filter((p: string) => p !== sug).join(", "))
                        else if (parts.length < 5) onChange(field.key, [...parts, sug].join(", "))
                      }}
                      style={{ minHeight: 32, padding: "4px 10px", borderRadius: 999, background: active ? "var(--surface-2)" : "transparent", border: `1px solid ${active ? "color-mix(in srgb, var(--ink) 45%, transparent)" : "var(--line-strong)"}`, color: active ? "var(--ink)" : "var(--muted)", fontSize: 11, fontWeight: active ? 700 : 600, cursor: "pointer", whiteSpace: "nowrap" as const, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {active && <Check size={12} strokeWidth={2.4} aria-hidden style={{ marginRight: 4, verticalAlign: "-1px" }} />}{sug}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
      )
    }
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {(useCards ? loneFields : visibleFields).map(f => renderField(f))}
        {repete && ajout && (
          <RepeaterEditor block={block} onChange={onChange} prefix="" noun={repete.nom} addLabel={ajout}
            fields={repete.champs.map(c => ({
              avant: c.avant, suffix: c.apres, nom: c.nom,
              ...(c.type === "textarea" || c.type === "url" || c.type === "image" || c.type === "file" ? { kind: c.type } : {}),
              ...(c.placeholder ? { placeholder: c.placeholder } : {}),
              ...(c.options ? { options: c.options } : {}),
            }))} />
        )}
        {useCards && cardOrder.map(g => {
          const fields = cardMap[g]
          const open = openCards.has(g)
          const filled = fields.filter(f => String(block.content[f.key] ?? "").trim()).length
          return (
            <div key={g}>
              <button type="button" onClick={() => setOpenCards(prev => { const n = new Set(prev); if (n.has(g)) n.delete(g); else n.add(g); return n })}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, minHeight: 46, padding: "10px 12px", borderRadius: 10, border: `1px solid ${open ? "color-mix(in srgb, var(--accent) 40%, transparent)" : "rgba(255,255,255,0.08)"}`, background: open ? "color-mix(in srgb, var(--accent) 6%, transparent)" : "rgba(255,255,255,0.02)", color: "var(--ink)", cursor: "pointer", textAlign: "left" }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: filled ? "var(--success)" : "rgba(255,255,255,0.18)", flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{g}</span>
                <span style={{ fontSize: 12, color: MUTED }}>{filled ? `${filled}/${fields.length}` : "vide"}</span>
                <ChevronDown size={16} color={MUTED} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s", flexShrink: 0 }} />
              </button>
              {open && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "12px 2px 6px" }}>
                  {fields.map(f => renderField(f, f.label.slice(f.label.indexOf(DASH) + DASH.length)))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  export function ThemePanel({ theme, onThemeChange, userPlan = null, previewName = "", previewAvatar = "" }: { theme: PageTheme; onThemeChange: (t: PageTheme) => void; userPlan?: string | null; previewName?: string; previewAvatar?: string }) {
    const toast = useToast()
    const [themeTab, setThemeTab] = useState<"themes"|"colors"|"fonts"|"bg"|"blocks"|"intro">("themes")
    const [themeBlocksAdv, setThemeBlocksAdv] = useState(false) // Avance masque par defaut (animation, effet verre) — review #4
    const [bgMode, setBgMode] = useState<string>(theme.bgMode||"solid")
    const [bgSubTab, setBgSubTab] = useState<"type"|"effects"|"animation"|"presets"|"advanced">("presets")
    const [activeCat, setActiveCat] = useState<string>(PRESET_CATEGORIES[0].id)
    const [colorFormat, setColorFormat] = useState<"hex"|"rgb"|"hsl">("hex")
    const [recentColors, setRecentColors] = useState<string[]>(() => {
      return lireJson("qrfolio_recent_colors", [])
    })

    function addRecentColor(hex: string) {
      setRecentColors(prev => {
        const next = [hex, ...prev.filter(c => c !== hex)].slice(0, 10)
        ecrireJson("qrfolio_recent_colors", next)
        return next
      })
    }

    function formatColor(hex: string, fmt: "hex"|"rgb"|"hsl"): string {
      if (fmt === "hex") return hex
      const rgb = hexToRgb(hex)
      if (!rgb) return hex
      if (fmt === "rgb") return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)
      return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`
    }

    function parseColorInput(val: string): string | null {
      val = val.trim()
      if (/^#[0-9a-fA-F]{3,6}$/.test(val)) return val
      const rgbM = val.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/)
      if (rgbM) {
        const [, r, g, b] = rgbM.map(Number)
        return "#" + [r,g,b].map(v => v.toString(16).padStart(2,"0")).join("")
      }
      return null
    }
    const [patternType, setPatternType] = useState<string>((theme as any).bgPattern||"dots")
    const [effectNoise, setEffectNoise] = useState(false)
    const [effectGlow, setEffectGlow] = useState(false)
    const [effectVignette, setEffectVignette] = useState(false)
    const [animation, setAnimation] = useState<string>("none")
    const [copiedStyle, setCopiedStyle] = useState(false)
    // Aperçu live de l'animation d'entrée (mode scopé : joue dans le cadre, pas en plein écran).
    const [introReplay, setIntroReplay] = useState(0)
    const introPreviewRef = useRef<HTMLDivElement>(null)

    const G = "#C9A84C"
    const MUTED = "var(--muted)"

    const inputStyle: React.CSSProperties = {
      width: "100%", background: "var(--field)", border: "1px solid var(--line-strong)",
      borderRadius: 8, padding: "8px 10px", color: "var(--ink)", fontSize: 12,
      outline: "none", boxSizing: "border-box" as const, fontFamily: "monospace"
    }

    // 40+ presets
    const PRESETS = [
      // Business
      { name: "Bleu direction", ancien: "Executive Blue", group: "Entreprise", bg: "#0A1628", primary: "#1E88E5", accent: "#42A5F5", text: "#F5F0E8", muted: "#8A9BA8", gradient: "linear-gradient(135deg,#0A1628 0%,#1A2A4A 100%)" },
      { name: "Noir et or", ancien: "Corporate Black", group: "Entreprise", bg: "#080808", primary: "#C9A84C", accent: "#39FF8F", text: "#F5F0E8", muted: "#A8A190", gradient: "linear-gradient(135deg,#080808 0%,#111111 100%)" },
      { name: "Marine et or", ancien: "Premium Navy", group: "Entreprise", bg: "#0D1B2A", primary: "#C9A84C", accent: "#E8C96A", text: "#F5F0E8", muted: "#7A8B9A", gradient: "linear-gradient(135deg,#0D1B2A 0%,#1A3050 100%)" },
      { name: "Minuit doré", ancien: "Midnight Gold", group: "Entreprise", bg: "#080808", primary: "#C9A84C", accent: "#39FF8F", text: "#F5F0E8", muted: "#A8A190", gradient: "linear-gradient(135deg,#080808,#1a1a08)" },
      { name: "Anthracite", ancien: "Boardroom", group: "Entreprise", bg: "#1A1A1A", primary: "#E0E0E0", accent: "#C9A84C", text: "#F5F0E8", muted: "#888888", gradient: "linear-gradient(160deg,#1A1A1A,#2D2D2D)" },
      // Luxury
      { name: "Velours noir", ancien: "Velvet Noir", group: "Luxe", bg: "#0D0A1A", primary: "#9B59B6", accent: "#E056FD", text: "#F5F0E8", muted: "#8A7A9A", gradient: "linear-gradient(135deg,#0D0A1A 0%,#1A0D2E 100%)" },
      { name: "Or", ancien: "Golden Luxury", group: "Luxe", bg: "#0A0800", primary: "#FFD700", accent: "#FFA500", text: "#F5EDD0", muted: "#9A8A70", gradient: "linear-gradient(135deg,#0A0800,#1A1200)" },
      { name: "Pourpre", ancien: "Royal Purple", group: "Luxe", bg: "#0A0015", primary: "#8B00FF", accent: "#DA70D6", text: "#F5F0E8", muted: "#8A7A9A", gradient: "linear-gradient(135deg,#0A0015,#150020)" },
      { name: "Blanc nacré", ancien: "Diamond White", group: "Luxe", bg: "#FAFAFA", primary: "#1A1A1A", accent: "#C9A84C", text: "#1A1A1A", muted: "#6B7280", gradient: "linear-gradient(135deg,#FAFAFA,#F0F0F5)" },
      { name: "Prestige", group: "Luxe", bg: "#0C0C0C", primary: "#C9A84C", accent: "#FFD700", text: "#F5EDD0", muted: "#A8A190", gradient: "linear-gradient(160deg,#0C0C0C,#1A1500)" },
      // SaaS
      { name: "Nuit profonde", ancien: "Deep Space", group: "Technologie", bg: "#020B18", primary: "#00D4FF", accent: "#7B2FBE", text: "#F5F0E8", muted: "#8A9BA8", gradient: "linear-gradient(135deg,#020B18,#0A1628)" },
      { name: "Aurore", ancien: "Aurora", group: "Technologie", bg: "#0A0F1E", primary: "#00FF9D", accent: "#00CFFF", text: "#F5F0E8", muted: "#8A8FA0", gradient: "linear-gradient(135deg,#0A0F1E,#0D1628)" },
      { name: "Océan", ancien: "Ocean Tech", group: "Technologie", bg: "#050F1A", primary: "#00B4D8", accent: "#0096C7", text: "#F5F0E8", muted: "#6A8A9A", gradient: "linear-gradient(160deg,#050F1A,#0A1E2A)" },
      { name: "Vert terminal", ancien: "Matrix Code", group: "Technologie", bg: "#000D00", primary: "#00FF41", accent: "#00CC33", text: "#00FF41", muted: "#006B1A", gradient: "linear-gradient(180deg,#000D00,#001500)" },
      { name: "Grille", ancien: "Future Grid", group: "Technologie", bg: "#08001A", primary: "#7B2FBE", accent: "#9B59B6", text: "#F5F0E8", muted: "#7A6A8A", gradient: "linear-gradient(135deg,#08001A,#100028)" },
      // Restaurant
      { name: "Bordeaux", ancien: "Wine Red", group: "Restaurant", bg: "#1A0008", primary: "#C0392B", accent: "#E74C3C", text: "#F5E8E0", muted: "#9A7A78", gradient: "linear-gradient(135deg,#1A0008,#2D0010)" },
      { name: "Braise", ancien: "Sunset Fire", group: "Restaurant", bg: "#1A0500", primary: "#FF6B00", accent: "#FF8C00", text: "#F5E8D0", muted: "#9A7A5A", gradient: "linear-gradient(135deg,#1A0500,#2D0A00)" },
      { name: "Café", ancien: "Coffee House", group: "Restaurant", bg: "#1A0F0A", primary: "#8B4513", accent: "#D2691E", text: "#F5EDE0", muted: "#9A8A7A", gradient: "linear-gradient(135deg,#1A0F0A,#2D1A10)" },
      { name: "Olivier", ancien: "Olive Garden", group: "Restaurant", bg: "#0A0F05", primary: "#556B2F", accent: "#6B8E23", text: "#F5F0E8", muted: "#7A8A6A", gradient: "linear-gradient(135deg,#0A0F05,#141A08)" },
      { name: "Trattoria", ancien: "Italian Night", group: "Restaurant", bg: "#0D0808", primary: "#8B0000", accent: "#C9A84C", text: "#F5E8D0", muted: "#9A8070", gradient: "linear-gradient(160deg,#0D0808,#1A0D0D)" },
      // Creator
      { name: "Rose néon", ancien: "Neon Pink", group: "Créateur", bg: "#0D0010", primary: "#FF0080", accent: "#FF69B4", text: "#F5F0E8", muted: "#8A7A8A", gradient: "linear-gradient(135deg,#0D0010,#180015)" },
      { name: "Contraste vif", ancien: "TikTok Vibes", group: "Créateur", bg: "#010101", primary: "#FF0050", accent: "#00F2EA", text: "#F5F0E8", muted: "#888888", gradient: "linear-gradient(135deg,#010101,#0A000A)" },
      { name: "Violet électrique", ancien: "Cyber Purple", group: "Créateur", bg: "#0A0015", primary: "#BF00FF", accent: "#7B2FBE", text: "#F5F0E8", muted: "#7A6A8A", gradient: "linear-gradient(135deg,#0A0015,#150020)" },
      { name: "Bleu vif", ancien: "Creator Blue", group: "Créateur", bg: "#000A20", primary: "#0066FF", accent: "#4A90FF", text: "#F5F0E8", muted: "#6A7A9A", gradient: "linear-gradient(135deg,#000A20,#000F30)" },
      { name: "Néon", ancien: "Electric Neon", group: "Créateur", bg: "#050505", primary: "#39FF8F", accent: "#00FFFF", text: "#F5F0E8", muted: "#5A8A7A", gradient: "linear-gradient(135deg,#050505,#050F0A)" },
      // Minimal
      { name: "Blanc", ancien: "Pure White", group: "Minimal", bg: "#FFFFFF", primary: "#1A1A1A", accent: "#C9A84C", text: "#1A1A1A", muted: "#6B7280", gradient: "linear-gradient(135deg,#FFFFFF,#F8F8F8)" },
      { name: "Crème", ancien: "Minimal Cream", group: "Minimal", bg: "#FAF7F2", primary: "#1A1A1A", accent: "#C9A84C", text: "#2D2D2D", muted: "#7A7060", gradient: "linear-gradient(135deg,#FAF7F2,#F0EDE8)" },
      { name: "Graphite", group: "Minimal", bg: "#1C1C1E", primary: "#AEAEB2", accent: "#C9A84C", text: "#F5F0E8", muted: "#8E8E93", gradient: "linear-gradient(135deg,#1C1C1E,#2C2C2E)" },
      { name: "Pierre", ancien: "Stone", group: "Minimal", bg: "#F5F5F0", primary: "#5A5A5A", accent: "#A8A190", text: "#2D2D2D", muted: "#8A8A8A", gradient: "linear-gradient(135deg,#F5F5F0,#EDEDEA)" },
      { name: "Gris doux", ancien: "Soft Grey", group: "Minimal", bg: "#F0F0F0", primary: "#333333", accent: "#666666", text: "#1A1A1A", muted: "#888888", gradient: "linear-gradient(135deg,#F0F0F0,#E8E8E8)" },
      // Nature
      { name: "Forêt", ancien: "Forest Zen", group: "Nature", bg: "#0A1A0E", primary: "#2ECC71", accent: "#27AE60", text: "#F5F0E8", muted: "#6A8A6A", gradient: "linear-gradient(135deg,#0A1A0E,#0F2414)" },
      { name: "Émeraude", ancien: "Emerald", group: "Nature", bg: "#022A22", primary: "#00A878", accent: "#00C896", text: "#F5F0E8", muted: "#5A8A7A", gradient: "linear-gradient(135deg,#022A22,#043830)" },
      { name: "Vert d’eau", ancien: "Ocean Green", group: "Nature", bg: "#021A1A", primary: "#1ABC9C", accent: "#16A085", text: "#F5F0E8", muted: "#5A8A80", gradient: "linear-gradient(135deg,#021A1A,#042828)" },
      { name: "Glacier", ancien: "Arctic", group: "Nature", bg: "#E8F4F8", primary: "#2980B9", accent: "#3498DB", text: "#1A2A3A", muted: "#6A8A9A", gradient: "linear-gradient(135deg,#E8F4F8,#D8ECF8)" },
      { name: "Bambou", ancien: "Bamboo", group: "Nature", bg: "#F5F0E8", primary: "#4A7C3F", accent: "#6B9E5E", text: "#2D2D1A", muted: "#7A8A6A", gradient: "linear-gradient(135deg,#F5F0E8,#EDE8D8)" },
      // Event
      { name: "Festival", ancien: "Festival Night", group: "Événement", bg: "#050008", primary: "#FF6B35", accent: "#FF8C42", text: "#F5F0E8", muted: "#8A7A6A", gradient: "linear-gradient(135deg,#050008,#0A000F)" },
      { name: "Soirée", ancien: "Party Purple", group: "Événement", bg: "#0A0015", primary: "#9B59B6", accent: "#8E44AD", text: "#F5F0E8", muted: "#7A6A8A", gradient: "linear-gradient(135deg,#0A0015,#150020)" },
      { name: "Fête", ancien: "Celebration", group: "Événement", bg: "#0A0500", primary: "#F39C12", accent: "#E67E22", text: "#F5EDD0", muted: "#9A8A6A", gradient: "linear-gradient(135deg,#0A0500,#150A00)" },
      { name: "Feu d’artifice", ancien: "Fireworks", group: "Événement", bg: "#000008", primary: "#FF0000", accent: "#FFD700", text: "#F5F0E8", muted: "#8A8A8A", gradient: "linear-gradient(135deg,#000008,#050010)" },
      { name: "Projecteur", ancien: "Spotlight", group: "Événement", bg: "#080808", primary: "#FFFFFF", accent: "#C9A84C", text: "#F5F0E8", muted: "#8A8A8A", gradient: "linear-gradient(180deg,#1A1A1A,#080808)" },
    ]

    const PATTERNS_LIST = [
      { id: "dots", label: "Points", icon: "·" },
      { id: "grid", label: "Grille", icon: "#" },
      { id: "lines", label: "Lignes", icon: "═" },
      { id: "waves", label: "Vagues", icon: "～" },
      { id: "diagonals", label: "Diagonales", icon: "╱" },
      { id: "hexagons", label: "Hexagones", icon: "⬡" },
      { id: "squares", label: "Carrés", icon: "□" },
      { id: "circles", label: "Cercles", icon: "○" },
      { id: "zigzag", label: "Zigzag", icon: "∧" },
      { id: "stars", label: "Étoiles", icon: "✦" },
    ]

    // La pastille, l'aperçu et la page publiée partagent maintenant la même définition.
    const getPatternCSS = motifDeFond

    const presetGroups = Array.from(new Set(PRESETS.map(p => p.group)))
    const [activePresetGroup, setActivePresetGroup] = useState("Entreprise")

    // Appliquer un preset complet
    const applyPreset = (preset: typeof PRESETS[0]) => {
      onThemeChange({
        ...theme,
        bg: preset.bg,
        bgGradient: preset.gradient,
        bgMode: "gradient",
        primary: preset.primary,
        accent: preset.accent,
        text: preset.text,
        muted: preset.muted,
        name: preset.name,
      } as any)
    }

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {/* Onglets principaux */}
        <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: 14, flexShrink: 0 }}>
          {(["themes","colors","fonts","bg","blocks","intro"] as const).map(tab => (
            <button key={tab} onClick={() => setThemeTab(tab)}
              style={{ flex: 1, padding: "10px 2px", background: "transparent", border: "none", borderBottom: `2px solid ${themeTab===tab ? G : "transparent"}`, color: themeTab===tab ? G : MUTED, fontSize: 12, fontWeight: themeTab===tab ? 700 : 400, cursor: "pointer" }}>
              {tab==="themes" ? "Thèmes" : tab==="colors" ? "Couleurs" : tab==="fonts" ? "Polices" : tab==="bg" ? "Fond" : tab==="blocks" ? "Blocs" : "Intro"}
            </button>
          ))}
        </div>

        {/* ── ONGLET THÈMES ── */}
        {themeTab==="themes" && (
          <div>
            {/* Chips catégories */}
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 12 }}>
              {PRESET_CATEGORIES.map(cat => (
                <button key={cat.id} onClick={() => setActiveCat(cat.id)}
                  style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 12px", background: activeCat===cat.id ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.03)", border: `1px solid ${activeCat===cat.id ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.08)"}`, borderRadius: 20, minHeight: 32, color: activeCat===cat.id ? "var(--ink)" : MUTED, fontSize: 11.5, fontWeight: activeCat===cat.id ? 700 : 400, cursor: "pointer", transition: "all 0.15s" }}>
                  {cat.label}
                </button>
              ))}
            </div>
            {/* Grille presets filtrés par catégorie */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
              {Object.entries(PRESET_THEMES).filter(([, t]) => t.category === activeCat).map(([key, t]) => { const choisi = theme.name === t.name || theme.name === ANCIENS_NOMS_THEMES[key]; return (
                <button key={key} onClick={() => onThemeChange(t)}
                  style={{ background: t.bgGradient || t.bg, border: `2px solid ${choisi ? G : "rgba(255,255,255,0.1)"}`, borderRadius: 12, padding: "10px 10px", cursor: "pointer", textAlign: "left" as const, position: "relative", overflow: "hidden", minHeight: 72, transition: "border-color 0.15s" }}>
                  <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                    {[t.primary, t.accent, t.text].map((col, i) => (
                      <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: col, border: "1px solid rgba(255,255,255,0.15)" }} />
                    ))}
                  </div>
                  <p style={{ color: t.text, fontSize: 11, fontWeight: 700, margin: "0 0 2px", fontFamily: `${t.fontDisplay}, serif`, textShadow: "0 1px 3px rgba(0,0,0,0.5)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>{t.name}</p>
                  <Icone nom={t.emoji} taille={13} />
                  {choisi && (
                    <div style={{ position: "absolute", top: 5, right: 5, width: 16, height: 16, background: G, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Check size={9} color="#000" />
                    </div>
                  )}
                </button>
              )})}
            </div>
          </div>
        )}

        {/* ── ONGLET COULEURS ── */}
        {themeTab==="colors" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {/* Sélecteur de format */}
            <div style={{ display: "flex", gap: 4, marginBottom: 14 }}>
              {(["hex","rgb","hsl"] as const).map(fmt => (
                <Button key={fmt} onClick={() => setColorFormat(fmt)} variant="ghost" size="sm">{fmt}</Button>
              ))}
            </div>

            {/* Tokens de couleur */}
            {[
              { key: "primary",   label: "Primaire",   hint: "Boutons et liens" },
              { key: "accent",    label: "Accent",      hint: "Mises en avant" },
              { key: "bg",        label: "Fond",        hint: "Arrière-plan de la page" },
              { key: "surface",   label: "Cartes",      hint: "Fond des blocs et cartes" },
              { key: "text",      label: "Texte",       hint: "Texte principal" },
              { key: "muted",     label: "Secondaire",  hint: "Texte secondaire" },
              { key: "border",    label: "Bordures",    hint: "Contours des éléments" },
            ].map(({ key, label, hint }) => {
              const val: string = (theme as any)[key] || "#000000"
              const ratio = contrastRatio(val, (theme as any).bg || "#000000")
              const wcag = wcagLevel(ratio)
              return (
                <div key={key} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
                    <label style={{ color: "var(--ink)", fontSize: 12, fontWeight: 600, flex: 1 }}>{label}</label>
                    <span style={{ fontSize: 12, color: MUTED }}>{hint}</span>
                    {/* Badge contraste */}
                    {(key === "text" || key === "muted") && (
                      <span style={{ background: wcag==="AAA" ? "color-mix(in srgb, var(--success) 15%, transparent)" : wcag==="AA" ? "color-mix(in srgb, var(--warning) 15%, transparent)" : "color-mix(in srgb, var(--danger) 15%, transparent)", border: `1px solid ${wcag==="AAA" ? "color-mix(in srgb, var(--success) 30%, transparent)" : wcag==="AA" ? "color-mix(in srgb, var(--warning) 30%, transparent)" : "color-mix(in srgb, var(--danger) 30%, transparent)"}`, borderRadius: 6, padding: "1px 6px", fontSize: 11, fontWeight: 700, color: wcag==="AAA" ? "var(--success)" : wcag==="AA" ? "var(--warning)" : "var(--danger)" }}>
                        {wcag} {ratio.toFixed(1)}:1
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
                    {/* Color picker natif */}
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <input type="color" aria-label="Choisir une couleur" value={val.startsWith("#") ? val : "#000000"}
                        onChange={e => { onThemeChange({...theme, [key]: e.target.value} as any); addRecentColor(e.target.value) }}
                        style={{ width: 38, height: 36, border: "none", borderRadius: 8, cursor: "pointer", padding: 2, background: "transparent" }} />
                      <div style={{ position: "absolute", inset: 0, borderRadius: 8, border: "2px solid rgba(255,255,255,0.15)", pointerEvents: "none" }} />
                    </div>
                    {/* Input format */}
                    <input
                      value={formatColor(val, colorFormat)}
                      onChange={e => {
                        const parsed = parseColorInput(e.target.value) || e.target.value
                        if (parsed.startsWith("#")) { onThemeChange({...theme, [key]: parsed} as any); addRecentColor(parsed) }
                      }}
                      style={{ ...inputStyle, flex: 1, fontFamily: "JetBrains Mono, monospace", fontSize: 11 }}
                      placeholder={colorFormat === "hex" ? "#000000" : colorFormat === "rgb" ? "rgb(0,0,0)" : "hsl(0,0%,0%)"}
                    />
                  </div>
                </div>
              )
            })}

            {/* Couleurs récentes */}
            {recentColors.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <p style={{ color: MUTED, fontSize: 13, margin: "0 0 8px" }}>Récentes</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {recentColors.map((col, i) => (
                    <button key={i} title={col}
                      style={{ width: 24, height: 24, borderRadius: 6, background: col, border: "2px solid rgba(255,255,255,0.1)", cursor: "pointer", flexShrink: 0 }}
                      onClick={() => onThemeChange({...theme, primary: col} as any)} />
                  ))}
                </div>
              </div>
            )}

            {/* Aperçu des couleurs appliquées */}
            <div style={{ marginTop: 14, background: theme.surface || theme.bg, borderRadius: 12, overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ padding: "12px 14px" }}>
                <p style={{ color: theme.text, fontSize: 13, fontWeight: 700, margin: "0 0 3px", fontFamily: theme.fontDisplay }}>Aperçu en direct</p>
                <p style={{ color: theme.muted, fontSize: 11, margin: "0 0 10px" }}>Texte secondaire exemple</p>
                <div style={{ display: "flex", gap: 7 }}>
                  <div style={{ flex: 1, background: theme.primary, borderRadius: 7, padding: "7px", textAlign: "center", fontSize: 11, fontWeight: 700, color: contrastRatio(theme.primary, "#ffffff") > 4.5 ? "#ffffff" : "#000000" }}>Bouton primaire</div>
                  <div style={{ flex: 1, background: theme.accent, borderRadius: 7, padding: "7px", textAlign: "center", fontSize: 11, fontWeight: 700, color: contrastRatio(theme.accent, "#ffffff") > 4.5 ? "#ffffff" : "#000000" }}>Accent</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── ONGLET POLICES ── */}
        {themeTab==="fonts" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { key: "fontDisplay", label: "Police titres" },
              { key: "fontBody", label: "Police corps" },
            ].map(({ key, label }) => (
              <div key={key}>
                <label style={{ color: MUTED, fontSize: 13, display: "block", marginBottom: 8, fontWeight: 500 }}>{label}</label>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 200, overflowY: "auto" }} className="iphone-scroll">
                  {GOOGLE_FONTS.map(f => (
                    <button key={f} onClick={() => onThemeChange({...theme, [key]: f})}
                      style={{ padding: "9px 12px", background: (theme as any)[key]===f ? `color-mix(in srgb, ${G} 7%, transparent)` : "rgba(255,255,255,0.03)", border: `1px solid ${(theme as any)[key]===f ? `color-mix(in srgb, ${G} 19%, transparent)` : "rgba(255,255,255,0.06)"}`, borderRadius: 8, color: (theme as any)[key]===f ? G : "var(--ink)", fontSize: 14, cursor: "pointer", textAlign: "left", fontFamily: f, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      {f}
                      {(theme as any)[key]===f && <Check size={11} color="var(--ink)" />}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── ONGLET FOND ── */}
        {themeTab==="bg" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {/* Sous-onglets Fond */}
            <div style={{ display: "flex", gap: 4, marginBottom: 14, flexWrap: "wrap" }}>
              {(["presets","type","effects","animation","advanced"] as const).map(sub => (
                <Button key={sub} onClick={() => setBgSubTab(sub)} variant="ghost" size="sm">{sub==="presets" ? "Presets" : sub==="type" ? "Type" : sub==="effects" ? "Effets" : sub==="animation" ? "Anim" : "Avancé"}</Button>
              ))}
            </div>

            {/* PRESETS */}
            {bgSubTab==="presets" && (
              <div>
                {/* Groupes */}
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 12 }}>
                  {presetGroups.map(group => (
                    <Button key={group} onClick={() => setActivePresetGroup(group)} variant="ghost" size="sm">{group}</Button>
                  ))}
                </div>
                {/* Presets du groupe */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
                  {PRESETS.filter(p => p.group===activePresetGroup).map(preset => (
                    <button key={preset.name} onClick={() => applyPreset(preset)}
                      style={{ background: preset.gradient, border: `2px solid ${(theme.name===preset.name || theme.name===(preset as { ancien?: string }).ancien) ? G : "rgba(255,255,255,0.1)"}`, borderRadius: 12, padding: "12px 10px", cursor: "pointer", textAlign: "left", position: "relative", overflow: "hidden", minHeight: 70 }}>
                      <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                        {[preset.primary, preset.accent, preset.text].map((col, i) => <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: col, border: "1px solid rgba(255,255,255,0.15)" }} />)}
                      </div>
                      <p style={{ color: preset.text, fontSize: 11, fontWeight: 700, margin: 0, textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}>{preset.name}</p>
                      {(theme.name===preset.name || theme.name===(preset as { ancien?: string }).ancien) && <div style={{ position: "absolute", top: 4, right: 4, width: 14, height: 14, background: G, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={8} color="#000" /></div>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TYPE DE FOND */}
            {bgSubTab==="type" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {/* Type selector */}
                <div>
                  <label style={{ color: MUTED, fontSize: 13, display: "block", marginBottom: 8 }}>Type de fond</label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 5 }}>
                    {[
                      { id: "solid", label: "Uni" },
                      { id: "gradient", label: "Dégradé" },
                      { id: "radial", label: "Radial" },
                      { id: "mesh", label: "Nuancé" },
                      { id: "pattern", label: "Motif" },
                      { id: "image", label: "Image" },
                    ].map(({ id, label }) => (
                      <button type="button" key={id} aria-pressed={bgMode===id} onClick={() => { setBgMode(id); onThemeChange({...theme, bgMode: id} as any) }}
                        style={{ background: bgMode===id ? `color-mix(in srgb, ${G} 8%, transparent)` : "rgba(255,255,255,0.03)", border: `1.5px solid ${bgMode===id ? `color-mix(in srgb, ${G} 31%, transparent)` : "rgba(255,255,255,0.08)"}`, borderRadius: 9, padding: "9px 5px", cursor: "pointer", color: bgMode===id ? G : MUTED, fontSize: 11, fontWeight: bgMode===id ? 700 : 400, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* UNI */}
                {bgMode==="solid" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <label style={{ color: MUTED, fontSize: 13 }}>Couleur de fond</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input type="color" aria-label="Couleur de fond" value={theme.bg} onChange={e => onThemeChange({...theme, bg: e.target.value})}
                        style={{ width: 44, height: 40, border: "none", borderRadius: 8, cursor: "pointer", padding: 0 }} />
                      <input type="text" aria-label="Couleur de fond (code couleur)" value={theme.bg} onChange={e => onThemeChange({...theme, bg: e.target.value})} style={{ ...inputStyle, flex: 1 }} />
                    </div>
                  </div>
                )}

                {/* DÉGRADÉ */}
                {bgMode==="gradient" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <label style={{ color: MUTED, fontSize: 13 }}>Dégradé linéaire</label>
                    <div style={{ height: 50, borderRadius: 10, background: theme.bgGradient||"linear-gradient(135deg,#080808,#1a1a08)", border: "1px solid rgba(255,255,255,0.1)" }} />
                    {[
                      { label: "Couleur 1", key: "grad_c1", default: "#080808" },
                      { label: "Couleur 2", key: "grad_c2", default: "#C9A84C" },
                      { label: "Couleur 3 (optionnel)", key: "grad_c3", default: "" },
                    ].map(({ label, key, default: def }) => (
                      <div key={key}>
                        <label style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{label}</label>
                        <div style={{ display: "flex", gap: 7 }}>
                          <input type="color" aria-label={label} value={(theme as any)[key]||def||"#080808"} onChange={e => {
                            const t2 = {...theme, [key]: e.target.value}
                            const c1 = (t2 as any).grad_c1||"#080808"
                            const c2 = (t2 as any).grad_c2||"#C9A84C"
                            const c3 = (t2 as any).grad_c3
                            const angle = (t2 as any).grad_angle||135
                            onThemeChange({...t2, bgGradient: `linear-gradient(${angle}deg,${c1},${c2}${c3?`,${c3}`:""})` } as any)
                          }} style={{ width: 34, height: 32, border: "none", borderRadius: 6, cursor: "pointer", padding: 0 }} />
                          <input type="text" aria-label={`${label} (code couleur)`} value={(theme as any)[key]||""} onChange={e => onThemeChange({...theme, [key]: e.target.value} as any)}
                            placeholder={def} style={{ ...inputStyle, flex: 1 }} />
                        </div>
                      </div>
                    ))}
                    <div>
                      <Reglage nom={<>Angle : {(theme as any).grad_angle||135}°</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Angle" min="0" max="360" value={(theme as any).grad_angle||135}
                        onChange={e => {
                          const angle = parseInt(e.target.value)
                          const c1 = (theme as any).grad_c1||theme.bg||"#080808"
                          const c2 = (theme as any).grad_c2||"#C9A84C"
                          const c3 = (theme as any).grad_c3
                          onThemeChange({...theme, grad_angle: angle, bgGradient: `linear-gradient(${angle}deg,${c1},${c2}${c3?`,${c3}`:""})` } as any)
                        }}
                        style={{ width: "100%", accentColor: G }} />}</Reglage>
                    </div>
                    <label style={{ color: MUTED, fontSize: 13, marginTop: 4 }}>Réglages rapides</label>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {[
                        "linear-gradient(135deg,#080808,#1a1a08)",
                        "linear-gradient(135deg,#020B18,#0A1628)",
                        "linear-gradient(135deg,#0D0A1A,#1A0D2E)",
                        "linear-gradient(135deg,#0A1A0E,#0F2414)",
                        "linear-gradient(135deg,#1A0A00,#2D1500)",
                        "linear-gradient(135deg,#FAFAFA,#F0F0F0)",
                        "linear-gradient(135deg,#0A0F1E,#1A0A28)",
                        "linear-gradient(160deg,#080808,#1A0010)",
                      ].map((g, i) => (
                        <button key={i} onClick={() => onThemeChange({...theme, bgGradient: g, bgMode: "gradient"} as any)}
                          style={{ height: 32, background: g, border: `2px solid ${theme.bgGradient===g ? G : "rgba(255,255,255,0.08)"}`, borderRadius: 8, cursor: "pointer", position: "relative" }}>
                          {theme.bgGradient===g && <Check size={11} color="var(--ink)" style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)" }} />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* DÉGRADÉ RADIAL */}
                {bgMode==="radial" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <label style={{ color: MUTED, fontSize: 13 }}>Dégradé radial</label>
                    {/* Preview */}
                    <div style={{ height: 80, borderRadius: 10, background: `radial-gradient(circle at ${(theme as any).radial_x||50}% ${(theme as any).radial_y||50}%, ${(theme as any).radial_c1||"#C9A84C"}, ${(theme as any).radial_c2||"#080808"}${(theme as any).radial_c3 ? `, ${(theme as any).radial_c3}` : ""})`, border: "1px solid rgba(255,255,255,0.1)" }} />
                    {/* Couleurs */}
                    {[
                      { label: "Couleur centre", key: "radial_c1", default: "#C9A84C" },
                      { label: "Couleur milieu", key: "radial_c2", default: "#1A1A1A" },
                      { label: "Couleur bord (opt.)", key: "radial_c3", default: "" },
                    ].map(({ label, key, default: def }) => (
                      <div key={key}>
                        <label style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{label}</label>
                        <div style={{ display: "flex", gap: 7 }}>
                          <input type="color" aria-label={label} value={(theme as any)[key]||def||"#080808"}
                            onChange={e => {
                              const t2 = {...theme, [key]: e.target.value}
                              const c1 = (t2 as any).radial_c1||"#C9A84C"
                              const c2 = (t2 as any).radial_c2||"#080808"
                              const c3 = (t2 as any).radial_c3
                              const x = (t2 as any).radial_x||50
                              const y = (t2 as any).radial_y||50
                              onThemeChange({...t2, bgGradient: `radial-gradient(circle at ${x}% ${y}%, ${c1}, ${c2}${c3?`, ${c3}`:""})`} as any)
                            }}
                            style={{ width: 34, height: 32, border: "none", borderRadius: 6, cursor: "pointer", padding: 0 }} />
                          <input type="text" aria-label={`${label} (code couleur)`} value={(theme as any)[key]||""}
                            onChange={e => onThemeChange({...theme, [key]: e.target.value} as any)}
                            placeholder={def} style={{ ...inputStyle, flex: 1 }} />
                        </div>
                      </div>
                    ))}
                    {/* Position du centre */}
                    <div style={{ display: "flex", gap: 10 }}>
                      <div style={{ flex: 1 }}>
                        <Reglage nom={<>Centre X : {(theme as any).radial_x||50}&nbsp;%</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Centre X" min="0" max="100" value={(theme as any).radial_x||50}
                          onChange={e => {
                            const x = parseInt(e.target.value)
                            const c1 = (theme as any).radial_c1||"#C9A84C"
                            const c2 = (theme as any).radial_c2||"#080808"
                            const c3 = (theme as any).radial_c3
                            const y = (theme as any).radial_y||50
                            onThemeChange({...theme, radial_x: x, bgGradient: `radial-gradient(circle at ${x}% ${y}%, ${c1}, ${c2}${c3?`, ${c3}`:""})`} as any)
                          }}
                          style={{ width: "100%", accentColor: G }} />}</Reglage>
                      </div>
                      <div style={{ flex: 1 }}>
                        <Reglage nom={<>Centre Y : {(theme as any).radial_y||50}&nbsp;%</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Centre Y" min="0" max="100" value={(theme as any).radial_y||50}
                          onChange={e => {
                            const y = parseInt(e.target.value)
                            const c1 = (theme as any).radial_c1||"#C9A84C"
                            const c2 = (theme as any).radial_c2||"#080808"
                            const c3 = (theme as any).radial_c3
                            const x = (theme as any).radial_x||50
                            onThemeChange({...theme, radial_y: y, bgGradient: `radial-gradient(circle at ${x}% ${y}%, ${c1}, ${c2}${c3?`, ${c3}`:""})`} as any)
                          }}
                          style={{ width: "100%", accentColor: G }} />}</Reglage>
                      </div>
                    </div>
                    {/* Type de forme */}
                    <div style={{ display: "flex", gap: 6 }}>
                      {["circle", "ellipse"].map(shape => (
                        <Button key={shape} onClick={() => {
                          const c1 = (theme as any).radial_c1||"#C9A84C"
                          const c2 = (theme as any).radial_c2||"#080808"
                          const c3 = (theme as any).radial_c3
                          const x = (theme as any).radial_x||50
                          const y = (theme as any).radial_y||50
                          onThemeChange({...theme, radial_shape: shape, bgGradient: `radial-gradient(${shape} at ${x}% ${y}%, ${c1}, ${c2}${c3?`, ${c3}`:""})`} as any)
                        }} variant="ghost" size="sm">{shape === "circle" ? "Cercle" : "Ellipse"}</Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* MESH */}
                {bgMode==="mesh" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <label style={{ color: MUTED, fontSize: 13 }}>Dégradé multicolore</label>
                    <div style={{ height: 60, borderRadius: 10, background: `radial-gradient(ellipse at 0% 0%, ${(theme as any).mesh_c1||"#C9A84C"}80, transparent 50%), radial-gradient(ellipse at 100% 100%, ${(theme as any).mesh_c2||"var(--success)"}80, transparent 50%), radial-gradient(ellipse at 100% 0%, ${(theme as any).mesh_c3||"#7B2FBE"}60, transparent 50%), ${theme.bg}`, border: "1px solid rgba(255,255,255,0.1)", filter: `blur(${Math.round(((theme as any).mesh_blur||40)/5)}px)`, overflow: "hidden" }} />
                    {[
                      { label: "Couleur 1", key: "mesh_c1", default: "#C9A84C" },
                      { label: "Couleur 2", key: "mesh_c2", default: "var(--success)" },
                      { label: "Couleur 3", key: "mesh_c3", default: "#7B2FBE" },
                    ].map(({ label, key, default: def }) => (
                      <div key={key} style={{ display: "flex", gap: 7, alignItems: "center" }}>
                        <input type="color" aria-label={label} value={(theme as any)[key]||def} onChange={e => onThemeChange({...theme, [key]: e.target.value} as any)}
                          style={{ width: 34, height: 32, border: "none", borderRadius: 6, cursor: "pointer", padding: 0 }} />
                        <span style={{ color: MUTED, fontSize: 12 }}>{label}</span>
                      </div>
                    ))}
                    <div>
                      <Reglage nom={<>Flou : {(theme as any).mesh_blur||40}&nbsp;px</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Flou" min="0" max="100" value={(theme as any).mesh_blur||40}
                        onChange={e => onThemeChange({...theme, mesh_blur: parseInt(e.target.value)} as any)}
                        style={{ width: "100%", accentColor: G }} />}</Reglage>
                    </div>
                  </div>
                )}

                {/* MOTIF */}
                {bgMode==="pattern" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <label style={{ color: MUTED, fontSize: 13 }}>Motif</label>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 5 }}>
                      {PATTERNS_LIST.map(p => (
                        <button key={p.id} onClick={() => { setPatternType(p.id); onThemeChange({...theme, bgPattern: p.id} as any) }}
                          style={{ padding: "8px 4px", background: patternType===p.id ? `color-mix(in srgb, ${G} 8%, transparent)` : "rgba(255,255,255,0.03)", border: `1.5px solid ${patternType===p.id ? `color-mix(in srgb, ${G} 31%, transparent)` : "rgba(255,255,255,0.08)"}`, borderRadius: 8, cursor: "pointer", color: patternType===p.id ? G : MUTED, fontSize: 11, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                          <IconeDeBloc glyphe={p.icon} taille={16} />
                          <span>{p.label}</span>
                        </button>
                      ))}
                    </div>
                    <div>
                      <Reglage nom={<>Taille : {(theme as any).pattern_size||20}&nbsp;px</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Taille" min="5" max="80" value={(theme as any).pattern_size||20} onChange={e => onThemeChange({...theme, pattern_size: parseInt(e.target.value)} as any)} style={{ width: "100%", accentColor: G }} />}</Reglage>
                    </div>
                    <div>
                      <Reglage nom={<>Opacité : {Math.round((((theme as any).pattern_opacity ?? 0.15))*100)}&nbsp;%</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Opacité" min="1" max="100" value={Math.round((((theme as any).pattern_opacity ?? 0.15))*100)} onChange={e => onThemeChange({...theme, pattern_opacity: parseInt(e.target.value)/100} as any)} style={{ width: "100%", accentColor: G }} />}</Reglage>
                    </div>
                    <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
                      <input type="color" aria-label="Opacité" value={(theme as any).pattern_color||"#C9A84C"} onChange={e => onThemeChange({...theme, pattern_color: e.target.value} as any)} style={{ width: 34, height: 32, border: "none", borderRadius: 6, cursor: "pointer", padding: 0 }} />
                      <span style={{ color: MUTED, fontSize: 12 }}>Couleur du motif</span>
                    </div>
                    <div style={{ height: 50, borderRadius: 8, background: theme.bg, backgroundImage: getPatternCSS(patternType, (theme as any).pattern_color||"#C9A84C", (theme as any).pattern_size||20, ((theme as any).pattern_opacity ?? 0.15)), backgroundSize: `${(theme as any).pattern_size||20}px ${(theme as any).pattern_size||20}px`, border: "1px solid rgba(255,255,255,0.08)" }} />
                  </div>
                )}

                {/* IMAGE */}
                {bgMode==="image" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <label style={{ color: MUTED, fontSize: 13 }}>Image de fond</label>
                    {/* Upload fichier */}
                    <label style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, height: 48, background: "var(--surface-2)", border: "1.5px dashed color-mix(in srgb, var(--accent) 30%, transparent)", borderRadius: 10, cursor: "pointer", color: "var(--ink)", fontSize: 12, fontWeight: 600 }}>
                      Choisir une image
                      <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                        const file = e.target.files?.[0]
                        if (file) {
                          const reader = new FileReader()
                          reader.onload = ev => onThemeChange({...theme, bgImage: ev.target?.result as string, bgMode: "image"} as any)
                          reader.readAsDataURL(file)
                        }
                      }} />
                    </label>
                    {/* OU lien URL */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
                      <span style={{ color: MUTED, fontSize: 12 }}>ou lien</span>
                      <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
                    </div>
                    <input type="url" aria-label="Adresse de l'image de fond" inputMode="url" autoCapitalize="off" value={(theme as any).bgImage?.startsWith("data:") ? "" : (theme as any).bgImage||""} onChange={e => onThemeChange({...theme, bgImage: e.target.value} as any)}
                      placeholder="https://…" style={{ ...inputStyle }} />
                    {(theme as any).bgImage && (
                      <div style={{ position: "relative" }}>
                        <Vignette src={(theme as any).bgImage} alt="" sizes="260px" style={{ width: "100%", height: 80, objectFit: "cover", borderRadius: 8, display: "block" }} />
                        <button onClick={() => onThemeChange({...theme, bgImage: ""} as any)} aria-label="Retirer l'image de fond" style={{ position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,0.7)", border: "none", borderRadius: "50%", width: 22, height: 22, color: "#fff", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}><X size={16} aria-hidden="true" style={{ display: "block", margin: "auto" }} /></button>
                      </div>
                    )}
                    <div>
                      <label style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 6 }}>Taille et position</label>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                        {[
                          { val: "cover", label: "Remplir", desc: "Couvre tout le fond" },
                          { val: "contain", label: "Ajuster", desc: "Image entière" },
                          { val: "repeat", label: "Mosaïque", desc: "Répète" },
                          { val: "auto", label: "Taille réelle", desc: "Sans agrandir" },
                        ].map(({ val, label, desc }) => (
                          <button key={val} onClick={() => onThemeChange({...theme, bgImageSize: val} as any)}
                            style={{ padding: "7px", background: ((theme as any).bgImageSize||"cover")===val ? `color-mix(in srgb, ${G} 8%, transparent)` : "rgba(255,255,255,0.04)", border: `1px solid ${((theme as any).bgImageSize||"cover")===val ? `color-mix(in srgb, ${G} 25%, transparent)` : "rgba(255,255,255,0.08)"}`, borderRadius: 8, cursor: "pointer", color: ((theme as any).bgImageSize||"cover")===val ? G : MUTED, fontSize: 11, textAlign: "left" as const }}>
                            <div style={{ fontWeight: 600 }}>{label}</div>
                            <div style={{ fontSize: 12, opacity: 0.7 }}>{desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Reglage nom={<>Voile : {Math.round(((theme as any).bgOverlayOpacity||0.5)*100)}&nbsp;%</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Voile" min="0" max="100" value={Math.round(((theme as any).bgOverlayOpacity||0.5)*100)} onChange={e => onThemeChange({...theme, bgOverlayOpacity: parseInt(e.target.value)/100} as any)} style={{ width: "100%", accentColor: G }} />}</Reglage>
                    </div>
                    <div>
                      <Reglage nom={<>Flou : {(theme as any).bgBlur||0}&nbsp;px</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Flou" min="0" max="20" value={(theme as any).bgBlur||0} onChange={e => onThemeChange({...theme, bgBlur: parseInt(e.target.value)} as any)} style={{ width: "100%", accentColor: G }} />}</Reglage>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* EFFETS */}
            {bgSubTab==="effects" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {/* Preview fond actuel avec effets */}
                <div style={{ position: "relative", height: 80, borderRadius: 12, overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)", marginBottom: 4 }}>
                  <div style={{ position: "absolute", inset: 0, background: theme.bgGradient||theme.bg }} />
                  {effectNoise && <div style={{ position: "absolute", inset: 0, background: "rgba(128,128,128,0.15)", opacity: 0.2, mixBlendMode: "overlay" as const }} />}
                  {effectGlow && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 50%, ${(theme as any).glow_color||G}${Math.round(((theme as any).glow_intensity||30)/100*255).toString(16).padStart(2,"0")}, transparent ${(theme as any).glow_size||200}px)` }} />}
                  {effectVignette && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, transparent ${100-(theme as any).vignette_intensity||60}%, rgba(0,0,0,0.8) 100%)` }} />}
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, margin: 0 }}>Aperçu des effets</p>
                  </div>
                </div>
                {/* Noise */}
                <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "12px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: (theme as any).effect_noise ? 10 : 0 }}>
                    <label style={{ color: "var(--ink)", fontSize: 12, fontWeight: 600 }}>Grain</label>
                    <button {...propsInterrupteur("Grain", !!(theme as any).effect_noise)} onClick={() => onThemeChange({...theme, effect_noise: !(theme as any).effect_noise} as any)} style={{ width: 36, height: 20, borderRadius: 10, background: (theme as any).effect_noise ? G : "rgba(255,255,255,0.15)", border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                      <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute", top: 2, left: (theme as any).effect_noise ? 18 : 2, transition: "left 0.2s" }} />
                    </button>
                  </div>
                  {(theme as any).effect_noise && (
                    <div>
                      <Reglage nom={<>Opacité : {(theme as any).noise_opacity||20}&nbsp;%</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Opacité" min="1" max="80" value={(theme as any).noise_opacity||20} onChange={e => onThemeChange({...theme, noise_opacity: parseInt(e.target.value)} as any)} style={{ width: "100%", accentColor: G }} />}</Reglage>
                    </div>
                  )}
                </div>

                {/* Glow */}
                <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "12px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: (theme as any).effect_glow ? 10 : 0 }}>
                    <label style={{ color: "var(--ink)", fontSize: 12, fontWeight: 600 }}>Halo</label>
                    <button {...propsInterrupteur("Halo lumineux", !!(theme as any).effect_glow)} onClick={() => onThemeChange({...theme, effect_glow: !(theme as any).effect_glow} as any)} style={{ width: 36, height: 20, borderRadius: 10, background: (theme as any).effect_glow ? G : "rgba(255,255,255,0.15)", border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                      <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute", top: 2, left: (theme as any).effect_glow ? 18 : 2, transition: "left 0.2s" }} />
                    </button>
                  </div>
                  {(theme as any).effect_glow && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
                        <input type="color" aria-label="Couleur de la lueur" value={(theme as any).glow_color||G} onChange={e => onThemeChange({...theme, glow_color: e.target.value} as any)} style={{ width: 34, height: 32, border: "none", borderRadius: 6, cursor: "pointer", padding: 0 }} />
                        <span style={{ color: MUTED, fontSize: 12 }}>Couleur</span>
                      </div>
                      <div>
                        <Reglage nom={<>Intensité : {(theme as any).glow_intensity||30}&nbsp;%</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Intensité" min="5" max="100" value={(theme as any).glow_intensity||30} onChange={e => onThemeChange({...theme, glow_intensity: parseInt(e.target.value)} as any)} style={{ width: "100%", accentColor: G }} />}</Reglage>
                      </div>
                      <div>
                        <Reglage nom={<>Taille : {(theme as any).glow_size||200}&nbsp;px</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Taille" min="50" max="600" value={(theme as any).glow_size||200} onChange={e => onThemeChange({...theme, glow_size: parseInt(e.target.value)} as any)} style={{ width: "100%", accentColor: G }} />}</Reglage>
                      </div>
                    </div>
                  )}
                </div>

                {/* Vignette */}
                <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "12px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: (theme as any).effect_vignette ? 10 : 0 }}>
                    <label style={{ color: "var(--ink)", fontSize: 12, fontWeight: 600 }}>Vignette</label>
                    <button {...propsInterrupteur("Vignettage", !!(theme as any).effect_vignette)} onClick={() => onThemeChange({...theme, effect_vignette: !(theme as any).effect_vignette} as any)} style={{ width: 36, height: 20, borderRadius: 10, background: (theme as any).effect_vignette ? G : "rgba(255,255,255,0.15)", border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                      <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute", top: 2, left: (theme as any).effect_vignette ? 18 : 2, transition: "left 0.2s" }} />
                    </button>
                  </div>
                  {(theme as any).effect_vignette && (
                    <div>
                      <Reglage nom={<>Intensité : {(theme as any).vignette_intensity||40}&nbsp;%</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Intensité" min="5" max="100" value={(theme as any).vignette_intensity||40} onChange={e => onThemeChange({...theme, vignette_intensity: parseInt(e.target.value)} as any)} style={{ width: "100%", accentColor: G }} />}</Reglage>
                    </div>
                  )}
                </div>

                {/* Overlay couleur */}
                <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "12px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: (theme as any).effect_overlay ? 10 : 0 }}>
                    <label style={{ color: "var(--ink)", fontSize: 12, fontWeight: 600 }}>Voile de couleur</label>
                    <button {...propsInterrupteur("Voile de couleur", !!(theme as any).effect_overlay)} onClick={() => onThemeChange({...theme, effect_overlay: !(theme as any).effect_overlay} as any)}
                      style={{ width: 36, height: 20, borderRadius: 10, background: (theme as any).effect_overlay ? G : "rgba(255,255,255,0.15)", border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                      <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute", top: 2, left: (theme as any).effect_overlay ? 18 : 2, transition: "left 0.2s" }} />
                    </button>
                  </div>
                  {(theme as any).effect_overlay && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
                        <input type="color" aria-label="Couleur du voile" value={(theme as any).overlay_color||"#000000"}
                          onChange={e => onThemeChange({...theme, overlay_color: e.target.value} as any)}
                          style={{ width: 34, height: 32, border: "none", borderRadius: 6, cursor: "pointer", padding: 0 }} />
                        <span style={{ color: MUTED, fontSize: 12 }}>Couleur du voile</span>
                      </div>
                      <div>
                        <Reglage nom={<>Opacité : {(theme as any).overlay_opacity||30}&nbsp;%</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Opacité" min="1" max="90" value={(theme as any).overlay_opacity||30}
                          onChange={e => onThemeChange({...theme, overlay_opacity: parseInt(e.target.value)} as any)}
                          style={{ width: "100%", accentColor: G }} />}</Reglage>
                      </div>
                    </div>
                  )}
                </div>

                {/* Blur global */}
                <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "12px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: (theme as any).effect_blur ? 10 : 0 }}>
                    <label style={{ color: "var(--ink)", fontSize: 12, fontWeight: 600 }}>Flou</label>
                    <button {...propsInterrupteur("Flou d'arrière-plan", !!(theme as any).effect_blur)} onClick={() => onThemeChange({...theme, effect_blur: !(theme as any).effect_blur} as any)}
                      style={{ width: 36, height: 20, borderRadius: 10, background: (theme as any).effect_blur ? G : "rgba(255,255,255,0.15)", border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                      <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute", top: 2, left: (theme as any).effect_blur ? 18 : 2, transition: "left 0.2s" }} />
                    </button>
                  </div>
                  {(theme as any).effect_blur && (
                    <div>
                      <Reglage nom={<>Intensité : {(theme as any).blur_amount||4}&nbsp;px</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Intensité" min="1" max="20" value={(theme as any).blur_amount||4}
                        onChange={e => onThemeChange({...theme, blur_amount: parseInt(e.target.value)} as any)}
                        style={{ width: "100%", accentColor: G }} />}</Reglage>
                      <p style={{ color: MUTED, fontSize: 12, margin: "5px 0 0" }}>S&apos;applique au fond : les blocs restent nets</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ANIMATION */}
            {bgSubTab==="animation" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {/* Preview animation */}
                <div style={{ position: "relative", height: 80, borderRadius: 12, overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)", marginBottom: 4 }}>
                  <div style={{
                    position: "absolute", inset: 0,
                    background: animation==="aurora"
                      ? `radial-gradient(ellipse at 20% 50%, ${theme.primary}40, transparent 50%), radial-gradient(ellipse at 80% 20%, ${theme.accent||"var(--success)"}30, transparent 50%), ${theme.bgGradient||theme.bg}`
                      : theme.bgGradient||theme.bg,
                    animation: animation==="gradient-flow" ? `gradientShift ${(theme as any).anim_speed||8}s ease infinite` : animation==="aurora" ? `auroraShift ${(theme as any).anim_speed||12}s ease infinite` : "none",
                    backgroundSize: "200% 200%",
                  }} />
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, margin: 0 }}>
                      {animation==="none" ? "Statique" : animation==="gradient-flow" ? "Dégradé mouvant" : animation==="aurora" ? "Aurore" : animation}
                    </p>
                  </div>
                </div>
                <label style={{ color: MUTED, fontSize: 13 }}>Animation de fond</label>
                {[
                  { id: "none", label: "Statique", desc: "Aucune animation" },
                  { id: "gradient-flow", label: "Dégradé mouvant", desc: "Dégradé animé lent" },
                  { id: "aurora", label: "Aurore", desc: "Lueurs colorées lentes" },
                ].map(({ id, label, desc }) => (
                  <button key={id} onClick={() => { setAnimation(id); onThemeChange({...theme, bgAnimation: id} as any) }}
                    style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", background: animation===id ? `color-mix(in srgb, ${G} 6%, transparent)` : "rgba(255,255,255,0.03)", border: `1.5px solid ${animation===id ? `color-mix(in srgb, ${G} 25%, transparent)` : "rgba(255,255,255,0.07)"}`, borderRadius: 11, cursor: "pointer" }}>
                    <div style={{ flex: 1, textAlign: "left" }}>
                      <p style={{ color: animation===id ? G : "var(--ink)", fontSize: 12, fontWeight: 700, margin: "0 0 2px" }}>{label}</p>
                      <p style={{ color: MUTED, fontSize: 12, margin: 0 }}>{desc}</p>
                    </div>
                    {animation===id && <Check size={13} color="var(--ink)" style={{ flexShrink: 0 }} />}
                  </button>
                ))}
                {animation==="gradient-flow" && (
                  <div style={{ marginTop: 6 }}>
                    <Reglage nom={<>Vitesse : {(theme as any).anim_speed||8}&nbsp;s</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Vitesse" min="2" max="30" value={(theme as any).anim_speed||8} onChange={e => onThemeChange({...theme, anim_speed: parseInt(e.target.value)} as any)} style={{ width: "100%", accentColor: G }} />}</Reglage>
                  </div>
                )}
                {animation==="aurora" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}>
                    <div>
                      <Reglage nom={<>Vitesse : {(theme as any).anim_speed||12}&nbsp;s</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Vitesse" min="4" max="40" value={(theme as any).anim_speed||12} onChange={e => onThemeChange({...theme, anim_speed: parseInt(e.target.value)} as any)} style={{ width: "100%", accentColor: G }} />}</Reglage>
                    </div>
                    <div>
                      <Reglage nom={<>Intensité : {(theme as any).anim_intensity||60}&nbsp;%</>} style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 4 }}>{id => <input id={id} type="range" aria-label="Intensité" min="10" max="100" value={(theme as any).anim_intensity||60} onChange={e => onThemeChange({...theme, anim_intensity: parseInt(e.target.value)} as any)} style={{ width: "100%", accentColor: G }} />}</Reglage>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* AVANCÉ */}
            {bgSubTab==="advanced" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <Reglage nom="CSS personnalisé" style={{ color: MUTED, fontSize: 13, display: "block", marginBottom: 6 }}>{id => <textarea id={id} value={(theme as any).customCSS||""} onChange={e => onThemeChange({...theme, bgGradient: e.target.value, customCSS: e.target.value} as any)}
                    placeholder={"linear-gradient(135deg, #080808, #1a1a08)\n\n/* Ou tout CSS valide pour 'background' */"}
                    rows={5}
                    style={{ ...inputStyle, resize: "vertical" as const, lineHeight: 1.6 }} />}</Reglage>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <Button onClick={() => {
                    const style = { bg: theme.bg, bgGradient: theme.bgGradient, bgMode: (theme as any).bgMode, bgImage: (theme as any).bgImage }
                    navigator.clipboard.writeText(JSON.stringify(style, null, 2))
                    setCopiedStyle(true)
                    setTimeout(() => setCopiedStyle(false), 2000)
                  }} variant="ghost" size="sm">{copiedStyle ? "Copié" : "Copier le style"}</Button>
                  <Button onClick={() => {
                    const input = prompt("Collez le style copié depuis une autre page (bouton « Copier le style ») :")
                    if (input) {
                      try {
                        const parsed = JSON.parse(input)
                        onThemeChange({...theme, ...parsed} as any)
                      } catch { toast.error("Ce texte n'est pas un style copié depuis QRowg.") }
                    }
                  }} variant="ghost" size="sm">Coller un style</Button>
                </div>
                <Button onClick={() => {
                  const exportData = {
                    background: { bg: theme.bg, bgGradient: theme.bgGradient, bgMode: (theme as any).bgMode, bgImage: (theme as any).bgImage },
                    effects: { noise: (theme as any).noise_opacity, glow: (theme as any).glow_color, vignette: (theme as any).vignette_intensity },
                    animation: { type: (theme as any).bgAnimation, speed: (theme as any).anim_speed }
                  }
                  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement("a"); a.href = url; a.download = "qrfolio-style.json"; a.click()
                }} size="sm">Exporter le style complet</Button>
                {/* Aperçu fond actuel */}
                <div>
                  <label style={{ color: MUTED, fontSize: 12, display: "block", marginBottom: 6 }}>Aperçu fond actuel</label>
                  <div style={{ height: 60, borderRadius: 10, background: theme.bgGradient || theme.bg, backgroundImage: (theme as any).bgMode==="pattern" ? getPatternCSS(patternType, (theme as any).pattern_color||G, (theme as any).pattern_size||20, ((theme as any).pattern_opacity ?? 0.15)) : undefined, backgroundSize: (theme as any).bgMode==="pattern" ? `${(theme as any).pattern_size||20}px ${(theme as any).pattern_size||20}px` : undefined, border: "1px solid rgba(255,255,255,0.1)" }} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ONGLET BLOCS (style global appliqué à tous les blocs) ── */}
        {themeTab==="blocks" && (() => {
          const bs = (theme.blockStyle || {}) as Record<string, any>
          const setBS = (key: string, val: any) => onThemeChange({ ...theme, blockStyle: { ...bs, [key]: val } } as any)
          const clearBS = () => { const t: any = { ...theme }; delete t.blockStyle; onThemeChange(t) }
          const rows = [
            { key: "__radius", label: "Coins arrondis", opts: BLOCK_RADIUS_OPTIONS, def: "Défaut" },
            { key: "__shadow", label: "Ombre", opts: BLOCK_SHADOW_OPTIONS, def: "Non" },
            { key: "__space",  label: "Espacement vertical", opts: BLOCK_SPACE_OPTIONS, def: "Défaut" },
          ]
          const hasStyle = Object.keys(bs).length > 0
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <p style={{ color: MUTED, fontSize: 12, margin: 0, lineHeight: 1.5 }}>
                Un style appliqué à <strong style={{ color: "var(--ink)" }}>tous les blocs</strong> d&apos;un coup. Chaque bloc peut le surcharger dans son onglet <strong style={{ color: "var(--ink)" }}>Style</strong>.
              </p>
              {rows.map(r => (
                <div key={r.key}>
                  <label style={{ color: MUTED, fontSize: 13, display: "block", marginBottom: 6 }}>{r.label}</label>
                  <Segmented value={String(bs[r.key] ?? r.def)} options={r.opts} onChange={v => setBS(r.key, v)} />
                </div>
              ))}
              {/* Avance masque par defaut : animation + effet verre (review #4 "options avancees trop tot") */}
              <button type="button" onClick={() => setThemeBlocksAdv(o => !o)}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", background: "none", border: "none", cursor: "pointer", padding: "2px 0", color: MUTED, fontSize: 13, fontWeight: 700 }}>
                Avancé
                <ChevronDown size={14} style={{ transform: themeBlocksAdv ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
              </button>
              {themeBlocksAdv && (<>
                <div>
                  <label style={{ color: MUTED, fontSize: 13, display: "block", marginBottom: 6 }}>Animation à l&apos;apparition</label>
                  <Segmented value={String(bs.__anim ?? "Aucune")} options={BLOCK_ANIM_OPTIONS} onChange={v => setBS("__anim", v)} />
                </div>
                <div>
                  <label style={{ color: MUTED, fontSize: 13, display: "block", marginBottom: 6 }}>Effet verre (flou)</label>
                  <Segmented value={bs.__glass ? "Oui" : "Non"} options={["Non", "Oui"]} onChange={v => setBS("__glass", v === "Oui")} />
                </div>
              </>)}
              {hasStyle && (
                <Button onClick={clearBS} variant="ghost" size="sm" leftIcon={<RotateCcw size={14} aria-hidden />}>Réinitialiser le style des blocs</Button>
              )}
              <p style={{ color: "var(--faint)", fontSize: 11.5, margin: 0, lineHeight: 1.5 }}>
                Astuce : posez ici l&apos;ambiance générale (coins, ombre, animation), puis affinez au cas par cas dans chaque bloc.
              </p>
            </div>
          )
        })()}

        {/* ── ONGLET ANIMATION D'ENTRÉE (Pro+) ── */}
        {themeTab==="intro" && (() => {
          const canIntro = canPageIntro(userPlan)
          const enabled = !!(theme as any).intro_enabled
          const curStyle = (theme as any).intro_style || "reveal"
          const curDur = (theme as any).intro_duration || 2400
          // accent = primary (hexa fiable ; theme.accent peut valoir var(--success)).
          const introAccentHex = /^#[0-9a-fA-F]{3,8}$/.test(theme.primary) ? theme.primary : "#C9A84C"
          const setIntro = (patch: Partial<PageTheme>) => onThemeChange({ ...theme, ...patch })
          const STYLES_L: [string, string][] = [["reveal","Révélation"],["fade","Fondu"],["curtain","Rideau"],["pulse","Pulse"],["ring","Anneau"],["stack","Pile"],["zoom","Zoom"],["flip","Flip"],["slide","Glissé"],["corners","Coins QR"]]
          if (!canIntro) return (
            <div style={{ padding: "22px 16px", textAlign: "center", border: "1px solid var(--line-strong)", borderRadius: 12, background: "var(--surface-2)" }}>
              <p style={{ color: "var(--ink)", fontSize: 13, fontWeight: 700, margin: "0 0 5px" }}>Animation d&apos;entrée</p>
              <p style={{ color: MUTED, fontSize: 11.5, margin: "0 0 14px", lineHeight: 1.5 }}>Une courte animation aux couleurs de votre page accueille vos visiteurs. Réservé à la formule <b style={{ color: "var(--ink)" }}>{PLANS.pro.label}</b> et au-dessus.</p>
              <ButtonLink href={`/upgrade?plan=${PLANS.pro.id}`} variant="secondary" size="sm">Voir la formule {PLANS.pro.label}</ButtonLink>
            </div>
          )
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, cursor: "pointer" }}>
                <span style={{ color: "var(--ink)", fontSize: 13, fontWeight: 600 }}>Activer l&apos;animation d&apos;entrée</span>
                <button {...propsInterrupteur("Animation d'entrée", !!enabled)} onClick={() => setIntro({ intro_enabled: !enabled })}
                  style={{ width: 40, height: 23, borderRadius: 12, border: "none", cursor: "pointer", background: enabled ? G : "rgba(255,255,255,0.12)", position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
                  <span style={{ position: "absolute", top: 3, left: enabled ? 20 : 3, width: 17, height: 17, borderRadius: "50%", background: "#fff", transition: "left 0.2s" }} />
                </button>
              </label>
              {enabled && (<>
                <div>
                  <p style={{ color: MUTED, fontSize: 13, margin: "0 0 7px" }}>Style</p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                    {STYLES_L.map(([id, label]) => (
                      <Button key={id} onClick={() => setIntro({ intro_style: id })} size="sm">{label}</Button>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", color: MUTED, fontSize: 13, marginBottom: 6 }}>
                    <span>Durée</span><span style={{ color: "var(--ink)" }}>{(curDur / 1000).toFixed(1)} s</span>
                  </div>
                  <input type="range" aria-label="Durée de l'animation" min={800} max={3000} step={100} value={curDur} onChange={e => setIntro({ intro_duration: parseInt(e.target.value, 10) })} style={{ width: "100%", accentColor: G }} />
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ color: MUTED, fontSize: 13 }}>Aperçu</span>
                    <Button onClick={() => setIntroReplay(r => r + 1)} variant="secondary" size="sm" leftIcon={<Play size={14} aria-hidden />}>Rejouer</Button>
                  </div>
                  <div ref={introPreviewRef} style={{ position: "relative", width: "100%", height: 300, borderRadius: 14, overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)", background: theme.bg }}>
                    {/* Faux contenu de page derrière — pour juger la transition de révélation. */}
                    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 9, padding: "40px 18px" }}>
                      <div style={{ width: 54, height: 54, borderRadius: 15, background: introAccentHex, flexShrink: 0, overflow: "hidden", display: "grid", placeItems: "center", color: "#fff", fontSize: 22, fontWeight: 600 }}>
                        {previewAvatar ? <Vignette src={previewAvatar} alt="" sizes="72px" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (String(previewName || "?").trim().charAt(0) || "?").toUpperCase()}
                      </div>
                      <div style={{ width: 96, height: 12, borderRadius: 6, background: theme.text, opacity: 0.9 }} />
                      <div style={{ width: 64, height: 7, borderRadius: 5, background: theme.text, opacity: 0.35 }} />
                      {[0, 1, 2].map(i => <div key={i} style={{ width: "88%", height: 32, borderRadius: 10, border: `1px solid color-mix(in srgb, ${theme.text} 9%, transparent)` }} />)}
                    </div>
                    <PageIntro
                      style={curStyle as any}
                      accent={introAccentHex}
                      bg={theme.bg}
                      text={theme.text}
                      title={previewName || "Votre nom"}
                      avatar={previewAvatar || ""}
                      duration={curDur}
                      oncePerSession={false}
                      containerRef={introPreviewRef}
                      replayKey={introReplay + 1}
                    />
                  </div>
                </div>
                <p style={{ color: "var(--faint)", fontSize: 11.5, margin: 0, lineHeight: 1.5 }}>
                  L&apos;animation reprend l&apos;accent, le fond et le nom de votre page. Elle ne joue qu&apos;une fois par session visiteur et se passe au toucher.
                </p>
              </>)}
            </div>
          )
        })()}
      </div>
    )
  }



