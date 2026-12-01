import { useEffect, useRef, useState } from "react";
import { createBallScene, sceneDiagnostics } from "./scene";
export default function BallLab() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [seed, setSeed] = useState(1);
  const [status, setStatus] = useState<"loading" | "ready" | "contact" | "error">("loading");
  useEffect(() => {
    if (!canvas.current) return;
    const abort = new AbortController();
    Object.defineProperty(window,"__pisipoukLabDiagnostics",{value:sceneDiagnostics,configurable:true});
    const update = (value: typeof status) => { if (!abort.signal.aborted) setStatus(value); };
    createBallScene(canvas.current, seed, abort.signal, () => update("contact"), () => update("error"))
      .then(handle => { if (handle) setStatus(prev => abort.signal.aborted || prev !== "loading" ? prev : "ready"); })
      .catch(() => update("error"));
    return () => abort.abort();
  }, [seed]);
  return <main style={{maxWidth: 1000, margin: "auto", padding: 20}}>
    <h1>Εργαστήριο 3D — δοκιμή μηχανής</h1>
    <p>Μη δημοσιευμένο τεχνικό πρωτότυπο. Η μπάλα κινείται με βαρύτητα και συγκρούσεις.</p>
    <canvas ref={canvas} aria-label="Δοκιμή 3D φυσικής" style={{width:"100%", height:"min(55svh, 520px)", touchAction:"none", background:"#d9f3ff"}}/>
    <p role="status" data-testid="physics-status" data-state={status}>{status === "contact" ? "Η μπάλα άγγιξε μια επιφάνεια." : status === "ready" ? "Η σκηνή είναι έτοιμη." : status === "error" ? "Το 3D δεν άνοιξε." : "Φόρτωση…"}</p>
    <p>Seed: <span data-testid="physics-seed">{seed}</span></p>
    <button onClick={() => {setStatus("loading"); setSeed(n => (n + 1) >>> 0);}}>Νέα δοκιμή</button>{" "}
    <a href="/virtual-preschool">Επιστροφή στον Πισιπούκ</a>
  </main>;
}
