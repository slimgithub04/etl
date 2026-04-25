import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

function buildSafeCorrections(job) {
  const rows = job?.extracted_payload || [];
  const anomalies = job?.anomalies || [];
  const corrections = [];
  for (const item of anomalies) {
    const rowIndex = item.row_index;
    if (typeof rowIndex !== "number") continue;
    if (item.field === "grade" && item.expected?.includes("0-20")) {
      const current = Number(rows[rowIndex]?.grade);
      if (!Number.isNaN(current)) {
        const capped = Math.max(0, Math.min(20, current));
        if (capped !== current) {
          corrections.push({ row_index: rowIndex, field: "grade", value: capped });
        }
      }
    }
  }
  return corrections;
}

export default function JobDetailPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadAll() {
    if (!jobId) return;
    setLoading(true);
    try {
      const [jobData, explainData, schemaData] = await Promise.all([
        apiRequest(`/api/jobs/${jobId}`, { token }),
        apiRequest(`/api/jobs/${jobId}/explanation`, { token }),
        apiRequest(`/api/schema/suggestions/${jobId}`, { token }),
      ]);
      setJob(jobData);
      setExplanation(explainData);
      setSuggestions(schemaData.suggestions || []);
      setError("");
    } catch (err) {
      setError(err.message);
      setSuccess("");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [jobId]); // eslint-disable-line react-hooks/exhaustive-deps

  const safeCorrections = useMemo(() => buildSafeCorrections(job), [job]);

  async function applySafeCorrections() {
    if (!jobId || safeCorrections.length === 0) return;
    try {
      await apiRequest("/api/review/apply-corrections", {
        method: "POST",
        token,
        body: { file_id: jobId, corrections: safeCorrections, auto_store: true },
      });
      setSuccess(`Corrections sures appliquees: ${safeCorrections.length}`);
      setError("");
      await loadAll();
    } catch (err) {
      setError(err.message);
      setSuccess("");
    }
  }

  const steps = ["upload", "parse", "validate", "store"];
  const stage = (job?.processing_stage || "").toLowerCase();
  const currentStepIdx =
    stage.includes("store") ? 3 : stage.includes("valid") || stage.includes("review") ? 2 : stage.includes("ocr") || stage.includes("parse") ? 1 : 0;

  const tableHeaders = Object.keys((job?.extracted_payload || [])[0] || {});

  return (
    <>
      <section className="page-header">
        <h2>Detail traitement</h2>
        <p className="muted">Reference: {jobId}</p>
        <div className="row">
          <button className="secondary-btn" onClick={() => navigate("/pipelines")}>
            Retour pipelines
          </button>
          <button className="secondary-btn" onClick={() => navigate("/validation")}>
            Ouvrir validation
          </button>
        </div>
      </section>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <section className="card">
        <h3>Progression pipeline</h3>
        <p className="muted">Parcours utilisateur: Upload → Process → Review → Fix → Confirm</p>
        <div className="pipeline-steps">
          {steps.map((step, idx) => (
            <div key={step} className={`pipeline-step ${idx <= currentStepIdx ? "is-done" : ""}`}>
              <div className="pipeline-dot" />
              <span>{step}</span>
            </div>
          ))}
        </div>
        {job && (
          <div className="muted">
            Statut: <strong>{job.status}</strong> | Etape: <strong>{job.processing_stage}</strong>
          </div>
        )}
      </section>

      <div className="grid">
        <section className="card">
          <h3>Donnees extraites</h3>
          {loading ? (
            <div className="muted">Chargement...</div>
          ) : (job?.extracted_payload || []).length === 0 ? (
            <div className="empty-state">
              <div className="empty-title">Aucune donnee extraite</div>
              Le traitement ne contient pas encore de payload exploitable.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    {tableHeaders.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(job.extracted_payload || []).slice(0, 25).map((row, idx) => (
                    <tr key={idx}>
                      {tableHeaders.map((h) => {
                        const hasError = (job.anomalies || []).some(
                          (a) => a.row_index === idx && a.field === h
                        );
                        return (
                          <td key={`${idx}-${h}`} className={hasError ? "cell-error" : ""}>
                            {String(row[h] ?? "")}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <h3>Assistant metier</h3>
          {explanation?.explanation_steps?.map((step) => (
            <div key={step.step} className="assist-item">
              <strong>{step.step}</strong>
              <div className="muted">{step.summary}</div>
            </div>
          ))}

          <h4>Suggestions schema</h4>
          {(suggestions || []).slice(0, 8).map((item, idx) => (
            <div key={idx} className="assist-item">
              <strong>{item.source_field}</strong> → {item.suggested_field || "A verifier"}
              <div className="muted">{item.reason}</div>
            </div>
          ))}

          <button onClick={applySafeCorrections} disabled={safeCorrections.length === 0}>
            Appliquer corrections sures ({safeCorrections.length})
          </button>
        </section>
      </div>
    </>
  );
}
