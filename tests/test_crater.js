const {compile, tracePath, aiRank, BLAST_R} = require('./gw.js');
let fails=0;
function eq(name, ok){ if(!ok){fails++; console.log('FAIL', name);} else console.log('ok  ', name); }
const mk=(x,y,team)=>({x,y,team,alive:true});

const rock=[{x:0,y:0,r:4}];

// control: rock blocks
{
  const s=mk(-20,0,0), e=mk(15,0,1);
  const r=tracePath(compile('0').fn, s, 1, rock, [s,e]);
  eq('control: rock blocks shot', r.events[0].type==='boom' && !r.events.some(v=>v.type==='kill'));
}
// one crater is a dent, not a tunnel: r3 crater in r4 rock leaves a solid shell
{
  const s=mk(-20,0,0);
  const r=tracePath(compile('0').fn, s, 1, rock, [s], {craters:[{x:0,y:0,r:3}]});
  eq('single crater leaves shell (dent, not tunnel)', r.events[0].type==='boom');
  eq('boom lands on the shell', Math.abs(r.pts[r.pts.length-1][0]-(-4))<0.3);
}
// two overlapping craters bore a real tunnel
{
  const s=mk(-20,0,0), e=mk(15,0,1);
  const tunnel=[{x:-2,y:0,r:BLAST_R},{x:2,y:0,r:BLAST_R}];
  const r=tracePath(compile('0').fn, s, 1, rock, [s,e], {craters:tunnel});
  eq('two craters bore a through-tunnel', r.events.some(v=>v.type==='kill'));
}
// a crater only opens its own radius: other paths through the rock stay solid
{
  const s=mk(-20,-2.5,0);
  const r=tracePath(compile('0').fn, s, 1, rock, [s], {craters:[{x:-3,y:2,r:3},{x:3,y:2,r:3}]});
  eq('un-carved side of rock still solid', r.events[0].type==='boom');
}
// AI shoots through an existing tunnel
{
  const s=mk(-20,0,0), e=mk(15,0,1);
  const wall=[-12,-6,0,6,12].map(y=>({x:0,y,r:4}));
  const tunnel=[{x:-2,y:0,r:BLAST_R},{x:2,y:0,r:BLAST_R}];
  const ranked=aiRank(s, 1, wall, [s,e], {craters:tunnel});
  const best=tracePath(compile(ranked[0].src).fn, s, 1, wall, [s,e], {craters:tunnel});
  eq('ai kills through the tunnel', best.events.some(v=>v.type==='kill'));
  const ranked2=aiRank(s, 1, wall, [s,e], {});
  const best2=tracePath(compile(ranked2[0].src).fn, s, 1, wall, [s,e], {});
  eq('control: no kill without tunnel', !best2.events.some(v=>v.type==='kill'));
}
console.log(fails?'CRATER FAILURES':'ALL CRATER TESTS PASS');
process.exit(fails?1:0);
