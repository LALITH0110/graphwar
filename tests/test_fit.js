const {compile, fitSketch} = require('./gw.js');
let fails=0;
function eq(name, ok, extra=''){ if(!ok){fails++; console.log('FAIL', name, extra);} else console.log('ok  ', name, extra); }

// deterministic pseudo-noise
let seed=42;
const prand=()=>{ seed=(seed*1103515245+12345)%2147483648; return seed/2147483648-0.5; };

function sketchFrom(fnStr, T=30, noise=0.25, jitterT=true){
  const f=compile(fnStr).fn;
  const pts=[];
  let t=0.3;
  while(t<=T){
    pts.push([t, f(t)-f(0)+prand()*2*noise]);
    t+= jitterT ? 0.3+Math.abs(prand())*0.5 : 0.4;   // uneven drawing speed
  }
  return pts;
}
function rmsAgainst(srcFit, srcTrue, T=30){
  const g=compile(srcFit).fn, f=compile(srcTrue).fn;
  let ss=0,n=0;
  for(let t=0.2;t<=T;t+=0.2){ const d=(g(t)-g(0.001))-(f(t)-f(0.001)); ss+=d*d; n++; }
  return Math.sqrt(ss/n);
}
const cases=['0.5x','-0.3x','0.04x^2 - 1x','3sin(0.5x)+0.3x','-5sin(0.35x)','0.002x^3 - 0.09x^2 + 1x','6sin(0.25x) - 0.2x'];
for(const c of cases){
  const fit=fitSketch(sketchFrom(c));
  eq(`fits ${c}`, !fit.err && rmsAgainst(fit.src,c)<1.2, fit.err?fit.err:`→ ${fit.src}  (rms vs truth ${rmsAgainst(fit.src,c).toFixed(2)})`);
}
// prefers simple: pure line shouldn't come back as a quartic mess
const lineFit=fitSketch(sketchFrom('0.5x', 30, 0.3));
eq('line stays simple', !lineFit.src.includes('x^3') && !lineFit.src.includes('x^4'), '→ '+lineFit.src);
// error cases
eq('too short errors', !!fitSketch([[0,0],[1,1]]).err);
eq('tiny range errors', !!fitSketch([[0,0],[0.5,1],[1,0],[1.5,1],[2,0],[2.5,1],[3,0]]).err);
console.log(fails?'FIT FAILURES':'ALL FIT TESTS PASS');
process.exit(fails?1:0);
