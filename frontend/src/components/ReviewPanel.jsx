import { useState } from "react";
import { apiRequest } from "../services/api";

export default function ReviewPanel({ token, fileId }) {
  const [anomalies, setAnomalies] = useState([]);
  const [draft, setDraft] = useState({});
  const [result, setResult] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [includeLlm, setIncludeLlm] = useState(false);
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [error, setError] = useState("");
  const [fieldFilter, setFieldFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("row");

  async function loadAnomalies() {
    if (!fileId) return;
    try {
      const job = await apiRequest(`/api/jobs/${fileId}`, { token });
      const list = job.anomalies || [];
      setAnomalies(list);
      const initialDraft = {};
      list.forEach((item, idx) => {
        const key = `${item.row_index ?? idx}:${item.field}`;
        initialDraft[key] = item.field === "grade" && item.expected === "0-20" ? 20 : "";
      });
      setDraft(initialDraft);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadExplanation() {
    if (!fileId) return;
    setLoadingExplain(true);
    try {
      const data = await apiRequest(
        `/api/jobs/${fileId}/explanation?include_llm=${includeLlm ? "true" : "false"}`,
        { token }
      );
      setExplanation(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingExplain(false);
    }
  }

  function handleDraftChange(key, value) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function suggestedValue(item) {
    if (item.field === "grade" && String(item.expected || "").includes("0-20")) {
      const n = Number(item.value);
      if (!Number.isNaN(n)) return String(Math.max(0, Math.min(20, n)));
      return "20";
    }
    if (item.expected) return String(item.expected).split(" / ")[0];
    return "";
  }

  function applySuggestedFix(item, idx) {
    const rowIndex = item.row_index ?? idx;
    const key = `${rowIndex}:${item.field}`;
    handleDraftChange(key, suggestedValue(item));
  }

  function applyFixAllSimilar(target) {
    const nextDraft = { ...draft };
    anomalies.forEach((item, idx) => {
      const rowIndex = item.row_index ?? idx;
      if (item.field === target.field && String(item.expected || "") === String(target.expected || "")) {
        nextDraft[`${rowIndex}:${item.field}`] = suggestedValue(item);
      }
    });
    setDraft(nextDraft);
  }

  const filteredAnomalies = anomalies
    .filter((item) => (fieldFilter === "all" ? true : item.field === fieldFilter))
    .filter((item) => (severityFilter === "all" ? true : (item.severity || "error") === severityFilter))
    .sort((a, b) => {
      if (sortBy === "field") return String(a.field).localeCompare(String(b.field));
      const rowA = a.row_index ?? 0;
      const rowB = b.row_index ?? 0;
      return rowA - rowB;
    });

  const correctedCount = anomalies.filter((item, idx) => {
    const rowIndex = item.row_index ?? idx;
    const key = `${rowIndex}:${item.field}`;
    return draft[key] !== "" && draft[key] !== undefined;
  }).length;
  const progress = anomalies.length ? Math.round((correctedCount / anomalies.length) * 100) : 0;

  async function applyCorrections() {
    try {
      const corrections = filteredAnomalies.map((item, idx) => {
        const rowIndex = item.row_index ?? idx;
        const key = `${rowIndex}:${item.field}`;
        return {
          row_index: rowIndex,
          field: item.field,
          value: draft[key]
        };
      });
      const filtered = corrections.filter((item) => item.value !== "" && item.value !== undefined);
      const data = await apiRequest("/api/review/apply-corrections", {
        method: "POST",
        token,
        body: {
          file_id: fileId,
          corrections: filtered,
          auto_store: true
        }
      });
      setResult(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="card">
      <div className="row-between">
        <h3>Relecture des anomalies</h3>
        <button onClick={loadAnomalies} disabled={!fileId}>
          Charger anomalies
        </button>
      </div>
      <p className="muted">
        Ecran inspire du cahier: visualiser les anomalies, corriger rapidement, puis valider et stocker.
      </p>
      {!fileId && <div className="alert-info">Selectionne un file_id dans le panneau "Suivi de traitement".</div>}
      {error && <div className="alert-error">{error}</div>}
      {result?.status === "corrected" && (
        <div className="alert-success">
          Corrections appliquees. Statut final: <strong>{result.final_status}</strong>.
        </div>
      )}

      <div className="explain-box">
        <div className="row-between">
          <h4>Pourquoi cette decision ?</h4>
          <div className="row explain-actions">
            <label className="row explain-toggle">
              <input
                type="checkbox"
                checked={includeLlm}
                onChange={(e) => setIncludeLlm(e.target.checked)}
              />
              Inclure explication LLM
            </label>
            <button onClick={loadExplanation} disabled={!fileId || loadingExplain}>
              {loadingExplain ? "Chargement..." : "Charger explication"}
            </button>
          </div>
        </div>
        <p className="muted">
          Trace les etapes: comprehension document, choix schema, validation, corrections et decision finale.
        </p>

        {explanation?.explanation_steps?.length > 0 ? (
          <div className="explain-steps">
            {explanation.explanation_steps.map((step) => (
              <div key={step.step} className="explain-step">
                <div className="explain-step-title">{step.step}</div>
                <div>{step.summary}</div>
                {step.details && Object.keys(step.details).length > 0 && (
                  <div className="muted">
                    {Object.entries(step.details)
                      .slice(0, 3)
                      .map(([key, value]) => `${key}: ${String(value)}`)
                      .join(" | ")}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="muted">Aucune explication chargee pour le moment.</div>
        )}

        {explanation?.llm_explanation && (
          <div className="llm-explanation">
            <strong>Explication LLM</strong>
            <p>{explanation.llm_explanation}</p>
          </div>
        )}
      </div>

      {anomalies.length > 0 && (
        <>
          <div className="review-controls">
            <select value={fieldFilter} onChange={(e) => setFieldFilter(e.target.value)}>
              <option value="all">Tous les champs</option>
              {[...new Set(anomalies.map((a) => a.field))].map((field) => (
                <option key={field} value={field}>
                  {field}
                </option>
              ))}
            </select>
            <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
              <option value="all">Toutes severites</option>
              <option value="error">error</option>
              <option value="warning">warning</option>
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="row">Tri par ligne</option>
              <option value="field">Tri par champ</option>
            </select>
          </div>

          <div className="progress-wrap">
            <div className="muted">
              Progression corrections: {correctedCount}/{anomalies.length}
            </div>
            <div className="progress-bar">
              <div className="progress-value" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="review-table">
            {filteredAnomalies.map((item, idx) => {
            const rowIndex = item.row_index ?? idx;
            const key = `${rowIndex}:${item.field}`;
            return (
              <div key={key} className="review-row">
                <div>
                  <strong>
                    Ligne {rowIndex + 1} - {item.field}
                  </strong>
                  <div className="muted error-line">
                    Probleme: <strong>{String(item.value)}</strong> n'est pas conforme.
                  </div>
                  <div className="muted error-line">
                    Regle: valeur attendue <strong>{item.expected || "a verifier"}</strong>.
                  </div>
                  <div className="muted error-line">
                    Suggestion: <strong>{suggestedValue(item) || "corriger manuellement"}</strong>
                  </div>
                </div>
                <input
                  value={draft[key] ?? ""}
                  onChange={(e) => handleDraftChange(key, e.target.value)}
                  placeholder="Nouvelle valeur"
                />
                <div className="row review-fix-actions">
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => applySuggestedFix(item, idx)}
                  >
                    Corriger cette ligne
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => applyFixAllSimilar(item)}
                  >
                    Corriger erreurs similaires
                  </button>
                </div>
              </div>
            );
            })}
          </div>
        </>
      )}

      {fileId && anomalies.length === 0 && !error && (
        <div className="empty-state">
          <div className="empty-title">Aucune anomalie chargee</div>
          Clique sur "Charger anomalies" pour recuperer les anomalies du job selectionne.
        </div>
      )}

      <button onClick={applyCorrections} disabled={!fileId || anomalies.length === 0}>
        Valider les corrections
      </button>
      {result && (
        <div className="alert-info">
          Reference: <strong>{result.file_id}</strong> | anomalies restantes:{" "}
          <strong>{result.anomalies_remaining}</strong>.
        </div>
      )}
    </section>
  );
}
