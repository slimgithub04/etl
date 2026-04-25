import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export default function AdminInstitutionsPage() {
  const { token, profile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const list = await apiRequest("/api/jobs?limit=300", { token });
        setJobs(list || []);
        setError("");
      } catch (err) {
        setError(err.message);
      }
    }
    if (profile.role === "admin") load();
  }, [token, profile.role]);

  const institutions = useMemo(() => {
    const map = new Map();
    for (const job of jobs) {
      const key = job.institution || "N/A";
      if (!map.has(key)) map.set(key, { institution: key, uploads: 0, needsReview: 0, failed: 0 });
      const row = map.get(key);
      row.uploads += 1;
      if (String(job.status).toLowerCase() === "needs_review") row.needsReview += 1;
      if (String(job.status).toLowerCase() === "failed") row.failed += 1;
    }
    return Array.from(map.values()).sort((a, b) => b.uploads - a.uploads);
  }, [jobs]);

  if (profile.role !== "admin") {
    return (
      <section className="card">
        <h3>Institutions</h3>
        <div className="alert-info">Cette section est reservee au role admin.</div>
      </section>
    );
  }

  return (
    <section className="card">
      <h3>Institutions</h3>
      <p className="muted">Pilotage des etablissements: volume, qualite et taux d'erreur.</p>
      {error && <div className="alert-error">{error}</div>}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Institution</th>
              <th>Uploads</th>
              <th>Needs review</th>
              <th>Failed</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {institutions.map((row) => {
              const status = row.failed > 0 ? "warning" : row.needsReview > 0 ? "attention" : "healthy";
              return (
                <tr key={row.institution}>
                  <td>{row.institution}</td>
                  <td>{row.uploads}</td>
                  <td>{row.needsReview}</td>
                  <td>{row.failed}</td>
                  <td>{status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
