import {loadBabylon} from "./loadBabylon";
import {createWorkshopPhysics,type WorkshopPiece} from "./workshopPhysics";
import {workshopX,type WorkshopMission} from "./workshopMission";
export type WorkshopState={phase:"idle"|"moving"|"success"|"miss"|"complete";round:number;counts:number[]};
export type WorkshopHandle={aim:(i:number)=>boolean;start:(i:number)=>boolean;dispose:()=>void};
export async function createWorkshopScene(canvas:HTMLCanvasElement,m:WorkshopMission,signal:AbortSignal,onUpdate:(state:WorkshopState)=>void,onAim:(lane:number)=>void,onError:()=>void):Promise<WorkshopHandle|undefined>{
 const B=await loadBabylon();if(signal.aborted)return;
 const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true});const scene=new B.Scene(engine);
 const physics=createWorkshopPhysics(m);let disposed=false,last="";
 const meshes=new Map<WorkshopPiece,InstanceType<typeof B.Mesh>>();
 const resize=()=>engine.resize();const dispose=()=>{if(disposed)return;disposed=true;signal.removeEventListener("abort",dispose);window.removeEventListener("resize",resize);canvas.removeEventListener("webglcontextlost",lost);engine.stopRenderLoop();physics.dispose();try{scene.dispose();}finally{engine.dispose();}};
 const lost=(e:Event)=>{e.preventDefault();dispose();onError();};
 try{
  scene.clearColor=new B.Color4(.86,.95,1,1);
  const camera=new B.FreeCamera("workshop",new B.Vector3(0,6.6,-10),scene);camera.setTarget(new B.Vector3(0,1.8,0));scene.activeCamera=camera;
  const hemi=new B.HemisphericLight("sky",new B.Vector3(0,1,0),scene);hemi.intensity=.9;
  const sun=new B.DirectionalLight("sun",new B.Vector3(-.5,-1,.4),scene);sun.position=new B.Vector3(4,8,-4);sun.intensity=.6;
  const shadow=new B.ShadowGenerator(512,sun);
  const mat=(name:string,hex:string)=>{const a=new B.StandardMaterial(name,scene);a.diffuseColor=B.Color3.FromHexString(hex);a.specularColor=new B.Color3(.15,.15,.15);return a;};
  const green=mat("grass","#80bd91"),wood=mat("wood","#deac72"),blue=mat("basket","#477da7"),colors=["#b94364","#e2a72c","#437fbd"].map((x,i)=>mat("color"+i,x));
  const outlines=Array.from({length:m.lanes},(_,i)=>{const x=workshopX(i,m.lanes),tile=B.MeshBuilder.CreateBox("plot"+i,{width:2.1,height:.035,depth:2.1},scene);tile.position.set(x,.023,0);tile.material=wood;tile.metadata={lane:i};tile.receiveShadows=true;
   if(m.kind==="build"){const guide=B.MeshBuilder.CreateBox("blueprint"+i,{width:1.04,height:m.heights[i]*.78,depth:1.04},scene);guide.position.set(x,m.heights[i]*.39,0);const ghost=mat("guide"+i,"#5a84ac");ghost.wireframe=true;ghost.alpha=.45;guide.material=ghost;guide.isPickable=false;}
   return tile;
  });
  const guide=B.MeshBuilder.CreateTorus("sky-target",{diameter:.9,thickness:.07,tessellation:24},scene);guide.material=colors[1];guide.rotation.x=Math.PI/2;guide.position.y=4.5;guide.isPickable=false;guide.isVisible=m.kind==="catch";
  const make=(p:WorkshopPiece)=>{
   let mesh:InstanceType<typeof B.Mesh>;
   if(p.role==="floor"){mesh=B.MeshBuilder.CreateBox("floor",{width:10,height:.5,depth:6},scene);mesh.material=green;mesh.receiveShadows=true;}
   else if(p.role==="basket"){mesh=B.MeshBuilder.CreateBox("basket",{width:1.28,height:.24,depth:1.24},scene);mesh.material=blue;for(const dx of [-.61,.61]){const edge=B.MeshBuilder.CreateBox("basket-edge",{width:.12,height:.24,depth:1.24},scene);edge.position.set(dx,.22,0);edge.parent=mesh;edge.material=blue;edge.isPickable=false;}}
   else if(p.role==="block"){mesh=B.MeshBuilder.CreateBox("building-block",{width:.98,height:.78,depth:.98},scene);mesh.material=colors[meshes.size%3];shadow.addShadowCaster(mesh);mesh.receiveShadows=true;}
   else{mesh=p.shape===0?B.MeshBuilder.CreateSphere("sphere",{diameter:.64,segments:24},scene):p.shape===1?B.MeshBuilder.CreateBox("cube",{size:.6},scene):B.MeshBuilder.CreateCylinder("cylinder",{diameter:.64,height:.6,tessellation:12},scene);mesh.material=colors[p.shape];shadow.addShadowCaster(mesh);}
   mesh.rotationQuaternion=new B.Quaternion();mesh.isPickable=false;return mesh;
  };
  const publish=()=>{const s={phase:physics.outcome,round:physics.round,counts:[...physics.counts]};const key=JSON.stringify(s);if(key!==last){last=key;onUpdate(s);}};
  const sync=()=>{for(const [p,mesh] of meshes)if(!physics.pieces.includes(p)){shadow.removeShadowCaster(mesh);mesh.dispose();meshes.delete(p);}for(const p of physics.pieces){let mesh=meshes.get(p);if(!mesh){mesh=make(p);meshes.set(p,mesh);}mesh.position.set(p.body.position.x,p.body.position.y,p.body.position.z);mesh.rotationQuaternion!.set(p.body.quaternion.x,p.body.quaternion.y,p.body.quaternion.z,p.body.quaternion.w);}if(m.kind==="catch"){guide.isVisible=!physics.active&&physics.round<m.targets.length;guide.position.x=workshopX(m.targets[Math.min(physics.round,m.targets.length-1)],m.lanes);}};
  const aim=(lane:number)=>{const ok=physics.aim(lane);if(ok){sync();onAim(lane);}return ok;};
  scene.onPointerObservable.add(info=>{if(info.type!==B.PointerEventTypes.POINTERDOWN)return;const mesh=info.pickInfo?.pickedMesh;if(mesh&&outlines.includes(mesh as typeof outlines[number]))aim(mesh.metadata.lane);});
  sync();signal.addEventListener("abort",dispose,{once:true});window.addEventListener("resize",resize);canvas.addEventListener("webglcontextlost",lost);
  if(signal.aborted){dispose();return;}
  engine.runRenderLoop(()=>{if(disposed||document.hidden)return;try{physics.step(engine.getDeltaTime()/1000);sync();scene.render();publish();}catch{dispose();onError();}});
  return {aim,start(i){const ok=physics.start(i);if(ok){sync();publish();}return ok;},dispose};
 }catch(e){dispose();throw e;}
}
