import { test } from "node:test";
import assert from "node:assert/strict";
import { createBallPhysics, STEP } from "../../src/components/preschool/engine/physics.ts";
test("gravity, collisions, recovery, disposal across seven slopes", () => {
  for (let seed = 0; seed < 7; seed++) {
    const p = createBallPhysics(seed);
    const start = p.ball.position.y;
    for (let i=0;i<20;i++) p.step(STEP);
    assert.ok(p.ball.position.y < start);
    for (let i=0;i<100;i++) p.step(STEP);
    assert.ok(p.contacts > 0, "collision expected");
    assert.ok(Number.isFinite(p.ball.position.y));
    p.reset(); assert.equal(p.ball.position.y, 3.2); assert.equal(p.contacts, 0);
    p.dispose(); p.dispose(); assert.equal(p.world.bodies.length, 0);
  }
});
test("same seed yields same trajectory; different seeds vary slope", () => {
  const a=createBallPhysics(2), b=createBallPhysics(2), c=createBallPhysics(3);
  assert.notEqual(a.angle,c.angle);
  for(let i=0;i<90;i++){a.step(STEP);b.step(STEP);}
  assert.deepEqual(a.ball.position.toArray(),b.ball.position.toArray());
  a.dispose(); b.dispose(); c.dispose();
});
