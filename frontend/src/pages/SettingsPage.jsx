import { useNavigate } from "react-router-dom";

export default function SettingsPage() {
  const navigate = useNavigate();
  return (
    <>
      <section className="page-header">
        <h2>Settings</h2>
        <p className="muted">
          Parametrage de l'experience plateforme: preferences, exports et configuration institution.
        </p>
      </section>

      <section className="card">
        <h3>Configuration</h3>
        <div className="stats-grid">
          <div className="stat-box"><span>Notifications</span><strong>ON</strong></div>
          <div className="stat-box"><span>Export PDF</span><strong>Ready</strong></div>
          <div className="stat-box"><span>Export Excel</span><strong>Ready</strong></div>
          <div className="stat-box"><span>Mode institution</span><strong>Active</strong></div>
        </div>
        <div className="empty-state">
          <div className="empty-title">Panneau de parametrage progressif</div>
          Cette section est structuree pour accueillir preferences utilisateur, alerts et règles d'affichage.
        </div>
        <div className="row">
          <button className="secondary-btn" onClick={() => navigate("/templates")}>
            Gerer templates
          </button>
          <button className="secondary-btn" onClick={() => navigate("/dashboard")}>
            Retour dashboard
          </button>
        </div>
      </section>
    </>
  );
}
