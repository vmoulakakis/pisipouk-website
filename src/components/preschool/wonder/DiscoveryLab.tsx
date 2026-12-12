import { useEffect, useRef, useState } from "react";
import { BookOpen, Music, Heart, Footprints, Target, CheckCircle2, Volume2, RotateCcw, Users, Palette } from "lucide-react";
import { AGE_PATHS, type PreschoolAge } from "./curriculum";
import { Drawing } from "../world/Drawing";
import "./discovery.css";

type Tab = "music" | "movement" | "story" | "plan" | "art" | "parent";
type Activity = Exclude<Tab,"parent">;
const TABS = [
 {id:"music",label:"Μουσική",icon:Music},{id:"movement",label:"Κίνηση",icon:Footprints},
 {id:"story",label:"Φτιάχνω ιστορία",icon:BookOpen},{id:"plan",label:"Μικρές αποστολές",icon:Target},
 {id:"art",label:"Ατελιέ",icon:Palette},{id:"parent",label:"Για μεγάλους",icon:Users},
] as const;
const NOTES = [
 ["Ντο",261.63,"#f399a8"],["Ρε",293.66,"#ffbe86"],["Μι",329.63,"#f9d66b"],["Φα",349.23,"#a4ddab"],
 ["Σολ",392,"#a7dce8"],["Λα",440,"#aebcf6"],["Σι",493.88,"#d4b8ed"],["Ντο ψηλό",523.25,"#eeb5ce"],
] as const;
const MOVES=[
 ["🦩","Φλαμίνγκο","Σήκωσε το ένα πόδι. Κρατήσου από έναν μεγάλο αν χρειάζεσαι βοήθεια."],
 ["⭐","Αστεράκι","Άνοιξε τα χέρια και τα πόδια. Τεντώσου απαλά."],
 ["🐸","Βατραχάκι","Κάνε ένα μικρό αλματάκι σε ασφαλές, ελεύθερο χώρο."],
 ["🌿","Ήρεμο φύλλο","Κάθισε άνετα και πάρε τρεις αργές αναπνοές."],
] as const;
const HEROES=["ο Πισιπούκ","ένα δελφινάκι","ένα μικρό αστεράκι"] as const;
const OBJECTS=["ένα πολύχρωμο πινέλο","ένα χρυσό κοχύλι","ένα μικρό καραβάκι"] as const;
const PLACES=["στο νησί","στο δάσος","δίπλα στη θάλασσα"] as const;
const MISSIONS=[
 ["music","Παίζω ήχους"],["movement","Κινούμαι με ασφάλεια"],["story","Φτιάχνω μια ιστορία"],["art","Δημιουργώ ένα έργο"],
] as const;
type Progress = {week:string;done:Activity[]};
function weekKey(){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return [d.getFullYear(),d.getMonth()+1,d.getDate()].join("-");}
function initialProgress():Progress{
 const week=weekKey();try{const p=JSON.parse(localStorage.getItem("pisipouk.discovery.progress.v1")||"null");if(p?.week===week&&Array.isArray(p.done))return {week,done:[...new Set<Activity>(p.done.filter((v:unknown)=>["music","movement","story","plan","art"].includes(String(v))))]};}catch{}return {week,done:[]};
}
function say(t:string){if(typeof window==="undefined"||!("speechSynthesis" in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="el-GR";u.rate=.85;window.speechSynthesis.speak(u);}
function stopSpeech(){if(typeof window!=="undefined"&&"speechSynthesis" in window)window.speechSynthesis.cancel();}

export function DiscoveryLab({age}:{age:PreschoolAge}){
 const [tab,setTab]=useState<Tab>("music");
 const [progress,setProgress]=useState<Progress>(initialProgress);
 const [sound,setSound]=useState(true);
 const [note,setNote]=useState("");
 const audio=useRef<AudioContext|null>(null);
 const [move,setMove]=useState(0);
 const [hero,setHero]=useState(0),[object,setObject]=useState(0),[place,setPlace]=useState(0);
 const [story,setStory]=useState<string[]|null>(null);
 const [plan,setPlan]=useState<Activity|null>(null);
 const [review,setReview]=useState("");
 const [drawing,setDrawing]=useState("");
 const [limit,setLimit]=useState(()=>{try{const n=Number(localStorage.getItem("pisipouk.discovery.limit.v1")||10);return [5,10,15,20].includes(n)?n:10;}catch{return 10;}});
 const [minutes,setMinutes]=useState(0);
 const [adult,setAdult]=useState(false);
 const [saved,setSaved]=useState("");
 useEffect(()=>{const t=window.setInterval(()=>{if(!document.hidden)setMinutes(m=>m+1);},60000);return()=>{window.clearInterval(t);stopSpeech();if(audio.current)void audio.current.close().catch(()=>{});};},[]);
 useEffect(()=>{if(!sound)stopSpeech();},[sound]);
 const navigate=(t:Tab)=>{stopSpeech();setTab(t);if(t==="parent")setAdult(false);};
 const done=(id:Activity)=>{setProgress(p=>{const current=p.week===weekKey()?p:{week:weekKey(),done:[]};const next={week:current.week,done:[...new Set([...current.done,id])]};try{localStorage.setItem("pisipouk.discovery.progress.v1",JSON.stringify(next));}catch{}return next;});};
 const play=(name:string,freq:number)=>{setNote(name);if(!sound)return;try{const ctx=audio.current||(audio.current=new AudioContext());void ctx.resume().catch(()=>{});const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="triangle";osc.frequency.value=freq;gain.gain.setValueAtTime(.12,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.5);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.52);}catch{}};
 const createStory=()=>{stopSpeech();const h=HEROES[hero],o=OBJECTS[object],p=PLACES[place];setStory([ `Μια όμορφη μέρα ${p}, ${h} βρήκε ${o}. Τι να μπορούσε να κάνει με αυτό;`, `Ο ήρωας κάλεσε έναν φίλο. Μαζί δοκίμασαν μια ιδέα και βοήθησαν ο ένας τον άλλο.`, `Το ταξίδι τους τελείωσε με χαρά. Ανακάλυψαν ότι όταν συνεργαζόμαστε, μπορούμε να φτιάξουμε υπέροχα πράγματα.`]);};
 const complete= (id:Activity) => <button type="button" className="ps-primary" onClick={()=>done(id)}><CheckCircle2 size={18}/>{progress.done.includes(id)?"Το ολοκλήρωσα ✓":"Ολοκλήρωσα τη δραστηριότητα"}</button>;
 return <section className="ps-section ps-discovery" aria-label="Εργαστήρια μικρών εξερευνητών">
  <div className="ps-section-title"><span className="ps-eyebrow">ΜΑΘΑΙΝΩ ΜΕ ΤΗΝ ΟΙΚΟΓΕΝΕΙΑ</span><h2>Τα εργαστήρια του Πισιπούκ</h2><p>{AGE_PATHS[age].age} ετών • Παίζουμε χωρίς πίεση και χωρίς δημόσια κατάταξη.</p></div>
  <div className="pd-toolbar"><button type="button" onClick={()=>setSound(v=>!v)} aria-pressed={sound}><Volume2 size={18}/> Ήχος {sound?"ενεργός":"κλειστός"}</button><span>Χρόνος εδώ: {minutes}′</span></div>
  {minutes>=limit&&<p role="status" className="pd-notice">Ώρα για ένα μικρό διάλειμμα! Μπορούμε να συνεχίσουμε το παιχνίδι εκτός οθόνης.</p>}
  <nav className="pd-tabs" aria-label="Εργαστήρια">{TABS.map(({id,label,icon:Icon})=><button type="button" key={id} onClick={()=>navigate(id)} aria-current={tab===id?"page":undefined}><Icon size={22}/>{label}</button>)}</nav>
  {tab==="music"&&<div className="pd-panel"><h3>Το πολύχρωμο ξυλόφωνο</h3><p>Πάτησε τις νότες και φτιάξε δική σου μουσική.</p><div className="pd-notes">{NOTES.slice(0,age===0?5:8).map(([name,freq,color])=><button type="button" key={name} style={{background:color}} onClick={()=>play(name,freq)} aria-label={"Νότα "+name}>{name}</button>)}</div><p role="status">{note?"Άκουσες: "+note:"Διάλεξε μία νότα."}</p>{complete("music")}</div>}
  {tab==="movement"&&<div className="pd-panel"><h3>Κινούμαι σαν ζωάκι</h3><p className="pd-notice">Με έναν μεγάλο δίπλα σου, σε ελεύθερο χώρο. Χωρίς χρονόμετρο.</p><div className="pd-move"><span aria-hidden="true">{MOVES[move][0]}</span><h4>{MOVES[move][1]}</h4><p>{MOVES[move][2]}</p></div><div className="pd-actions"><button type="button" disabled={move===0} onClick={()=>setMove(v=>v-1)}>Προηγούμενο</button><button type="button" disabled={move===MOVES.length-1} onClick={()=>setMove(v=>v+1)}>Επόμενο</button>{sound&&<button type="button" onClick={()=>say(MOVES[move][2])}>Άκουσε</button>}</div>{complete("movement")}</div>}
  {tab==="story"&&<div className="pd-panel"><h3>Φτιάχνω το δικό μου παραμύθι</h3><p>Διάλεξε τρία στοιχεία. Η ιστορία φτιάχνεται στη συσκευή σου, χωρίς να στείλουμε στοιχεία παιδιού.</p><div className="pd-options">{[[HEROES,hero,setHero,"Ήρωας"],[OBJECTS,object,setObject,"Αντικείμενο"],[PLACES,place,setPlace,"Μέρος"]].map((item,i)=>{const [values,value,set,label]=item as [readonly string[],number,(v:number)=>void,string];return <fieldset key={i}><legend>{label}</legend>{values.map((v,j)=><button type="button" key={v} aria-pressed={value===j} onClick={()=>{set(j);setStory(null);stopSpeech();}}>{v}</button>)}</fieldset>;})}</div><button type="button" className="ps-primary" onClick={createStory}>Δημιούργησε ιστορία</button>{story&&<div className="pd-story">{story.map((line,i)=><p key={i}>{line}</p>)}{sound&&<button type="button" onClick={()=>say(story.join(" "))}>Άκουσε το παραμύθι</button>}{complete("story")}</div>}</div>}
  {tab==="plan"&&<div className="pd-panel"><h3>Σχεδιάζω • Κάνω • Συζητώ</h3><p>Διάλεξε μία μικρή αποστολή για αυτή την εβδομάδα.</p><div className="pd-actions">{MISSIONS.map(([id,label])=><button type="button" key={id} aria-pressed={plan===id} onClick={()=>{setPlan(id);setReview("");}}>{progress.done.includes(id)?"✓ ":""}{label}</button>)}</div>{plan&&<div className="pd-story"><p>Πρώτα σκέψου: τι θέλεις να ανακαλύψεις;</p><button type="button" className="ps-primary" onClick={()=>navigate(plan)}>Πάμε στη δραστηριότητα</button>{progress.done.includes(plan)&&<><p>Πώς ένιωσες; Συζήτησέ το με έναν μεγάλο.</p><div className="pd-actions">{["Μου άρεσε","Θέλω να ξαναδοκιμάσω","Χρειάστηκα βοήθεια"].map(v=><button type="button" key={v} aria-pressed={review===v} onClick={()=>setReview(v)}>{v}</button>)}</div>{review&&complete("plan")}</>}</div>}</div>}
  {tab==="art"&&<div className="pd-panel"><h3>Ελεύθερο ατελιέ</h3><p>Ζωγράφισε με όποιο χρώμα θέλεις. Η δημιουργία είναι δική σου.</p><Drawing saveData={setDrawing}/>{drawing&&<p role="status">Η ζωγραφιά είναι έτοιμη.</p>}{complete("art")}</div>}
  {tab==="parent"&&<div className="pd-panel"><h3>Για γονείς και παιδαγωγούς</h3>{!adult?<><p>Οι παρακάτω επιλογές απευθύνονται στον ενήλικο που συνοδεύει το παιδί.</p><button type="button" className="ps-primary" onClick={()=>setAdult(true)}>Συνέχεια για ενήλικο</button></>:<><p>Εμφανίζονται μόνο δραστηριότητες που δηλώθηκαν ολοκληρωμένες στη συγκεκριμένη συσκευή. Δεν αξιολογούμε τις ικανότητες του παιδιού.</p><div className="pd-actions">{MISSIONS.map(([id,label])=><span className="pd-status" key={id}>{progress.done.includes(id)?"✓ ":"○ "}{label}</span>)}</div><p>Ολοκληρωμένες: {MISSIONS.filter(([id])=>progress.done.includes(id)).length} / {MISSIONS.length}</p><label>Ενδεικτική υπενθύμιση διαλείμματος <select value={limit} onChange={e=>{const n=Number(e.target.value);setLimit(n);try{localStorage.setItem("pisipouk.discovery.limit.v1",String(n));}catch{}setSaved("Η επιλογή αποθηκεύτηκε σε αυτή τη συσκευή.");}}>{[5,10,15,20].map(n=><option key={n} value={n}>{n} λεπτά</option>)}</select></label><p role="status">{saved}</p><p>Δεν αποθηκεύονται ονόματα, φωτογραφίες ή βαθμολογίες. Η υπενθύμιση δεν αποτελεί γονικό κλείδωμα.</p><button type="button" onClick={()=>{if(!window.confirm("Διαγραφή τοπικής προόδου;"))return;setProgress({week:weekKey(),done:[]});try{localStorage.removeItem("pisipouk.discovery.progress.v1");}catch{}}}><RotateCcw size={16}/> Μηδενισμός τοπικής προόδου</button></>}</div>}
 </section>;
}
