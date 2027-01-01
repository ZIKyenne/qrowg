// Studio QRowg — « Mettez votre site à jour. QRowg prépare ce qu'il faut
// publier, envoyer et imprimer. »
//
// Page serveur : session, espace (le propriétaire, comme pour les pages), puis
// tout est lu SOUS RLS. Sans la formule Établissement : galerie et aperçu de
// démonstration seulement — rien n'est enregistré. Avec `STUDIO_ESSAI=1` (v541),
// ces comptes ont le vrai Studio en ESSAI : leurs annonces, fichiers en filigrane.
// À l'ouverture, le filet reprend en arrière-plan les préparations de CET
// espace restées en file (instance arrêtée pendant une publication).

import { after } from "next/server"
import { redirect } from "next/navigation"
import { espaceStudio } from "@/lib/studio/espace"
import { envDuServeur, reprendre } from "@/lib/studio/moteur"
import { lienDeLEcran } from "@/lib/studio/ecran"
import { fichierDEssai } from "@/lib/studio/filigrane"
import { compteRelie, envDeLaPublication, publicationOuverte } from "@/lib/studio/publication"
import { estPilote, preferencesLues } from "@/lib/studio/preferences"
import { fileDesAnnonces, fileDesRappels, SUPPORTS_PAR_FORMAT, type LigneRappel, type Projet } from "@/lib/studio/projets"
import { FORMAT_IDS, type FormatId } from "@/lib/studio/scene"
import { isoDuJour } from "@/lib/studio/faits"
import { changementDeDate } from "@/lib/studio/parcours"
import { jourCourt } from "@/lib/studio/modeles"
import { dateChezLeCommerce, FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"
import { contexteDeLaPage } from "@/lib/studio/pageDuStudio"
import { evenementsSansAnnonce } from "@/lib/studio/calendrier"
import type { FaitsPublies } from "@/lib/studio/faits"
import { StudioAccueil, type CreationVue, type TacheVue } from "./StudioAccueil"
import { LectureDuStudioRatee } from "./LectureDuStudioRatee"
import { uneLectureARate } from "@/lib/studio/lectures"
import { roleSur } from "./ecriture"
import { roleAtLeast } from "@/lib/team"
import { bilanDeLEssai, lireLEssai, phraseDuDecompte } from "@/lib/studio/essai"
import { nonSuivie } from "@/lib/studio/miseDeCote"
import { largeurAvecGouttiere } from "@/lib/largeurDesEcrans"

// UNE DURÉE DÉCLARÉE (v608). Les actions serveur héritent de la durée de LEUR page : « Préparer depuis ma page »
// part d'ici et rend jusqu'à une vingtaine de fichiers ; sans durée déclarée, c'est le réglage par défaut de
// l'hébergeur qui coupait, et la tâche restait « en cours » sans un mot. Même valeur que la page d'une annonce.
export const maxDuration = 60

export const metadata = { title: "Studio" }

export default async function PageStudio({ searchParams }: { searchParams: Promise<{ page?: string; tout?: string }> }) {
  const { page: pageSuivie, tout } = await searchParams
  // E2 : 60 annonces, les plus récentes ; « Tout afficher » (?tout=1) les lit toutes, 500 au plus.
  const toutAfficher = tout === "1"
  const e = await espaceStudio()
  if (!e) redirect("/auth/login?redirect=/dashboard/studio")

  if (!e.acces) return <div style={{ padding: "var(--qd-gouttiere)", maxWidth: largeurAvecGouttiere("grille"), marginRight: "auto" }}><StudioAccueil demo /></div>

  const proprio = e.proprietaire
  // K3 : où en est l'essai (rien à la formule).
  const essaiLu = e.essai ? await lireLEssai(e.admin, proprio) : null
  const decompteEssai = essaiLu ? phraseDuDecompte(bilanDeLEssai(essaiLu, new Date())) : undefined
  after(async () => { try { await reprendre(e.admin, new Date(), envDuServeur(), { userId: proprio, max: 3 }) } catch { /* le cron rattrapera */ } })

  // J5 : DEUX vagues de lectures au lieu de sept en série. La première : tout ce qui ne dépend de rien.
  const instagramOuvert = publicationOuverte(envDeLaPublication()) && !e.essai
  const [projets, supports, taches, prefs, pages, envois, sources, role, compteInstagram] = await Promise.all([
    e.supabase.from("studio_projets").select("id, usage, faits, version, etat, maj_le, identite, modele_id, retouches, source_type, source_cle, page_id, a_confirmer, alertes").eq("user_id", proprio).order("maj_le", { ascending: false }).limit(toutAfficher ? 500 : 61),
    e.supabase.from("studio_supports").select("projet_id, support, statut, a_relire, echeance, version_publiee").eq("user_id", proprio),
    e.supabase.from("studio_jobs").select("id, page_id, revision, statut, changements, maj_le, erreur, origine").eq("user_id", proprio).in("statut", ["a_confirmer", "en_file", "en_cours", "partiel", "echec"]).order("maj_le", { ascending: false }).limit(10),
    e.supabase.from("studio_preferences").select("*").eq("user_id", proprio).maybeSingle(),
    e.supabase.from("pages").select("id, title, slug, status").eq("user_id", proprio).eq("status", "published").order("created_at", { ascending: false }).limit(50),
    e.supabase.from("studio_envois").select("id, revision, page_id, statut, destinataire, cree_le").eq("user_id", proprio).order("cree_le", { ascending: false }).limit(5),
    // v535 — le calendrier : la dernière photo de chaque page suivie. Lisible par le serveur seul : bornée au propriétaire de l'espace.
    e.admin.from("studio_sources").select("page_id, faits").eq("user_id", proprio),
    roleSur(e, proprio),
    // v543 : la carte « Instagram » des réglages — seulement si la publication directe est ouverte, en formule complète.
    instagramOuvert ? compteRelie(e.admin, proprio, new Date()).catch(() => null) : Promise.resolve(null),
  ])

  // Une lecture ratée n'est pas une liste vide (v591) : sans les annonces, leurs états ou les réglages, l'écran le dit
  // au lieu d'ouvrir « Vos premières annonces arrivent ici » — et de laisser enregistrer des réglages remis à zéro.
  if (uneLectureARate(projets, supports, prefs)) return <LectureDuStudioRatee />
  // E2 : la 61ᵉ ligne ne se montre pas — elle dit seulement qu'il en existe d'autres (« Tout afficher »).
  const plusAnciennes = !toutAfficher && (projets.data ?? []).length > 60
  const projetsMontres = ((projets.data ?? []) as any[]).slice(0, toutAfficher ? 500 : 60)

  const sup = (supports.data ?? []) as (LigneRappel & { a_relire: boolean; version_publiee: number | null })[]
  // Un visuel diffusé devenu ancien : les faits de la version publiée, pour dire ce qui a changé (la date d'abord).
  const perimes = sup.filter(s => s.a_relire && s.version_publiee != null)
  const idsMontres = projetsMontres.map(p => p.id)
  // L'identité de la page suivie (sinon de la dernière publiée) : la galerie
  // montre les styles avec SON nom et conseille ceux qui vont avec elle.
  const pagesPubliees = (pages.data ?? []) as { id: string; title: string | null }[]
  const pageDeReference = pagesPubliees.find(p => p.id === pageSuivie) ?? pagesPubliees[0] ?? null
  // Chaque page publiée a ses couleurs : on les lit toutes (6 au plus), pour que
  // les aperçus suivent la page choisie — un compte à deux pages n'en voyait qu'une.
  const aLire = [pageDeReference, ...pagesPubliees.filter(p => p.id !== pageDeReference?.id)].filter(Boolean).slice(0, 6) as { id: string }[]
  const toutesLesPhotos = (sources.data ?? []) as { page_id: string; faits: FaitsPublies | null }[]
  const [echecs, versionsLues, contextes, publieesLues] = await Promise.all([
    // Échecs ET fichiers prêts : « À faire » dit combien de supports sont à publier ou encore à préparer.
    // J5 : ceux des seules annonces montrées (il en lisait jusqu'à mille, toutes versions et créations confondues).
    idsMontres.length
      ? e.supabase.from("studio_exports").select("projet_id, version, statut, format, chemin").eq("user_id", proprio).in("projet_id", idsMontres).in("statut", ["echec", "pret"]).order("maj_le", { ascending: false }).limit(1000)
      : Promise.resolve({ data: [] as unknown[] }),
    perimes.length
      ? e.supabase.from("studio_versions").select("projet_id, version, faits").in("projet_id", [...new Set(perimes.map(s => s.projet_id))]).in("version", [...new Set(perimes.map(s => s.version_publiee as number))])
      : Promise.resolve({ data: [] as unknown[] }),
    Promise.all(aLire.map(p => contexteDeLaPage(e, p.id, prefs.data?.instagram).catch(() => null))),
    // Toutes ses pages suivies (pas seulement les 50 listées), puis seulement celles ENCORE publiées.
    toutesLesPhotos.length
      ? e.supabase.from("pages").select("id").eq("user_id", proprio).eq("status", "published").in("id", toutesLesPhotos.map(s => s.page_id))
      : Promise.resolve({ data: [] as unknown[] }),
  ])
  const versionsPubliees = (versionsLues.data ?? []) as { projet_id: string; version: number; faits: Record<string, string> }[]
  // Les papiers tirés de l'affiche (A5, A3, chevalet) sont des tirages à la demande : ils ne comptent ni en échec ni en « prêt ».
  // v541 : un fichier d'essai resté là après le passage à la formule n'est pas « prêt » — il sera refait sans filigrane.
  const fichiers = ((echecs.data ?? []) as { projet_id: string; version: number; statut: string; format: FormatId; chemin: string | null }[]).filter(x => FORMAT_IDS.includes(x.format) && (e.essai || !(x.statut === "pret" && fichierDEssai(x.chemin))))
  const echecsDe = (id: string, version: number) => fichiers.filter(x => x.statut === "echec" && x.projet_id === id && x.version === version).length
  const pretsDe = (id: string, version: number) => [...new Set(fichiers.filter(x => x.statut === "pret" && x.projet_id === id && x.version === version).map(x => SUPPORTS_PAR_FORMAT[x.format]).filter(Boolean))]
  const creations: CreationVue[] = projetsMontres.map(p => ({
    id: p.id, usage: p.usage, faits: p.faits, version: p.version, etat: p.etat, majLe: p.maj_le, identite: p.identite,
    modeleId: p.modele_id, retouches: p.retouches ?? {}, sourceType: p.source_type, pageId: p.page_id, nonSuivie: nonSuivie(p.alertes),
    aFaire: sup.filter(s => s.projet_id === p.id && (s.statut === "a_faire" || s.a_relire)).map(s => s.support),
    aConfirmer: p.a_confirmer ?? [], echecs: echecsDe(p.id, p.version), prets: pretsDe(p.id, p.version),
    ...(() => {
      const miens = perimes.filter(s => s.projet_id === p.id)
      if (!miens.length) return {}
      const avant = versionsPubliees.find(v => v.projet_id === p.id && v.version === miens[0].version_publiee)?.faits
      return { aRelire: miens.map(s => s.support), changementDeDate: changementDeDate(avant, p.faits ?? {}, jourCourt) }
    })(),
  }))
  // La file active des rappels du jour J : datés, à venir, soirée toujours prévue.
  const parId = new Map(projetsMontres.map(p => [p.id as string, p as Pick<Projet, "usage" | "faits" | "a_confirmer" | "etat">]))
  const aujourdhui = isoDuJour(dateChezLeCommerce(new Date(), FUSEAU_DEFAUT))
  const rappels = fileDesRappels(sup, parId, aujourdhui)
  // P2.2 : les stories d'annonce que le gérant a prévues, encore valables.
  const annonces = fileDesAnnonces(sup, parId, aujourdhui)
  const identites = contextes.filter((c): c is NonNullable<typeof c> => !!c).map(c => ({ id: c.pageId, titre: c.titre, identite: c.identite }))
  const contexte = contextes[0] ?? null
  // v535 — le calendrier : ce que les pages PUBLIÉES annoncent (leur dernière photo) et qui n'a pas de création.
  const encorePubliees = new Set(((publieesLues.data ?? []) as { id: string }[]).map(p => p.id))
  const photos = toutesLesPhotos.filter(s => encorePubliees.has(s.page_id))
  const clesDesProjets = new Set(projetsMontres.filter(p => p.source_type !== "manuel" && p.source_cle).map(p => String(p.source_cle)))
  const manques = evenementsSansAnnonce(photos.map(s => ({ pageId: s.page_id, faits: s.faits })), clesDesProjets, aujourdhui)
  const instagram = instagramOuvert ? { compte: compteInstagram } : null
  const tachesVues: TacheVue[] = ((taches.data ?? []) as any[]).map(t => ({ id: t.id, pageId: t.page_id, statut: t.statut, changements: t.changements ?? [], majLe: t.maj_le, erreur: t.erreur, origine: t.origine ?? undefined }))

  return (
    <div style={{ padding: "var(--qd-gouttiere)", maxWidth: largeurAvecGouttiere("grille"), marginRight: "auto" }}>
      <StudioAccueil
        peutSupprimer={roleAtLeast(role, "admin")}
        creations={creations}
        plusAnciennes={plusAnciennes}
        taches={tachesVues}
        preferences={preferencesLues(prefs.data)}
        destinataireBrut={prefs.data?.destinataire ?? ""}
        emailDuCompte={e.email}
        essai={e.essai}
        decompteEssai={decompteEssai}
        instagram={instagram}
        envoiDisponible={!e.essai && process.env.STUDIO_ENVOI === "1"}
        styleEnCreant={process.env.STUDIO_STYLE_EN_CREANT === "1"}
        autoOuvert={estPilote(proprio, process.env.STUDIO_PILOTE)}
        ecran={e.essai ? null : lienDeLEcran(process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com", proprio, process.env.STUDIO_SECRET)}
        pages={((pages.data ?? []) as any[]).map(p => ({ id: p.id, titre: p.title || p.slug }))}
        envois={(envois.data ?? []) as any[]}
        pageSuivie={pageSuivie ?? null}
        rappels={rappels}
        annonces={annonces}
        manques={manques}
        aujourdhui={aujourdhui}
        pageDeReference={contexte ? { identite: contexte.identite, titre: contexte.titre } : null}
        identitesDesPages={identites}
      />
    </div>
  )
}
