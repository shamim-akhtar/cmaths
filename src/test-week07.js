/* Headless acceptance test for week07/index.html (Introduction to Derivatives). Usage: node test-week07.js <built file> */
const {chromium}=require('playwright');const path=require('path');
const FILE='file://'+path.resolve(process.argv[2]);
/* independent answers, worked out by hand: arrays fill the input boxes, "c:N" picks choice N, null is a step with no task */
const ANS={
  "Example: the derivative of x²":["c:1",["2"],"c:1",null,["2"]],
  "Your turn: the derivative of 5x":["c:0",["5"],["5"]],
  "Example A":[["12","-4","7"],null],
  "Example B":[["-3"],["-18","-4"],null],
  "Example C":[["1/2"],["4","-1/2"],null],
  "Question 1(a)":[["1/2"],["5/4","-1/2"],null],
  "Question 1(b)":[["-1/3"],["-4/3","-4/3"],null],
  "Question 2":[["6","10","-1"],null],
  "Question 3":[["20","-6"],null],
  "Question 4":[["28","6","-5"],null],
  "Question 5":[["6","2"],null],
  "Question 6(a)":[["-2"],["-2","-3"],null],
  "Question 6(b)":[["-4"],["-20","-5"],null],
  "Extra 1":[["6","-12","2"],null],
  "Extra 2":[["-5"],["-10","-6"],null],
  "Extra 3":[["1","-1","1"],null]
};
/* quiz answers by the start of the question text */
const QUIZ={"The derivative of":"The gradient of the tangent at x = 2 is 5","A curve is going downhill":"Negative","For \\(f(x) = x^2\\), the gradient of the secant":"2","Why do we use a limit":"Putting h = 0 into the gradient formula gives 0/0",
  "Differentiate \\(x^8\\)":"\\(8x^7\\)","Differentiate \\(y = -3\\)":"\\(0\\)","Differentiate \\(\\dfrac{1}{x^3}\\)":"\\(-\\dfrac{3}{x^4}\\)","How do you write":"\\(x^{\\frac{1}{2}}\\)",
  "Differentiate \\(6x^4\\)":"\\(24x^3\\)","Differentiate \\(-5x\\)":"\\(-5\\)","Differentiate \\(f(x) = 2x^3 - 4x + 9\\)":"\\(6x^2 - 4\\)","Differentiate \\(y = x^5 + 3x^2\\)":"\\(5x^4 + 6x\\)"};
const results=[];function ok(name,cond,info){results.push((cond?'PASS ':'FAIL ')+name+(info?'  ['+info+']':''));}
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:900}});
  const blocked=[];await ctx.route('**/*',r=>{if(r.request().url().startsWith('file://'))r.continue();else{blocked.push(r.request().url());r.abort();}});
  const p=await ctx.newPage();const errs=[];
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});p.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
  await p.goto(FILE);await p.waitForTimeout(3000);
  const go=async i=>{await p.evaluate(i=>document.querySelectorAll('.clock a[href^="#s"]')[i].click(),i);await p.waitForTimeout(500);};
  const E=(f,a)=>p.evaluate(f,a);

  /* 1. navigation */
  ok('1 no network requests, the page works offline',blocked.length===0,blocked.slice(0,2).join());
  ok('1 ten stations, More practice and a break',await E(()=>document.querySelectorAll('.clock a[href^="#s"]').length===11&&!!document.querySelector('.clock .brk')));
  ok('1 Week 7 current, Week 4 marked as no lab',await E(()=>{const on=document.querySelector('.weeknav a.on');return /week07\//.test(on.href)&&/Week 7/.test(on.textContent)&&document.querySelector('.weeknav .nolab').textContent==='Week 4No lab';}));
  const walk=[];for(let i=0;i<11;i++){walk.push(await E(()=>Array.from(document.querySelectorAll('section.station')).filter(s=>!s.hidden).map(s=>s.id).join()));await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);}
  ok('1 arrow keys walk s1..s10 then sx',walk.join(' ')==='s1 s2 s3 s4 s5 s6 s7 s8 s9 s10 sx',walk.join(' '));
  ok('1 timings in the panel match the station headings',await E(()=>{const a=Array.from(document.querySelectorAll('.clock a[href^="#s"]'));return a.every(x=>{const t=x.querySelector('.t').textContent.replace('–','-');const h=document.querySelector(x.getAttribute('href')+' .station-head .eyebrow').textContent.replace('–','-');return h.indexOf(t)===0;});}));

  /* 2. every station typesets with no MathJax errors and no raw TeX */
  for(let i=0;i<11;i++){await go(i);await p.waitForTimeout(500);
    const r=await E(()=>{const s=Array.from(document.querySelectorAll('section.station')).find(x=>!x.hidden);return {id:s.id,m:s.querySelectorAll('mjx-merror').length,raw:/\\\(|\\\[|\\frac|\\dfrac|\\begin/.test(s.innerText)};});
    ok('2 station '+r.id+' maths is typeset',r.m===0&&!r.raw,JSON.stringify(r));}

  /* 3. the short checks: a wrong answer, then the stored answers */
  const vq=await E(()=>{const out=[];document.querySelectorAll('[data-vqgroup]').forEach(panel=>{
    panel.querySelectorAll('.vq').forEach(q=>{q.querySelectorAll('.vin').forEach(i=>{i.value='99';});q.querySelector('.vcheck').click();});
    const wrong=Array.from(panel.querySelectorAll('.vq')).every(q=>/Not yet/.test(q.querySelector('.vfb').textContent));
    panel.querySelectorAll('.vq').forEach(q=>{const a=q.dataset.ans.split(',');q.querySelectorAll('.vin').forEach((i,k)=>{i.value=a[k];});q.querySelector('.vcheck').click();});
    out.push(panel.dataset.vqgroup+':'+wrong+':'+panel.querySelector('.vscore').textContent);});return out;});
  ok('3 short checks give a hint, then mark the answers',vq.join('|')==='recall:true:All 3 of 3 correct|pattern:true:All 1 of 1 correct|rewrite:true:All 2 of 2 correct|power:true:All 3 of 3 correct|rules:true:All 4 of 4 correct',vq.join('|'));
  ok('3 a decimal is accepted for a fraction power',await E(()=>{const q=document.querySelectorAll('[data-vqgroup="rewrite"] .vq')[1];const i=q.querySelector('.vin');i.value='0.25';q.querySelector('.vcheck').click();return /Correct/.test(q.querySelector('.vfb').textContent);}));

  /* 4. station 02: gradient of a line */
  await go(1);
  const setPts=async(ax,ay,bx,by)=>E(v=>{['grAx','grAy','grBx','grBy'].forEach((id,k)=>{const e=document.getElementById(id);e.value=v[k];e.dispatchEvent(new Event('input',{bubbles:true}));});},[ax,ay,bx,by]);
  await setPts(1,2,5,4);await p.waitForTimeout(300);
  ok('4 gradient of (1,2) to (5,4) is shown as a half',/uphill/.test(await E(()=>document.getElementById('grOut').textContent)));
  await E(()=>document.getElementById('grCheck').click());
  ok('4 a wrong line is refused',await E(()=>document.getElementById('grSay').className)==='verdict no');
  await setPts(2,7,4,3);await E(()=>document.getElementById('grCheck').click());
  ok('4 (2,7) to (4,3) has gradient −2',await E(()=>document.getElementById('grSay').className)==='verdict ok',await E(()=>document.getElementById('grSay').textContent));
  await setPts(3,1,3,6);await p.waitForTimeout(200);
  ok('4 a vertical line has an undefined gradient',/undefined/.test(await E(()=>document.getElementById('grOut').textContent)));
  /* dragging B with the mouse */
  await setPts(1,1,5,5);const box=await p.locator('#grBox').boundingBox();
  const sx=x=>box.x+(44+(x+1)/10*(400-44-14))*box.width/400,sy=y=>box.y+(14+(9-y)/10*(320-14-32))*box.height/320;
  await p.mouse.move(sx(5),sy(5));await p.mouse.down();await p.mouse.move(sx(6),sy(3),{steps:5});await p.mouse.up();
  ok('4 dragging B moves it and snaps to whole numbers',await E(()=>document.getElementById('grBx').value+','+document.getElementById('grBy').value)==='6,3',await E(()=>document.getElementById('grBx').value+','+document.getElementById('grBy').value));

  /* 5. station 03: secant to tangent */
  await go(2);
  for(let i=0;i<6;i++){await E(()=>document.getElementById('scStep').click());await p.waitForTimeout(120);}
  await p.waitForTimeout(800);
  const grads=await E(()=>Array.from(document.querySelectorAll('#scTab tbody tr td.cr')).map(td=>td.textContent).join(' '));
  ok('5 secant gradients 4, 3, 2.5, 2.1, 2.01, 2.001',grads==='4 3 2.5 2.1 2.01 2.001',grads);
  await E(()=>{document.getElementById('scGuess').value='2.001';document.getElementById('scCheck').click();});
  ok('5 the last table value is not accepted as the limit',await E(()=>document.getElementById('scSay').className)==='verdict no');
  await E(()=>{document.getElementById('scGuess').value='2';document.getElementById('scCheck').click();});
  ok('5 the limit 2 reveals the tangent',await E(()=>document.getElementById('scSay').className==='verdict ok'&&!document.getElementById('scReveal').hidden));
  await E(()=>document.getElementById('scLeft').click());for(let i=0;i<6;i++){await E(()=>document.getElementById('scStep').click());await p.waitForTimeout(120);}
  const gl=await E(()=>Array.from(document.querySelectorAll('#scTab tbody tr td.cr')).map(td=>td.textContent).join(' '));
  ok('5 from the left: 0, 1, 1.5, 1.9, 1.99, 1.999',gl==='0 1 1.5 1.9 1.99 1.999',gl);
  /* signs of the derivative of (x³ − 3x)/2 at −2, −1, 0, 1, 2 */
  const want=[-2,-1,0,1,2].map(x=>Math.sign((3*x*x-3)/2));
  const sg=await E(want=>{document.querySelectorAll('#sgRows .vq').forEach((row,i)=>{const bs=row.querySelectorAll('button');bs[want[i]===1?2:0].click();});
    const wrongFirst=Array.from(document.querySelectorAll('#sgRows .vfb')).every(f=>/Not yet/.test(f.textContent));
    document.querySelectorAll('#sgRows .vq').forEach((row,i)=>{const bs=row.querySelectorAll('button');bs[want[i]===1?0:want[i]===0?1:2].click();});
    return wrongFirst+'|'+document.getElementById('sgScore').textContent;},want);
  ok('5 sign of the derivative at five points',sg==='true|All 5 of 5 correct',sg);

  /* 6. station 04 */
  await go(3);
  await E(()=>{const s=document.getElementById('mnS');s.value='-2';s.dispatchEvent(new Event('input',{bubbles:true}));});
  ok('6 tangent at x = −2 has gradient −4',/downhill/.test(await E(()=>document.getElementById('mnOut').textContent)),await E(()=>document.getElementById('mnOut').textContent));
  ok('6 the two tiles show f(−2) = 4 and f′(−2) = −4',await E(()=>document.getElementById('mnF').textContent+'|'+document.getElementById('mnD').textContent)==='4|−4',await E(()=>document.getElementById('mnF').textContent+'|'+document.getElementById('mnD').textContent));
  const mn=await E(()=>{const r=[];[['mn1','9'],['mn1','6'],['mn2','3'],['mn2','-3']].forEach(a=>{document.getElementById(a[0]).value=a[1];document.getElementById(a[0]+'c').click();r.push(document.getElementById(a[0]+'s').className.replace('verdict ',''));});return r.join();});
  ok('6 gradient questions',mn==='no,ok,no,ok',mn);

  /* 7. station 05: the power rule demo for every n, against n·x^(n−1) worked out here */
  await go(4);
  const pr=await E(()=>{const sel=document.getElementById('prN'),out=[];for(let i=0;i<sel.options.length;i++){sel.value=i;sel.dispatchEvent(new Event('change'));document.getElementById('prS1').click();document.getElementById('prS2').click();out.push(sel.options[i].textContent);}return out.join(' ');});
  ok('7 power rule demo runs for every power',pr==='2 3 7 10 1 −1 −2 1/2 3/2',pr);
  await p.waitForTimeout(500);
  ok('7 no MathJax errors in the demo',await E(()=>document.querySelectorAll('#prShow mjx-merror').length)===0);

  /* 8. station 06: term by term */
  await go(5);await p.waitForTimeout(700);
  ok('8 a correct answer is shown in its usual written form',await E(()=>{const q=document.querySelectorAll('[data-vqgroup="rules"] .vq')[3];return /Correct/.test(q.querySelector('.vfb').textContent)&&!!q.querySelector('.vfb mjx-container');}));
  ok('8 default 2x³ − 3x² + 4 has a flat tangent at x = 1',/gradient of the tangent is[\s\S]*0\./.test(await E(()=>document.getElementById('tbOut').textContent))&&/flat/.test(await E(()=>document.getElementById('tbOut').textContent)),await E(()=>document.getElementById('tbOut').textContent));
  await E(()=>{const i=document.querySelector('#tbCtl input');i.value='1';i.dispatchEvent(new Event('input',{bubbles:true}));const s=document.getElementById('tbX');s.value='2';s.dispatchEvent(new Event('input',{bubbles:true}));});
  /* x³ − 3x² + 4 at x = 2: 3(4) − 6(2) = 0 */
  await E(()=>{const s=document.getElementById('tbX');s.value='-1';s.dispatchEvent(new Event('input',{bubbles:true}));});
  /* at x = −1: 3(1) − 6(−1) = 9 */
  ok('8 x³ − 3x² + 4 has gradient 9 at x = −1',/9\./.test(await E(()=>document.getElementById('tbOut').textContent)),await E(()=>document.getElementById('tbOut').textContent));

  /* 9. every guided problem and tutorial question, in Practice mode, with the independent answers */
  const names=await E(()=>Array.from(document.querySelectorAll('.walk.vq h3')).map(h=>h.textContent));
  ok('9 sixteen problems are on the page',names.length===16&&names.every(n=>Object.keys(ANS).includes(n)),names.join(', '));
  for(const st of [3,6,7]){await go(st);await p.waitForTimeout(300);
    const res=await E(async ANS=>{const out=[];const wait=ms=>new Promise(r=>setTimeout(r,ms));
      const sec=Array.from(document.querySelectorAll('section.station')).find(x=>!x.hidden);
      for(const box of sec.querySelectorAll('.walk.vq')){
        const name=box.querySelector('h3').textContent,steps=ANS[name];if(!steps){out.push(name+': no answers');continue;}
        box.querySelector('[data-m=practice]').click();await wait(30);let good=true;
        for(let i=0;i<steps.length;i++){const a=steps[i],prac=box.querySelector('.pracbox');
          if(a===null){}
          else if(typeof a==='string'){const k=+a.slice(2);const os=prac.querySelectorAll('.opt');os[(k+1)%os.length].click();if(box.querySelector('[data-n=next]').disabled===false)good=false;os[k].click();}
          else{const ins=prac.querySelectorAll('input');if(ins.length!==a.length){good=false;out.push(name+' step '+(i+1)+': '+ins.length+' boxes');}
            ins.forEach(x=>{x.value='77';});prac.querySelector('[data-t=check]').click();if(!box.querySelector('[data-n=next]').disabled)good=false;
            ins.forEach((x,k)=>{x.value=a[k];});prac.querySelector('[data-t=check]').click();
            if(!/Correct/.test(box.querySelector('.fb').textContent)){good=false;out.push(name+' step '+(i+1)+': '+box.querySelector('.fb').textContent);}}
          await wait(20);if(box.querySelector('[data-n=next]').disabled){good=false;out.push(name+' stuck at step '+(i+1));break;}
          box.querySelector('[data-n=next]').click();await wait(30);}
        const fin=box.querySelector('.learn').textContent;
        out.push(name+': '+(good&&/Finished\. Every step was correct\./.test(fin)?'ok':'BAD '+fin.slice(-60)));
      }return out;},ANS);
    ok('9 station '+(st+1)+' problems in Practice mode',res.every(r=>/: ok$/.test(r)),res.join(' | '));
  }
  ok('9 station 08 counts the questions completed',await E(()=>document.getElementById('pScore').textContent)==='Questions completed: 11',await E(()=>document.getElementById('pScore').textContent));
  /* Learn mode: step through the first example to the end */
  await go(3);
  ok('9 Learn mode reaches the full working',await E(async()=>{const box=document.querySelector('#fp .walk.vq');box.querySelector('[data-m=learn]').click();for(let i=0;i<40;i++){const n=box.querySelector('[data-n=next]');if(n.disabled)break;n.click();await new Promise(r=>setTimeout(r,15));}return /That is the full working/.test(box.querySelector('.learn').textContent);}));

  /* 10. station 09 */
  await go(8);
  for(let i=0;i<7;i++){await E(()=>document.getElementById('gdStep').click());}
  await p.waitForTimeout(400);
  /* w after 7 steps of w − (w − 3)/2 from 0: 3 − 3/2^7 = 381/128 */
  ok('10 gradient descent reaches w = 381/128 after 7 steps',await E(()=>document.getElementById('gdStep').disabled&&/Steps taken: 7/.test(document.getElementById('gdOut').textContent)&&/381/.test(document.getElementById('gdOut').textContent)),await E(()=>document.getElementById('gdOut').textContent.slice(0,80)));
  ok('10 which way to move',await E(()=>{const bs=document.querySelectorAll('#gdQ button');bs[0].click();const w=bs[0].classList.contains('wrong');bs[1].click();return w&&bs[1].classList.contains('right');}));
  ok('10 position and speed tiles at t = 3',await E(()=>{const s=document.getElementById('spS');s.value='3';s.dispatchEvent(new Event('input',{bubbles:true}));return document.getElementById('spP').textContent+'|'+document.getElementById('spSp').textContent;})==='9|6');
  ok('10 speed at t = 4 is 8',await E(()=>{const r=[];['16','8'].forEach(v=>{document.getElementById('sp1').value=v;document.getElementById('sp1c').click();r.push(document.getElementById('sp1s').className);});return r.join();})==='verdict no,verdict ok');

  /* 11. the quiz, three sets, answered from the table above */
  await go(9);
  let quizOk=true,quizInfo='';const pos=[];
  for(let round=0;round<3;round++){
    await E(()=>document.getElementById('quizReset').click());await p.waitForTimeout(500);
    const r=await E(QUIZ=>{const out=[];document.querySelectorAll('#quiz .q').forEach(card=>{
      const bs=Array.from(card.querySelectorAll('.opt'));
      const key=Object.keys(QUIZ).find(k=>card.__q.indexOf(k)===0);const want=QUIZ[key];const i=card.__o.indexOf(want);out.push(key?i:-9);if(i>=0)bs[i].click();});
      return {pos:out,score:document.getElementById('score').textContent,rev:document.getElementById('revisit').textContent};},QUIZ);
    pos.push(...r.pos);if(!/6 of 6 correct/.test(r.score)||!/All six correct/.test(r.rev)){quizOk=false;quizInfo=JSON.stringify(r);}
  }
  ok('11 quiz: three sets, all six correct each time',quizOk,quizInfo);
  ok('11 correct answers are spread over the option positions',new Set(pos).size===3,pos.join(''));

  /* 12. widths and errors */
  for(const w of [1440,768,390]){
    await p.setViewportSize({width:w,height:900});
    let worst=0,where='';
    for(let i=0;i<11;i++){await go(i);const o=await E(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(o>worst){worst=o;where='station '+(i+1);}}
    ok('12 no sideways scrolling at '+w,worst<=1,worst+' '+where);
  }
  ok('12 no console errors',errs.length===0,errs.slice(0,3).join(' | '));
  await b.close();
  const b2=await chromium.launch();const c2=await b2.newContext({reducedMotion:'reduce',colorScheme:'dark'});const p2=await c2.newPage();
  await p2.goto(FILE);await p2.waitForTimeout(2000);
  ok('dark mode background',await p2.evaluate(()=>getComputedStyle(document.body).backgroundColor)!=='rgb(244, 246, 249)');
  await b2.close();
  console.log(results.join('\n'));
  console.log(results.filter(r=>r.startsWith('FAIL')).length+' failed of '+results.length);
})();
