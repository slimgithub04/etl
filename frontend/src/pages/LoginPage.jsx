import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export default function LoginPage() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    rememberMe: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Comptes de démonstration
  const demoAccounts = [
    { username: "admin1", password: "admin123", role: "Administrateur", institution: "UCAR" },
    { username: "dean_isi", password: "dean123", role: "Doyen", institution: "ISITCOM" },
    { username: "prof_math", password: "prof123", role: "Professeur", institution: "ISITCOM" },
    { username: "data_mgr", password: "data123", role: "Gestionnaire de données", institution: "UCAR" },
    { username: "auditor1", password: "audit123", role: "Auditeur", institution: "UCAR" }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDemoLogin = (account) => {
    setFormData(prev => ({
      ...prev,
      username: account.username,
      password: account.password
    }));
  };

  async function handleLogin(e) {
    e.preventDefault();
    if (!formData.username.trim() || !formData.password.trim()) {
      setError("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: { 
          username: formData.username.trim(), 
          password: formData.password 
        }
      });
      login(data.access_token, data.user);
      
      // Sauvegarder les préférences si "Se souvenir de moi" est coché
      if (formData.rememberMe) {
        localStorage.setItem('rememberedUsername', formData.username);
      } else {
        localStorage.removeItem('rememberedUsername');
      }
      
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  }

  // Charger le nom d'utilisateur sauvegardé au montage du composant
  useEffect(() => {
    const rememberedUsername = localStorage.getItem('rememberedUsername');
    if (rememberedUsername) {
      setFormData(prev => ({
        ...prev,
        username: rememberedUsername,
        rememberMe: true
      }));
    }
  }, []);

  return (
    <main className="login-container">
      <div className="login-background">
        <div className="login-overlay"></div>
      </div>
      
      <div className="login-content">
        {/* Logo et branding */}
        <div className="login-header">
          <div className="login-logo">
            <img 
              src="/ucar-logo.jfif" 
              alt="UCAR Logo" 
              className="ucar-logo-login"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'grid';
              }}
            />
            <div className="brand-fallback" style={{display: 'none'}}>U</div>
          </div>
          <h1>UCAR Data Hub</h1>
          <p className="login-subtitle">Plateforme intelligente de gestion des données universitaires</p>
        </div>

        {/* Formulaire de connexion */}
        <div className="login-card">
          <div className="login-card-header">
            <h2>Connexion</h2>
            <p>Accédez à votre espace de travail</p>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="username">Nom d'utilisateur</label>
              <div className="input-wrapper">
                <input
                  id="username"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="Entrez votre nom d'utilisateur"
                  className="form-input"
                  autoComplete="username"
                />
                <svg className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <div className="input-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Entrez votre mot de passe"
                  className="form-input"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleInputChange}
                />
                <span className="checkbox-custom"></span>
                Se souvenir de moi
              </label>
              <Link to="/forgot-password" className="forgot-link">
                Mot de passe oublié ?
              </Link>
            </div>

            {error && (
              <div className="alert-error">
                <svg className="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            <button 
              type="submit" 
              className="login-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="loading-spinner"></div>
                  Connexion en cours...
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                    <polyline points="10,17 15,12 10,7"/>
                    <line x1="15" y1="12" x2="3" y2="12"/>
                  </svg>
                  Se connecter
                </>
              )}
            </button>
          </form>

          <div className="login-divider">
            <span>ou</span>
          </div>

          <div className="register-link">
            <p>Pas encore de compte ?</p>
            <Link to="/register" className="register-button">
              Créer un compte
            </Link>
          </div>
        </div>

        {/* Comptes de démonstration */}
        <div className="demo-accounts">
          <h3>Comptes de démonstration</h3>
          <p className="demo-subtitle">Cliquez sur un compte pour vous connecter rapidement</p>
          <div className="demo-grid">
            {demoAccounts.map((account, index) => (
              <button
                key={index}
                className="demo-account-card"
                onClick={() => handleDemoLogin(account)}
                type="button"
              >
                <div className="demo-account-header">
                  <div className="demo-account-avatar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </div>
                  <div className="demo-account-info">
                    <div className="demo-account-role">{account.role}</div>
                    <div className="demo-account-institution">{account.institution}</div>
                  </div>
                </div>
                <div className="demo-account-credentials">
                  <span className="demo-username">{account.username}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="login-footer">
          <p>&copy; 2026 Université de Carthage (UCAR). Tous droits réservés.</p>
          <div className="footer-links">
            <Link to="/privacy">Politique de confidentialité</Link>
            <Link to="/terms">Conditions d'utilisation</Link>
            <Link to="/help">Aide</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
