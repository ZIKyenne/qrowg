// Email envoye a la souscription (essai ou achat). Construit avec la coquille
// partagee (emailLayout). Utilise par le webhook Stripe + une route de test.
import { escapeHtml } from "@/lib/escapeHtml"
import { emailShell, emailH1, emailP, emailButton } from "@/lib/emailLayout"
import { getPlan, fmtPrice } from "@/lib/plans"
import { fmtEuros } from "@/lib/tarifs"
import { avantagesEnPlus } from "@/app/dashboard/offreUtile"
import { gestesApresAbonnement } from "@/lib/apresAbonnement"

const APP = "https://qrowg.com"

/** Les plans que ce message sait décrire. Tout le reste est un cas à ne pas inventer. */
const PLANS_CONNUS = new Set(["free", "starter", "pro", "business"])

export function buildSubscriptionEmail(opts: {
  name?: string | null
  plan: string
  billing?: string | null   // "monthly" | "annual"
  trialDays?: number | null
}): { subject: string; html: string; planConnu: boolean } {
  const clean0 = opts.name && String(opts.name).trim() ? escapeHtml(String(opts.name).trim()) : ""

  // Plan non reconnu (renommé chez Stripe, abonnement créé à la main, ancien tarif) :
  // `getPlan` retombe silencieusement sur « free ». Quelqu'un qui vient de PAYER
  // recevait alors « Bienvenue dans QRowg Gratuit — 3 pages, 200 vues/mois ».
  // On préfère un message sobre et vrai à un message précis et faux.
  if (!PLANS_CONNUS.has(String(opts.plan || "").trim())) {
    const content = `
      ${emailH1("Votre abonnement est actif")}
      ${emailP(clean0 ? `Bonjour ${clean0},` : "Bonjour,")}
      ${emailP("Votre abonnement QRowg vient d'être activé. Le détail de votre formule et de vos factures se trouve dans votre compte.", 24)}
      ${emailButton("Voir mon abonnement", "https://qrowg.com/dashboard/settings")}
      ${emailP('<span style="font-size:13px;color:#8A8478;">Un doute sur votre formule ? Répondez à cet e-mail, nous vérifions.</span>', 0)}
    `
    return {
      subject: "Votre abonnement QRowg est actif",
      html: emailShell({ preheader: "Votre abonnement QRowg vient d'être activé.", content }),
      planConnu: false,
    }
  }

  const p = getPlan(opts.plan)
  const label = escapeHtml(p.label)
  const clean = opts.name && String(opts.name).trim() ? escapeHtml(String(opts.name).trim()) : ""
  const greeting = clean ? `Bonjour ${clean},` : "Bonjour,"
  // Un abonné à l'année verra 149 € sur son relevé, pas 12,42 € douze fois. Ce
  // courriel est la pièce qu'il comparera à sa banque : il annonce le montant
  // et la période réels (Q06).
  const annuel = opts.billing === "annual"
  const price = annuel ? fmtEuros(p.priceAnnualTotal) : fmtPrice(p.priceMonthly)
  const periode = annuel ? "an" : "mois"
  const trial = Number(opts.trialDays) > 0 ? Number(opts.trialDays) : 0

  // Ce que la formule AJOUTE au gratuit — plus « Vues illimitées », que le
  // gratuit a déjà, ni « 5 établissements », qui n'existait pas (revue du 17 nov.).
  const ajouts = avantagesEnPlus("free", p.id)
  const perks = (ajouts.length ? ajouts : p.features).slice(0, 5).map(f => `
        <tr><td width="22" valign="top" style="padding:0 0 10px;"><span style="display:inline-block;color:#C9A84C;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.4;">✓</span></td>
        <td valign="top" style="padding:0 0 10px 10px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.45;color:#E4DED0;">${escapeHtml(f)}</td></tr>`).join("")

  const intro = trial
    ? `votre essai gratuit de ${trial}&nbsp;jours du plan <strong style="color:#F5F0E8;">${label}</strong> vient de commencer. Toutes les fonctionnalités sont débloquées dès maintenant.`
    : `votre abonnement <strong style="color:#F5F0E8;">${label}</strong> est actif. Toutes les fonctionnalités sont débloquées.`

  const billingNote = trial
    ? `À l'issue de l'essai, votre abonnement se poursuivra à <strong style="color:#F5F0E8;">${price}&nbsp;€/${periode}</strong>, sauf annulation — possible à tout moment en un clic.`
    : `Vous êtes facturé <strong style="color:#F5F0E8;">${price}&nbsp;€/${periode}</strong>. Résiliable en ligne à tout moment, depuis Paramètres.`

  const content = `
      <div style="display:inline-block;background:rgba(201,168,76,0.12);border:1px solid rgba(201,168,76,0.3);border-radius:20px;padding:5px 14px;color:#C9A84C;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:18px;">Plan ${label}</div>
      ${emailH1(`Bienvenue dans QRowg ${label}`)}
      ${emailP(greeting)}
      ${emailP(intro, 22)}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:rgba(201,168,76,0.06);border:1px solid rgba(201,168,76,0.18);border-radius:12px;margin:0 0 24px;"><tr><td style="padding:20px 22px;">
        <p style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#C9A84C;">Ce qui est inclus</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${perks}
        </table>
      </td></tr></table>
      ${emailP(billingNote, 26)}
      ${emailButton("Accéder à mon espace →", `${APP}/dashboard`)}
      ${gestesApresAbonnement(p.id).length ? emailP(`<span style="font-size:13px;color:#8A8478;">Pour commencer : ${gestesApresAbonnement(p.id).map(g => `<a href="${APP}${g.href}" style="color:#C9A84C;">${escapeHtml(g.libelle.toLowerCase())}</a>`).join(" · ")}.</span>`, 0) : ""}
  `

  return {
    subject: trial ? `Votre essai QRowg ${p.label} a commencé` : `Votre abonnement QRowg ${p.label} est actif`,
    html: emailShell({
      preheader: trial ? `Votre essai gratuit de ${trial} jours a commencé.` : `Votre abonnement ${p.label} est actif.`,
      content,
      footer: `QRowg · <a href="${APP}/dashboard/settings" style="color:#8A8478;text-decoration:underline;">Gérer mon abonnement</a>`,
    }),
    planConnu: true,
  }
}
