(function(root){
'use strict';
const E=typeof module!=='undefined'?require('./engine.js'):root.Tagball;
const VERSION='3.0.0';
const REWARDS={catch:['Catch runner','Once when the runner is caught.'],closer:['Get closer','Chaser reduces Manhattan distance before the runner moves.'],farther:['Move farther','Chaser increases that distance.'],invalid:['Hit wall / obstacle','Attempted movement is blocked.'],move:['Valid move','Every successful movement.'],stay:['Stay still','A voluntary choice to stay.'],timeout:['Time runs out','Once after 60 turns without a catch.']};
const EXIT=['How does an AI learn through reinforcement learning? Explain what changes during training and what stays fixed.',"Which reward weights did you change in Tagball? Compare the results of at least two trained reward configurations to explain how the changes affected the AI's ability to catch the runner.",'A Roomba earns lots of points but still knocks over plants. Why might that happen, and how would you change its reward system?'];
const DO_NOW='Imagine we are training an intelligent Roomba to clean a room. It cleans the floor, but keeps knocking over plants and bumping into furniture. How could we teach it to clean without damaging things?';
const GUIDED=[
 ['The Roomba problem',['We told it to clean the room. It cleaned the room. So what went wrong?','A goal describes an outcome. It may leave out the strategy and important constraints.','Discuss your Do Now response with the class.']],
 ['Win a game of baseball',['If I tell you to win, have I taught you how to play?','Players learn which decisions help them win. The same applies to cleaning or playing tag.']],
 ['What have we already learned?',['Spam filters learn evidence for categories. Linear classifiers use weighted inputs. Regression learns coefficients for predictions.','Now we want an AI to learn which actions to take.','These methods learn numerical quantities from experience; they are different algorithms.']],
 ['What if we made it a game?',['Turn cleaning into a scoring problem. Which rules might you change?','Clean a dirty tile +5 · Discover a new area +2 · Bump furniture −5 · Knock over a plant −20 · Finish the room +50','These are hypothetical Roomba rewards, not Tagball settings.']],
 ['Reward shaping',['Give feedback for intermediate behaviors that may help achieve the goal.','A win-only reward is possible, but sparse feedback can make learning difficult.','Getting closer may help. An obstacle may require a temporary move away. A reward is a signal, not a guarantee.']],
 ['How does the AI learn?',['We assign reward weights. The AI tries actions, receives feedback, and updates estimates of future rewards.','The reward rules stay fixed during each training run. The learned Q-values change.','Illustrative estimates for ONE state: Up 1 · Down −2 · Left 0 · Right 4 · Stay −1. Initially all five were 0. These are not confidence percentages.']],
 ['Reinforcement learning',['Learning a strategy through experience and reward.','Agent = catcher · Environment = board · State = positions and time remaining · Action = move or stay · Reward = feedback · Policy = how an action is chosen','Tagball uses Q-learning to estimate action values. You do not need its update equation.']],
 ['Tagball',['Goal: catch the runner as often as possible. Train, test, change rewards, repeat.','Catch rate measures task success. Average turns among catches measures speed. Points measure your scoring system.','You will design, predict, test, compare, and revise three distinct reward systems.']]
];
const DISCUSSION=[['Did the AI learn?',['Did your AI improve with training? Did every reward change improve its catch rate?','Did an AI ever score more while catching less?','If it learned an ineffective strategy, did it fail to learn, or did we give it the wrong incentives?']],['Return to the Roomba',['What would you reward now? What would you penalize?','How would you measure actual success: a clean floor AND intact plants?','We define rewards. The model learns a strategy. We must test whether the strategy satisfies the intended goal.']]];
const clone=v=>structuredClone(v),stamp=()=>new Date().toISOString(),nonblank=v=>typeof v==='string'&&v.trim().length>0;
const signature=r=>Object.keys(REWARDS).map(k=>r[k]).join(',');
const changes=(a,b)=>Object.keys(REWARDS).filter(k=>a[k]!==b[k]);
function draft(base=null){return {baseId:base?.id||'',rewards:{...(base?.rewards||E.DEFAULTS)},direction:'',prediction:'',evidence:''};}
function createSession(){return {schema:3,version:VERSION,protocol:E.PROTOCOL,student:'',period:'',created:stamp(),saved:null,budget:5000,baseline:null,history:[],current:null,draft:draft(),lesson:{phase:'do',guided:0,discussion:0,doNow:'',bestId:'',analysis:'',pointsAnalysis:'',exit:['','','']},legacyPending:null};}
const reference=s=>s.history.find(x=>x.kind==='reference')||null;
function completeTrial(x,s){
 if(x.kind!=='student'||!x.closed||!x.evaluation||!nonblank(x.design.prediction)||!nonblank(x.responses.reflection)||!nonblank(x.responses.next))return false;
 const base=s.history.find(h=>h.id===x.design.baseId);if(!base||!base.closed||!['reference','student'].includes(base.kind))return false;
 if(x.model.rounds!==s.budget||x.evaluation.protocol!==E.PROTOCOL||!['increase','decrease','same'].includes(x.design.direction))return false;
 const n=changes(base.rewards,x.rewards).length;
 return x.number===1?base.kind==='reference'&&n===1:x.number===2?n>=2&&(base.kind==='reference'||base.number===1):n>=1&&nonblank(x.design.evidence);
}
function completed(s){const seen=new Set([signature(E.DEFAULTS)]);return s.history.filter(x=>{if(!completeTrial(x,s)||seen.has(signature(x.rewards)))return false;seen.add(signature(x.rewards));return true;});}
function designIssues(s,isReference=false){
 const d=s.draft,issues=[];
 for(const k of Object.keys(REWARDS))if(!Number.isInteger(d.rewards[k])||Math.abs(d.rewards[k])>100)issues.push('Each reward must be a whole number from −100 to +100.');
 if(!['increase','decrease','same'].includes(d.direction))issues.push('Choose your predicted catch-rate direction.');
 if(!nonblank(d.prediction))issues.push('Explain your prediction before training.');
 if(isReference){if(signature(d.rewards)!==signature(E.DEFAULTS))issues.push('Reset the draft to the default rewards for this reference model.');return [...new Set(issues)];}
 const ref=reference(s);if(!ref?.closed)issues.push('Complete the default reference first.');
 const base=s.history.find(x=>x.id===d.baseId),number=completed(s).length+1;
 if(!base?.closed||!['reference','student'].includes(base?.kind))issues.push('Choose a completed model as your starting configuration.');
 if(base){const count=changes(base.rewards,d.rewards).length;
  if(number===1&&(base.kind!=='reference'||count!==1))issues.push('Experiment 1 isolates exactly ONE changed reward, relative to the default reference. All seven inputs remain editable.');
  if(number===2&&(count<2||!(base.kind==='reference'||base.number===1)))issues.push('Experiment 2 needs at least TWO changed rewards in the same run, based on the default or Experiment 1.');
  if(number>=3&&count<1)issues.push('Change at least one reward from your selected starting model.');
 }
 if(number>=3&&!nonblank(d.evidence))issues.push('Explain which earlier evidence influenced this revision.');
 if(s.history.some(x=>x.evaluation&&signature(x.rewards)===signature(d.rewards)))issues.push('This full reward configuration was already tested. Design a distinct configuration.');
 return [...new Set(issues)];
}
function trainingIssues(s){
 const issues=[];
 if(Object.keys(REWARDS).some(k=>!Number.isInteger(s.draft.rewards[k])||Math.abs(s.draft.rewards[k])>100))issues.push('Use whole-number reward weights from −100 to +100.');
 if(!['increase','decrease','same'].includes(s.draft.direction))issues.push('Choose your predicted catch-rate direction.');
 if(!nonblank(s.draft.prediction))issues.push('Write your prediction before training.');
 return issues;
}
function makeTrial(s,isReference=false,id){
 const issues=trainingIssues(s);if(issues.length)throw Error(issues.join(' '));
 isReference=isReference&&signature(s.draft.rewards)===signature(E.DEFAULTS);
 const count=s.history.filter(x=>x.kind==='student').length+1;
 return {id:id||crypto.randomUUID(),kind:isReference?'reference':'student',number:isReference?0:completed(s).length+1,name:isReference?'Default reference':`Experiment ${count}`,created:stamp(),rewards:{...s.draft.rewards},design:clone(s.draft),responses:{reflection:'',next:''},closed:false,model:E.createModel(),evaluation:null,status:'training',budget:s.budget,protocol:E.PROTOCOL};
}
function recordEvaluation(s,result){
 const x=s.current;if(!x)throw Error('No active experiment.');if(s.history.some(h=>h.id===x.id))throw Error('This experiment was already recorded.');
 if(result.trainingRounds!==x.budget||x.model.rounds!==x.budget)throw Error('Complete the common training budget before testing.');
 x.evaluation=clone(result);x.status='reflection';s.history.push(clone(x));
}
function syncResponses(s){if(!s.current)return;const archived=s.history.find(x=>x.id===s.current.id);if(archived){archived.responses=clone(s.current.responses);archived.closed=s.current.closed;archived.status=s.current.status;}}
function closeTrial(s){
 const x=s.current;if(!x?.evaluation)throw Error('Train and test this model first.');
 if(!nonblank(x.responses.reflection))throw Error('Complete the reflection using the measured results.');
 if(x.kind==='student'&&!nonblank(x.responses.next))throw Error('Explain what you would change or investigate next.');
 x.closed=true;x.status='complete';syncResponses(s);s.current=null;s.draft=draft(s.history.find(h=>h.id===x.id));
 if(x.kind==='reference')s.draft=draft(reference(s));
}
function labIssues(s){
 const issues=[],ref=reference(s),done=completed(s);
 if(!s.baseline)issues.push('Test the untrained baseline.');
 if(!ref?.closed||!nonblank(ref.design.prediction)||!nonblank(ref.responses.reflection))issues.push('Complete the default trained reference, prediction, and reflection.');
 for(const n of [1,2,3])if(!done.some(x=>x.number===n))issues.push(`Complete student Experiment ${n}, including prediction, test, and reflection.`);
 if(s.current)issues.push('Finish the active experiment.');
 return issues;
}
function analysisIssues(s){const issues=labIssues(s);const best=s.history.find(h=>h.id===s.lesson.bestId&&h.evaluation&&h.closed&&['reference','student'].includes(h.kind));if(!best)issues.push('Select your best trained model.');if(!nonblank(s.lesson.analysis))issues.push('Compare at least two trained models and explain specific reward changes.');if(!nonblank(s.lesson.pointsAnalysis))issues.push('Explain whether the model with the most points caught the runner most often.');return issues;}
function completionIssues(s,identity=true){const issues=analysisIssues(s);if(!nonblank(s.lesson.doNow))issues.unshift('Complete the Roomba Do Now.');s.lesson.exit.forEach((v,i)=>{if(!nonblank(v))issues.push(`Answer exit ticket question ${i+1}.`);});if(identity&&!nonblank(s.student))issues.push('Enter your name.');if(identity&&!nonblank(s.period))issues.push('Enter your class period.');return issues;}
function commonState(){return E.round(new E.RNG(123));}
function validateModel(m){
 const finite=v=>typeof v==='number'&&Number.isFinite(v),int=v=>Number.isSafeInteger(v)&&v>=0;
 if(!m||!int(m.rounds)||!int(m.turns)||m.turns<m.rounds||m.turns>m.rounds*60||!finite(m.epsilon)||m.epsilon<0.05||m.epsilon>1||!int(m.seed)||m.seed>0xffffffff||!int(m.rngState)||m.rngState>0xffffffff||!m.q||typeof m.q!=='object'||Array.isArray(m.q)||!Array.isArray(m.history)||!Array.isArray(m.checkpoints))throw Error('Invalid saved learning model.');
 for(const [key,values]of Object.entries(m.q)){const parts=key.split(',').map(Number);if(!/^\d{1,2},\d{1,2},\d{1,2}$/.test(key)||!E.FREE.includes(parts[0])||!E.FREE.includes(parts[1])||parts[0]===parts[1]||parts[2]<1||parts[2]>60||!Array.isArray(values)||values.length!==5||!values.every(v=>finite(v)&&Math.abs(v)<1e9))throw Error('Invalid Q-values in save file.');}
 for(const point of [...m.history,...m.checkpoints])if(!point||!int(point.rounds)||point.rounds>m.rounds||!finite(point.catchRate)||point.catchRate<0||point.catchRate>100)throw Error('Invalid training history.');
}
function validateMetric(r,rounds){if(r===null)return;if(!r||r.protocol!==E.PROTOCOL||r.rounds!==100||r.trainingRounds!==rounds||!Number.isInteger(r.catches)||r.catches<0||r.catches>100||r.timeouts!==100-r.catches||r.catchRate!==r.catches||!Number.isFinite(r.avgReward)||!Number.isFinite(r.totalReward)||Math.abs(r.avgReward-r.totalReward/100)>1e-6||!Number.isInteger(r.catchTurns)||r.catchTurns<r.catches||r.catchTurns>60*r.catches||!(r.catches?r.avgTurns===r.catchTurns/r.catches:r.avgTurns===null))throw Error('Invalid measured test results.');for(const k of ['invalid','move','stay','closer','farther'])if(!Number.isSafeInteger(r[k])||r[k]<0)throw Error('Invalid behavior counts.');}
function validate(s){
 const text=(v,n=4000)=>typeof v==='string'&&v.length<=n,weights=r=>r&&Object.keys(REWARDS).every(k=>Number.isInteger(r[k])&&Math.abs(r[k])<=100),id=v=>text(v,80)&&/^[-a-zA-Z0-9_]+$/.test(v);
 if(!s||s.schema!==3||s.version!==VERSION||s.protocol!==E.PROTOCOL||!text(s.student,80)||!text(s.period,20)||![1000,5000,10000].includes(s.budget)||!Array.isArray(s.history)||s.history.length>100||!s.lesson||!['do','guided','lab','compare','play','discussion','exit','submit'].includes(s.lesson.phase)||!text(s.lesson.doNow)||!text(s.lesson.analysis)||!text(s.lesson.pointsAnalysis)||!text(s.lesson.bestId,80)||!Array.isArray(s.lesson.exit)||s.lesson.exit.length!==3||!s.lesson.exit.every(v=>text(v)))throw Error('Incomplete or incompatible Tagball progress file.');
 if(!Number.isInteger(s.lesson.guided)||s.lesson.guided<0||s.lesson.guided>=GUIDED.length||!Number.isInteger(s.lesson.discussion)||s.lesson.discussion<0||s.lesson.discussion>=DISCUSSION.length)throw Error('Invalid saved lesson position.');
 if(!s.draft||!weights(s.draft.rewards)||!text(s.draft.baseId,80)||!text(s.draft.direction,20)||!text(s.draft.prediction)||!text(s.draft.evidence))throw Error('Invalid experiment draft.');
 for(const x of [...s.history,...(s.current?[s.current]:[])]){
  if(!x||!id(x.id)||!text(x.name,80)||!['reference','student','legacy'].includes(x.kind)||!weights(x.rewards)||x.protocol!==E.PROTOCOL||!Number.isSafeInteger(x.budget)||x.budget<1||x.budget>10000000||typeof x.closed!=='boolean'||!x.design||!text(x.design.baseId,80)||!text(x.design.direction,20)||!text(x.design.prediction)||!text(x.design.evidence)||!x.responses||!text(x.responses.reflection)||!text(x.responses.next)||!Number.isSafeInteger(x.number)||x.number<0||!['training','paused','evaluating','reflection','complete','legacy'].includes(x.status))throw Error('Invalid experiment record.');
  validateModel(x.model);if(x.model.rounds>x.budget)throw Error('Invalid training budget.');validateMetric(x.evaluation,x.model.rounds);
 }
 if(new Set(s.history.map(x=>x.id)).size!==s.history.length||s.history.filter(x=>x.kind==='reference').length>1)throw Error('Duplicate saved experiments.');
 if(s.baseline)validateMetric(s.baseline,0);
 return s;
}
function migrate(input){
 if(input?.schema===3)return validate(input);
 if(input?.schema!==1||!['1.0.0','2.0.0'].includes(input.version)||input.protocol!==E.PROTOCOL||!Array.isArray(input.history)||typeof input.student!=='string'||typeof input.period!=='string')throw Error('Choose a valid Tagball progress JSON file.');
 const s=createSession();s.student=input.student;s.period=input.period;s.legacyPending=input.pendingRewards||null;
 const records=[...input.history];if(input.current&&!records.some(x=>x.id===input.current.id))records.push(input.current);
 s.history=records.map(x=>({id:x.id,name:x.name,kind:'legacy',number:0,created:x.created||stamp(),rewards:x.rewards,model:x.model,evaluation:x.evaluation||null,budget:Math.max(5000,x.model.rounds),design:{baseId:'',direction:'',prediction:x.reflections?.prediction||'',evidence:''},responses:{reflection:x.reflections?.observation||'',next:x.reflections?.reflection||''},closed:false,status:'legacy',protocol:E.PROTOCOL}));
 return validate(s);
}
const api={VERSION,REWARDS,GUIDED,DISCUSSION,DO_NOW,EXIT,clone,nonblank,signature,changes,draft,createSession,reference,completed,designIssues,trainingIssues,makeTrial,recordEvaluation,syncResponses,closeTrial,labIssues,analysisIssues,completionIssues,commonState,validate,migrate};
if(typeof module!=='undefined')module.exports=api;else root.TagballLesson=api;
})(typeof self!=='undefined'?self:globalThis);
