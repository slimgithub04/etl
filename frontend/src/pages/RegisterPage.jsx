import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    role: "professor",
    institution: "",
    email: "",
    acceptTerms: false
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const roles = [
    { value: "professor", label: "Professeur", description: "Enseignant dans un établissement" },
    { value: "data_officer", label: "Gestionnaire de données", description: "Responsable de la gestion des données" },
    { value: "dean", label: "Doyen", description: "Responsable d'établissement" },
    { value: "auditor", label: "Auditeur", description: "Contrôle et audit des données" }
  ];

  const institutions = [
    "ISITCOM", "ENSTAB", "FSG", "FSEG", "FLSH", "FST", "ESCT", "INAT", 
    "ENSIT", "ESAC", "INSAT", "ENSI", "ESPRIT", "SUPCOM", "UCAR"
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Effacer l'erreur du champ modifié
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validation du nom d'utilisateur
    if (!formData.username.trim()) {
      newErrors.username = "Le nom d'utilisateur est requis";
    } else if (formData.username.length < 3) {
      newErrors.username = "Le nom d'utilisateur doit contenir au moins 3 caractères";
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = "Le nom d'utilisateur ne peut contenir que des lettres, chiffres et underscores";
    }

    // Validation de l'email
    if (!formData.email.trim()) {
      newErrors.email = "L'email est requis";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Format d'email invalide";
    }

    // Validation du mot de passe
    if (!formData.password) {
      newErrors.password = "Le mot de passe est requis";
    } else if (formData.password.length < 6) {
      newErrors.password = "Le mot de passe doit contenir au moins 6 caractères";
    }

    // Validation de la confirmation du mot de passe
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Veuillez confirmer votre mot de passe";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Les mots de passe ne correspondent pas";
    }

    // Validation de l'institution
    if (!formData.institution) {
      newErrors.institution = "Veuillez sélectionner une institution";
    }

    // Validation des conditions d'utilisation
    if (!formData.acceptTerms) {
      newErrors.acceptTerms = "Vous devez accepter les conditions d'utilisation";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await apiRequest("/api/auth/register", {
        method: "POST",
        body: {
          username: formData.username.trim(),
          password: formData.password,
          role: formData.role,
          institution: formData.institution,
          email: formData.email.trim()
        }
      });
      
      setSuccess(true);
      setTimeout(() => {
        navigate("/login", { 
          state: { 
            message: "Compte créé avec succès ! Vous pouvez maintenant vous connecter." 
          }
        });
      }, 2000);
    } catch (err) {
      setErrors({ 
        submit: err.message || "Erreur lors de la création du compte" 
      });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <main className="login-container">
        <div className="login-background">
          <div className="login-overlay"></div>
        </div>
        
        <div className="login-content">
          <div className="success-card">
            <div className="success-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22,4 12,14.01 9,11.01"/>
              </svg>
            </div>
            <h2>Compte créé avec succès !</h2>
            <p>Vous allez être redirigé vers la page de connexion...</p>
            <div className="loading-spinner"></div>
          </div>
        </div>
      </main>
    );
  }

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
          <p className="login-subtitle">Créez votre compte pour accéder à la plateforme</p>
        </div>

        {/* Formulaire d'inscription */}
        <div className="login-card register-card">
          <div className="login-card-header">
            <h2>Créer un compte</h2>
            <p>Rejoignez la communauté UCAR</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {/* Informations personnelles */}
            <div className="form-section">
              <h3 className="form-section-title">Informations personnelles</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="username">Nom d'utilisateur *</label>
                  <div className="input-wrapper">
                    <input
                      id="username"
                      name="username"
                      type="text"
                      value={formData.username}
                      onChange={handleInputChange}
                      placeholder="Ex: john_doe"
                      className={`form-input ${errors.username ? 'error' : ''}`}
                      autoComplete="username"
                    />
                    <svg className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </div>
                  {errors.username && <span className="error-text">{errors.username}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="email">Adresse email *</label>
                  <div className="input-wrapper">
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Ex: john@example.com"
                      className={`form-input ${errors.email ? 'error' : ''}`}
                      autoComplete="email"
                    />
                    <svg className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                  </div>
                  {errors.email && <span className="error-text">{errors.email}</span>}
                </div>
              </div>
            </div>

            {/* Mot de passe */}
            <div className="form-section">
              <h3 className="form-section-title">Sécurité</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="password">Mot de passe *</label>
                  <div className="input-wrapper">
                    <input
                      id="password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Au moins 6 caractères"
                      className={`form-input ${errors.password ? 'error' : ''}`}
                      autoComplete="new-password"
                    />
                    <svg className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <circle cx="12" cy="16" r="1"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </div>
                  {errors.password && <span className="error-text">{errors.password}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirmer le mot de passe *</label>
                  <div className="input-wrapper">
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Répétez votre mot de passe"
                      className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                      autoComplete="new-password"
                    />
                    <svg className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <circle cx="12" cy="16" r="1"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </div>
                  {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                </div>
              </div>
            </div>

            {/* Informations professionnelles */}
            <div className="form-section">
              <h3 className="form-section-title">Informations professionnelles</h3>
              
              <div className="form-group">
                <label htmlFor="role">Rôle *</label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="form-input"
                >
                  {roles.map(role => (
                    <option key={role.value} value={role.value}>
                      {role.label} - {role.description}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="institution">Institution *</label>
                <select
                  id="institution"
                  name="institution"
                  value={formData.institution}
                  onChange={handleInputChange}
                  className={`form-input ${errors.institution ? 'error' : ''}`}
                >
                  <option value="">Sélectionnez votre institution</option>
                  {institutions.map(institution => (
                    <option key={institution} value={institution}>
                      {institution}
                    </option>
                  ))}
                </select>
                {errors.institution && <span className="error-text">{errors.institution}</span>}
              </div>
            </div>

            {/* Conditions d'utilisation */}
            <div className="form-group">
              <label className="checkbox-label terms-checkbox">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formData.acceptTerms}
                  onChange={handleInputChange}
                />
                <span className="checkbox-custom"></span>
                <span className="terms-text">
                  J'accepte les{" "}
                  <Link to="/terms" target="_blank" className="terms-link">
                    conditions d'utilisation
                  </Link>
                  {" "}et la{" "}
                  <Link to="/privacy" target="_blank" className="terms-link">
                    politique de confidentialité
                  </Link>
                </span>
              </label>
              {errors.acceptTerms && <span className="error-text">{errors.acceptTerms}</span>}
            </div>

            {errors.submit && (
              <div className="alert-error">
                <svg className="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {errors.submit}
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
                  Création en cours...
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                    <path d="M16 11l2 2 4-4"/>
                  </svg>
                  Créer mon compte
                </>
              )}
            </button>
          </form>

          <div className="login-divider">
            <span>ou</span>
          </div>

          <div className="register-link">
            <p>Vous avez déjà un compte ?</p>
            <Link to="/login" className="register-button secondary">
              Se connecter
            </Link>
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