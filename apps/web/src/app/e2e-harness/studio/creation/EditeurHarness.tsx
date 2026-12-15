"use client"
import { ToastProvider } from "@/components/Toast"
import { EditeurStudio } from "@/app/dashboard/studio/[id]/EditeurStudio"
import { casDeLEditeur } from "../fixtures"
import { reduireEnJpeg, type ImportDePhoto } from "@/app/dashboard/studio/[id]/importerPhoto"
import { raisonDeRefus } from "@/lib/studio/photoImportee"

// Double de l'import : la VRAIE réduction en JPEG (décodage, orientation, fond
// blanc), mais aucun envoi — la photo reste dans la page, en données inline.
const IMPORT_DU_BANC: ImportDePhoto = {
  precedentes: async () => [],
  importer: async f => {
    const refus = raisonDeRefus(f)
    if (refus) return { ok: false, phrase: refus }
    const jpeg = await reduireEnJpeg(f)
    if (!jpeg) return { ok: false, phrase: "Cette photo n'a pas pu être lue. Essayez-en une autre, ou enregistrez-la en JPEG." }
    const url = await new Promise<string>((oui, non) => { const l = new FileReader(); l.onload = () => oui(String(l.result)); l.onerror = () => non(l.error); l.readAsDataURL(jpeg) })
    document.body.dataset.importOctets = String(jpeg.size)
    return { ok: true, url }
  },
}

export default function EditeurHarness({ cas, jour }: { cas: string; jour: string }) {
  const c = casDeLEditeur(cas)
  return (
    <ToastProvider>
      <div style={{ padding: "clamp(16px, 3vw, 32px)", maxWidth: 1180, margin: "0 auto" }}>
        <EditeurStudio projet={c.projet} exports={c.exports} supports={c.supports} page={c.page} ecartsPublies={c.ecartsPublies} aujourdhui={jour} importDePhoto={IMPORT_DU_BANC} />
      </div>
    </ToastProvider>
  )
}
