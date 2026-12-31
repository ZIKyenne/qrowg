// Banc d'essai de la primitive SettingsSection (captures, tests) : la forme commune des
// écrans Réglages, avec un contenu de démonstration explicite. GATÉ : 404 en production.
import { notFound } from "next/navigation"
import { Shield, Bell, Users, Globe } from "lucide-react"
import { harnessAutorise } from "../gate"
import { PageHeader } from "@/components/ui/PageHeader"
import { SettingsSection, champStyle, etiquetteStyle } from "@/components/ui/SettingsSection"

export const dynamic = "force-dynamic"

export default async function E2EReglagesPage() {
  if (!harnessAutorise()) notFound()
  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "var(--qd-gouttiere) var(--qd-gouttiere) 60px", fontFamily: "DM Sans, sans-serif" }}>
      <PageHeader title="Paramètres (démo)" gap={24} />
      <SettingsSection title="Informations du compte" sub="Votre adresse de connexion" icon={<Shield size={15} />}>
        <label htmlFor="reglages-email" style={etiquetteStyle}>E-mail</label>
        <input id="reglages-email" readOnly value="demo@qrowg.fr" style={champStyle} />
      </SettingsSection>
      <SettingsSection title="Notifications" sub="Gérez les e-mails que vous recevez" icon={<Bell size={15} />}>
        {["Nouveau message reçu", "Rapport hebdomadaire", "Premier scan d'un QR"].map((l, i) => (
          <div key={l} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, padding: "12px 0", borderBottom: i < 2 ? "1px solid var(--line)" : "none" }}>
            <p style={{ color: "var(--ink)", fontSize: 13.5, fontWeight: 500, margin: 0 }}>{l}</p>
            {/* Les classes du vrai interrupteur (components/ui/Switch, client) : la page de démo est rendue au serveur. */}
            <span aria-hidden="true" className={`ui-switch${i ? "" : " ui-switch--on"}`} style={{ display: "inline-block" }}><span className="ui-switch__knob" /></span>
          </div>
        ))}
      </SettingsSection>
      <SettingsSection title="Équipe" sub="2 membres · Multi-sites" icon={<Users size={15} />} action={<button type="button" className="da-btn-ghost da-btn-ghost--sm">Inviter</button>} flush>
        {["Studio Horizon (démo) · Propriétaire", "Léa (démo) · Éditrice"].map((m, i) => (
          <div key={m} style={{ padding: "12px 18px", borderBottom: i === 0 ? "1px solid var(--line)" : "none", color: "var(--ink)", fontSize: 13.5 }}>{m}</div>
        ))}
      </SettingsSection>
      <SettingsSection title="Domaines" sub="Votre propre adresse" icon={<Globe size={15} />} action={<button type="button" className="da-btn-ghost da-btn-ghost--sm">Ajouter</button>}>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 13 }}>Aucun domaine relié pour l'instant.</p>
      </SettingsSection>
    </div>
  )
}
