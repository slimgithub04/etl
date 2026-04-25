import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, FileSearch, Send, UploadCloud } from "lucide-react";
import { apiRequest } from "../services/api";

export default function UploadPanel({ token, institution, onNewJob }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [templates, setTemplates] = useState([]);
  const [templatesLoaded, setTemplatesLoaded] = useState(false);
  const [uploadMode, setUploadMode] = useState("single");
  const [documentType, setDocumentType] = useState("");
  const [useAutoDetect, setUseAutoDetect] = useState(true);
  const [file, setFile] = useState(null);
  const [batchFiles, setBatchFiles] = useState([]);
  const [result, setResult] = useState(null);
  const [liveJob, setLiveJob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadTemplates() {
    if (templatesLoaded) return;
    try {
      const data = await apiRequest(`/api/templates?institution=${encodeURIComponent(institution)}`, { token });
      setTemplates(data);
      setTemplatesLoaded(true);
      if (!documentType && data.length > 0) {
        setDocumentType(data[0].document_type);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  function nextStep() {
    setError("");
    if (step === 2) {
      if (uploadMode === "single" && !file) {
        setError("Ajoute un fichier pour passer a l'etape de confirmation.");
        return;
      }
      if (uploadMode === "batch" && batchFiles.length === 0) {
        setError("Ajoute au moins un fichier pour lancer un upload batch.");
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
  }

  function prevStep() {
    setError("");
    setStep((s) => Math.max(1, s - 1));
  }

  async function handleUpload() {
    if (uploadMode === "single" && !file) return;
    if (uploadMode === "batch" && batchFiles.length === 0) return;
    if (!useAutoDetect && !documentType) {
      setError("Selectionne un type si l'auto-detection est desactivee.");
      return;
    }
    setLoading(true);
    setError("");
    const form = new FormData();
    form.append("institution", institution);
    if (!useAutoDetect && documentType) {
      form.append("document_type", documentType);
    }
    form.append("auto_store", "true");
    try {
      if (uploadMode === "single") {
        form.append("file", file);
      } else {
        batchFiles.forEach((item) => form.append("files", item));
      }

      const endpoint = uploadMode === "single" ? "/api/upload-async" : "/api/upload-batch";
      const data = await apiRequest(endpoint, {
        method: "POST",
        token,
        body: form,
        isForm: true
      });
      setResult(data);
      setLiveJob(null);
      if (uploadMode === "single") {
        onNewJob?.(data.file_id);
      } else if (data.jobs?.length) {
        onNewJob?.(data.jobs[0].file_id);
      }
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const selectedTemplate = templates.find((tpl) => tpl.document_type === documentType);
  const trackedJobId = uploadMode === "single" ? result?.file_id : null;

  useEffect(() => {
    if (!trackedJobId) return undefined;
    let cancelled = false;

    async function refreshJob() {
      try {
        const job = await apiRequest(`/api/jobs/${trackedJobId}`, { token });
        if (!cancelled) setLiveJob(job);
      } catch {
        // keep silent: main upload result is still displayed
      }
    }

    refreshJob();
    const intervalId = setInterval(refreshJob, 2500);
    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [trackedJobId, token]);

  const timelineItems = useMemo(() => {
    const status = (liveJob?.status || "").toLowerCase();
    const stage = (liveJob?.processing_stage || "").toLowerCase();
    const uploadDone = Boolean(result?.status === "queued");
    const parsingDone = stage.includes("validation") || stage.includes("valid") || stage.includes("review") || stage.includes("stored") || status === "failed";
    const validationDone = stage.includes("valid") || stage.includes("review") || stage.includes("stored") || status === "failed";
    const storageDone = status === "stored";

    const current =
      status === "failed"
        ? "validation"
        : storageDone
          ? "storage"
          : validationDone
            ? "validation"
            : parsingDone
              ? "parsing"
              : uploadDone
                ? "upload"
                : "upload";

    return [
      { key: "upload", label: "Upload", done: uploadDone, current: current === "upload" },
      { key: "parsing", label: "Parsing", done: parsingDone, current: current === "parsing" },
      { key: "validation", label: "Validation", done: validationDone, current: current === "validation" },
      { key: "storage", label: "Storage", done: storageDone, current: current === "storage" },
    ];
  }, [liveJob, result]);

  const recommendation = useMemo(() => {
    if (uploadMode === "batch" && result?.status === "queued") {
      return { label: "Ouvrir Pipelines", to: "/pipelines", reason: "Suivre les traitements en lot." };
    }
    const status = (liveJob?.status || "").toLowerCase();
    if (status === "needs_review") {
      return { label: "Ouvrir Validation", to: "/validation", reason: "Des points a verifier ont ete detectes." };
    }
    if (status === "stored" || status === "validated" || status === "processing" || status === "queued") {
      return { label: "Ouvrir Pipelines", to: "/pipelines", reason: "Le traitement est en cours ou termine." };
    }
    if (result?.status === "queued") {
      return { label: "Ouvrir Pipelines", to: "/pipelines", reason: "Le traitement vient d'etre lance." };
    }
    return null;
  }, [liveJob, result, uploadMode]);

  return (
    <section className="card upload-card">
      <div className="row-between">
        <h3>Assistant d'upload</h3>
        <span className="chip upload-chip">3 etapes</span>
      </div>
      <p className="muted upload-subtitle">
        Interface simplifiee pour equipes administratives: une action claire a chaque etape.
      </p>
      <div className="wizard-steps">
        <div className={`wizard-step ${step === 1 ? "is-active" : ""} ${step > 1 ? "is-complete" : ""}`}>
          <span className="step-head"><FileSearch size={16} /> 1. Detection</span>
          <span className="step-sub">Auto + confirmation</span>
        </div>
        <div className={`wizard-step ${step === 2 ? "is-active" : ""} ${step > 2 ? "is-complete" : ""}`}>
          <span className="step-head"><UploadCloud size={16} /> 2. Fichier</span>
          <span className="step-sub">Depot document</span>
        </div>
        <div className={`wizard-step ${step === 3 ? "is-active" : ""}`}>
          <span className="step-head"><Send size={16} /> 3. Confirmation</span>
          <span className="step-sub">Lancement ETL</span>
        </div>
      </div>

      {step === 1 && (
        <div className="upload-step-block">
          <p className="muted">
            Le systeme detecte automatiquement le type de document. Tu peux forcer un type si necessaire.
          </p>
          <div className="mode-toggle">
            <button
              className={`toggle-btn ${uploadMode === "single" ? "is-selected" : ""}`}
              onClick={() => setUploadMode("single")}
              type="button"
            >
              Import unique
            </button>
            <button
              className={`toggle-btn ${uploadMode === "batch" ? "is-selected" : ""}`}
              onClick={() => setUploadMode("batch")}
              type="button"
            >
              Import en lot
            </button>
          </div>
          <div className="detect-box">
            <label className="row field-toggle">
              <input
                type="checkbox"
                checked={useAutoDetect}
                onChange={(e) => setUseAutoDetect(e.target.checked)}
              />
              Auto-detection du type (recommande)
            </label>
            <div className="muted">
              Institution detectee: <strong>{institution}</strong>
            </div>
          </div>
          <button onClick={loadTemplates} className="secondary-btn">
            Charger les templates ({institution})
          </button>
          {!useAutoDetect && (
            <div className="template-grid">
              {(templates.length ? templates : [{ document_type: "grades" }, { document_type: "budget" }]).map(
                (tpl) => (
                  <button
                    key={tpl.document_type}
                    className={`template-choice ${documentType === tpl.document_type ? "is-selected" : ""}`}
                    onClick={() => setDocumentType(tpl.document_type)}
                  >
                    <strong className="template-title">{tpl.document_type}</strong>
                    <span className="muted template-caption">
                      {tpl.source ? `source: ${tpl.source}` : "template par defaut"}
                    </span>
                  </button>
                )
              )}
            </div>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="upload-step-block">
          <p className="muted">
            Type document: <strong>{useAutoDetect ? "Auto-detection active" : documentType || "-"}</strong>.{" "}
            {uploadMode === "single"
              ? "Ajoute le fichier correspondant a ce format."
              : "Ajoute plusieurs fichiers pour un traitement en lot."}
          </p>
          <label className="dropzone">
            <input
              type="file"
              multiple={uploadMode === "batch"}
              onChange={(e) => {
                if (uploadMode === "single") {
                  setFile(e.target.files?.[0] || null);
                } else {
                  setBatchFiles(Array.from(e.target.files || []));
                }
              }}
            />
            {uploadMode === "single" ? (
              file ? (
                <div>
                  <strong>{file.name}</strong>
                  <div className="muted">{Math.round(file.size / 1024)} KB</div>
                </div>
              ) : (
                <div>
                  <strong>Glisser-deposer ou choisir un fichier</strong>
                  <div className="muted">Le workflow est optimise pour les equipes administratives UCAR.</div>
                </div>
              )
            ) : batchFiles.length > 0 ? (
              <div>
                <strong>{batchFiles.length} fichiers selectionnes</strong>
                <div className="muted">
                  {batchFiles.slice(0, 4).map((item) => item.name).join(", ")}
                  {batchFiles.length > 4 ? " ..." : ""}
                </div>
              </div>
            ) : (
              <div>
                <strong>Glisser-deposer ou choisir plusieurs fichiers</strong>
                <div className="muted">Upload batch pour traitements volumineux UCAR.</div>
              </div>
            )}
          </label>
        </div>
      )}

      {step === 3 && (
        <div className="confirm-box">
          <h4>Verification avant envoi</h4>
          <ul>
            <li>Institution: {institution}</li>
            <li>Mode: {uploadMode === "single" ? "single" : "batch"}</li>
            <li>Type de document: {useAutoDetect ? "auto-detecte apres upload" : documentType || "-"}</li>
            <li>
              {uploadMode === "single"
                ? `Fichier: ${file?.name || "-"}`
                : `Fichiers: ${batchFiles.length > 0 ? batchFiles.map((item) => item.name).join(", ") : "-"}`}
            </li>
            <li>
              Champs attendus:{" "}
              {selectedTemplate?.fields?.map((f) => f.name).join(", ") || "non disponibles (template non charge)"}
            </li>
          </ul>
          <button
            onClick={handleUpload}
            disabled={
              loading || (!useAutoDetect && !documentType) || (uploadMode === "single" ? !file : batchFiles.length === 0)
            }
            className="primary-cta"
          >
            {loading ? "Envoi en cours..." : "Confirmer et lancer le traitement"}
          </button>
        </div>
      )}

      <div className="wizard-actions">
        <button onClick={prevStep} disabled={step === 1 || loading} className="secondary-btn">
          Retour
        </button>
        <button onClick={nextStep} disabled={step === 3 || loading}>
          Continuer
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {result?.status === "queued" && uploadMode === "single" && (
        <div className="alert-success">
          Upload lance avec succes. Reference: <strong>{result.file_id}</strong>. Tu peux suivre le traitement dans
          "Pipelines".
        </div>
      )}
      {result?.status === "queued" && uploadMode === "batch" && (
        <div className="alert-success">
          Batch lance avec succes. Jobs en file: <strong>{result.queued_count}</strong>.
        </div>
      )}
      {result?.status === "queued" && uploadMode === "batch" && Array.isArray(result.jobs) && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Fichier</th>
                <th>Etape</th>
              </tr>
            </thead>
            <tbody>
              {result.jobs.map((job) => (
                <tr key={job.file_id}>
                  <td>{job.file_id}</td>
                  <td>{job.filename}</td>
                  <td>{job.processing_stage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {result?.status === "queued" && (
        <div className="live-timeline-card">
          <div className="row-between">
            <h4>Progression en direct</h4>
            <span className="muted">
              {liveJob ? `statut: ${liveJob.status}` : "initialisation..."}
            </span>
          </div>
          <div className="live-timeline">
            {timelineItems.map((item) => (
              <div
                key={item.key}
                className={`live-step ${item.done ? "is-done" : ""} ${item.current && !item.done ? "is-current" : ""}`}
              >
                <div className="live-dot">{item.done ? <CheckCircle2 size={14} /> : null}</div>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          {recommendation && (
            <div className="recommend-box">
              <div className="muted">{recommendation.reason}</div>
              <button className="secondary-btn" onClick={() => navigate(recommendation.to)}>
                Action recommandee: {recommendation.label}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
