import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function DashboardPage() {
  const { token, profile } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [explanation, setExplanation] = useState(null);
  const [includeLlm, setIncludeLlm] = useState(false);
  const [explainError, setExplainError] = useState("");
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const canUpload = ["admin", "dean", "professor", "data_officer"].includes(profile.role);

  function statusClass(status) {
    const s = (status || "").toLowerCase();
    if (s === "stored") return "status-done";
    if (s === "needs_review") return "status-review";
    if (s === "failed") return "status-failed";
    if (s === "processing" || s === "queued") return "status-progress";
    return "status-neutral";
  }

  useEffect(() => {
    async function load() {
      try {
        const [ops, list] = await Promise.all([
          apiRequest("/api/ops/summary", { token }),
          apiRequest("/api/jobs?limit=8", { token })
        ]);
        setSummary(ops);
        setJobs(list);
      } catch {
        const list = await apiRequest("/api/jobs?limit=8", { token });
        setJobs(list);
      }
    }
    load();
  }, [token]);

  async function loadExplanation(jobId) {
    if (!jobId) return;
    setSelectedJobId(jobId);
    setLoadingExplanation(true);
    try {
      const data = await apiRequest(
        `/api/jobs/${jobId}/explanation?include_llm=${includeLlm ? "true" : "false"}`,
        { token }
      );
      setExplanation(data);
      setExplainError("");
    } catch (err) {
      setExplainError(err.message);
    } finally {
      setLoadingExplanation(false);
    }
  }

  return (
    <>
      <section className="card">
        <h2>Dashboard {profile.role === "admin" ? "Administrateur UCAR" : "Etablissement"}</h2>
        <p className="muted">Vue rapide des traitements et anomalies pour orienter l'action.</p>
        <div className="stats-grid">
          <div className="stat-box">
            <span>Total jobs</span>
            <strong>{summary?.total_jobs ?? jobs.length}</strong>
          </div>
          <div className="stat-box">
            <span>En cours</span>
            <strong>{summary?.processing ?? 0}</strong>
          </div>
          <div className="stat-box">
            <span>A corriger</span>
            <strong>{summary?.needs_review ?? jobs.filter((j) => j.status === "needs_review").length}</strong>
          </div>
          <div className="stat-box">
            <span>Stockes</span>
            <strong>{summary?.stored ?? jobs.filter((j) => j.status === "stored").length}</strong>
          </div>
        </div>
        <div className="row">
          {canUpload ? (
            <button onClick={() => navigate("/upload")}>Nouvel upload</button>
          ) : (
            <button className="secondary-btn" onClick={() => navigate("/pipelines")}>
              Suivre les traitements
            </button>
          )}
          <button onClick={() => navigate("/validation")}>Ouvrir validation</button>
          <button className="secondary-btn" onClick={() => navigate("/pipelines")}>
            Voir pipelines
          </button>
        </div>
      </section>

      <section className="card">
        <h3>Derniers uploads</h3>
        {jobs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-title">Aucun upload recent</div>
            Commence par un nouvel upload pour alimenter le pipeline ETL.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fichier</th>
                  <th>Institution</th>
                  <th>Statut</th>
                  <th>Points a verifier</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>{job.filename}</td>
                    <td>{job.institution}</td>
                    <td>
                      <span className={`status-pill ${statusClass(job.status)}`}>{job.status}</span>
                    </td>
                    <td>{job.anomalies_detected}</td>
                    <td>
                      <div className="row">
                        <button onClick={() => loadExplanation(job.id)}>
                          {selectedJobId === job.id && loadingExplanation ? "Chargement..." : "Voir"}
                        </button>
                        <button className="secondary-btn" onClick={() => navigate(`/pipelines/${job.id}`)}>
                          Detail
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="explain-box">
          <div className="row-between">
            <h4>Explication du job selectionne</h4>
            <label className="row explain-toggle">
              <input
                type="checkbox"
                checked={includeLlm}
                onChange={(e) => setIncludeLlm(e.target.checked)}
              />
              Inclure explication LLM
            </label>
          </div>
          {explainError && <div className="alert-error">{explainError}</div>}
          {!explanation ? (
            <div className="muted">Selectionne un job puis clique sur "Pourquoi cette decision ?".</div>
          ) : (
            <>
              <div className="muted">
                Reference: <strong>{explanation.file_id}</strong> | statut: <strong>{explanation.status}</strong>
              </div>
              <div className="explain-steps">
                {explanation.explanation_steps.map((step) => (
                  <div key={step.step} className="explain-step">
                    <div className="explain-step-title">{step.step}</div>
                    <div>{step.summary}</div>
                  </div>
                ))}
              </div>
              {explanation.llm_explanation && (
                <div className="llm-explanation">
                  <strong>Explication LLM</strong>
                  <p>{explanation.llm_explanation}</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
