"use client"
import { ToastProvider } from "@/components/Toast"
import { StudioAccueil } from "@/app/dashboard/studio/StudioAccueil"
import { CREATIONS, IDENTITE, PAGES, PREFERENCES, RAPPELS, TACHES } from "./fixtures"

export default function StudioHarness({ vide, jour, demo = false }: { vide: boolean; jour: string; demo?: boolean }) {
  return (
    <ToastProvider>
      <div style={{ padding: "clamp(16px, 3vw, 32px)", maxWidth: 1180, margin: "0 auto" }}>
        {demo ? <StudioAccueil demo /> : <StudioAccueil creations={vide ? [] : CREATIONS} taches={TACHES} preferences={PREFERENCES} destinataireBrut="" emailDuCompte="gerant@exemple.fr" pages={PAGES} envois={[]} pageSuivie={null} rappels={RAPPELS} aujourdhui={jour} pageDeReference={{ identite: IDENTITE, titre: PAGES[0].titre }} />}
      </div>
    </ToastProvider>
  )
}
