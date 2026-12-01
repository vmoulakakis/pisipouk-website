import { Body, Box, Material, ContactMaterial, Sphere, Vec3, World } from "cannon-es";

export const STEP = 1 / 60;
export function createBallPhysics(seed: number) {
  const world = new World({ gravity: new Vec3(0, -9.81, 0), allowSleep: true });
  const material = new Material("toy");
  world.addContactMaterial(new ContactMaterial(material, material, { friction: 0.38, restitution: 0.26 }));
  const floor = new Body({ mass: 0, material, shape: new Box(new Vec3(8, 0.25, 4)), position: new Vec3(0, -0.25, 0) });
  const angle = -(0.19 + ((seed >>> 0) % 7) * 0.025);
  const ramp = new Body({ mass: 0, material, shape: new Box(new Vec3(2.5, 0.16, 1.15)), position: new Vec3(0, 1.15, 0) });
  ramp.quaternion.setFromAxisAngle(new Vec3(0, 0, 1), angle);
  const radius = 0.36;
  const ball = new Body({ mass: 1, material, shape: new Sphere(radius), position: new Vec3(-2, 3.2, 0), linearDamping: 0.03, angularDamping: 0.03 });
  world.addBody(floor); world.addBody(ramp); world.addBody(ball);
  let contacts = 0;
  let elapsed = 0;
  const onContact = () => { contacts++; };
  ball.addEventListener("collide", onContact);
  let disposed = false;
  function reset() {
    if (disposed) return;
    ball.position.set(-2, 3.2, 0);
    ball.velocity.setZero(); ball.angularVelocity.setZero(); ball.quaternion.set(0, 0, 0, 1);
    ball.wakeUp(); contacts = 0; elapsed = 0;
  }
  return {
    world, ball, floor, ramp, radius, angle,
    get contacts() { return contacts; },
    get elapsed() { return elapsed; },
    step(delta: number) {
      if (disposed || !Number.isFinite(delta) || delta <= 0) return;
      const dt = Math.min(delta, 0.1);
      world.step(STEP, dt, 6); elapsed += dt;
      if (Math.abs(ball.position.x) > 7.5 || Math.abs(ball.position.z) > 3.5 || ball.position.y < -1) reset();
    },
    reset,
    dispose() {
      if (disposed) return;
      disposed = true;
      ball.removeEventListener("collide", onContact);
      for (const body of [ball, ramp, floor]) world.removeBody(body);
    },
  };
}
