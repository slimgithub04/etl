import { useState } from "react";
import UploadPanel from "../components/UploadPanel";
import JobsPanel from "../components/JobsPanel";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function UploadPage() {
  const { token, profile } = useAuth();
  const navigate = useNavigate();
  const [fileId, setFileId] = useState("");
  const canUpload = ["admin", "dean", "professor", "data_officer"].includes(profile.role);

  if (!canUpload) {
    return (
      <>
        <section className="page-header">
          <h2>Upload</h2>
          <p className="muted">Cette section est reservee aux roles operationnels autorises a deposer des fichiers.</p>
        </section>
        <section className="card">
          <div className="alert-info">
            Votre role actuel (<strong>{profile.role || "non defini"}</strong>) est en lecture. Vous pouvez suivre les
            traitements depuis Pipelines.
          </div>
          <div className="row">
            <button className="secondary-btn" onClick={() => navigate("/pipelines")}>
              Aller vers Pipelines
            </button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <section className="page-header">
        <h2>Upload</h2>
        <p className="muted">
          Deposez vos documents, lancez le traitement ETL, puis suivez la progression en temps reel.
        </p>
      </section>
      <section className="card upload-intro-card">
        <div className="upload-intro-grid">
          <div>
            <strong>Parcours guide</strong>
            <div className="muted">1) Choisir un type  2) Ajouter un fichier  3) Confirmer l'envoi</div>
          </div>
          <div>
            <strong>Objectif</strong>
            <div className="muted">Obtenir des donnees valides rapidement pour la gouvernance UCAR.</div>
          </div>
        </div>
      </section>
      <div className="upload-flow-stack">
        <UploadPanel token={token} institution={profile.institution || "UCAR"} onNewJob={setFileId} />
        <section className="page-header upload-followup-header">
          <h3>Suivi apres import</h3>
          <p className="muted">
            Verifie rapidement si le traitement est en file, en cours, ou pret pour validation.
          </p>
        </section>
        <JobsPanel token={token} fileId={fileId} setFileId={setFileId} />
      </div>
    </>
  );
}
