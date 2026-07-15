const {compile, tracePath, aiRank} = require('./gw.js');
let fails=0;
function eq(name, ok){ if(!ok){fails++; console.log('FAIL', name);} else console.log('ok  ', name); }
const mk=(x,y,team,shield)=>({x,y,team,alive:true,shield:!!shield});

// shield absorbs the hit, no kill, shot stops
{
  const s=mk(-20,0,0), e=mk(5,0,1,true), behind=mk(15,0,1);
  const r=tracePath(compile('0').fn, s, 1, [], [s,e,behind]);
  eq('shieldPop fired, no kill', r.events.some(v=>v.type==='shieldPop'&&v.soldier===e) && !r.events.some(v=>v.type==='kill'));
  eq('shot stops at bubble', r.events[r.events.length-1].type==='shieldPop');
  const end=r.pts[r.pts.length-1];
  eq('stops near shielded soldier', Math.abs(end[0]-5)<1.5);
}
// unshielded soldier on the same line dies when no shield in front
{
  const s=mk(-20,0,0), e=mk(5,0,1), behind=mk(15,0,1);
  const r=tracePath(compile('0').fn, s, 1, [], [s,e,behind]);
  eq('control: both die without shield', r.events.filter(v=>v.type==='kill').length===2);
}
// blast on the bubble: shielded survives, nearby unshielded dies
{
  const s=mk(-20,0,0), e=mk(5,0,1,true), near=mk(6,1.5,1);  // 2.4u from bubble edge
  const r=tracePath(compile('0').fn, s, 1, [], [s,e,near], {blast:true});
  eq('blast pops on bubble, kills neighbor only',
     r.events.some(v=>v.type==='shieldPop') &&
     r.events.some(v=>v.type==='kill'&&v.soldier===near&&v.blast) &&
     !r.events.some(v=>v.type==='kill'&&v.soldier===e));
}
// laser still respects shields (pierces rock, not bubbles)
{
  const s=mk(-20,0,0), e=mk(5,0,1,true);
  const r=tracePath(compile('0').fn, s, 1, [{x:-10,y:0,r:2}], [s,e], {pierce:true});
  eq('laser stopped by shield', r.events[r.events.length-1].type==='shieldPop');
}
// tracePath does not mutate shield state (AI simulations must be side-effect free)
{
  const s=mk(-20,0,0), e=mk(5,0,1,true);
  tracePath(compile('0').fn, s, 1, [], [s,e]);
  eq('no mutation: shield still true', e.shield===true);
}
// AI prefers a clean kill on the unshielded enemy over hitting the shield
{
  const s=mk(-20,0,1), shielded=mk(10,8,0,true), soft=mk(10,-8,0);
  const ranked=aiRank(s, 1, [], [s,shielded,soft]);
  const best=tracePath(compile(ranked[0].src).fn, s, 1, [], [s,shielded,soft]);
  eq('ai goes for the unshielded target', best.events.some(v=>v.type==='kill'&&v.soldier===soft));
}
console.log(fails?'SHIELD FAILURES':'ALL SHIELD TESTS PASS');
process.exit(fails?1:0);
