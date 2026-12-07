export type BowlingRound = { targetLane:number; distance:number; bumperLane:number|null };
export type BowlingMission = { seed:number; age:number; lanes:number; rounds:BowlingRound[]; signature:string };
export const laneX=(lane:number,lanes:number)=>(lane-(lanes-1)/2)*2;
function random(seed:number){let s=seed>>>0;return ()=>{s=(s+0x6d2b79f5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
export function bowlingMission(age:number,seed:number):BowlingMission {
 if(!Number.isInteger(age)||age<0||age>3||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error("Invalid bowling mission");
 const rng=random(seed),lanes=age===0?2:age===3?4:3,count=age===0?2:3;
 const rounds:BowlingRound[]=[];
 for(let i=0;i<count;i++){
  const candidates=Array.from({length:lanes},(_,j)=>j).filter(j=>i===0||j!==rounds[i-1].targetLane);
  const targetLane=candidates[Math.floor(rng()*candidates.length)];
  const distance=2+Math.floor(rng()*(age===0?2:3))*.75;
  const other=Array.from({length:lanes},(_,j)=>j).filter(j=>j!==targetLane);
  const bumperLane=age>=2?other[Math.floor(rng()*other.length)]:null;
  rounds.push({targetLane,distance,bumperLane});
 }
 return {seed,age,lanes,rounds,signature:JSON.stringify([lanes,rounds])};
}
const last=new Map<number,string>();
export function nextBowlingMission(age:number){
 let seed=Math.floor(Math.random()*4294967296);
 for(let i=0;i<256;i++){const m=bowlingMission(age,(seed+i)>>>0);if(m.signature!==last.get(age)){last.set(age,m.signature);return m;}}
 throw Error("No distinct bowling mission");
}
