import { loadBabylon } from "./loadBabylon";
import { createBowlingPhysics } from "./bowlingPhysics";
import { laneX, type BowlingRound } from "./bowlingMission";
export type BowlingHandle={aim:(lane:number)=>boolean;launch:(lane:number)=>boolean;dispose:()=>void};
export async function createBowlingScene(canvas:HTMLCanvasElement,lanes:number,round:BowlingRound,signal:AbortSignal,onResult:(result:"hit"|"miss")=>void,onAim:(lane:number)=>void,onError:()=>void):Promise<BowlingHandle|undefined>{
 const B=await loadBabylon();if(signal.aborted)return;
 const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true});
 const scene=new B.Scene(engine);const physics=createBowlingPhysics(lanes,round);
 let disposed=false,finished=false;
 const resize=()=>engine.resize();
 const dispose=()=>{if(disposed)return;disposed=true;signal.removeEventListener("abort",dispose);window.removeEventListener("resize",resize);canvas.removeEventListener("webglcontextlost",lost);engine.stopRenderLoop();physics.dispose();try{scene.dispose();}finally{engine.dispose();}};
 const lost=(e:Event)=>{e.preventDefault();dispose();onError();};
 try{
  scene.clearColor=new B.Color4(.83,.94,.98,1);
  const camera=new B.FreeCamera("garden-camera",new B.Vector3(0,10,-11),scene);camera.setTarget(new B.Vector3(0,0,.8));
  camera.fov=.77;scene.activeCamera=camera;
  const light=new B.HemisphericLight("soft-sky",new B.Vector3(0,1,0),scene);light.intensity=.85;
  const sun=new B.DirectionalLight("sun",new B.Vector3(-.6,-1,.3),scene);sun.position=new B.Vector3(6,10,-5);sun.intensity=.65;
  const shadows=new B.ShadowGenerator(512,sun);shadows.useBlurExponentialShadowMap=true;
  const mat=(name:string,color:string)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=new B.Color3(.16,.16,.16);return m;};
  const grass=mat("grass","#83bf91"),wood=mat("wood","#e8bc83"),line=mat("lane-edge","#9c7755"),gold=mat("golden-tower","#f5ba31"),red=mat("ball","#bf4666"),blue=mat("bumper","#537eac");
  const block=(name:string,w:number,h:number,d:number,x:number,y:number,z:number,material:InstanceType<typeof B.StandardMaterial>)=>{const mesh=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);mesh.position.set(x,y,z);mesh.material=material;return mesh;};
  block("garden",10,.5,14,0,-.25,0,grass).receiveShadows=true;
  const strips=Array.from({length:lanes},(_,i)=>{const strip=block("lane-"+i,1.76,.025,11.3,laneX(i,lanes),.013,.55,wood);strip.metadata={lane:i};strip.receiveShadows=true;return strip;});
  for(let i=0;i<=lanes;i++)block("edge-"+i,.065,.035,11.3,(i-lanes/2)*2,.024,.55,line);
  const marker=B.MeshBuilder.CreateTorus("goal-ring",{diameter:1.15,thickness:.09,tessellation:32},scene);marker.position.set(laneX(round.targetLane,lanes),.06,round.distance);marker.material=gold;marker.isPickable=false;
  const tower=block("golden-tower",.62,1.26,.62,0,0,0,gold);tower.rotationQuaternion=new B.Quaternion();shadows.addShadowCaster(tower);
  const cap=block("tower-cap",.86,.18,.86,0,.6,0,gold);cap.parent=tower;cap.isPickable=false;
  const ball=B.MeshBuilder.CreateSphere("rolling-ball",{diameter:.68,segments:24},scene);ball.rotationQuaternion=new B.Quaternion();ball.material=red;shadows.addShadowCaster(ball);
  if(physics.bumper){const b=physics.bumper.position;const bump=block("bumper",.84,.8,.7,b.x,b.y,b.z,blue);shadows.addShadowCaster(bump);}
  for(const x of [-4.3,4.3])for(const z of [-3,1,4]){const trunk=block("tree-trunk",.25,.85,.25,x,.42,z,line);const crown=B.MeshBuilder.CreateSphere("tree",{diameter:1.25,segments:12},scene);crown.position.set(x,1.25,z);crown.material=grass;shadows.addShadowCaster(trunk);}
  const sync=()=>{for(const [mesh,body] of [[ball,physics.ball],[tower,physics.tower]] as const){mesh.position.set(body.position.x,body.position.y,body.position.z);mesh.rotationQuaternion!.set(body.quaternion.x,body.quaternion.y,body.quaternion.z,body.quaternion.w);}};
  scene.onPointerObservable.add(info=>{if(info.type!==B.PointerEventTypes.POINTERDOWN||physics.launched)return;const mesh=info.pickInfo?.pickedMesh;if(mesh&&strips.includes(mesh as typeof strips[number])){const lane=mesh.metadata.lane as number;if(physics.aim(lane)){sync();onAim(lane);}}});
  sync();signal.addEventListener("abort",dispose,{once:true});window.addEventListener("resize",resize);canvas.addEventListener("webglcontextlost",lost);
  if(signal.aborted){dispose();return;}
  engine.runRenderLoop(()=>{if(disposed||document.hidden)return;try{if(!finished){const state=physics.step(engine.getDeltaTime()/1000);sync();if(state==="hit"||state==="miss"){finished=true;onResult(state);}}scene.render();}catch{dispose();onError();}});
  return {aim(lane){const ok=physics.aim(lane);if(ok)sync();return ok;},launch(lane){return physics.launch(lane);},dispose};
 }catch(e){dispose();throw e;}
}
