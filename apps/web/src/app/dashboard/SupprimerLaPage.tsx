"use client"

// SupprimerLaPage — la suppression d'une page, avec ce qu'elle emporte.
//
// v1423 : elle ne vivait que dans le menu « ⋯ » de l'accueil, qui ne montre
// que les premières pages : depuis « Mes pages », aucune page ne se supprimait,
// et une page hors de l'accueil ne se supprimait nulle part. L'accueil et
// « Mes pages » passent maintenant par ici : même lecture de ce qui disparaît,
// même confirmation écrite, même refus lisible pour un membre « éditeur ».

import { useEffect, useState } from "react"
import { Trash2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/components/Toast"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { APPAREILS_HUMAINS } from "@/lib/robots"
import { erreurLisible } from "@/lib/erreurLisible"
import { attente } from "@/lib/reponseAttendue"
import { consequencesDeSuppression, phraseCodesImprimes, exigeConfirmationEcrite, confirmationAttendue, confirmationValide, type CeQuiDisparait } from "@/lib/suppressionDePage"

export type PageASupprimer = { id: string; title: string }

/**
 * Ce qu'on montre avant de supprimer une page.
 *
 * La phrase d'avant disait « le QR code », au singulier, sans un chiffre : une
 * page porte autant de QR qu'elle a de supports, ils sont collés sur des tables
 * et distribués en flyers, et la clé étrangère les détruit en cascade — le
 * `short_code` étant unique, aucun nouveau QR ne peut le reprendre (lot v84,
 * voir lib/suppressionDePage.ts). On nomme, on chiffre, et quand la perte est
 * irrattrapable on demande d'écrire le nom de la page.
 */
function DeleteModal({ page, perte, chargement, onConfirm, onCancel, deleting }: { page: PageASupprimer; perte: CeQuiDisparait | null; chargement: boolean; onConfirm: () => void; onCancel: () => void; deleting: boolean }) {
  const [saisie, setSaisie] = useState("")
  const lignes = perte ? consequencesDeSuppression(perte) : []
  const imprimes = perte ? phraseCodesImprimes(perte.supports.length) : null
  const exige = !!perte && exigeConfirmationEcrite(perte)
  const pret = !chargement && (!exige || confirmationValide(saisie, page.title))
  return (
    <Modal open onClose={onCancel} title="Supprimer cette page ?"
      footer={<>
        <Button variant="ghost" onClick={onCancel} disabled={deleting}>Annuler</Button>
        <Button variant="danger" onClick={onConfirm} loading={deleting} disabled={!pret} leftIcon={<Trash2 size={15} />}>Supprimer définitivement</Button>
      </>}>
      Vous êtes sur le point de supprimer <strong style={{ color: "var(--ink)" }}>« {page.title} »</strong>.
      {chargement && <p style={{ color: "var(--muted)", fontSize: 13, margin: "10px 0 0" }}>Vérification de ce qui disparaîtrait…</p>}
      {!chargement && lignes.length > 0 && (
        <ul style={{ margin: "12px 0 0", paddingLeft: 18, color: "var(--ink)", fontSize: 14, lineHeight: 1.7 }}>
          {lignes.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
      )}
      {!chargement && imprimes && (
        <p style={{ color: "var(--warning)", fontSize: 13, margin: "12px 0 0", lineHeight: 1.6 }}>{imprimes}</p>
      )}
      {!chargement && lignes.length === 0 && (
        <p style={{ color: "var(--muted)", fontSize: 13, margin: "10px 0 0" }}>Cette page n&apos;a ni QR imprimable, ni historique : sa suppression n&apos;emporte que son contenu.</p>
      )}
      {exige && (
        <div style={{ marginTop: 14 }}>
          <label htmlFor="conf-suppr" style={{ display: "block", color: "var(--muted)", fontSize: 13, margin: "0 0 6px" }}>
            Pour confirmer, écrivez le nom de la page : <strong style={{ color: "var(--ink)" }}>{confirmationAttendue(page.title)}</strong>
          </label>
          <input id="conf-suppr" value={saisie} onChange={e => setSaisie(e.target.value)} autoComplete="off"
            style={{ width: "100%", height: 44, background: "var(--surface-2)", border: "1px solid var(--line-strong)", borderRadius: 9, color: "var(--ink)", fontSize: 16, padding: "0 12px", boxSizing: "border-box" }} />
        </div>
      )}
    </Modal>
  )
}

export function SupprimerLaPage({ page, onSupprimee, onFermer }: { page: PageASupprimer; onSupprimee: (id: string) => void; onFermer: () => void }) {
  const toast = useToast()
  const [perte, setPerte] = useState<CeQuiDisparait | null>(null)
  const [perteEnCours, setPerteEnCours] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Ce que la cascade emporterait : les supports (nommés), l'historique de
  // scans, les vues, les messages. Lu à l'ouverture du modal, pas avant.
  useEffect(() => {
    const a = attente()
    setPerteEnCours(true)
    const supabase = createClient()
    Promise.all([
      supabase.from("qr_codes").select("label, short_code").eq("page_id", page.id),
      // Les mêmes chiffres que ceux de l'écran Statistiques : les aperçus de
      // lien y sont écartés (lot v77). Annoncer ici un total « robots compris »
      // donnerait deux nombres différents pour la même chose.
      supabase.from("scans").select("id", { count: "exact", head: true }).eq("page_id", page.id).in("device", APPAREILS_HUMAINS),
      supabase.from("page_views").select("id", { count: "exact", head: true }).eq("page_id", page.id).in("device", APPAREILS_HUMAINS),
      supabase.from("leads").select("id", { count: "exact", head: true }).eq("page_id", page.id),
    ]).then(([qr, sc, vu, ms]) => {
      if (!a.encoreAttendue()) return
      setPerte({ supports: (qr.data as any) || [], scans: sc.count ?? 0, vues: vu.count ?? 0, messages: ms.count ?? 0 })
      setPerteEnCours(false)
    }, a.siEncoreLa(() => { setPerte({ supports: [] }); setPerteEnCours(false) }))
    return a.abandonner
  }, [page.id])

  async function supprimer() {
    setDeleting(true)
    const supabase = createClient()
    // Supprimer blocs, QR codes, scans, vues (cascade via FK). On ne retire de
    // l'UI qu'en cas de SUCCÈS (sinon la page "disparaissait" puis revenait au
    // reload sans explication).
    // .select() confirme la suppression : un membre « éditeur » d'une équipe n'a
    // pas le droit de supprimer (ses QR imprimés partiraient avec), et la base
    // refuse alors EN SILENCE — 0 ligne, aucune erreur. Sans relire, on annonçait
    // « Page supprimée » et la page revenait au rechargement.
    const { data: supprimees, error } = await supabase.from("pages").delete().eq("id", page.id).select("id")
    setDeleting(false)
    onFermer()
    if (error) { toast.error("Suppression impossible. " + erreurLisible(error)); return }
    if (!supprimees?.length) { toast.error("Suppression impossible : seuls le propriétaire et les administrateurs de l'équipe peuvent supprimer une page."); return }
    toast.success("Page supprimée")
    onSupprimee(page.id)
  }

  return <DeleteModal page={page} perte={perte} chargement={perteEnCours} onConfirm={supprimer} onCancel={onFermer} deleting={deleting} />
}
