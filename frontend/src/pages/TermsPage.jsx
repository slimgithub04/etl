import { Link } from "react-router-dom";

export default function TermsPage() {
  return (
    <main className="login-container">
      <div className="login-background">
        <div className="login-overlay"></div>
      </div>
      
      <div className="login-content" style={{ maxWidth: '800px' }}>
        <div className="login-card">
          <div className="login-card-header">
            <h2>Conditions d'Utilisation</h2>
            <p>UCAR Data Hub - Règles d'usage</p>
          </div>

          <div className="privacy-content">
            <section>
              <h3>1. Acceptation des conditions</h3>
              <p>
                En utilisant UCAR Data Hub, vous acceptez ces conditions d'utilisation. 
                Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser le service.
              </p>
            </section>

            <section>
              <h3>2. Description du service</h3>
              <p>
                UCAR Data Hub est une plateforme de gestion et d'analyse des données 
                universitaires destinée aux établissements de l'Université de Carthage.
              </p>
            </section>

            <section>
              <h3>3. Utilisation autorisée</h3>
              <p>Vous vous engagez à :</p>
              <ul>
                <li>Utiliser le service uniquement à des fins professionnelles</li>
                <li>Respecter la confidentialité des données</li>
                <li>Ne pas partager vos identifiants de connexion</li>
                <li>Signaler tout problème de sécurité</li>
              </ul>
            </section>

            <section>
              <h3>4. Utilisation interdite</h3>
              <p>Il est strictement interdit de :</p>
              <ul>
                <li>Tenter d'accéder à des données non autorisées</li>
                <li>Compromettre la sécurité du système</li>
                <li>Utiliser le service à des fins illégales</li>
                <li>Perturber le fonctionnement du service</li>
              </ul>
            </section>

            <section>
              <h3>5. Responsabilités</h3>
              <p>
                L'utilisateur est responsable de l'exactitude des données qu'il saisit 
                et de la sécurité de son compte.
              </p>
            </section>

            <section>
              <h3>6. Modification des conditions</h3>
              <p>
                Ces conditions peuvent être modifiées à tout moment. 
                Les utilisateurs seront informés des changements importants.
              </p>
            </section>

            <section>
              <h3>7. Contact</h3>
              <p>
                Pour toute question concernant ces conditions d'utilisation, 
                contactez-nous à : <strong>support@ucar.tn</strong>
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