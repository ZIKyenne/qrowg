"use client"

import { getPlan, minPlanFor, PLANS } from "@/lib/plans"
import { PageHeader } from "@/components/ui/PageHeader"
import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { Users, Mail, Trash2, Loader2, LogOut, ArrowRight, RefreshCw } from "lucide-react"
import { useToast } from "@/components/Toast"
import { useConfirm } from "@/components/ui/Confirm"
import { Button } from "@/components/ui/Button"
import { erreurLisible, MessageUtilisateur } from "@/lib/erreurLisible"
import { messageDeRoute } from "@/lib/messageDeRoute"
import { etatInvitation, phraseInvitation, phraseSiegesMorts, COULEUR_ETAT } from "@/lib/invitationsEquipe"
import { largeurAvecGouttiere } from "@/lib/largeurDesEcrans"

type Role = "owner" | "admin" | "editor" | "viewer"
type Member = { id: string; user_id: string; role: Role; joined_at: string; profiles?: { email?: string; full_name?: string } }
type Invitation = { id: string; email: string; role: Role; created_at: string; expires_at?: string | null }
export type TeamData = {
  team: { id: string; name: string; ownerId: string }
  owner: { id: string; email?: string; name?: string }
  members: Member[]
  invitations: Invitation[]
  myRole: Role | null
  plan: string
  teamEnabled: boolean
  teamLimit: number | null
  seatsUsed: number
  invitationsExpirees?: number
}

const GOLD = "var(--accent)"
const ROLE_LABEL: Record<Role, string> = { owner: "Propriétaire", admin: "Administrateur", editor: "Éditeur", viewer: "Lecture" }

function RoleBadge({ role }: { role: Role }) {
  // v1050 : une étiquette neutre — le rôle est une information, pas un statut à colorer
  // (le vert dit « réussi », l'or dit « agir » ; ni l'un ni l'autre ici).
  return (
    <span style={{ display: "inline-flex", alignItems: "center", fontSize: 12, fontWeight: 600,
      padding: "3px 10px", borderRadius: 20, background: "var(--surface-2)", border: "1px solid var(--line-strong)", color: "var(--muted)" }}>
      {ROLE_LABEL[role]}
    </span>
  )
}

export default function TeamPage({ initialData }: { initialData?: TeamData } = {}) {
  const toast = useToast()
  const confirm = useConfirm()
  const [data, setData] = useState<TeamData | null>(initialData ?? null)
  const [loading, setLoading] = useState(!initialData)
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<"editor" | "admin">("editor")
  const [inviting, setInviting] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/team")
      const d = await res.json()
      if (!res.ok) throw new MessageUtilisateur(messageDeRoute(res.status, d, "Impossible de charger l'équipe."))
      setData(d)
    } catch {
      // 30 déc. : pas de notification en plus — l'écran affiche déjà « Impossible de
      // charger l'équipe » avec « Réessayer » ; le toast redisait la même chose, en
      // termes techniques (« Non authentifié »).
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { if (!initialData) load() }, [load, initialData])

  const canManage = data?.myRole === "owner" || data?.myRole === "admin"

  // L'invitation peut exister sans que son e-mail soit parti : ne pas dire « envoyée ».
  const annoncerInvitation = (partie: unknown, phrase: string) => partie === false
    ? toast.error("L'invitation est enregistrée, mais l'e-mail n'est pas parti. Vérifiez l'adresse, puis renvoyez l'invitation.")
    : toast.success(phrase)

  const invite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || inviting) return
    setInviting(true)
    try {
      const res = await fetch("/api/team", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, role }) })
      const d = await res.json()
      if (!res.ok) throw new MessageUtilisateur(messageDeRoute(res.status, d, "L'invitation n'a pas pu être envoyée."))
      annoncerInvitation(d.emailEnvoye, "Invitation envoyée à " + email)
      setEmail("")
      load()
    } catch (e) { toast.error(erreurLisible(e, "L'invitation n'a pas pu être envoyée.")) } finally { setInviting(false) }
  }

  const changeRole = async (memberId: string, newRole: "editor" | "admin") => {
    try {
      const res = await fetch("/api/team/member", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ memberId, role: newRole }) })
      const d = await res.json()
      if (!res.ok) throw new MessageUtilisateur(messageDeRoute(res.status, d, "Le rôle n'a pas pu être changé."))
      toast.success("Rôle mis à jour")
      load()
    } catch (e) { toast.error(erreurLisible(e, "Le rôle n'a pas pu être changé.")) }
  }

  const removeMember = async (memberId: string, label: string) => {
    if (!(await confirm({ title: "Retirer ce membre ?", message: `Retirer ${label} de l'équipe ?`, confirmLabel: "Retirer", danger: true }))) return
    try {
      const res = await fetch("/api/team/member", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ memberId }) })
      const d = await res.json()
      if (!res.ok) throw new MessageUtilisateur(messageDeRoute(res.status, d, "Le membre n'a pas pu être retiré."))
      toast.success("Membre retiré")
      load()
    } catch (e) { toast.error(erreurLisible(e, "Le membre n'a pas pu être retiré.")) }
  }

  const cancelInvite = async (invitationId: string) => {
    try {
      const res = await fetch("/api/team/member", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ invitationId }) })
      const d = await res.json()
      if (!res.ok) throw new MessageUtilisateur(messageDeRoute(res.status, d, "L'invitation n'a pas pu être annulée."))
      toast.success("Invitation annulée")
      load()
    } catch (e) { toast.error(erreurLisible(e, "L'invitation n'a pas pu être annulée.")) }
  }

  // Renvoyer : la même invitation, avec un lien neuf. `POST /api/team` repose le
  // token et la date d'expiration (upsert sur team_id + e-mail).
  const resendInvite = async (inv: Invitation) => {
    try {
      const res = await fetch("/api/team", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: inv.email, role: inv.role }) })
      const d = await res.json()
      if (!res.ok) throw new MessageUtilisateur(messageDeRoute(res.status, d, "L'invitation n'a pas pu être renvoyée."))
      annoncerInvitation(d.emailEnvoye, "Nouvelle invitation envoyée à " + inv.email)
      load()
    } catch (e) { toast.error(erreurLisible(e, "L'invitation n'a pas pu être renvoyée.")) }
  }

  const leaveTeam = async () => {
    if (!(await confirm({ title: "Quitter l'équipe ?", message: "Vous perdrez l'accès au contenu partagé.", confirmLabel: "Quitter", danger: true }))) return
    try {
      const res = await fetch("/api/team/member", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ leave: true }) })
      const d = await res.json()
      if (!res.ok) throw new MessageUtilisateur(messageDeRoute(res.status, d, "Impossible de quitter l'équipe pour le moment."))
      toast.success("Vous avez quitté l'équipe")
      window.location.href = "/dashboard"
    } catch (e) { toast.error(erreurLisible(e, "Impossible de quitter l'équipe pour le moment.")) }
  }

  const card: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 14, padding: 18 }
  const rowStyle: React.CSSProperties = { display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--line)" }

  // Qui est-ce ? Le plus souvent une adresse (l'inscription ne demande pas de nom) :
  // une seule fois, en entier, et les réglages passent dessous plutôt que dessus (v512).
  const quiStyle: React.CSSProperties = { flex: "1 1 180px", minWidth: 0, overflowWrap: "anywhere" }

  return (
    <div style={{ maxWidth: largeurAvecGouttiere("formulaire"), marginRight: "auto", padding: "var(--qd-gouttiere) var(--qd-gouttiere) clamp(20px,4vw,40px)", fontFamily: "inherit" }}>
      <PageHeader title="Équipe" gap={28}
        sub={<>Un <strong style={{ color: "var(--ink)" }}>éditeur</strong> modifie vos pages et vos QR ; un <strong style={{ color: "var(--ink)" }}>administrateur</strong> peut aussi inviter ou retirer des membres.</>} />

      {loading ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--muted)", padding: 40, justifyContent: "center" }}>
          <Loader2 size={18} className="qf-spin" /> Chargement…
          <style>{`.qf-spin{animation:qfspin 1s linear infinite}@keyframes qfspin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : !data ? (
        <div role="alert" style={{ ...card, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", color: "var(--muted)" }}>
          <span>Impossible de charger l&apos;équipe. Vérifiez votre connexion, puis réessayez.</span>
          <button type="button" onClick={() => { setLoading(true); void load() }} className="da-btn-neutral da-btn-neutral--sm">Réessayer</button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Upsell si le plan du propriétaire n'inclut pas l'Équipe */}
          {data.myRole === "owner" && !data.teamEnabled && (
            <div style={{ ...card, borderColor: "color-mix(in srgb, var(--accent) 35%, transparent)" }}>
              <p style={{ color: "var(--ink)", fontSize: 15, fontWeight: 700, margin: "0 0 8px", display: "flex", alignItems: "center", gap: 8 }}>Invitez votre équipe</p>
              <p style={{ color: "var(--muted)", fontSize: 14, margin: "0 0 16px", lineHeight: 1.6 }}>La collaboration en équipe est incluse dans la formule <strong style={{ color: GOLD }}>{PLANS.business.label}</strong> : jusqu'à {PLANS.business.limits.team} personnes, éditeurs ou administrateurs.</p>
              <span className="da-halo-wrap">
                <Link href="/upgrade?reason=team" className="da-btn-primary da-btn-primary--sm">
                  <span>Passer à {PLANS.business.label}</span> <ArrowRight className="da-ic da-ic-arrow" size={15} />
                </Link>
              </span>
            </div>
          )}

          {/* Invitation */}
          {canManage && data.teamEnabled && (
            <form onSubmit={invite} style={card}>
              <p style={{ color: "var(--ink)", fontSize: 14, fontWeight: 700, margin: "0 0 14px" }}>Inviter un membre</p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input type="email" inputMode="email" autoCapitalize="off" required value={email} onChange={e => setEmail(e.target.value)} placeholder="prenom@exemple.fr" aria-label="Adresse e-mail de la personne à inviter"
                  className="ui-input" style={{ flex: "1 1 220px", minWidth: 0, width: "auto" }} />
                <select aria-label="Rôle de la personne invitée" value={role} onChange={e => setRole(e.target.value as "editor" | "admin")}
                  className="ui-select ui-select--ajuste">
                  <option value="editor">Éditeur</option>
                  <option value="admin">Administrateur</option>
                </select>
                <Button type="submit" variant="primary" loading={inviting}>Inviter</Button>
              </div>
            </form>
          )}

          {/* Membres */}
          <div style={card}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, gap: 10, flexWrap: "wrap" }}>
              <p style={{ color: "var(--ink)", fontSize: 14, fontWeight: 700, margin: 0 }}>
                Membres{data.teamLimit ? <span style={{ color: "var(--muted)", fontWeight: 600, marginLeft: 8, fontSize: 13 }}>{data.seatsUsed} sur {data.teamLimit} places</span> : null}
              </p>
              {data.myRole && data.myRole !== "owner" && (
                <button type="button" onClick={leaveTeam} className="da-btn-danger da-btn-danger--sm"><LogOut size={13} /> Quitter l'équipe</button>
              )}
            </div>
            {/* Propriétaire */}
            <div style={rowStyle}>
              <div style={quiStyle}>
                <div style={{ color: "var(--ink)", fontSize: 14, fontWeight: 600 }}>{data.owner.name || data.owner.email || "Propriétaire"}{data.myRole === "owner" ? " · vous" : ""}</div>
                {data.owner.name && <div style={{ color: "var(--muted)", fontSize: 13, overflowWrap: "anywhere" }}>{data.owner.email}</div>}
              </div>
              <RoleBadge role="owner" />
            </div>
            {/* Membres invités */}
            {data.members.map((m, i) => {
              const label = m.profiles?.full_name || m.profiles?.email || "Membre"
              return (
                <div key={m.id} style={{ ...rowStyle, flexWrap: "wrap", ...(i === data.members.length - 1 ? { borderBottom: "none", paddingBottom: 0 } : null) }}>
                  <div style={quiStyle}>
                    <div style={{ color: "var(--ink)", fontSize: 14, fontWeight: 600 }}>{label}</div>
                    {m.profiles?.full_name && <div style={{ color: "var(--muted)", fontSize: 13, overflowWrap: "anywhere" }}>{m.profiles.email}</div>}
                  </div>
                  {canManage && (m.role === "editor" || m.role === "admin") ? (
                    <select aria-label={`Rôle de ${m.profiles?.full_name || m.profiles?.email || "ce membre"}`} value={m.role} onChange={e => changeRole(m.id, e.target.value as "editor" | "admin")}
                      className="ui-select ui-select--ajuste">
                      <option value="editor">Éditeur</option>
                      <option value="admin">Administrateur</option>
                    </select>
                  ) : <RoleBadge role={m.role} />}
                  {canManage && (
                    <button type="button" onClick={() => removeMember(m.id, label)} aria-label={`Retirer ${label}`} className="da-btn-neutral da-btn-neutral--sm" style={{ minHeight: "var(--cible-pouce)" }}><Trash2 size={13} aria-hidden /> Retirer</button>
                  )}
                </div>
              )
            })}
            {data.members.length === 0 && (
              <p style={{ color: "var(--muted)", fontSize: 13, margin: "14px 0 2px" }}>Vous êtes seul pour l'instant. Invitez quelqu'un ci-dessus.</p>
            )}
          </div>

          {/* Invitations en attente */}
          {data.invitations.length > 0 && (
            <div style={card}>
              <p style={{ color: "var(--ink)", fontSize: 14, fontWeight: 700, margin: "0 0 6px" }}>Invitations en attente</p>
              {phraseSiegesMorts(data.invitationsExpirees ?? 0) && (
                <p style={{ color: "var(--muted)", fontSize: 13, margin: "0 0 8px", lineHeight: 1.5 }}>{phraseSiegesMorts(data.invitationsExpirees ?? 0)}</p>
              )}
              {data.invitations.map((inv, i) => {
                const etat = etatInvitation(inv)
                const delai = phraseInvitation(inv)
                return (
                  <div key={inv.id} style={{ ...rowStyle, flexWrap: "wrap", ...(i === data.invitations.length - 1 ? { borderBottom: "none", paddingBottom: 0 } : null) }}>
                    <Mail size={15} color={etat === "expiree" ? "var(--danger)" : "var(--muted)"} />
                    <div style={{ flex: "1 1 200px", minWidth: 0 }}>
                      <div style={{ color: "var(--ink)", fontSize: 14, overflowWrap: "anywhere" }}>{inv.email}</div>
                      <div style={{ color: "var(--muted)", fontSize: 12 }}>
                        Invitation envoyée · {ROLE_LABEL[inv.role]}
                        {delai ? <> · <span style={{ color: COULEUR_ETAT[etat], fontWeight: etat === "active" ? 400 : 600 }}>{delai}</span></> : null}
                      </div>
                    </div>
                    {canManage && etat === "expiree" && (
                      <button type="button" onClick={() => resendInvite(inv)} className="da-btn-neutral da-btn-neutral--sm">
                        <RefreshCw size={13} /> Renvoyer
                      </button>
                    )}
                    {canManage && (
                      <button type="button" onClick={() => cancelInvite(inv.id)} className="da-btn-neutral da-btn-neutral--sm">
                        Retirer l&apos;invitation
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
