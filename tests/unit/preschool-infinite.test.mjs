import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMission, validateMission, nextMission } from "../../src/components/preschool/engine/infinitePlay.mjs";
const allowed={colors:[0,1,2,3],shapes:[0,1,2,3],garden:[0,1,2,3],feelings:[1,2,3],pattern:[1,2,3],count:[2,3],feed:[0,1],sort:[0,1],necklace:[1,2,3],music:[0,1,2,3]};
for(const [kind,bands] of Object.entries(allowed))for(const age of bands){
 test(kind+" age "+age+": 1000 reproducible, solvable seeds",()=>{
  const signatures=new Set();
  for(let seed=0;seed<1000;seed++){
   const m=buildMission(kind,age,seed);
   assert.ok(validateMission(m));assert.deepEqual(m,buildMission(kind,age,seed));
   for(const r of m.rounds){
    assert.equal(r.options.filter(o=>o.id===r.correct).length,1);
    if(kind==="pattern"){const motif=r.visual.slice(0,r.visual.length/2);assert.deepEqual(r.visual,[...motif,...motif]);assert.equal(r.options.find(o=>o.id===r.correct).glyph,motif[0]);if(age===1)assert.equal(motif.length,2);}
    if(kind==="count"){assert.equal(r.visual.length,Number(r.correct));assert.ok(r.visual.length<=(age===2?5:7));}
    if(kind==="colors"||kind==="shapes")assert.equal(r.options.length,kind==="colors"?(age===0?2:age===1?3:4):(age===0?2:3));
   }
   if(kind==="feed"||kind==="sort")assert.equal(new Set(m.targets).size,m.goal);
   if(kind==="music")assert.ok(m.sequence.every(n=>m.order.includes(n)));
   signatures.add(m.signature);
  }
  assert.ok(signatures.size>=2);
 });
 test(kind+" age "+age+": 100 consecutive new sessions",()=>{
  let last;for(let i=0;i<100;i++){const m=nextMission(kind,age);assert.ok(validateMission(m));assert.notEqual(m.signature,last);last=m.signature;}
 });
}
test("reject invalid ages, game and seeds",()=>{
 for(const args of [["count",0,1],["feed",3,1],["music",4,1],["unknown",0,1],["music",0,-1],["music",0,NaN]])assert.throws(()=>buildMission(...args));
});
