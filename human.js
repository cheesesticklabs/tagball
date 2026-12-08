(function(root){
'use strict';
const E=typeof module!=='undefined'?require('./engine.js'):root.Tagball;
class HumanGame{
 constructor(model,rewards,seed=12345){this.model=model;this.rewards={...rewards};this.state=E.round(new E.RNG(seed));this.policy=new E.RNG(seed^0x456fe);this.total=0;this.lastAction=null;this.lastReward=0;}
 get humanTurn(){return !this.state.done&&(this.state.turn+1)%3===0;}
 advance(move){
  if(this.state.done)return {ok:false,message:'This round has ended.'};
  if(this.humanTurn){if(!Number.isInteger(move)||move<0||move>4)return {ok:false,message:'Choose your runner move.'};if(move!==4&&E.destination(this.state.r,move)===this.state.r)return {ok:false,message:'Blocked. Choose a different runner move.'};}
  else if(move!==undefined)return {ok:false,message:'The AI is moving. Wait for your turn.'};
  const a=E.action(this.model,this.state,this.policy,0);
  // The existing transition still moves the catcher first, checks capture,
  // then gives the runner its every-third-turn move and checks capture again.
  const t=E.transition(this.state,a,this.rewards,{pick:()=>move});
  this.state=t.state;this.total+=t.reward;this.lastAction=a;this.lastReward=t.reward;return {ok:true,...t};
 }
}
if(typeof module!=='undefined')module.exports=HumanGame;else root.TagballHumanGame=HumanGame;
})(typeof self!=='undefined'?self:globalThis);
