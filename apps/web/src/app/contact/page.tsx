"use client"
import { menuDeroulant } from "@/components/ui/menuDeroulant"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { messageDeRoute } from "@/lib/messageDeRoute"
import { useState, FormEvent } from "react"

import { creerUrl } from "../creer/entry"
import { PLANS } from "@/lib/plans"
import { adresseEmailValide, lienEmail } from "@/lib/lienDeContact"
import { limite } from "@/lib/limitesDeSaisie"
import { propsAnnonce } from "@/lib/annonceAuLecteur"
import EnTeteSite from "@/components/EnTeteSite"
import { Check, ChevronDown, Mail } from "lucide-react"
import { DUREE_ESSAI_JOURS } from "@/lib/essaiGratuit"
import { espacesInsecables } from "@/lib/espacesInsecables"

const G   = "#C9A84C"
const INK = "#F5F0E8"
const MUT = "var(--texte-discret)"
const BG  = "#080808"
const ERR = "var(--danger)"

type FormState = {
  name: string; email: string; subject: string; message: string; website: string
}
type Status = "idle" | "loading" | "success" | "error"

function InputField({
  label, id, type = "text", value, onChange, error, placeholder, required = true,
}: {
  label: string; id: string; type?: string; value: string;
  onChange: (v: string) => void; error?: string; placeholder?: string; required?: boolean
}) {
  const [focused, setFocused] = useState(false)
  const isArea = type === "textarea"
  const baseStyle: React.CSSProperties = {
    width: "100%", background: "rgba(255,255,255,0.03)",
    border: "1px solid " + (error ? "color-mix(in srgb, var(--danger) 38%, transparent)" : focused ? "rgba(201,168,76,0.45)" : "rgba(255,255,255,0.1)"),
    borderRadius: 9, padding: isArea ? "12px 14px" : "11px 14px",
    color: INK, fontSize: 14, fontFamily: "DM Sans, sans-serif",
    outline: "none", resize: isArea ? "vertical" : "none",
    transition: "border-color 0.2s",
    minHeight: isArea ? 120 : "auto",
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label htmlFor={id} style={{ color: "rgba(245,240,232,0.75)", fontSize: 13, fontWeight: 500 }}>
        {label}{!required && <span style={{ color: "var(--muted)", fontWeight: 400 }}> (facultatif)</span>}
      </label>
      {isArea ? (
        <textarea
          id={id} value={value} placeholder={placeholder}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={baseStyle}
          rows={5}
        />
      ) : (
        <input
          id={id} type={type} value={value} placeholder={placeholder}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={baseStyle}
          autoComplete={type === "email" ? "email" : type === "text" && id === "name" ? "name" : "off"}
        />
      )}
      {error && <span style={{ color: ERR, fontSize: 13 }}>{error}</span>}
    </div>
  )
}

const SUBJECTS = [
  "Support technique", "Question sur les tarifs", "Partenariat",
  "Signalement d'un bug", "Demande de fonctionnalité", "Autre",
]

const FAQ = [
  {
    q: "Puis-je utiliser QRowg gratuitement ?",
    a: `Oui. Sans payer, vous mettez ${PLANS.free.limits.pages} page en ligne pendant ${DUREE_ESSAI_JOURS} jours à partir de sa première publication, avec des vues illimitées ; ensuite la page se met en pause jusqu'au choix d'une formule. Les QR vers un lien restent gratuits sans limite de durée — dont ${PLANS.free.limits.dyn} modifiable après impression — et aucune carte bancaire n'est demandée.`,
  },
  {
    q: "Puis-je connecter mon propre domaine ?",
    a: `Oui, dès la formule ${PLANS.pro.label} : votre domaine ou sous-domaine (carte.votresite.fr) mène directement à votre page, en quelques clics.`,
  },
  {
    q: "Puis-je modifier ma page après avoir imprimé le QR code ?",
    a: "Oui. Le QR code imprimé ne change pas : vous modifiez votre page ou sa destination à tout moment depuis votre tableau de bord — sans réimprimer.",
  },
]

export default function ContactPage() {
  const [form, setForm] = useState<FormState>({ name:"", email:"", subject:"", message:"", website:"" })
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [status, setStatus] = useState<Status>("idle")
  const [errMsg, setErrMsg] = useState("")
  const [openFaq, setOpenFaq] = useState<number|null>(null)

  const set = (k: keyof FormState) => (v: string) => {
    setForm(f => ({ ...f, [k]: v }))
    if (errors[k]) setErrors(e => ({ ...e, [k]: "" }))
  }

  function validate(): boolean {
    const e: Partial<FormState> = {}
    if (!form.name.trim() || form.name.trim().length < 2) e.name = "Merci d'indiquer votre nom."
    if (!adresseEmailValide(form.email)) e.email = "E-mail invalide."
    if (!form.subject) e.subject = "Choisissez un sujet."
    if (!form.message.trim() || form.message.trim().length < 10) e.message = "Message trop court (min. 10 caractères)."
    else if (form.message.trim().length > limite("contactMessage")) e.message = `Message trop long (max. ${limite("contactMessage")} caractères).`
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(ev: FormEvent) {
    ev.preventDefault()
    if (!validate()) return
    setStatus("loading")
    setErrMsg("")
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { setErrMsg(messageDeRoute(res.status, data, "Votre message n'a pas pu être envoyé.")); setStatus("error"); return }
      setStatus("success")
      setForm({ name:"", email:"", subject:"", message:"", website:"" })
    } catch {
      setErrMsg("Erreur réseau. Vérifiez votre connexion.")
      setStatus("error")
    }
  }

  return (
    <div style={{ background: BG, minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      <style>{`
        * { box-sizing:border-box; }
        body { background:${BG}; }
        input,textarea,select { color-scheme:dark; }
        input::placeholder,textarea::placeholder { color:var(--texte-discret); }
        select option { background:#1a1714; color:#F5F0E8; }
        .contact-grid { display:grid; grid-template-columns:1fr 380px; gap:56px; align-items:start; }
        @media(max-width:1000px){ .contact-grid{ grid-template-columns:1fr !important; } }
        @media(max-width:640px){ .contact-main{ padding:100px 20px 72px !important; } }
        .faq-ans { overflow:hidden; transition:max-height 0.35s var(--mo-ease-emphasized), opacity 0.3s; }
        @media(prefers-reduced-motion:reduce){ *{ animation:none !important; transition:none !important; } }
      `}</style>

      {/* Le même en-tête que le reste du site (il avait le sien : logo en
          serif, « ← Retour »), pour qu'on sache toujours où l'on est. */}
      <EnTeteSite page="autre" />

      <main id="contenu" tabIndex={-1}>
        <section style={{ padding:"120px 48px 100px" }} className="contact-main">
          <div style={{ maxWidth:1060,margin:"0 auto" }}>
            <header style={{ marginBottom:36 }}>
              <h1 style={{ fontFamily:"var(--police-titre)",fontSize:"clamp(28px,3vw,36px)",color:INK,fontWeight:700,lineHeight:1.15,letterSpacing:"var(--approche-titre)",margin:"0 0 12px" }}>
                Nous contacter
              </h1>
              <p style={{ color:MUT,fontSize:16,lineHeight:1.6,margin:0 }}>
                Nous répondons sous 24 heures ouvrées.
              </p>
            </header>
            <div className="contact-grid">

              {/* Formulaire */}
              <div>
                {status === "success" ? (
                  <div style={{
                    background:"var(--surface)",
                    border:"1px solid var(--line)",
                    borderRadius:14,padding:"40px 32px",textAlign:"center",
                  }}>
                    <Check size={28} color="var(--success)" aria-hidden="true" style={{ marginBottom:14 }} />
                    <h2 style={{ fontSize:22,color:INK,fontWeight:650,margin:"0 0 10px" }}>
                      Message envoyé
                    </h2>
                    <p style={{ color:MUT,fontSize:15,lineHeight:1.7,margin:"0 0 24px" }}>
                      Merci pour votre message. Nous vous répondons sous 24 heures ouvrées.
                    </p>
                    <Button onClick={()=>setStatus("idle")} variant="secondary" size="sm">Envoyer un autre message</Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate style={{ display:"flex",flexDirection:"column",gap:20 }}>
                    {/* Honeypot anti-bot */}
                    <div style={{ position:"absolute",left:"-9999px",opacity:0,height:0,overflow:"hidden" }} aria-hidden="true">
                      <input tabIndex={-1} autoComplete="off" value={form.website} onChange={e => set("website")(e.target.value)} />
                    </div>

                    <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }} className="name-email">
                      <style>{`@media(max-width:500px){.name-email{grid-template-columns:1fr !important;}}`}</style>
                      <InputField id="name"    label="Votre nom"          value={form.name}    onChange={set("name")}    error={errors.name}    />
                      <InputField id="email"   label="Votre e-mail"        type="email"         value={form.email}   onChange={set("email")}   error={errors.email}   />
                    </div>

                    {/* Sujet select */}
                    <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
                      <label htmlFor="subject" style={{ color:"rgba(245,240,232,0.75)",fontSize:13,fontWeight:500 }}>
                        Sujet
                      </label>
                      <select id="subject" value={form.subject} onChange={e=>set("subject")(e.target.value)} style={menuDeroulant({
                        width:"100%",background:"rgba(255,255,255,0.03)",
                        border:"1px solid "+(errors.subject?"color-mix(in srgb, var(--danger) 38%, transparent)":"rgba(255,255,255,0.1)"),
                        borderRadius:9,padding:"11px 14px",
                        color:form.subject?INK:"rgba(138,132,120,0.45)",
                        fontSize:14,fontFamily:"inherit",outline:"none",
                      })}>
                        <option value="" disabled>Choisir un sujet</option>
                        {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      {errors.subject && <span style={{color:ERR,fontSize:13}}>{errors.subject}</span>}
                    </div>

                    <InputField id="message" label="Votre message" type="textarea" value={form.message} onChange={set("message")} error={errors.message} placeholder="Décrivez votre question ou votre besoin…" />

                    {/* Compteur message */}
                    <div style={{ display:"flex",justifyContent:"flex-end",marginTop:-12 }}>
                      <span style={{ color:form.message.length>1800?"#F97316":MUT.replace("0.8","0.4"),fontSize:11 }}>
                        {form.message.length}/{limite("contactMessage")}
                      </span>
                    </div>

                    {errMsg && (
                      <div {...propsAnnonce("erreur")} style={{ background:"color-mix(in srgb, var(--danger) 8%, transparent)",border:"1px solid color-mix(in srgb, var(--danger) 25%, transparent)",borderRadius:9,padding:"10px 14px",color:ERR,fontSize:13 }}>
                        {errMsg}
                      </div>
                    )}

                    <Button type="submit" disabled={status==="loading"}>{status==="loading" ? "Envoi en cours…" : "Envoyer le message"}</Button>
                    <p style={{ color:MUT.replace("0.8","0.45"),fontSize:13,textAlign:"center" }}>
                      En envoyant ce message, vous acceptez notre{" "}
                      <Link href="/privacy" style={{color:"inherit",textDecoration:"underline",textUnderlineOffset:3}}>politique de confidentialité</Link>.
                    </p>
                  </form>
                )}
              </div>

              <div style={{ display:"flex",flexDirection:"column",gap:24 }}>

                {/* Adresses : une liste, pas trois cartes — ce sont trois boîtes
                    aux lettres, rien à distinguer par la couleur. */}
                <div style={{ background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:14,overflow:"hidden" }}>
                  <h2 style={{ color:INK,fontSize:14,fontWeight:600,margin:0,padding:"16px 18px",borderBottom:"1px solid rgba(255,255,255,0.06)" }}>Écrire directement</h2>
                  {[
                    { label:"Aide et support", email:"support@qrowg.com" },
                    { label:"Partenariats",    email:"partners@qrowg.com" },
                    { label:"Autres demandes", email:"hello@qrowg.com" },
                  ].map((c, i) => (
                    <a key={c.label} href={lienEmail(c.email) ?? "#"} style={{
                      display:"flex",alignItems:"center",gap:12,padding:"12px 18px",minHeight:"var(--cible-pouce)",
                      borderTop: i ? "1px solid rgba(255,255,255,0.05)" : "none",textDecoration:"none",
                    }}>
                      <Mail size={16} color="var(--muted)" aria-hidden="true" style={{ flexShrink:0 }} />
                      <span style={{ display:"flex",flexDirection:"column",minWidth:0 }}>
                        <span style={{ color:INK,fontSize:14,fontWeight:500 }}>{c.label}</span>
                        <span style={{ color:"var(--ink)",fontSize:13 }}>{c.email}</span>
                      </span>
                    </a>
                  ))}
                </div>

                {/* Questions fréquentes */}
                <div style={{ background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:14,overflow:"hidden" }}>
                  <h2 style={{ color:INK,fontSize:14,fontWeight:600,margin:0,padding:"16px 18px",borderBottom:"1px solid rgba(255,255,255,0.06)" }}>Questions fréquentes</h2>
                  {FAQ.map((item,i) => {
                    const isOpen = openFaq === i
                    return (
                      <div key={i} style={{ borderBottom: i<FAQ.length-1?"1px solid rgba(255,255,255,0.05)":"none" }}>
                        <button type="button" aria-expanded={isOpen} onClick={()=>setOpenFaq(isOpen?null:i)} style={{
                          width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between",
                          gap:12,padding:"14px 18px",background:"none",border:"none",
                          cursor:"pointer",textAlign:"left",fontFamily:"inherit",
                        }}>
                          <span style={{color:INK,fontSize:14,fontWeight:500,lineHeight:1.4}}>{espacesInsecables(item.q)}</span>
                          <ChevronDown size={16} color="var(--muted)" aria-hidden="true" style={{ flexShrink:0,transition:"transform 0.2s",transform:isOpen?"rotate(180deg)":"none" }} />
                        </button>
                        <div className="faq-ans" style={{ maxHeight:isOpen?"240px":"0px",opacity:isOpen?1:0 }}>
                          <p style={{color:MUT,fontSize:14,lineHeight:1.65,margin:0,padding:"0 18px 14px"}}>{espacesInsecables(item.a)}</p>
                        </div>
                      </div>
                    )
                  })}
                  <div style={{ padding:"4px 18px",borderTop:"1px solid rgba(255,255,255,0.05)" }}>
                    <Link href="/#faq" style={{color:G,fontSize:14,textDecoration:"underline",textUnderlineOffset:3,display:"flex",alignItems:"center",minHeight:"var(--cible-pouce)"}}>
                      Voir toutes les questions
                    </Link>
                  </div>
                </div>

                <p style={{ color:MUT,fontSize:14,margin:0 }}>
                  Pas encore de compte ?{" "}
                  <Link href={creerUrl()} style={{ color:G,textDecoration:"underline",textUnderlineOffset:3 }}>Composer ma page</Link>
                </p>

              </div>
            </div>
          </div>
        </section>
      </main>

    </div>
  )
}
