import { typoFr } from "@/lib/typographieFr"
import type { Metadata } from 'next'
import { messageDErreurAuth } from '@/lib/erreursDAuth'
import { AlertTriangle } from 'lucide-react'
import QrowgLogo from '@/components/QrowgLogo'
import ForgotPasswordForm from './ForgotPasswordForm'

export const metadata: Metadata = { title: 'Mot de passe oublié' }

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const sp = await searchParams
  // Un code connu, ou rien : jamais le texte de l'URL (lib/erreursDAuth).
  const erreur = messageDErreurAuth(sp.error)
  return (
    <div style={{
      minHeight: '100dvh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'calc(24px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom))',
      position: 'relative', isolation: 'isolate', overflow: 'hidden',
    }}>
      <main style={{ width: '100%', maxWidth: 400, position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <a href="/" aria-label="QRowg — accueil" style={{ display: 'inline-flex', textDecoration: 'none' }}>
            <QrowgLogo size={26} />
          </a>
          <h1 style={{ color: '#F8F4EC', fontSize: 24, fontWeight: 700, margin: '18px 0 6px', fontFamily: "var(--police-titre)" }}>Mot de passe oublié</h1>
          <p style={{ color: '#C9C3B6', fontSize: 15, margin: 0 }}>{typoFr("Entrez votre e-mail : nous vous enverrons un lien pour en choisir un nouveau.")}</p>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--line-strong)', borderRadius: 14, padding: 'clamp(22px, 6vw, 30px)' }}>
          {erreur && (
            <div role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: 9, background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', borderRadius: 12, padding: '12px 14px', marginBottom: 18, fontSize: 14, color: 'var(--danger)', lineHeight: 1.45 }}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{erreur}</span>
            </div>
          )}
          <ForgotPasswordForm />
        </div>
      </main>
    </div>
  )
}
