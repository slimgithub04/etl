import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";


export default function AdminUsersPage() {
  const { token, profile } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "dean",
    institution: "ISITCOM",
  });

  async function loadUsers() {
    try {
      const data = await apiRequest("/api/auth/users", { token });
      setUsers(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (profile.role === "admin") loadUsers();
  }, [profile.role]); // eslint-disable-line react-hooks/exhaustive-deps

  async function createUser() {
    try {
      await apiRequest("/api/auth/users", { method: "POST", token, body: form });
      setForm({ username: "", password: "", role: "dean", institution: "ISITCOM" });
      setSuccess("Utilisateur cree avec succes.");
      setError("");
      await loadUsers();
    } catch (err) {
      setError(err.message);
      setSuccess("");
    }
  }

  async function patchUser(username, patch) {
    try {
      await apiRequest(`/api/auth/users/${encodeURIComponent(username)}`, {
        method: "PATCH",
        token,
        body: patch,
      });
      setSuccess(`Utilisateur ${username} mis a jour.`);
      setError("");
      await loadUsers();
    } catch (err) {
      setError(err.message);
      setSuccess("");
    }
  }

  if (profile.role !== "admin") {
    return (
      <section className="card">
        <h3>Gestion utilisateurs</h3>
        <div className="alert-info">Cette section est reservee au role admin.</div>
      </section>
    );
  }

  return (
    <section className="card">
      <h3>Administration des utilisateurs</h3>
      <p className="muted">Creer, activer/desactiver et assigner les roles institutionnels UCAR.</p>
      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="template-admin">
        <h4>Creer un utilisateur</h4>
        <div className="triple-grid">
          <input
            placeholder="username"
            value={form.username}
            onChange={(e) => setForm((s) => ({ ...s, username: e.target.value }))}
          />
          <input
            placeholder="password"
            type="password"
            value={form.password}
            onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
          />
          <select value={form.role} onChange={(e) => setForm((s) => ({ ...s, role: e.target.value }))}>
            <option value="admin">admin</option>
            <option value="dean">dean</option>
            <option value="data_officer">data_officer</option>
            <option value="professor">professor</option>
            <option value="auditor">auditor</option>
          </select>
        </div>
        <input
          placeholder="institution"
          value={form.institution}
          onChange={(e) => setForm((s) => ({ ...s, institution: e.target.value }))}
        />
        <button onClick={createUser}>Creer utilisateur</button>
      </div>

      <div className="registry-list">
        <div className="row-between">
          <h4>Utilisateurs existants</h4>
          <button className="secondary-btn" onClick={loadUsers}>
            Actualiser
          </button>
        </div>
        {users.map((u) => (
          <div key={u.username} className="registry-item">
            <div>
              <strong>{u.username}</strong> - {u.role} - {u.institution || "N/A"}
            </div>
            <div className="row">
              <button className="secondary-btn" onClick={() => patchUser(u.username, { role: "dean" })}>
                role dean
              </button>
              <button className="secondary-btn" onClick={() => patchUser(u.username, { role: "data_officer" })}>
                role data_officer
              </button>
              <button className="danger-btn" onClick={() => patchUser(u.username, { is_active: false })}>
                Desactiver
              </button>
              <button onClick={() => patchUser(u.username, { is_active: true })}>Activer</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
