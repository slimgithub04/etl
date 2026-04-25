import { Link } from "react-router-dom";

export default function PrivacyPage() {
  return (
    <main className="login-container">
      <div className="login-background">
        <div className="login-overlay"></div>
      </div>
      
      <div className="login-content" style={{ maxWidth: '800px' }}>
        <div className="login-card">
          <div className="login-card-header">
            <h2>Politique de Confidentialité</h2>
            <p>UCAR Data Hub - Protection de vos données</p>
          </div>

          <div className="privacy-content">
            <section>
              <h3>1. Collecte des données</h3>
              <p>
                Nous collectons uniquement les informations nécessaires au fonctionnement de la plateforme :
                nom d'utilisateur, email, rôle et institution d'appartenance.
              </p>
            </section>

            <section>
              <h3>2. Utilisation des données</h3>
              <p>
                Vos données sont utilisées exclusivement pour :
              </p>
              <ul>
                <li>Authentification et autorisation d'accès</li>
                <li>Gestion des permissions selon votre rôle</li>
                <li>Traçabilité des actions pour l'audit</li>
                <li>Communication liée au service</li>
              </ul>
            </section>

            <section>
              <h3>3. Protection des données</h3>
              <p>
                Nous mettons en œuvre des mesures de sécurité appropriées :
              </p>
              <ul>
                <li>Chiffrement des mots de passe</li>
                <li>Authentification JWT sécurisée</li>
                <li>Contrôle d'accès basé sur les rôles (RBAC)</li>
                <li>Logs d'audit pour la traçabilité</li>
              </ul>
            </section>

            <section>
              <h3>4. Vos droits</h3>
              <p>
                Conformément au RGPD, vous disposez des droits suivants :
              </p>
              <ul>
                <li>Droit d'accès à vos données</li>
                <li>Droit de rectification</li>
                <li>Droit à l'effacement</li>
                <li>Droit à la portabilité</li>
              </ul>
            </section>

            <section>
              <h3>5. Contact</h3>
              <p>
                Pour toute question concernant cette politique de confidentialité, 
                contactez-nous à : <strong>privacy@ucar.tn</strong>
              </p>
            </section>
          </div>

          <div className="privacy-actions">
            <Link to="/login" className="register-button">
              Retour à la connexion
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}