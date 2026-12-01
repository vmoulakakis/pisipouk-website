import { useEffect, useState } from "react";
import { PreschoolV12 } from "@/components/preschool/PreschoolV12";

import { loadBabylon } from "./engine/loadBabylon";

export function PreschoolV12Runtime() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    loadBabylon()
      .then(() => live && setReady(true))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);

  if (failed) {
    return (
      <main style={{ minHeight: "100svh", display: "grid", placeItems: "center", padding: 24, background: "#eef9ff", color: "#17205b", textAlign: "center" }}>
        <div>
          <div style={{ fontSize: 64 }}>🧸</div>
          <h1>Ο Πισιπούκ δεν μπόρεσε να ανοίξει τον 3D κόσμο</h1>
          <p>Έλεγξε τη σύνδεση και ανανέωσε τη σελίδα. Η υπόλοιπη βιβλιοθήκη του Preschool παραμένει διαθέσιμη.</p>
          <button onClick={() => location.reload()} style={{ border: 0, borderRadius: 16, padding: "12px 18px", fontWeight: 900, background: "#6848e8", color: "white" }}>Δοκιμάζω ξανά</button>
        </div>
      </main>
    );
  }

  if (!ready) {
    return (
      <main style={{ minHeight: "100svh", display: "grid", placeItems: "center", background: "linear-gradient(180deg,#e6f8ff,#fff8df)", color: "#17205b" }} aria-label="Φόρτωση 3D PlayWorld">
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 72, animation: "pisipoukLoad 1.6s ease-in-out infinite" }}>🧸</div>
          <b>Ο Πισιπούκ ετοιμάζει τον 3D κόσμο…</b>
          <style>{`@keyframes pisipoukLoad{50%{transform:translateY(-8px) scale(1.04)}}`}</style>
        </div>
      </main>
    );
  }

  return <PreschoolV12 />;
}
