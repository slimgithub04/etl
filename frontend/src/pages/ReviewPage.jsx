import { useState } from "react";
import JobsPanel from "../components/JobsPanel";
import ReviewPanel from "../components/ReviewPanel";
import { useAuth } from "../context/AuthContext";

export default function ReviewPage() {
  const { token } = useAuth();
  const [fileId, setFileId] = useState("");

  return (
    <>
      <section className="page-header">
        <h2>Relecture</h2>
        <p className="muted">
          Espace legacy de relecture. Le nouveau parcours recommande la page Validation pour un flux guide.
        </p>
      </section>
      <div className="grid">
        <JobsPanel token={token} fileId={fileId} setFileId={setFileId} />
        <ReviewPanel token={token} fileId={fileId} />
      </div>
    </>
  );
}
