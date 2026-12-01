import { Component, useEffect, useRef, type ReactNode } from "react";
import { V15GamePlayer, type V15Game, type V15Age } from "../v15/Games";
import "../preschool-v15.css";

class RecoveryBoundary extends Component<{ children: ReactNode; onBack: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <main role="alert"><p>Το παιχνίδι δεν άνοιξε. Μπορείς να διαλέξεις άλλο.</p><button onClick={this.props.onBack}>Πίσω στα παιχνίδια</button></main> : this.props.children;
  }
}
export default function RecoveredPlayer({ game, age, onBack }: { game: V15Game; age: V15Age; onBack: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    host.current?.querySelector("button")?.focus();
    const exit = (event: KeyboardEvent) => { if (event.key === "Escape") onBack(); };
    window.addEventListener("keydown", exit);
    return () => { window.removeEventListener("keydown", exit); if ("speechSynthesis" in window) window.speechSynthesis.cancel(); };
  }, [onBack]);
  return <div ref={host} className="pv15-app"><RecoveryBoundary onBack={onBack}><V15GamePlayer game={game} age={age} onBack={onBack}/></RecoveryBoundary></div>;
}
