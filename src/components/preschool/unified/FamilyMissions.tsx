import { useState } from "react";
import type { PreschoolAge } from "../wonder/curriculum";
import { FAMILY_MISSIONS } from "./familyMissions";
export function FamilyMissions({ age }: { age: PreschoolAge }) {
  const [index, setIndex] = useState(0);
  const items = FAMILY_MISSIONS.filter((_, i) => age === 0 ? [0, 3, 5].includes(i) : true);
  const mission = items[index % items.length];
  return <section className="ps-section" aria-label="Οικογενειακές αποστολές">
    <div className="ps-section-title"><span className="ps-eyebrow">ΜΑΖΙ ΕΚΤΟΣ ΟΘΟΝΗΣ</span><h2>{mission[0]}</h2><p>{mission[1]}</p></div>
    <p>Με έναν ενήλικο δίπλα μας, επιλέγουμε ασφαλή υλικά και σταματάμε όποτε θέλουμε. Δεν χρειάζεται να καταγράψουμε αποτέλεσμα.</p>
    <button className="ps-primary" onClick={() => setIndex(i => (i + 1) % items.length)}>Άλλη αποστολή</button>
  </section>;
}
