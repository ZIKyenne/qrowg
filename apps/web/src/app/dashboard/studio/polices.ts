// Les polices de l'aperçu du Studio : les MÊMES fichiers que le moteur serveur
// (lib/studio/polices), pour que l'aperçu et le PNG dessinent les mêmes lettres.
// Chargées seulement par les écrans du Studio, à la demande (preload: false).
// Une police par fichier, à SA graisse (lib/studio/typo.ts) : jamais de faux gras.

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
const dmSerif = localFont({ src: "../../../lib/studio/polices/DMSerifDisplay-400.woff", weight: "400", display: "swap", preload: false })
const dmSerifItalique = localFont({ src: "../../../lib/studio/polices/DMSerifDisplay-400i.woff", weight: "400", style: "italic", display: "swap", preload: false })
const anton = localFont({ src: "../../../lib/studio/polices/Anton-400.woff", weight: "400", display: "swap", preload: false })
const archivo = localFont({ src: "../../../lib/studio/polices/ArchivoBlack-400.woff", weight: "400", display: "swap", preload: false })
const caveat = localFont({ src: "../../../lib/studio/polices/Caveat-700.woff", weight: "700", display: "swap", preload: false })
const pacifico = localFont({ src: "../../../lib/studio/polices/Pacifico-400.woff", weight: "400", display: "swap", preload: false })
const spaceMono = localFont({ src: "../../../lib/studio/polices/SpaceMono-700.woff", weight: "700", display: "swap", preload: false })
const dmSansNoir = localFont({ src: "../../../lib/studio/polices/DMSans-900.woff", weight: "900", display: "swap", preload: false })
const cormorantLeger = localFont({ src: "../../../lib/studio/polices/Cormorant-300.woff", weight: "300", display: "swap", preload: false })
const cormorantItalique = localFont({ src: "../../../lib/studio/polices/Cormorant-600i.woff", weight: "600", style: "italic", display: "swap", preload: false })
const unbounded = localFont({ src: "../../../lib/studio/polices/Unbounded-700.woff", weight: "700", display: "swap", preload: false })

export const POLICES_APERCU: PolicesDuRendu = {
  cormorant: cormorant.style.fontFamily,
  dmsans: dmSans.style.fontFamily,
  "dmsans-titre": dmSans.style.fontFamily,
  dmserif: dmSerif.style.fontFamily,
  "dmserif-i": dmSerifItalique.style.fontFamily,
  anton: anton.style.fontFamily,
  archivo: archivo.style.fontFamily,
  caveat: caveat.style.fontFamily,
  pacifico: pacifico.style.fontFamily,
  spacemono: spaceMono.style.fontFamily,
  unbounded: unbounded.style.fontFamily,
  "dmsans-noir": dmSansNoir.style.fontFamily,
  "cormorant-leger": cormorantLeger.style.fontFamily,
  "cormorant-i": cormorantItalique.style.fontFamily,
}
