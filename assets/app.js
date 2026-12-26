(()=>{
 'use strict';
 const B=FollowBank,M=FollowModel,PR=FollowProgram,PIC=FollowPictures,GB=FollowGameBank,$=s=>document.querySelector(s),app=$('#app');
 const paths={unlock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 7.6-1.8M12 14v3"/>',home:'<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3Z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>',chart:'<path d="M4 3v18h18M8 16v-5m5 5V6m5 10V9"/>',check:'<path d="m5 12 4 4L20 5"/>',cross:'<path d="m6 6 12 12M18 6 6 18"/>',help:'<path d="M8 9V5a2 2 0 0 1 4 0v7-3a2 2 0 0 1 4 0v4-2a2 2 0 0 1 4 0v6c0 6-11 6-13 1l-4-6a2 2 0 0 1 3-2l2 2Z"/>',skip:'<path d="m5 5 10 7L5 19ZM19 5v14"/>',play:'<path d="m8 4 13 8-13 8Z"/>',ear:'<path d="M6 10C6-1 22 0 20 10c-1 5-6 4-6 9-1 5-7 3-7 0m3-9c0-6 7-5 6 0-1 3-3 2-3 5"/>',screen:'<path d="M9 4h11v18H4V4h5m0-2h6v4H9ZM8 11l1 1 2-3m3 2h3M8 17l1 1 2-3m3 2h3"/>',flag:'<path d="M5 22V3c5-4 9 4 16 0v12c-7 4-11-4-16 0"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M3 17v5h18v-5"/>',upload:'<path d="M12 17V5m-5 5 5-5 5 5M3 17v5h18v-5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',back:'<path d="M5 12h15m-6-6 6 6-6 6"/>',repeat:'<path d="M4 8a9 9 0 1 1-1 9M4 2v6h6"/>',print:'<path d="M6 8V2h12v6M6 18H2V8h20v10h-4M6 14h12v8H6Z"/>',save:'<path d="M4 2h14l4 4v16H2V2Zm3 0v7h10V2M7 22v-8h10v8"/>',book:'<path d="M12 5C8 1 2 3 2 3v17s6-2 10 2c4-4 10-2 10-2V3s-6-2-10 2Zm0 0v17"/>',
  star:'<path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9Z"/>',road:'<path d="M9 3c-6 4 6 6 0 9s6 6 0 9M15 3c6 4-6 6 0 9s-6 6 0 9"/>',game:'<rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7 10v5m-2.5-2.5h5M16 11h.01M18 14h.01"/>',picture:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',moon:'<path d="M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',key:'<circle cx="8" cy="15" r="5"/><path d="m12 11 9-9m-4 4 3 3m-6 0 2 2"/>',table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 9v11"/>',plan:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4M8.5 10.5l1.8 1.8 3.2-3.3M8.5 16.5h7"/>'};
 const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.play}</svg>`;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const date=x=>{const d=new Date(x);return Number.isFinite(+d)?`${d.toLocaleDateString('en-GB')} · ${d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}`:'';};
 const shortDate=x=>{const d=new Date(x);return Number.isFinite(+d)?d.toLocaleDateString('en-GB'):'';};
 const num=n=>String(Number(n));
 const family=()=>!!window.SuiteChild?.family,W=text=>window.FollowWording?FollowWording.say(text):text;
 const label=group=>B.groups.find(g=>g.id===group)?.label||'';
 const celebrated=new Set();let supportTimer=null,store,view='home',reportId=null,audio=null,toastTimer,dayView=0,gameCtx=null,gameHandle=null;
 function alert(message){$('#status').textContent=message;$('#status').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('#status').hidden=true;},9000);}
 function run(fn){try{return fn();}catch(e){alert(e.message||'تعذّر حفظ التقدم.');return null;}}
 function button(name,text,fn,cls=''){const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',text);b.title=text;b.innerHTML=icon(name);b.onclick=fn;return b;}
 function stop(){clearTimeout(supportTimer);if(audio){audio.pause();audio=null;}gameHandle?.stop();gameHandle=null;}
 function showModal(title,html,actions=[]){$('#modal-title').textContent=title;$('#modal-body').innerHTML=html;const row=document.createElement('div');row.className='dialog-actions';for(const [text,fn]of actions){const b=document.createElement('button');b.className='primary';b.textContent=text;b.onclick=()=>{$('#modal').close();fn();};row.append(b);}$('#modal-body').append(row);$('#modal').showModal();}
 document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
 // Header keeps account, guide and offline download; the bottom bar moves between screens.
 function toolbar(){const t=$('#toolbar');t.replaceChildren();const lock=button(therapist?'unlock':'lock',therapist?'وضع المعالج مفتوح · اضغط للقفل':'وضع المعالج مقفل · اضغط وأدخل الرمز',therapistToggle,'lock-switch');lock.setAttribute('aria-pressed',String(therapist));const user=button('user','حسابات الأطفال',profiles);const chip=store?.active()&&window.SuiteAccounts?.avatarFor(store.active());if(chip){const holder=document.createElement('span');holder.className='suite-account-chip';holder.append(chip);user.querySelector('svg').replaceWith(holder);}const plan=therapist&&store?.active()?button('plan','خطة التدخل',()=>window.InterventionPlan?.open(),'plan-open'):null;if(plan)plan.dataset.openPlan='';// 2026-12-01: the footer is on home only, so other screens get a home button in the header.
  if(view!=='home')t.append(button('home','الرئيسية',()=>go('home'),'header-home'));
  t.append(lock,...(plan?[plan]:[]),user,button('info','دليل الأهل',guide),button('download','تنزيل للاستخدام دون إنترنت',()=>window.FollowOffline?.open()));tabbar();}
 function tabbar(){const bar=$('#tabbar'),draft=store?.active()&&store.draft(),here={home:'home',road:'road',day:'road',games:'games',game:'games',practice:'practice',task:'screen',report:'report',compare:'report'}[view];
  const item=(id,name,text,fn)=>{const b=button(name,text,fn,'tab');b.insertAdjacentHTML('beforeend',`<span>${text}</span>`);if(id===here)b.setAttribute('aria-current','page');bar.append(b);return b;};
  bar.replaceChildren();
  item('home','home','الرئيسية',()=>go('home'));item('road','road','الطريق',()=>needAccount(()=>go('road')));item('games','game','الألعاب',()=>needAccount(()=>go('games')));item('practice','ear','التدريب',()=>needAccount(()=>go('practice')));
  item('screen',draft?'play':'screen',draft?'متابعة الجلسة':'الفرز',()=>needAccount(()=>{if(store.draft())go('task');else confirmStart('screen');}));
  item('report','chart','التقرير',()=>needAccount(()=>{reportId=null;go('report');}));
 }
 function needAccount(fn){if(store.active())fn();else profiles();}
 function go(next){stop();view=next;render();app.focus({preventScroll:true});app.scrollTop=0;window.scrollTo(0,0);}
 function render(){document.body.dataset.view=view;toolbar();if(view==='compare'){compare();return;}if(!store.active()){home();return;}({task,practice,report,road,day,games,game}[view]||home)();}

 // ---------- Therapist mode ----------
 // A therapist can open every day and step on this device with the code 013. It stays on until turned off.
 const THERAPIST_KEY='follow-direction-therapist-v1',THERAPIST_CODE='013';
 let therapist=false;try{therapist=['on','1'].includes(localStorage.getItem(THERAPIST_KEY));}catch{}
 const lockOf=(program,d)=>therapist?null:PR.lockReason(program,d);
 function setTherapist(on){therapist=on;try{if(on)localStorage.setItem(THERAPIST_KEY,'on');else localStorage.removeItem(THERAPIST_KEY);}catch{}render();alert(on?'وضع المعالج مفعّل: كل الأيام والخطوات وخطة التدخل مفتوحة.':'أُوقف وضع المعالج.');}
 function therapistToggle(){
  if(therapist){setTherapist(false);return;}
  $('#modal-title').textContent='وضع المعالج';
  $('#modal-body').innerHTML='<form id="therapist-form"><p>أدخل رمز المعالج لفتح كل الأيام والخطوات على هذا الجهاز.</p><label for="therapist-code">الرمز</label><input id="therapist-code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" required><p class="form-error" role="alert"></p><div class="dialog-actions"><button type="submit" class="primary">فتح الكل</button></div></form>';
  $('#therapist-form').onsubmit=e=>{e.preventDefault();if($('#therapist-code').value.trim()===THERAPIST_CODE){$('#modal').close();setTherapist(true);}else{$('#therapist-form [role=alert]').textContent='الرمز غير صحيح.';$('#therapist-code').select();}};
  $('#modal').showModal();$('#therapist-code').focus();
 }

 // ---------- Dashboard ----------
 // When a round ends, the next one repeats every skill not yet mastered. With all mastered, the road is done.
 function ensureRound(){if(store.active())run(()=>window.PlanAuto?.run());const program=store.program();let next=PR.nextRound(program,store.mastered());
  // 2026-12-26: a road made of the plan goes on with the goals not achieved yet (the plan adds the next ones by itself).
  if(next&&program.v===3&&store.intervention()?.goals?.length){const goals=PR.inOrder(window.InterventionGoals.skillsOf(store.intervention()));next=goals.length?goals:[];}
  if(next?.length)run(()=>store.startRound(next));return next?.length===0;}
 function today(){const allMastered=ensureRound(),program=store.program(),day=PR.currentDay(program),lock=lockOf(program,day),finished=allMastered&&PR.roundDone(program);return {program,day,lock,finished,next:PR.nextStep(program,day)};}
 // Day numbers restart in each round: {round, n, of}.
 function dayNo(program,d){const round=PR.roundOf(program,d),[first,end]=PR.roundRange(program,round);return {round,n:d-first+1,of:end-first};}
 const dayTitle=(program,d)=>{const x=dayNo(program,d);return `${x.round>1?`الجولة ${num(x.round)} · `:''}اليوم ${num(x.n)}`;};
 const stepTitle=s=>s.type==='game'?GB.byGroup(s.group).title:`تدريب · ${label(s.group)}`;
 const stepIcon=s=>s.type==='game'?'game':'ear';
 function dayName(program,day){const k=PR.kind(program,day),d=PR.days(program)[day];if(k==='repeat')return 'نعيد · '+d.groups.map(label).join('، ');const f=PR.focus(program,day);return k==='review'||!f?'يوم المراجعة':label(f);}
 // 2026-12-01: after a review day, every skill whose game there was under 80% first try comes back as a «نعيد» day.
 function reviewMissed(d){const program=store.program(),day=PR.days(program)[d];if(!(program.v>=2)||day?.kind!=='review')return;
  const started=Math.min(...day.steps.map((_,i)=>Date.parse(program.done[d+':'+i])).filter(Number.isFinite)),games=store.active()?.games||[];
  const missed=[...new Set(day.steps.map(s=>s.group))].filter(g=>{const last=games.filter(x=>x.group===g&&Date.parse(x.at)>=started-6e5).at(-1);return !last||last.firstTry/Math.max(1,last.rounds)<.8;});
  if(missed.length)run(()=>store.addRepeat(d,missed));}
 // The dashboard: greeting and today's workout. Moving between screens is the bottom bar's job.
 function home(){const child=store.active(),draft=child&&store.draft();
  app.innerHTML=`<section class="hero dash-hero"><img src="assets/logo.webp" alt="" width="164" height="164"><div><h1>اتبع التعليمات</h1><p>${child?'مرحبًا، '+esc(child.name):'Follow Direction'}</p></div></section><div class="today-slot"></div>`;
  if(child)todayCard(app.querySelector('.today-slot'),draft);
  else{const b=document.createElement('button');b.type='button';b.className='primary big start';b.textContent='اختر حساب الطفل للبدء';b.onclick=profiles;app.querySelector('.today-slot').append(b);}
  window.FollowMessage?.mount(app.querySelector('.today-slot'));
 }
 function todayCard(host,draft){const t=today(),x=dayNo(t.program,t.day),[first,end]=PR.roundRange(t.program,x.round),inRound=Array.from({length:end-first},(_,i)=>first+i),done=inRound.filter(d=>PR.isDayDone(t.program,d)).length;
  const section=document.createElement('section');section.className='card today';
  const head=`<div class="today-head"><span class="day-badge">${t.finished?icon('star'):num(t.day+1)}</span><div><p class="muted">${t.finished?'أتقن الطفل كل المهارات':`${x.round>1?`الجولة ${num(x.round)} · `:''}تمرين اليوم ${num(x.n)} من ${num(x.of)}`}</p><h2>${esc(t.finished?'أحسنت! يمكنك اللعب متى شئت':dayName(t.program,t.day))}</h2></div><div class="mini-road" role="img" aria-label="أيام مكتملة: ${done} من ${inRound.length}">${inRound.map(d=>`<i class="${PR.isDayDone(t.program,d)?'done':d===t.day?'now':''}"></i>`).join('')}</div></div>`;
  if(t.finished){section.innerHTML=head;host.append(section);return;}
  if(t.lock==='tomorrow'){section.innerHTML=head+`<p class="rest">${icon('moon')}<span>أحسنت اليوم! التمرين التالي يُفتح غدًا. يمكنك اللعب بالألعاب الآن.</span></p>`;host.append(section);return;}
  section.innerHTML=head+`<ol class="today-steps">${PR.days(t.program)[t.day].steps.map((s,i)=>`<li class="${PR.isStepDone(t.program.done,t.day,i)?'done':i===t.next?'now':''}"><span class="step-art">${stepArt(s)}</span><span>${esc(stepTitle(s))}</span>${PR.isStepDone(t.program.done,t.day,i)?`<i class="step-done">${icon('check')}</i>`:''}</li>`).join('')}</ol>`;
  const start=document.createElement('button');start.type='button';start.className='primary big start';start.textContent=t.next>0?'تابع تمرين اليوم':'ابدأ تمرين اليوم';start.onclick=()=>runStep(t.day,t.next);section.append(start);host.append(section);
 }
 function confirmStart(mode,group){if(store.draft()){showModal('جلسة محفوظة','<p>تابع الجلسة الحالية أو أنهها قبل بدء جلسة جديدة.</p>',[['متابعة',()=>go('task')],['إنهاء الجلسة',endSession]]);return;}
  if(mode==='screen')showModal('الفرز','<p>33 مهمة قصيرة. يمكنك التوقف والمتابعة لاحقًا. لا تستخدم نموذجًا أو تلميحًا أو بطاقات مصوّرة عند تسجيل الاستجابة المستقلة.</p>',[['ابدأ',()=>start(mode,group)]]);
  else if(store.passes().has(group))showModal('تم التحقق في الفرز','<p>هذه المهارة محددة للتجاوز. هل تريد إعادة تدريبها؟</p>',[['تدريبها',()=>start(mode,group)]]);else start(mode,group);
 }
 function start(mode,group,options={}){if(mode==='practice'&&group&&!options.support)options={...options,support:store.support(group)};if(run(()=>store.start(mode,group,options)))go('task');}

 // ---------- Road and days ----------
 function runStep(day,i,afterBreak=false){const s=PR.days(store.program())[day]?.steps[i];if(!s)return;
  if(i>0&&!afterBreak&&window.VocInterlude&&!store.draft()){window.VocInterlude.show(()=>runStep(day,i,true));return;}
  if(i===0)window.pickGlowColour?.();
  if(s.type==='game'){gameCtx={group:s.group,day,step:i};go('game');return;}
  if(store.draft()){showModal('جلسة محفوظة','<p>تابع الجلسة الحالية أو أنهها قبل بدء تدريب اليوم.</p>',[['متابعة',()=>go('task')],['إنهاء الجلسة',endSession]]);return;}
  start('practice',s.group,{items:store.nextPractice(s.group,store.amount().practice),day,step:i});
 }
 function openDay(d){const program=store.program(),lock=lockOf(program,d);
  if(lock==='earlier'){showModal(dayTitle(program,d),'<p>أكمل الأيام السابقة أولًا.</p>',[['فتح اليوم (للأهل)',()=>adultOpen(d)]]);return;}
  if(lock==='tomorrow'){showModal(dayTitle(program,d),'<p>يُفتح يوم جديد كل يوم. عُد غدًا، أو افتحه الآن بإذن الأهل.</p>',[['فتح اليوم (للأهل)',()=>adultOpen(d)]]);return;}
  dayView=d;go('day');
 }
 async function adultOpen(d){if(!(await ChildAccountGate.request()))return;if(run(()=>store.unlockDay(d))!==null){dayView=d;go('day');}}
 // Stations on a winding road that always fits the screen, read right to left; each row turns back under the
 // one above. Every station shows the picture of its skill; a finished one gets a star.
 // Trees, a house and flowers stand in the free places, away from the stations and the road between them.
 function scenery(points,w,h,dot){const taken=points.map(([x,y])=>[x,y,dot*.95]);points.forEach(([x,y],i)=>{if(i){const [a,b]=points[i-1];for(const t of [.25,.5,.75])taken.push([a+(x-a)*t,b+(y-b)*t,26]);if(Math.abs(y-b)>h*.15){const side=(a+x)/2>w/2?1:-1;taken.push([(a+x)/2+side*w*.12,(b+y)/2,40]);}}});
  const out=[];for(const [name,size,top]of [['house',76,.12],['tree',74,.3],['pond',78,.45],['tree',68,.5],['flower',40,.2],['flower',38,.6]]){let best=null;
   for(let gx=1;gx<16;gx++)for(let gy=1;gy<22;gy++){const x=gx*w/16,y=gy*h/22,r=size/2;if(x<r+4||x>w-r-4||y<Math.max(r+4,h*top)||y>h-r-6)continue;const free=Math.min(...taken.map(([a,b,q])=>Math.hypot(a-x,b-y)-q-r));if(free>4&&(!best||free>best[0]))best=[free,x,y];}
   if(best){out.push([name,best[1],best[2],size]);taken.push([best[1],best[2],size/2+14]);}}return out;}
 function road(){ensureRound();const program=store.program(),current=PR.currentDay(program),child=store.active(),round=PR.roundOf(program,current),[first,end]=PR.roundRange(program,round),list=Array.from({length:end-first},(_,i)=>first+i);
  const doneHere=list.filter(d=>PR.isDayDone(program,d)).length,mastered=store.mastered().size;
  app.innerHTML=`<div class="section-heading"><h1>الطريق${round>1?` · الجولة ${num(round)}`:''}</h1><p class="road-count" role="img" aria-label="${num(doneHere)} من ${num(list.length)} أيام مكتملة">${icon('star')}<b>${num(doneHere)} / ${num(list.length)}</b></p></div>${therapist?`<p class="muted road-note">أتقن ${num(mastered)} من ${num(B.groups.length)} مهارات · وضع المعالج: كل الأيام مفتوحة</p>`:''}<div class="road" role="group" aria-label="أيام الطريق"></div>`;
  const host=app.querySelector('.road'),w=host.clientWidth||600,h=host.clientHeight||600,wide=w>=560,cols=wide?(list.length>16?5:list.length<=6?3:4):list.length<=8?2:3,rows=Math.ceil(list.length/cols),cw=w/cols,ch=h/rows;
  const points=list.map((_,d)=>{const r=Math.floor(d/cols),c=d%cols,fromRight=r%2?cols-1-c:c;return [w-(fromRight+.5)*cw,(r+.5)*ch+(c%2?ch*.09:-ch*.05)];});
  host.style.setProperty('--dot',Math.round(Math.max(44,Math.min(104,ch*.56,cw*.58)))+'px');
  const path=points.map(([x,y],i)=>{if(!i)return `M${x} ${y}`;const [px,py]=points[i-1],same=Math.floor(i/cols)===Math.floor((i-1)/cols);if(same){const m=(px+x)/2;return `C${m} ${py} ${m} ${y} ${x} ${y}`;}const out=(Math.floor(i/cols)%2?-1:1)*Math.min(cw*.5,80);return `C${px+out} ${py} ${x+out} ${y} ${x} ${y}`;}).join(' ');
  host.innerHTML=`<svg class="road-land" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30Q28 18 55 29T100 24V100H0Z" fill="#dff1e4"/><path d="M0 58Q30 45 62 58T100 52V100H0Z" fill="#cfe9d6"/><path d="M0 84Q35 73 66 84T100 79V100H0Z" fill="#bfe0c8"/></svg>${scenery(points,w,h,parseFloat(host.style.getPropertyValue('--dot'))).map(([name,x,y,size])=>`<img class="road-thing" src="assets/images/${name}.webp" alt="" style="left:${100*x/w}%;top:${100*y/h}%;width:${size}px">`).join('')}<svg class="road-line" viewBox="0 0 ${w} ${h}" aria-hidden="true"><g><path d="${path}"/></g><g class="road-dash"><path d="${path}"/></g></svg>`;
  list.forEach((d,k)=>{const done=PR.isDayDone(program,d),lock=lockOf(program,d),kind=PR.kind(program,d),focus=PR.focus(program,d),[x,y]=points[k];
   const b=document.createElement('button');b.type='button';b.className='station'+(done?' done':'')+(d===current?' now':'')+(lock?' locked':'')+' kind-'+kind;
   b.setAttribute('aria-label',`اليوم ${k+1}: ${dayName(program,d)}${done?'، مكتمل':lock?'، مقفل':d===current?'، اليوم الحالي':''}`);b.style.left=100*x/w+'%';b.style.top=100*y/h+'%';b.style.width=Math.min(cw-6,150)+'px';
   b.innerHTML=`<span class="dot">${kind==='review'||!focus?icon('star'):skillArt(focus)}<i class="n">${done?icon('star'):lock?icon('lock'):num(k+1)}</i></span><span class="station-label">${esc(dayName(program,d))}</span>`;b.onclick=()=>openDay(d);host.append(b);
   if(d===current&&child){const pin=document.createElement('span');pin.className='pin';pin.setAttribute('aria-hidden','true');const avatar=SuiteAccounts.badge?.(child);if(avatar)pin.append(avatar);b.querySelector('.dot').append(pin);}
  });
 }
 function day(){const program=store.program(),d=dayView,next=PR.nextStep(program,d),lock=lockOf(program,d);
  app.innerHTML=`<div class="section-heading"><h1>${dayTitle(program,d)}</h1></div><p class="muted day-sub">${esc(dayName(program,d))}</p><div class="day-steps"></div>`;
  const host=app.querySelector('.day-steps');
  PR.days(program)[d].steps.forEach((s,i)=>{const done=PR.isStepDone(program.done,d,i),open=therapist||(!lock&&(done||i===next));
   const b=button(done?'check':'play',`${stepTitle(s)}${done?'، مكتمل':open?'':'، بعد الخطوة السابقة'}`,()=>runStep(d,i),'day-step'+(done?' done':'')+(i===next?' now':''));b.disabled=!open;
   b.insertAdjacentHTML('afterbegin',`<span class="step-art">${stepArt(s)}</span>`);b.insertAdjacentHTML('beforeend',`<span><b>${esc(stepTitle(s))}</b><small>${s.type==='game'?(s.warmup?'لعبة تسخين':'لعبة اليوم'):`${num(store.amount().practice)==='2'?'تعليمتان قصيرتان':num(store.amount().practice)+' تعليمات قصيرة'}`}</small></span>`);host.append(b);});
  if(program.unlocked[d]&&!PR.days(program)[d].steps.some((_,i)=>PR.isStepDone(program.done,d,i))){const relock=button('lock','إقفال هذا اليوم مرة أخرى',()=>run(()=>{store.unlockDay(d,false);go('road');}),'ghost');relock.textContent='إقفال هذا اليوم مرة أخرى';app.append(relock);}
 }

 // ---------- Games ----------
 // One clear picture for each skill, made of its own cards.
 const SKILL_ART={one:()=>PIC.touch('أنفك'),two:()=>PIC.nest(PIC.touch('أنفك'),50,22,54)+PIC.nest(PIC.BODY.raise,-4,22,54),objects:()=>PIC.nest(PIC.art('ball'),4,8,46)+PIC.nest(PIC.art('cat'),48,6,48)+PIC.nest(PIC.art('apple'),28,50,46),attributes:()=>'<circle cx="34" cy="44" r="28" fill="#e0675c" stroke="none"/><rect x="62" y="58" width="26" height="26" rx="4" fill="#5f9fd1" stroke="none"/>',quantity:()=>PIC.nest(PIC.art('apple'),28,2,44)+PIC.nest(PIC.art('apple'),3,48,44)+PIC.nest(PIC.art('apple'),53,48,44),function:()=>PIC.nest(PIC.art('toothbrush'),2,6,52)+PIC.nest(PIC.art('comb'),46,42,52),space:()=>PIC.nest(PIC.layers('box')[0],8,20,84)+PIC.nest(PIC.art('ball'),30,24,40)+PIC.nest(PIC.layers('box')[1],8,20,84),order:()=>PIC.nest(PIC.art('cup'),52,28,46)+PIC.nest(PIC.art('ball'),2,28,42),play:()=>PIC.nest(PIC.art('chair'),36,12,72)+PIC.nest(PIC.art('bear'),0,40,54),condition:()=>PIC.nest(PIC.art('ball','red'),2,4,44)+PIC.nest(PIC.art('ball','blue'),54,4,44)+PIC.nest(PIC.BODY.clap,0,48,50)+PIC.nest(PIC.BODY.wave,50,48,50),three:()=>PIC.nest(PIC.touch('أنفك'),26,0,48)+PIC.nest(PIC.BODY.clap,0,46,52)+PIC.nest(PIC.BODY.wave,50,46,52)};
 const skillArt=group=>`<svg class="skill-art" viewBox="0 0 100 100" aria-hidden="true">${SKILL_ART[group]()}</svg>`;
 const stepArt=s=>s.type==='game'?gameArt(GB.byGroup(s.group).type):skillArt(s.group);
 function games(){app.innerHTML='<div class="section-heading"><h1>الألعاب</h1></div><div class="game-grid"></div>';const grid=app.querySelector('.game-grid'),played=store.active().games||[];
  for(const g of GB.games){const count=played.filter(p=>p.group===g.group).length,b=button('game',`${g.title} · ${label(g.group)}`,()=>{gameCtx={group:g.group};go('game');},'game-card');
   b.innerHTML=`${gameArt(g.type)}<b>${esc(g.title)}</b><small>${esc(label(g.group))}</small>${count?`<span class="plays" aria-hidden="true">${icon('star')}${num(count)}</span>`:''}`;grid.append(b);}
 }
 function gameArt(type){const a=(k,c)=>PIC.art(k,c),n=PIC.nest,G=FollowGames.art,[boxBack,boxFront]=PIC.layers('box');
  const balloon=(color,x,y,w)=>n(PIC.img('balloon-'+color),x,y,w);
  const body={bear:n(a('bear'),2,2,96),find:n(a('ball'),4,44,42)+n(a('cup'),52,40,44)+n(a('car'),24,6,46),balloons:balloon('red',-10,2,86)+balloon('blue',36,14,70),feed:n(a('plate'),2,22,96)+n(a('apple'),14,18,40)+n(a('apple'),46,18,40),need:n(a('bear'),2,22,56)+n(a('cup'),56,40,40),place:n(boxBack,6,14,88)+n(a('ball'),29,16,42)+n(boxFront,6,14,88),train:n(G.ENGINE,6,10,84),playroom:n(a('chair'),44,26,54)+n(a('cat'),2,40,48),signal:'<rect x="34" y="6" width="32" height="80" rx="13" fill="#5c7285"/><circle cx="50" cy="28" r="10" fill="#e57b6e"/><circle cx="50" cy="62" r="10" fill="#6fb391"/><path d="M50 86v10"/>',trip:'<path d="M18 82C34 44 66 72 84 24" stroke-dasharray="5 6"/>'+n(G.PLACES.house,0,52,42)+n(G.PLACES.tree,58,0,42)}[type];return `<svg class="game-art" viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;}
 function game(){const ctx=gameCtx;if(!ctx){go('games');return;}
  const back=()=>{if(Number.isInteger(ctx.day))celebrate(ctx.day);else go('games');};
  gameHandle=FollowGames.play({host:app,group:ctx.group,icon,media:window.FollowMedia||[],words:W,clip:n=>FollowWording.clip(n),label:alert,count:store.amount().game,
   onFinish:({rounds,firstTry})=>run(()=>{store.recordGame(ctx.group,rounds,firstTry);if(Number.isInteger(ctx.day))store.markStep(ctx.day,ctx.step);}),onExit:back});
 }

 // ---------- Practice and tasks ----------
 function practice(){const passed=store.passes();app.innerHTML='<div class="section-heading"><h1>التدريب</h1></div><div class="skills"></div>';const grid=app.querySelector('.skills');for(const g of B.groups){const done=passed.has(g.id),b=button(done?'check':'ear',`${g.label}${done?'، تم التحقق في الفرز، إعادة التدريب':''}`,()=>confirmStart('practice',g.id),`skill${done?' passed':''}`);if(done)b.querySelector('svg').classList.add('check');else b.replaceChildren();b.insertAdjacentHTML('beforeend',`${skillArt(g.id)}<span>${esc(g.label)}</span>`);grid.append(b);}}
 function objectArt(key){const o=B.objects[key];if(o)return `<svg viewBox="0 0 100 100" aria-hidden="true">${o.drawing}</svg>`;
  if(key.startsWith('count-')){const [,number,object]=key.split('-'),n=Number(number);
   // One in the middle, two side by side, three in a triangle: every object keeps the same big size.
   const spots=[[[26,26]],[[1,26],[51,26]],[[26,2],[1,50],[51,50]]][n-1],picture=object&&B.objects[object]?B.objects[object].drawing:PIC.art('ball');
   return `<svg viewBox="0 0 100 100" aria-hidden="true">${spots.map(([x,y])=>PIC.nest(picture,x,y,48)).join('')}</svg>`;
  }
  const tokens=key.split('-'),color=({red:'#e2483d',blue:'#3f8fd6',yellow:'#ffd030',green:'#3fae68'})[tokens[0]]||'#3fae68',size=tokens.includes('small')?18:33;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${key.endsWith('circle')?`<circle cx="50" cy="50" r="${size}" fill="${color}"/>`:`<rect x="${50-size}" y="${50-size}" width="${size*2}" height="${size*2}" rx="4" fill="${color}"/>`}</svg>`;
 }
 function objectLabel(key){if(B.objects[key])return B.objects[key].label;
  if(key.startsWith('count-')&&key.split('-')[2]){const [,n,object]=key.split('-');return `${B.objects[object]?.label||object}، العدد ${n}`;}
  if(/-(circle|square)$/.test(key)){const tokens=key.split('-'),circle=tokens.at(-1)==='circle',color=({red:['حمراء','أحمر'],blue:['زرقاء','أزرق'],yellow:['صفراء','أصفر'],green:['خضراء','أخضر']})[tokens[0]]?.[circle?0:1],size=tokens.includes('small')?(circle?'صغيرة':'صغير'):tokens.includes('large')?(circle?'كبيرة':'كبير'):'';return [circle?'دائرة':'مربع',color,size].filter(Boolean).join(' ');}
  const names={'count-1':'كرة واحدة','count-2':'كرتان','count-3':'ثلاث كرات','red-circle':'دائرة حمراء','blue-circle':'دائرة زرقاء','yellow-circle':'دائرة صفراء','red-square':'مربع أحمر','blue-square':'مربع أزرق','yellow-square':'مربع أصفر','small-circle':'دائرة صغيرة','large-circle':'دائرة كبيرة','small-square':'مربع صغير','large-square':'مربع كبير'};return names[key]||key;}
 // Numbered picture cards, first step on the right; "if" directions show each branch as a row.
 function pictureStrip(item){const d=PIC.describe(item.prompt),card=(c,n)=>`<figure class="pic-card">${n?`<span class="pic-n">${num(n)}</span>`:''}${c.svg}<figcaption>${esc(W(c.text))}</figcaption></figure>`;
  if(d.type==='steps')return `<div class="pictures" style="--n:${d.steps.length}" aria-label="بطاقات مصوّرة">${d.steps.map((s,i)=>card(s,d.steps.length>1?i+1:0)).join(`<span class="pic-then" aria-hidden="true">${icon('back')}</span>`)}</div>`;
  return `<div class="pictures branches" aria-label="بطاقات مصوّرة">${d.branches.map(b=>`<div class="branch">${card(b.when)}<span class="pic-then" aria-hidden="true">${icon('back')}</span>${card(b.then)}</div>`).join('')}</div>`;}
 // Practice support fades with success: cards (or the answer pointed out) at once, after a wait, or only on request.
 const SUPPORT_DELAY=5000,SUPPORT_TEXT={pictures:'الدعم: مساعدة مصوّرة فورًا',delay:'الدعم: مساعدة مصوّرة بعد 5 ثوانٍ',none:'الدعم: التعليمات المنطوقة فقط'};
 function supportStep(s,item,choice){clearTimeout(supportTimer);if(s.mode!=='practice'||!s.support||s.support==='none')return false;
  const given=choice?s.hinted:s.pictures;if(given||choice&&s.selection.length)return false;
  const give=()=>run(()=>choice?store.hint():store.showPictures());
  if(s.support==='pictures'){give();return true;}
  const at=s.results.length;supportTimer=setTimeout(()=>{const now=store.draft();if(view==='task'&&now?.id===s.id&&now.results.length===at&&!now.selection.length&&!(choice?now.hinted:now.pictures)&&give()!==null)task();},SUPPORT_DELAY);return false;}
 function task(){let s=store.draft();if(!s){reportId=store.active().sessions.at(-1)?.id;view='report';report();return;}const item=B.items.find(i=>i.id===s.items[s.results.length]),g=B.groups.find(g=>g.id===item.group),choice=item.kind!=='observe';
  if(supportStep(s,item,choice))s=store.draft();
  const where=Number.isInteger(s.day)?`${dayTitle(store.program(),s.day)} · ${esc(g.label)}`:`${s.mode==='screen'?'الفرز':'التدريب'} · ${esc(g.label)}`;
  app.innerHTML=`<section class="card task"><div class="task-top"><p>${where}</p><span>${s.results.length+1} / ${s.items.length}</span></div><progress class="task-progress" value="${s.results.length}" max="${s.items.length}" aria-label="تقدم الجلسة"></progress><h2>${esc(W(item.prompt))}</h2>${!choice&&s.pictures?pictureStrip(item):''}<div class="${choice?'options':'observe-art'}">${choice||s.pictures?'':listener()}</div><div class="result-mark" role="status"></div><div class="task-controls"></div><p class="help-state">${s.pictures?'عُرضت بطاقات مصوّرة: تُسجَّل مساعدة':s.hinted?'أُشير إلى الجواب: تُسجَّل مساعدة':s.helped?'تم تسجيل تكرار أو مساعدة':''}${s.mode==='practice'&&s.support?`<small class="support-level">${SUPPORT_TEXT[s.support]}</small>`:''}</p><div class="ratings" aria-label="تسجيل استجابة الطفل"></div></section>`;
  const controls=app.querySelector('.task-controls'),ratings=app.querySelector('.ratings');
  controls.append(button('play','تشغيل التعليمات',()=>play(item)),button('repeat','تكرار أو إعادة المحاولة (مساعدة)',()=>{if(run(()=>store.retry())!==null)task();}));
  if(!choice&&!s.pictures)controls.append(button('picture','عرض بطاقات مصوّرة (مساعدة)',()=>{if(run(()=>store.showPictures())!==null)task();}));
  controls.append(button('book','تجهيز المهمة',()=>showModal('تجهيز المهمة',`<p>${esc(item.setup||(choice?'اعرض الخيارات واقرأ التعليمات دون الإشارة إلى الجواب.':'نفّذ أمام الطفل فقط في التدريب؛ سجّل أي نموذج أو تكييف كمساعدة.'))}</p>`)),button('flag','إنهاء الجلسة',endSession));
  if(choice){const options=app.querySelector('.options');options.style.setProperty('--n',item.options.length);for(const key of item.options){const b=document.createElement('button');b.className='option'+(s.selection.includes(key)?' selected':'')+(s.hinted&&item.answer.includes(key)?' hint':'');b.setAttribute('aria-label',objectLabel(key));b.innerHTML=objectArt(key);const indexes=s.selection.map((v,i)=>v===key?i+1:0).filter(Boolean);if(indexes.length)b.insertAdjacentHTML('beforeend',`<span class="step">${indexes.join('،')}</span>`);b.disabled=s.selection.length>=item.answer.length;b.onclick=()=>{run(()=>{store.selectAnswer(key);task();});};options.append(b);}
   if(s.selection.length===item.answer.length){const correct=s.selection.every((v,i)=>v===item.answer[i]);const mark=app.querySelector('.result-mark');mark.dataset.correct=correct;mark.innerHTML=icon(correct?'check':'cross');mark.setAttribute('aria-label',correct?'استجابة مطابقة':'استجابة غير مطابقة');
    // Incorrect first choices remain incorrect even after retry. Retry marks help.
    const score=correct?(s.helped?'help':'independent'):'incorrect';const b=button('back','تسجيل والمتابعة',()=>scoreItem(score));b.className='primary';ratings.append(b);
   }
   ratings.append(button('skip','لم يُقيّم',()=>scoreItem('skip')));
  }else for(const [key,text,i]of [['independent','استجابة مستقلة','check'],['help','مع مساعدة','help'],['incorrect','استجابة غير صحيحة','cross'],['skip','لم يُقيّم','skip']]){const b=button(i,text,()=>scoreItem(key));b.dataset.score=key;ratings.append(b);}
  app.querySelector('.listener')?.addEventListener('click',()=>play(item));speak(item,s);
 }
 // The child's page while listening: a big friendly face with sound coming to the ear. A tap plays the direction.
 const listener=()=>`<button type="button" class="listener" aria-label="تشغيل التعليمات"><svg viewBox="-8 6 116 92" aria-hidden="true">${PIC.nest(PIC.img(FollowPraise.kind?.()==='girl'?'face-girl':'face-boy'),12,14,76)}<g class="sound"><path d="M91 44q6 8 0 16"/><path d="M96 38q10 14 0 28"/><path d="M9 44q-6 8 0 16"/><path d="M4 38q-10 14 0 28"/></g></svg></button>`;
 // Practice speaks by itself when a new direction appears; the first delivery is never counted as help.
 function speak(item,s){if(s.mode!=='practice'||s.delivered)return;const src=FollowWording.clip(item.audio);if(!src)return;stop();const mine=audio=new Audio(src),at=s.results.length;
  mine.play().then(()=>{const now=store.draft();if(now?.id===s.id&&now.results.length===at&&!now.delivered)run(()=>store.change(d=>{d.delivered=true;}));}).catch(()=>{});}
 // After a practice the missed directions come once more with their pictures: no score, just doing it together.
 function repeatMissed(items,after){let at=0;stop();const draw=()=>{const item=items[at];if(!item){stop();after();return;}const choice=item.kind!=='observe',need=[...item.answer];
   app.innerHTML=`<section class="card task again"><div class="task-top"><p class="again-tag">نعيد معاً</p><span>${at+1} / ${items.length}</span></div><h2>${esc(W(item.prompt))}</h2>${choice?'<div class="options"></div>':pictureStrip(item)}<div class="ratings"></div></section>`;
   const say=()=>{stop();const src=FollowWording.clip(item.audio);if(src){audio=new Audio(src);audio.play().catch(()=>{});}},go=button('check','تم، التالي',()=>{at++;draw();});go.className='primary';
   app.querySelector('.ratings').append(button('play','تشغيل التعليمات',say),go);
   if(choice){go.disabled=true;const host=app.querySelector('.options');host.style.setProperty('--n',item.options.length);for(const key of item.options){const b=document.createElement('button');b.type='button';b.className='option'+(item.answer.includes(key)?' hint':'');b.setAttribute('aria-label',objectLabel(key));b.innerHTML=objectArt(key);b.onclick=()=>{if(need[0]!==key)return;need.shift();b.classList.add('selected');if(!need.length)go.disabled=false;};host.append(b);}}
   say();};view='again';document.body.dataset.view='task';draw();}
 function scoreItem(outcome){stop();run(()=>{const s=store.draft(),id=s.id;store.score(outcome);if(store.draft()){task();return;}
  const saved=store.active().sessions.find(x=>x.id===id),missed=saved.mode==='practice'?saved.results.filter(r=>r.outcome==='incorrect'||r.outcome==='help').slice(0,6).map(r=>B.items.find(i=>i.id===r.item)):[];
  if(missed.length){if(Number.isInteger(saved.day)&&saved.complete)store.markStep(saved.day,saved.step);repeatMissed(missed,()=>finishPractice(saved,id));return;}
  finishPractice(saved,id);});}
 function finishPractice(saved,id){run(()=>{
  if(Number.isInteger(saved.day)&&saved.complete){store.markStep(saved.day,saved.step);celebrate(saved.day);return;}
  afterSession(id);});}
 // The report is the therapist's; a family goes back home, where today's message waits.
 function afterSession(id){if(family()){window.FollowPraise?.say(200);go('home');return;}reportId=id;go('report');}
 function celebrate(d){dayView=d;const done=PR.isDayDone(store.program(),d);if(done)reviewMissed(d);go(done?'home':'day');if(done&&!celebrated.has(d)){celebrated.add(d);showModal('أحسنت!',`<p class="cheer">${icon('star')}</p><p>اكتمل تمرين ${dayTitle(store.program(),d)}. نلتقي غدًا في محطة جديدة على الطريق.</p>`,[['تم',()=>{}]]);
  window.FollowPraise?.say(200);}}
 function endSession(){const s=store.draft();if(!s)return;showModal('إنهاء الجلسة','<p>تُحفظ الاستجابات الحالية. الفرز غير المكتمل لا يغيّر المهارات المحددة للتجاوز، وتدريب اليوم غير المكتمل لا يُحسب.</p>',[['إنهاء',()=>run(()=>{const id=s.id;store.finish();afterSession(id);})],['متابعة',()=>go('task')]]);}
 function play(item){stop();const s=store.draft();if(!s)return;
  // Every extra delivery after the first one is assistance, including recorded playback.
  if(s.delivered){if(run(()=>store.help())===null)return;}else if(run(()=>store.change(d=>{d.delivered=true;}))===null)return;
  const src=FollowWording.clip(item.audio);
  if(!src){alert('التسجيل غير مضاف بعد. اقرأ التعليمات الظاهرة للطفل.');task();return;}
  audio=new Audio(src);audio.play().catch(()=>alert('تعذّر تشغيل التسجيل. اقرأ التعليمات للطفل.'));task();
 }

 // ---------- Accounts ----------
 function download(name,text,type){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function profiles(){stop();(async()=>{if(store.data.children.length&&!(await ChildAccountGate.request()))return;const dialog=$('#profiles');$('#account-list').replaceChildren();SuiteAccounts.render($('#account-list'),store.data.children.filter(c=>!M.isRetired(c)),c=>{const pick=document.createElement('button');pick.type='button';pick.textContent=c.name;pick.onclick=()=>run(()=>{store.select(c.id);dialog.close();reportId=null;go('home');});const line=SuiteAccounts.row(c,pick);if(therapist&&!family()){const level=ChildLevel.menu(M.levelOf(c),v=>run(()=>store.setLevel(c.id,v))?undefined:false,'مستوى '+c.name);level.querySelector('.child-level-pill')?.addEventListener('click',e=>e.stopPropagation());(line.querySelector('.suite-account-text')||line).after(level);}return line;});dialog.querySelector('[role=alert]').textContent='';$('#compare-open').hidden=!store.data.children.some(c=>!M.isRetired(c));dialog.querySelector('[data-close]').hidden=!store.active();dialog.showModal();$('#child-name').focus();})();}
 $('#name-form').onsubmit=e=>{e.preventDefault();try{store.signIn($('#child-name').value.replace(/\s+/g,' '),{});$('#name-form').reset();$('#profiles').close();reportId=null;go('home');}catch(err){$('#profiles [role=alert]').textContent=err.message;}};
 $('#compare-open').textContent='جدول المقارنة';$('#compare-open').onclick=()=>{$('#profiles').close();go('compare');};

 // ---------- Comparison table ----------
 // All children on this device side by side, filtered and averaged by age and gender.
 // Opened from Accounts, behind the parent gate. Gender and birth date can be edited in the table.
 const GENDER_LABEL={boy:'ولد',girl:'بنت'};
 const compareView={gender:'all',band:'all',sort:'age'};
 const bandOf=months=>months===null?'none':String(Math.min(7,Math.max(2,Math.floor(months/12))));
 const bandLabel=b=>b==='none'?'العمر غير مسجّل':b==='2'?'أقل من 3 سنوات':b==='7'?'7 سنوات فأكثر':`${num(+b)} سنوات`;
 const ageText=m=>m===null?'—':`${num(Math.floor(m/12))} س ${m%12?`و${num(m%12)} ش`:''}`.trim();
 const pct=x=>x===null||x===undefined?'—':num(Math.round(100*x))+'%';
 const mean=list=>{const v=list.filter(x=>x!==null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null;};
 function compareRows(){return store.data.children.filter(c=>!M.isRetired(c)).map(c=>{const sum=M.summary(c,B),program={done:{...c.program?.done},unlocked:{...c.program?.unlocked},rounds:c.program?.rounds};return {c,...sum,band:bandOf(sum.age),days:PR.daysDone(program)};});}
 function compare(){
  const all=compareRows(),bands=[...new Set(all.map(r=>r.band))].sort((a,b)=>a==='none'?1:b==='none'?-1:a-b);
  if(compareView.band!=='all'&&!bands.includes(compareView.band))compareView.band='all';
  app.innerHTML=`<div class="section-heading"><h1>مقارنة الأطفال</h1><div class="no-print" id="compare-tools"></div></div><p class="muted compare-intro">كل الأطفال المسجّلين على هذا الجهاز. النسب = الاستجابات المستقلة من الاستجابات المقيّمة. عدّل الجنس وتاريخ الميلاد من الجدول مباشرة.</p>`;
  $('#compare-tools').append(button('print','طباعة الجدول أو حفظ PDF',()=>window.print()));
  if(!all.length){app.insertAdjacentHTML('beforeend','<div class="card empty">لا توجد حسابات أطفال بعد.</div>');return;}
  const filters=document.createElement('div');filters.className='compare-filters no-print';
  const select=(id,text,options,value,onChange)=>{const wrap=document.createElement('div');wrap.innerHTML=`<label for="${id}">${text}</label><select id="${id}">${options.map(([v,t])=>`<option value="${v}"${v===value?' selected':''}>${esc(t)}</option>`).join('')}</select>`;wrap.querySelector('select').onchange=e=>{onChange(e.target.value);compare();};filters.append(wrap);};
  select('compare-gender','الجنس',[['all','الكل'],['boy','أولاد'],['girl','بنات'],['none','غير مسجّل']],compareView.gender,v=>compareView.gender=v);
  select('compare-band','العمر',[['all','كل الأعمار'],...bands.map(b=>[b,bandLabel(b)])],compareView.band,v=>compareView.band=v);
  select('compare-sort','الترتيب',[['age','العمر'],['practice','نسبة التدريب'],['screen','نسبة الفرز'],['name','الاسم']],compareView.sort,v=>compareView.sort=v);
  app.append(filters);window.StyledDropdowns?.enhance(filters);
  const collator=new Intl.Collator('ar',{numeric:true}),desc=(a,b)=>(b??-1)-(a??-1);
  const rows=all.filter(r=>(compareView.gender==='all'||(r.gender||'none')===compareView.gender)&&(compareView.band==='all'||r.band===compareView.band))
   .sort((a,b)=>compareView.sort==='name'?collator.compare(a.c.name,b.c.name):compareView.sort==='practice'?desc(a.practiceRate,b.practiceRate):compareView.sort==='screen'?desc(a.screenRate,b.screenRate):(a.age??1e9)-(b.age??1e9)||collator.compare(a.c.name,b.c.name));
  const meter=x=>x===null?'<span class="muted">—</span>':`<span class="cell-meter"><span class="meter" aria-hidden="true"><i style="width:${Math.round(100*x)}%"></i></span><b>${pct(x)}</b></span>`;
  const table=document.createElement('section');table.className='card compare-card';
  table.innerHTML=`<h2>الأطفال <small class="muted">(${num(rows.length)} من ${num(all.length)})</small></h2><div class="table-scroll"><table class="compare-table"><thead><tr><th scope="col">الطفل</th><th scope="col">الجنس</th><th scope="col">تاريخ الميلاد</th><th scope="col">العمر</th><th scope="col">مهارات متجاوزة</th><th scope="col">الفرز المستقل</th><th scope="col">التدريب المستقل</th><th scope="col">تعليمات التدريب</th><th scope="col">أيام الطريق</th><th scope="col">الألعاب</th></tr></thead><tbody></tbody></table></div>${rows.length?'':'<p class="muted">لا يوجد أطفال بهذا الاختيار.</p>'}`;
  const body=table.querySelector('tbody');
  for(const r of rows){const tr=document.createElement('tr');
   tr.innerHTML=`<th scope="row"></th><td><select aria-label="جنس ${esc(r.c.name)}"><option value="">—</option><option value="boy"${r.gender==='boy'?' selected':''}>ولد</option><option value="girl"${r.gender==='girl'?' selected':''}>بنت</option></select><span class="print-only">${GENDER_LABEL[r.gender]||'—'}</span></td><td><input type="date" dir="ltr" min="1990-01-01" max="${new Date().toISOString().slice(0,10)}" value="${esc(r.c.birth||'')}" aria-label="تاريخ ميلاد ${esc(r.c.name)}"><span class="print-only">${esc(r.c.birth||'—')}</span></td><td>${ageText(r.age)}</td><td>${r.screened?`${num(r.checked)} / ${num(B.groups.length)}`:'<span class="muted">لا فرز</span>'}</td><td>${meter(r.screenRate)}</td><td>${meter(r.practiceRate)}</td><td>${num(r.practiced)}</td><td>${num(r.days)} / ${num(PR.DAYS.length)}</td><td>${num(r.games)}</td>`;
   const open=document.createElement('button');open.type='button';open.className='compare-name';open.textContent=r.c.name;open.title='عرض تقرير '+r.c.name;open.onclick=()=>run(()=>{store.select(r.c.id);reportId=null;go('report');});tr.firstChild.append(open);
   const save=profile=>{run(()=>store.setProfile(r.c.id,profile));compare();};
   tr.querySelector('select').onchange=e=>save({gender:e.target.value});tr.querySelector('input[type=date]').onchange=e=>save({birth:e.target.value});
   body.append(tr);}
  app.append(table);
  // Averages per age group, split by gender, over the children shown above (each child counts once).
  const groups=[...new Set(rows.map(r=>r.band))].sort((a,b)=>a==='none'?1:b==='none'?-1:a-b),cols=[['boy','أولاد'],['girl','بنات'],['all','الجميع']];
  const cell=list=>{if(!list.length)return '<span class="muted">—</span>';const m=mean(list.filter(r=>r.screened).map(r=>r.checked));return `<span><b>${num(list.length)}</b> ${list.length===1?'طفل':list.length===2?'طفلان':'أطفال'}</span><span>تدريب ${pct(mean(list.map(r=>r.practiceRate)))} · فرز ${pct(mean(list.map(r=>r.screenRate)))}</span><span>مهارات متجاوزة ${m===null?'—':num(Math.round(m*10)/10)}</span>`;};
  const pick=(list,g)=>g==='all'?list:list.filter(r=>r.gender===g);
  if(rows.length)app.insertAdjacentHTML('beforeend',`<section class="card compare-card"><h2>المتوسطات حسب العمر والجنس</h2><div class="table-scroll"><table class="compare-table averages"><thead><tr><th scope="col">العمر</th>${cols.map(([,t])=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${[...groups,'total'].map(b=>{const list=b==='total'?rows:rows.filter(r=>r.band===b);return `<tr class="${b==='total'?'total':''}"><th scope="row">${b==='total'?'الكل':bandLabel(b)}</th>${cols.map(([g])=>`<td><div class="avg">${cell(pick(list,g))}</div></td>`).join('')}</tr>`;}).join('')}</tbody></table></div><p class="muted">الجنس غير المسجّل يظهر في «الجميع» فقط. المتوسط هو متوسط نسب الأطفال، فلا يطغى طفل تدرّب كثيرًا على الآخرين. هذه مقارنة وصفية للمتابعة وليست معايير عمرية.</p></section>`);
 }

 // ---------- Report ----------
 const OUT=[['independent','مستقل','#79a68c'],['help','بمساعدة','#8f7cc9'],['incorrect','غير صحيح','#cd8b82'],['skip','لم يُقيّم','#a1b3c2']];
 // One row per skill: the latest completed screen, recent practice, and play.
 function skillProfile(c){const screen=c.sessions.filter(s=>s.mode==='screen'&&s.complete).at(-1),passes=store.passes(),mastered=store.mastered(c),games=c.games||[];
  return B.groups.map(g=>{const ids=new Set(g.items.map(i=>i.id)),screenResults=screen?g.items.filter(i=>i.phase==='screen').map(i=>screen.results.find(r=>r.item===i.id)?.outcome||'skip'):[];
   const recent=c.sessions.filter(s=>s.mode==='practice').flatMap(s=>s.results.filter(r=>ids.has(r.item)&&r.outcome!=='skip').map(r=>({...r,session:s.id}))).slice(-10);
   const sessions=[...new Set(c.sessions.filter(s=>s.mode==='practice'&&s.results.some(r=>ids.has(r.item)&&r.outcome!=='skip')).map(s=>s.id))].slice(-6).map(id=>{const rs=c.sessions.find(s=>s.id===id).results.filter(r=>ids.has(r.item)&&r.outcome!=='skip');return Math.round(100*rs.filter(r=>r.outcome==='independent').length/rs.length);});
   const independent=recent.filter(r=>r.outcome==='independent').length,plays=games.filter(x=>x.group===g.id);
   const support={pictures:'مساعدة مصوّرة فورية',delay:'مساعدة بعد انتظار',none:'دون مساعدة مصوّرة'}[store.support(g.id,c)],status=mastered.has(g.id)?['checked','متقَنة']:passes.has(g.id)?['checked','تم التحقق']:recent.length?['practising',`قيد التدريب · ${support}`]:screen?['next','للتدريب']:['new','لم يبدأ'];
   return {g,screenResults,recent,independent,sessions,plays,status};});}
 function report(){const c=store.active(),sessions=c.sessions.filter(s=>s.results.length||s.ended),s=sessions.find(s=>s.id===reportId)||sessions.at(-1),program=store.program(),games=c.games||[];
  app.innerHTML=`<div class="section-heading"><h1>التقرير</h1><div class="no-print" id="report-tools"></div></div><p class="report-name">${esc(c.name)} · ${shortDate(Date.now())}</p>`;
  if(!s&&!games.length){app.insertAdjacentHTML('beforeend','<div class="card empty">لا توجد استجابات مسجلة بعد.</div>');return;}
  {const b=button('print','طباعة التقارير',()=>printReports(),'print-reports');b.textContent='طباعة التقارير';$('#report-tools').append(b);}
  const practiced=c.sessions.filter(x=>x.mode==='practice').flatMap(x=>x.results).filter(r=>r.outcome!=='skip'),indep=practiced.filter(r=>r.outcome==='independent').length;
  app.insertAdjacentHTML('beforeend',`<section class="card overview"><h2>نظرة عامة</h2><div class="tiles"><span>${icon('road')}<b>${(()=>{const r=PR.roundCount(program),[f,e]=PR.roundRange(program,r);let n=0;for(let d=f;d<e;d++)if(PR.isDayDone(program,d))n++;return `${num(n)}/${num(e-f)}`;})()}</b>أيام الطريق${PR.roundCount(program)>1?` · الجولة ${num(PR.roundCount(program))}`:''}</span><span>${icon('star')}<b>${num(store.mastered().size)}/${num(B.groups.length)}</b>مهارات متقنة</span><span>${icon('ear')}<b>${num(practiced.length)}</b>تعليمات في التدريب</span><span>${icon('check')}<b>${practiced.length?num(Math.round(100*indep/practiced.length))+'%':'—'}</b>استجابة مستقلة في التدريب</span><span>${icon('game')}<b>${num(games.length)}</b>ألعاب مكتملة</span></div><p class="muted">الألعاب للعب والتعزيز فقط ولا تدخل في نسب الفرز أو التدريب.</p></section>`);
  const rows=skillProfile(c),dot=o=>`<i class="dot-${o}" title="${OUT.find(x=>x[0]===o)[1]}"></i>`;
  app.insertAdjacentHTML('beforeend',`<section class="card profile"><h2>ملف المهارات</h2><div class="legend">${OUT.map(([,t,color])=>`<span><i style="--color:${color}"></i>${t}</span>`).join('')}</div><div class="profile-table" role="table" aria-label="ملف المهارات"><div class="profile-row head" role="row"><span role="columnheader">المهارة</span><span role="columnheader">آخر فرز</span><span role="columnheader">آخر 10 في التدريب</span><span role="columnheader">الجلسات</span><span role="columnheader">الحالة</span></div>${rows.map(r=>`<div class="profile-row" role="row"><span role="cell"><b>${esc(r.g.label)}</b>${r.plays.length?`<small>${icon('game')} ${num(r.plays.length)}</small>`:''}</span><span role="cell" class="dots" aria-label="${r.screenResults.length?r.screenResults.map(o=>OUT.find(x=>x[0]===o)[1]).join('، '):'لا يوجد فرز مكتمل'}">${r.screenResults.length?r.screenResults.map(dot).join(''):'<small>—</small>'}</span><span role="cell">${r.recent.length?`<span class="meter" aria-hidden="true"><i style="width:${100*r.independent/r.recent.length}%"></i></span><small>${num(r.independent)} مستقل من ${num(r.recent.length)}</small>`:'<small>—</small>'}</span><span role="cell" class="spark" aria-label="نسبة الاستجابة المستقلة في آخر الجلسات: ${r.sessions.map(v=>v+'%').join('، ')||'لا يوجد'}">${r.sessions.map(v=>`<i style="height:${Math.max(8,v)}%"></i>`).join('')||'<small>—</small>'}</span><span role="cell"><em class="status ${r.status[0]}">${r.status[1]}</em></span></div>`).join('')}</div></section>`);
  // 2026-12-01: goals achieved, day-by-day chart and log with who ran each day (assets/report-extras.js).
  if(window.ReportExtras){const list=[...c.sessions.filter(x=>x.mode==='practice'&&x.results.length).map(x=>({date:x.started,source:'practice',kind:'assessment',by:x.by,records:x.results.filter(r=>r.outcome!=='skip').map(r=>({key:r.item,domain:'practice',correct:r.outcome==='independent'?1:0,total:1}))})),
    ...games.map(g=>({date:g.at,source:'game',kind:'assessment',by:g.by,records:[{key:g.group,domain:'game',correct:g.firstTry,total:g.rounds}]}))];
   const extras=window.ReportExtras.sections({sessions:list,names:{practice:'التدريب',game:'الألعاب'},unit:['تعليمة','تعليمات'],goals:therapist?window.InterventionGoals:null,progress:therapist?window.InterventionGoals?.APP?.progress?.():null,domains:{practice:{label:'التدريب دون مساعدة',color:'#0369a1'},game:{label:'الألعاب من أول مرة',color:'#7c5cc4'}}});
   extras.forEach(x=>x.classList.add('card'));app.append(...extras);}
  if(therapist&&window.InterventionPlan){const goals=window.InterventionPlan.reportSection();goals.classList.add('card');app.append(goals);}
  if(s)sessionReport(c,sessions,s);
  const latestScreen=c.sessions.filter(x=>x.mode==='screen'&&x.complete).at(-1),passes=store.passes(),focus=PR.ORDER.find(id=>!passes.has(id)&&!store.mastered().has(id));
  app.insertAdjacentHTML('beforeend',`<section class="card"><h2>خطة التدريب</h2><p>${latestScreen?`آخر فرز مكتمل: ${date(latestScreen.finished)}`:'لم يكتمل فرز بعد.'}</p><p>${passes.size?'محدّد للتجاوز: '+B.groups.filter(g=>passes.has(g.id)).map(g=>esc(g.label)).join('، '):'لا توجد مهارات محددة للتجاوز.'}</p><p>للتدريب أو إعادة التحقق: ${B.groups.filter(g=>!passes.has(g.id)).map(g=>esc(g.label)).join('، ')||'يمكن إعادة تدريب أي مهارة عند الحاجة.'}</p>${focus?`<p>اقتراح للبيت: العبوا لعبة «${esc(GB.byGroup(focus).title)}» وتدرّبوا على «${esc(label(focus))}» بأشياء حقيقية من البيت.</p>`:''}</section>`);
 }

 // ---------- Intervention plan (therapist mode) ----------
 // The shared plan window (assets/intervention.js) reads and saves the active child's plan through this bridge.
 window.FollowProgress={active:()=>store?.active()||null,intervention:()=>store?.intervention()||null,saveIntervention:plan=>store?store.saveIntervention(plan):false,
  // Opens the child with this name, adding them when missing (the start screen and clinic sync use it).
  store:()=>store,skillLabel:label,signIn:name=>{try{const child=store.signIn(String(name).replace(/\s+/g,' '),{});render();return child;}catch{return null;}}};
 // ---------- «طباعة التقارير»: choose the reports, each one downloads as its own PDF ----------
 let printDialog;
 function choosePrint(){
  const choices=[['summary','ملخص التقدم','أيام الطريق والمهارات والتدريب']];if(therapist&&store.intervention()?.goals?.length)choices.push(['goals','أهداف خطة التدخل','نعمل عليها · تحققت · مقترحة']);
  if(!printDialog){printDialog=document.createElement('dialog');printDialog.className='print-dialog';printDialog.setAttribute('aria-labelledby','print-title');printDialog.innerHTML='<h2 id="print-title">طباعة التقارير</h2><p>اختر التقارير. كل تقرير يُنزَّل في ملف PDF منفصل.</p><div class="print-list" role="group" aria-label="التقارير"></div><div class="dialog-actions"><button type="button" class="primary" data-go>تنزيل</button><button type="button" data-cancel>إلغاء</button></div>';document.body.append(printDialog);}
  const list=printDialog.querySelector('.print-list'),go=printDialog.querySelector('[data-go]');
  list.innerHTML=choices.map(([id,title,hint])=>`<button type="button" class="print-choice" data-choice="${id}" aria-pressed="true"><span class="print-tick" aria-hidden="true">${icon('check')}</span><span><b>${title}</b><small>${hint}</small></span></button>`).join('');
  const sync=()=>{go.disabled=!list.querySelector('[aria-pressed=true]');};list.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));sync();});sync();
  printDialog.showModal();go.focus();
  return new Promise(resolve=>{go.onclick=()=>{const ids=[...list.querySelectorAll('[aria-pressed=true]')].map(b=>b.dataset.choice);printDialog.close();resolve(ids);};printDialog.querySelector('[data-cancel]').onclick=()=>{printDialog.close();resolve(null);};printDialog.oncancel=()=>resolve(null);});
 }
 async function printReports(){
  const c=store.active(),chosen=await choosePrint();if(!chosen?.length)return;
  const name=String(c.name).replace(/[^\p{L}\p{N}_-]/gu,'_'),day=new Date().toISOString().slice(0,10);
  try{for(const [index,id] of chosen.entries()){if(index)await new Promise(r=>setTimeout(r,900));(await (id==='goals'?window.InterventionPlan.reportPdf():pdf(c,id))).save(`اتبع-التعليمات-${id==='goals'?'الأهداف':'التقدم'}-${name}-${day}.pdf`);}}
  catch(error){console.error(error);alert('تعذّر إنشاء التقرير. أعد المحاولة.');}
 }
 // A4 pages drawn on canvas (right to left) and saved through jsPDF.
 async function pdf(c,kind){
  const jsPDF=window.jspdf?.jsPDF;if(!jsPDF)throw Error('PDF library unavailable');await document.fonts?.ready;
  const W=1240,H=1754,M=90,pages=[],font=getComputedStyle(document.body).fontFamily;let canvas,x,y;
  const page=()=>{canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;x=canvas.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);y=M;pages.push(canvas);};
  const text=(value,at,size,weight=400,color='#22445a',align='right')=>{x.font=`${weight} ${size}px ${font}`;x.fillStyle=color;x.textAlign=align;x.direction=/[؀-ۿ]/.test(String(value))?'rtl':'ltr';x.fillText(String(value),at,y);};
  const need=h=>{if(y+h>H-M)page();};
  const bar=(label,value,note,color='#16a34a')=>{need(100);y+=40;text(label,W-M,28,700);text(value==null?'—':value+'%',M,26,700,'#5c7285','left');y+=20;x.fillStyle='#eaf0f4';x.beginPath();x.roundRect(M,y,W-2*M,24,12);x.fill();if(value){x.fillStyle=color;x.beginPath();x.roundRect(M+(W-2*M)*(1-value/100),y,(W-2*M)*value/100,24,12);x.fill();}y+=24;if(note){y+=32;text(note,W-M,21,400,'#5c7285');}y+=12;};
  page();text('اتبع التعليمات',W-M,24,700,'#0369a1');y+=58;text(`تقرير التقدم · ${c.name}`,W-M,44,800);y+=44;text(new Intl.DateTimeFormat('en-GB').format(new Date()),W-M,24,400,'#5c7285');y+=28;x.strokeStyle='#dceaf4';x.lineWidth=2;x.beginPath();x.moveTo(M,y);x.lineTo(W-M,y);x.stroke();y+=30;
  {
   const practiced=c.sessions.filter(s=>s.mode==='practice').flatMap(s=>s.results).filter(r=>r.outcome!=='skip'),indep=practiced.filter(r=>r.outcome==='independent').length;
   y+=30;text(`مهارات متقنة: ${store.mastered(c).size} من ${B.groups.length} · تعليمات في التدريب: ${practiced.length} · ألعاب: ${(c.games||[]).length}`,W-M,24,700);
   bar('الاستجابة المستقلة في التدريب',practiced.length?Math.round(100*indep/practiced.length):null);
   {// Day by day: practice alone and games from the first try, with the 80% line.
    const byDay=new Map(),put=(at,kind,right,all)=>{const d=String(at).slice(0,10);if(!all||d.length<10)return;const e=byDay.get(d)||{practice:[0,0],game:[0,0]};e[kind][0]+=right;e[kind][1]+=all;byDay.set(d,e);};
    for(const s of c.sessions)if(s.mode==='practice'){const r=s.results.filter(r=>r.outcome!=='skip');put(s.started,'practice',r.filter(r=>r.outcome==='independent').length,r.length);}
    for(const g of c.games||[])put(g.at,'game',g.firstTry,g.rounds);
    const list=[...byDay].sort((a,b)=>a[0].localeCompare(b[0])).slice(-12);
    if(list.length>1){need(470);y+=56;text('التقدم يوماً بيوم',W-M,30,800);y+=24;const top=y,h=300,left=M+70,right=W-M,px=i=>left+i*(right-left)/(list.length-1),py=v=>top+h-v*h/100;
     for(const v of [0,20,40,60,80,100]){x.strokeStyle=v===80?'#15803d':'#e3ebf1';x.setLineDash(v===80?[12,9]:[]);x.lineWidth=v===80?3:2;x.beginPath();x.moveTo(left,py(v));x.lineTo(right,py(v));x.stroke();y=py(v)+7;text(v+'%',M,20,400,'#5c7285','left');}x.setLineDash([]);
     for(const [kind,color]of [['practice','#0369a1'],['game','#7c5cc4']]){const pts=list.map(([,e],i)=>e[kind][1]?[px(i),py(100*e[kind][0]/e[kind][1])]:null).filter(Boolean);x.strokeStyle=color;x.lineWidth=5;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();x.fillStyle=color;for(const [a,b]of pts){x.beginPath();x.arc(a,b,8,0,7);x.fill();}}
     y=top+h+36;list.forEach(([d],i)=>{if(list.length<8||i%2===0||i===list.length-1)text(d.slice(5).split('-').reverse().join('/'),px(i),19,400,'#5c7285',i===0?'left':i===list.length-1?'right':'center');});
     y+=44;let at=W-M;for(const [t,color]of [['التدريب دون مساعدة','#0369a1'],['الألعاب من أول مرة','#7c5cc4'],['هدف 80%','#15803d']]){x.fillStyle=color;x.fillRect(at-34,y-10,34,6);text(t,at-46,21,700,'#22445a');at-=46+x.measureText(t).width+44;}y+=10;}
   }
   need(80);y+=50;text('المهارات (آخر 10 تعليمات في التدريب)',W-M,30,800);
   for(const r of skillProfile(c))bar(r.g.label,r.recent.length?Math.round(100*r.independent/r.recent.length):null,r.status[1]);
   need(60);y+=50;text('الألعاب للعب والتعزيز فقط ولا تدخل في النسب.',W-M,20,400,'#7a8e9b');
  }
  const doc=new jsPDF({unit:'mm',format:'a4',compress:true});pages.forEach((sheet,i)=>{if(i)doc.addPage();doc.addImage(sheet.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297);});return doc;
 }
 function sessionReport(c,sessions,s){reportId=s.id;
  const wrap=document.createElement('div');wrap.className='session-pick no-print';wrap.innerHTML='<label for="session-choice">الجلسة</label>';const chooser=document.createElement('select');chooser.id='session-choice';for(const entry of [...sessions].reverse()){const o=document.createElement('option');o.value=entry.id;o.textContent=`${entry.mode==='screen'?'فرز':Number.isInteger(entry.day)?dayTitle(store.program(),entry.day):'تدريب'} · ${date(entry.started)}${entry.complete?'':' · غير مكتمل'}`;o.selected=entry.id===s.id;chooser.append(o);}chooser.onchange=()=>{reportId=chooser.value;report();};wrap.append(chooser);app.append(wrap);window.StyledDropdowns?.enhance(wrap);
  const counts=M.counts(s.results),n=counts.independent+counts.help+counts.incorrect,remaining=s.items.length-s.results.length;
  app.insertAdjacentHTML('beforeend',`<section class="card"><h2>${s.mode==='screen'?'الفرز':'التدريب'}${s.group?' · '+esc(label(s.group)):''}</h2><p class="muted">${date(s.started)} · ${s.complete?'مكتمل':s.ended?'أُنهي مبكرًا':'قيد المتابعة'}</p><div class="report-summary"><span><b>${counts.independent}</b>مستقل</span><span><b>${counts.help}</b>بمساعدة</span><span><b>${counts.incorrect}</b>غير صحيح</span><span><b>${counts.skip+remaining}</b>لم يُقيّم</span></div><p class="muted" style="margin:14px 0 0">${counts.independent} مستقل من ${n} مُقيّم · ${remaining} دون استجابة مسجلة</p></section>`);
  const sessionGroups=B.groups.filter(g=>s.items.some(id=>g.items.some(i=>i.id===id))),chartMax=Math.max(1,...sessionGroups.map(g=>s.items.filter(id=>g.items.some(i=>i.id===id)).length)),ticks=chartMax<=6?Array.from({length:chartMax+1},(_,i)=>i):Array.from({length:5},(_,i)=>Math.round(chartMax*i/4));
  app.insertAdjacentHTML('beforeend',`<section class="card report-chart"><h2>المهارات في هذه الجلسة</h2><div class="legend">${OUT.map(([,t,color])=>`<span><i style="--color:${color}"></i>${t}</span>`).join('')}</div><div id="chart"></div><div class="chart-axis">${ticks.map(n=>`<span>${n}</span>`).join('')}</div></section>`);
  for(const g of sessionGroups){const results=s.results.filter(r=>g.items.some(i=>i.id===r.item)),k=M.counts(results);k.skip+=s.items.filter(id=>g.items.some(i=>i.id===id)).length-results.length;$('#chart').insertAdjacentHTML('beforeend',`<div class="chart-row"><span>${esc(g.label)}</span><div class="bars" role="img" aria-label="${esc(g.label)}: ${OUT.map(([key,t])=>`${t} ${k[key]}`).join('،')}">${OUT.map(([key,,color])=>`<div class="bar" style="--width:${100*k[key]/chartMax}%;--color:${color}">${k[key]?`<span>${k[key]}</span>`:''}</div>`).join('')}</div></div>`);}
 }

 // ---------- Parent guide ----------
 // The family's guide holds only what a family sees; the therapist's part opens with the lock.
 function guide(){const legend=[['home','الرئيسية: تمرين اليوم'],['road','الطريق: محطة لكل يوم'],['game','الألعاب: لعبة لكل مهارة'],['play','تشغيل التعليمة'],['repeat','تكرار أو إعادة المحاولة: تُسجَّل مساعدة'],['picture','بطاقات مصوّرة: تُسجَّل مساعدة'],['book','ما تحتاجونه من ألعاب وأشياء'],['flag','إنهاء الجلسة وحفظها'],['check','نفّذ وحده'],['help','نفّذ بمساعدة'],['cross','لم ينفّذ'],['skip','تجاوز'],['star','يوم مكتمل'],['lock','يوم مقفل: يُفتح يوم جديد كل يوم']];
  const list=rows=>`<dl class="legend-list">${rows.map(([i,t])=>`<div><dt>${icon(i)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>`;
  showModal(family()?'دليل الأهل':'دليل التطبيق',`<div class="guide"><h3>كيف نستخدم التطبيق؟</h3><ol><li>من الرئيسية اضغطوا «ابدأ تمرين اليوم»: تعليمات قصيرة ثم لعبة. يكفي 5–10 دقائق.</li><li>شغّلوا التعليمة أو اقرؤوها مرة واحدة بصوت هادئ، وانتظروا خمس ثوانٍ قبل المساعدة.</li><li>بعد كل تعليمة سجّلوا ما حدث: وحده، أو بمساعدة، أو لم ينفّذ.</li><li>ما أخطأ فيه الطفل يعود مرة ثانية في آخر التمرين، من دون تسجيل.</li><li>في آخر التمرين اضغطوا «تدريبنا اليوم وماذا نفعل في البيت».</li></ol>
  <h3>نصائح</h3><ul><li>حضّروا الأشياء الحقيقية (كرة، كوب، صندوق) قبل البدء؛ أيقونة الكتاب تذكر ما تحتاجونه.</li><li>المساعدة جزء من التعلّم، فلا تقلقوا منها.</li><li>امدحوا المحاولة، وتوقّفوا عندما يتعب الطفل؛ التقدم محفوظ.</li></ul>
  <h3>معاني الأيقونات</h3>${list(legend)}${therapist&&!family()?`<h3>للمعالج</h3><ul><li>الأطفال يُضافون من صفحة العيادة فقط ويصلون إلى التطبيق وحدهم.</li><li>المستوى في «حسابات الأطفال»: سهل تعليمتان في اليوم، متوسط 4، متقدم 6. وجولات اللعبة 4 و8 و10.</li><li>محطات الطريق هي أهداف خطة الطفل. من دون خطة: الخطة الجاهزة لمستواه.</li><li>تُتقن المهارة عندما ينفّذ الطفل 8 من آخر 10 تعليمات وحده، في يومين على الأقل.</li><li>في الفرز (33 مهمة): اقرأ مرة واحدة دون نموذج أو تلميح أو بطاقات.</li><li>جدول المقارنة يُفتح من نافذة الحسابات.</li></ul>`:''}</div>`);}

 // ---------- Start-up ----------
 // The logo animation plays on a fresh opening only; automatic update reloads skip it.
 function splash(done){let skip=false;try{skip=sessionStorage.getItem('fd-skip-splash')==='1';sessionStorage.removeItem('fd-skip-splash');}catch{}
  if(skip){done();return;}const child=store?.active(),el=document.createElement('div');el.id='splash';el.setAttribute('aria-hidden','true');
  el.innerHTML=`<div class="splash-inner"><img src="assets/logo.webp" alt="" width="180" height="180"><div class="splash-title">اتبع التعليمات</div><p>${child?'مرحبًا، '+esc(child.name):'مرحبًا'}</p><div class="splash-dots" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
  document.body.append(el);let closed=false;const close=()=>{if(closed)return;closed=true;el.classList.add('leave');setTimeout(()=>el.remove(),350);done();};
  el.onclick=close;setTimeout(close,matchMedia('(prefers-reduced-motion: reduce)').matches?500:1900);}
 let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(view==='road'&&store?.active()&&!document.querySelector('dialog[open]'))road();},150);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&audio){audio.pause();audio=null;}});window.addEventListener('pagehide',stop);
 window.addEventListener('storage',e=>{if(e.key===M.KEY){stop();alert('تغيّرت البيانات في نافذة أخرى. أعد فتح التطبيق للمتابعة.');app.querySelectorAll('button').forEach(b=>b.disabled=true);}});
 // Boy or girl and the date of birth come from the clinic board (assets/suite-child.js).
 const fromBoard=()=>{const c=store?.active(),p=window.SuiteChild?.of(c?.name);if(!c||!p)return;const g={male:'boy',female:'girl'}[p.gender],next={...(g&&g!==c.gender?{gender:g}:{}),...(p.birth&&p.birth!==c.birth?{birth:p.birth}:{})};if(Object.keys(next).length)try{store.setProfile(c.id,next);}catch{}};
 addEventListener('suite-child',fromBoard);
 try{store=new M.Store(localStorage,B);fromBoard();render();splash(()=>{if(!store.active())profiles();});}catch(e){toolbar();app.innerHTML='<section class="card"><h1>تعذّر فتح الحسابات</h1><p>لم تُحذف البيانات. تحقق من إتاحة التخزين في المتصفح.</p><button id="recover-data" class="primary">حفظ البيانات الحالية</button></section>';$('#recover-data').onclick=()=>run(()=>download('follow-direction-recovery.txt',localStorage.getItem(M.KEY)||'', 'text/plain'));alert(e.message);}
})();
