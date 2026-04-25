import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export default function AdminSecurityPage() {
  const { token, profile } = useAuth();
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await apiRequest("/api/audit-logs?limit=100", { token });
        setLogs(data || []);
        setError("");
      } catch (err) {
        setError(err.message);
      }
    }
    if (["admin", "auditor"].includes(profile.role)) load();
  }, [token, profile.role]);

  if (!["admin", "auditor"].includes(profile.role)) {
    return (
      <section className="card">
        <h3>Security Logs</h3>
        <div className="alert-info">Cette section est reservee aux roles admin/auditor.</div>
      </section>
    );
  }

  return (
    <section className="card">
      <div className="row-between">
        <h3>Security Logs</h3>
      </div>
      <p className="muted">Traçabilite des actions sensibles pour securite et audit.</p>
      {error && <div className="alert-error">{error}</div>}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Action</th>
              <th>User</th>
              <th>Role</th>
              <th>Institution</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td>{log.action}</td>
                <td>{log.actor_username}</td>
                <td>{log.actor_role}</td>
                <td>{log.institution_scope || "N/A"}</td>
                <td>{log.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
