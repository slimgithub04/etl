import { NavLink, Outlet } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  BarChart3,
  Building2,
  FileSpreadsheet,
  Gauge,
  LayoutList,
  Menu,
  ShieldAlert,
  Settings,
  ShieldCheck,
  Siren,
  Upload,
  Users,
  X,
} from "lucide-react";

export default function AppShell() {
  const { profile, logout } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navClass = ({ isActive }) => `side-nav-link${isActive ? " active" : ""}`;
  const canUpload = ["admin", "dean", "professor", "data_officer"].includes(profile.role);
  const isAdmin = profile.role === "admin";

  const standardNavItems = [
    { to: "/dashboard", label: "Dashboard", icon: Gauge, visible: true },
    { to: "/upload", label: "Upload", icon: Upload, visible: canUpload },
    { to: "/pipelines", label: "Pipelines", icon: LayoutList, visible: true },
    { to: "/validation", label: "Validation", icon: ShieldCheck, visible: true },
    { to: "/templates", label: "Templates", icon: FileSpreadsheet, visible: true },
  ];

  const adminNavItems = [
    { to: "/admin/overview", label: "Overview", icon: Gauge },
    { to: "/admin/institutions", label: "Institutions", icon: Building2 },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/quality", label: "Data Quality", icon: Siren },
    { to: "/admin/security", label: "Security Logs", icon: ShieldAlert },
    { to: "/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/settings", label: "System Config", icon: Settings },
  ];

  return (
    <main className={`app-shell ${sidebarCollapsed ? "is-collapsed" : ""}`}>
      <aside className={`side-nav ${sidebarCollapsed ? "is-collapsed" : ""}`}>
        <div className="side-brand">
          <div className="brand-row">
            <img
              src="/ucar-logo.jfif"
              alt="UCAR logo"
              className="ucar-logo"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <div>
              <h1>UCAR Intelligence</h1>
              <p>Universite de Carthage</p>
            </div>
            <button
              type="button"
              className="sidebar-toggle"
              onClick={() => setSidebarCollapsed((v) => !v)}
              title={sidebarCollapsed ? "Afficher la sidebar" : "Masquer la sidebar"}
            >
              {sidebarCollapsed ? <Menu size={16} /> : <X size={16} />}
            </button>
          </div>
        </div>
        <nav className="side-nav-list">
          {(isAdmin ? adminNavItems : standardNavItems).filter((item) => item.visible ?? true).map((item) => (
            <NavLink key={item.to} to={item.to} className={navClass}>
              <item.icon size={17} className="side-nav-icon" strokeWidth={2.1} />
              {!sidebarCollapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>

      <section className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="secondary-btn sidebar-toggle-mobile"
            onClick={() => setSidebarCollapsed((v) => !v)}
          >
            {sidebarCollapsed ? "Afficher menu" : "Masquer menu"}
          </button>
          <div>
            <strong>{profile.institution || "UCAR"}</strong>
            <div className="muted">Institution active</div>
          </div>
          <div className="topbar-right">
            <span className="chip">{profile.role || "role"}</span>
            <span className="chip">{profile.username || "Utilisateur"}</span>
            <button onClick={logout} className="danger-btn">
              Deconnexion
            </button>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </section>
    </main>
  );
}
