'use strict';
// Plays every mini-game to the end with taps, finger drags and tap-then-tap placement,
// then walks the first day of the daily plan, including the next-day lock and the adult unlock.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const playwright=require(process.env.APP_PLAYWRIGHT||'playwright');
const GB=require('../assets/game-bank.js'),root=path.resolve(__dirname,'..'),engine=process.env.APP_ENGINE||'chromium',[vw,vh]=(process.env.APP_VIEWPORT||'1024x768').split('x').map(Number);
const types={js:'text/javascript',css:'text/css',html:'text/html',webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json'};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(new URL(req.url,'http://local').pathname);if(p.endsWith('/'))p+='index.html';const file=path.join(root,p);if(!file.startsWith(root)){res.writeHead(403).end();return;}fs.readFile(file,(e,body)=>{if(e){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':types[p.split('.').pop()]||'application/octet-stream'});res.end(body);});});
const rounds=new Map(GB.games.flatMap(g=>g.rounds.map(r=>[r.audio,{...r,type:g.type}])));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await playwright[engine].launch(engine==='chromium'?{headless:true}:{headless:true});
  const context=await browser.newContext({viewport:{width:vw,height:vh},hasTouch:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await context.addInitScript(()=>localStorage.setItem('speech-entry-v1',JSON.stringify({mode:'therapist'})));await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.evaluate(name=>{document.querySelector('#child-name').value=name;document.querySelector('#name-form').requestSubmit();},'سما');
  const noOverflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow');
  let dragTurn=0;const bearSide={};
  async function drag(from,to){const a=await from.boundingBox(),b=await to.boundingBox();await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(a.x+a.width/2+12,a.y+a.height/2+12,{steps:3});await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:8});await page.mouse.up();}
  async function place(item,zone){if(dragTurn++%2)await drag(item,zone);else{await item.click();await zone.click();}}
  const OBJ=GB.OBJ,PREP={in:'داخل',on:'فوق',under:'تحت',beside:'بجانب'};
  async function playRound(){
   await noOverflow();const stage=page.locator('.stage'),id=await stage.getAttribute('data-round'),r=rounds.get(id);assert.ok(r,'Known round '+id);
   for(const s of r.steps){
    if(r.type==='bear'){// Paired parts (hands, ears, eyes, feet, cheeks) have two spots; take turns so both sides are proved right.
     const spots=stage.locator(`.part[data-id="${s.tap}"]`),n=await spots.count();assert.ok(n>=1,'Spot for '+s.tap);if(n>1)bearSide[s.tap]=(bearSide[s.tap]??-1)+1;await spots.nth(n>1?bearSide[s.tap]%n:0).click();}
    else if(r.type==='balloons'){const o=r.options[s.tap];await stage.getByRole('button',{name:`بالون ${GB.COLOR[o.color][0]} ${o.size==='large'?'كبير':'صغير'}`,exact:true}).first().click();}
    else if(r.type==='feed'){const fruit=stage.locator('.tray .fruit');for(let i=0;i<s.count;i++)await fruit.first().click();await stage.getByRole('button',{name:'تم العدّ'}).click();}
    else if(r.type==='need'){await place(stage.locator(`.card-choice[data-id="${s.give}"]`),stage.getByRole('button',{name:'أعطِ الدب'}));}
    else if(s.place){await place(stage.locator(`.spot [data-id="${s.place}"]`),stage.getByRole('button',{name:`${PREP[s.prep]} ${OBJ[s.ref||r.ref]}`,exact:true}));}
    else if(r.type==='trip'){await stage.getByRole('button',{name:GB.PLACE[s.tap],exact:true}).click();}
    else await stage.locator(`[data-id="${s.tap}"]`).first().click();
   }
   await page.waitForFunction(old=>document.querySelector('.game-done')||document.querySelector('.stage')?.dataset.round!==old,id);
  }
  // The app's own tab bar is hidden behind the shared footer, so its buttons are pressed from the page.
  const tab=name=>page.evaluate(n=>[...document.querySelectorAll('#tabbar button')].find(b=>b.getAttribute('aria-label')===n).click(),name);
  const ROUNDS=4; // the easy level
  // APP_GAMES=a-b plays only those games (parts can run side by side).
  const [from,to]=(process.env.APP_GAMES||`1-${GB.games.length}`).split('-').map(Number),chosen=GB.games.slice(from-1,to);
  await tab('الألعاب');
  for(const g of chosen){
   await page.locator('.game-card',{hasText:g.title}).first().click();await page.locator('.stage').waitFor();
   if(g.type==='find'){// A wrong choice shakes and does not advance the round.
    const id=await page.locator('.stage').getAttribute('data-round'),r=rounds.get(id),wrong=r.options.find(o=>o!==r.steps[0].tap);
    await page.locator(`.stage [data-id="${wrong}"]`).click();assert.equal(await page.locator('.stage').getAttribute('data-round'),id);assert.equal(await page.locator('.game-stars .on').count(),0);}
   for(let i=0;i<ROUNDS;i++)await playRound();
   if(g.type==='find'){await page.locator('.again-tag').waitFor();await playRound();}
   await page.locator('.game-done').waitFor();await noOverflow();await page.getByRole('button',{name:'تم',exact:true}).click();await page.locator('.game-grid').waitFor();
  }
  const played=await page.evaluate(()=>{const d=JSON.parse(localStorage.getItem('follow-direction-children-v1'));return d.children.find(c=>c.id===d.active).games;});
  assert.equal(played.length,chosen.length);assert.ok(played.every(g=>g.rounds===ROUNDS&&g.firstTry<=ROUNDS));
  if(played.some(g=>g.group==='objects'))assert.equal(played.find(g=>g.group==='objects').firstTry,ROUNDS-1,'The round with a wrong first tap is not a first-try success');

  // Day 1 of the plan: two practice directions (easy level), picture help recorded as help, then the day's game.
  const child=()=>page.evaluate(()=>{const d=JSON.parse(localStorage.getItem('follow-direction-children-v1'));return d.children.find(c=>c.id===d.active);});
  await tab('الرئيسية');await page.getByRole('button',{name:'ابدأ تمرين اليوم',exact:true}).click();
  await page.getByRole('button',{name:'عرض بطاقات مصوّرة (مساعدة)'}).click();await page.locator('.pic-card').first().waitFor();
  for(let i=0;i<2;i++)await page.getByRole('button',{name:'استجابة مستقلة',exact:true}).click();
  await page.locator('.task.again').waitFor();await page.getByRole('button',{name:'تم، التالي',exact:true}).click();
  const s1=(await child()).sessions.at(-1);assert.equal(s1.items.length,2);assert.equal(s1.day,0);
  assert.deepEqual(s1.results.map(r=>r.outcome),['help','independent']);
  await page.locator('.day-step.now').click();await page.waitForTimeout(300);if(await page.locator('.interlude').count())await page.locator('.interlude .ring-go').click();
  for(let i=0;i<ROUNDS;i++)await playRound();await page.getByRole('button',{name:'تم',exact:true}).click();
  const done=(await child()).program.done;assert.ok(done['0:0']&&done['0:1'],'Both steps of day 1 are saved');
  // The day ends with a well-done window.
  await page.locator('#modal .cheer').waitFor();await page.locator('#modal').getByRole('button',{name:'تم',exact:true}).click();
  await tab('الرئيسية');await page.locator('.today').waitFor();
  // The lock: closed, only the reached days open; 013 opens every day; it stays open after a reload.
  await tab('الطريق');assert.ok(await page.locator('.station.locked').count()>0,'Later days are locked');
  await page.locator('#toolbar .lock-switch').click();await page.locator('#therapist-code').fill('123');await page.getByRole('button',{name:'فتح الكل'}).click();await page.getByText('الرمز غير صحيح.').waitFor();
  await page.locator('#therapist-code').fill('013');await page.getByRole('button',{name:'فتح الكل'}).click();await page.locator('.road').waitFor();
  assert.equal(await page.locator('.station.locked').count(),0);
  await page.reload();await page.locator('#tabbar button').first().waitFor({state:'attached'});await tab('الطريق');assert.equal(await page.locator('.station.locked').count(),0,'Therapist mode stays on after a reload');
  await tab('التقرير');await page.locator('.overview').waitFor();assert.equal(await page.locator('.profile-row:not(.head)').count(),11);await noOverflow();
  assert.deepEqual(errors,[]);
  console.log(`${engine}: ${chosen.length} mini-games, drag and tap placement, daily plan lock and adult unlock passed`);
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
