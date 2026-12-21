// Le squelette de l'éditeur d'une création (v621, E8) : l'en-tête, puis l'aperçu
// (au format d'une story) et le panneau à onglets — la forme de l'éditeur, pas
// celle de l'accueil. Sur téléphone, les deux colonnes s'empilent.

export default function EditeurLoading() {
  return (
    <div aria-busy="true" aria-label="Chargement de la création" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div className="skeleton" style={{ width: 70, height: 14 }} />
        <div className="skeleton" style={{ width: "min(300px, 75%)", height: 26 }} />
        <div className="skeleton" style={{ width: 140, height: 20, borderRadius: 999 }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: 18, alignItems: "start" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <div className="skeleton" style={{ width: "min(260px, 70vw)", aspectRatio: "9 / 16", borderRadius: 6 }} />
        </div>
        <div className="qd-carte" style={{ padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", gap: 8 }}>
            {[0, 1, 2].map(i => <div key={i} className="skeleton" style={{ flex: 1, height: 40, borderRadius: 10 }} />)}
          </div>
          {[0, 1, 2].map(i => <div key={i} className="skeleton" style={{ height: 56, borderRadius: 10 }} />)}
        </div>
      </div>
    </div>
  )
}
