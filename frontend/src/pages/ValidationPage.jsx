import { useEffect, useMemo, useState } from "react";
import JobsPanel from "../components/JobsPanel";
import ReviewPanel from "../components/ReviewPanel";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function ValidationPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [fileId, setFileId] = useState("");
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadQueue() {
      try {
        const data = await apiRequest("/api/jobs?limit=100", { token });
        setJobs(data || []);
        setError("");
      } catch (err) {
        setError(err.message);
      }
    }
    loadQueue();
  }, [token]);

  const reviewQueue = useMemo(
    () =>
      jobs
        .filter((job) => (job.status || "").toLowerCase() === "needs_review")
        .sort((a, b) => (b.anomalies_detected || 0) - (a.anomalies_detected || 0)),
    [jobs]
  );
  const totalReviewed = jobs.filter((job) => (job.status || "").toLowerCase() !== "needs_review").length;
  const completion = jobs.length ? Math.round((totalReviewed / jobs.length) * 100) : 0;

  return (
    <>
      <section className="page-header">
        <h2>Validation</h2>
        <p className="muted">
          Centre de correction pour les points a verifier. Selectionne un traitement puis applique les corrections.
        </p>
      </section>
      <section className="card">
        <div className="row-between">
          <strong>Progression de resolution</strong>
          <span className="muted">{completion}% des traitements hors file critique</span>
        </div>
        <div className="progress-bar"><div className="progress-value" style={{ width: `${completion}%` }} /></div>
        <div className="row">
          <button className="secondary-btn" onClick={() => navigate("/pipelines")}>
            Retour cockpit pipelines
          </button>
        </div>
      </section>
      <section className="card">
        <div className="row-between">
          <h3>File prioritaire</h3>
          <div className="muted">Tri: plus de points a verifier en premier</div>
        </div>
        {error && <div className="alert-error">{error}</div>}
        {reviewQueue.length === 0 ? (
          <div className="empty-state">
            <div className="empty-title">Aucun traitement en attente</div>
            La file de validation est vide pour le moment.
          </div>
        ) : (
          <div className="validation-queue">
            {reviewQueue.slice(0, 8).map((job) => (
              <button key={job.id} className="queue-item" onClick={() => setFileId(job.id)}>
                <strong>{job.filename}</strong>
                <div className="muted">
                  {job.institution} | Points a verifier: {job.anomalies_detected}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
      <div className="grid">
        <JobsPanel token={token} fileId={fileId} setFileId={setFileId} />
        <ReviewPanel token={token} fileId={fileId} />
      </div>
    </>
  );
}
