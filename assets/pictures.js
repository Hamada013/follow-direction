((root)=>{
 'use strict';
 // Picture cards for spoken directions: one drawing per step, built from the direction's own words.
 // Every observed direction in the bank must be drawable; tests/pictures.cjs checks this.
 const bank=root.FollowBank||(typeof require!=='undefined'?require('./bank.js'):null);
 const SKIN='#fbe3cc',SHIRT='#cfe6f4',MARK='#38a3dc';
 const COLORS={حمراء:'red',زرقاء:'blue',صفراء:'yellow',خضراء:'green'};
 // A cartoon picture of كلمة (assets/images); the child on the cards is a boy or a girl like the child who plays.
 const img=(name,x=0,y=0,w=100)=>`<image href="assets/images/${name}.webp" x="${x}" y="${y}" width="${w}" height="${w}"/>`;
 const kid=()=>(root.FollowPraise?root.FollowPraise.kind():root.SuiteChild?.active?.().gender==='female'?'girl':'boy')||'boy';
 const strip=s=>String(s).replace(/[ً-ْٰ]/g,'').replace(/[.。]+$/,'').trim();
 const nest=(drawing,x,y,w)=>`<g transform="translate(${x} ${y}) scale(${w/100})">${drawing}</g>`;
 const objects=new Map(Object.entries(bank.objects).map(([key,o])=>['ال'+strip(o.label),key]));
 // The ball and the car also come in four colours (001-red.webp …).
 const COLOURED=new Set(['ball','car']);
 const art=(key,color)=>color&&COLOURED.has(key)?img(bank.objects[key].image+(key==='car'&&color==='red'?'':'-'+color)):bank.objects[key].drawing;
 const openBook='<path d="M6 30c16-6 30-4 44 4 14-8 28-10 44-4v56c-16-6-30-4-44 4-14-8-28-10-44-4Z" fill="#5fae86"/><path d="M12 25c14-5 27-3 38 4v54c-11-7-24-9-38-4ZM88 25c-14-5-27-3-38 4v54c11-7 24-9 38-4Z" fill="#fffdf6"/><path d="M19 38c8-2 15-1 23 2m-23 9c8-2 15-1 23 2m-23 9c8-2 15-1 23 2M58 40c8-3 15-4 23-2m-23 11c8-3 15-4 23-2m-23 11c8-3 15-4 23-2" opacity=".4"/><path d="M50 29v54" fill="#1d3b50" opacity=".13" stroke="none"/><path d="M64 80l3 12 4-5 4 4-2-13" fill="#e57b6e"/>';
 // The box is drawn in two layers, its inside and its front, so a toy placed inside peeks out of it.
 const layers=key=>key==='box'?[img('006-back'),img('006-front')]:['',art(key)];
 // Closed, so a toy can stand on top of it.
 const closedBox=img('006-closed'),solid=(key,color)=>key==='box'?closedBox:art(key,color);

 // Picture cards are drawn big and bold for small cards (104–200 px), and they move like a model
 // prompt: a frame shows the start, then the action happens and the end holds. The resting look of
 // every card is its end frame, so with reduced motion (animation off) the card still shows the action.
 // Classes used by the animation (assets/games.css): .pa start frame, .pb end frame, .pf/.pg two frames
 // that alternate (clap, wave), .pm a piece that moves from --dx/--dy to its place, .pt a pointing hand
 // that taps, .pk a glow on the part to touch.
 const PANTS='#7fa7c9',HAIR='#3d5566',CHEEK='#f0a39a';
 const swap=(from,to)=>`<g class="pa">${from}</g><g class="pb">${to}</g>`;
 const flip=(one,two)=>`<g class="pf">${one}</g><g class="pg">${two}</g>`;
 const moving=(dx,dy,body)=>`<g class="pm" style="--dx:${dx}px;--dy:${dy}px">${body}</g>`;
 const glow=(x,y,r=8)=>`<circle class="pk" cx="${x}" cy="${y}" r="${r}" fill="${MARK}" fill-opacity=".6" stroke="${MARK}" stroke-width="2"/>`;
 // Thick limbs: a dark outline with a coloured core.
 const limb=(d,color=SKIN)=>`<path d="${d}" stroke-width="9"/><path d="${d}" stroke="${color}" stroke-width="5.5"/>`;
 const hand=(x,y)=>`<circle cx="${x}" cy="${y}" r="4.6" fill="${SKIN}"/>`;
 const arm=(d,[x,y])=>limb(d)+hand(x,y);
 // A pointing hand whose fingertip is at (x,y); the hand lies along angle a (0 = below the tip).
 // A pointing hand whose fingertip is at (x,y): the index finger, then the closed hand with its thumb.
 // The hand lies along angle a (0 = straight below the tip).
 const pointer=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><g class="pt"><path d="M-3.4 3a3.4 3.4 0 0 1 6.8 0v13h-6.8Z" fill="${SKIN}"/><rect x="-8" y="13" width="17" height="15" rx="6" fill="${SKIN}"/><path d="M-8 16.5c-5 0-6 6-1 6.5" fill="${SKIN}"/><path d="M3.4 18.5h5.6M3.4 23h5.6" stroke-width="1.8"/></g></g>`;
 const REST=[arm('M39 46 33 66',[32,69]),arm('M61 46l6 20',[68,69])];
 // A front-facing child: big head, short body, thick arms and legs.
 function figure({arms=REST.join(''),legs,mark='',extra='',under=''}={}){
  const lg=legs??(limb('M45 70v21',PANTS)+limb('M55 70v21',PANTS)+'<ellipse cx="43" cy="94" rx="6" ry="3.4" fill="'+HAIR+'"/><ellipse cx="57" cy="94" rx="6" ry="3.4" fill="'+HAIR+'"/>');
  return `${under}${lg}<path d="M38 44q12-5 24 0l3 28H35Z" fill="${SHIRT}"/>${mark}${img('face-'+kid(),29,0,42)}${arms}${extra}`;
 }
 // The parts of the head on the child's face: where the glow sits and where the fingertip lands (with the hand's angle).
 const FACE={رأسك:{at:[50,12],tip:[54,10],a:-150,r:10},شعرك:{at:[24,24],tip:[25,23],a:150,r:9},أنفك:{at:[50,63],tip:[52,65],a:-35,r:7},
  أذنك:{at:[92,64],tip:[93,66],a:35,r:8},خدك:{at:[70,72],tip:[71,74],a:-35,r:8},ذقنك:{at:[49,89],tip:[51,90],a:-60,r:8}};
 // The parts of the body, each with its own picture.
 const BODY_PART={كتفك:{img:'shoulder',at:[34,34],tip:[36,33],a:-150,r:10},بطنك:{img:'tummy',at:[50,46],tip:[52,47],a:-35,r:9},ركبتك:{img:'knee',at:[52,36],tip:[54,38],a:-50,r:11},قدمك:{img:'foot',at:[48,44],tip:[50,46],a:-20,r:12}};
 const SPOTS={...FACE,...BODY_PART},PARTS=Object.fromEntries(Object.entries(SPOTS).map(([k,v])=>[k,v.at]));
 const touch=part=>{const f=SPOTS[part];return `<g transform="translate(9 9) scale(.82)">${img(f.img||'face-'+kid())}${glow(...f.at,f.r)}${pointer(...f.tip,f.a)}</g>`;};
 const OPEN=img('hand',10,10,80);
 const FIST=`<rect x="31" y="38" width="38" height="36" rx="13" fill="${SKIN}"/><path d="M41 38v11M50 38v11M59 38v11M31 58h15c4 0 4 6 0 6h-7"/>`;
 const UP=arm('M39 46 31 30 29 14',[29,11])+arm('M61 46l8-16 2-16',[71,11]);
 const BODY={
  get clap(){return figure({arms:flip(arm('M39 46 30 54 24 50',[22,49])+arm('M61 46l9 8 6-4',[78,49]),arm('M39 46 41 58 47 52',[47.5,51])+arm('M61 46 59 58 53 52',[52.5,51])+`<path d="M43 44l-4-5m18 5 4-5M50 43v-6" stroke="${MARK}" stroke-width="3"/>`)});},
  get wave(){return figure({arms:REST[0]+flip(arm('M61 46 72 34 70 18',[70,15]),arm('M61 46 72 34 78 19',[79,16]))+`<path d="M84 8q5 6 0 12m5-15q8 9 0 18" stroke="${MARK}" stroke-width="3"/>`});},
  get raise(){return figure({arms:swap(REST.join(''),UP)});},
  get raiseOne(){return figure({arms:REST[0]+swap(REST[1],arm('M61 46l8-16 2-16',[71,11]))});},
  get lower(){return figure({arms:swap(UP,REST.join(''))});},
  get mouth(){return swap(img('face-boy',5,5,90),img('face-boy',5,5,90)+'<g transform="translate(5 5) scale(.9)"><ellipse cx="50" cy="78" rx="9" ry="8" fill="#9b3d3d"/><path d="M43 82q7-5 14 0q-7 5-14 0Z" fill="#ef8f8f" stroke="none"/></g>');},
  get smile(){return swap(img('lips',10,10,80),img('teeth',10,10,80));},
  get self(){return figure({mark:glow(50,56,8),arms:REST[0]+swap(REST[1],arm('M61 46 68 58 55 56',[54,56]))});},
  get table(){return figure({under:'',arms:swap(arm('M39 46 30 54',[28,56])+arm('M61 46l9 8',[72,56]),arm('M39 46 36 66',[35,68])+arm('M61 46l3 20',[65,68])),extra:'<path d="M14 70h72" stroke-width="5"/><path d="M20 70v26m60-26v26" stroke-width="4.5"/>'});},
  get open(){return swap(FIST,OPEN);},
  get close(){return swap(OPEN,FIST);},
 };
 const ACTIONS={'صفق':'clap','صفق بيديك':'clap','لوح':'wave','لوح بيدك':'wave','ارفع يديك':'raise','ارفعها':'raiseOne','أنزل يديك':'lower','أنزلهما':'lower','افتح فمك':'mouth','ابتسم':'smile','أشر إلى نفسك':'self','ضع يديك على الطاولة':'table','افتح يدك':'open','أغلق يدك':'close','أغلقها':'close'};
 const PREPS={داخل:'in',في:'in',فوق:'on',تحت:'under',بجانب:'beside',أمام:'front',خلف:'behind',خارج:'out'};
 // X placed relative to Y. When the card shows an action (`move`), X travels to its place.
 function scene(x,prep,y,move=true,colorX){
  const X=art(x,colorX),Y=solid(y),go=(dx,dy,body)=>move?moving(dx,dy,body):body;
  switch(prep){
   case 'in':{const [back,front]=layers(y);return nest(back,14,26,72)+go(0,-32,nest(X,32,35,36))+nest(front,14,26,72);}
   case 'on':return y==='chair'?nest(Y,14,28,72)+go(-30,-20,nest(X,34,28,34)):nest(Y,20,40,60)+go(-26,-20,nest(X,33,y==='plate'?32:20,34));
   case 'under':return go(-40,0,nest(X,38,66,30))+nest(Y,8,2,84);
   case 'beside':return nest(Y,42,26,54)+go(0,-30,nest(X,6,50,32));
   case 'front':return nest(Y,26,12,52)+go(0,18,nest(X,32,48,40));
   case 'behind':return go(-30,0,nest(X,44,14,36))+nest(Y,16,30,66);
   case 'out':return nest(Y,44,32,52)+go(30,-14,nest(X,4,54,30));
  }
  throw Error('Unknown position '+prep);
 }
 const between=(x,a,b)=>nest(art(a),2,44,30)+nest(art(b),68,44,30)+`<circle cx="50" cy="58" r="17" fill="${MARK}" stroke="none" opacity=".35"/>`+moving(0,-34,nest(art(x),36,42,28));
 const give=x=>`<g transform="translate(46 0)">${nest(OPEN,12,26,42)}</g>`+moving(-30,0,nest(art(x),8,24,50));
 const count=(x,n)=>n===1?nest(art(x),20,20,60):Array.from({length:n},(_,i)=>nest(art(x),(100-n*32)/2+i*32,30,32)).join('');
 const noun=word=>{const key=objects.get(word);if(!key)throw Error('Unknown object '+word);return key;};
 const WORDS='(ال[^\\s،]+(?: الأسنان)?)';

 // One action: a body movement, giving a toy, or placing a toy. `ctx` remembers "it".
 function action(text,ctx){
  if(ACTIONS[text])return BODY[ACTIONS[text]];
  let m=text.match(/^المس (\S+)$/);if(m&&PARTS[m[1]])return touch(m[1]);
  m=text.match(new RegExp('^أعطني '+WORDS+'$'));if(m){const x=noun(m[1]);ctx.it=x;return give(x);}
  m=text.match(new RegExp('^ضع '+WORDS+' بين '+WORDS+' و'+WORDS+'$'));if(m)return between(noun(m[1]),noun(m[2]),noun(m[3]));
  m=text.match(new RegExp('^ضع(ها|ه)?(?: '+WORDS+')? (\\S+) '+WORDS+'$'));
  if(m&&PREPS[m[3]]){const x=m[2]?noun(m[2]):ctx.it;if(!x)throw Error('No object for '+text);ctx.it=x;return scene(x,PREPS[m[3]],noun(m[4]));}
  throw Error('Unknown action '+text);
 }
 // A condition the child can see: a colour, a position, a number, or an open/closed book.
 function condition(text,ctx){
  let m=text.match(new RegExp('^كانت? '+WORDS+' (حمراء|زرقاء|صفراء|خضراء)$'));if(m){const x=noun(m[1]);Object.assign(ctx,{it:x,ref:null});return nest(art(x,COLORS[m[2]]),18,18,64);}
  m=text.match(/^كانت? (حمراء|زرقاء|صفراء|خضراء)$/);if(m&&ctx.it)return nest(art(ctx.it,COLORS[m[1]]),18,18,64);
  m=text.match(new RegExp('^كانت? '+WORDS+' (\\S+) '+WORDS+'$'));if(m&&PREPS[m[2]]){const x=noun(m[1]),y=noun(m[3]);Object.assign(ctx,{it:x,ref:y});return scene(x,PREPS[m[2]],y,false);}
  m=text.match(/^كانت? (تحته|خارجه|فوقه|داخله)$/);if(m&&ctx.it&&ctx.ref)return scene(ctx.it,PREPS[m[1].slice(0,-1)],ctx.ref,false);
  m=text.match(/^كانت? هناك (\S+)(?: واحدة)?$/);
  if(m){const word=m[1];if(word==='كوبان'){ctx.it='cup';return count('cup',2);}const x=noun('ال'+word);ctx.it=x;return count(x,1);}
  m=text.match(/^كان(?: الكتاب)? (مفتوحا|مغلقا)$/);if(m&&(text.includes('الكتاب')||ctx.it==='book')){ctx.it='book';return m[1]==='مفتوحا'?nest(openBook,14,14,72):nest(art('book'),14,14,72);}
  throw Error('Unknown condition '+text);
 }
 const svg=body=>`<svg class="picture" viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
 // Returns either ordered steps or "if … then …" branches, each with its own words.
 function describe(prompt){
  const text=String(prompt).trim(),ctx={};
  if(strip(text).startsWith('إذا')){
   const branches=text.split(/\.\s*/).filter(Boolean).map(clause=>{
    const m=clause.trim().match(/^(و?إذا [^،]+)،\s*(.+)$/);if(!m)throw Error('Unknown condition '+clause);
    const when=strip(m[1]).replace(/^و?إذا /,'');
    return {when:{svg:svg(condition(when,ctx)),text:m[1].trim()},then:{svg:svg(action(strip(m[2]),ctx)),text:m[2].trim()}};
   });
   return {type:'condition',branches};
  }
  const parts=text.replace(/[.]+$/,'').split(/،\s*ثم\s*/);
  return {type:'steps',steps:parts.map(part=>({svg:svg(action(strip(part),ctx)),text:part.trim()}))};
 }
 const api={describe,img,solid,touch,art,layers,strip,svg,nest,COLORS,BODY,PARTS,FACE};
 if(typeof module!=='undefined')module.exports=api;else root.FollowPictures=api;
})(globalThis);
