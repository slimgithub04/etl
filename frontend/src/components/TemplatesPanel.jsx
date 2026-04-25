import { useState } from "react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function TemplatesPanel({ token, institution }) {
  const { profile } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [registry, setRegistry] = useState([]);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [docType, setDocType] = useState("grades");
  const [extensions, setExtensions] = useState(".csv,.json");
  const [sampleFile, setSampleFile] = useState("samples/grades.csv");
  const [fields, setFields] = useState([
    { name: "student_id", required: true, description: "Unique ID" },
    { name: "subject", required: true, description: "Course name" },
    { name: "grade", required: true, description: "0..20" }
  ]);
  const canManage = ["admin", "dean", "data_officer"].includes(profile.role);

  async function loadTemplates() {
    try {
      const data = await apiRequest(`/api/templates?institution=${encodeURIComponent(institution)}`, { token });
      setTemplates(data);
      setError("");
      setSuccess("Templates effectifs charges.");
    } catch (err) {
      setError(err.message);
      setSuccess("");
    }
  }

  async function loadRegistry() {
    try {
      const data = await apiRequest(`/api/templates/registry?institution=${encodeURIComponent(institution)}`, { token });
      setRegistry(data);
      setError("");
      setSuccess("Registry chargee.");
    } catch (err) {
      setError(err.message);
      setSuccess("");
    }
  }

  async function upsertTemplate() {
    try {
      const parsedFields = fields
        .map((field) => ({
          name: String(field.name || "").trim(),
          required: Boolean(field.required),
          description: String(field.description || "").trim()
        }))
        .filter((field) => field.name);
      if (parsedFields.length === 0) {
        setError("Ajoute au moins un champ valide.");
        setSuccess("");
        return;
      }
      await apiRequest("/api/templates/registry", {
        method: "POST",
        token,
        body: {
          institution,
          document_type: docType,
          supported_extensions: extensions.split(",").map((x) => x.trim()).filter(Boolean),
          fields: parsedFields,
          sample_file: sampleFile || null
        }
      });
      await loadRegistry();
      await loadTemplates();
      setError("");
      setSuccess("Template enregistre avec succes.");
    } catch (err) {
      setError(err.message);
      setSuccess("");
    }
  }

  function updateField(index, patch) {
    setFields((prev) => prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  }

  function addFieldRow() {
    setFields((prev) => [...prev, { name: "", required: true, description: "" }]);
  }

  function removeFieldRow(index) {
    setFields((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function deactivateTemplate(documentType) {
    try {
      await apiRequest("/api/templates/registry/deactivate", {
        method: "POST",
        token,
        body: { institution, document_type: documentType }
      });
      await loadRegistry();
      await loadTemplates();
      setError("");
      setSuccess(`Template ${documentType} desactive.`);
    } catch (err) {
      setError(err.message);
      setSuccess("");
    }
  }

  async function loadHistory(documentType) {
    try {
      const data = await apiRequest(
        `/api/templates/registry/history?institution=${encodeURIComponent(institution)}&document_type=${encodeURIComponent(documentType)}`,
        { token }
      );
      setHistory(data.items || []);
      setError("");
      setSuccess(`Historique charge pour ${documentType}.`);
    } catch (err) {
      setError(err.message);
      setSuccess("");
    }
  }

  return (
    <section className="card">
      <div className="row-between">
        <h3>Templates institution</h3>
        <div className="row">
          <button onClick={loadTemplates} className="secondary-btn">
            Charger effectifs
          </button>
          <button onClick={loadRegistry}>Charger registry</button>
        </div>
      </div>
      <p className="muted">Institution active: {institution}</p>
      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      {templates.length === 0 ? (
        <div className="empty-state">
          <div className="empty-title">Aucun template charge</div>
          Clique sur "Charger effectifs" pour recuperer les templates associes a l'institution.
        </div>
      ) : (
        <div className="template-grid">
          {templates.map((tpl) => (
            <article key={`${tpl.institution || "default"}-${tpl.document_type}`} className="template-card">
              <h4>{tpl.document_type}</h4>
              <div className="muted">
                source: {tpl.source} | version: {tpl.version}
              </div>
              <ul>
                {tpl.fields.map((field) => (
                  <li key={field.name}>
                    <strong>{field.name}</strong> - {field.description}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}

      {canManage && (
        <div className="template-admin">
          <h4>Builder no-code template (create / update)</h4>
          <div className="triple-grid">
            <input value={docType} onChange={(e) => setDocType(e.target.value)} placeholder="document_type" />
            <input
              value={extensions}
              onChange={(e) => setExtensions(e.target.value)}
              placeholder=".csv,.json,.pdf"
            />
            <input value={sampleFile} onChange={(e) => setSampleFile(e.target.value)} placeholder="sample_file" />
          </div>
          <div className="field-builder">
            {fields.map((field, idx) => (
              <div key={`${field.name}-${idx}`} className="field-row">
                <input
                  value={field.name}
                  onChange={(e) => updateField(idx, { name: e.target.value })}
                  placeholder="Nom du champ"
                />
                <input
                  value={field.description}
                  onChange={(e) => updateField(idx, { description: e.target.value })}
                  placeholder="Description"
                />
                <label className="row field-toggle">
                  <input
                    type="checkbox"
                    checked={Boolean(field.required)}
                    onChange={(e) => updateField(idx, { required: e.target.checked })}
                  />
                  Requis
                </label>
                <button className="danger-btn" onClick={() => removeFieldRow(idx)} type="button">
                  Retirer
                </button>
              </div>
            ))}
            <button className="secondary-btn" onClick={addFieldRow} type="button">
              Ajouter champ
            </button>
          </div>
          <button onClick={upsertTemplate}>Enregistrer template</button>
        </div>
      )}

      {registry.length > 0 && (
        <div className="registry-list">
          <h4>Templates registry actifs</h4>
          {registry.map((tpl) => (
            <div key={`${tpl.institution}-${tpl.document_type}-${tpl.version}`} className="registry-item">
              <div>
                <strong>{tpl.document_type}</strong> - version {tpl.version}
              </div>
              <div className="row">
                <button className="secondary-btn" onClick={() => loadHistory(tpl.document_type)}>
                  Historique
                </button>
                {canManage && (
                  <button className="danger-btn" onClick={() => deactivateTemplate(tpl.document_type)}>
                    Desactiver
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {history.length > 0 && (
        <div className="history-box">
          <h4>Historique versions</h4>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Version</th>
                  <th>Statut</th>
                  <th>Extensions</th>
                  <th>Champs</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={`${item.document_type}-${item.version}-${item.is_active}`}>
                    <td>{item.version}</td>
                    <td>{item.is_active ? "active" : "inactive"}</td>
                    <td>{(item.supported_extensions || []).join(", ")}</td>
                    <td>{(item.fields || []).map((f) => f.name).join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
