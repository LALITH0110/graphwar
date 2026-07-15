const gw = require('./gw.js');
const {compile, tracePath, aiPick} = gw;
let fails = 0;
function eq(name, got, want, tol=1e-9){
  const ok = typeof want==='number' ? Math.abs(got-want)<=tol : got===want;
  if(!ok){ fails++; console.log('FAIL', name, 'got', got, 'want', want); }
  else console.log('ok  ', name);
}
// parser
eq('sin(x)@pi/2', compile('sin(x)').fn(Math.PI/2), 1);
eq('implicit 3x', compile('3x').fn(2), 6);
eq('2sin(x)', compile('2sin(x)').fn(Math.PI/2), 2);
eq('x^2/20', compile('x^2/20').fn(10), 5);
eq('neg pow 2^-x', compile('2^-x').fn(2), 0.25);
eq('-x/3', compile('-x/3').fn(6), -2);
eq('x(x+1)', compile('x(x+1)').fn(3), 12);
eq('xsin(x) split', compile('xsin(x)').fn(Math.PI/2), Math.PI/2, 1e-9);
eq('pi const', compile('pi').fn(0), Math.PI);
eq('e^(x/6)-1 @0', compile('e^(x/6)-1').fn(0), 0);
eq('abs(x)-5', compile('abs(x)-5').fn(-3), -2);
eq('min(x,2)', compile('min(x,2)').fn(5), 2);
eq('precedence 2+3*4', compile('2+3*4').fn(0), 14);
eq('right assoc 2^3^2', compile('2^3^2').fn(0), 512);
eq('unary in pow -x^2', compile('-x^2').fn(3), -9);
eq('spaces', compile(' x / 2 + 1 ').fn(4), 3);
eq('err empty', !!compile('').err, true);
eq('err unknown', !!compile('foo(x)').err, true);
eq('err missing paren', !!compile('sin(x').err, true);
eq('err trailing', !!compile('x+' ).err, true);
eq('err bad num', !!compile('1.2.3').err, true);
eq('err sin no paren', !!compile('sinx').err, true);

// physics
const shooter = {x:-20, y:0, team:0, alive:true};
const enemy   = {x: 10, y:0, team:1, alive:true};
const friend  = {x:-15, y:0, team:0, alive:true};
const soldiers = [shooter, friend, enemy];

// straight shot along y=0 should kill friend then enemy then exit
let r = tracePath(compile('0').fn, shooter, 1, [], soldiers);
const kills = r.events.filter(e=>e.type==='kill').map(e=>e.soldier);
eq('kills friend+enemy', kills.length, 2);
eq('kill order', kills[0]===friend && kills[1]===enemy, true);
eq('ends with exit', r.events[r.events.length-1].type, 'exit');

// obstacle blocks
friend.alive=true; enemy.alive=true;
r = tracePath(compile('0').fn, shooter, 1, [{x:-17,y:0,r:1.5}], soldiers);
eq('boom on obstacle', r.events[0].type, 'boom');
eq('no kills behind wall', r.events.filter(e=>e.type==='kill').length, 0);
const endPt = r.pts[r.pts.length-1];
eq('stops at obstacle edge', Math.abs(endPt[0]-(-18.5))<0.3, true);

// asymptote dies
r = tracePath(compile('tan(x)').fn, {x:0,y:0,team:0,alive:true}, 1, [], []);
eq('tan dies with boom', r.events[0].type, 'boom');
eq('tan dies near pi/2', Math.abs(r.pts[r.pts.length-1][0]-Math.PI/2)<0.3, true);

// exits top smoothly for e^x
r = tracePath(compile('e^x').fn, {x:0,y:0,team:0,alive:true}, 1, [], []);
eq('e^x exits', r.events[0].type, 'exit');
eq('e^x exits near y=15', Math.abs(r.pts[r.pts.length-1][1]-15)<0.5, true);

// leftward shot (team 1)
const rshooter={x:20,y:0,team:1,alive:true};
const ltarget={x:-10,y:0,team:0,alive:true};
r = tracePath(compile('0').fn, rshooter, -1, [], [rshooter, ltarget]);
eq('leftward kill', r.events.filter(e=>e.type==='kill').length, 1);

// AI finds a clean line kill
const ai_s={x:-20,y:-5,team:1,alive:true};
const ai_e={x:15,y:8,team:0,alive:true};
const pick = aiPick(ai_s, 1, [], [ai_s, ai_e], {}, ()=>0.5);
const sim = tracePath(compile(pick).fn, ai_s, 1, [], [ai_s, ai_e]);
eq('ai candidate compiles', !!compile(pick).fn, true);
eq('ai scores a kill in open field', sim.events.some(e=>e.type==='kill'), true);
console.log('AI picked:', pick);

// AI dodges an obstacle in the way
const wall=[{x:-2,y:1.5,r:4}];
ai_e.alive=true;
const pick2 = aiPick(ai_s, 1, wall, [ai_s, ai_e], {}, ()=>0.5);
const sim2 = tracePath(compile(pick2).fn, ai_s, 1, wall, [ai_s, ai_e]);
console.log('AI picked (walled):', pick2, '→ kill:', sim2.events.some(e=>e.type==='kill'));

process.exit(fails ? 1 : 0);
