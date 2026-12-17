"use client"
import { ToastProvider } from "@/components/Toast"
import { EditeurStudio } from "@/app/dashboard/studio/[id]/EditeurStudio"
import { casDeLEditeur } from "../fixtures"
import { reduireEnJpeg, type ImportDePhoto } from "@/app/dashboard/studio/[id]/importerPhoto"
import { raisonDeRefus } from "@/lib/studio/photoImportee"
import type { GestesDeGestion } from "@/app/dashboard/studio/GererLaCreation"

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

// Double des gestes de gestion : aucune base au banc — le nom est rendu tel
// quel, deux versions précédentes sont fabriquées depuis la création montrée.
const gestionDuBanc = (p: { modele_id: string; faits: Record<string, string>; retouches: unknown }): GestesDeGestion => ({
  renommer: async (_id, nom) => ({ ok: true, intitule: nom.trim() }),
  dupliquer: async () => ({ ok: false, phrase: "Au banc d'essai, rien n'est enregistré." }),
  supprimer: async () => ({ ok: false, phrase: "Au banc d'essai, rien n'est supprimé." }),
  versions: async () => ({ ok: true, versions: [
    { version: 2, le: "2026-12-12T17:04:00Z", modele_id: p.modele_id, faits: { ...p.faits, message: "Bonnes fêtes à tous" }, retouches: p.retouches },
    { version: 1, le: "2026-12-10T09:00:00Z", modele_id: p.modele_id, faits: p.faits, retouches: p.retouches },
  ] }),
  revenir: async () => ({ ok: false, phrase: "Au banc d'essai, rien n'est enregistré." }),
})

// Double de la publication (v543) : aucun appel — « refus » rejoue un refus du serveur.
const publicationDuBanc = (mode: string): import("@/app/dashboard/studio/[id]/PublierSurInstagram").GesteDePublication => async () => {
  await new Promise(ok => setTimeout(ok, 400))
  return mode === "refus" ? { ok: false, phrase: "Cette annonce parle d'alcool : relisez cette version et confirmez-le avant de la publier." } : { ok: true, statut: "publie" }
}

export default function EditeurHarness({ cas, jour, essai = false, instagram = "" }: { cas: string; jour: string; essai?: boolean; /** « 1 » : compte relié ; « refus » : le serveur refuse ; « fait » : le post est déjà parti. */ instagram?: string }) {
  const c = casDeLEditeur(cas)
  return (
    <ToastProvider>
      <div style={{ padding: "clamp(16px, 3vw, 32px)", maxWidth: 1180, margin: "0 auto" }}>
        <EditeurStudio gesteInstagram={publicationDuBanc(instagram)} projet={{ ...c.projet, ...(essai ? { essai: true } : {}), ...(instagram ? { instagram: { nom: "lecomptoirdessai", publiees: instagram === "fait" ? ["post-1"] : [] } } : {}) }} exports={c.exports} supports={c.supports} page={c.page} ecartsPublies={c.ecartsPublies} aujourdhui={jour} importDePhoto={IMPORT_DU_BANC} gestesDeGestion={gestionDuBanc(c.projet)} />
      </div>
    </ToastProvider>
  )
}
