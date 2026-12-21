// Le squelette du Studio (v621, E8) : à la forme de ce qui arrive — un titre, la
// rangée d'onglets, puis des lignes de créations — au lieu des deux grandes
// cartes du tableau de bord, qui faisaient croire à un autre écran.
// Classe .skeleton = shimmer défini dans globals.css.

export default function StudioLoading() {
  return (
    <div aria-busy="true" aria-label="Chargement du Studio" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div className="skeleton" style={{ width: "min(220px, 60%)", height: 30 }} />
        <div className="skeleton" style={{ width: 170, height: 14 }} />
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {[96, 72, 84, 92].map((w, i) => <div key={i} className="skeleton" style={{ width: w, height: 40, borderRadius: 999 }} />)}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="qd-carte" style={{ padding: 12, display: "flex", gap: 12, alignItems: "center" }}>
            <div className="skeleton" style={{ width: 54, height: 72, borderRadius: 8, flexShrink: 0 }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
              <div className="skeleton" style={{ width: "min(260px, 80%)", height: 16 }} />
              <div className="skeleton" style={{ width: "min(160px, 50%)", height: 12 }} />
            </div>
            <div className="skeleton" style={{ width: 90, height: 36, borderRadius: 10, flexShrink: 0 }} />
          </div>
        ))}
      </div>
    </div>
  )
}
