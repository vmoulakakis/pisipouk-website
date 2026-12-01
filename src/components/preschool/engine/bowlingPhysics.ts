import { Body, Box, ContactMaterial, Material, Sphere, Vec3, World } from "cannon-es";
import { laneX, type BowlingRound } from "./bowlingMission.ts";
export function createBowlingPhysics(lanes:number,round:BowlingRound){
 const world=new World({gravity:new Vec3(0,-9.81,0),allowSleep:true});
 const toy=new Material("bowling-toy");
 world.addContactMaterial(new ContactMaterial(toy,toy,{friction:.08,restitution:.15}));
 const box=(mass:number,h:Vec3,p:Vec3)=>new Body({mass,shape:new Box(h),material:toy,position:p,linearDamping:.03,angularDamping:.04});
 const floor=box(0,new Vec3(5,.25,7),new Vec3(0,-.25,0));
 const ball=new Body({mass:1,shape:new Sphere(.34),position:new Vec3(laneX(0,lanes),.36,-4.2),material:toy,linearDamping:.015,angularDamping:.025});
 const tower=box(.35,new Vec3(.31,.63,.31),new Vec3(laneX(round.targetLane,lanes),.64,round.distance));
 const bumper=round.bumperLane===null?null:box(0,new Vec3(.42,.4,.35),new Vec3(laneX(round.bumperLane,lanes),.4,-.1));
 const bodies=[floor,ball,tower,...(bumper?[bumper]:[])];bodies.forEach(b=>world.addBody(b));
 let launched=false,disposed=false,hit=false,elapsed=0,hitAt=0;
 const contact=(e:{body:Body})=>{if(launched&&e.body===tower&&!hit){hit=true;hitAt=elapsed;}};
 ball.addEventListener("collide",contact);
 function aim(lane:number){if(disposed||launched||!Number.isInteger(lane)||lane<0||lane>=lanes)return false;ball.position.set(laneX(lane,lanes),.36,-4.2);ball.velocity.setZero();ball.angularVelocity.setZero();ball.aabbNeedsUpdate=true;ball.wakeUp();return true;}
 return {world,ball,tower,bumper,aim,
  get hit(){return hit;},
  get launched(){return launched;},
  launch(lane:number){if(!aim(lane))return false;launched=true;ball.velocity.set(0,0,7.8);ball.angularVelocity.set(7.8/.34,0,0);return true;},
  step(dt:number):"waiting"|"rolling"|"hit"|"miss"{
   if(disposed||!launched)return "waiting";if(Number.isFinite(dt)&&dt>0){const d=Math.min(dt,.1);elapsed+=d;world.step(1/60,d,6);}
   if(hit&&elapsed-hitAt>.45)return "hit";
   if(!hit&&(ball.position.z>6.7||ball.position.y<-.8||elapsed>5))return "miss";
   return "rolling";
  },
  dispose(){if(disposed)return;disposed=true;ball.removeEventListener("collide",contact);bodies.forEach(b=>world.removeBody(b));}
 };
}
