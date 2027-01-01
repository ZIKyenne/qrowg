import { typoFr } from "@/lib/typographieFr"

import type { Metadata } from 'next'
import { messageDErreurAuth } from '@/lib/erreursDAuth'
import { AlertTriangle } from 'lucide-react'
import QrowgLogo from '@/components/QrowgLogo'
import LoginForm from './LoginForm'
import GoogleButton from '../GoogleButton'

export const metadata: Metadata = { title: 'Connexion' }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; redirect?: string }>
}) {
  const sp = await searchParams
  // Un code connu, ou rien : jamais le texte de l'URL (lib/erreursDAuth).
  const erreur = messageDErreurAuth(sp.error)
  // Conserve la destination interne (deep-link SEO) quand on bascule vers l'inscription.
  const signupHref = sp.redirect ? `/auth/signup?redirect=${encodeURIComponent(sp.redirect)}` : '/auth/signup'
  // Quelqu'un qui avait déjà un compte et qui vient de composer une page : sa page
  // l'attend de l'autre côté. Le dire ici aussi, sinon la connexion a l'air d'être
  // un détour sans rapport avec ce qu'il vient de faire.
  const pourPublier = (sp.redirect || '').includes('publier=1')
  const avecPage = (sp.redirect || '').includes('claim=1')
  return (
    <div style={{
      minHeight: '100dvh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'calc(24px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom))',
      position: 'relative', isolation: 'isolate', overflow: 'hidden',
    }}>
      <main style={{ width: '100%', maxWidth: 400, position: 'relative', zIndex: 1 }}>
        {/* Hiérarchie : logo -> titre -> sous-titre */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <a href="/" aria-label="QRowg — accueil" style={{ display: 'inline-flex', alignItems: 'center', minHeight: "var(--cible-pouce)", textDecoration: 'none' }}>
            <QrowgLogo size={26} />
          </a>
          <h1 style={{ color: '#F8F4EC', fontSize: 24, fontWeight: 700, margin: '18px 0 6px', fontFamily: "var(--police-titre)" }}>Connexion</h1>
          <p style={{ color: '#C9C3B6', fontSize: 15, margin: 0 }}>{pourPublier
            ? 'Connectez-vous : votre page part en ligne juste après, telle quelle.'
            : avecPage
              ? 'Connectez-vous : la page que vous venez de composer vous suit.'
              : 'Retrouvez vos pages et vos QR codes.'}</p>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--line-strong)', borderRadius: 14, padding: 'clamp(22px, 6vw, 30px)' }}>

          {erreur && (
            <div role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: 9, background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', borderRadius: 12, padding: '12px 14px', marginBottom: 18, fontSize: 14, color: 'var(--danger)', lineHeight: 1.45 }}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{erreur}</span>
            </div>
          )}

          <GoogleButton label="Continuer avec Google" />

          <LoginForm />
        </div>

        <p style={{ textAlign: 'center', marginTop: 22, fontSize: 15, color: '#C9C3B6' }}>
          {typoFr("Pas encore de compte ?")}{' '}
          <a href={signupHref} style={{ color: 'var(--ink)', textDecoration: 'none', fontWeight: 700, display: 'inline-flex', alignItems: 'center', minHeight: "var(--cible-pouce)", margin: '-8px 0' }}>Créer un compte</a>
        </p>
      </main>
    </div>
  )
}
