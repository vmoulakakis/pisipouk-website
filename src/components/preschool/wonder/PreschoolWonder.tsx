import { clearPreschoolLocalData } from "@/lib/childPrivacy";
import { lazy, Suspense, useEffect, useState } from "react";
import {
 ArrowLeft, ArrowRight, BookOpen, Compass, Download, Heart, Home, Palette, Play, Printer, RotateCcw, Scissors, Sparkles,
 Volume2, Users, Puzzle, X
} from "lucide-react";
import exteriorScene from "@/assets/pisipouk-exterior.webp";
import classroomScene from "@/assets/pisipouk-classroom.webp";
import arrivalScene from "@/assets/pisipouk-arrival.webp";
import storyScene from "@/assets/pisipouk-story.webp";
import { Drawing } from "../world/Drawing";
import { StoryBook } from "../world/Stories";
import { PreschoolWorld } from "../world/World";
import { speak } from "../world/Game";
import { AGE_PATHS, CRAFTS, type CraftId, type PreschoolAge, craftSvg, saveCraftTemplate } from "./curriculum";
import "./wonder.css";
import { nextMission, type Mission } from "../engine/infinitePlay.mjs";
import { wonderGames, recoveredGames, AGE_MAP, type GameKind } from "../unified/catalog";
import type { V15Game } from "../v15/catalog";
import { FamilyMissions } from "../unified/FamilyMissions";
const RecoveredPlayer = lazy(() => import("../unified/RecoveredPlayer"));
const MagicBowling = lazy(() => import("../engine/MagicBowling"));
const Workshop3D=lazy(()=>import("../engine/Workshop3D"));

type Area = "home" | "games" | "crafts" | "drawing" | "stories" | "village" | "nov17" | "family";
const SCENES:Record<GameKind,string>={
 colors:exteriorScene,shapes:classroomScene,garden:arrivalScene,
 feelings:storyScene,pattern:classroomScene,count:exteriorScene
};
const ROOM_SCENES:Record<Area,string>={
 home:exteriorScene,games:arrivalScene,crafts:classroomScene,
 drawing:classroomScene,stories:storyScene,village:exteriorScene,nov17:storyScene,family:arrivalScene
};
function TextToSpeech({text}:{text:string}){
 const [state,setState]=useState("");
 return <div className="ps-speak"><button type="button" onClick={()=>speak(text,setState)} aria-label="Άκουσε τις οδηγίες στα ελληνικά"><Volume2 size={20}/> Άκουσέ το</button>{state&&<small role="status">{state}</small>}</div>;
}
function GameRoom({age,openRecovered}:{age:PreschoolAge;openRecovered:(g:V15Game)=>void}){
 const [current,setCurrent]=useState<{kind:GameKind;mission:Mission}|null>(null);
 const games=wonderGames(age);
 const [bowling,setBowling]=useState(false);
 const [workshop,setWorkshop]=useState<"catch"|"build"|null>(null);
 if(workshop)return <Suspense fallback={<div role="status">Φόρτωση 3D… <button className="ps-back" onClick={()=>setWorkshop(null)}>Όλα τα παιχνίδια</button></div>}><Workshop3D kind={workshop} age={age} onBack={()=>setWorkshop(null)}/></Suspense>;
 if(bowling)return <Suspense fallback={<div role="status">Φόρτωση 3D… <button className="ps-back" onClick={()=>setBowling(false)}>Όλα τα παιχνίδια</button></div>}><MagicBowling age={age} onBack={()=>setBowling(false)}/></Suspense>;
 return <section className="ps-section" aria-label="Διαδραστικά παιχνίδια">
   <div className="ps-section-title"><span className="ps-eyebrow">ΠΑΙΖΩ ΚΑΙ ΑΝΑΚΑΛΥΠΤΩ</span><h2>Διάλεξε μια μικρή περιπέτεια</h2><p>Πραγματικό παιχνίδι με άγγιγμα ή πληκτρολόγιο, χωρίς χρονόμετρα ή βαθμολογίες.</p></div>
   {current ? <div className="ps-lab"><button className="ps-back" onClick={()=>setCurrent(null)}><ArrowLeft/> Όλα τα παιχνίδια</button><GameActivity key={current.kind+"-"+age} initialMission={current.mission}/></div> :
   <div className="ps-game-grid"><button className="ps-game-card" onClick={()=>setBowling(true)}><span className="ps-game-illustration" aria-hidden="true"><img src={exteriorScene} alt="" loading="lazy"/><span className="ps-scene-sticker">3D</span></span><small>Φυσική κίνηση · G01</small><strong>Οι μαγικές μπάλες</strong><span>Σημάδεψε και κύλησε την μπάλα για να ρίξεις τον πύργο.</span><b>Παίζω 3D <ArrowRight size={18}/></b></button>{age>=1&&<button className="ps-game-card" onClick={()=>setWorkshop("catch")}><span className="ps-game-illustration" aria-hidden="true"><img src={classroomScene} alt="" loading="lazy"/><span className="ps-scene-sticker">3D</span></span><small>Φυσική κίνηση · G15</small><strong>Τα σχήματα στον ουρανό</strong><span>Μετακίνησε το καλάθι και πιάσε τα σχήματα που πέφτουν.</span><b>Παίζω 3D <ArrowRight size={18}/></b></button>}{age>=2&&<button className="ps-game-card" onClick={()=>setWorkshop("build")}><span className="ps-game-illustration" aria-hidden="true"><img src={arrivalScene} alt="" loading="lazy"/><span className="ps-scene-sticker">3D</span></span><small>Κατασκευές · G22</small><strong>Χτίζω το χωριό</strong><span>Άφησε τα τουβλάκια να πέσουν και χτίσε σύμφωνα με τα περιγράμματα.</span><b>Παίζω 3D <ArrowRight size={18}/></b></button>}{games.map(g=><button key={g.id} className="ps-game-card" onClick={()=>setCurrent({kind:g.id,mission:nextMission(g.id,age)})}><span className="ps-game-illustration" aria-hidden="true"><img src={SCENES[g.id]} alt="" loading="lazy"/><span className="ps-scene-sticker">{g.icon}</span></span><small>{g.area}</small><strong>{g.title}</strong><span>{g.detail}</span><b>Παίζω <ArrowRight size={18}/></b></button>)}{recoveredGames(age).map(g=><button key={"v15-"+g.id} className="ps-game-card" onClick={()=>openRecovered(g)}><span className="ps-game-illustration" aria-hidden="true"><img src={g.cover} alt="" loading="lazy"/></span><small>{g.skill}</small><strong>{g.title}</strong><span>{g.intro}</span><b>Παίζω <ArrowRight size={18}/></b></button>)}</div>}
 </section>;
}
function GameActivity({initialMission}:{initialMission:Mission}){
 const [mission,setMission]=useState(initialMission);
 const [step,setStep]=useState(0);
 const [message,setMessage]=useState("");
 const kind=mission.kind;
 const solved=step>=mission.rounds.length;
 const round=mission.rounds[step];
 const stopSpeech=()=>{if("speechSynthesis" in window)window.speechSynthesis.cancel();};
 const reset=()=>{stopSpeech();setMission(nextMission(kind,mission.age));setStep(0);setMessage("");};
 const answer=(id:string)=>{if(!round)return;if(id===round.correct){stopSpeech();setMessage("Το ανακάλυψες! ✨");setStep(v=>Math.min(v+1,mission.rounds.length));}else setMessage("Ας δοκιμάσουμε ξανά. Κοίτα προσεκτικά!");};
 const titles:Record<string,string>={colors:"Τα χρώματα της φύσης",shapes:"Τα σχήματα στον κήπο",pattern:"Το μυστικό μοτίβο",count:"Μετράω αντικείμενα",feelings:"Μαθαίνω τα συναισθήματα",garden:"Ο Σπορούλης μεγαλώνει"};
 const choiceClass=kind==="colors"?"ps-color-choice":kind==="shapes"?"ps-shape-choice":kind==="feelings"?"ps-emotion-choice":"ps-choice-square";
 return <div className="ps-game-stage" data-testid="mission-stage" data-mission-seed={mission.seed} data-mission-kind={kind}>
  <div className="ps-game-meta"><span>ΠΑΙΧΝΙΔΙ ΕΞΕΡΕΥΝΗΣΗΣ</span><button onClick={reset}><RotateCcw size={17}/> Από την αρχή</button></div>
  <h3>{mission.title||titles[kind]}</h3>
  {solved ? <div className="ps-win" role="status"><span aria-hidden="true">🌟 🐻 🌟</span><h4>Τα κατάφερες με τον δικό σου τρόπο!</h4><p>Ποιο μέρος θέλεις να δοκιμάσεις ξανά ή να φτιάξεις με αληθινά υλικά;</p><button className="ps-primary" onClick={reset}><RotateCcw/> Παίζω ξανά</button></div> : <>
   <div className="ps-game-request"><p>{round.prompt}</p><TextToSpeech key={mission.seed+"-"+step} text={round.prompt}/></div>
   {(kind==="colors"||kind==="shapes")&&round.visual.length>0&&<div className="ps-pattern-line" role="img" aria-label={round.description}><span aria-hidden="true">{round.visual[0]}</span></div>}
   {kind==="pattern"&&<div className="ps-pattern-line" role="img" aria-label={round.description}>{round.visual.map((v,i)=><span key={i} aria-hidden="true">{v}</span>)}<span className="ps-questionmark">?</span></div>}
   {kind==="count"&&<div className="ps-apples" role="img" aria-label={round.description}>{round.visual.map((v,i)=><span key={i} aria-hidden="true">{v}</span>)}</div>}
   {kind==="feelings"&&<div className="ps-friend-face" aria-hidden="true">🐻</div>}
   {kind==="garden"&&<div className="ps-garden-visual" role="img" aria-label={round.description}><span className="ps-garden-top">{round.visual[0]}</span></div>}
   <div className={kind==="garden"?"ps-garden-actions":"ps-choices"}>{round.options.map(o=><button key={o.id} data-answer-id={o.id} className={kind==="garden"?"":choiceClass} aria-label={o.label} style={o.color?{background:o.color}:undefined} onClick={()=>answer(o.id)}>{o.glyph&&<span aria-hidden="true">{o.glyph}</span>}<b>{o.label}</b></button>)}</div>
   <p className="ps-gentle-feedback" role="status" aria-live="polite">{message||"Μπορείς να δοκιμάσεις όσες φορές θέλεις."}</p>
   <div className="ps-progress-dots" role="progressbar" aria-label="Πρόοδος δραστηριότητας" aria-valuemin={0} aria-valuemax={mission.rounds.length} aria-valuenow={step}>{mission.rounds.map((_,i)=><span key={i} className={i<step?"finished":""}/>)}</div>
  </>}
 </div>;
}
function CraftStudio({age}:{age:PreschoolAge}){
 const [craftId,setCraftId]=useState<CraftId|null>(null);
 const [step,setStep]=useState(0);
 const [msg,setMsg]=useState("");
 const available=CRAFTS.filter(c=>c.minAge<=age);
 const craft=CRAFTS.find(c=>c.id===craftId);
 useEffect(()=>{setCraftId(null);setStep(0);},[age]);
 const print=()=>{
  if(!craft)return;
  const win=window.open("","_blank");
  if(!win){setMsg("Ο φυλλομετρητής εμπόδισε το παράθυρο. Κατέβασε το SVG και εκτύπωσέ το σε Α4.");return;}
  win.document.open();
  win.document.write('<!doctype html><html lang="el"><head><meta charset="utf-8"><title>Πισιπούκ • Πατρόν Α4</title><style>@page{size:A4;margin:0}body{margin:0}svg{display:block;width:210mm;height:297mm}</style></head><body>'+craftSvg(craft.id)+'</body></html>');
  win.document.close();win.focus();win.print();
 };
 return <section className="ps-section">
  <div className="ps-section-title"><span className="ps-eyebrow">ΤΟ ΕΡΓΑΣΤΗΡΙ ΤΩΝ ΧΕΡΙΩΝ</span><h2>Κατασκευάζω στ’ αλήθεια!</h2><p>Πατρόν Α4 με μεγάλα περιγράμματα και οπτικές οδηγίες. Η κατασκευή γίνεται με ενήλικο.</p></div>
  {craft ? <div className="ps-craft-detail"><button className="ps-back" onClick={()=>{setCraftId(null);setStep(0);setMsg("");}}><ArrowLeft/> Όλες οι κατασκευές</button>
    <div className="ps-craft-layout"><div className="ps-pattern-preview"><div className="ps-pattern-paper"><img alt={`Ασπρόμαυρο πατρόν Α4: ${craft.title}`} src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(craftSvg(craft.id))}`}/></div><div className="ps-pattern-tools"><button onClick={()=>saveCraftTemplate(craft.id)}><Download/> Πατρόν SVG Α4</button><button onClick={print}><Printer/> Εκτύπωση Α4</button></div><p role="status">{msg}</p></div>
    <div className="ps-steps-card"><small>ΚΑΤΑΣΚΕΥΗ ΜΕ ΑΛΗΘΙΝΑ ΥΛΙΚΑ</small><h3>{craft.title}</h3><p className="ps-materials"><b>Χρειαζόμαστε:</b> {craft.materials}</p><div className="ps-step-indicator">{craft.steps.map((s,i)=><button key={i} className={step===i?"active":""} aria-label={`Βήμα ${i+1}: ${s.title}`} aria-current={step===i?"step":undefined} onClick={()=>setStep(i)}>{i+1}</button>)}</div>
      <div className="ps-step-focus"><div className="ps-step-art" aria-hidden="true">{craft.steps[step].icon}</div><span>ΒΗΜΑ {step+1} ΑΠΟ {craft.steps.length}</span><h4>{craft.steps[step].title}</h4><p>{craft.steps[step].help}</p><TextToSpeech text={craft.steps[step].help}/></div>
      <div className="ps-step-controls"><button disabled={step===0} onClick={()=>setStep(v=>v-1)}><ArrowLeft/> Πίσω</button><button className="ps-primary" onClick={()=>{if(step<craft.steps.length-1)setStep(v=>v+1);else setMsg("Μπράβο για την προσπάθεια! Τώρα δοκιμάζουμε έξω από την οθόνη.");}}>{step===craft.steps.length-1?"Το έφτιαξα!":"Επόμενο βήμα"} <ArrowRight/></button></div>
      <div className="ps-educator-note"><b>💬 Συζητάμε μαζί:</b> {craft.question}<p><b>🌳 Εκτός οθόνης:</b> {craft.experience}</p><p><b>⚠️ Ασφάλεια:</b> {craft.safety}</p></div>
    </div></div></div>:
   <div className="ps-craft-grid">{available.map(c=><button key={c.id} className="ps-craft-card" onClick={()=>{setCraftId(c.id);setStep(0);}}><div className="ps-craft-thumb"><img loading="lazy" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(craftSvg(c.id))}`} alt=""/></div><span>{c.subtitle}</span><strong>{c.title}</strong><b>Δες τα βήματα <ArrowRight size={18}/></b></button>)}</div>}
 </section>;
}

const POLYTECHNIC_2026_EPISODES = [
 { title:"1967: Οι στρατιωτικοί κυβερνούν", icon:"🕊️", year:"1967", story:"Το 1967 στην Ελλάδα μια ομάδα στρατιωτικών πήρε την εξουσία. Οι άνθρωποι δεν μπορούσαν να εκφράζονται ελεύθερα και δεν γίνονταν ελεύθερες εκλογές.", plain:"Η ελευθερία σημαίνει ότι μπορούμε να λέμε τη γνώμη μας και να συμμετέχουμε στις αποφάσεις.", question:"Πώς νιώθουμε όταν δεν μας αφήνουν να μιλήσουμε;" },
 { title:"Τι ήθελαν οι άνθρωποι;", icon:"📚", year:"1967–1973", story:"Πολλοί άνθρωποι, και ιδιαίτερα οι νέοι, ζητούσαν ελευθερία, καλύτερη παιδεία και δημοκρατία. Ήθελαν να ακούγεται η φωνή όλων.", plain:"Κάθε παιδί έχει δικαίωμα να μαθαίνει, κι όλοι αξίζουμε σεβασμό.", question:"Γιατί είναι σημαντικό να ακούμε τη γνώμη των άλλων;" },
 { title:"Η αρχή της εξέγερσης", icon:"📣", year:"14 Νοεμβρίου 1973", story:"Στις 14 Νοεμβρίου 1973 φοιτητές συγκεντρώθηκαν στο Πολυτεχνείο. Ενώθηκαν και φώναξαν «Ψωμί – Παιδεία – Ελευθερία!»", plain:"Όταν συνεργαζόμαστε για κάτι δίκαιο, η φωνή μας γίνεται πιο δυνατή.", question:"Τι μπορούμε να καταφέρουμε όλοι μαζί;" },
 { title:"Η φωνή στο ραδιόφωνο", icon:"📻", year:"Νοέμβριος 1973", story:"Μέσα στο Πολυτεχνείο οι φοιτητές έφτιαξαν έναν ραδιοφωνικό σταθμό. Μετέδιδαν μηνύματα και καλούσαν τους ανθρώπους να τους στηρίξουν.", plain:"Το ραδιόφωνο μπορεί να μεταφέρει μία φωνή σε πάρα πολλούς ανθρώπους.", question:"Πώς μπορούμε να μεταφέρουμε ένα καλό μήνυμα;" },
 { title:"Οι άνθρωποι βοηθούν", icon:"🤝", year:"Νοέμβριος 1973", story:"Πολλοί φοιτητές και πολίτες έδειξαν αλληλεγγύη. Πρόσφεραν βοήθεια και στάθηκαν ο ένας δίπλα στον άλλον.", plain:"Αλληλεγγύη σημαίνει ότι δεν αφήνουμε κάποιον μόνο του όταν μας χρειάζεται.", question:"Πώς μπορείς να βοηθήσεις έναν φίλο σου;" },
 { title:"Η δύσκολη νύχτα του Νοέμβρη", icon:"🌙", year:"17 Νοεμβρίου 1973", story:"Τα ξημερώματα της 17ης Νοεμβρίου ο στρατός εισέβαλε στο Πολυτεχνείο με τανκ. Υπήρξε βία, άνθρωποι τραυματίστηκαν και υπήρξαν νεκροί στα γεγονότα της εξέγερσης.", plain:"Ήταν μια πολύ δύσκολη στιγμή. Θυμόμαστε τους ανθρώπους με σεβασμό και μιλάμε για την ειρήνη.", question:"Τι μας βοηθά όταν φοβόμαστε ή στενοχωριόμαστε;" },
 { title:"1974: Επιστρέφει η δημοκρατία", icon:"☀️", year:"1974", story:"Τον Ιούλιο του 1974, μήνες μετά την εξέγερση, τελείωσε η δικτατορία και αποκαταστάθηκε η δημοκρατία στην Ελλάδα.", plain:"Στη δημοκρατία οι πολίτες μπορούν να επιλέγουν τους εκπροσώπους τους με εκλογές.", question:"Πώς αποφασίζουμε δίκαια όταν έχουμε διαφορετικές ιδέες;" },
 { title:"Γιατί θυμόμαστε;", icon:"🌺", year:"17 Νοεμβρίου", story:"Κάθε χρόνο θυμόμαστε τους ανθρώπους που αγωνίστηκαν για ελευθερία, παιδεία και δημοκρατία. Τα κόκκινα γαρύφαλλα είναι σύμβολο μνήμης.", plain:"Η ελευθερία, η ειρήνη, ο σεβασμός και η δημοκρατία αξίζουν τη φροντίδα μας.", question:"Πώς δείχνουμε σεβασμό στους άλλους;" }
] as const;
function PolytechnicNovember2026(){
 return <section className="ps-section" id="polytechneio-2026" aria-label="17 Νοεμβρίου 2026 • Το Πολυτεχνείο">
  <div className="ps-section-title"><span className="ps-eyebrow">ΕΠΕΤΕΙΑΚΟ ΑΦΙΕΡΩΜΑ • 17 ΝΟΕΜΒΡΙΟΥ 2026</span><h2>Μια ιστορία για την ελευθερία 🌺</h2><p>Το Πολυτεχνείο μέσα από οκτώ μικρά επεισόδια, για παιδιά 3–6 ετών. Διαβάζουμε και συζητάμε μαζί με έναν ενήλικο.</p></div>
  <div style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:12,marginBottom:24}}>
    <img src="/preschool-world/bear.webp" alt="Ο Πισιπούκ" style={{width:76,height:76,objectFit:"contain"}} />
    <div><strong style={{display:"block",color:"#174a75"}}>Ο Πισιπούκ μαθαίνει να ακούει, να βοηθά και να θυμάται.</strong><span>8 επεισόδια • ιστορία • συναισθήματα • ερωτήσεις συζήτησης</span></div>
  </div>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,300px),1fr))",gap:16}}>
   {POLYTECHNIC_2026_EPISODES.map((ep,i)=><article key={ep.title} style={{padding:22,borderRadius:24,background:"linear-gradient(160deg,#fff8ec,#eef8ff)",border:"1px solid #e8dfd4",boxShadow:"0 8px 24px #2342a00d"}}>
    <div style={{fontSize:36}} aria-hidden="true">{ep.icon}</div><span style={{color:"#b74754",fontSize:12,fontWeight:800}}>ΕΠΕΙΣΟΔΙΟ {i+1} • {ep.year}</span>
    <h3 style={{fontSize:22,color:"#143c68",margin:"8px 0 14px"}}>{ep.title}</h3><p style={{lineHeight:1.75}}>{ep.story}</p>
    <p style={{background:"#fff",borderRadius:14,padding:12,lineHeight:1.6}}><b>Με απλά λόγια:</b> {ep.plain}</p>
    <p style={{color:"#6c4268",lineHeight:1.6}}><b>💬 Συζητάμε μαζί:</b> {ep.question}</p>
   </article>)}
  </div>
  <div style={{marginTop:26,padding:22,borderRadius:24,background:"linear-gradient(120deg,#fff1df,#e6f7ff)",display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:16}}><div><strong style={{display:"block",fontSize:21,color:"#143c68"}}>🎨 8 νέες διαδραστικές δραστηριότητες</strong><p style={{margin:"8px 0 0",lineHeight:1.6}}>Αντιστοίχιση, ερωτήσεις, ψηφιακή ζωγραφική, δικά μου μηνύματα και εκτυπώσιμες κάρτες Α4.</p></div><a href="/virtual-preschool/november-17-activities" style={{display:"inline-flex",alignItems:"center",gap:8,padding:"14px 22px",borderRadius:999,color:"#fff",background:"#8b4be9",fontWeight:900,textDecoration:"none"}}>Παίζω και δημιουργώ →</a></div>
  <p style={{marginTop:22,fontSize:14,color:"#516071"}}>🖨️ Το εικονογραφημένο βιβλιαράκι Α4 διατίθεται ξεχωριστά. Η παρούσα ενότητα περιλαμβάνει την ψηφιακή αφήγηση των οκτώ επεισοδίων.</p>
 </section>;
}

const MENU: {id:Area;label:string;icon:typeof Home}[] = [
 {id:"home",label:"Αρχική",icon:Home},
 {id:"games",label:"Παιχνίδια",icon:Puzzle},
 {id:"crafts",label:"Κατασκευές",icon:Scissors},
 {id:"drawing",label:"Ζωγραφική",icon:Palette},
 {id:"stories",label:"Ιστορίες",icon:BookOpen},
 {id:"village",label:"16 κόσμοι",icon:Compass},
 {id:"nov17",label:"17 Νοεμβρίου",icon:BookOpen},
 {id:"family",label:"Παίζουμε μαζί",icon:Users}
];
function JourneyHome({age,go}:{age:PreschoolAge;go:(a:Area)=>void}){
 const cards=[
  {id:"games" as Area,title:"Το δάσος των παιχνιδιών",description:"Χρώματα, σχήματα, μοτίβα και μικρές ανακαλύψεις.",eyebrow:"ΠΑΙΖΩ",icon:Puzzle,tone:"mint"},
  {id:"crafts" as Area,title:"Το εργαστήρι του Πισιπούκ",description:"Μεγάλα πατρόν, εικόνες και βήματα με τα χέρια.",eyebrow:"ΚΑΤΑΣΚΕΥΑΖΩ",icon:Scissors,tone:"peach"},
  {id:"drawing" as Area,title:"Το πολύχρωμο ατελιέ",description:"Ζωγραφίζω με το δάχτυλο και κρατάω την εικόνα μου.",eyebrow:"ΖΩΓΡΑΦΙΖΩ",icon:Palette,tone:"lavender"},
  {id:"stories" as Area,title:"Η φωλιά των ιστοριών",description:"Ακούω, παρατηρώ, φαντάζομαι και αφηγούμαι.",eyebrow:"ΑΚΟΥΩ",icon:BookOpen,tone:"sun"},
  {id:"nov17" as Area,title:"17 Νοεμβρίου 2026 • Το Πολυτεχνείο",description:"Οκτώ ιστορίες για την ελευθερία, τη δημοκρατία και τον σεβασμό.",eyebrow:"ΝΕΟ • ΓΙΑ ΠΑΙΔΙΑ 3–6",icon:BookOpen,tone:"peach"},
  {id:"family" as Area,title:"Μικρές οικογενειακές αποστολές",description:"Παίζουμε μαζί και συνεχίζουμε μακριά από την οθόνη.",eyebrow:"ΜΑΖΙ",icon:Users,tone:"mint"},
  {id:"village" as Area,title:"Το μεγάλο χωριό της μάθησης",description:"Εξερευνώ και τους 16 ήδη υπάρχοντες εκπαιδευτικούς κόσμους.",eyebrow:"ΕΞΕΡΕΥΝΩ",icon:Compass,tone:"sky"}
 ];
 return <><section className="ps-hero"><div className="ps-hero-scenery" role="img" aria-label="Εικονογραφημένο χωριό με παιχνίδια, σπίτια και δέντρα"/><div className="ps-hero-shade"/><div className="ps-hero-text"><span className="ps-hero-tag"><Sparkles size={17}/> ΚΑΛΩΣ ΗΡΘΕΣ ΣΤΟ ΧΩΡΙΟ ΜΑΣ!</span><h1>Κάθε μέρα, <em>μια μικρή</em> μαγική ανακάλυψη!</h1><p>{AGE_PATHS[age].promise} Εδώ παίζουμε, δοκιμάζουμε και δημιουργούμε μαζί με τον Πισιπούκ.</p><button className="ps-hero-action" onClick={()=>go("games")}><Play fill="currentColor"/> Ξεκινάμε το παιχνίδι <ArrowRight/></button></div><img className="ps-hero-bear" src="/preschool-world/bear.webp" alt="Ο Πισιπούκ, το χαμογελαστό αρκουδάκι"/></section>
 <section className="ps-welcome-panel"><div><span className="ps-eyebrow">ΜΙΑ ΔΙΑΔΡΟΜΗ ΣΤΑ ΜΕΤΡΑ ΣΟΥ</span><h2>Σήμερα είμαι {AGE_PATHS[age].age} ετών!</h2><p>{AGE_PATHS[age].guidance}</p></div><div className="ps-welcome-sticker"><span>✨</span><b>{AGE_PATHS[age].duration}</b><small>για ένα μικρό παιχνίδι</small></div></section>
 <div className="ps-rooms">{cards.map(({id,title,description,eyebrow,icon:Icon,tone})=><button key={id} className={`ps-room ps-${tone}`} onClick={()=>go(id)}><span className="ps-room-art"><img src={ROOM_SCENES[id]} alt="" loading="lazy"/><Icon size={46} strokeWidth={1.7}/></span><span className="ps-room-body"><small>{eyebrow}</small><strong>{title}</strong><span>{description}</span><b>Μπαίνω <ArrowRight size={16}/></b></span></button>)}</div>
 <aside className="ps-offline"><span>🌿</span><div><strong>Η μεγάλη ανακάλυψη γίνεται έξω από την οθόνη.</strong><p>Μετά από ένα παιχνίδι: ζωγράφισε, χόρεψε, φύτεψε, παίξε και συζήτησε με έναν ενήλικο.</p></div></aside>
 </>;
}
export function PreschoolWonder(){
 const [age,setAge]=useState<PreschoolAge>(1);
 const [area,setArea]=useState<Area>("home");
 const [drawingData,setDrawingData]=useState("");
 const [caregiver,setCaregiver]=useState(false);
 const [recovered,setRecovered]=useState<V15Game|null>(null);
 const changeArea=(a:Area)=>{if("speechSynthesis" in window)window.speechSynthesis.cancel();setArea(a);};
 useEffect(()=>()=>{if(typeof window!=="undefined"&&"speechSynthesis" in window)window.speechSynthesis.cancel();},[]);
 if(recovered) return <Suspense fallback={<main className="ps-main" aria-live="polite"><p>Ο Πισιπούκ ετοιμάζει το παιχνίδι…</p><button className="ps-back" onClick={()=>setRecovered(null)}>Πίσω στα παιχνίδια</button></main>}><RecoveredPlayer game={recovered} age={AGE_MAP[age]} onBack={()=>setRecovered(null)}/></Suspense>;
 if(area==="village") return <div className="ps-wonder"><div className="ps-return-village"><button onClick={()=>changeArea("home")}><ArrowLeft/> Πίσω στη νέα αρχική</button></div><PreschoolWorld/></div>;
 return <div className="ps-wonder" id="ps-wonder"><a className="ps-skip" href="#ps-wonder-content">Μετάβαση στο περιεχόμενο</a>
  <header className="ps-topbar"><button className="ps-brand" onClick={()=>changeArea("home")}><img src="/preschool-world/bear.webp" alt=""/><span><b>ΠΙΣΙΠΟΥΚ</b><small>ΤΟ ΧΩΡΙΟ ΤΗΣ ΜΑΘΗΣΗΣ</small></span></button><nav aria-label="Πλοήγηση δραστηριοτήτων">{MENU.map(({id,label,icon:Icon})=><button key={id} onClick={()=>changeArea(id)} aria-current={area===id?"page":undefined}><Icon size={20}/><span>{label}</span></button>)}</nav><button className="ps-grownup" onClick={()=>setCaregiver(true)}><Users size={19}/> Για μεγάλους</button></header>
  <div className="ps-age-picker" aria-label="Επιλογή ηλικιακής ομάδας"><span>🌟 ΔΙΑΛΕΞΕ ΗΛΙΚΙΑ</span><div>{AGE_PATHS.map((item,i)=><button key={i} onClick={()=>setAge(i as PreschoolAge)} aria-pressed={age===i} style={{"--age-color":item.color} as React.CSSProperties}><b>{item.age}</b><small>ετών</small></button>)}</div><strong>{AGE_PATHS[age].title}</strong></div>
  <main id="ps-wonder-content" className="ps-main">{area!=="home"&&<div className="ps-page-breadcrumb"><button onClick={()=>changeArea("home")}><ArrowLeft size={20}/> Το χωριό μας</button><span>{MENU.find(x=>x.id===area)?.label}</span></div>}
  {area==="home"&&<JourneyHome age={age} go={changeArea}/>}
  {area==="nov17"&&<PolytechnicNovember2026/>}
  {area==="games"&&<GameRoom key={age} age={age} openRecovered={setRecovered}/>}
  {area==="crafts"&&<CraftStudio age={age}/>}
  {area==="family"&&<FamilyMissions age={age}/>}
  {area==="drawing"&&<section className="ps-section"><div className="ps-section-title"><span className="ps-eyebrow">ΤΟ ΠΟΛΥΧΡΩΜΟ ΑΤΕΛΙΕ</span><h2>Το χαρτί είναι δικό σου! 🎨</h2><p>Ζωγράφισε ελεύθερα. Κάθε ιδέα είναι μοναδική!</p></div><Drawing saveData={setDrawingData}/><p className="ps-adult-hint">Ένας ενήλικος μπορεί να αποθηκεύσει ή να εκτυπώσει το έργο. {drawingData?"Η δημιουργία σου είναι έτοιμη!":""}</p></section>}
  {area==="stories"&&<section className="ps-section"><div className="ps-section-title"><span className="ps-eyebrow">Ο ΚΟΣΜΟΣ ΤΩΝ ΠΑΡΑΜΥΘΙΩΝ</span><h2>Άκου και φαντάσου 📖</h2><p>Παραμύθια στα ελληνικά με εικόνες και ερωτήσεις για συζήτηση.</p></div><StoryBook age={age} onComplete={()=>{}}/></section>}
  </main>
  <footer className="ps-footer"><span>🐻 Παίζω • Ανακαλύπτω • Δημιουργώ</span><a href="/">Πίσω στον παιδικό σταθμό Πισιπούκ</a><small>Μαθαίνουμε μαζί με έναν ενήλικο • Χωρίς δημόσιους πίνακες κατάταξης</small></footer>
  {caregiver&&<div className="ps-modal-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setCaregiver(false);}}><section role="dialog" aria-modal="true" aria-labelledby="ps-adult-heading" className="ps-grownup-dialog"><button className="ps-close" onClick={()=>setCaregiver(false)} aria-label="Κλείσιμο"><X/></button><span className="ps-eyebrow">ΓΟΝΕΙΣ ΚΑΙ ΠΑΙΔΑΓΩΓΟΙ</span><h2 id="ps-adult-heading">Εμπειρίες με νόημα, όχι περισσότερη οθόνη.</h2><p>Επιλέξτε ηλικία σύμφωνα με τις δυνατότητες και τα ενδιαφέροντα του παιδιού. Οι χρόνοι είναι ενδεικτικοί. Τα μικρότερα παιδιά χρειάζονται συνεχή συν-παρουσία ενηλίκου.</p><div className="ps-adult-facts"><p><b>NAEYC:</b> παιχνίδι, ανάπτυξη με βάση τις δυνατότητες του κάθε παιδιού.</p><p><b>HighScope:</b> σχεδιάζω, δημιουργώ, συζητώ τι έγινε.</p><p><b>Montessori / Reggio Emilia:</b> αυτενέργεια, επιλογές, υλικά και διερευνητική δημιουργία.</p></div><p><b>Ασφάλεια:</b> Τα πατρόν και η κοπή απαιτούν επίβλεψη. Δεν αποθηκεύουμε ονόματα, βαθμούς ή φωτογραφίες παιδιών σε εξυπηρετητή.</p><p>Δεν χρησιμοποιούμε analytics στην περιοχή παιχνιδιού. Η αφήγηση χρησιμοποιεί μόνο διαθέσιμη τοπική ελληνική φωνή. Οι πρόσφατες αποστολές μένουν στην καρτέλα· η προαιρετική πρόοδος στη συσκευή.</p><button className="ps-primary" onClick={()=>{if(window.confirm("Διαγραφή των τοπικών δεδομένων του Preschool;")){if(clearPreschoolLocalData())window.location.reload();else window.alert("Δεν ήταν δυνατή η πλήρης διαγραφή. Ελέγξτε τις ρυθμίσεις αποθήκευσης του browser.");}}}>Διαγραφή τοπικών δεδομένων Preschool</button><button className="ps-primary" onClick={()=>setCaregiver(false)}><Heart/> Κατάλαβα</button></section></div>}
 </div>;
}
