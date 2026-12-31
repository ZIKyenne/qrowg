// Banc d'essai de « QR de mes pages » (tests, captures) : monte le studio client sans la
// garde d'auth, avec deux QR de démonstration clairement fictifs. GATÉ : 404 en production.
import { notFound } from "next/navigation"
import { harnessAutorise } from "../gate"
import { ToastProvider } from "@/components/Toast"
import { ConfirmProvider } from "@/components/ui/Confirm"
import { PageHeader } from "@/components/ui/PageHeader"
import QRStudioZero from "@/app/dashboard/qr-codes/QRStudioZero"
import type { QRCode } from "@/app/dashboard/qr-codes/styleQr"

export const dynamic = "force-dynamic"

const base = (n: number, titre: string, slug: string, scans: number): QRCode => ({
  id: `demo-qr-${n}`, page_id: `demo-page-${n}`, short_code: `demo${n}`,
  foreground_color: "#111411", background_color: "#F4F1E8", corner_style: "rounded", error_correction: "M",
  style_config: {}, logo_url: null, dest_override: null, dest_history: [], status: "active", pause_message: null,
  expires_at: null, total_scans: scans, last_scan_at: "2026-09-08T10:00:00Z", created_at: "2026-08-01T10:00:00Z",
  pages: { id: `demo-page-${n}`, title: titre, slug, status: "published", total_views: scans * 3, updated_at: "2026-09-08T10:00:00Z" },
})

// `?plan=free` : voir le Studio avec les verrous d'une autre formule (défaut : pro).
const PLANS_DU_BANC = ["free", "starter", "pro", "business"]

// `?logo=1` : le premier QR porte un logo en data URL, comme ceux du studio.
// Relevé du 18 nov. : un logo laissait l'aperçu vide et bloquait le téléchargement.
const LOGO_DEMO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=="

export default async function E2EQrStudioPage({ searchParams }: { searchParams?: Promise<{ plan?: string; logo?: string; yeux?: string }> }) {
  if (!harnessAutorise()) notFound()
  const { plan, logo, yeux } = (await searchParams) ?? {}
  // `?yeux=pales` (vague 3) : les yeux du premier QR presque couleur du fond — bien noté, mais illisible pour un décodeur.
  const stylePremier = logo === "1" ? { style_config: { logoUrl: LOGO_DEMO } } : yeux === "pales" ? { style_config: { eyeColor: "#ECE8DC", cornerColor: "#ECE8DC" } } : {}
  const userPlan = plan && PLANS_DU_BANC.includes(plan) ? plan : "pro"
  return (
    <ToastProvider><ConfirmProvider><div className="qrh-banc" style={{ maxWidth: 1320, margin: "0 auto", padding: "20px 24px 40px" }}><style>{`@media (max-width:860px){ .qrh-banc { padding:16px 16px 130px !important } }`}</style>
      {/* Même en-tête que la vraie page : sans lui, les captures montraient un écran sans titre (31 déc.). */}
      <PageHeader back={{ href: "/dashboard/pages", label: "Mes pages" }} title="QR de mes pages" gap={18} sub="Le QR code de chacune de vos pages QRowg : personnalisez-le et exportez-le." />
      <QRStudioZero qrCodes={[{ ...base(1, "Carte restaurant (démo)", "carte-restaurant-demo", 128), ...stylePremier },base(2, "Avis Google (démo)", "avis-google-demo", 41)]} userPlan={userPlan} appUrl="https://qrowg.com" />
    </div></ConfirmProvider></ToastProvider>
  )
}
