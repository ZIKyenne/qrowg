import { typoFr } from "@/lib/typographieFr"

import type { Metadata } from 'next'
import { messageDErreurAuth } from '@/lib/erreursDAuth'
import { AlertTriangle, Mail } from 'lucide-react'
import QrowgLogo from '@/components/QrowgLogo'
import SignupForm from './SignupForm'
import GoogleButton from '../GoogleButton'
import { phraseConfirmation, PHRASE_CONFIRMATION_AIDE } from '@/lib/apresInscription'

export const metadata: Metadata = { title: 'Créer un compte' }

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; fois?: string; ref?: string; redirect?: string; confirmer?: string }>
}) {
  const sp = await searchParams
  // Un code connu, ou rien : jamais le texte de l'URL (lib/erreursDAuth).
  const erreur = messageDErreurAuth(sp.error, sp.fois)
  // Conserve la destination interne (deep-link SEO) quand on bascule vers la connexion.
  const loginHref = sp.redirect ? `/auth/login?redirect=${encodeURIComponent(sp.redirect)}` : '/auth/login'
  // Arrivée depuis l'éditeur avec une page déjà composée : on le dit, sinon on a
  // l'air de demander un compte pour rien juste avant la récompense.
  const claiming = (sp.redirect || '').includes('claim=1')
  // Elle n'a pas cliqué « créer un compte » : elle a cliqué « publier ». Le dire,
  // sinon le compte a l'air d'être une condition surgie de nulle part.
  const pourPublier = (sp.redirect || '').includes('publier=1')
  return (
    <div style={{
      minHeight: '100dvh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'calc(24px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom))',
      position: 'relative', isolation: 'isolate', overflow: 'hidden',
    }}>
      <main style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <a href="/" aria-label="QRowg — accueil" style={{ display: 'inline-flex', textDecoration: 'none' }}>
            <QrowgLogo size={26} />
          </a>
          <h1 style={{ color: '#F8F4EC', fontSize: 24, fontWeight: 700, margin: '18px 0 6px', fontFamily: "var(--police-titre)" }}>{pourPublier ? 'Plus qu\'une étape avant la mise en ligne' : claiming ? 'Plus qu\'une étape' : 'Créer un compte'}</h1>
          <p style={{ color: '#C9C3B6', fontSize: 15, margin: 0 }}>{pourPublier ? 'Votre page part en ligne juste après — elle est reprise telle quelle, rien à resaisir.' : claiming ? 'Votre page est prête — elle sera reprise telle quelle.' : 'Page offerte 30 jours, sans carte bancaire.'}</p>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--line-strong)', borderRadius: 14, padding: 'clamp(22px, 6vw, 30px)' }}>

          {/* Compte créé mais pas encore utilisable : un e-mail attend dans la
              boîte. Avant le lot v99, cette personne était envoyée au tableau de
              bord, qui la renvoyait au formulaire de connexion sans un mot. */}
          {sp.confirmer && !erreur && (
            <div role="status" style={{ display: 'flex', alignItems: 'flex-start', gap: 9, background: 'color-mix(in srgb, var(--accent) 10%, transparent)', border: '1px solid var(--line-strong)', borderRadius: 12, padding: '13px 15px', marginBottom: 18, lineHeight: 1.5 }}>
              <Mail size={16} color="var(--muted)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <p style={{ color: '#F8F4EC', fontSize: 14, fontWeight: 700, margin: '0 0 4px' }}>Vérifiez votre boîte mail</p>
                <p style={{ color: '#C9C3B6', fontSize: 13, margin: 0 }}>{phraseConfirmation(sp.confirmer === '1' ? '' : sp.confirmer)}</p>
                <p style={{ color: '#8A8478', fontSize: 13, margin: '6px 0 0' }}>{PHRASE_CONFIRMATION_AIDE}</p>
              </div>
            </div>
          )}

          {erreur && (
            <div role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: 9, background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', borderRadius: 12, padding: '12px 14px', marginBottom: 18, fontSize: 14, color: 'var(--danger)', lineHeight: 1.45 }}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{erreur}</span>
            </div>
          )}

          <GoogleButton label="Continuer avec Google" refCode={sp.ref} />
          <SignupForm refCode={sp.ref} />
        </div>

        <p style={{ textAlign: 'center', marginTop: 14, fontSize: 13, lineHeight: 1.5, color: '#8A8478' }}>
          En créant un compte, vous acceptez les{' '}
          <a href="/terms" style={{ color: '#C9C3B6' }}>conditions d’utilisation</a> et la{' '}
          <a href="/privacy" style={{ color: '#C9C3B6' }}>politique de confidentialité</a>.
        </p>

        <p style={{ textAlign: 'center', marginTop: 22, fontSize: 15, color: '#C9C3B6' }}>
          {typoFr("Déjà un compte ?")}{' '}
          <a href={loginHref} style={{ color: '#C9A84C', textDecoration: 'none', fontWeight: 700 }}>Se connecter</a>
        </p>
      </main>
    </div>
  )
}
