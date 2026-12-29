// Modèle pur du bloc `download_file`. href jugé par destinationUtile (sécurisé). Aucun React.
import { destinationUtile } from "../../types"
import type { CtaLink } from "./ctaLink"

export type DownloadFileViewModel = { icon: string; label: string; typeDoc: string; link: CtaLink }
export function downloadFileViewModel(content: Record<string, any> | null | undefined): DownloadFileViewModel {
  const c = content || {}
  const url = typeof c.url === "string" ? c.url.trim() : ""
  const href = destinationUtile(url)
  return {
    icon: typeof c.icon === "string" ? c.icon.trim() : "", // v981 : plus d'émoji d'office, la vue pose une icône de trait
    label: c.label || "Télécharger",
    typeDoc: typeof c.type_doc === "string" ? c.type_doc : "",
    link: { href, external: true, trackTarget: "download", visible: href != null },
  }
}
