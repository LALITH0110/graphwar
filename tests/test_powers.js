const {compile, tracePath, aiRank, ORB_R, BLAST_R} = require('./gw.js');
let fails=0;
function eq(name, ok){ if(!ok){fails++; console.log('FAIL', name);} else console.log('ok  ', name); }

const mk=(x,y,team)=>({x,y,team,alive:true});

// LASER: pierces the wall and kills the enemy behind it
{
  const s=mk(-20,0,0), e=mk(10,0,1), wall=[{x:-5,y:0,r:3}];
  const plain=tracePath(compile('0').fn, s, 1, wall, [s,e]);
  eq('no laser: blocked', plain.events[0].type==='boom' && !plain.events.some(v=>v.type==='kill'));
  const laser=tracePath(compile('0').fn, s, 1, wall, [s,e], {pierce:true});
  eq('laser: pierces and kills', laser.events.some(v=>v.type==='kill') && !laser.events.some(v=>v.type==='boom'));
}
// WRAP: steep line leaves the top, re-enters bottom, kills enemy low on the other side
{
  const s=mk(-20,10,0), e=mk(0,-12.5,1);   // y(20)=10+20*0.62=22.4 -> wraps to -7.6... craft slope
  // choose slope so at enemy x: y = 10 + 20*a - 30 = -12.5  => a = 0.375
  const wrapShot=tracePath(compile('0.375x').fn, s, 1, [], [s,e], {wrap:true});
  eq('wrap event fired', wrapShot.events.some(v=>v.type==='wrap'));
  eq('wrap: kills across the seam', wrapShot.events.some(v=>v.type==='kill'));
  const noWrap=tracePath(compile('0.375x').fn, s, 1, [], [s,e]);
  eq('no wrap: just exits top', noWrap.events[0].type==='exit' && !noWrap.events.some(v=>v.type==='kill'));
  // wrapped path stays in bounds
  eq('wrap path in bounds', wrapShot.pts.every(p=>p[1]>=-15.01&&p[1]<=15.01));
}
// BIG BOOM: blast kills near the impact, and can kill the shooter
{
  const s=mk(-20,0,0), near=mk(-14.5,2,1), wall=[{x:-15,y:0,r:1}];
  const plain=tracePath(compile('0').fn, s, 1, wall, [s,near]);
  eq('no blast: near-miss survives', !plain.events.some(v=>v.type==='kill'));
  const blast=tracePath(compile('0').fn, s, 1, wall, [s,near], {blast:true});
  eq('blast: near-miss dies', blast.events.some(v=>v.type==='kill' && v.blast && v.soldier===near));
  const selfWall=[{x:-18.2,y:0,r:1}];
  const self=tracePath(compile('0').fn, s, 1, selfWall, [s,near], {blast:true});
  eq('blast: shooter can self-destruct', self.events.some(v=>v.type==='kill' && v.soldier===s));
}
// ORB: collected in passing, shot continues to kill
{
  const s=mk(-20,0,0), e=mk(10,0,1), orb={x:-5,y:0};
  const r=tracePath(compile('0').fn, s, 1, [], [s,e], {orb});
  const oi=r.events.findIndex(v=>v.type==='orb');
  const ki=r.events.findIndex(v=>v.type==='kill');
  eq('orb collected', oi>=0);
  eq('shot continues after orb', ki>oi);
  // AI hunts the orb when no kill is available
  const far=mk(20,14,1), wall2=[-12,-6,0,6,12].map(y=>({x:8,y,r:4}));  // solid column, no gap
  const ranked=aiRank(s, 1, wall2, [s,far], {orb});
  const best=tracePath(compile(ranked[0].src).fn, s, 1, wall2, [s,far], {orb});
  eq('ai top pick grabs orb when kill is walled off', best.events.some(v=>v.type==='orb'));
}
console.log(fails?'FAILURES':'ALL POWER TESTS PASS');
process.exit(fails?1:0);
