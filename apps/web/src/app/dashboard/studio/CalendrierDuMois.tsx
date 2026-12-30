"use client"

// Le calendrier éditorial (v535) : la vue du mois. Chaque jour dit ce qui s'y
// passe et où en est son annonce — publiée, à publier, à vérifier, ou absente
// (la page l'annonce, le Studio n'a rien). Toute la décision vient de
// `lib/studio/calendrier` (pur, testé) ; ici, seulement le dessin et les gestes.
// L'état n'est jamais dit par la couleur seule : une forme par état, et le mot
// dans le détail du jour.

import { ChevronLeft, ChevronRight } from "lucide-react"
import { typoFr } from "@/lib/typographieFr";
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button, ButtonLink } from "@/components/ui/Button"
import { useToast } from "@/components/Toast"
import { jourEcrit } from "@/lib/studio/modeles"
import { moisDuCalendrier, moisVoisin, resumeDuMois, compteDeLEtat, ORDRE_DES_ETATS, type CreationDuCalendrier, type EcheanceDuCalendrier, type EtatDuJour, type JourDuMois, type Manque } from "@/lib/studio/calendrier"
import { rendezVousDuMois } from "@/lib/studio/banque/saison"
import { themeDe } from "@/lib/studio/banque"
import { lienVersCreer } from "@/lib/studio/depuisLeCalendrier"
import { preparerDepuisLaPage } from "./actionsDuCompte"

const MOT: Record<EtatDuJour, string> = { manque: "Sans annonce", bloque: "À vérifier", a_publier: "À publier", publie: "Publiée" }
const JOURS = [["L", "Lundi"], ["M", "Mardi"], ["M", "Mercredi"], ["J", "Jeudi"], ["V", "Vendredi"], ["S", "Samedi"], ["D", "Dimanche"]] as const
const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function Marque({ etat }: { etat: EtatDuJour }) {
  return <span aria-hidden className={`studio-cal__marque studio-cal__marque--${etat}`} />
}

/** Ce que le lecteur d'écran entend d'un jour : « Samedi 19 décembre : 2 éléments, à vérifier ». */
function voixDuJour(j: JourDuMois): string {
  const n = j.entrees.length
  return `${majuscule(jourEcrit(j.jour))}${j.aujourdhui ? ", aujourd'hui" : ""} : ${n} élément${n > 1 ? "s" : ""}, ${MOT[j.etat!].toLowerCase()}`
}

export function CalendrierDuMois({ creations, echeances, manques, aujourdhui }: { creations: readonly CreationDuCalendrier[]; echeances: readonly EcheanceDuCalendrier[]; manques: readonly Manque[]; aujourdhui: string }) {
  const router = useRouter()
  const toast = useToast()
  const moisCourant = aujourdhui.slice(0, 7)
  const [mois, setMois] = useState(moisCourant)
  const [choisi, setChoisi] = useState<string | null>(aujourdhui)
  // v855 : au téléphone, le détail du jour attend un toucher (ouvert d'office, il répétait la liste « À faire » juste au-dessus).
  useEffect(() => { if (window.matchMedia?.("(max-width: 620px)").matches) setChoisi(null) }, [])
  const [enCours, setEnCours] = useState<string | null>(null)
  const vue = useMemo(() => moisDuCalendrier(mois, { creations, echeances, manques, aujourdhui }), [mois, creations, echeances, manques, aujourdhui])
  if (!vue) return null

  const jours = vue.semaines.flat()
  // Le jour montré : celui qu'on a touché ; à défaut, le premier jour à venir qui porte quelque chose.
  const porteurs = jours.filter(j => j.entrees.length)
  const montre = porteurs.find(j => j.jour === choisi) ?? porteurs.find(j => !j.passe) ?? porteurs[0] ?? null
  const resume = resumeDuMois(vue.compte)
  // v569 : les fêtes du mois encore à venir, chacune avec le style de saison qui va avec.
  const rendezVous = rendezVousDuMois(vue.mois).filter(r => r.jour >= aujourdhui)
  const aller = (pas: number) => { const m = moisVoisin(mois, pas); if (m) { setMois(m); setChoisi(null) } }

  const preparer = async (m: Manque) => {
    const cle = `${m.pageId}:${m.cle}`
    if (enCours) return
    setEnCours(cle)
    try {
      const r = await preparerDepuisLaPage(m.pageId, m.quoi, m.quoi === "soirees" ? m.cle : undefined)
      if (!r.ok) { toast.error(r.phrase); return }
      if (r.projets[0]) router.push(`/dashboard/studio/${r.projets[0]}`)
      else { toast.success("Annonce préparée"); router.refresh() }
    } catch { toast.error("La préparation n'a pas abouti. Réessayez.") } finally { setEnCours(null) }
  }

  return (
    <section aria-labelledby="calendrier" className="studio-cal" data-calendrier={vue.mois}>
      <div className="studio-cal__tete">
        <h2 id="calendrier" style={{ margin: 0, fontSize: 15 }}>Calendrier <span aria-live="polite" style={{ color: "var(--muted)", fontWeight: 400 }}>· {vue.titre}</span></h2>
        <span className="studio-cal__nav">
          {mois !== moisCourant && <button type="button" className="studio-cal__aller studio-cal__aller--texte" onClick={() => { setMois(moisCourant); setChoisi(aujourdhui) }}>Aujourd'hui</button>}
          <button type="button" className="studio-cal__aller" aria-label="Mois précédent" onClick={() => aller(-1)}><ChevronLeft size={18} aria-hidden /></button>
          <button type="button" className="studio-cal__aller" aria-label="Mois suivant" onClick={() => aller(1)}><ChevronRight size={18} aria-hidden /></button>
        </span>
      </div>
      {/* 29 déc. 2026 : le compte du mois (« 3 à vérifier ») et la légende sous la grille
          (« ◆ À vérifier ») disaient deux fois la même chose : la légende porte désormais
          le nombre, et cette ligne ne reste que pour dire qu'il n'y a rien. */}
      {!resume && <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Rien de daté ce mois-ci.</p>}

      <div className="qd-carte studio-cal__carte">
        <div className="studio-cal__grille" aria-hidden>
          {JOURS.map(([court, long]) => <span key={long} className="studio-cal__entete" title={long}>{court}</span>)}
        </div>
        <div className="studio-cal__grille">
          {jours.map(j => {
            const classes = ["studio-cal__jour", j.dansLeMois ? "" : "studio-cal__jour--hors", j.passe ? "studio-cal__jour--passe" : "", j.aujourdhui ? "studio-cal__jour--auj" : "", montre?.jour === j.jour ? "studio-cal__jour--choisi" : ""].filter(Boolean).join(" ")
            // E3 : un jour libre à venir ouvre « Créer » avec sa date ; un jour passé ou hors du mois reste inerte.
            if (!j.entrees.length && j.dansLeMois && !j.passe) return <Link key={j.jour} href={lienVersCreer({ date: j.jour })} className={`${classes} studio-cal__jour--libre`} aria-label={`Créer une annonce pour le ${jourEcrit(j.jour)}`} data-jour-libre={j.jour}><span className="studio-cal__numero">{j.numero}</span></Link>
            if (!j.entrees.length) return <span key={j.jour} className={classes} aria-hidden={!j.dansLeMois || undefined}><span className="studio-cal__numero">{j.numero}</span></span>
            // Trois marques au plus, une par état présent (le plus pressant d'abord) : au-delà, la case ne se lit plus.
            const etats = ORDRE_DES_ETATS.filter(e => j.entrees.some(x => x.etat === e)).slice(0, 3)
            return (
              <button key={j.jour} type="button" className={classes} aria-label={voixDuJour(j)} aria-pressed={montre?.jour === j.jour} onClick={() => setChoisi(j.jour)} data-jour={j.jour} data-etat={j.etat}>
                <span className="studio-cal__numero">{j.numero}</span>
                <span className="studio-cal__marques">{etats.map(e => <Marque key={e} etat={e} />)}</span>
              </button>
            )
          })}
        </div>
        {/* v834 : la légende sous la grille qu'elle explique (elle était tout en bas, après les rendez-vous du mois). */}
        {/* v908 : la légende ne nomme que les marques présentes dans la grille du mois. */}
        {(() => { const presents = ORDRE_DES_ETATS.filter(e => jours.some(j => j.entrees.some(x => x.etat === e))); return presents.length > 0 && (
        <ul className="studio-cal__legende" aria-label="Légende">
          {presents.map(e => <li key={e}><Marque etat={e} />{vue.compte[e] ? compteDeLEtat(e, vue.compte[e]) : MOT[e]}</li>)}
        </ul>) })()}

        {montre && (
          <div className="studio-cal__detail" data-jour-montre={montre.jour}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "space-between" }}>
              <h3 style={{ margin: 0, fontSize: 14 }}>{majuscule(jourEcrit(montre.jour))}{montre.aujourdhui && <span style={{ color: "var(--muted)", fontWeight: 400 }}> · aujourd'hui</span>}</h3>
              {!montre.passe && <ButtonLink href={lienVersCreer({ date: montre.jour })} size="sm" variant="ghost" data-creer-ce-jour={montre.jour}>Créer une annonce ce jour</ButtonLink>}
            </span>
            <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
              {montre.entrees.map((e, i) => (
                <li key={`${e.genre}:${e.id ?? e.manque?.cle}:${e.detail}`} className="studio-cal__ligne" style={{ borderTop: i ? "1px solid var(--line)" : undefined }}>
                  <span style={{ flex: "1 1 150px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ fontSize: 14, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.titre}</span>
                    <span style={{ fontSize: 13, color: "var(--muted)", display: "flex", gap: 6, alignItems: "center" }}>
                      <Marque etat={e.etat} />
                      <span>{e.genre === "manque" ? "Annoncée sur votre page, sans annonce au Studio" : e.genre === "publication" ? e.detail : `${e.detail} · ${MOT[e.etat]}`}</span>
                    </span>
                  </span>
                  {e.manque
                    ? <Button size="sm" variant="primary" loading={enCours === `${e.manque.pageId}:${e.manque.cle}`} disabled={!!enCours} onClick={() => preparer(e.manque!)}>Préparer l'annonce</Button>
                    : e.lien && <ButtonLink href={e.lien} size="sm" variant="secondary">{e.genre === "publication" && e.etat === "a_publier" ? "Publier" : e.etat === "bloque" ? "Vérifier" : "Ouvrir"}</ButtonLink>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {rendezVous.length > 0 && (
        <div className="qd-carte studio-cal__carte" data-rendez-vous={vue.mois}>
          <h3 style={{ margin: 0, fontSize: 14 }}>Rendez-vous du mois</h3>
          <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {rendezVous.map((r, i) => (
              <li key={r.jour + r.style} className="studio-cal__ligne" style={{ borderTop: i ? "1px solid var(--line)" : undefined }}>
                <span style={{ flex: "1 1 150px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{r.nom}</span>
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>{typoFr(`${majuscule(jourEcrit(r.jour))} · style « ${themeDe(r.style)?.nom ?? r.style} » disponible`)}</span>
                </span>
                <ButtonLink href={lienVersCreer({ date: r.jour, nom: r.nom, style: r.style })} size="sm" variant="secondary">Créer l'annonce</ButtonLink>
              </li>
            ))}
          </ul>
        </div>
      )}

    </section>
  )
}
