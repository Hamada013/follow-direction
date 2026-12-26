// The therapist's walk: the whole screening, resume after a reload, report, practice, offline start and page sizes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const playwright=require(process.env.APP_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),engine=process.env.APP_ENGINE||'chromium',shots=process.env.APP_SHOTS;let down=false;
const TYPE={js:'text/javascript',html:'text/html; charset=utf-8',css:'text/css',webp:'image/webp',svg:'image/svg+xml',json:'application/json',webmanifest:'application/manifest+json',m4a:'audio/mp4',mp3:'audio/mpeg',png:'image/png'};
(async()=>{
 const server=http.createServer((req,res)=>{if(down)return req.socket.destroy();const rel=decodeURIComponent(new URL(req.url,'http://local').pathname),file=path.join(root,rel.endsWith('/')?rel+'index.html':rel);
  if(!file.startsWith(root))return res.writeHead(403).end();fs.readFile(file,(e,body)=>e?res.writeHead(404).end():res.writeHead(200,{'Content-Type':TYPE[file.split('.').pop()]||'application/octet-stream'}).end(body));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await playwright[engine].launch();const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(9000);page.on('pageerror',e=>errors.push(e.message));
  await context.addInitScript(()=>{localStorage.setItem('speech-entry-v1',JSON.stringify({mode:'therapist'}));localStorage.setItem('follow-direction-therapist-v1','on');});
  const base=`http://127.0.0.1:${server.address().port}/`;await page.goto(base);
  await page.evaluate(()=>{document.querySelector('#child-name').value='نور';document.querySelector('#name-form').requestSubmit();});
  const tap=name=>page.evaluate(n=>[...document.querySelectorAll('#tabbar button')].find(b=>b.getAttribute('aria-label')===n).click(),name);
  const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow');
  const session=()=>page.evaluate(()=>{const d=JSON.parse(localStorage.getItem('follow-direction-children-v1')),s=d.children.find(c=>c.id===d.active).sessions.at(-1);return{n:s.results.length,all:s.items.length,item:FollowBank.items.find(i=>i.id===s.items[s.results.length])};});
  for(const [width,height]of [[320,568],[844,390],[1280,664],[390,844]]){await page.setViewportSize({width,height});await fits();}

  await tap('الفرز');await page.getByRole('button',{name:'ابدأ',exact:true}).click();await page.locator('.task').waitFor();
  const total=(await session()).all;assert.equal(total,33);
  for(let step=0;step<total;step++){
   if(step===5){await page.reload();await page.locator('#tabbar button').first().waitFor({state:'attached'});await tap('متابعة الجلسة');await page.locator('.task').waitFor();}
   const {n,item}=await session();assert.equal(n,step);await fits();
   assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.task image')].every(i=>i.getAttribute('href'))),'Every picture has a file');
   if(shots&&item.kind!=='observe')await page.locator('.task').screenshot({path:`${shots}/screen-${engine}-${step}.png`});
   if(item.kind==='observe')await page.getByRole('button',{name:'استجابة مستقلة',exact:true}).click();
   else{for(const key of item.answer)await page.locator('.option').nth(item.options.indexOf(key)).click();await page.getByRole('button',{name:'تسجيل والمتابعة',exact:true}).click();}
  }
  await page.getByRole('heading',{name:'التقرير',exact:true}).waitFor();await fits();
  assert.equal(await page.evaluate(()=>{const d=JSON.parse(localStorage.getItem('follow-direction-children-v1')),s=d.children.find(c=>c.id===d.active).sessions.at(-1);return s.complete&&s.results.every(r=>r.outcome==='independent');}),true);
  await tap('التدريب');assert.ok(await page.locator('.skill.passed').count()>0,'Skills passed in the screening are marked');

  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:40000});
  if(engine==='webkit')down=true;else await context.setOffline(true);
  await page.reload();await page.locator('.dash-hero h1,.today').first().waitFor();
  assert.deepEqual(errors,[]);console.log(`PASS (${engine}): 33 screening tasks, resume, report, passed skills, offline start, page sizes.`);
 }finally{await browser?.close();server.closeAllConnections?.();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
