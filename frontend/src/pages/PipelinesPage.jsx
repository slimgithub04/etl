import { useEffect, useState } from "react";
import JobsPanel from "../components/JobsPanel";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function PipelinesPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [fileId, setFileId] = useState("");
  const [summary, setSummary] = useState({ queued: 0, processing: 0, needs_review: 0, stored: 0 });

  useEffect(() => {
    async function loadSummary() {
      try {
        const jobs = await apiRequest("/api/jobs?limit=100", { token });
        setSummary({
          queued: jobs.filter((j) => j.status === "queued").length,
          processing: jobs.filter((j) => j.status === "processing").length,
          needs_review: jobs.filter((j) => j.status === "needs_review").length,
          stored: jobs.filter((j) => j.status === "stored").length,
        });
      } catch {
        // non-blocking on cockpit
      }
    }
    loadSummary();
  }, [token]);

  return (
    <>
      <section className="page-header">
        <h2>Pipelines</h2>
        <p className="muted">
          Cockpit operationnel des traitements. Ouvre une reference pour suivre le flux Upload → Validation.
        </p>
      </section>
      <section className="card">
        <div className="stats-grid">
          <div className="stat-box"><span>En file</span><strong>{summary.queued}</strong></div>
          <div className="stat-box"><span>En cours</span><strong>{summary.processing}</strong></div>
          <div className="stat-box"><span>A verifier</span><strong>{summary.needs_review}</strong></div>
          <div className="stat-box"><span>Finalises</span><strong>{summary.stored}</strong></div>
        </div>
        <div className="row">
          <button onClick={() => navigate("/upload")}>Nouveau depot</button>
          <button className="secondary-btn" onClick={() => navigate("/validation")}>
            Ouvrir validation prioritaire
          </button>
        </div>
      </section>
      <section className="card">
        <div className="row-between">
          <div>
            <strong>Etape suivante recommandee</strong>
            <div className="muted">
              Selectionne un traitement en statut <code>needs_review</code>, ouvre "Voir", puis applique les corrections sures.
            </div>
          </div>
        </div>
      </section>
      <JobsPanel token={token} fileId={fileId} setFileId={setFileId} />
    </>
  );
}
