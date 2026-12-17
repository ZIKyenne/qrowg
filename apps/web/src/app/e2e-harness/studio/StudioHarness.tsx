"use client"
import { ToastProvider } from "@/components/Toast"
import { StudioAccueil } from "@/app/dashboard/studio/StudioAccueil"
import { ANNONCES_DU_MOIS, CREATIONS, CREATIONS_DU_MOIS, MANQUES_DU_MOIS, RAPPELS_DU_MOIS, IDENTITE, IDENTITES_DEUX, PAGES, PAGES_DEUX, PREFERENCES, RAPPELS, TACHES, TACHES_EXEMPLE } from "./fixtures"

export default function StudioHarness({ vide, jour, demo = false, taches = false, deuxPages = false, pageSuivie = null, calendrier = false, essai = false, instagram = "" }: { calendrier?: boolean; essai?: boolean; /** « aucun », « relie » ou « expire » : la carte Instagram des réglages (v543). */ instagram?: string; vide: boolean; jour: string; demo?: boolean; taches?: boolean; deuxPages?: boolean; pageSuivie?: string | null }) {
  // Comme la vraie page : la page du lien passe en tête des identités.
  const identites = deuxPages ? [...IDENTITES_DEUX].sort((a, b) => Number(b.id === pageSuivie) - Number(a.id === pageSuivie)) : undefined
  return (
    <ToastProvider>
      <div style={{ padding: "clamp(16px, 3vw, 32px)", maxWidth: 1180, margin: "0 auto" }}>
        {demo ? <StudioAccueil demo /> : <StudioAccueil essai={essai} instagram={instagram ? { compte: instagram === "aucun" ? null : { nom: "lecomptoirdessai", expireLe: "2027-02-15T10:00:00Z", expire: instagram === "expire" } } : null} creations={vide ? [] : calendrier ? CREATIONS_DU_MOIS : CREATIONS} manques={calendrier ? MANQUES_DU_MOIS : []} annonces={calendrier ? ANNONCES_DU_MOIS : []} taches={taches ? TACHES_EXEMPLE : TACHES} preferences={PREFERENCES} destinataireBrut="" emailDuCompte="gerant@exemple.fr" pages={deuxPages ? PAGES_DEUX : PAGES} envois={[]} pageSuivie={pageSuivie} rappels={calendrier ? RAPPELS_DU_MOIS : RAPPELS} aujourdhui={jour} pageDeReference={{ identite: IDENTITE, titre: PAGES[0].titre }} identitesDesPages={identites} />}
      </div>
    </ToastProvider>
  )
}
