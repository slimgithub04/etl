import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export default function AdminOverviewPage() {
  const { token, profile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [ops, latestJobs] = await Promise.all([
          apiRequest("/api/ops/summary", { token }),
          apiRequest("/api/jobs?limit=120", { token }),
        ]);
        setSummary(ops);
        setJobs(latestJobs || []);
        setError("");
      } catch (err) {
        setError(err.message);
      }
    }
    if (profile.role === "admin") load();
  }, [token, profile.role]);

  const stageStats = useMemo(() => {
    const counts = { upload: 0, parsing: 0, validation: 0, storage: 0, bottleneck: "none" };
    for (const job of jobs) {
      const stage = String(job.processing_stage || "").toLowerCase();
      if (stage.includes("upload") || stage.includes("created")) counts.upload += 1;
      else if (stage.includes("parse") || stage.includes("ocr")) counts.parsing += 1;
      else if (stage.includes("valid") || stage.includes("review")) counts.validation += 1;
      else if (stage.includes("store")) counts.storage += 1;
    }
    const candidates = ["upload", "parsing", "validation", "storage"];
    counts.bottleneck = candidates.sort((a, b) => counts[b] - counts[a])[0];
    return counts;
  }, [jobs]);

  const errorRate = useMemo(() => {
    if (!jobs.length) return 0;
    const failed = jobs.filter((j) => String(j.status).toLowerCase() === "failed").length;
    return Math.round((failed / jobs.length) * 100);
  }, [jobs]);

  const aiInsights = useMemo(() => {
    const insights = [];
    const reviewCount = summary?.needs_review ?? 0;
    if (reviewCount > 0) {
      insights.push({
        title: "Pourquoi le taux d'erreur monte ?",
        why: `Le systeme detecte ${reviewCount} jobs en attente de correction.`,
        impact: "Risque de retard dans la disponibilite des donnees consolidees.",
        action: "Prioriser Data Quality puis lancer les corrections automatiques.",
      });
    }
    if (stageStats.bottleneck !== "none") {
      insights.push({
        title: "Ou est le blocage principal ?",
        why: `Le goulot d'etranglement actuel est l'etape ${stageStats.bottleneck}.`,
        impact: "Temps de traitement moyen en hausse sur le flux global.",
        action: "Inspecter Security Logs et Validation pour isoler les erreurs dominantes.",
      });
    }
    insights.push({
      title: "Que doit faire l'admin maintenant ?",
      why: "Le cockpit centralise les alertes, qualite et securite.",
      impact: "Decision plus rapide et baisse du temps de resolution.",
      action: "Suivre: Overview -> Data Quality -> Institutions -> Security Logs.",
    });
    return insights;
  }, [summary, stageStats]);

  if (profile.role !== "admin") {
    return (
      <section className="card">
        <h3>Admin Overview</h3>
        <div className="alert-info">Cette section est reservee au role admin.</div>
      </section>
    );
  }

  return (
    <>
      <section className="page-header">
        <h2>Mission Control</h2>
        <p className="muted">Vue globale systeme: sante, pipeline, alertes et actions prioritaires.</p>
      </section>
      {error && <div className="alert-error">{error}</div>}
      <div className="admin-overview-layout">
        <div>
          <section className="card">
            <div className="stats-grid">
              <div className="stat-box">
                <span>System status</span>
                <strong>{errorRate < 10 ? "Healthy" : errorRate < 20 ? "Degraded" : "Critical"}</strong>
              </div>
              <div className="stat-box">
                <span>Total files today</span>
                <strong>{summary?.total_jobs ?? jobs.length}</strong>
              </div>
              <div className="stat-box">
                <span>Jobs in review</span>
                <strong>{summary?.needs_review ?? 0}</strong>
              </div>
              <div className="stat-box">
                <span>Error rate</span>
                <strong>{errorRate}%</strong>
              </div>
            </div>
          </section>
          <section className="card">
            <h3>Global pipeline activity</h3>
            <div className="admin-pipeline-flow">
              <div className={`admin-pipe-node ${stageStats.bottleneck === "upload" ? "is-bottleneck" : ""}`}>
                Upload
                <strong>{stageStats.upload}</strong>
              </div>
              <div className={`admin-pipe-node ${stageStats.bottleneck === "parsing" ? "is-bottleneck" : ""}`}>
                Parsing
                <strong>{stageStats.parsing}</strong>
              </div>
              <div className={`admin-pipe-node ${stageStats.bottleneck === "validation" ? "is-bottleneck" : ""}`}>
                Validation
                <strong>{stageStats.validation}</strong>
              </div>
              <div className={`admin-pipe-node ${stageStats.bottleneck === "storage" ? "is-bottleneck" : ""}`}>
                Storage
                <strong>{stageStats.storage}</strong>
              </div>
            </div>
          </section>
          <section className="card">
            <div className="row-between">
              <h3>Alert center</h3>
              <span className="muted">Actionnable uniquement</span>
            </div>
            <div className="assist-item">
              <strong>Validation backlog</strong>
              <div className="muted">
                {summary?.needs_review ?? 0} jobs attendent correction. Action: ouvrir Data Quality et prioriser.
              </div>
            </div>
            <div className="assist-item">
              <strong>Pipeline bottleneck</strong>
              <div className="muted">
                Etape la plus chargee: {stageStats.bottleneck}. Action: surveiller les erreurs et journaux securite.
              </div>
            </div>
          </section>
        </div>
        <aside className="card admin-context-panel">
          <h3>AI Admin Assistant</h3>
          <p className="muted">Reponses rapides: pourquoi, impact, action immediate.</p>
          {aiInsights.map((item) => (
            <div key={item.title} className="assist-item">
              <strong>{item.title}</strong>
              <div className="muted"><strong>Why:</strong> {item.why}</div>
              <div className="muted"><strong>Impact:</strong> {item.impact}</div>
              <div className="muted"><strong>Next:</strong> {item.action}</div>
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}
