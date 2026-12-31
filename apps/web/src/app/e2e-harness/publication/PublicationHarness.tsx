"use client"
import PublishedScreen from "@/app/dashboard/builder/PublishedScreen"

export function PublicationHarness({ metier, mobile }: { metier?: string; mobile?: boolean }) {
  return (
    <PublishedScreen
      pageUrl="https://qrowg.com/carte-restaurant-demo"
      qrTarget="https://qrowg.com/q/demo1"
      metier={metier || "Restaurant"}
      supports={[
        { id: "i2", label: "Chevalet de table", why: "Sur chaque table, à hauteur des yeux" },
        { id: "i1", label: "Autocollant de table", why: "Discret, se colle et ne bouge plus" },
        { id: "carte-visite", label: "Carte de visite", why: "À glisser avec l'addition" },
      ]}
      printUrl={(id) => `/dashboard/print-studio?item=${id}`}
      onDownloadQr={() => {}}
      onClose={() => {}}
      mobile={mobile}
    />
  )
}
