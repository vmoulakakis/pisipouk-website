import {test} from "node:test";
import assert from "node:assert/strict";
import {bowlingMission,nextBowlingMission} from "../../src/components/preschool/engine/bowlingMission.ts";
import {createBowlingPhysics} from "../../src/components/preschool/engine/bowlingPhysics.ts";
test("4000 deterministic missions, all ages and replay diversity",()=>{
 for(let age=0;age<4;age++){let prev;for(let seed=0;seed<1000;seed++){const m=bowlingMission(age,seed);assert.deepEqual(m,bowlingMission(age,seed));for(const r of m.rounds){assert.ok(r.targetLane>=0&&r.targetLane<m.lanes);assert.notEqual(r.bumperLane,r.targetLane);} }for(let i=0;i<100;i++){const m=nextBowlingMission(age);assert.notEqual(m.signature,prev);prev=m.signature;}}
});
test("physical collision succeeds on target lane and not wrong lane",()=>{
 for(let age=0;age<4;age++)for(let seed=0;seed<16;seed++){const m=bowlingMission(age,seed);for(const r of m.rounds)for(const good of [true,false]){
 const p=createBowlingPhysics(m.lanes,r);assert.ok(p.launch(good?r.targetLane:(r.targetLane+1)%m.lanes));let result;for(let i=0;i<360;i++){result=p.step(1/60);if(result==="hit"||result==="miss")break;}assert.equal(result,good?"hit":"miss",JSON.stringify({age,seed,r,good}));assert.equal(p.hit,good);p.dispose();assert.equal(p.world.bodies.length,0);
 }}
});
