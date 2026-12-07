// Les polices de l'aperçu du Studio : les MÊMES fichiers que le moteur serveur
// (lib/studio/polices), pour que l'aperçu et le PNG dessinent les mêmes lettres.
// Chargées seulement par les écrans du Studio.

import localFont from "next/font/local"
import type { PolicesDuRendu } from "@/lib/studio/RenduScene"

const cormorant = localFont({ src: "../../../lib/studio/polices/Cormorant-600.woff", weight: "600", display: "swap", preload: false })
const dmSans = localFont({
  src: [
    { path: "../../../lib/studio/polices/DMSans-400.woff", weight: "400" },
    { path: "../../../lib/studio/polices/DMSans-600.woff", weight: "600" },
  ],
  display: "swap",
  preload: false,
})

export const POLICES_APERCU: PolicesDuRendu = {
  titreSerif: cormorant.style.fontFamily,
  titreSans: dmSans.style.fontFamily,
  corps: dmSans.style.fontFamily,
}
