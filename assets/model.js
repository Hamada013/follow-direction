((root)=>{
 'use strict';
 // 2026-12-01: who ran it (parents signed in with name + number, else the therapist), for the day-by-day report.
 const whoRuns=()=>{try{return JSON.parse(globalThis.localStorage?.getItem('speech-entry-v1'))?.mode==='parent'?'parents':'therapist';}catch{return 'therapist';}};
 const KEY='follow-direction-children-v1';
 const clone=x=>JSON.parse(JSON.stringify(x));
 const nameKey=x=>x.normalize('NFKC').trim().toLocaleLowerCase();
 // Every account is an ordinary child (the built-in owner account was retired on 2026-11-19). Owner records
 // saved before then keep role 'admin' and stay hidden, as in the shared accounts window.
 const retired=c=>c.role==='admin';
 const GENDERS=['boy','girl'];
 // The child's level sets how much a day holds: directions in a practice and rounds in a game. Age never does.
 const LEVELS={easy:{practice:2,game:4},moderate:{practice:4,game:8},advanced:{practice:6,game:10}};
 const levelOf=c=>LEVELS[c?.level]?c.level:'easy';
 // Birth dates are optional calendar dates (YYYY-MM-DD), never in the future.
 const validBirth=x=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;const d=new Date(x+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===x&&x>='1990-01-01'&&+d<=Date.now();};
 const validPlan=p=>!!p&&typeof p==='object'&&!Array.isArray(p)&&Array.isArray(p.goals)&&p.goals.length<=200&&['childName','therapist','start'].every(k=>p[k]===undefined||typeof p[k]==='string'&&p[k].length<=80)
  &&p.goals.every(g=>g&&typeof g.id==='string'&&g.id.length<=20&&(g.rating==null||[20,40,60,80].includes(g.rating))&&(g.history===undefined||Array.isArray(g.history)&&g.history.length<=500));
 function validate(d,bank){
  if(d?.schema!==1||!Number.isInteger(d.revision)||!Array.isArray(d.children)||d.children.length>1000)throw Error('ملف الحسابات غير صالح.');
  const ids=new Set();
  for(const c of d.children){
   if(!c||typeof c.id!=='string'||ids.has(c.id)||typeof c.name!=='string'||!c.name.trim()||c.name.length>60||!Array.isArray(c.sessions))throw Error('بيانات حساب غير صالحة.');
   ids.add(c.id);
   if(c.gender!==undefined&&!GENDERS.includes(c.gender))throw Error('الجنس غير صالح.');
   if(c.level!==undefined&&!LEVELS[c.level])throw Error('المستوى غير صالح.');
   if(c.birth!==undefined&&!validBirth(c.birth))throw Error('تاريخ الميلاد غير صالح.');
   for(const s of c.sessions){
    if(!s||typeof s.id!=='string'||!['screen','practice'].includes(s.mode)||!Array.isArray(s.items)||!s.items.length||s.items.length>bank.items.length||new Set(s.items).size!==s.items.length||s.items.some(id=>!bank.items.some(i=>i.id===id&&i.phase===s.mode))||!Array.isArray(s.results)||s.results.length>s.items.length||!s.results.every((r,i)=>r.item===s.items[i]&&['independent','help','incorrect','skip'].includes(r.outcome))||typeof s.helped!=='boolean'||typeof s.ended!=='boolean'||typeof s.complete!=='boolean'||!Array.isArray(s.selection))throw Error('بيانات جلسة غير صالحة.');
    if(s.complete&&(!s.ended||s.results.length!==s.items.length))throw Error('جلسة غير مكتملة.');
   }
   if(c.games!==undefined&&(!Array.isArray(c.games)||c.games.length>2000||!c.games.every(g=>g&&bank.groups.some(x=>x.id===g.group)&&Number.isInteger(g.rounds)&&Number.isInteger(g.firstTry)&&g.firstTry>=0&&g.firstTry<=g.rounds)))throw Error('بيانات الألعاب غير صالحة.');
   // The therapist's intervention plan (assets/intervention.js): chosen short-term goals with their ratings.
   if(c.intervention!==undefined&&!validPlan(c.intervention))throw Error('بيانات خطة التدخل غير صالحة.');
   if(c.program!==undefined&&(!c.program||typeof c.program.done!=='object'||typeof c.program.unlocked!=='object'||c.program.v===3&&!(Array.isArray(c.program.first)&&c.program.first.length&&c.program.first.every(g=>bank.groups.some(x=>x.id===g)))||c.program.rounds!==undefined&&(!Array.isArray(c.program.rounds)||!c.program.rounds.every(r=>Array.isArray(r)&&r.length&&r.every(g=>bank.groups.some(x=>x.id===g))))))throw Error('بيانات الخطة اليومية غير صالحة.');
  }
  if(d.active!==null&&!ids.has(d.active))throw Error('الحساب النشط غير موجود.');
  return d;
 }
 // The skills of the child's plan in road order. Without a plan: the ready plan of the child's level.
 const ladder=()=>root.FollowProgram||(typeof require!=='undefined'?require('./program.js'):null);
 function planRoad(c){const G=root.InterventionGoals,ready=()=>G?.PLANS?.[Object.keys(LEVELS).indexOf(levelOf(c))]?.goals.map(id=>({id})),own=c?.intervention?.goals?.length?c.intervention.goals:null,skills=G?.skillsOf?.({goals:own||ready()||[]}),road=skills?.length?ladder().inOrder(skills):[];return road.length?road:null;}
 // A road with nothing done yet starts here, in today's model.
 function begin(c){c.program||={done:{},unlocked:{}};const p=c.program;if(p.v===3||Object.keys(p.done).length||p.rounds?.length)return;const plan=planRoad(c);if(plan)Object.assign(p,{v:3,first:plan});else p.v=2;}
 class Store{
  constructor(storage,bank){this.storage=storage;this.bank=bank;this.raw=storage.getItem(KEY);this.data=this.raw?validate(JSON.parse(this.raw),bank):{schema:1,revision:0,active:null,children:[],deletedChildren:{}};}
  active(){return this.data.children.find(c=>c.id===this.data.active)||null;}
  commit(fn){
   if(this.storage.getItem(KEY)!==this.raw)throw Error('تغيّرت البيانات في نافذة أخرى. أعد فتح التطبيق قبل المتابعة.');
   const next=clone(this.data);fn(next);next.revision++;validate(next,this.bank);const raw=JSON.stringify(next);this.storage.setItem(KEY,raw);this.data=next;this.raw=raw;return this.active();
  }
  // New accounts may carry gender and birth date; an existing account only gains what it lacks.
  signIn(name,profile={}){name=String(name).trim();if(!name||name.length>60)throw Error('أدخل اسمًا من 1 إلى 60 حرفًا.');const extra=cleanProfile(profile);return this.commit(d=>{let c=d.children.find(c=>nameKey(c.name)===nameKey(name));if(!c){c={id:crypto.randomUUID(),name,role:'child',created:new Date().toISOString(),sessions:[]};d.children.push(c);}for(const [k,v]of Object.entries(extra))if(c[k]===undefined)c[k]=v;d.active=c.id;});}
  // Sets or clears gender and birth date for one child; an empty value clears it.
  setProfile(id,profile){const extra=cleanProfile(profile,true);return this.commit(d=>{const c=d.children.find(c=>c.id===id);if(!c||retired(c))throw Error('الحساب غير موجود.');for(const [k,v]of Object.entries(extra)){if(v===null)delete c[k];else c[k]=v;}});}
  level(){return levelOf(this.active());}
  amount(){return LEVELS[this.level()];}
  setLevel(id,level){if(!LEVELS[level])throw Error('المستوى غير صالح.');return this.commit(d=>{const c=d.children.find(c=>c.id===id);if(!c)throw Error('الحساب غير موجود.');c.level=level;});}
  select(id){return this.commit(d=>{if(!d.children.some(c=>c.id===id))throw Error('الحساب غير موجود.');d.active=id;});}
  draft(){return this.active()?.sessions.find(s=>!s.ended)||null;}
  // A daily-plan step passes a short item list and its day; otherwise the whole skill or screen is used.
  start(mode,group,options={}){if(!this.active())throw Error('اختر حسابًا.');if(this.draft())throw Error('أكمل الجلسة الحالية أو أنهها أولًا.');
   const pool=this.bank.items.filter(i=>i.phase===mode&&(!group||i.group===group)).map(i=>i.id);
   const items=options.items?options.items.filter(id=>pool.includes(id)):pool;
   if(!['screen','practice'].includes(mode)||!items.length)throw Error('لا توجد مهام.');
   this.commit(d=>{const session={by:whoRuns(),id:crypto.randomUUID(),mode,group:group||null,started:new Date().toISOString(),items,results:[],helped:false,selection:[],ended:false,complete:false};if(Number.isInteger(options.day))Object.assign(session,{day:options.day,step:options.step});if(mode==='practice'&&SUPPORT.includes(options.support))session.support=options.support;d.children.find(c=>c.id===d.active).sessions.push(session);});return this.draft();
  }
  // Up to two directions the child last missed or needed help with come back first (repetition),
  // then the least-practised ones, so short daily sets still move through the whole skill.
  nextPractice(group,count){const tally=new Map(),last=new Map();
   for(const s of this.active()?.sessions||[])for(const r of s.results){if(r.outcome==='skip')continue;tally.set(r.item,(tally.get(r.item)||0)+1);last.set(r.item,r);}
   const pool=this.bank.items.filter(i=>i.phase==='practice'&&i.group===group).map((i,order)=>({id:i.id,order,n:tally.get(i.id)||0,last:last.get(i.id)}));
   const again=pool.filter(x=>x.last&&x.last.outcome!=='independent').sort((a,b)=>String(b.last.at).localeCompare(String(a.last.at))).slice(0,Math.min(2,count-1)).map(x=>x.id);
   return [...again,...pool.filter(x=>!again.includes(x.id)).sort((a,b)=>a.n-b.n||a.order-b.order).slice(0,count-again.length).map(x=>x.id)];}
  // v:2 = the suite road (review every 4 skills). A road with saved progress and no v keeps the old layout.
  // v:3 = the road of the child's own plan: its goals' skills, easiest first. It is fixed once the first step is done.
  program(){const p=this.active()?.program;
   if(p?.v===3)return {done:{...p.done},unlocked:{...p.unlocked},v:3,first:[...p.first],...(p.rounds?{rounds:p.rounds.map(r=>[...r])}:{}),...(p.extra?{extra:p.extra.map(x=>({after:x.after,groups:[...x.groups]}))}:{})};
   const plan=planRoad(this.active());if(plan&&!Object.keys(p?.done||{}).length&&!p?.rounds?.length)return {done:{},unlocked:{...p?.unlocked},v:3,first:plan};
   const fresh=!p||(!Object.keys(p.done||{}).length&&!p.rounds?.length);return {done:{...p?.done},unlocked:{...p?.unlocked},...(p?.rounds?{rounds:p.rounds.map(r=>[...r])}:{}),...((p?.v??(fresh?2:undefined))===2?{v:2}:{}),...(p?.extra?{extra:p.extra.map(x=>({after:x.after,groups:[...x.groups]}))}:{})};}
  addRepeat(after,groups){this.commit(d=>{const c=d.children.find(c=>c.id===d.active);begin(c);c.program.extra||=[];if(!c.program.extra.some(x=>x.after===after))c.program.extra.push({after,groups:[...groups]});});}
  startRound(groups){this.commit(d=>{const c=d.children.find(c=>c.id===d.active);begin(c);(c.program.rounds||=[]).push([...groups]);});}
  // The active child's intervention plan; saving returns false when it could not be stored (another tab, full storage).
  intervention(){const p=this.active()?.intervention;return p?clone(p):null;}
  saveIntervention(plan){try{this.commit(d=>{const c=d.children.find(c=>c.id===d.active);if(!c)throw Error('اختر حسابًا.');c.intervention=clone(plan);});return true;}catch{return false;}}
  mastered(child=this.active()){return mastered(child,this.bank);}
  support(group,child=this.active()){return support(child,this.bank,group);}
  markStep(day,step){this.commit(d=>{const c=d.children.find(c=>c.id===d.active);begin(c);c.program.done[day+':'+step]||=new Date().toISOString();});}
  unlockDay(day,open=true){this.commit(d=>{const c=d.children.find(c=>c.id===d.active);begin(c);if(open)c.program.unlocked[day]=true;else delete c.program.unlocked[day];});}
  recordGame(group,rounds,firstTry){this.commit(d=>{const c=d.children.find(c=>c.id===d.active);c.games||=[];c.games.push({group,at:new Date().toISOString(),rounds,firstTry,by:whoRuns()});if(c.games.length>2000)c.games.splice(0,c.games.length-2000);});}
  // Picture cards are a cue: showing them records help for the current item.
  showPictures(){this.change(s=>{s.helped=true;s.pictures=true;});}
  change(fn){this.commit(d=>{const s=d.children.find(c=>c.id===d.active).sessions.find(s=>!s.ended);if(!s)throw Error('لا توجد جلسة نشطة.');fn(s);});}
  help(){this.change(s=>{s.helped=true;});}
  selectAnswer(key){const s=this.draft(),item=this.bank.items.find(i=>i.id===s?.items[s.results.length]);if(!item||!item.options.includes(key)||s.selection.length>=item.answer.length)return null;
   this.change(s=>{s.selection.push(key);});return this.draft().selection.length===item.answer.length?this.draft().selection.every((v,i)=>v===item.answer[i]):null;
  }
  retry(){this.change(s=>{s.helped=true;s.selection=[];});}
  // Supported trial for a choice: the answer is pointed out on screen, which records help.
  hint(){this.change(s=>{s.helped=true;s.hinted=true;});}
  score(outcome){if(!['independent','help','incorrect','skip'].includes(outcome))throw Error('نتيجة غير صالحة.');this.change(s=>{
   const item=this.bank.items.find(i=>i.id===s.items[s.results.length]);
   if(item.kind!=='observe'&&outcome==='independent'&&(s.selection.length!==item.answer.length||!s.selection.every((v,i)=>v===item.answer[i])))throw Error('أكمل الاستجابة أولًا.');
   if(outcome==='independent'&&s.helped)outcome='help';
   s.results.push({item:item.id,outcome,at:new Date().toISOString()});s.helped=false;s.delivered=false;s.pictures=false;s.hinted=false;s.selection=[];
   if(s.results.length===s.items.length){s.ended=true;s.complete=true;s.finished=new Date().toISOString();}
  });}
  finish(){this.change(s=>{s.ended=true;s.complete=false;s.finished=new Date().toISOString();});}
  passes(child=this.active()){return checked(child,this.bank);}
 }
 function cleanProfile(profile={},clearing=false){const out={};
  if('gender' in profile){const g=profile.gender||null;if(g!==null&&!GENDERS.includes(g))throw Error('الجنس غير صالح.');if(g!==null||clearing)out.gender=g;}
  if('birth' in profile){const b=profile.birth||null;if(b!==null&&!validBirth(b))throw Error('تاريخ الميلاد غير صالح.');if(b!==null||clearing)out.birth=b;}
  return out;}
 // Skills with all screening directions independent in the latest completed screen.
 function checked(child,bank){const s=child?.sessions.filter(s=>s.mode==='screen'&&s.complete).at(-1);
  return new Set(bank.groups.filter(g=>g.items.filter(i=>i.phase==='screen').every(i=>s?.results.some(r=>r.item===i.id&&r.outcome==='independent'))).map(g=>g.id));}
 // A skill is mastered when 8 of its last 10 practice directions were independent, on at least two days.
 const practiceResults=(child,bank,group)=>{const ids=new Set(bank.items.filter(i=>i.group===group).map(i=>i.id));return (child?.sessions||[]).filter(s=>s.mode==='practice').flatMap(s=>s.results).filter(r=>ids.has(r.item)&&r.outcome!=='skip');};
 function mastered(child,bank){return new Set(bank.groups.filter(g=>{const last=practiceResults(child,bank,g.id).slice(-10);return last.length===10&&last.filter(r=>r.outcome==='independent').length>=8&&new Set(last.map(r=>String(r.at).slice(0,10))).size>=2;}).map(g=>g.id));}
 // Support fades with success (most-to-least prompting with a time delay), from the last five directions:
 // 'pictures' shows the picture cards with the direction, 'delay' shows them after a short wait,
 // 'none' leaves them for the adult to show. A new skill starts at 'delay': a chance alone, then help.
 const SUPPORT=['pictures','delay','none'];
 function support(child,bank,group){const last=practiceResults(child,bank,group).slice(-5);if(last.length<3)return 'delay';
  const alone=last.filter(r=>r.outcome==='independent').length,helped=last.filter(r=>r.outcome==='help').length;
  return alone>=3?'none':alone+helped>=3?'delay':'pictures';}
 // Age in whole months on a given day, or null without a birth date.
 function ageMonths(birth,on=new Date()){if(!birth)return null;const [y,m,d]=birth.split('-').map(Number);let months=(on.getFullYear()-y)*12+on.getMonth()+1-m;if(on.getDate()<d)months--;return Math.max(0,months);}
 // One child's figures for the comparison table. Rates are independent / assessed (skips excluded).
 function summary(child,bank,on=new Date()){
  const rate=list=>{const assessed=list.filter(r=>r.outcome!=='skip');return assessed.length?assessed.filter(r=>r.outcome==='independent').length/assessed.length:null;};
  const screen=child.sessions.filter(s=>s.mode==='screen'&&s.complete).at(-1),practice=child.sessions.filter(s=>s.mode==='practice').flatMap(s=>s.results);
  const times=[...child.sessions.flatMap(s=>[s.started,s.finished,...s.results.map(r=>r.at)]),...(child.games||[]).map(g=>g.at)].filter(Boolean).sort();
  return {age:ageMonths(child.birth,on),gender:child.gender||null,screened:!!screen,checked:checked(child,bank).size,screenRate:screen?rate(screen.results):null,practiceRate:rate(practice),practiced:practice.filter(r=>r.outcome!=='skip').length,games:(child.games||[]).length,last:times.at(-1)||null};
 }
 function counts(results=[]){return results.reduce((a,r)=>{a[r.outcome]++;return a;},{independent:0,help:0,incorrect:0,skip:0});}
 const api={Store,KEY,counts,validate,summary,ageMonths,mastered,support,SUPPORT,GENDERS,LEVELS,levelOf,isRetired:retired};if(typeof module!=='undefined')module.exports=api;else root.FollowModel=api;
})(globalThis);
