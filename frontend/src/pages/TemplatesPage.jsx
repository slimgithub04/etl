import { useNavigate } from "react-router-dom";
import TemplatesPanel from "../components/TemplatesPanel";
import { useAuth } from "../context/AuthContext";

export default function TemplatesPage() {
  const { token, profile } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <section className="page-header">
        <h2>Templates</h2>
        <p className="muted">
          Gere les schemas de documents sans code, pour fiabiliser l'extraction et la validation UCAR.
        </p>
        <div className="row">
          <button className="secondary-btn" onClick={() => navigate("/upload")}>
            Tester avec un upload
          </button>
          <button className="secondary-btn" onClick={() => navigate("/validation")}>
            Ouvrir validation
          </button>
        </div>
      </section>
      <TemplatesPanel token={token} institution={profile.institution || "UCAR"} />
    </>
  );
}
