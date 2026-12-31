"use client"

import { typoFr } from "@/lib/typographieFr"
// Générateur de QR code — OUVERT À TOUS. Le commentaire disait l'inverse jusqu'au
// 5 octobre : il décrivait un mur serveur qui n'existe pas (page.tsx ne redirige
// personne). Un anonyme compose ET télécharge un QR statique ; le compte n'est requis
// que pour le QR dynamique, la sauvegarde et le suivi des scans.
// — îlot interactif embarqué dans la page SEO serveur. Réutilise le moteur QR local
// (qrRender / QRCanvas) et les helpers purs (qrLinkUtils). Sortie STATIQUE (PNG/SVG) ;
// CTA vers l'inscription pour le QR dynamique.
import { useRetenirLaSortie } from "@/lib/useTravailNonEnregistre"
import { ButtonLink, Button } from "@/components/ui/Button"
import Vignette from "@/components/Vignette"
import { useEffect, useMemo, useRef, useState } from "react"
import { messageDeRoute } from "@/lib/messageDeRoute"
import Link from "next/link"
import { Download, Check, Link2, Type, Wifi, Phone, Mail, MessageSquare, Contact, AlertTriangle, ShieldCheck, Zap, Upload, X, Lock, QrCode as QrIcon } from "lucide-react"
import QRCanvas from "../dashboard/qr-codes/QRCanvas"
import QrWatermark from "@/components/QrWatermark"
import { getQRBlob, type QROptions, type QRStyleConfig } from "../dashboard/qr-codes/qrRender"
import { normalizeUrl, buildWifi, buildTel, buildEmail, buildSms, buildVCard } from "../dashboard/qr-link/qrLinkUtils"
import { rapportContraste, estInverse, verdictContraste } from "@/lib/contrasteQr"
import { STYLES_QR, ENCRES_QR, FONDS_QR, NIVEAUX_ECC, TYPES_QR, presetQr, nommerCouleur, STYLE_QR_DEFAUT, ENCRE_QR_DEFAUT, FOND_QR_DEFAUT, ECC_DEFAUT, type TypeQr, type NiveauEcc } from "@/lib/stylesQr"
import { creerUrl } from "../creer/entry"
import { qrLimit, dynLimit } from "@/lib/plans"
import { attente } from "@/lib/reponseAttendue"
import { propsAnnonce } from "@/lib/annonceAuLecteur"

const G = "#C9A84C", INK = "#F5F0E8", MUT = "rgba(168,161,144,0.92)", BOR = "rgba(255,255,255,0.1)"

type WifiEnc = "WPA" | "WEP" | "nopass"

// Libellés, styles, pastilles et niveaux de correction viennent tous de
// @/lib/stylesQr : cet écran et le tableau de bord fabriquent le même objet et
// ne doivent plus pouvoir en donner deux descriptions différentes. Ne reste ici
// que l'icône, propre à cet écran.
const ICONES: Record<TypeQr, any> = { link: Link2, text: Type, wifi: Wifi, email: Mail, phone: Phone, sms: MessageSquare, contact: Contact }

const field: React.CSSProperties = { width: "100%", boxSizing: "border-box", height: 50, background: "#0A0A0A", border: `1px solid ${BOR}`, borderRadius: 12, color: INK, fontSize: 16, padding: "0 15px", outline: "none" }
const card: React.CSSProperties = { background: "rgba(255,255,255,0.025)", border: `1px solid ${BOR}`, borderRadius: 18, padding: 18 }

export default function GeneratorClient({ defaultType = "link", authed = false }: { defaultType?: TypeQr; authed?: boolean }) {
  const [qrType, setQrType] = useState<TypeQr>(defaultType)
  const [url, setUrl] = useState("")
  const [text, setText] = useState("")
  const [ssid, setSsid] = useState(""); const [wifiPass, setWifiPass] = useState(""); const [wifiEnc, setWifiEnc] = useState<WifiEnc>("WPA")
  const [email, setEmail] = useState(""); const [subject, setSubject] = useState("")
  const [phone, setPhone] = useState("")
  const [smsPhone, setSmsPhone] = useState(""); const [smsBody, setSmsBody] = useState("")
  const [vcFirst, setVcFirst] = useState(""); const [vcLast, setVcLast] = useState(""); const [vcOrg, setVcOrg] = useState("")
  const [vcPhone, setVcPhone] = useState(""); const [vcEmail, setVcEmail] = useState(""); const [vcUrl, setVcUrl] = useState("")
  const [fg, setFg] = useState<string>(ENCRE_QR_DEFAUT); const [bg, setBg] = useState<string>(FOND_QR_DEFAUT)
  const [ecc, setEcc] = useState<NiveauEcc>(ECC_DEFAUT)
  const [styleKey, setStyleKey] = useState<string>(STYLE_QR_DEFAUT)
  const [logo, setLogo] = useState<string | null>(null)
  const [busy, setBusy] = useState<null | "png" | "svg">(null)
  const [done, setDone] = useState(false)
  // Signature du design réellement téléchargé : la suite ne s'affiche qu'après
  // le fichier, et disparaît d'elle-même dès que le contenu change.
  const [downloaded, setDownloaded] = useState("")
  const [dyn, setDyn] = useState(false)
  const [saved, setSaved] = useState<{ sig: string; encoded: string } | null>(null)
  const [err, setErr] = useState<{ msg: string; upgrade?: boolean; dyn?: boolean } | null>(null)
  const logoInput = useRef<HTMLInputElement>(null)
  // Usage réel du compte (pour connaître le quota EN AMONT et neutraliser l'aperçu).
  const [usage, setUsage] = useState<any[]>([])
  const [plan, setPlan] = useState("free")

  useEffect(() => {
    if (!authed) return // anonyme : aucun compte, donc aucun quota à charger
    const a = attente()
    fetch("/api/qr-instant").then(r => (r.ok ? r.json() : null)).then(a.siEncoreLa((d: any) => {
      if (!d) return
      if (Array.isArray(d.items)) setUsage(d.items)
      if (d.plan) setPlan(d.plan)
    })).catch(() => {})
    return a.abandonner
  }, [authed])

  const data = useMemo(() => {
    if (qrType === "text") return text.trim()
    if (qrType === "wifi") return buildWifi(ssid, wifiPass, wifiEnc)
    if (qrType === "email") return buildEmail(email, subject)
    if (qrType === "phone") return buildTel(phone)
    if (qrType === "sms") return buildSms(smsPhone, smsBody)
    if (qrType === "contact") return buildVCard({ firstName: vcFirst, lastName: vcLast, phone: vcPhone, email: vcEmail, org: vcOrg, url: vcUrl })
    return normalizeUrl(url)
  }, [qrType, url, text, ssid, wifiPass, wifiEnc, email, subject, phone, smsPhone, smsBody, vcFirst, vcLast, vcPhone, vcEmail, vcOrg, vcUrl])

  const ready = data.length > 0
  const ratio = rapportContraste(fg, bg) ?? 0
  const inverted = estInverse(fg, bg)
  const preset = presetQr(styleKey)
  const effectiveEcc = logo ? "H" : ecc
  const qrStyle: QRStyleConfig = {
    dotStyle: preset.dotStyle, cornerStyle: preset.cornerStyle,
    ...(logo ? { logoUrl: logo, logoSize: 22, logoShape: "rounded" as const, logoBg: "white" as const, logoPadding: 5 } : {}),
  }

  function onLogoFile(file: File) {
    if (!file.type.startsWith("image/")) return
    const r = new FileReader(); r.onload = () => setLogo(String(r.result)); r.readAsDataURL(file)
  }
  // QR dynamique : réservé aux LIENS. Signature du design pour ne créer qu'une fois
  // (re-télécharger PNG puis SVG du même design ne reconsomme pas de quota).
  const isDyn = dyn && qrType === "link"
  const sig = `${qrType}|${data}|${isDyn ? "D" : "S"}`
  const encodedValue = saved && saved.sig === sig ? saved.encoded : data

  // Quota atteint — MÊME règle que le serveur (lib/quota, api/qr-instant) :
  //  · tout QR enregistré compte dans `limits.qr` du plan ;
  //  · un QR MODIFIABLE compte en plus dans le sous-quota `limits.dyn`.
  // Au-delà, on neutralise l'aperçu (encode qrowg.com) et on bloque le téléchargement,
  // AUCUNE extraction d'un QR fonctionnel n'est possible. Un QR DÉJÀ créé (design en
  // cache, sig sauvegardé) reste re-téléchargeable (PNG puis SVG).
  const isSavedCurrent = !!(saved && saved.sig === sig)
  const overQuota = useMemo(() => {
    const lim = qrLimit(plan)
    if (lim !== null && usage.length >= lim) return true
    if (!isDyn) return false
    const limDyn = dynLimit(plan)
    if (limDyn === null) return false
    return usage.filter(i => i?.dynamic === true).length >= limDyn
  }, [isDyn, plan, usage])
  const blocked = overQuota && !isSavedCurrent
  // Sans compte, « QR dynamique » ne peut pas produire de fichier : il mène à l'essai.
  // Le bouton principal change donc de libellé — on n'emmène personne par surprise.
  const dynGuest = isDyn && !authed
  // La suite ne se propose qu'une fois le fichier obtenu, et seulement pour un QR figé.
  const justDownloaded = downloaded === sig && !isDyn
  // Le signal existait deja — il n'allumait qu'une pastille « Telecharge ». Un
  // visiteur qui compose son QR pendant cinq minutes et ferme l'onglet perdait
  // tout sans un mot : `data` non vide = quelque chose a perdre (lot v121).
  useRetenirLaSortie(() => !!data && downloaded !== sig)

  // Enregistre le QR dans le compte (POST /api/qr-instant → consomme le quota) PUIS le
  // télécharge. Dynamique → le QR encode /q/<code> renvoyé par le serveur (traçable,
  // modifiable, inclus dans le plan) ; statique → contenu brut. Erreur 403 = quota atteint (upsell).
  async function createAndDownload(ext: "png" | "svg") {
    if (!ready || busy) return
    // QR dynamique = compte requis (il faut un lien serveur /q/<code>). Sans compte, on
    // ne renvoie plus vers un formulaire — huit visiteurs y sont arrivés en trente jours,
    // aucun n'est allé au bout. On mène à ce qui répond au même besoin sans rien demander :
    // composer une page modifiable, avec le lien déjà saisi. Le bouton le dit (voir plus bas),
    // donc personne n'est surpris de ce qui arrive.
    if (isDyn && !authed) { window.location.href = creerUrl(null, null, data); return }
    // Quota atteint : on ne tente même pas la création/téléchargement (défense en
    // profondeur ; le serveur renvoie de toute façon 403). Re-download d'un QR déjà
    // créé (isSavedCurrent) autorisé car `blocked` est déjà faux dans ce cas.
    if (blocked) { setErr({ msg: isDyn ? `Limite de ${dynLimit(plan) ?? 0} QR modifiable${(dynLimit(plan) ?? 0) > 1 ? "s" : ""} atteinte avec votre formule.` : "Limite de QR atteinte avec votre formule.", upgrade: true, dyn: isDyn }); return }
    setErr(null); setBusy(ext)
    try {
      let enc = data
      // Connecté : on enregistre le QR dans le compte (consomme le quota) puis on télécharge.
      // Anonyme + statique : aucun appel serveur, on encode directement le contenu (enc = data).
      if (authed) {
        if (saved && saved.sig === sig) {
          enc = saved.encoded
        } else {
          const style = { dotStyle: preset.dotStyle, cornerStyle: preset.cornerStyle }
          const body = isDyn
            ? { kind: "link", dynamic: true, dest: data, style }
            : { kind: qrType, payload: data, style }
          const res = await fetch("/api/qr-instant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
          // Session expirée entre l'ouverture et le clic : on donne au moins où
          // revenir (Q08). La composition, elle, n'est pas encore conservée sur
          // cet écran-ci — contrairement à /dashboard/qr-link.
          if (res.status === 401) { window.location.href = "/auth/login?redirect=" + encodeURIComponent("/generateur-qr-code"); return }
          const d = await res.json().catch(() => ({} as any))
          if (!res.ok) { setErr({ msg: messageDeRoute(res.status, d, "Création impossible pour le moment."), upgrade: !!d?.upgrade, dyn: isDyn }); return }
          enc = isDyn ? (d?.item?.payload || data) : data
          setSaved({ sig, encoded: enc })
          // Le QR vient d'être créé : on incrémente le compteur local pour que la
          // PROCHAINE création (autre design) bascule l'aperçu en « limite atteinte ».
          setUsage(u => [{ dynamic: isDyn, expires_at: isDyn ? new Date().toISOString() : null, created_at: new Date().toISOString() }, ...u])
        }
      }
      const opts: QROptions = { data: enc, fg, bg, ecc: effectiveEcc, style: qrStyle, size: 1024 }
      const blob = await getQRBlob(opts, ext)
      if (blob) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `qrcode.${ext}`; a.click(); URL.revokeObjectURL(a.href); setDone(true); setDownloaded(sig); setTimeout(() => setDone(false), 1800) }
    } catch { setErr({ msg: "Erreur réseau. Réessayez." }) }
    finally { setBusy(null) }
  }

  const swatch = (c: string, on: boolean, onClick: () => void, aria: string) => (
    <button key={c} onClick={onClick} aria-label={aria} type="button"
      style={{ width: 44, height: 44, borderRadius: 12, background: c, border: on ? `2.5px solid ${G}` : "2px solid rgba(255,255,255,0.14)", boxShadow: on ? `0 0 0 3px color-mix(in srgb, ${G} 13%, transparent)` : "none", cursor: "pointer", flexShrink: 0 }} />
  )

  // Revue du 9 septembre (P0) : l'outil se tient dans la hauteur de l'écran. À gauche, la
  // colonne de réglages défile dans son cadre ; à droite, l'aperçu, UN diagnostic et la
  // barre PNG/SVG restent visibles. Les réglages sont rangés Style · Couleurs · Logo ·
  // Avancé, et le choix statique / dynamique se fait avant tout le reste.
  const secTitle: React.CSSProperties = { color: MUT, fontSize: 13, fontWeight: 700, margin: "0 0 10px" }
  const section = (titre: string, sous: string, contenu: React.ReactNode) => (
    <section className="gen-sec" aria-label={titre} style={{ padding: "14px 18px 16px" }}>
      <p style={{ ...secTitle, margin: "0 0 2px" }}>{titre}</p>
      <p style={{ color: "var(--texte-discret)", fontSize: 13, margin: "0 0 10px", lineHeight: 1.4 }}>{typoFr(sous)}</p>
      {contenu}
    </section>
  )
  const pastille = (couleur: string, fond: string, bord: string, contenu: React.ReactNode, onClick?: () => void) => {
    const st: React.CSSProperties = { display: "flex", alignItems: "center", gap: 7, color: couleur, fontSize: 12, fontWeight: 600, background: fond, border: `1px solid ${bord}`, borderRadius: 999, padding: "6px 14px", cursor: onClick ? "pointer" : "default", fontFamily: "inherit" }
    return onClick ? <button type="button" onClick={onClick} style={st}>{contenu}</button> : <div role="status" style={st}>{contenu}</div>
  }
  // UN seul diagnostic à la fois, du plus bloquant au plus rassurant.
  const diagnostic = !ready
    ? <p style={{ color: MUT, fontSize: 13, margin: 0, textAlign: "center" }}>Renseignez le contenu pour voir votre QR code.</p>
    : blocked
      ? <ButtonLink href="/upgrade" variant="secondary" size="sm"><Lock size={13} /> Limite atteinte — voir les offres</ButtonLink>
      : verdictContraste(ratio) === "fail"
        ? pastille("var(--danger)", "color-mix(in srgb, var(--danger) 10%, transparent)", "color-mix(in srgb, var(--danger) 30%, transparent)", <><AlertTriangle size={14} /> Contraste insuffisant — corriger</>, () => { setFg("#080808"); setBg("#FFFFFF") })
        : inverted
          ? pastille("var(--warning)", "color-mix(in srgb, var(--warning) 10%, transparent)", "color-mix(in srgb, var(--warning) 30%, transparent)", <><AlertTriangle size={14} /> Clair sur fond sombre — inverser</>, () => { const f = fg; setFg(bg); setBg(f) })
          : verdictContraste(ratio) === "warn"
            ? pastille("var(--warning)", "color-mix(in srgb, var(--warning) 10%, transparent)", "color-mix(in srgb, var(--warning) 30%, transparent)", <><AlertTriangle size={14} /> Contraste limite — testez avant d'imprimer</>)
            : pastille("var(--success)", "color-mix(in srgb, var(--success) 9%, transparent)", "color-mix(in srgb, var(--success) 28%, transparent)", <><ShieldCheck size={14} /> Excellente lisibilité</>)

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }} className="gen-grid">
      <style>{`
        @media(min-width:900px){
          .gen-grid{grid-template-columns:1fr 380px !important;align-items:start}
          .gen-aside{position:sticky;top:16px}
          .gen-main{display:flex;flex-direction:column;gap:14px;max-height:calc(100dvh - 32px);overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding-right:4px}
          /* Une carte en overflow:hidden rétrécissait dans cette colonne et coupait son bas (« Avancé ») au lieu de défiler. */
          .gen-main > *{flex-shrink:0}
        }
        /* Téléphone (revue du 9 septembre, parcours mobile) : contenu → aperçu + PNG/SVG → réglages.
           L'action principale arrive juste après la saisie, pas après trois écrans de réglages. */
        @media(max-width:899px){
          .gen-main{display:contents}
          .gen-haut{order:0} .gen-aside{order:1} .gen-reglages{order:2}
          .gen-haut,.gen-reglages{display:flex;flex-direction:column;gap:14px;min-width:0}
        }
        .gen-sec + .gen-sec{border-top:1px solid ${BOR}}
      `}</style>

      {/* Colonne gauche : statique / dynamique, contenu, réglages */}
      <div className="gen-main">
        <div className="gen-haut" style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
        {/* 1 · Statique ou dynamique — décidé d'abord, parce que tout le reste en dépend. */}
        <div role="radiogroup" aria-label="Statique ou dynamique" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {([
            { k: false, titre: "Statique", sous: "Illimité, téléchargement immédiat. Figé une fois imprimé, fonctionne hors ligne." },
            { k: true, titre: "Dynamique", sous: authed ? `Modifiable après impression, scans comptés. ${dynLimit(plan) === null ? "Illimité" : `${dynLimit(plan)} inclus`} dans votre formule.` : "Modifiable après impression, scans comptés. Avec un compte." },
          ] as const).map(o => {
            // v907 : « Dynamique » ne s'applique qu'aux liens. Il se sélectionnait quand même
            // pour un Wi-Fi ou un contact, puis une note disait qu'il ne servait à rien.
            const impossible = o.k && qrType !== "link"
            const on = (dyn && qrType === "link") === o.k
            return (
              <button key={String(o.k)} type="button" role="radio" aria-checked={on} aria-disabled={impossible || undefined} onClick={() => { if (impossible) return; setDyn(o.k); setErr(null) }}
                style={{ ...card, padding: "12px 14px", textAlign: "left", cursor: impossible ? "not-allowed" : "pointer", opacity: impossible ? 0.55 : 1, borderColor: on ? "rgba(255,255,255,0.32)" : BOR, background: on ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.025)", display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 6, color: INK, fontSize: 14, fontWeight: 700 }}>{o.k ? <Zap size={14} /> : <Download size={14} />} {o.titre}</span>
                <span style={{ color: MUT, fontSize: 13, lineHeight: 1.4 }}>{impossible ? "Pour les liens seulement : ce type de QR reste fixe." : o.sous}</span>
              </button>
            )
          })}
        </div>

        {/* 2 · Type de contenu */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(66px, 1fr))", gap: 8 }}>
          {TYPES_QR.map(t => { const on = qrType === t.k; const Icon = ICONES[t.k]; return (
            <button key={t.k} type="button" onClick={() => setQrType(t.k)} aria-pressed={on}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, minHeight: 56, borderRadius: 12, cursor: "pointer", background: on ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.03)", border: `1px solid ${on ? "rgba(255,255,255,0.32)" : BOR}`, color: on ? INK : MUT, fontSize: 12, fontWeight: on ? 800 : 600 }}>
              <Icon size={17} /> {t.label}
            </button>
          ) })}
        </div>

        {/* Saisie */}
        <div style={card}>
          {qrType === "link" && (
            <input value={url} onChange={e => setUrl(e.target.value)} inputMode="url" placeholder="monsite.fr ou instagram.com/moi" aria-label="Lien à encoder" style={{ ...field, borderColor: ready ? `color-mix(in srgb, ${G} 50%, transparent)` : BOR }} />
          )}
          {qrType === "text" && (
            <textarea value={text} onChange={e => setText(e.target.value)} rows={3} placeholder="N'importe quel texte à encoder…" aria-label="Texte à encoder"
              style={{ width: "100%", boxSizing: "border-box", resize: "vertical", minHeight: 78, background: "#0A0A0A", border: `1px solid ${BOR}`, borderRadius: 12, color: INK, fontSize: 15, padding: "12px 14px", outline: "none", fontFamily: "inherit" }} />
          )}
          {qrType === "wifi" && (<>
            {/* v907 : un titre qui reste une fois le champ rempli (le texte indicatif disparaissait). */}
            <label htmlFor="gen-ssid" style={{ display: "block", color: MUT, fontSize: 13, fontWeight: 600, margin: "0 0 6px" }}>Nom du Wi-Fi (celui affiché sur votre box)</label>
            <input id="gen-ssid" value={ssid} onChange={e => setSsid(e.target.value)} placeholder="Ex. : Bar-Invites" style={{ ...field, marginBottom: 10, borderColor: ssid.trim() ? `color-mix(in srgb, ${G} 50%, transparent)` : BOR }} />
            {wifiEnc !== "nopass" && <><label htmlFor="gen-wifi-pass" style={{ display: "block", color: MUT, fontSize: 13, fontWeight: 600, margin: "0 0 6px" }}>Mot de passe du Wi-Fi</label><input id="gen-wifi-pass" value={wifiPass} onChange={e => setWifiPass(e.target.value)} placeholder="Mot de passe" style={{ ...field, marginBottom: 10 }} /></>}
            <div style={{ display: "flex", gap: 8, background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 3 }}>
              {([["WPA", "Avec mot de passe"], ["nopass", "Sans mot de passe"], ["WEP", "Ancienne box (WEP)"]] as [WifiEnc, string][]).map(([k, l]) => (
                <button key={k} type="button" onClick={() => setWifiEnc(k)} style={{ flex: 1, minHeight: 44, borderRadius: 9, border: "none", cursor: "pointer", background: wifiEnc === k ? "rgba(255,255,255,0.12)" : "transparent", color: wifiEnc === k ? INK : MUT, fontSize: 12, fontWeight: wifiEnc === k ? 800 : 600 }}>{l}</button>
              ))}
            </div>
          </>)}
          {qrType === "email" && (<>
            <input value={email} onChange={e => setEmail(e.target.value)} inputMode="email" type="email" placeholder="contact@exemple.fr" aria-label="Adresse e-mail" style={{ ...field, marginBottom: 10, borderColor: email.trim() ? `color-mix(in srgb, ${G} 50%, transparent)` : BOR }} />
            <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Objet (optionnel)" aria-label="Objet de l'e-mail" style={field} />
          </>)}
          {qrType === "phone" && (
            <input value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" type="tel" placeholder="Ex. : +33 6 12 34 56 78" aria-label="Numéro de téléphone" style={{ ...field, borderColor: phone.trim() ? `color-mix(in srgb, ${G} 50%, transparent)` : BOR }} />
          )}
          {qrType === "sms" && (<>
            <input value={smsPhone} onChange={e => setSmsPhone(e.target.value)} inputMode="tel" type="tel" placeholder="Ex. : +33 6 12 34 56 78" aria-label="Numéro du destinataire SMS" style={{ ...field, marginBottom: 10, borderColor: smsPhone.trim() ? `color-mix(in srgb, ${G} 50%, transparent)` : BOR }} />
            <textarea value={smsBody} onChange={e => setSmsBody(e.target.value)} rows={2} placeholder="Message pré-rempli (optionnel)" aria-label="Message du SMS"
              style={{ width: "100%", boxSizing: "border-box", resize: "vertical", minHeight: 56, background: "#0A0A0A", border: `1px solid ${BOR}`, borderRadius: 12, color: INK, fontSize: 15, padding: "12px 14px", outline: "none", fontFamily: "inherit" }} />
          </>)}
          {qrType === "contact" && (<>
            <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
              <input value={vcFirst} onChange={e => setVcFirst(e.target.value)} placeholder="Prénom" aria-label="Prénom" style={{ ...field, flex: 1, minWidth: 0, borderColor: (vcFirst.trim() || vcLast.trim()) ? `color-mix(in srgb, ${G} 50%, transparent)` : BOR }} />
              <input value={vcLast} onChange={e => setVcLast(e.target.value)} placeholder="Nom" aria-label="Nom" style={{ ...field, flex: 1, minWidth: 0, borderColor: (vcFirst.trim() || vcLast.trim()) ? `color-mix(in srgb, ${G} 50%, transparent)` : BOR }} />
            </div>
            <input value={vcOrg} onChange={e => setVcOrg(e.target.value)} placeholder="Société (optionnel)" aria-label="Société" style={{ ...field, marginBottom: 10 }} />
            <input value={vcPhone} onChange={e => setVcPhone(e.target.value)} inputMode="tel" type="tel" placeholder="Téléphone (optionnel)" aria-label="Téléphone" style={{ ...field, marginBottom: 10 }} />
            <input value={vcEmail} onChange={e => setVcEmail(e.target.value)} inputMode="email" type="email" placeholder="E-mail (optionnel)" aria-label="E-mail" style={{ ...field, marginBottom: 10 }} />
            <input value={vcUrl} onChange={e => setVcUrl(e.target.value)} inputMode="url" placeholder="Site web (optionnel)" aria-label="Site web" style={field} />
            <p style={{ color: MUT, fontSize: 11, margin: "8px 2px 0", lineHeight: 1.4 }}>Au scan, le téléphone propose d'enregistrer le contact. Au moins un prénom ou un nom est requis.</p>
          </>)}
        </div>

        </div>
        {/* 3 · Réglages — Style · Couleurs · Logo · Avancé (mêmes réglages qu'avant, rangés) */}
        <div className="gen-reglages" style={{ ...card, padding: 0, overflow: "hidden" }}>
          {section("Style", "La forme des modules.", (
            <div style={{ display: "flex", gap: 8 }}>
              {STYLES_QR.map(p => { const on = styleKey === p.k; return (
                <button key={p.k} type="button" onClick={() => setStyleKey(p.k)} aria-pressed={on} style={{ flex: 1, minHeight: 44, borderRadius: 9, cursor: "pointer", background: on ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.03)", border: `1px solid ${on ? "rgba(255,255,255,0.32)" : BOR}`, color: on ? INK : MUT, fontSize: 12, fontWeight: on ? 800 : 600 }}>{p.label}</button>
              ) })}
            </div>
          ))}
          {section("Couleurs", "Le QR d'abord, le fond ensuite. Un QR foncé sur fond clair se lit partout.", (<>
            <p style={{ color: MUT, fontSize: 12, margin: "0 0 8px", fontWeight: 600 }}>QR</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
              {ENCRES_QR.map(c => swatch(c, fg === c, () => setFg(c), `QR en ${nommerCouleur(c)}`))}
              <label style={{ width: 44, height: 44, borderRadius: 12, border: "2px solid rgba(255,255,255,0.14)", cursor: "pointer", overflow: "hidden", position: "relative", flexShrink: 0, background: "conic-gradient(from 0deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}>
                <input type="color" value={fg} onChange={e => setFg(e.target.value)} aria-label="Couleur personnalisée du QR" style={{ position: "absolute", inset: -4, opacity: 0, cursor: "pointer" }} />
              </label>
            </div>
            <p style={{ color: MUT, fontSize: 12, margin: "0 0 8px", fontWeight: 600 }}>Fond</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {FONDS_QR.map(c => swatch(c, bg === c, () => setBg(c), `Fond ${nommerCouleur(c)}`))}
              <label style={{ width: 44, height: 44, borderRadius: 12, border: "2px solid rgba(255,255,255,0.14)", cursor: "pointer", overflow: "hidden", position: "relative", flexShrink: 0, background: "conic-gradient(from 0deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}>
                <input type="color" value={bg} onChange={e => setBg(e.target.value)} aria-label="Couleur personnalisée du fond" style={{ position: "absolute", inset: -4, opacity: 0, cursor: "pointer" }} />
              </label>
            </div>
          </>))}
          {section("Logo", "Optionnel. Au centre, sur fond blanc ; la correction d'erreur passe au maximum.", logo ? (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 9, background: "#fff", overflow: "hidden", flexShrink: 0, border: `1px solid ${BOR}` }}><Vignette src={logo} alt="" sizes="44px" style={{ width: "100%", height: "100%", objectFit: "contain" }} /></div>
              <span style={{ flex: 1, color: MUT, fontSize: 13, lineHeight: 1.4 }}>Logo ajouté — correction portée au maximum.</span>
              <button type="button" onClick={() => setLogo(null)} aria-label="Retirer le logo" style={{ background: "color-mix(in srgb, var(--danger) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--danger) 20%, transparent)", borderRadius: 9, width: 38, height: 38, color: "#FF6B6B", cursor: "pointer" }}><X size={16} /></button>
            </div>
          ) : (
            <button type="button" onClick={() => logoInput.current?.click()} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 44, borderRadius: 12, border: "1.5px dashed rgba(255,255,255,0.18)", background: "transparent", color: INK, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              <Upload size={16} /> Ajouter un logo
            </button>
          ))}
          <input ref={logoInput} type="file" aria-label="Importer un logo" accept="image/*" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) onLogoFile(f); e.target.value = "" }} />
          {section("Avancé", "Correction d'erreur : plus elle est élevée, plus le QR reste lisible abîmé ou partiellement couvert.", (
            <div style={{ display: "flex", gap: 8, background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 3 }}>
              {NIVEAUX_ECC.map(o => (
                <button key={o.k} type="button" onClick={() => setEcc(o.k)} aria-pressed={ecc === o.k} disabled={!!logo} title={logo ? "Avec un logo, la correction est au maximum" : undefined} style={{ flex: 1, minHeight: 44, borderRadius: 9, border: "none", cursor: logo ? "default" : "pointer", background: effectiveEcc === o.k ? "rgba(255,255,255,0.12)" : "transparent", color: effectiveEcc === o.k ? INK : MUT, fontSize: 12, fontWeight: effectiveEcc === o.k ? 800 : 600, opacity: logo && effectiveEcc !== o.k ? 0.5 : 1 }}>{o.label}</button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Colonne droite (collante) : aperçu · un diagnostic · barre PNG/SVG */}
      <div className="gen-aside" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ position: "relative", borderRadius: 20, padding: "22px 18px", overflow: "hidden", background: "rgba(255,255,255,0.02)", border: `1px solid ${BOR}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          {ready ? (
            <div style={{ background: bg, borderRadius: 20, padding: 18, boxShadow: "0 14px 40px rgba(0,0,0,0.5)", transition: "background .2s", maxWidth: "100%" }}>
              <div style={{ position: "relative", lineHeight: 0, borderRadius: 9, overflow: "hidden" }}>
                <QRCanvas value={blocked ? "https://qrowg.com" : (encodedValue || "https://qrowg.com")} size={196} fg={fg} bg={bg} style={qrStyle} ecc={effectiveEcc} />
                {blocked
                  ? <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, background: "rgba(8,8,8,0.82)", backdropFilter: "blur(3px)", WebkitBackdropFilter: "blur(3px)", color: "#F5F0E8", textAlign: "center", padding: 10 }}><Lock size={22} color="rgba(245,240,232,0.6)" /><span style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.3 }}>Limite atteinte</span></div>
                  : <QrWatermark size={196} />}
              </div>
            </div>
          ) : null}
          {/* v910 : le ruban barre l'aperçu ; on dit qu'il n'est pas dans le fichier. */}
          {ready && !blocked ? (
            <p style={{ margin: 0, color: MUT, fontSize: 13, textAlign: "center" }}>{typoFr("Le bandeau n'apparaît qu'ici : le fichier téléchargé est propre.")}</p>
          ) : !ready ? (
            // Rien à encoder : PAS de faux QR (l'ancien aperçu montrait un vrai QR vers qrowg.com),
            // et un emplacement plus petit qu'un QR généré — il ne prend pas sa place.
            <div aria-hidden style={{ width: 140, height: 140, borderRadius: 12, background: "rgba(127,127,127,0.08)", border: "1px dashed rgba(127,127,127,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}><QrIcon size={36} color="rgba(127,127,127,0.45)" /></div>
          ) : null}
          {diagnostic}
        </div>

        {err && (
          <div {...propsAnnonce("erreur")} style={{ ...card, padding: "12px 14px", borderColor: "color-mix(in srgb, var(--danger) 35%, transparent)", background: "color-mix(in srgb, var(--danger) 8%, transparent)" }}>
            <p style={{ color: "#FF9B9B", fontSize: 13, margin: 0, lineHeight: 1.5 }}>{err.msg}</p>
            {err.upgrade && <Link href="/upgrade" style={{ color: G, fontSize: 13, fontWeight: 700, textDecoration: "none", display: "inline-block", marginTop: 6 }}>Voir les formules</Link>}
          </div>
        )}

        {/* Barre d'action — toujours sous l'aperçu, jamais en bas d'une longue colonne */}
        <div className="gen-actions" style={{ display: "flex", gap: 10 }}>
          <button type="button" onClick={() => createAndDownload("png")} disabled={!ready || busy !== null || blocked} style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 50, borderRadius: 12, border: "none", background: (ready && !blocked) ? G : "rgba(201,168,76,0.3)",
            // L'etat DESACTIVE estompait le fond sans toucher a l'encre :
            // #080808 sur de l'or a 30 % sur du noir, soit 1,73:1. Or c'est
            // l'etat qu'un visiteur voit EN ARRIVANT, avant d'avoir saisi quoi
            // que ce soit — le premier bouton de la page etait illisible.
            // L'or du produit y donne 5,07:1, et dit « meme famille, pas actif ».
            color: (ready && !blocked) ? "#080808" : G, fontSize: 15, fontWeight: 700, cursor: (ready && !blocked) ? "pointer" : "default" }}>
            {blocked ? <Lock size={18} /> : dynGuest ? <Zap size={18} /> : done ? <Check size={18} /> : <Download size={18} />} {blocked ? "Limite atteinte" : dynGuest ? "Composer ma page" : busy === "png" ? "…" : done ? "Téléchargé" : isDyn ? "Créer & télécharger" : "Télécharger PNG"}
          </button>
          {/* Sans compte + dynamique : il n'y a pas de fichier à produire, donc pas de SVG. */}
          {!dynGuest && (
            <Button type="button" onClick={() => createAndDownload("svg")} disabled={!ready || busy !== null || blocked} variant="ghost">{busy === "svg" ? "…" : "SVG"}</Button>
          )}
        </div>
        <p style={{ color: "#8A8478", fontSize: 13, textAlign: "center", margin: 0, lineHeight: 1.45 }}>{dynGuest ? "Sans compte · votre page est gardée dans ce navigateur, le compte n'est demandé qu'à la publication." : isDyn ? "Enregistré dans votre compte · le QR pointe vers un lien traçable." : authed ? "Enregistré dans votre compte · haute résolution, prêt à imprimer." : "Téléchargement direct · aucun compte requis · haute résolution, prêt à imprimer."}</p>

        {/* ── Après le téléchargement ────────────────────────────────────────────
            Jusqu'ici, obtenir son fichier ne menait nulle part : une coche pendant
            1,8 s, puis plus rien. On ne dit toujours rien AVANT — le fichier est
            promis sans condition, il le reste — mais une fois qu'il est en main,
            la limite d'un QR figé mérite d'être dite. */}
        {justDownloaded && (
          <div style={{ ...card, borderColor: "color-mix(in srgb, var(--success) 28%, transparent)", background: "color-mix(in srgb, var(--success) 6%, transparent)" }}>
            <p style={{ color: "var(--success)", fontSize: 12, fontWeight: 700, margin: "0 0 6px", display: "flex", alignItems: "center", gap: 6 }}><Check size={14} /> Fichier téléchargé</p>
            <p style={{ color: INK, fontSize: 14, fontWeight: 700, margin: "0 0 4px" }}>Ce QR est figé pour toujours.</p>
            <p style={{ color: MUT, fontSize: 13, margin: "0 0 12px", lineHeight: 1.5 }}>
              Il pointera toujours vers ce que vous venez d&apos;encoder. Si le contenu peut changer — un menu, des horaires, une promo — donnez-lui plutôt une page modifiable&nbsp;: le QR ne bouge plus, la page, si.
            </p>
            <ButtonLink href={creerUrl(null, null, qrType === "link" ? data : null)} variant="secondary" size="sm">Composer ma page</ButtonLink>
            <p style={{ color: "var(--texte-discret)", fontSize: 11, margin: "8px 0 0", lineHeight: 1.4 }}>
              {qrType === "link" ? "Votre lien y sera déjà. " : ""}Sans compte, sans carte&nbsp;: il n&apos;est demandé qu&apos;au moment de publier.
            </p>
          </div>
        )}

        {/* Explication contextuelle — masquée quand la suite après téléchargement
            prend le relais : les deux diraient la même chose. */}
        {!justDownloaded && (
        <div style={{ ...card, borderColor: BOR }}>
          <p style={{ color: INK, fontSize: 14, fontWeight: 700, margin: "0 0 4px", display: "flex", alignItems: "center", gap: 7 }}><Zap size={16} color={MUT} /> {typoFr(dynGuest ? "QR dynamique — sans compte, autrement" : isDyn ? "QR dynamique — inclus dans votre formule" : qrType === "link" ? "Besoin de le modifier après impression ?" : "QR statique — pour toujours")}</p>
          <p style={{ color: MUT, fontSize: 13, margin: 0, lineHeight: 1.5 }}>{dynGuest
            ? <>{typoFr("Un QR dynamique pointe vers une adresse qui lui appartient : elle doit être créée quelque part, donc dans un compte. Sans compte, une ")}<strong style={{ color: MUT }}>page modifiable</strong>{typoFr(" rend le même service : le QR imprimé ne change jamais, son contenu, si.")}</>
            : isDyn
            ? <>Ce QR pointera vers un lien <strong style={{ color: MUT }}>traçable et modifiable après impression</strong>, sans expiration. Le nombre est compris dans <Link href="/upgrade" style={{ color: G, textDecoration: "none", fontWeight: 700 }}>votre formule</Link>.</>
            : qrType === "link"
              ? <>Choisissez <strong style={{ color: MUT }}>{typoFr("« Dynamique »")}</strong> en haut du générateur pour changer la destination sans réimprimer et suivre les scans.</>
              : <>{typoFr("Le contenu est encodé directement : il ")}<strong style={{ color: MUT }}>fonctionne hors ligne</strong> et ne périme jamais. Les liens peuvent, eux, être rendus dynamiques.</>}</p>
        </div>
        )}
      </div>
    </div>
  )
}
