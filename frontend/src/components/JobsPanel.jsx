import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function JobsPanel({ token, fileId, setFileId }) {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [jobDetail, setJobDetail] = useState(null);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  async function loadJobs() {
    try {
      const data = await apiRequest("/api/jobs?limit=20", { token });
      setJobs(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadJobDetail() {
    if (!fileId) return;
    try {
      const data = await apiRequest(`/api/jobs/${fileId}`, { token });
      setJobDetail(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  function statusClass(status) {
    const s = (status || "").toLowerCase();
    if (s === "stored") return "status-done";
    if (s === "needs_review") return "status-review";
    if (s === "failed") return "status-failed";
    if (s === "processing" || s === "queued") return "status-progress";
    return "status-neutral";
  }

  function pipelineFromJob(job) {
    const stage = String(job.processing_stage || "").toLowerCase();
    const status = String(job.status || "").toLowerCase();
    const doneUpload = true;
    const doneParsing =
      stage.includes("valid") || stage.includes("review") || stage.includes("store") || status === "stored";
    const doneValidation = stage.includes("review") || stage.includes("store") || status === "stored";
    const doneStorage = status === "stored";
    return [
      { label: "U", done: doneUpload },
      { label: "P", done: doneParsing },
      { label: "V", done: doneValidation },
      { label: "S", done: doneStorage },
    ];
  }

  const filteredJobs = useMemo(
    () =>
      jobs.filter((job) =>
        statusFilter === "all" ? true : (job.status || "").toLowerCase() === statusFilter
      ),
    [jobs, statusFilter]
  );

  return (
    <section className="card">
      <h3>Suivi de traitement</h3>
      <p className="muted">Consulte les traitements recents, puis ouvre une reference pour continuer.</p>
      <div className="row jobs-controls">
        <button onClick={loadJobs}>Actualiser</button>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">Tous les statuts</option>
          <option value="queued">queued</option>
          <option value="processing">processing</option>
          <option value="needs_review">needs_review</option>
          <option value="validated">validated</option>
          <option value="stored">stored</option>
          <option value="failed">failed</option>
        </select>
      </div>
      <input value={fileId} onChange={(e) => setFileId(e.target.value)} placeholder="Reference traitement (UUID)" />
      <button onClick={loadJobDetail}>Ouvrir la reference</button>
      {error && <div className="alert-error">{error}</div>}

      {filteredJobs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-title">Aucun traitement charge</div>
          Clique sur "Actualiser la liste" pour voir les derniers traitements.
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
                <th>Pipeline</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.map((job) => (
                <tr key={job.id}>
                  <td>{job.filename}</td>
                  <td>{job.institution}</td>
                  <td>
                    <span className={`status-pill ${statusClass(job.status)}`}>{job.status}</span>
                  </td>
                  <td>{job.anomalies_detected}</td>
                  <td>
                    <div className="mini-pipeline" title="Upload, Parsing, Validation, Storage">
                      {pipelineFromJob(job).map((step) => (
                        <span key={step.label} className={`mini-pipeline-step ${step.done ? "is-done" : ""}`}>
                          {step.label}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="row">
                      <button onClick={() => setFileId(job.id)}>Selectionner</button>
                      <button className="secondary-btn" onClick={() => navigate(`/pipelines/${job.id}`)}>
                        Voir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {jobDetail && (
        <div className="alert-info">
          Traitement ouvert: <strong>{jobDetail.id}</strong>. Statut actuel: <strong>{jobDetail.status}</strong>. Etape:{" "}
          <strong>{jobDetail.processing_stage}</strong>.
        </div>
      )}
    </section>
  );
}
