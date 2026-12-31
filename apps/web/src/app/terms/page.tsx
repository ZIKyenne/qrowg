import { typoFr } from "@/lib/typographieFr"
import type { Metadata } from "next"
import { LegalLayout } from "@/components/legal-layout"
import { PLANS, PLAN_LIST, fmtPrice } from "@/lib/plans"
import { fmtEuros } from "@/lib/tarifs"
import { ogFor } from "@/lib/seoMeta"
import { REVISIONS, enFrancais } from "@/lib/datesContenu"
import { DUREE_ESSAI_JOURS } from "@/lib/essaiGratuit"

const APP = process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com"

export const metadata: Metadata = {
  title: "Conditions d’utilisation",
  description: "Conditions générales d’utilisation de QRowg : accès au service, abonnements, obligations de chacun, résiliation et responsabilité.",
  alternates: { canonical: `${APP}/terms` },
  ...ogFor({ url: `${APP}/terms`, title: "Conditions d’utilisation | QRowg", description: "Conditions générales d’utilisation de QRowg : accès au service, abonnements, obligations de chacun, résiliation et responsabilité." }),
}

export default function TermsPage() {
  return (
    <LegalLayout title="Conditions d’utilisation" updated={enFrancais(REVISIONS.terms)}>
      <div className="ls">
        <p>Les présentes conditions générales régissent l’accès et l’utilisation du service QRowg. En utilisant QRowg, vous les acceptez intégralement.</p>
      </div>
      <div className="ls">
        <h2>1. Description du service</h2>
        <p>QRowg est un service permettant de créer des pages mobiles professionnelles associées à des QR codes dynamiques, et d’en suivre les performances.</p>
      </div>
      <div className="ls">
        <h2>2. Utilisation acceptable</h2>
        <p>{typoFr("Il est interdit de :")}</p>
        <ul>
          <li>Publier du contenu illicite, frauduleux ou portant atteinte à des droits de tiers</li>
          <li>Utiliser le service à des fins de spam ou d’activités malveillantes</li>
          <li>Tenter de contourner les mesures de sécurité</li>
          <li>Revendre l’accès sans autorisation écrite</li>
          <li>Automatiser des accès de manière abusive</li>
        </ul>
      </div>
      <div className="ls">
        <h2>3. Abonnements et facturation</h2>
        <h3>Formules disponibles</h3>
        {/* Prix LUS depuis lib/plans.ts, jamais recopiés : les conditions
            annonçaient encore « Starter 4,90 € / Pro 12,90 € / Business 29,90 € »
            — quatre montants faux et un palier supprimé, dans le document qui
            fait foi. Ici, changer la grille change les conditions. */}
        {/* Audit du 14 novembre (A2) : la liste était écrite plan par plan et
            avait oublié Starter, revenu le 11 novembre. Elle se déroule
            désormais depuis PLAN_LIST : un palier ajouté y apparaît seul. */}
        <p>
          {typoFr(PLAN_LIST.map(p => p.priceMonthly === 0
            ? `${p.label} (0 €)`
            : `${p.label} (${fmtPrice(p.priceMonthly)} €/mois ou ${fmtEuros(p.priceAnnualTotal)} €/an)`).join(", "))}.
          {" "}Prix en euros TTC. Le tarif annuel est facturé en une fois, pour douze mois.
        </p>
        {/* U1 (23 nov., décision du propriétaire) : la durée de la page gratuite,
            calculée par lib/essaiGratuit, est écrite ici — elle ne l'était nulle part. */}
        <h3>Formule {PLANS.free.label}</h3>
        <p>La formule {PLANS.free.label} ne demande aucun moyen de paiement. Elle permet de publier {PLANS.free.limits.pages} page pendant {DUREE_ESSAI_JOURS}{typoFr(" jours, comptés à partir de la première publication du compte. Passé ce délai, la page est mise en pause : son QR code reste valable et mène à un écran d’attente, jusqu’à la souscription d’une formule payante, qui la remet en ligne sans rien réimprimer. Les QR codes vers un lien restent utilisables sans limite de durée, dans les limites de la formule.")}</p>
        <h3>Paiement</h3>
        <p>Les paiements sont traités par Stripe. En souscrivant, vous autorisez le débit automatique à chaque période de facturation.</p>
        {/* La section « Essai gratuit » promettait 7 jours que le produit
            n’accorde pas : aucun `trial_period_days` n’est posé au paiement.
            Promettre par écrit ce que le service ne fait pas est le pire des
            deux mondes — la promesse est retirée. */}
        <h3>Sans engagement</h3>
        <p>{typoFr("L’abonnement est mensuel ou annuel, sans durée minimale. Vous pouvez résilier à tout moment ; la résiliation prend effet à la fin de la période déjà payée.")}</p>
      </div>
      <div className="ls">
        <h2>4. Résiliation</h2>
        <p>Vous pouvez résilier à tout moment depuis Paramètres › Compte. La résiliation prend effet à la fin de la période en cours. Aucun remboursement prorata.</p>
        {/* L'ancien texte annonçait un plan « Free » et une purge à 30 jours : ni l'un
            ni l'autre n'existe. On décrit ce qui se passe vraiment (webhook Stripe, puis
            plan gratuit, quotas du gratuit). */}
        <p>À l’échéance, votre compte passe à la formule {PLANS.free.label}{typoFr(". Rien n’est supprimé : vos pages, QR codes et statistiques restent dans votre compte. Ce qui dépasse les limites de la formule ")}{PLANS.free.label} ({PLANS.free.limits.pages} page active, {PLANS.free.limits.dyn} QR modifiable après impression) est mis en pause, et vous choisissez ce que vous gardez actif. Si les {DUREE_ESSAI_JOURS} jours de page offerts par la formule {PLANS.free.label} sont déjà écoulés, vos pages sont mises en pause, et leurs QR codes mènent à un écran d’attente jusqu’à la reprise d’une formule payante. Vous pouvez supprimer votre compte à tout moment depuis Paramètres › Compte (suppression immédiate et définitive).</p>
      </div>
      <div className="ls">
        <h2>5. Propriété intellectuelle</h2>
        <p>Le service QRowg et son interface sont la propriété exclusive de QRowg. Vous conservez la propriété des contenus que vous publiez.</p>
      </div>
      <div className="ls">
        <h2>6. Disponibilité</h2>
        <p>QRowg s’efforce de maintenir une disponibilité maximale. Des interruptions pour maintenance peuvent survenir. QRowg ne saurait être tenu responsable des pertes liées à une indisponibilité.</p>
      </div>
      <div className="ls">
        <h2>7. Limitation de responsabilité</h2>
        <p>La responsabilité de QRowg est limitée au montant payé sur les 3 derniers mois. QRowg n’est pas responsable des dommages indirects ou pertes de données.</p>
      </div>
      <div className="ls">
        <h2>8. Droit applicable</h2>
        <p>Ces conditions sont régies par le droit français. Tout litige sera soumis aux tribunaux compétents de Paris.</p>
      </div>
    </LegalLayout>
  )
}
