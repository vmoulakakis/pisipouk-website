import {Body,Box,Sphere,Cylinder,Vec3,World,Material,ContactMaterial} from "cannon-es";
import {workshopX,type WorkshopMission} from "./workshopMission.ts";
export type WorkshopPiece={body:Body;shape:number;role:"piece"|"basket"|"block"|"floor"};
export function createWorkshopPhysics(m:WorkshopMission){
 const world=new World({gravity:new Vec3(0,-9.81,0),allowSleep:true});
 const mat=new Material("wood");world.addContactMaterial(new ContactMaterial(mat,mat,{friction:.65,restitution:.02}));
 const pieces:WorkshopPiece[]=[];
 const add=(body:Body,shape:number,role:WorkshopPiece["role"])=>{world.addBody(body);pieces.push({body,shape,role});return body;};
 const box=(mass:number,h:Vec3,p:Vec3)=>new Body({mass,shape:new Box(h),position:p,material:mat,linearDamping:.2,angularDamping:.4});
 add(box(0,new Vec3(5,.25,3),new Vec3(0,-.25,0)),1,"floor");
 const counts=Array(m.lanes).fill(0) as number[];
 const towers:Body[][]=Array.from({length:m.lanes},()=>[]);
 let basket:Body|null=null,falling:Body|null=null,round=0,aimed=0,elapsed=0,contact=false,active=false,disposed=false,outcome:"idle"|"moving"|"success"|"miss"|"complete"="idle",placement=-1;
 const onContact=(e:{body:Body})=>{if(e.body===basket)contact=true;};
 if(m.kind==="catch")basket=add(box(0,new Vec3(.64,.12,.62),new Vec3(workshopX(0,m.lanes),.55,0)),1,"basket");
 function removeFalling(){if(!falling)return;falling.removeEventListener("collide",onContact);world.removeBody(falling);const i=pieces.findIndex(p=>p.body===falling);if(i>=0)pieces.splice(i,1);falling=null;}
 function aim(lane:number){if(disposed||lane<0||lane>=m.lanes||!Number.isInteger(lane)||outcome==="complete")return false;aimed=lane;if(basket){basket.position.x=workshopX(lane,m.lanes);basket.aabbNeedsUpdate=true;}return true;}
 function start(lane=aimed){
  if(disposed||active||outcome==="complete"||!aim(lane))return false;
  if(m.kind==="build"&&counts[lane]>=m.heights[lane])return false;
  removeFalling();elapsed=0;contact=false;placement=lane;active=true;outcome="moving";
  if(m.kind==="catch"){const shape=m.shapes[round];const collider=shape===0?new Sphere(.32):shape===1?new Box(new Vec3(.3,.3,.3)):new Cylinder(.32,.32,.6,12);
   falling=add(new Body({mass:.35,shape:collider,material:mat,position:new Vec3(workshopX(m.targets[round],m.lanes),4.5,0),linearDamping:.1,angularDamping:.5}),shape,"piece");
   falling.addEventListener("collide",onContact);
  }else{
   // Release from above the existing stack. All settled blocks retain dynamic bodies.
   falling=add(box(1,new Vec3(.49,.39,.49),new Vec3(workshopX(lane,m.lanes),counts[lane]*.78+1.25,0)),1,"block");
  }
  return true;
 }
 function step(dt:number){
  if(disposed||!active||!falling)return outcome;
  const delta=Number.isFinite(dt)?Math.min(.1,Math.max(0,dt)):0;elapsed+=delta;world.step(1/60,delta,6);
  if(m.kind==="catch"){
   if(contact){active=false;round++;outcome=round===m.targets.length?"complete":"success";removeFalling();}
   else if(falling.position.y<.4||elapsed>5){active=false;outcome="miss";removeFalling();}
  }else{
   const expected=counts[placement]*.78+.39;
   const stable=elapsed>1.0&&Math.abs(falling.position.y-expected)<.12&&Math.abs(falling.position.x-workshopX(placement,m.lanes))<.2&&falling.velocity.length()<.12&&falling.angularVelocity.length()<.2;
   if(stable){towers[placement].push(falling);counts[placement]++;falling=null;active=false;outcome=counts.every((v,i)=>v===m.heights[i])?"complete":"success";}
   else if(elapsed>5){active=false;outcome="miss";removeFalling();}
  }
  return outcome;
 }
 return {world,pieces,counts,towers,aim,start,step,get round(){return round;},get outcome(){return outcome;},get active(){return active;},dispose(){if(disposed)return;disposed=true;removeFalling();for(const p of pieces)world.removeBody(p.body);pieces.length=0;}};
}
