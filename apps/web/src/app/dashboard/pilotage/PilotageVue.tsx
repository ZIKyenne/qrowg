// La vue du pilotage — sans état, rendue côté serveur.
import { PageHeader } from "@/components/ui/PageHeader"
import OffrePilote from "./OffrePilote"
import { PLANS } from "@/lib/plans"
import { SCANS_POUR_ETRE_ACTIF, type Pilotage } from "@/lib/pilotage"

const euros = (n: number) => typoFr(`${n.toFixed(2).replace(".", ",")} €`)
import { dureeLisible, type Mediane, type MesuresParcours, type MesuresStudio, type Part } from "@/lib/studio/mesures"
import { LIBELLE_USAGE } from "@/lib/studio/preferences"
import type { SemaineDuParcours } from "@/lib/studio/entonnoir"
import { pourcentage } from "@/lib/chiffresLisibles"
import { dateLisible } from "@/lib/jourDuCommerce"
import { largeurAvecGouttiere } from "@/lib/largeurDesEcrans"
import { typoFr } from "@/lib/typographieFr"

const MUTED = "var(--muted)"
const LIBELLE_SUPPORT: Record<string, string> = { story: "story", post: "post", rappel: "rappel", a4: "affiche A4", affiche: "affiche" }

/** Médiane + échantillon, ou « pas encore de donnée » : jamais un chiffre sans son « sur combien ». */
const med = (m: Mediane) => (m.ms === null ? "pas encore de donnée" : `médiane ${dureeLisible(m.ms)} (n = ${m.n})`)
const prt = (p: Part) => (p.pct === null ? "pas encore de donnée" : `${p.a} sur ${p.sur} (${String(p.pct).replace(".", ",")} %)`)

function Parcours({ p }: { p: MesuresParcours }) {
  return (
    <>
      <h3 style={{ fontSize: 14, margin: "12px 0 4px", color: "var(--ink)" }}>Parcours</h3>
      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: "var(--ink)", lineHeight: 1.8 }}>
        <li>Premier fichier récupéré, depuis la naissance de la création : {p.premierFichier.length ? p.premierFichier.map(f => `${LIBELLE_SUPPORT[f.format] ?? f.format} ${med(f)}`).join(" · ") : "pas encore de donnée"}</li>
        {p.raccourci.length > 0 && <li>Raccourci « À faire » contre les autres entrées, à tâche semblable : {p.raccourci.map(r => `${(LIBELLE_USAGE as Record<string, string>)[r.usage] ?? r.usage} · ${LIBELLE_SUPPORT[r.format] ?? r.format} — « À faire » ${med(r.afaire)}, autres ${med(r.autre)}`).join(" ; ")}</li>}
        <li>Parcours terminés (un fichier récupéré, puis un support déclaré publié) : {prt(p.parcoursTermines)}</li>
        <li>… dont le premier fichier est venu de « À faire » : {prt(p.parcoursTerminesDepuisAFaire)}</li>
        <li>Fichiers passés par la feuille de partage (signal technique, pas une publication) : {prt(p.viaPartage)}</li>
        <li>Confirmation de la date, depuis la naissance de la création : {med(p.confirmation)} · corrigée après confirmation : {prt(p.correctionsApresConfirmation)}</li>
        <li>Page modifiée → support redéclaré : {med(p.redeclaration)} · {p.redeclaration.sur} support{p.redeclaration.sur > 1 ? "s" : ""} devenu{p.redeclaration.sur > 1 ? "s" : ""} périmé{p.redeclaration.sur > 1 ? "s" : ""}</li>
        <li>Choix d&apos;une soirée dans la liste : {med(p.choixDeSoiree)} · {p.choixDeSoiree.nouvelles} création{p.choixDeSoiree.nouvelles > 1 ? "s" : ""} neuve{p.choixDeSoiree.nouvelles > 1 ? "s" : ""}, {p.choixDeSoiree.existantes} doublon{p.choixDeSoiree.existantes > 1 ? "s" : ""} évité{p.choixDeSoiree.existantes > 1 ? "s" : ""}</li>
        <li>Retour la semaine suivante : {prt(p.retourSemaineSuivante)} — comptes dont la {p.retourSemaineSuivante.periode}</li>
      </ul>
      <p style={{ margin: "6px 0 0", fontSize: 13, color: MUTED }}>« Publié » est une déclaration du gérant, pas une preuve. Les scans du QR se lisent dans Statistiques, par support.</p>
    </>
  )
}

const cellule = { padding: "10px 12px", borderBottom: "1px solid var(--line)", fontSize: 14, textAlign: "left" as const }

/** M3 (v670) : les créations de chaque semaine — préparées, puis téléchargées, puis déclarées publiées. */
function ParSemaine({ semaines }: { semaines: SemaineDuParcours[] }) {
  const part = (a: number, sur: number) => (sur ? ` (${pourcentage(a, sur)})` : "")
  return (
    <>
      <h3 style={{ fontSize: 14, margin: "12px 0 4px", color: "var(--ink)" }}>Semaine par semaine</h3>
      <table data-par-semaine style={{ borderCollapse: "collapse", width: "100%", maxWidth: 640 }}>
        <thead><tr>{["Semaine du", "Visuels préparés", "Téléchargés", "Déclarés publiés"].map(t => <th key={t} scope="col" style={{ ...cellule, color: MUTED, fontWeight: 600 }}>{t}</th>)}</tr></thead>
        <tbody>
          {semaines.map(s => (
            <tr key={s.semaine}>
              <th scope="row" style={{ ...cellule, fontWeight: 600 }}>{dateLisible(`${s.semaine}T12:00:00Z`)}</th>
              <td style={cellule}>{s.preparees}</td>
              <td style={cellule}>{s.telechargees}{part(s.telechargees, s.preparees)}</td>
              <td style={cellule}>{s.publiees}{part(s.publiees, s.preparees)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ margin: "6px 0 0", fontSize: 13, color: MUTED }}>Une création compte dans la semaine de son premier visuel préparé ; la dernière semaine est encore incomplète.</p>
    </>
  )
}

export default function PilotageVue({ pilotage, erreur, studio, pilotes }: { pilotage: Pilotage | null; erreur?: string; pilotes?: { slug: string | null; fin: string }[]; studio?: (MesuresStudio & { tronque?: boolean; parcours?: MesuresParcours; semaines?: SemaineDuParcours[] }) | "absente" | "erreur" | null }) {
  const virgule = (n: number) => String(n).replace(".", ",")
  return (
    <div style={{ maxWidth: largeurAvecGouttiere("liste"), marginRight: "auto", padding: "var(--qd-gouttiere) var(--qd-gouttiere) 48px" }}>
      <PageHeader title="Pilotage"
        sub="L'entonnoir mesuré depuis la base : des succès enregistrés, pas des clics." />
      {erreur || !pilotage ? (
        <p role="alert" style={{ color: "var(--danger)", fontSize: 14 }}>{erreur}</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Feuille de route 2027 : l'indicateur n°1 passe avant tout le reste. */}
          <section className="qd-carte" aria-labelledby="t-etoile" style={{ padding: 16 }}>
            <h2 id="t-etoile" style={{ fontSize: 16, margin: "0 0 6px", color: "var(--ink)" }}>Établissements actifs</h2>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
              {pilotage.etablissementsActifs.nombre}
              {pilotage.etablissementsActifs.objectif && <span style={{ fontSize: 14, fontWeight: 500, color: MUTED }}> sur {pilotage.etablissementsActifs.objectif.actifs} visés {pilotage.etablissementsActifs.objectif.libelle}</span>}
            </p>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: MUTED, lineHeight: 1.5 }}>
              {typoFr(`Actif : au moins ${SCANS_POUR_ETRE_ACTIF} scans hors robots sur les 30 derniers jours (une page en ligne et un QR posé en salle). Revenu mensuel : ${euros(pilotage.revenu.mensuelEuros)}${pilotage.etablissementsActifs.objectif ? `, ${pilotage.revenu.payants} payant${pilotage.revenu.payants > 1 ? "s" : ""} sur ${pilotage.etablissementsActifs.objectif.payants} visés` : ""}.`)}
            </p>
          </section>

          {pilotes && <OffrePilote pilotes={pilotes} />}

          <section className="qd-carte" aria-labelledby="t-activation" style={{ overflowX: "auto" }}>
            <h2 id="t-activation" style={{ fontSize: 16, margin: "16px 16px 4px", color: "var(--ink)" }}>Activation · comptes créés sur {pilotage.fenetreJours} jours</h2>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr style={{ color: MUTED }}>
                <th scope="col" style={cellule}>Étape</th><th scope="col" style={cellule}>Comptes</th>
                <th scope="col" style={cellule}>Passage</th><th scope="col" style={cellule}>Délai</th>
              </tr></thead>
              <tbody>
                {pilotage.etapes.map(e => (
                  <tr key={e.cle}>
                    <th scope="row" style={{ ...cellule, fontWeight: 600, color: "var(--ink)" }}>{e.libelle}</th>
                    <td style={{ ...cellule, fontVariantNumeric: "tabular-nums" }}>{e.nombre}</td>
                    <td style={{ ...cellule, color: MUTED }}>{e.surPrecedente === null ? "—" : e.taux === null ? e.surPrecedente : <>{e.taux}{"\u202f"}%<span style={{ display: "block", fontSize: 12, whiteSpace: "nowrap" }}>{e.surPrecedente}</span></>}</td>
                    <td style={{ ...cellule, color: MUTED }}>{e.delaiMedianJours === null ? "—" : `${String(e.delaiMedianJours).replace(".", ",")} j`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ color: MUTED, fontSize: 13, margin: "10px 16px 16px", lineHeight: 1.5 }}>{typoFr("Passage : part des comptes de l'étape précédente (pour l'abonnement : part des comptes créés) ; « n sur m » sous 10 comptes. Délai : médiane, en jours après l'inscription.")}</p>
          </section>

          {pilotage.demarchage && (
            <section className="qd-carte" aria-labelledby="t-demarchage" style={{ padding: 16 }}>
              <h2 id="t-demarchage" style={{ fontSize: 16, margin: "0 0 6px", color: "var(--ink)" }}>Démarchage <a href="/dashboard/kit" style={{ color: "var(--accent)", fontSize: 13, fontWeight: 600, marginLeft: 8 }}>Kit et fiche comptoir</a></h2>
              <p style={{ margin: 0, fontSize: 14, color: "var(--ink)" }}>
                {pilotage.demarchage.inscrits} compte{pilotage.demarchage.inscrits > 1 ? "s" : ""} inscrit{pilotage.demarchage.inscrits > 1 ? "s" : ""} avec votre code de parrainage (kit de démarchage) sur {pilotage.fenetreJours} jours, dont {pilotage.demarchage.publies} avec une page en ligne.
              </p>
            </section>
          )}

          <section className="qd-carte" aria-labelledby="t-retention" style={{ padding: 16 }}>
            <h2 id="t-retention" style={{ fontSize: 16, margin: "0 0 6px", color: "var(--ink)" }}>Rétention</h2>
            <p style={{ margin: 0, fontSize: 14, color: "var(--ink)" }}>
              {pilotage.retention.actifsSur30j} sur {pilotage.retention.comptesDePlusDe30j} comptes de plus de 30 jours ont reçu au moins un scan dans les 30 derniers jours
              {pilotage.retention.taux !== null && ` (${pilotage.retention.taux} %)`}.
            </p>
          </section>

          <section className="qd-carte" aria-labelledby="t-revenu" style={{ padding: 16 }}>
            <h2 id="t-revenu" style={{ fontSize: 16, margin: "0 0 6px", color: "var(--ink)" }}>Revenu</h2>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: "var(--ink)", lineHeight: 1.8 }}>
              <li>{pilotage.revenu.payants} abonnement{pilotage.revenu.payants > 1 ? "s" : ""} en cours
                {Object.keys(pilotage.revenu.parPlan).length > 0 && ` — ${Object.entries(pilotage.revenu.parPlan).map(([p, n]) => `${(PLANS as any)[p]?.label ?? p} ${n}`).join(", ")}`}</li>
              <li>{pilotage.revenu.resiliationsProgrammees} résiliation{pilotage.revenu.resiliationsProgrammees > 1 ? "s" : ""} programmée{pilotage.revenu.resiliationsProgrammees > 1 ? "s" : ""}</li>
              <li>{pilotage.revenu.impayes} paiement{pilotage.revenu.impayes > 1 ? "s" : ""} refusé{pilotage.revenu.impayes > 1 ? "s" : ""}</li>
            </ul>
          </section>

          <section className="qd-carte" aria-labelledby="t-studio" style={{ padding: 16 }}>
            <h2 id="t-studio" style={{ fontSize: 16, margin: "0 0 6px", color: "var(--ink)" }}>Studio · 30 derniers jours</h2>
            {!studio || studio === "absente" ? (
              <p style={{ margin: 0, fontSize: 14, color: MUTED }}>Pas encore mesuré : la table <code>studio_evenements</code> n&apos;existe pas (migration du 9 décembre à appliquer).</p>
            ) : studio === "erreur" ? (
              <p role="alert" style={{ margin: 0, fontSize: 14, color: "var(--warning)" }}>La lecture des mesures du Studio a échoué : les chiffres ne sont pas affichés plutôt que faux.</p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: "var(--ink)", lineHeight: 1.8 }}>
                <li>{studio.comptesActifs} compte{studio.comptesActifs > 1 ? "s" : ""} actif{studio.comptesActifs > 1 ? "s" : ""} · {studio.preparations} préparation{studio.preparations > 1 ? "s" : ""} démarrée{studio.preparations > 1 ? "s" : ""}</li>
                <li>{studio.exportsReussis} fichier{studio.exportsReussis > 1 ? "s" : ""} rendu{studio.exportsReussis > 1 ? "s" : ""}, {studio.exportsEchoues} en échec{studio.tauxDEchec !== null && ` (${virgule(studio.tauxDEchec)} %)`}{studio.dureeMedianeMs !== null && ` · rendu médian ${(studio.dureeMedianeMs / 1000).toFixed(1).replace(".", ",")} s`}</li>
                <li>{studio.packsRecuperes} pack{studio.packsRecuperes > 1 ? "s" : ""} récupéré{studio.packsRecuperes > 1 ? "s" : ""}{studio.parPack && ` · par pack : ${virgule(studio.parPack.secondesDeRendu)} s de rendu, ${virgule(studio.parPack.mo)} Mo stockés`}</li>
                <li>{studio.comptesRevenus} compte{studio.comptesRevenus > 1 ? "s" : ""} revenu{studio.comptesRevenus > 1 ? "s" : ""} un autre jour pour une deuxième création{studio.tauxDeRetour !== null && ` (${virgule(studio.tauxDeRetour)} % de ceux qui ont exporté)`}</li>
                {studio.tronque && <li style={{ color: MUTED }}>Plafond de lecture atteint : seuls les événements les plus récents sont comptés.</li>}
                {studio.parUsage.length > 0 && <li>Par usage : {studio.parUsage.map(u => `${(LIBELLE_USAGE as Record<string, string>)[u.usage] ?? u.usage} ${u.exports}`).join(", ")}</li>}
              </ul>
            )}
            {studio && typeof studio === "object" && studio.parcours && <Parcours p={studio.parcours} />}
            {studio && typeof studio === "object" && studio.semaines && <ParSemaine semaines={studio.semaines} />}
            <p style={{ margin: "8px 0 0", fontSize: 13, color: MUTED }}>Le coût est donné en ressources, pas en euros : multipliez par le tarif d&apos;hébergement du moment. Aucun contenu d&apos;annonce n&apos;est enregistré.</p>
          </section>

          <section className="qd-carte" aria-labelledby="t-non" style={{ padding: 16 }}>
            <h2 id="t-non" style={{ fontSize: 16, margin: "0 0 6px", color: "var(--ink)" }}>Non mesuré ici</h2>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: MUTED, lineHeight: 1.7 }}>
              {pilotage.nonMesure.map(n => <li key={n}>{n}</li>)}
            </ul>
          </section>
        </div>
      )}
    </div>
  )
}
