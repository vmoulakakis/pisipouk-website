import {useEffect,useRef,useState} from "react";
import {nextWorkshopMission,type WorkshopKind} from "./workshopMission";
import {createWorkshopScene,type WorkshopHandle,type WorkshopState} from "./workshopScene";
import {speakLocalGreek,stopChildSpeech} from "@/lib/childVoice";
import "./magicBowling.css";
export default function Workshop3D({kind,age,onBack}:{kind:WorkshopKind;age:number;onBack:()=>void}){
 const [mission,setMission]=useState(()=>nextWorkshopMission(kind,age)),[lane,setLane]=useState(0),[attempt,setAttempt]=useState(0);
 const [state,setState]=useState<WorkshopState>({phase:"idle",round:0,counts:Array(mission.lanes).fill(0)}),[ready,setReady]=useState(false),[error,setError]=useState(false),[voice,setVoice]=useState("");
 const canvas=useRef<HTMLCanvasElement>(null),handle=useRef<WorkshopHandle|null>(null);
 useEffect(()=>{const abort=new AbortController();if(!canvas.current)return;
  createWorkshopScene(canvas.current,mission,abort.signal,s=>{if(!abort.signal.aborted)setState(s);},i=>{if(!abort.signal.aborted)setLane(i);},()=>{if(!abort.signal.aborted){setError(true);setReady(false);}}).then(h=>{if(h&&!abort.signal.aborted){handle.current=h;setReady(true);}}).catch(()=>{if(!abort.signal.aborted)setError(true);});
  return()=>{abort.abort();handle.current=null;stopChildSpeech();};
 },[mission,attempt]);
 function reset(fresh:boolean){setReady(false);setError(false);setLane(0);setState({phase:"idle",round:0,counts:Array(mission.lanes).fill(0)});if(fresh)setMission(nextWorkshopMission(kind,age));else setAttempt(n=>n+1);}
 const title=kind==="catch"?"Τα σχήματα στον ουρανό":"Χτίζω το χωριό";
 const prompt=kind==="catch"?"Μετακίνησε το καλάθι κάτω από το φωτεινό στεφάνι. Άφησε το σχήμα να πέσει. Μπορείς να μετακινήσεις το καλάθι όσο πέφτει.":"Διάλεξε ένα οικόπεδο. Άφησε ένα τουβλάκι να πέσει και να στηριχτεί. Γέμισε κάθε περίγραμμα με όσα τουβλάκια χρειάζεται.";
 const complete=state.phase==="complete";
 const labels=mission.lanes===2?["Αριστερά","Δεξιά"]:["Αριστερά","Κέντρο","Δεξιά"];
 return <section className="ps-bowling" data-testid="workshop-3d" data-kind={kind} data-seed={mission.seed} aria-labelledby="workshop-title">
 <button className="ps-back" onClick={onBack}>← Όλα τα παιχνίδια</button>
 <div className="ps-bowling-head"><div><small>{kind==="catch"?"G15":"G22"} · ΠΑΙΧΝΙΔΙ ΦΥΣΙΚΗΣ 3D</small><h2 id="workshop-title">{title}</h2></div><img src="/preschool-world/bear.webp" alt="Ο Πισιπούκ"/></div>
 <p>{prompt}</p><button className="ps-back" onClick={()=>speakLocalGreek(prompt,setVoice)}>Άκουσε τις οδηγίες</button>{voice&&<p role="status">{voice}</p>}
 <div className="ps-bowling-board"><canvas ref={canvas} aria-label={kind==="catch"?"Τρισδιάστατα σχήματα που πέφτουν και κινούμενο καλάθι":"Τρισδιάστατα οικόπεδα και τουβλάκια"} />{!ready&&<p className="ps-bowling-overlay" role={error?"alert":"status"}>{error?"Το 3D δεν είναι διαθέσιμο. Δοκίμασε ξανά ή επέστρεψε στα παιχνίδια.":"Ετοιμάζουμε το παιχνίδι…"}</p>}</div>
 {kind==="catch"&&!complete?<p>Στεφάνι: {labels[mission.targets[state.round]]} · {["σφαίρα","κύβος","κύλινδρος"][mission.shapes[state.round]]} · Βρήκες {state.round} από {mission.targets.length}</p>:kind==="build"?<p>{mission.heights.map((n,i)=>labels[i]+": "+(state.counts[i]??0)+"/"+n).join(" · ")}</p>:null}
 <div className="ps-bowling-controls" role="group" aria-label="Μετακίνηση" onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();handle.current?.aim(Math.max(0,Math.min(mission.lanes-1,lane+(e.key==="ArrowLeft"?-1:1))));}}}>
 {labels.map((label,i)=><button key={i} data-lane={i} aria-pressed={lane===i} disabled={!ready||complete||(kind==="build"&&state.phase==="moving")} onClick={()=>handle.current?.aim(i)}>{label}</button>)}
 </div>
 <p role="status" data-testid="workshop-phase" data-state={error?"error":!ready?"loading":state.phase}>{error?"Δεν άνοιξε η σκηνή.":complete?"Τα κατάφερες!":state.phase==="moving"?"Παρατήρησε την κίνηση…":state.phase==="miss"?"Δοκίμασε ξανά.":state.phase==="success"?"Μπράβο, συνεχίζουμε!":"Έτοιμο για παιχνίδι."}</p>
 {complete?<button className="ps-primary" onClick={()=>reset(true)}>Νέα αποστολή 3D</button>:error?<button className="ps-primary" onClick={()=>reset(false)}>Δοκιμάζω ξανά</button>:<button className="ps-primary" disabled={!ready||state.phase==="moving"||(kind==="build"&&state.counts[lane]>=mission.heights[lane])} onClick={()=>handle.current?.start(lane)}>{kind==="catch"?"Άφησε το σχήμα":"Άφησε το τουβλάκι"}</button>}
 </section>;
}
