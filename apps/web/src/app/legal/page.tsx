import { typoFr } from "@/lib/typographieFr"
import type { Metadata } from "next"
import { LegalLayout } from "@/components/legal-layout"
import { EDITEUR, identiteRenseignee } from "@/lib/editeur"
import { ogFor } from "@/lib/seoMeta"
import { REVISIONS, enFrancais } from "@/lib/datesContenu"

const APP = process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com"
const COMPLETE = identiteRenseignee()

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales de QRowg : éditeur du service, hébergeur, propriété intellectuelle, coordonnées de contact et conditions d'utilisation du site.",
  alternates: { canonical: `${APP}/legal` },
  // Tant que l'identité de l'éditeur n'est pas renseignée (lib/editeur.ts), la
  // page ne doit pas être indexée : Google ne doit pas servir une page de
  // mentions légales qui n'en contient pas.
  ...(COMPLETE ? {} : { robots: { index: false, follow: true } }),
  ...ogFor({ url: `${APP}/legal`, title: "Mentions légales | QRowg", description: "Mentions légales de QRowg : éditeur du service, hébergeur, propriété intellectuelle, coordonnées de contact et conditions d'utilisation du site." }),
}

export default function LegalPage() {
  return (
    <LegalLayout title="Mentions légales" updated={enFrancais(REVISIONS.legal)}>
      <div className="ls">
        <h2>Éditeur du site</h2>
        {COMPLETE ? (
          <p>
            <strong>{typoFr("Raison sociale :")}</strong> {EDITEUR.raisonSociale}<br />
            <strong>{typoFr("Forme juridique :")}</strong> {EDITEUR.formeJuridique}
            {EDITEUR.capital ? <> au capital de {EDITEUR.capital}</> : null}<br />
            <strong>{typoFr("SIRET :")}</strong> {EDITEUR.siret}
            {EDITEUR.rcs ? <><br /><strong>{typoFr("RCS :")}</strong> {EDITEUR.rcs}</> : null}
            {EDITEUR.tva ? <><br /><strong>{typoFr("TVA intracommunautaire :")}</strong> {EDITEUR.tva}</> : null}<br />
            <strong>{typoFr("Siège social :")}</strong> {EDITEUR.siege}<br />
            <strong>{typoFr("Directeur de la publication :")}</strong> {EDITEUR.directeurPublication}
          </p>
        ) : (
          <p>
            Ces informations sont en cours de mise à jour. Pour toute question sur
            l'éditeur du service, écrivez à <a href="mailto:contact@qrowg.com">contact@qrowg.com</a>.
          </p>
        )}
      </div>
      <div className="ls">
        <h2>Contact</h2>
        <p>
          <strong>{typoFr("E-mail :")}</strong> <a href="mailto:contact@qrowg.com">contact@qrowg.com</a><br />
          <strong>{typoFr("Support :")}</strong> <a href="mailto:support@qrowg.com">support@qrowg.com</a><br />
          <strong>{typoFr("RGPD :")}</strong> <a href="mailto:privacy@qrowg.com">privacy@qrowg.com</a>
        </p>
      </div>
      <div className="ls">
        <h2>Hébergement</h2>
        <p><strong>{typoFr("Hébergeur :")}</strong> Vercel Inc. — 340 Pine Street, San Francisco, CA 94104 — <a href="https://vercel.com" target="_blank" rel="noopener noreferrer">vercel.com</a></p>
        <p><strong>{typoFr("Base de données :")}</strong> Supabase Inc. — <a href="https://supabase.com" target="_blank" rel="noopener noreferrer">supabase.com</a></p>
        <p><strong>{typoFr("Paiements :")}</strong> Stripe, Inc. — 510 Townsend Street, San Francisco, CA 94103 — <a href="https://stripe.com" target="_blank" rel="noopener noreferrer">stripe.com</a></p>
      </div>
      <div className="ls">
        <h2>Propriété intellectuelle</h2>
        <p>L’ensemble du contenu de QRowg est protégé par le droit de la propriété intellectuelle. Toute reproduction sans autorisation écrite est interdite.</p>
      </div>
      <div className="ls">
        <h2>Cookies</h2>
        <p>QRowg utilise des cookies nécessaires au fonctionnement. Voir notre <a href="/privacy">Politique de confidentialité</a>.</p>
      </div>
      {/* Q12 — cette section renvoyait vers la plateforme européenne de règlement
          en ligne des litiges (RLL / ODR). La Commission européenne l'a arrêtée le
          20 juillet 2025 : le lien ne menait plus nulle part. Il est retiré.

          Ce qui n'est PAS fait ici, faute de la donnée : désigner un médiateur de la
          consommation. Cette obligation, son périmètre et le médiateur retenu
          dépendent du statut réel de l'éditeur et de sa clientèle — les mêmes
          informations que la section « Éditeur » attend (voir AUDIT_QROWG_SUIVI.md).
          Écrire un nom de médiateur sans convention signée serait une fausse
          promesse de recours. */}
      <div className="ls">
        <h2>Réclamations</h2>
        <p>Pour toute réclamation, écrivez à <a href="mailto:contact@qrowg.com">contact@qrowg.com</a>. Nous répondons par la même voie.</p>
        <p>{typoFr("La plateforme européenne de règlement en ligne des litiges a cessé de fonctionner le 20 juillet 2025 ; le lien qui y menait a été retiré.")}</p>
      </div>
    </LegalLayout>
  )
}
