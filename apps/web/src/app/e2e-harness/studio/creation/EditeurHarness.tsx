"use client"
import { ToastProvider } from "@/components/Toast"
import { EditeurStudio } from "@/app/dashboard/studio/[id]/EditeurStudio"
import { casDeLEditeur } from "../fixtures"

export default function EditeurHarness({ cas, jour }: { cas: string; jour: string }) {
  const c = casDeLEditeur(cas)
  return (
    <ToastProvider>
      <div style={{ padding: "clamp(16px, 3vw, 32px)", maxWidth: 1180, margin: "0 auto" }}>
        <EditeurStudio projet={c.projet} exports={c.exports} supports={c.supports} page={c.page} ecartsPublies={c.ecartsPublies} aujourdhui={jour} />
      </div>
    </ToastProvider>
  )
}
