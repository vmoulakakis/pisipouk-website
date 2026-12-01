import { loadBabylon } from "./loadBabylon";
import { createBallPhysics } from "./physics";

export type SceneHandle = { dispose: () => void };
// Test-lab diagnostics only; no telemetry, no user data, no network.
export const sceneDiagnostics = { created: 0, disposed: 0, active: 0, lastDisposedEngine: false, lastDisposedScene: false, lastPhysicsBodies: -1 };
export async function createBallScene(canvas: HTMLCanvasElement, seed: number, signal: AbortSignal, onContact: () => void, onError: () => void): Promise<SceneHandle | undefined> {
  const B = await loadBabylon();
  if (signal.aborted) return;
  const engine = new B.Engine(canvas, true, { preserveDrawingBuffer: false, stencil: true });
  const scene = new B.Scene(engine);
  const physics = createBallPhysics(seed);
  sceneDiagnostics.created++; sceneDiagnostics.active++;
  let disposed = false;
  let notified = false;
  const resize = () => engine.resize();
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    signal.removeEventListener("abort", dispose);
    window.removeEventListener("resize", resize);
    canvas.removeEventListener("webglcontextlost", lost);
    engine.stopRenderLoop();
    physics.dispose();
    try { scene.dispose(); } finally { engine.dispose(); sceneDiagnostics.disposed++; sceneDiagnostics.active--; sceneDiagnostics.lastDisposedEngine = !B.Engine.Instances.includes(engine); sceneDiagnostics.lastDisposedScene = scene.isDisposed; sceneDiagnostics.lastPhysicsBodies = physics.world.bodies.length; }
  };
  const lost = (event: Event) => { event.preventDefault(); dispose(); onError(); };
  try {
    scene.clearColor = new B.Color4(0.82, 0.94, 1, 1);
    const camera = new B.ArcRotateCamera("camera", -Math.PI / 2, 1.12, 12, new B.Vector3(0, 1, 0), scene);
    camera.lowerRadiusLimit = 8; camera.upperRadiusLimit = 16;
    camera.attachControl(canvas, true);
    const light = new B.HemisphericLight("daylight", new B.Vector3(0, 1, 0), scene);
    light.intensity = 0.85;
    const sun = new B.DirectionalLight("sun", new B.Vector3(-0.4, -1, 0.4), scene);
    sun.position = new B.Vector3(5, 10, -5); sun.intensity = 0.65;
    const shadow = new B.ShadowGenerator(512, sun);
    const material = (name: string, color: string) => {
      const m = new B.StandardMaterial(name, scene); m.diffuseColor = B.Color3.FromHexString(color); return m;
    };
    const floor = B.MeshBuilder.CreateBox("floor", { width: 16, height: 0.5, depth: 8 }, scene);
    floor.position.y = -0.25; floor.material = material("grass", "#83C799"); floor.receiveShadows = true;
    const ramp = B.MeshBuilder.CreateBox("ramp", { width: 5, height: 0.32, depth: 2.3 }, scene);
    ramp.position.y = 1.15; ramp.rotation.z = physics.angle; ramp.material = material("wood", "#D99E63"); ramp.receiveShadows = true; shadow.addShadowCaster(ramp);
    const ball = B.MeshBuilder.CreateSphere("ball", { diameter: physics.radius * 2, segments: 24 }, scene);
    ball.material = material("ball", ["#ED627B", "#4B9DD5", "#F5C34F", "#795DCA"][(seed >>> 0) % 4]);
    ball.rotationQuaternion = new B.Quaternion(); shadow.addShadowCaster(ball);
    const sync = () => {
      const p = physics.ball.position, q = physics.ball.quaternion;
      ball.position.set(p.x, p.y, p.z); ball.rotationQuaternion!.set(q.x, q.y, q.z, q.w);
    };
    sync();
    signal.addEventListener("abort", dispose, { once: true });
    window.addEventListener("resize", resize);
    canvas.addEventListener("webglcontextlost", lost);
    if (signal.aborted) { dispose(); return; }
    engine.runRenderLoop(() => {
      if (disposed || signal.aborted) return;
      try {
        if (!document.hidden) physics.step(engine.getDeltaTime() / 1000);
        sync(); scene.render();
        if (!notified && physics.contacts > 0) { notified = true; onContact(); }
      } catch { dispose(); onError(); }
    });
    return { dispose };
  } catch (error) { dispose(); throw error; }
}
