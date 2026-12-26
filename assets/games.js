(()=>{
 'use strict';
 // Mini-game engine. Touch first: tap, or drag with a finger; tap-then-tap works for every drag,
 // so keyboards and switch users can play too. Games are play, never scored as assessment.
 const GB=FollowGameBank,P=FollowPictures,B=FollowBank;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const pic=body=>`<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
 // Fruits used only in the feeding game; everything else comes from the shared object drawings.
 const FRUIT={orange:P.img('021'),strawberry:P.img('022')};
 const obj=(key,color)=>pic(FRUIT[key]||P.art(key,color));
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 // The bear friend, the toy bear of كلمة, sitting with open arms: both hands and both feet are easy to see and to tap.
 const BEAR=`<svg viewBox="0 0 200 225" aria-hidden="true">${P.img('005',0,24,200)}</svg>`;
 // Tap targets as [x%, y%, width%] of the 200×225 drawing; 'flat' spots (nose, mouth) are wide and short so they never overlap. A part the bear has two of lists both,
 // and either one is right: «المس يد الدب» accepts the left hand and the right hand.
 const BEAR_PARTS={head:[[50,14,20]],eye:[[41.5,33.5,9],[58.5,33.5,9]],ear:[[28,18.5,14],[72,18.5,14]],nose:[[50,39,12,'flat']],mouth:[[50,46,13,'flat']],cheek:[[34,42,10],[66,42,10]],
  bow:[[50,55,14]],hand:[[21,70,13],[79,70,13]],tummy:[[50,78,20]],foot:[[24,89,20],[76,89,20]]};
 // The bear's own right side is on the child's left. Arabic adjective agrees with the part's gender.
 const SIDE={hand:['اليمنى','اليسرى'],eye:['اليمنى','اليسرى'],ear:['اليمنى','اليسرى'],foot:['اليمنى','اليسرى'],cheek:['الأيمن','الأيسر']};
 const PLACES={house:P.img('house'),tree:P.img('tree'),flower:P.img('flower'),pond:P.img('pond')},ENGINE=P.img('engine');
 const balloon=color=>`<svg viewBox="16 0 68 100" aria-hidden="true">${P.img('balloon-'+color)}</svg>`;
 // Reference objects for placing toys. Each sits in a 170×130 frame with the drawing at
 // (35,30) and room on both sides for "beside". `back` is drawn behind placed toys and
 // `front` in front of them, so a toy can sit inside the box or under the chair.
 // Drop targets are invisible: a toy dropped anywhere on the frame lands in the part it is over.
 const FRAME=[170,130];
 const [BOX_BACK,BOX_FRONT]=P.layers('box');
 const REFS={
  box:{back:BOX_BACK,front:BOX_FRONT,
   zones:{on:[35,0,100,66],in:[35,66,100,64]},
   slots:{on:[85,60,44,'over'],in:[85,86,46,'behind'],beside:[18,122,35,'over']}},
  chair:{back:'',front:P.art('chair'),
   zones:{on:[35,0,100,88],under:[35,88,100,42]},
   slots:{on:[86,87,42,'over'],under:[86,124,36,'behind'],beside:[18,122,35,'over']}}
 };
 const PREP_WORD={in:'داخل',on:'فوق',under:'تحت',beside:'بجانب'};

 function play({host,group,icon,media,onFinish,onExit,label,count=GB.ROUNDS_PER_PLAY,words=x=>x,clip=n=>media.includes(`assets/audio/${n}.mp3`)?`assets/audio/${n}.mp3`:null}){
  const game=GB.byGroup(group),total=Math.min(count,game.rounds.length),missed=[];let rounds=shuffle(game.rounds).slice(0,total),repeating=false;
  let index=0,firstTry=0,streak=0,step=0,errors=0,selected=null,audio=null,finished=false,timer=null;
  host.innerHTML=`<section class="game" data-game="${game.type}" aria-label="${esc(game.title)}"><div class="game-top"><div class="game-stars" role="img"></div><div class="game-controls"></div></div><p class="game-prompt" aria-live="polite"></p><div class="stage"></div></section>`;
  const root=host.querySelector('.game'),stage=root.querySelector('.stage'),promptEl=root.querySelector('.game-prompt'),stars=root.querySelector('.game-stars'),controls=root.querySelector('.game-controls');
  const btn=(name,text,fn,cls='')=>{const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML=icon(name);b.setAttribute('aria-label',text);b.title=text;b.onclick=fn;return b;};
  controls.append(btn('play','تشغيل التعليمات',()=>say(true)),btn('skip','الجولة التالية',()=>next(false)),btn('home','الخروج من اللعبة',()=>{stop();onExit();}));
  function stop(){clearTimeout(timer);if(audio){audio.pause();audio=null;}}
  function say(manual){stop();const src=clip(rounds[index].audio);if(!src){if(manual)label('اقرأ التعليمات الظاهرة للطفل؛ التسجيل غير مضاف بعد.');return;}audio=new Audio(src);audio.play().catch(()=>{});}
  function drawStars(){stars.setAttribute('aria-label',`الجولة ${Math.min(index+1,rounds.length)} من ${rounds.length}`);stars.innerHTML=rounds.map((_,i)=>`<span class="${i<index?'on':i===index?'now':''}">${icon('star')}</span>`).join('');}
  const round=()=>rounds[index],want=()=>round().steps[step];
  function good(el){el?.classList.add('right');step++;if(step<round().steps.length)return;
   let praised=false;if(!errors){if(!repeating)firstTry++;if(++streak%3===0&&index<rounds.length-1)praised=!!window.FollowPraise?.say(150);}else streak=0;stage.classList.add('won');burst();timer=setTimeout(()=>next(true),praised?2100:reduced()?500:1100);}
  function bad(el){errors++;if(el){el.classList.remove('wrong');void el.offsetWidth;el.classList.add('wrong');}}
  function burst(){const b=document.createElement('div');b.className='burst';b.innerHTML=Array.from({length:8},(_,i)=>`<i style="--a:${i*45}deg">${icon('star')}</i>`).join('');stage.append(b);}
  function next(won){stop();if(!repeating&&(errors||!won))missed.push(rounds[index]);index++;step=0;errors=0;selected=null;
   if(index>=rounds.length){if(!repeating){onFinish({rounds:total,firstTry});if(missed.length)return again();}return done();}show();}
  // The missed rounds come once more, without a score.
  function again(){repeating=true;rounds=missed.slice();index=0;root.classList.add('repeating');root.querySelector('.game-top').insertAdjacentHTML('afterbegin','<b class="again-tag">نعيد معاً</b>');show();}
  function done(){finished=true;stop();
   root.innerHTML=`<div class="game-done"><div class="trophy">${icon('star')}</div><h2>أحسنت!</h2><p class="done-stars">${Array.from({length:total}).map((_,i)=>`<span class="on">${icon('star')}</span>`).join('')}</p><div class="done-actions"></div></div>`;
   const actions=root.querySelector('.done-actions');actions.append(btn('repeat','العب مرة أخرى',()=>{stop();play({host,group,icon,media,onFinish,onExit,label,count,words,clip});},'big'),btn('check','تم',onExit,'big primary'));actions.lastChild.focus();
   window.FollowPraise?.say(250);}
  function el(html,cls,attrs={}){const e=document.createElement('button');e.type='button';e.className=cls;e.innerHTML=html;for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;}
  // Drag with a finger or mouse; a plain tap selects, then tapping a zone places.
  function draggable(item,onDrop){
   item.addEventListener('pointerdown',e=>{if(e.button>0)return;const start={x:e.clientX,y:e.clientY},rect=item.getBoundingClientRect();let moved=false;item.setPointerCapture(e.pointerId);
    const move=ev=>{const dx=ev.clientX-start.x,dy=ev.clientY-start.y;if(!moved&&Math.hypot(dx,dy)<8)return;moved=true;item.classList.add('dragging');stage.classList.add('dragging');item.style.transform=`translate(${dx}px,${dy}px) scale(1.08)`;};
    const up=ev=>{item.removeEventListener('pointermove',move);item.removeEventListener('pointerup',up);item.removeEventListener('pointercancel',up);item.classList.remove('dragging');stage.classList.remove('dragging');
     if(!moved){item.style.transform='';return;}item.dataset.dragged='1';
     const x=ev.clientX,y=ev.clientY,zone=[...stage.querySelectorAll('.zone')].find(z=>{const r=z.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;});
     item.style.transform='';onDrop(zone||null,rect);};
    item.addEventListener('pointermove',move);item.addEventListener('pointerup',up);item.addEventListener('pointercancel',up);});
  }
  function select(item){stage.querySelectorAll('.picked').forEach(x=>x.classList.remove('picked'));selected=item;item?.classList.add('picked');stage.classList.toggle('choosing',!!item);}
  function tapOrSelect(item,onTap){item.onclick=()=>{if(item.dataset.dragged){delete item.dataset.dragged;return;}onTap();};}
  // A reference object (box or chair) on the floor. Its drop targets cover the whole frame and are
  // never drawn; the left one is the labelled "beside" target, the right one is a silent twin.
  const frameSvg=(cls,body)=>`<svg class="${cls}" viewBox="0 0 ${FRAME[0]} ${FRAME[1]}" aria-hidden="true">${body}</svg>`;
  function reference(ref,place){const R=REFS[ref],r=document.createElement('div');r.className='ref';r.dataset.ref=ref;
   r.innerHTML=frameSvg('ref-back',`<ellipse cx="85" cy="121" rx="58" ry="6" fill="#1d3b50" opacity=".08" stroke="none"/>${P.nest(R.back,35,30,100)}`)+frameSvg('ref-front',P.nest(R.front,35,30,100));
   const zones=[...Object.entries(R.zones),['beside',[0,0,35,130],'left'],['beside',[135,0,35,130],'right']];
   for(const [prep,[x,y,w,h],side]of zones){const z=el('','zone',{'aria-label':`${PREP_WORD[prep]} ${GB.OBJ[ref]}`,'data-prep':prep});if(side)z.dataset.side=side;if(side==='right'){z.setAttribute('aria-hidden','true');z.tabIndex=-1;}
    Object.assign(z.style,{left:100*x/FRAME[0]+'%',top:100*y/FRAME[1]+'%',width:100*w/FRAME[0]+'%',height:100*h/FRAME[1]+'%'});z.onclick=()=>{if(selected)place(selected,z);};r.append(z);}
   return r;}
  // Puts the toy where the preposition says: inside the box shows it peeking out, under the chair behind its legs.
  function placeInto(item,zone){const ref=zone.closest('.ref'),prep=zone.dataset.prep;let [cx,bottom,w,layer]=REFS[ref.dataset.ref].slots[prep];if(zone.dataset.side==='right')cx=FRAME[0]-cx;
   item.classList.add('placed',layer);Object.assign(item.style,{left:100*(cx-w/2)/FRAME[0]+'%',top:100*(bottom-w)/FRAME[1]+'%',width:100*w/FRAME[0]+'%',transform:''});
   if(ref.dataset.ref==='box'&&prep==='on'){ref.querySelector('.ref-back').innerHTML='';ref.querySelector('.ref-front').innerHTML=P.nest(P.solid('box'),35,30,100);}
   item.disabled=true;ref.insertBefore(item,ref.querySelector('.zone'));select(null);return ref;}
  function placing(item,zone,check){if(!zone){bad(item);return;}const ok=check(item.dataset.id,zone.dataset.prep,zone.closest('.ref').dataset.ref);if(ok){placeInto(item,zone);good(item);}else{select(null);bad(item);}}
  const SCENES={
   bear(){stage.innerHTML=`<div class="bear">${BEAR}</div>`;const bear=stage.firstChild;
    for(const [part,spots]of Object.entries(BEAR_PARTS))spots.forEach(([x,y,size,shape],i)=>{const name=`${GB.PART[part]} الدب${spots.length>1?' '+SIDE[part][i]:''}`;
     const b=el('',shape?'part '+shape:'part',{'aria-label':name,'data-id':part});Object.assign(b.style,{left:x+'%',top:y+'%',width:size+'%'});
     b.onclick=()=>{if(want()?.tap===part){b.classList.remove('right');void b.offsetWidth;good(b);}else bad(bear);};bear.append(b);});},
   cards(options,check,art=obj){const row=document.createElement('div');row.className='cards';row.style.setProperty('--n',options.length);for(const key of options){const b=el(art(key),'card-choice',{'aria-label':GB.OBJ[key]||GB.PLACE[key]||key,'data-id':key});b.onclick=()=>check(key,b);row.append(b);}stage.append(row);return row;},
   find(){stage.innerHTML='<div class="shelf"></div>';SCENES.cards(shuffle(round().options),(key,b)=>want().tap===key?good(b):bad(b));},
   train(){stage.innerHTML=`<div class="train"><span class="engine">${pic(ENGINE)}</span><span class="wagon"></span><span class="wagon"></span></div>`;
    const wagons=[...stage.querySelectorAll('.wagon')];SCENES.cards(shuffle(round().options),(key,b)=>{if(want().tap===key){wagons[step].innerHTML=obj(key);b.disabled=true;good(wagons[step]);}else bad(b);});},
   balloons(){const row=document.createElement('div');row.className='sky';const options=round().options.map((o,i)=>({...o,i}));
    for(const o of shuffle(options)){const b=el(balloon(o.color),'balloon '+o.size,{'aria-label':`بالون ${GB.COLOR[o.color][0]} ${o.size==='large'?'كبير':'صغير'}`});b.onclick=()=>{if(want().tap===o.i){b.classList.add('pop');good(b);}else bad(b);};row.append(b);}stage.append(row);},
   need(){stage.innerHTML=`<div class="need"><div class="ref friend">${BEAR}</div></div>`;const friend=stage.querySelector('.friend');const zone=el('','zone friend-zone',{'aria-label':'أعطِ الدب'});friend.append(zone);
    const give=(key,b)=>{if(want().give===key){b.classList.add('placed');zone.append(b);good(b);}else{select(null);bad(b);}};
    zone.onclick=()=>{if(selected)give(selected.dataset.id,selected);};
    const row=SCENES.cards(shuffle(round().options),()=>{});row.querySelectorAll('button').forEach(b=>{b.onclick=null;tapOrSelect(b,()=>select(b));draggable(b,z=>z?give(b.dataset.id,b):null);});},
   feed(){const r=round(),fruit=r.fruit;stage.innerHTML=`<div class="feed"><div class="ref friend" aria-hidden="true">${BEAR}</div><div class="plate-wrap"></div><div class="tray"></div></div>`;
    const plate=el(obj('plate'),'zone plate',{'aria-label':'طبق الدب'});stage.querySelector('.plate-wrap').append(plate);const tray=stage.querySelector('.tray'),count=()=>plate.querySelectorAll('.fruit').length;
    const toPlate=b=>{b.classList.add('placed');plate.append(b);select(null);},back=b=>{b.classList.remove('placed');tray.append(b);};
    for(let i=0;i<4;i++){const b=el(obj(fruit),'fruit',{'aria-label':GB.OBJ[fruit],'data-id':fruit});tapOrSelect(b,()=>b.parentElement===plate?back(b):toPlate(b));draggable(b,z=>z===plate?toPlate(b):back(b));tray.append(b);}
    plate.onclick=e=>{if(e.target===plate&&selected)toPlate(selected);};
    const check=el(icon('check'),'check-done primary',{'aria-label':'تم العدّ'});check.onclick=()=>{if(count()===want().count)good(plate);else{bad(plate);plate.querySelectorAll('.fruit').forEach(back);}};stage.querySelector('.feed').append(check);},
   // A small room: toys wait on the shelf, the box and chair stand on the floor.
   place(){const r=round();stage.innerHTML='<div class="room"><div class="shelf"><div class="spot"></div></div><div class="floor"></div></div>';const room=stage.firstChild;
    const item=el(obj(r.item),'toy',{'aria-label':GB.OBJ[r.item],'data-id':r.item});room.querySelector('.spot').append(item);
    const place=(it,z)=>placing(it,z,(id,prep,ref)=>id===r.item&&prep===want().prep&&ref===r.ref);room.querySelector('.floor').append(reference(r.ref,place));
    tapOrSelect(item,()=>select(selected===item?null:item));draggable(item,z=>place(item,z));},
   playroom(){stage.innerHTML='<div class="room playroom"><div class="shelf"><div class="spot"></div><div class="friends"></div></div><div class="floor"></div></div>';const room=stage.firstChild,spot=room.querySelector('.spot'),friends=room.querySelector('.friends');
    const place=(it,z)=>placing(it,z,(id,prep,ref)=>want()?.place===id&&want().prep===prep&&want().ref===ref);
    for(const ref of ['chair','box'])room.querySelector('.floor').append(reference(ref,place));
    for(const key of ['ball','cup','car']){const it=el(obj(key),'toy',{'aria-label':GB.OBJ[key],'data-id':key});tapOrSelect(it,()=>select(selected===it?null:it));draggable(it,z=>place(it,z));spot.append(it);}
    for(const key of ['bear','cat']){const b=el(obj(key),'friend-tap',{'aria-label':GB.OBJ[key],'data-id':key});b.onclick=()=>{if(selected){select(null);}if(want()?.tap===key){b.classList.remove('right');void b.offsetWidth;good(b);}else bad(b);};friends.append(b);}},
   signal(){const r=round();let shown;
    if(r.show==='light')shown=`<div class="light" aria-label="الضوء ${r.value==='green'?'أخضر':'أحمر'}" role="img"><i class="${r.value==='red'?'lit red':''}"></i><i class="${r.value==='green'?'lit green':''}"></i></div>`;
    else if(r.show==='ball')shown=`<div class="shown" role="img" aria-label="كرة ${r.value==='red'?'حمراء':'زرقاء'}">${obj('ball',r.value)}</div>`;
    else shown=`<div class="shown" role="img" aria-label="القطة ${r.value==='in'?'داخل':'خارج'} الصندوق">${pic(r.value==='in'?P.nest(BOX_BACK,18,30,64)+P.nest(P.art('cat'),32,14,36)+P.nest(BOX_FRONT,18,30,64):P.nest(P.art('box'),40,30,58)+P.nest(P.art('cat'),0,46,44))}</div>`;
    stage.innerHTML=`<div class="signal">${shown}</div>`;SCENES.cards(shuffle(r.options),(key,b)=>want().tap===key?good(b):bad(b));},
   trip(){stage.innerHTML=`<div class="map"><svg class="trip-road" viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true"><path d="M16 16H84V54H16Z" /></svg><span class="car" aria-hidden="true">${obj('car')}</span></div>`;const map=stage.firstChild,car=map.querySelector('.car');
    const spots={house:[16,22],tree:[84,22],flower:[84,78],pond:[16,78]};
    for(const [key,[x,y]]of Object.entries(spots)){const b=el(pic(PLACES[key]),'stop',{'aria-label':GB.PLACE[key],'data-id':key});Object.assign(b.style,{left:x+'%',top:y+'%'});b.onclick=()=>{if(want()?.tap===key){Object.assign(car.style,{left:x+'%',top:y+'%'});good(b);}else bad(b);};map.append(b);}}
  };
  function show(){stage.className='stage';stage.innerHTML='';drawStars();promptEl.textContent=words(round().prompt);selected=null;
   stage.dataset.round=round().audio;stage.tabIndex=-1;(SCENES[game.type])();say(false);stage.focus({preventScroll:true});}
  show();
  return {stop};
 }
 window.FollowGames={play,list:GB.games,art:{ENGINE,PLACES,BEAR}};
})();
