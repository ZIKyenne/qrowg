import type { Metadata } from "next"
import { ogFor } from "@/lib/seoMeta"

const APP = process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com"

export const metadata: Metadata = {
  title: "Tarifs QRowg : quelle formule pour votre activité ?",
  description:
    "Comparez les formules QRowg, de la page gratuite au multi-sites : pages, QR modifiables, statistiques et domaine. Sans engagement, résiliable en un clic.",
  alternates: { canonical: `${APP}/upgrade` },
  ...ogFor({ url: `${APP}/upgrade`, title: "Tarifs QRowg : quelle formule pour votre activité ?", description: "Comparez les formules QRowg, de la page gratuite au multi-sites : pages, QR modifiables, statistiques et domaine. Sans engagement, résiliable en un clic." }),
}

export default function UpgradeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
