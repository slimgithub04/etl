import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export default function AdminQualityPage() {
  const { token, profile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const list = await apiRequest("/api/jobs?limit=200", { token });
        setJobs(list || []);
        setError("");
      } catch (err) {
        setError(err.message);
      }
    }
    if (profile.role === "admin") load();
  }, [token, profile.role]);

  const metrics = useMemo(() => {
    const total = jobs.length;
    const stored = jobs.filter((j) => String(j.status).toLowerCase() === "stored").length;
    const needsReview = jobs.filter((j) => String(j.status).toLowerCase() === "needs_review").length;
    const failed = jobs.filter((j) => String(j.status).toLowerCase() === "failed").length;
    return {
      total,
      validRate: total ? Math.round((stored / total) * 100) : 0,
      reviewRate: total ? Math.round((needsReview / total) * 100) : 0,
      rejectRate: total ? Math.round((failed / total) * 100) : 0,
    };
  }, [jobs]);

  if (profile.role !== "admin") {
    return (
      <section className="card">
        <h3>Data Quality</h3>
        <div className="alert-info">Cette section est reservee au role admin.</div>
      </section>
    );
  }

  return (
    <>
      <section className="page-header">
        <h2>Data Quality Center</h2>
        <p className="muted">KPI qualite et tendance des erreurs pour gouvernance UCAR.</p>
      </section>
      {error && <div className="alert-error">{error}</div>}
      <section className="card">
        <div className="stats-grid">
          <div className="stat-box"><span>% valid data</span><strong>{metrics.validRate}%</strong></div>
          <div className="stat-box"><span>% corrected flow</span><strong>{metrics.reviewRate}%</strong></div>
          <div className="stat-box"><span>% rejected files</span><strong>{metrics.rejectRate}%</strong></div>
          <div className="stat-box"><span>Total observed</span><strong>{metrics.total}</strong></div>
        </div>
        <div className="assist-item">
          <strong>Insight</strong>
          <div className="muted">
            {metrics.reviewRate > 25
              ? "Niveau de correction eleve: prioriser templates et schema suggestions."
              : "Qualite globale stable: maintenir surveillance active."}
          </div>
        </div>
      </section>
    </>
  );
}
