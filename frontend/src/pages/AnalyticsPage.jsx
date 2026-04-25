import { useNavigate } from "react-router-dom";

export default function AnalyticsPage() {
  const navigate = useNavigate();
  return (
    <>
      <section className="page-header">
        <h2>Analytics</h2>
        <p className="muted">
          Vue decisionnelle pour presidents et doyens: tendances, qualite des donnees et anomalies institutionnelles.
        </p>
      </section>

      <section className="card">
        <h3>Insights operationnels</h3>
        <div className="stats-grid">
          <div className="stat-box"><span>Tendance anomalies</span><strong>+12%</strong></div>
          <div className="stat-box"><span>Institutions suivies</span><strong>33</strong></div>
          <div className="stat-box"><span>Traitements monitorés</span><strong>100</strong></div>
          <div className="stat-box"><span>Alertes critiques</span><strong>0</strong></div>
        </div>
        <div className="empty-state">
          <div className="empty-title">Vue analytique enrichie en cours</div>
          Cette section affichera prochainement les tendances réelles depuis la base consolidée.
        </div>
        <div className="row">
          <button className="secondary-btn" onClick={() => navigate("/pipelines")}>
            Explorer les pipelines
          </button>
          <button className="secondary-btn" onClick={() => navigate("/validation")}>
            Voir les points a verifier
          </button>
        </div>
      </section>
    </>
  );
}
