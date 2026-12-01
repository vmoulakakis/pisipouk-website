export type WorkshopKind="catch"|"build";
export type WorkshopMission={kind:WorkshopKind;age:number;seed:number;lanes:number;targets:number[];heights:number[];shapes:number[];signature:string};
export const workshopX=(i:number,n:number)=>(i-(n-1)/2)*2.5;
function rng(seed:number){let s=seed>>>0;return ()=>{s=(s+0x6d2b79f5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
export function workshopMission(kind:WorkshopKind,age:number,seed:number):WorkshopMission{
 if(!["catch","build"].includes(kind)||!Number.isInteger(age)||age<0||age>3||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error("Invalid workshop mission");
 const r=rng(seed),lanes=age<2?2:3;
 const targets:number[]=[],shapes:number[]=[],heights:number[]=[];
 if(kind==="catch"){for(let i=0;i<(age===0?2:3+age);i++){targets.push(Math.floor(r()*lanes));shapes.push(Math.floor(r()*3));}}
 else for(let i=0;i<lanes;i++)heights.push(1+Math.floor(r()*(age<2?2:3)));
 return {kind,age,seed,lanes,targets,heights,shapes,signature:JSON.stringify([kind,lanes,targets,heights,shapes])};
}
const recent=new Map<string,string>();
export function nextWorkshopMission(kind:WorkshopKind,age:number){const k=kind+":"+age,start=Math.floor(Math.random()*4294967296);for(let n=0;n<256;n++){const m=workshopMission(kind,age,(start+n)>>>0);if(m.signature!==recent.get(k)){recent.set(k,m.signature);return m;}}throw Error("No new workshop mission");}
