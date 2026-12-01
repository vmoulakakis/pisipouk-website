const COLORS = [{"id":"red","label":"κόκκινο","glyph":"🍎","color":"#e85362"},{"id":"blue","label":"μπλε","glyph":"🫐","color":"#368bd7"},{"id":"yellow","label":"κίτρινο","glyph":"🌞","color":"#efbc29"},{"id":"green","label":"πράσινο","glyph":"🍀","color":"#43a56a"}];
const SHAPES = [{"id":"circle","label":"κύκλος","glyph":"●"},{"id":"square","label":"τετράγωνο","glyph":"■"},{"id":"triangle","label":"τρίγωνο","glyph":"▲"}];
const EMOTIONS = [{"id":"joy","label":"χαρά","glyph":"😄"},{"id":"sad","label":"λύπη","glyph":"😢"},{"id":"surprise","label":"έκπληξη","glyph":"😮"}];
const FEELINGS = [["joy","Ο Πισιπούκ λέει: «Χαίρομαι που παίζουμε μαζί!» Τι νιώθει;"],["joy","Η φίλη του λέει: «Είμαι χαρούμενη που βρήκα το βιβλίο μου!» Τι νιώθει;"],["sad","Ο Πισιπούκ λέει: «Στενοχωρήθηκα που χάλασε η ζωγραφιά μου». Τι νιώθει;"],["sad","Ο φίλος του λέει: «Νιώθω λυπημένος γιατί μου λείπει η παρέα μου». Τι νιώθει;"],["surprise","Ο Πισιπούκ λέει: «Δεν το περίμενα! Μια πεταλούδα στη μύτη μου!» Τι περιγράφει;"],["surprise","Η φίλη του λέει: «Τι έκπληξη! Το κουτί είχε ένα γράμμα μέσα!» Τι νιώθει;"]];
const SYMBOLS = [{"id":"star","label":"αστέρι","glyph":"⭐"},{"id":"leaf","label":"φύλλο","glyph":"🌿"},{"id":"dot","label":"κύκλος","glyph":"🔴"},{"id":"moon","label":"φεγγάρι","glyph":"🌙"}];
const ITEMS = [["🍎","μήλα"],["🍐","αχλάδια"],["🌼","λουλούδια"],["⭐","αστέρια"]];
const ACTIONS = [{"id":"seed","label":"Βάζω τον σπόρο","glyph":"🌰"},{"id":"water","label":"Ποτίζω λίγο","glyph":"💧"},{"id":"light","label":"Βάζω το φυτό στο φως","glyph":"☀️"},{"id":"wait","label":"Περιμένω και παρατηρώ","glyph":"🌱"}];
const GARDENS = [{"title":"Φυτεύουμε φασόλι","steps":[["Έχουμε μια γλάστρα με χώμα. Τι βάζουμε πρώτα;","seed","🪴"],["Το χώμα είναι στεγνό. Τι κάνουμε;","water","🌰"],["Το φασόλι έβγαλε φύλλα και είναι σε σκοτεινό μέρος. Τι χρειάζεται;","light","🌱"],["Έχει φως και υγρό χώμα. Τι κάνουμε τώρα;","wait","🌿"]]},{"title":"Φροντίζουμε τον βασιλικό","steps":[["Ο βασιλικός έχει στεγνό χώμα. Τι χρειάζεται;","water","🪴"],["Το χώμα είναι υγρό. Τι κάνουμε αντί να ποτίσουμε ξανά;","wait","🌱"],["Ο βασιλικός βρίσκεται μακριά από το φως. Τι κάνουμε;","light","🌿"]]},{"title":"Παρατηρούμε το ηλιοτρόπιο","steps":[["Η γλάστρα είναι έτοιμη και έχουμε έναν σπόρο. Τι κάνουμε;","seed","🪴"],["Ο σπόρος είναι σε στεγνό χώμα. Τι κάνουμε;","water","🌰"],["Το χώμα είναι ήδη υγρό. Τι κάνουμε για τώρα;","wait","🌱"]]},{"title":"Φροντίζουμε το μικρό φυτό","steps":[["Το μικρό φυτό έχει νερό αλλά βρίσκεται στο σκοτάδι. Τι χρειάζεται;","light","🌱"],["Το χώμα του στέγνωσε. Τι κάνουμε;","water","🪴"],["Το φυτό έχει φως και υγρό χώμα. Τι κάνουμε;","wait","🌿"]]}];
const MIN_AGE = {"colors":0,"shapes":0,"garden":0,"feelings":1,"pattern":1,"count":2,"feed":0,"sort":0,"necklace":1,"music":0};
const MAX_AGE = {"feed":1,"sort":1};
const FOOD_IDS = ["apple","banana","carrot","berry","cookie"];
const SORT_IDS = ["r1","r2","b1","b2","y1","y2"];
const BEAD_IDS = ["round","star","flower"];
const NOTE_IDS = ["dog","cat","rabbit","bear"];
const recent = new Map();
function rng(seed){let state=seed>>>0;return ()=>{state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}

function shuffle(values,random){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

function pick(values,random){return values[Math.floor(random()*values.length)];}

function range(min,max){return Array.from({length:max-min+1},(_,i)=>min+i);}

function buildMission(kind,age,seed){
 if(!Object.hasOwn(MIN_AGE,kind)||!Number.isInteger(age)||age<MIN_AGE[kind]||age>(MAX_AGE[kind]??3)||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw new Error("Unsupported game, age or seed");
 const random=rng(seed);
 const rounds=[];let title="",goal=0,targets=[],sequence=[],order=[];
 const n=age===0?2:3;
 const add=(prompt,correct,pool,visual=[],description="")=>rounds.push({prompt,correct,options:shuffle(pool,random),visual,description});
 if(kind==="colors"||kind==="shapes"){
  const pool=kind==="colors"?shuffle(COLORS,random).slice(0,age===0?2:age===1?3:4):shuffle(SHAPES,random).slice(0,age===0?2:3);
  const picks=shuffle(pool,random);
  const contexts=shuffle(kind==="colors"?["Στον κήπο","Στο ατελιέ","Στο λιμανάκι","Στο δωμάτιο του Πισιπούκ"]:["Στο εργαστήριο","Στον σταθμό του τρένου","Στο σπίτι","Στο χωριό"],random);
  for(let i=0;i<n;i++){
   const t=picks[i%picks.length];
   const matching=random()<0.5;
   const examples={red:"🍓",blue:"🧢",yellow:"🍋",green:"🐸",circle:"◯",square:"□",triangle:"△"};
   if(matching)add(kind==="colors"?"Βρες το ίδιο χρώμα.":"Βρες το ίδιο σχήμα.",t.id,pool,[examples[t.id]],"Δείγμα: "+t.label);
   else add(kind==="colors"?`${contexts[i]}: βρες το ${t.label}!`:`${contexts[i]}: βρες το σχήμα ${t.label}!`,t.id,pool);
  }
 }else if(kind==="pattern"){
  for(let i=0;i<n;i++){const pool=shuffle(SYMBOLS,random).slice(0,age===1?2:3);const motif=pick(age===1?[[0,1]]:age===2?[[0,1],[0,0,1],[0,1,1]]:[[0,1],[0,0,1],[0,1,1],[0,1,2]],random);const seq=[...motif,...motif].map(j=>pool[j].glyph);add("Τι έρχεται μετά στο μοτίβο;",pool[motif[0]].id,pool,seq,`Μοτίβο: ${[...motif,...motif].map(j=>pool[j].label).join(", ")}`);}
 }else if(kind==="count"){
  const nums=shuffle(range(2,age===2?5:7),random).slice(0,n);
  for(const quantity of nums){const [glyph,name]=pick(ITEMS,random);const opts=[quantity-1,quantity,quantity+1].map(x=>({id:String(x),label:String(x),glyph:""}));add(`Πόσα ${name} βλέπεις;`,String(quantity),opts,Array(quantity).fill(glyph),`${quantity} ${name}`);}
 }else if(kind==="feelings"){
  for(const [correct,prompt] of shuffle(FEELINGS,random).slice(0,n))add(prompt,correct,EMOTIONS);
 }else if(kind==="garden"){
  const scenario=pick(GARDENS,random);title=scenario.title;
  for(const [prompt,correct,glyph] of scenario.steps){const others=shuffle(ACTIONS.filter(x=>x.id!==correct),random).slice(0,age===0?1:2);add(prompt,correct,[ACTIONS.find(x=>x.id===correct),...others],[glyph],title);}
 }else if(kind==="feed"){
  goal=pick(age===0?[2,3]:[3,4],random);targets=shuffle(FOOD_IDS,random).slice(0,goal);order=shuffle(FOOD_IDS,random);
 }else if(kind==="sort"){
  goal=pick(age===0?[3,4]:[4,5,6],random);targets=shuffle(SORT_IDS,random).slice(0,goal);order=shuffle(["red","blue","yellow"],random);
 }else if(kind==="necklace"){
  goal=pick(age===1?[4,5,6]:[5,6,7],random);targets=shuffle(BEAD_IDS,random).slice(0,2);order=shuffle(range(0,5).map(String),random);
 }else if(kind==="music"){
  goal=age===0?2:age+1;sequence=Array.from({length:goal},()=>pick(NOTE_IDS,random));order=shuffle(NOTE_IDS,random);
 }
 const signature=JSON.stringify([kind,age,title,rounds.map(r=>[kind==="colors"||kind==="shapes"?"recognition-or-matching":r.prompt,r.correct,r.visual,kind==="garden"?[]:[...r.options.map(o=>o.id)].sort()]),goal,[...targets].sort(),sequence]);
 return {kind,age,seed,version:2,signature,title,rounds,goal,targets,sequence,order};
}

function validateMission(m){
 if(!Object.hasOwn(MIN_AGE,m.kind)||!Number.isInteger(m.age)||m.age<MIN_AGE[m.kind]||m.age>(MAX_AGE[m.kind]??3))return false;
 if(m.rounds.length){return m.rounds.every(r=>r.options.length>=2&&r.options.length<=4&&new Set(r.options.map(o=>o.id)).size===r.options.length&&r.options.filter(o=>o.id===r.correct).length===1&&r.prompt.length>0);}
 if(m.kind==="music")return m.sequence.length===m.goal&&m.sequence.every(id=>m.order.includes(id));
 if(m.kind==="necklace")return m.goal>=4&&m.goal<=7&&m.targets.length===2&&new Set(m.targets).size===2&&m.order.length===6;
 if(m.kind==="feed"||m.kind==="sort")return m.targets.length===m.goal&&new Set(m.targets).size===m.goal&&m.targets.every(id=>(m.kind==="feed"?FOOD_IDS:SORT_IDS).includes(id));
 return false;
}

function readRecent(key){
 if(recent.has(key))return recent.get(key);
 try{const parsed=JSON.parse(globalThis.sessionStorage.getItem("pisipouk-mission-v2:"+key)||"[]");if(Array.isArray(parsed))return parsed.filter(x=>typeof x==="string"&&x.length<=4096).slice(-8);}catch{}
 return recent.get(key)||[];
}

function saveRecent(key,history){recent.set(key,history.slice(-8));try{globalThis.sessionStorage.setItem("pisipouk-mission-v2:"+key,JSON.stringify(history.slice(-8)));}catch{}}

function nextMission(kind,age){
 const key=kind+":"+age,history=readRecent(key),last=history.at(-1);
 let start;try{start=globalThis.crypto.getRandomValues(new Uint32Array(1))[0];}catch{start=Math.floor(Math.random()*4294967296);}
 let fallback;
 for(let i=0;i<256;i++){
  const m=buildMission(kind,age,(start+i)>>>0);
  if(!validateMission(m)||m.signature===last)continue;
  if(!fallback)fallback=m;
  if(!history.includes(m.signature)){saveRecent(key,[...history,m.signature]);return m;}
 }
 if(fallback){saveRecent(key,[...history,fallback.signature]);return fallback;}
 throw new Error("No valid distinct mission");
}
export { buildMission, validateMission, nextMission };
