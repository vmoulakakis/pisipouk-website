import { useEffect, useRef, useState } from "react";
import { nextMission, type Mission } from "../engine/infinitePlay.mjs";
import { ArrowLeft, Check, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import { PisipoukCharacter, type PisipoukMood } from "./PisipoukCharacter";
import type { V15Age, V15Game } from "./catalog";
export { V15_GAMES } from "./catalog";
export type { V15Age, V15GameId, V15Game } from "./catalog";

function within(x:number,y:number,el:HTMLElement|null){
  if(!el)return false;
  const r=el.getBoundingClientRect();
  return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
}

function DragThing({children,label,onDrop,onActivate,selected=false,disabled=false}:{children:React.ReactNode;label:string;onDrop:(x:number,y:number)=>boolean;onActivate:()=>void;selected?:boolean;disabled?:boolean}){
  const start=useRef<{x:number;y:number}|null>(null);
  const [delta,setDelta]=useState<{x:number;y:number}|null>(null);
  const dragged=useRef(false);
  return <button
    className={`pv15-drag ${delta?"dragging":""}`}
    aria-label={label}
    aria-pressed={selected}
    disabled={disabled}
    onClick={e=>{if(e.detail===0||!dragged.current)onActivate();dragged.current=false;}}
    style={delta?{transform:`translate3d(${delta.x}px,${delta.y}px,0) scale(1.07)`,zIndex:50}:undefined}
    onPointerDown={e=>{if(disabled)return;dragged.current=false;e.currentTarget.setPointerCapture(e.pointerId);start.current={x:e.clientX,y:e.clientY};setDelta({x:0,y:0})}}
    onPointerCancel={()=>{start.current=null;setDelta(null);}}
    onPointerMove={e=>{if(!start.current||!e.currentTarget.hasPointerCapture(e.pointerId))return;setDelta({x:e.clientX-start.current.x,y:e.clientY-start.current.y})}}
    onPointerUp={e=>{if(!start.current)return;const moved=Math.hypot(e.clientX-start.current.x,e.clientY-start.current.y)>6;dragged.current=moved;start.current=null;setDelta(null);if(!moved)return;const ok=onDrop(e.clientX,e.clientY);if(!ok&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches)e.currentTarget.animate([{transform:"translateX(0)"},{transform:"translateX(-8px)"},{transform:"translateX(8px)"},{transform:"translateX(0)"}],{duration:240})}}
  >{children}</button>
}

function GameShell({game,mood,message,necklace=[],children,onBack,onReset}:{game:V15Game;mood:PisipoukMood;message:string;necklace?:string[];children:React.ReactNode;onBack:()=>void;onReset:()=>void}){
  return <div className="pv15-play" role="dialog" aria-modal="true" aria-label={game.title}>
    <div className="pv15-play-bg" style={{backgroundImage:`linear-gradient(180deg,#15244e22,#15244e55),url(${game.cover})`}}/>
    <header className="pv15-playbar">
      <button onClick={onBack}><ArrowLeft/> Πίσω</button>
      <div><small>{game.skill}</small><b>{game.title}</b></div>
      <button onClick={onReset}><RotateCcw/> Ξανά</button>
    </header>
    <div className="pv15-play-grid">
      <aside className="pv15-companion"><PisipoukCharacter mood={mood} necklace={necklace} speech={message}/></aside>
      <main className="pv15-board">{children}</main>
    </div>
  </div>
}

function Bead({color,shape}:{color:string;shape:"round"|"star"|"flower"}){
  return <span className={`pv15-bead ${shape}`} style={{"--bead":color} as React.CSSProperties}><i/></span>
}

function NecklaceGame({game,onBack,mission,onReset}:{game:V15Game;onBack:()=>void;mission:Mission;onReset:()=>void}){
  const zone=useRef<HTMLDivElement>(null);
  const [beads,setBeads]=useState<string[]>([]);
  const [phase,setPhase]=useState<"string"|"tie"|"wear">("string");
  const palette=["#ff4f83","#ffd23f","#4db5ef","#7455e8","#48c47d","#ff9250"];
  const colors=mission.order.map(i=>palette[Number(i)]);
  const shapes=mission.targets as ("round"|"star"|"flower")[];
  const reset=onReset;
  const message=phase==="wear"?"Το έφτιαξες για μένα! Το φοράω!":phase==="tie"?"Τώρα ένωσε τις δύο άκρες.":"Πέρασε "+mission.goal+" χάντρες στο κορδόνι όπως σου αρέσει.";
  return <GameShell game={game} mood={phase==="wear"?"proud":phase==="tie"?"think":"wave"} necklace={phase==="wear"?beads:[]} message={message} onBack={onBack} onReset={reset}>
    <div className="pv15-necklace-world">
      <div className="pv15-workbench">
        <div ref={zone} className="pv15-thread-zone">
          <svg viewBox="0 0 700 250" aria-hidden="true"><path className={phase!=="string"?"closing":""} d="M80 55 Q350 275 620 55" fill="none" stroke="#f7e2ba" strokeWidth="10" strokeLinecap="round"/><circle cx="80" cy="55" r="13" fill="#f7e2ba"/><circle cx="620" cy="55" r="13" fill="#f7e2ba"/></svg>
          <div className="pv15-thread-beads">{beads.map((c,i)=><Bead key={i} color={c} shape={shapes[colors.indexOf(c)%shapes.length]}/>)}</div>
          {beads.length<mission.goal&&<div className="pv15-hint">Άφησε εδώ τη χάντρα</div>}
        </div>
        <div className="pv15-tray">
          {colors.map((c,i)=><DragThing key={c} label="Χάντρα" disabled={phase!=="string"||beads.length>=mission.goal} onActivate={()=>setBeads(v=>[...v,c].slice(0,mission.goal))} onDrop={(x,y)=>{if(!within(x,y,zone.current))return false;setBeads(v=>[...v,c].slice(0,mission.goal));return true}}><Bead color={c} shape={shapes[i%shapes.length]}/></DragThing>)}
        </div>
        {beads.length>=mission.goal&&phase==="string"&&<button className="pv15-primary" onClick={()=>setPhase("tie")}><Check/> Δένω το κολιέ</button>}
        {phase==="tie"&&<button className="pv15-primary magic" onClick={()=>setPhase("wear")}><Sparkles/> Το δίνω στον Πισιπούκ</button>}
        {phase==="wear"&&<div className="pv15-reward">✨ Το δώρο σου έγινε μέρος του κόσμου του Πισιπούκ.</div>}
      </div>
    </div>
  </GameShell>
}

const FOODS=[
  {id:"apple",label:"μήλο",kind:"fruit",color:"#eb4354"},
  {id:"banana",label:"μπανάνα",kind:"fruit",color:"#f8cf34"},
  {id:"carrot",label:"καρότο",kind:"veg",color:"#ff812d"},
  {id:"berry",label:"φράουλα",kind:"fruit",color:"#ef3e69"},
  {id:"cookie",label:"μπισκότο",kind:"treat",color:"#c88a58"},
];

function Food({id,color}:{id:string;color:string}){
  return <span className={`pv15-food food-${id}`} style={{"--food":color} as React.CSSProperties}><i/><b/></span>
}

function FeedGame({game,onBack,mission,onReset}:{game:V15Game;onBack:()=>void;mission:Mission;onReset:()=>void}){
  const mouth=useRef<HTMLDivElement>(null);
  const [eaten,setEaten]=useState<string[]>([]);
  const menu=mission.targets.map(id=>FOODS.find(f=>f.id===id)!.label).join(", ");
  const [msg,setMsg]=useState("Το πικνίκ μας: "+menu+".");
  const [mood,setMood]=useState<PisipoukMood>("wave");
  const goal=mission.goal;
  const reset=onReset;
  const done=eaten.length>=goal;
  const feed=(id:string)=>{if(!mission.targets.includes(id)){setMood("think");setMsg("Σήμερα διαλέγουμε: "+menu+".");return;}setEaten(v=>v.includes(id)?v:[...v,id]);setMood("happy");setMsg("Σήμερα διαλέγουμε: "+menu+".");};
  return <GameShell game={game} mood={done?"happy":mood} message={done?"Χόρτασα! Ευχαριστώ που έφτιαξες το πικνίκ μαζί μου.":msg} onBack={onBack} onReset={reset}>
    <div className="pv15-feed-world">
      <div ref={mouth} className="pv15-mouth-target"><span>δώσε εδώ</span></div>
      <div className="pv15-picnic">
        {mission.order.map(id=>FOODS.find(f=>f.id===id)!).map(f=>!eaten.includes(f.id)&&<DragThing key={f.id} label={f.label} disabled={done} onActivate={()=>feed(f.id)} onDrop={(x,y)=>{
          if(!within(x,y,mouth.current))return false;
          feed(f.id);return true;
        }}><Food id={f.id} color={f.color}/><small>{f.label}</small></DragThing>)}
      </div>
      {done&&<div className="pv15-reward">🍎 Δοκίμασες διαφορετικά φαγητά με τον Πισιπούκ.</div>}
    </div>
  </GameShell>
}

const SORT=[
  {id:"r1",label:"κόκκινο μήλο",c:"red",type:"apple"},
  {id:"r2",label:"κόκκινο λουλούδι",c:"red",type:"flower"},
  {id:"b1",label:"μπλε ψάρι",c:"blue",type:"fish"},
  {id:"b2",label:"μπλε σταγόνα",c:"blue",type:"drop"},
  {id:"y1",label:"κίτρινος ήλιος",c:"yellow",type:"sun"},
  {id:"y2",label:"κίτρινο αστέρι",c:"yellow",type:"star"},
] as const;

function SortObject({type}:{type:string}){return <span className={`pv15-sort-object obj-${type}`}><i/><b/></span>}

function SortGame({game,onBack,mission,onReset}:{game:V15Game;onBack:()=>void;mission:Mission;onReset:()=>void}){
  const refs={red:useRef<HTMLDivElement>(null),blue:useRef<HTMLDivElement>(null),yellow:useRef<HTMLDivElement>(null)};
  const [placed,setPlaced]=useState<string[]>([]);
  const [msg,setMsg]=useState("Βρες ποια χρώματα ταιριάζουν μεταξύ τους.");
  const [mood,setMood]=useState<PisipoukMood>("wave");
  const reset=onReset;
  const items=mission.targets.map(id=>SORT.find(o=>o.id===id)!);
  const done=placed.length===items.length;
  const [selected,setSelected]=useState<string|null>(null);
  const place=(id:string,target:string)=>{const o=items.find(item=>item.id===id);if(!o||placed.includes(id))return;if(target!==o.c){setMood("think");setMsg("Κοίτα ξανά. Πού βλέπεις το ίδιο χρώμα;");return;}setPlaced(v=>v.includes(id)?v:[...v,id]);setSelected(null);setMood("happy");setMsg("Ναι! Ίδιο χρώμα.");};
  return <GameShell game={game} mood={done?"happy":mood} message={done?"Τα βρήκες όλα! Κάθε χρώμα βρήκε το σπίτι του.":msg} onBack={onBack} onReset={reset}>
    <div className="pv15-sort-world">
      <div className="pv15-loose-objects">{items.filter(o=>!placed.includes(o.id)).map(o=><DragThing key={o.id} label={o.label} selected={selected===o.id} onActivate={()=>{setSelected(o.id);setMsg("Διάλεξε το καλάθι με το ίδιο χρώμα.");}} onDrop={(x,y)=>{
        const target=(Object.keys(refs) as Array<keyof typeof refs>).find(k=>within(x,y,refs[k].current));
        if(!target)return false;
        place(o.id,target);return true;
      }}><SortObject type={o.type}/></DragThing>)}</div>
      <div className="pv15-baskets">
        {mission.order.map(id=>{const key=id as keyof typeof refs;return <div key={id} ref={refs[key]} className={"pv15-basket "+id}><button type="button" className="pv15-basket-choice" aria-label={{red:"Κόκκινο καλάθι",blue:"Μπλε καλάθι",yellow:"Κίτρινο καλάθι"}[key]} onClick={()=>{if(selected)place(selected,key);}}><span/><b>{{red:"ΚΟΚΚΙΝΟ",blue:"ΜΠΛΕ",yellow:"ΚΙΤΡΙΝΟ"}[key]}</b></button></div>})}
      </div>
      {done&&<div className="pv15-reward">🌈 Ο κόσμος έγινε πιο τακτοποιημένος.</div>}
    </div>
  </GameShell>
}

const NOTES=[
  {id:"dog",hz:261.63,color:"#ff7d5d",name:"Ντο"},
  {id:"cat",hz:329.63,color:"#5bb8ec",name:"Μι"},
  {id:"rabbit",hz:392,color:"#f2a8cf",name:"Σολ"},
  {id:"bear",hz:523.25,color:"#8d63e9",name:"Ντο"},
];

function playTone(ctx:AudioContext|null,hz:number){
  if(!ctx||ctx.state==="closed")return;
  try{const osc=ctx.createOscillator();const gain=ctx.createGain();osc.type="triangle";osc.frequency.value=hz;gain.gain.setValueAtTime(.001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.12,ctx.currentTime+.03);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.44);osc.connect(gain);gain.connect(ctx.destination);osc.onended=()=>{osc.disconnect();gain.disconnect();};osc.start();osc.stop(ctx.currentTime+.46)}catch{}
}

function MusicGame({game,age,onBack,mission,onReset}:{game:V15Game;age:V15Age;onBack:()=>void;mission:Mission;onReset:()=>void}){
  const [active,setActive]=useState<string|null>(null);
  const [count,setCount]=useState(0);
  const [msg,setMsg]=useState("Άγγιξε τα ζωάκια και άκου τη μπάντα!");
  const [challenge,setChallenge]=useState<string[]>([]);
  const [input,setInput]=useState<string[]>([]);
  const reset=onReset;
  const timers=useRef<ReturnType<typeof setTimeout>[]>([]);
  const audio=useRef<AudioContext|null>(null);
  const unlock=()=>{try{const AC=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!AC)return;if(!audio.current)audio.current=new AC();void audio.current.resume().catch(()=>{});}catch{}};
  const tone=(hz:number)=>playTone(audio.current,hz);
  const [playing,setPlaying]=useState(false);
  const later=(fn:()=>void,ms:number)=>{const id=setTimeout(()=>{timers.current=timers.current.filter(t=>t!==id);fn()},ms);timers.current.push(id);};
  useEffect(()=>()=>{timers.current.forEach(clearTimeout);timers.current=[];const ctx=audio.current;audio.current=null;if(ctx)void ctx.close().catch(()=>{});},[]);
  const hit=(id:string)=>{
    const note=NOTES.find(n=>n.id===id)!;unlock();tone(note.hz);setActive(id);later(()=>setActive(null),330);setCount(v=>v+1);
    if(challenge.length){const next=[...input,id];if(challenge[next.length-1]!==id){setInput([]);setMsg("Άκου ξανά. Ο ρυθμός περιμένει!");return}setInput(next);if(next.length===challenge.length){setChallenge([]);setInput([]);setMsg("Το έπαιξες! Τώρα φτιάξε τον δικό σου ρυθμό.")}}
  };
  const startChallenge=()=>{
    unlock();const seq=mission.sequence;setChallenge(seq);setInput([]);setMsg("Άκου προσεκτικά και παίξ' το μετά.");
    setPlaying(true);seq.forEach((id,i)=>later(()=>{const n=NOTES.find(x=>x.id===id)!;tone(n.hz);setActive(id);later(()=>setActive(null),220)},i*520));later(()=>setPlaying(false),seq.length*520);
  };
  return <GameShell game={game} mood={active?"dance":count>4?"happy":"wave"} message={msg} onBack={onBack} onReset={reset}>
    <div className="pv15-music-world">
      <div className="pv15-stage-lights"><i/><i/><i/><i/></div>
      <div className="pv15-band">{mission.order.map(id=>NOTES.find(n=>n.id===id)!).map(n=>{const i=NOTES.indexOf(n);return <button disabled={playing} aria-label={"Παίξε "+({dog:"σκυλάκι",cat:"γατάκι",rabbit:"λαγουδάκι",bear:"αρκουδάκι"} as Record<string,string>)[n.id]} data-note-id={n.id} key={n.id} className={`pv15-musician ${active===n.id?"active":""}`} style={{"--note":n.color} as React.CSSProperties} onClick={()=>hit(n.id)}><span className={`animal a${i}`}><i/><b/></span><span className="instrument">{i===0?"🥁":i===1?"🎹":i===2?"🪘":"🔔"}</span><small>{n.name}</small></button>})}</div>
      <div className="pv15-music-actions"><button disabled={playing} onClick={()=>{unlock();setChallenge([]);setInput([]);setPlaying(true);mission.sequence.forEach((id,i)=>later(()=>{const n=NOTES.find(x=>x.id===id)!;tone(n.hz);setActive(id);later(()=>setActive(null),220)},i*520));later(()=>setPlaying(false),mission.sequence.length*520)}}><Volume2/> Παίζει η μπάντα</button>{age!=="2-3"&&<button className="primary" disabled={playing} onClick={startChallenge}><Sparkles/> Αντέγραψε τον ρυθμό</button>}</div>
    </div>
  </GameShell>
}

function V15Session({game,age,onBack}:{game:V15Game;age:V15Age;onBack:()=>void}){
 const band=({"2-3":0,"3-4":1,"4-5":2,"5-6":3} as const)[age];
 const [mission,setMission]=useState<Mission|null>(null);
 const initialized=useRef(false);
 useEffect(()=>{if(!initialized.current){initialized.current=true;setMission(nextMission(game.id,band));}},[game.id,band]);
 if(!mission)return <main role="status"><p>Ο Πισιπούκ ετοιμάζει το παιχνίδι…</p><button onClick={onBack}>Πίσω</button></main>;
 const props={game,age,onBack,mission,onReset:()=>setMission(nextMission(game.id,band))};
 return <div data-testid="legacy-mission" data-mission-seed={mission.seed} data-mission-kind={game.id}>
  {game.id==="necklace"?<NecklaceGame key={mission.seed} {...props}/>:game.id==="feed"?<FeedGame key={mission.seed} {...props}/>:game.id==="sort"?<SortGame key={mission.seed} {...props}/>:<MusicGame key={mission.seed} {...props}/>}
 </div>;
}
export function V15GamePlayer(props:{game:V15Game;age:V15Age;onBack:()=>void}){
 return <V15Session key={props.game.id+props.age} {...props}/>;
}
