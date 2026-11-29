/* Headless check for the "More practice" station (station 11) in Weeks 1, 2, 3 and 5.
   Usage: node test-extra-practice.js <built file> [screenshot prefix] */
const {chromium}=require('playwright');const path=require('path');
const FILE='file://'+path.resolve(process.argv[2]);const SHOT=process.argv[3];
const results=[];function ok(name,cond,info){results.push((cond?'PASS ':'FAIL ')+name+(info?'  ['+info+']':''));}
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:900}});
  const blocked=[];await ctx.route('**/*',r=>{if(r.request().url().startsWith('file://'))r.continue();else{blocked.push(r.request().url());r.abort();}});
  const p=await ctx.newPage();const errs=[];
  p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|Failed to load resource/.test(m.text()))errs.push(m.text());});p.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
  await p.goto(FILE);await p.waitForTimeout(3000);
  const E=(f,a)=>p.evaluate(f,a);
  const n=await E(()=>document.querySelectorAll('.clock a[href^="#s"]').length);
  ok('station 11 is the last station in the list',await E(()=>{const a=document.querySelectorAll('.clock a[href^="#s"]');return a[a.length-1].getAttribute('href')==='#sx';}));
  await E(()=>{const a=document.querySelectorAll('.clock a[href^="#s"]');a[a.length-1].click();});await p.waitForTimeout(1200);
  ok('only station 11 is shown',await E(()=>Array.from(document.querySelectorAll('section.station')).filter(s=>!s.hidden).map(s=>s.id).join())==='sx');
  ok('compact heading names the station',/Station 11 of 11/.test(await E(()=>document.getElementById('compactLine').textContent)),await E(()=>document.getElementById('compactLine').textContent));
  ok('last station ends the lesson',await E(()=>{const bs=document.querySelectorAll('#sx .statnav button');return bs[bs.length-1].disabled;}));
  ok('15 questions: 5 at level 1, 6 at level 2, 4 at level 3',await E(()=>[1,2,3].map(l=>document.querySelectorAll('#xp .xq[data-level="'+l+'"]').length).join())==='5,6,4');
  ok('no MathJax errors and no raw TeX',await E(()=>!document.querySelector('#sx mjx-merror')&&!/\\\(|\\\[|\\begin|\\frac/.test(document.getElementById('sx').innerText)));
  ok('every question shows typeset maths or plain text',await E(()=>document.querySelectorAll('#sx mjx-container').length)>30);
  /* a blank check, then a wrong answer, which opens the hint */
  const first=await E(()=>{const q=document.querySelector('#xp .xq');q.querySelector('.xcheck').click();return q.querySelector('.xfb').textContent;});
  ok('blank check asks for an answer',/first/.test(first),first);
  const wrong=await E(()=>{const out=[];document.querySelectorAll('#xp .xq').forEach(q=>{
    const ins=q.querySelectorAll('.xin');if(ins.length){ins.forEach(i=>{i.value='987';});}
    else{const o=Array.from(q.querySelectorAll('.xopt')).find(x=>x.dataset.right!=='1');o.click();}
    q.querySelector('.xcheck').click();out.push(/Not yet/.test(q.querySelector('.xfb').textContent)&&!q.querySelector('.xhint').hidden&&q.dataset.ok!=='1');});return out;});
  ok('a wrong answer is marked wrong and opens the hint',wrong.length===15&&wrong.every(Boolean),wrong.join());
  ok('score is 0 after wrong answers',/^0 of 15/.test(await E(()=>document.getElementById('xscore').textContent)));
  ok('words are refused',await E(()=>{const q=Array.from(document.querySelectorAll('#xp .xq')).find(q=>q.querySelector('.xin'));q.querySelectorAll('.xin').forEach(i=>{i.value='abc';});q.querySelector('.xcheck').click();return /numbers only/.test(q.querySelector('.xfb').textContent);}));
  /* the stored answers, typed as fractions and then as decimals */
  for(const mode of ['fraction','decimal']){
    await E(()=>document.getElementById('xReset').click());
    const res=await E(mode=>{document.querySelectorAll('#xp .xq').forEach(q=>{
      q.querySelectorAll('.xin').forEach(i=>{let a=i.dataset.ans;if(mode==='decimal'&&a.includes('/')){const t=a.split('/');a=String(Math.round(t[0]/t[1]*1000)/1000);}i.value=a;});
      const o=q.querySelector('.xopt[data-right="1"]');if(o)o.click();
      q.querySelector('.xcheck').click();});return document.getElementById('xscore').textContent;},mode);
    ok('all 15 correct with '+mode+' answers',res==='All 15 correct',res);
  }
  ok('level filter shows only that level',await E(()=>{document.querySelector('.xlev[data-level="3"]').click();const v=Array.from(document.querySelectorAll('#xp .xq')).filter(q=>!q.hidden);const r=v.length===4&&v.every(q=>q.dataset.level==='3')&&document.getElementById('xscore').textContent==='All 4 correct';document.querySelector('.xlev[data-level="all"]').click();return r;}));
  ok('show every working opens 15 solutions',await E(()=>{document.getElementById('xReveal').click();return document.querySelectorAll('#xp .xsol:not([hidden])').length;})===15);
  await p.waitForTimeout(400);
  if(SHOT)await p.screenshot({path:SHOT+'-1440.png',fullPage:true});
  for(const w of [1440,768,390]){
    await p.setViewportSize({width:w,height:900});await p.waitForTimeout(400);
    const over=await E(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    ok('no sideways scrolling at '+w,over<=1,'overflow '+over);
    if(SHOT&&w===390)await p.screenshot({path:SHOT+'-390.png',fullPage:true});
  }
  ok('clear resets everything',await E(()=>{document.getElementById('xReset').click();return /^0 of 15/.test(document.getElementById('xscore').textContent)&&!document.querySelector('#xp .xsol:not([hidden])')&&Array.from(document.querySelectorAll('#xp .xin')).every(i=>!i.value);}));
  ok('arrow keys do not leave the station while typing',await (async()=>{await p.setViewportSize({width:1440,height:900});await p.focus('#xp .xin');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(200);return await E(()=>!document.getElementById('sx').hidden);})());
  ok('no console errors',errs.length===0,errs.slice(0,3).join(' | '));
  await b.close();
  console.log(results.join('\n'));
  console.log(results.filter(r=>r.startsWith('FAIL')).length+' failed of '+results.length);
})();
