'use strict';
importScripts('engine.js');
let stopping=false;
self.onmessage=async({data})=>{
 if(data.type==='stop'){stopping=true;return;}
 try {
  if(data.type==='evaluate'){self.postMessage({type:'evaluated',result:Tagball.evaluate(data.model,data.rewards)});return;}
  if(data.type!=='train')return;
  stopping=false; const model=data.model,start=model.rounds,target=start+data.count;
  while(model.rounds<target&&!stopping){
   const stats=Tagball.train(model,data.rewards,Math.min(100,target-model.rounds));
   model.history.push({rounds:model.rounds,catchRate:stats.catchRate,batchRounds:stats.rounds});
   if(model.rounds%1000===0)model.checkpoints.push({rounds:model.rounds,catchRate:Tagball.evaluate(model,data.rewards).catchRate});
   self.postMessage({type:'progress',completed:model.rounds-start,rounds:model.rounds,recent:stats.catchRate});
   if((model.rounds-start)%1000===0)self.postMessage({type:'checkpoint',model});
   await new Promise(r=>setTimeout(r,0));
  }
  self.postMessage({type:'trained',model,stopped:stopping});
 }catch(error){self.postMessage({type:'error',message:error.message});}
};
