// Pictogrammes des réseaux courants, dessinés au trait (26 déc.).
//
// La page publique montrait « 📷 Instagram », « 👥 Facebook » : un émoji change
// de dessin d'un téléphone à l'autre et ne ressemble pas au réseau. Ici, un
// trait simple, de la couleur du texte de la page — les couleurs de marque
// (TikTok ivoire, Snapchat jaune) disparaissaient sur un thème clair. Un réseau
// sans dessin garde son émoji.
import type { ReactNode } from "react"

const DESSINS: Record<string, ReactNode> = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" /></>,
  facebook: <path d="M14.5 21v-7.5H17l.4-3H14.5V8.7c0-.9.3-1.5 1.5-1.5h1.6V4.6A20 20 0 0 0 15.3 4.5c-2.3 0-3.8 1.4-3.8 3.9v2.1H9v3h2.5V21" />,
  tiktok: <><path d="M13.5 3.5v11a3.5 3.5 0 1 1-3.5-3.5" /><path d="M13.5 3.5c.4 2.4 2.3 4.3 4.8 4.6" /></>,
  youtube: <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10.2 9.3v5.4l4.6-2.7z" fill="currentColor" stroke="none" /></>,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10.5v6" /><circle cx="8" cy="7.6" r="0.9" fill="currentColor" stroke="none" /><path d="M12 16.5v-6M12 13.2a2.5 2.5 0 0 1 5 0v3.3" /></>,
  twitter: <path d="M4.5 4.5l15 15M19.5 4.5l-15 15" />,
  whatsapp: <><path d="M4 20.5l1.4-4.2a8.5 8.5 0 1 1 3.1 2.9z" /><path d="M9.2 8.6c.2 2.9 3 5.8 6.1 6.1l.9-1.6-1.9-1-1 .9c-.9-.4-1.9-1.4-2.3-2.3l.9-1-1-1.9z" fill="currentColor" stroke="none" /></>,
  website: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  email: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.8 6.8L12 13l8.2-6.2" /></>,
  phone: <path d="M5.2 3.8h3.6l1.8 4.6-2.3 1.4a11 11 0 0 0 5.9 5.9l1.4-2.3 4.6 1.8v3.6a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 3.2 5.9a2 2 0 0 1 2-2.1z" />,
}

/** Le dessin du réseau s'il en a un, sinon son émoji d'origine. */
export function PictoReseau({ cle, emoji, taille }: { cle: string; emoji: string; taille: number }) {
  const d = DESSINS[cle]
  if (!d) return <span aria-hidden style={{ fontSize: taille, lineHeight: 1 }}>{emoji}</span>
  return (
    <svg aria-hidden width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flexShrink: 0 }}>{d}</svg>
  )
}
