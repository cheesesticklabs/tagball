const assert=require('node:assert/strict'),E=require('../engine.js'),Game=require('../human.js');
const model=E.createModel();E.train(model,E.DEFAULTS,1000);const frozen=JSON.stringify(model);
const g=new Game(model,E.DEFAULTS,42);assert.equal(g.humanTurn,false);let runner=g.state.r;
g.advance();assert.equal(g.state.r,runner);assert.equal(g.state.turn,1);g.advance();assert.equal(g.state.r,runner);assert.equal(g.state.turn,2);assert.equal(g.humanTurn,true);
const valid=[0,1,2,3,4].find(a=>a===4||E.destination(g.state.r,a)!==g.state.r);const turn=g.state.turn;assert.equal(g.advance(valid).ok,true);assert.equal(g.state.turn,turn+1);
let blockedFound=false;for(let seed=0;seed<100&&!blockedFound;seed++){const x=new Game(model,E.DEFAULTS,seed);while(!x.state.done&&!x.humanTurn)x.advance();if(x.state.done)continue;const blocked=[0,1,2,3].find(a=>E.destination(x.state.r,a)===x.state.r);if(blocked!==undefined){const before=JSON.stringify(x.state);assert.equal(x.advance(blocked).ok,false);assert.equal(JSON.stringify(x.state),before);blockedFound=true;}}assert.ok(blockedFound);
for(let seed=0;seed<100;seed++){const x=new Game(model,E.DEFAULTS,seed);while(!x.state.done)x.advance(x.humanTurn?4:undefined);assert.ok(x.state.turn<=60);assert.ok(x.state.caught||x.state.turn===60);assert.equal(x.advance(4).ok,false);}
assert.equal(JSON.stringify(model),frozen);console.log('PASS human movement cadence, blocked moves, capture/timeout, terminal guard, and frozen model across 100 games');
