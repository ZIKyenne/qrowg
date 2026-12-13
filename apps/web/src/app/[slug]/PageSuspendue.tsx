// PageSuspendue — ce que voit le visiteur d'une page suspendue après un
// signalement (vague 2, point 6).
//
// Neutre exprès : ni le titre, ni les couleurs, ni le logo de la page. Une page
// d'hameçonnage se déguise en commerce ou en banque ; reprendre son habillage
// prolongerait la ruse. Aucun JavaScript, aucun bloc chargé.

import { lienDeSignalement } from "@/lib/signalement"

export function PageSuspendue({ reference }: { reference: string }) {
  return (
    <main id="contenu" style={{ minHeight: "100dvh", background: "#080808", color: "#F5F0E8", display: "flex", alignItems: "center", justifyContent: "center", padding: "48px 24px", boxSizing: "border-box", fontFamily: "DM Sans, Arial, sans-serif" }}>
      <div style={{ maxWidth: 440, width: "100%", textAlign: "center" }}>
        <h1 style={{ margin: "0 0 16px", fontSize: 26, lineHeight: 1.25, textWrap: "balance" }}>Contenu suspendu</h1>
        <p style={{ margin: "0 0 24px", fontSize: 16, lineHeight: 1.6, color: "#BDB6A8" }}>
          Cette page a été suspendue après un signalement et elle est en cours d&apos;examen par QRowg.
          Ne saisissez aucune information personnelle ou bancaire sur une page qui vous y invite.
        </p>
        <p style={{ margin: 0, fontSize: 13, color: "#9A927F" }}>
          <a href={lienDeSignalement("page", reference)} style={{ color: "#C9A84C" }}>Ajouter un signalement</a>
        </p>
      </div>
    </main>
  )
}
