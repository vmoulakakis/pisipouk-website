import { useEffect,useRef,useState } from "react";
import { createBowlingScene,type BowlingHandle } from "./bowlingScene";
import { nextBowlingMission,type BowlingMission } from "./bowlingMission";
import { speakLocalGreek,stopChildSpeech } from "@/lib/childVoice";
import "./magicBowling.css";
type Phase="loading"|"ready"|"rolling"|"hit"|"miss"|"error";
export default function MagicBowling({age,onBack}:{age:number;onBack:()=>void}){
 const [mission,setMission]=useState<BowlingMission>(()=>nextBowlingMission(age)),[round,setRound]=useState(0),[attempt,setAttempt]=useState(0),[lane,setLane]=useState(0),[phase,setPhase]=useState<Phase>("loading");
 const [voice,setVoice]=useState("");const canvas=useRef<HTMLCanvasElement>(null),handle=useRef<BowlingHandle|null>(null);
 const done=round>=mission.rounds.length;
 useEffect(()=>{if(done||!canvas.current)return;const controller=new AbortController();const update=(p:Phase)=>{if(!controller.signal.aborted)setPhase(p);};
  createBowlingScene(canvas.current,mission.lanes,mission.rounds[round],controller.signal,update,l=>{if(!controller.signal.aborted)setLane(l);},()=>update("error")).then(h=>{if(!controller.signal.aborted&&h){handle.current=h;update("ready");}}).catch(()=>update("error"));
  return ()=>{controller.abort();handle.current=null;stopChildSpeech();};
 },[mission,round,attempt,done]);
 function aim(i:number){if(phase==="ready"&&handle.current?.aim(i))setLane(i);}
 function launch(){if(phase==="ready"&&handle.current?.launch(lane))setPhase("rolling");}
 function retry(){setLane(0);setPhase("loading");setAttempt(v=>v+1);}
 function advance(){setLane(0);setPhase("loading");setRound(v=>v+1);}
 function replay(){setLane(0);setPhase("loading");setRound(0);setAttempt(v=>v+1);setMission(nextBowlingMission(age));}
 const labels=mission.lanes===2?["Αριστερά","Δεξιά"]:mission.lanes===3?["Αριστερά","Κέντρο","Δεξιά"]:["Λωρίδα 1","Λωρίδα 2","Λωρίδα 3","Λωρίδα 4"];
 const prompt="Διάλεξε τη λωρίδα του χρυσού πύργου και κύλησε την μπάλα. Δοκίμασε με την αφή ή τα κουμπιά.";
 return <section className="ps-bowling" data-testid="magic-bowling" data-seed={mission.seed} data-round={round} aria-labelledby="bowling-title">
  <button className="ps-back" onClick={onBack}>← Όλα τα παιχνίδια</button>
  <div className="ps-bowling-head"><div><small>G01 · ΠΑΙΧΝΙΔΙ ΦΥΣΙΚΗΣ 3D</small><h2 id="bowling-title">Οι μαγικές μπάλες</h2></div><img src="/preschool-world/bear.webp" alt="Ο Πισιπούκ" /></div>
  {done?<div className="ps-bowling-win"><h3>Τα κατάφερες!</h3><p>Έριξες όλους τους πύργους. Μπορείς να δοκιμάσεις μια νέα διαδρομή.</p><button className="ps-primary" onClick={replay}>Νέα αποστολή 3D</button></div>:<>
   <p>{prompt}</p><button className="ps-back" onClick={()=>speakLocalGreek(prompt,setVoice)}>Άκουσε τις οδηγίες</button>{voice&&<p role="status">{voice}</p>}
   <div className="ps-bowling-board"><canvas ref={canvas} aria-label="Τρισδιάστατος κήπος με λωρίδες, μπάλα και χρυσό πύργο"/>{phase==="loading"&&<p className="ps-bowling-overlay" role="status">Ο Πισιπούκ ετοιμάζει τον κήπο…</p>}{phase==="error"&&<p className="ps-bowling-overlay" role="alert">Το 3D δεν είναι διαθέσιμο σε αυτή τη συσκευή. Δοκίμασε ξανά ή επέστρεψε στα παιχνίδια.</p>}</div>
   <p>Πύργος {round+1} από {mission.rounds.length} · <span>Στόχος: {labels[mission.rounds[round].targetLane]}</span></p>
   <div className="ps-bowling-controls" role="group" aria-label="Επιλογή λωρίδας" onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();aim(Math.max(0,Math.min(mission.lanes-1,lane+(e.key==="ArrowLeft"?-1:1))));}}}>
    {labels.map((label,i)=><button key={i} data-lane={i} disabled={phase!=="ready"} aria-pressed={lane===i} onClick={()=>aim(i)}>{label}</button>)}
   </div>
   <p role="status" data-testid="bowling-phase" data-state={phase}>{phase==="ready"?"Η μπάλα είναι έτοιμη.":phase==="rolling"?"Η μπάλα κυλάει…":phase==="hit"?"Ο πύργος έπεσε!":phase==="miss"?"Ας δοκιμάσουμε άλλη λωρίδα.":phase==="error"?"Δεν άνοιξε η σκηνή.":"Φόρτωση…"}</p>
   {phase==="hit"?<button className="ps-primary" onClick={advance}>{round+1===mission.rounds.length?"Ολοκλήρωση":"Επόμενος πύργος"}</button>:phase==="miss"||phase==="error"?<button className="ps-primary" onClick={retry}>Δοκιμάζω ξανά</button>:<button className="ps-primary" disabled={phase!=="ready"} onClick={launch}>Κύλησε την μπάλα</button>}
  </>}
 </section>;
}
