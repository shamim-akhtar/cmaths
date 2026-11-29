  /* ================================================================
     The problem engine for stations 04, 07 and 08 (the same engine as Week 6).
     Each problem is a list of steps. Each step has lines of working (Learn mode)
     and a task (Practice mode). The maths for every problem is in PROBS below,
     and the answers are computed from the numbers in each question.
     ================================================================ */
  var HL="\\boxed";
  function P_(t){return "<p class='wnote'>"+t+"</p>";}
  function pw(n){n=F(n);return ftex(n);}

  /* one term, c x^n, with an optional rewrite step and an optional tidy step */
  function oneTerm(o){
    var c=F(o.c),n=F(o.n),d=dterm([c,n]),steps=[];
    var coef=(c.n===1&&c.d===1)?"":ftex(c);
    if(o.from)steps.push({title:"Rewrite as a power",learn:["\\[ "+o.from+" = "+mono(c,n)+" \\]",P_(o.note)],
      task:{kind:"num",tpl:"\\( "+o.from+" = "+coef+"x^{\\,p} \\), where \\(p =\\) [[0]]",ans:[n],hint:o.hint,
        diag:function(p){if(p[0]&&isValue(p[0],-fnum(n)))return "Check the sign of the power. "+(n.n<0?"A power on the bottom of a fraction is negative when it moves to the top.":"A root is a positive fraction power.");return o.hint;}}});
    steps.push({title:"Use the power rule",
      learn:[P_("Multiply the number in front by the power. Then take 1 from the power."),
             "\\[ "+o.lhs+" = "+(coef?coef+"\\left("+pw(n)+"\\,x^{"+pw(n)+" - 1}\\right)":pw(n)+"\\,x^{"+pw(n)+" - 1}")+" \\]","\\[ = "+mono(d[0],d[1])+" \\]"],
      task:{kind:"num",tpl:"\\( "+o.lhs+" = a\\,x^{\\,b} \\), where \\(a =\\) [[0]] and \\(b =\\) [[1]]",ans:[d[0],d[1]],
        hint:"Multiply the number in front by the power to get a. Take 1 from the power to get b.",
        diag:function(p){
          if(p[0]&&matches(p[0],c)&&!feq(c,d[0]))return "You kept the number in front. Multiply it by the power as well.";
          if(p[1]&&matches(p[1],n))return "The power has not changed. Take 1 from it.";
          if(p[1]&&matches(p[1],fadd(n,F(1))))return "Take 1 from the power. Do not add 1.";
          if(p[0]&&matches(p[0],fsub(F(0),d[0])))return "Check the sign of the number in front.";
          return "a is the number in front multiplied by the power. b is the power minus 1.";}}});
    if(o.tidy)steps.push({title:"Rewrite as a fraction",learn:["\\[ "+mono(d[0],d[1])+" = "+o.tidy+" \\]",P_(o.tidyNote||"A negative power on the top becomes a positive power on the bottom. Both forms are correct.")].concat(o.dom?[P_("This derivative is valid for \\("+o.dom+"\\).")]:[]),task:{kind:"none"}});
    return {name:o.name,tag:o.tag,q:o.q,steps:steps};
  }
  /* several terms: [[c,n],...] */
  function manyTerms(o){
    var T=o.terms.map(function(t){return [F(t[0]),F(t[1])];}),D=T.map(dterm);
    var live=[];D.forEach(function(d,i){if(d[0].n!==0)live.push(i);});
    var lines=T.map(function(t,i){
      var c=t[0],n=t[1],me="\\("+mono(c,n)+"\\)",res="\\("+mono(D[i][0],D[i][1])+"\\)";
      if(n.n===0)return P_(me+" is a constant, so it gives 0.");
      if(n.n===1&&n.d===1)return P_(me+" gives "+res+".");
      var how=((c.n===1&&c.d===1)?"":ftex(c)+" \\times ")+pw(n)+"x^{"+pw(n)+" - 1}";
      return P_(me+" gives \\("+how+" = "+mono(D[i][0],D[i][1])+"\\).");
    });
    var tpl="\\( "+o.lhs+" = \\) "+live.map(function(i,k){var p=D[i][1];return "[["+k+"]]"+(p.n===0?"":"\\( "+mono(1,p)+" \\)");}).join(" \\(+\\) ");
    return {name:o.name,tag:o.tag,q:o.q,steps:[
      {title:"Differentiate each term",learn:[P_("Differentiate one term at a time.")].concat(lines),
       task:{kind:"num",tpl:tpl,tidy:o.lhs+" = "+polyTex(D),ans:live.map(function(i){return D[i][0];}),
         hint:"Multiply each number in front by its power. Type a minus sign for a negative number.",
         diag:function(p){
           for(var k=0;k<live.length;k++){var i=live[k];
             if(p[k]&&!matches(p[k],D[i][0])){
               if(matches(p[k],T[i][0])&&!feq(T[i][0],D[i][0]))return "For \u201c"+termWords(T[i])+"\u201d you kept the number in front. Multiply it by the power.";
               if(matches(p[k],fsub(F(0),D[i][0])))return "Check the sign of box "+(k+1)+". The term has the same sign after differentiating.";
               return "Check box "+(k+1)+". Multiply the number in front of that term by its power.";}}
           return "Multiply each number in front by its power.";}}},
      {title:"The derivative",learn:["\\[ "+o.lhs+" = "+polyTex(D)+" \\]"],task:{kind:"none"}}
    ]};
  }
  function termWords(t){var c=t[0],n=t[1];return (c.d===1?(c.n===1?"":c.n===-1?"\u2212":neat(c.n)):neat(c.n)+"/"+c.d+" ")+"x"+(n.n===1&&n.d===1?"":" to the power "+(n.d===1?neat(n.n):neat(n.n)+"/"+n.d));}

  var PROBS={
    d1:{name:"Example: the derivative of x\u00b2",tag:"First principles",q:"Use the definition to find the derivative of \\( f(x) = x^2 \\).",
      steps:[
        {title:"Write the limit",learn:[P_("Replace \\(f(x + h)\\) with \\((x + h)^2\\) and \\(f(x)\\) with \\(x^2\\)."),"\\[ f'(x) = \\lim_{h \\to 0} \\frac{(x + h)^2 - x^2}{h} \\]"],
         task:{kind:"choice",ask:"For \\(f(x) = x^2\\), what is \\(f(x + h)\\)?",opts:[
           {t:"\\(x^2 + h\\)",w:"Replace every x with (x + h). The whole bracket is squared."},
           {t:"\\((x + h)^2\\)",ok:true,w:"Correct. Replace x with (x + h), then square."},
           {t:"\\(x^2 + h^2\\)",w:"(x + h)\u00b2 is not x\u00b2 + h\u00b2. Keep the bracket for now."}]}},
        {title:"Expand the bracket",learn:["\\[ (x + h)^2 = x^2 + 2xh + h^2 \\]","\\[ f'(x) = \\lim_{h \\to 0} \\frac{x^2 + 2xh + h^2 - x^2}{h} \\]"],
         task:{kind:"num",tpl:"\\( (x + h)^2 = x^2 + \\) [[0]]\\( xh + h^2 \\)",ans:[F(2)],hint:"(x + h)(x + h) gives xh twice.",diag:function(p){return isValue(p[0],1)?"There are two xh terms: x \u00d7 h and h \u00d7 x.":"Multiply out (x + h)(x + h) and count the xh terms.";}}},
        {title:"Simplify the top",learn:[P_("\\(x^2\\) and \\(-x^2\\) cancel."),"\\[ f'(x) = \\lim_{h \\to 0} \\frac{2xh + h^2}{h} \\]",P_("Take out the common factor \\(h\\)."),"\\[ f'(x) = \\lim_{h \\to 0} \\frac{"+HL+"{h}(2x + h)}{"+HL+"{h}} \\]"],
         task:{kind:"choice",ask:"Which factor is on the top and on the bottom?",opts:[
           {t:"\\(x\\)",w:"x is not in every term on the top. Look at 2xh + h\u00b2."},
           {t:"\\(h\\)",ok:true,w:"Correct. 2xh + h\u00b2 = h(2x + h), so h cancels."},
           {t:"\\(2\\)",w:"2 is not a factor of h\u00b2. Look for the letter in both terms."}]}},
        {title:"Cancel h",learn:[P_("The boxed factors cancel. This is allowed because \\(h\\) gets close to 0 but is not 0."),"\\[ f'(x) = \\lim_{h \\to 0} (2x + h) \\]"],task:{kind:"none"}},
        {title:"Let h get close to 0",learn:["\\[ f'(x) = 2x + 0 = 2x \\]",P_("The derivative of \\(x^2\\) is \\(2x\\).")],
         task:{kind:"num",tpl:"As \\(h \\to 0\\), \\(2x + h\\) gets close to [[0]]\\( x \\)",ans:[F(2)],hint:"Put h = 0 into 2x + h.",diag:function(){return "Put h = 0 into 2x + h. What is left?";}}}
      ]},
    d2:{name:"Your turn: the derivative of 5x",tag:"First principles",q:"Use the definition to find the derivative of \\( f(x) = 5x \\).",
      steps:[
        {title:"Write the limit",learn:[P_("\\(f(x + h) = 5(x + h)\\)."),"\\[ f'(x) = \\lim_{h \\to 0} \\frac{5(x + h) - 5x}{h} \\]"],
         task:{kind:"choice",ask:"For \\(f(x) = 5x\\), what is \\(f(x + h)\\)?",opts:[
           {t:"\\(5(x + h)\\)",ok:true,w:"Correct. Replace x with (x + h)."},
           {t:"\\(5x + h\\)",w:"The 5 multiplies the whole of (x + h)."},
           {t:"\\(5xh\\)",w:"Replace x with (x + h). Nothing is multiplied by h yet."}]}},
        {title:"Simplify the top",learn:["\\[ 5(x + h) - 5x = 5x + 5h - 5x = 5h \\]","\\[ f'(x) = \\lim_{h \\to 0} \\frac{5h}{h} \\]"],
         task:{kind:"num",tpl:"\\( 5(x + h) - 5x = \\) [[0]]\\( h \\)",ans:[F(5)],hint:"Expand 5(x + h), then subtract 5x.",diag:function(){return "5(x + h) = 5x + 5h. Now subtract 5x.";}}},
        {title:"Cancel h and take the limit",learn:["\\[ f'(x) = \\lim_{h \\to 0} 5 = 5 \\]",P_("The derivative is 5 for every \\(x\\). This matches station 02: \\(y = 5x\\) is a straight line with gradient 5.")],
         task:{kind:"num",tpl:"\\( f'(x) = \\) [[0]]",ans:[F(5)],hint:"5h divided by h.",diag:function(p){return isValue(p[0],0)?"The h cancels and leaves 5. There is no h left to make it 0.":"5h \u00f7 h = 5.";}}}
      ]},
    g1:manyTerms({name:"Example A",tag:"Polynomial",q:"Differentiate \\( y = 3x^4 - 2x^2 + 7x - 5 \\).",lhs:"\\dfrac{dy}{dx}",terms:[[3,4],[-2,2],[7,1],[-5,0]]}),
    g2:oneTerm({dom:"x \\ne 0",name:"Example B",tag:"Rational",q:"Differentiate \\( y = \\dfrac{6}{x^3} \\).",lhs:"\\dfrac{dy}{dx}",from:"\\dfrac{6}{x^3}",c:6,n:-3,
      note:"\\(\\dfrac{1}{x^3} = x^{-3}\\), and the 6 stays in front.",hint:"A power on the bottom becomes a negative power on the top.",tidy:"-\\dfrac{18}{x^4}"}),
    g3:oneTerm({dom:"x > 0",name:"Example C",tag:"Root",q:"Differentiate \\( y = 8\\sqrt{x} \\).",lhs:"\\dfrac{dy}{dx}",from:"8\\sqrt{x}",c:8,n:F(1,2),
      note:"A square root is the power \\(\\frac{1}{2}\\).",hint:"The square root of x is x to the power 1/2. Type it as 1/2.",tidy:"\\dfrac{4}{\\sqrt{x}}",tidyNote:"\\(x^{-\\frac{1}{2}} = \\dfrac{1}{x^{\\frac{1}{2}}} = \\dfrac{1}{\\sqrt{x}}\\)."}),
    q1a:oneTerm({dom:"x > 0",name:"Question 1(a)",tag:"Root",q:"Find the derivative of \\( \\dfrac{5}{2}\\sqrt{x} \\) with respect to \\(x\\).",lhs:"\\dfrac{d}{dx}\\left(\\dfrac{5}{2}x^{\\frac{1}{2}}\\right)",from:"\\dfrac{5}{2}\\sqrt{x}",c:F(5,2),n:F(1,2),
      note:"A square root is the power \\(\\frac{1}{2}\\). The \\(\\frac{5}{2}\\) stays in front.",hint:"The square root of x is x to the power 1/2.",tidy:"\\dfrac{5}{4\\sqrt{x}}",tidyNote:"\\(x^{-\\frac{1}{2}} = \\dfrac{1}{\\sqrt{x}}\\)."}),
    q1b:oneTerm({dom:"x \\ne 0",name:"Question 1(b)",tag:"Root",q:"Find the derivative of \\( y = \\dfrac{4}{\\sqrt[3]{x}} \\) with respect to \\(x\\).",lhs:"\\dfrac{dy}{dx}",from:"\\dfrac{4}{\\sqrt[3]{x}}",c:4,n:F(-1,3),
      note:"\\(\\sqrt[3]{x} = x^{\\frac{1}{3}}\\). It is on the bottom, so the power becomes \\(-\\frac{1}{3}\\).",hint:"The cube root is the power 1/3. On the bottom of a fraction, the power is negative.",tidy:"-\\dfrac{4}{3x^{\\frac{4}{3}}}"}),
    q2:manyTerms({name:"Question 2",tag:"Polynomial",q:"Differentiate \\( f(x) = 2x^3 + 5x^2 - x + 4 \\).",lhs:"f'(x)",terms:[[2,3],[5,2],[-1,1],[4,0]]}),
    q3:manyTerms({name:"Question 3",tag:"Polynomial",q:"Differentiate \\( y = 4x^5 - 3x^2 + 9 \\).",lhs:"\\dfrac{dy}{dx}",terms:[[4,5],[-3,2],[9,0]]}),
    q4:manyTerms({name:"Question 4",tag:"Polynomial",q:"Differentiate \\( f(x) = 7x^4 + 2x^3 - 5x + 1 \\).",lhs:"f'(x)",terms:[[7,4],[2,3],[-5,1],[1,0]]}),
    q5:manyTerms({name:"Question 5",tag:"Polynomial",q:"Differentiate \\( 2x^3 + x^2 \\).",lhs:"\\dfrac{d}{dx}\\left(2x^3 + x^2\\right)",terms:[[2,3],[1,2]]}),
    q6a:oneTerm({dom:"x \\ne 0",name:"Question 6(a)",tag:"Rational",q:"Differentiate \\( \\dfrac{1}{x^2} \\).",lhs:"\\dfrac{d}{dx}\\left(x^{-2}\\right)",from:"\\dfrac{1}{x^2}",c:1,n:-2,
      note:"A power on the bottom becomes a negative power on the top.",hint:"1 over x squared is x to the power \u22122.",tidy:"-\\dfrac{2}{x^3}"}),
    q6b:oneTerm({dom:"x \\ne 0",name:"Question 6(b)",tag:"Rational",q:"Differentiate \\( y = \\dfrac{5}{x^4} \\).",lhs:"\\dfrac{dy}{dx}",from:"\\dfrac{5}{x^4}",c:5,n:-4,
      note:"\\(\\dfrac{1}{x^4} = x^{-4}\\), and the 5 stays in front.",hint:"A power on the bottom becomes a negative power on the top.",tidy:"-\\dfrac{20}{x^5}"}),
    e1:manyTerms({name:"Extra 1",tag:"Extra practice",q:"Differentiate \\( y = x^6 - 4x^3 + 2x \\).",lhs:"\\dfrac{dy}{dx}",terms:[[1,6],[-4,3],[2,1]]}),
    e2:oneTerm({dom:"x \\ne 0",name:"Extra 2",tag:"Extra practice",q:"Differentiate \\( y = \\dfrac{2}{x^5} \\).",lhs:"\\dfrac{dy}{dx}",from:"\\dfrac{2}{x^5}",c:2,n:-5,
      note:"\\(\\dfrac{1}{x^5} = x^{-5}\\), and the 2 stays in front.",hint:"A power on the bottom becomes a negative power on the top.",tidy:"-\\dfrac{10}{x^6}"}),
    e3:manyTerms({name:"Extra 3",tag:"Extra practice",q:"Differentiate \\( f(x) = \\dfrac{1}{3}x^3 - \\dfrac{1}{2}x^2 + x \\).",lhs:"f'(x)",terms:[[F(1,3),3],[F(-1,2),2],[1,1]]})
  };
  var PGRAPH={};

  function Prob(host,id,opts){
    opts=opts||{};
    var pr=PROBS[id],steps=pr.steps,mode=opts.practiceFirst?"practice":"learn",si=0,li=0,done=[],shown=[],finished=false,replayT=[];
    var box=document.createElement("div");box.className="walk vq";
    box.innerHTML="<div class='vghead'><h3></h3><span class='vtag'></span></div><div class='pq'></div>"+
      "<div class='btnrow modes' style='margin:10px 0 12px'><button class='btn' type='button' data-m='learn'>Learn</button><button class='btn' type='button' data-m='practice'>Practice</button></div>"+
      "<div class='cols'><div class='pleft'></div><div class='pright'><div class='capt stitle' style='text-align:left;margin:0 0 8px'></div>"+
      "<div class='work learn' style='margin-top:0;text-align:left'></div><div class='pracbox'></div><div class='verdict fb' hidden></div>"+
      "<div class='pnav'><button class='btn' type='button' data-n='prev'>Previous</button><span class='step pos'></span><button class='btn primary' type='button' data-n='next'>Next</button><button class='btn' type='button' data-n='replay'>Replay</button></div></div></div>";
    host.appendChild(box);
    box.querySelector("h3").textContent=pr.name;
    var tag=box.querySelector(".vtag");tag.textContent=pr.tag;if(pr.tag==="Extra practice")tag.style.color="var(--hot)";if(pr.tag==="Additional")tag.style.color="var(--muted)";
    box.querySelector(".pq").innerHTML="<p class='qtext'>"+pr.q+"</p>";
    var left=box.querySelector(".pleft"),learn=box.querySelector(".learn"),prac=box.querySelector(".pracbox"),fb=box.querySelector(".fb"),stitle=box.querySelector(".stitle");
    var bPrev=box.querySelector("[data-n=prev]"),bNext=box.querySelector("[data-n=next]"),bRe=box.querySelector("[data-n=replay]"),pos=box.querySelector(".pos");
    /* the left column: the graph, or the list of steps */
    var gspec=pr.graph?PGRAPH[pr.graph]:null,G=null,gon=false;
    if(gspec){
      var svg=mk("svg",{"class":"gbox",viewBox:"0 0 400 300",role:"img","aria-label":"Graph for "+pr.name});left.appendChild(svg);
      G=GPlot(svg,{x:gspec.x,y:gspec.y,xstep:gspec.xstep,ystep:gspec.ystep});
      if(gspec.toggle){var lab=document.createElement("label");lab.className="tog";lab.innerHTML="<input type='checkbox'> "+gspec.toggle;left.appendChild(lab);
        lab.querySelector("input").addEventListener("change",function(){gon=this.checked;drawG();});}
    }
    function drawG(){if(!G)return;G.clear().axes();G.vguide(gspec.a,CM,"x = "+neat(gspec.a));gspec.draw(G,gon);}
    var list=document.createElement("ol");list.className="wsteps";left.appendChild(list);
    if(opts.modes===false)box.querySelector(".modes").hidden=true;
    box.querySelectorAll("[data-m]").forEach(function(b){b.addEventListener("click",function(){
      if(mode===b.dataset.m)return;stopReplay();mode=b.dataset.m;li=0;prac.dataset.step="";fb.hidden=true;
      if(finished){finished=false;si=0;done=[];shown=[];}paint();});});

    function stopReplay(){replayT.forEach(clearTimeout);replayT=[];}
    function say(kind,msg){fb.hidden=false;fb.className="verdict fb "+(kind===true?"ok":kind===false?"no":"info");fb.textContent=msg;}
    function showLines(k,anim){
      var s=steps[si];learn.hidden=false;
      learn.innerHTML=s.learn.slice(0,k).map(function(t,i){return "<div class='wl"+(anim&&i===k-1?" new":"")+"'>"+t+"</div>";}).join("");
      retex(learn);
    }
    function paintList(){
      list.innerHTML="";
      steps.forEach(function(s,i){var e=document.createElement("li");e.textContent=s.title;
        if(i===si&&!finished)e.className="now";else if(done[i]||(mode==="learn"&&i<si))e.className="ok";list.appendChild(e);});
    }
    function buildTask(s){
      prac.innerHTML="";var t=s.task;
      if(t.kind==="none"){showLines(s.learn.length);done[si]=true;return;}
      if(t.kind==="choice"){
        prac.innerHTML="<p class='wnote'>"+t.ask+"</p><div class='opts'></div>";
        var o=prac.querySelector(".opts");
        t.opts.forEach(function(op){var b=document.createElement("button");b.className="opt";b.type="button";b.innerHTML=op.t;
          b.addEventListener("click",function(){
            if(done[si]&&!op.ok)return;
            o.querySelectorAll("button").forEach(function(x){x.classList.remove("wrong");});
            if(op.ok){b.classList.add("right");done[si]=true;say(true,op.w.replace(/\\\(|\\\)/g,""));paint();}
            else{b.classList.add("wrong");say(false,op.w.replace(/\\\(|\\\)/g,""));}
          });o.appendChild(b);});
        retex(prac);return;
      }
      var html=t.tpl.replace(/\[\[(\d)\]\]/g,function(m,i){return "<input type='text' class='vin' data-i='"+i+"' autocomplete='off' aria-label='Answer "+(+i+1)+"'>";})
                    .replace("{e}","<input type='text' class='vin wide' data-e='1' autocomplete='off' aria-label='Simplified expression' placeholder='e.g. x + 1'>");
      prac.innerHTML="<div class='vrow tline'>"+html+"</div><div class='btnrow' style='margin-top:10px'>"+
        "<button class='btn primary' type='button' data-t='check'>Check</button><button class='btn' type='button' data-t='hint'>Hint</button>"+
        "<button class='btn' type='button' data-t='show'>Show working</button><button class='btn' type='button' data-t='again'>Try again</button></div>";
      retex(prac);
      var ins=prac.querySelectorAll("input");
      ins.forEach(function(x){x.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();check();}});});
      function check(){
        if(t.kind==="expr"){
          var inp=prac.querySelector("[data-e]"),v=parseLinear(inp.value);inp.classList.remove("ok","no");
          if(!inp.value.trim()){say(false,"Type the simplified expression.");return;}
          if(!v){inp.classList.add("no");say(false,"Type it like x + 3 or 3(x + 2).");return;}
          if(v[0]===t.ans[0]&&v[1]===t.ans[1]){inp.classList.add("ok");done[si]=true;say(true,"Correct.");paint();}
          else{inp.classList.add("no");say(false,t.diag(v));}
          return;
        }
        var P=[],all=true,any=false;
        ins.forEach(function(inp,i){inp.classList.remove("ok","no");var p=parseAns(inp.value);P.push(p);if(!p){all=false;return;}any=true;
          if(matches(p,t.ans[i]))inp.classList.add("ok");else{inp.classList.add("no");all=false;}});
        if(!any){say(false,"Type an answer first.");return;}
        if(P.some(function(p){return !p;})){say(false,"Fill in every box. Whole numbers, decimals and fractions like 9/7 are all fine.");return;}
        if(all){done[si]=true;var exactNote=t.ans.some(function(a){return a.d!==1&&a.d%2!==0&&a.d%5!==0;})&&P.some(function(p){return p.typedDec;});
          say(true,exactNote?"Correct value. Write it as the exact fraction in your working.":"Correct.");if(t.tidy&&!exactNote){fb.innerHTML="Correct. \\( "+t.tidy+" \\)";retex(fb);}paint();}
        else say(false,t.diag(P));
      }
      prac.querySelector("[data-t=check]").addEventListener("click",check);
      prac.querySelector("[data-t=hint]").addEventListener("click",function(){say(null,t.hint);});
      prac.querySelector("[data-t=show]").addEventListener("click",function(){shown[si]=true;done[si]=true;showLines(s.learn.length,true);fb.hidden=true;paint();});
      prac.querySelector("[data-t=again]").addEventListener("click",function(){ins.forEach(function(x){x.value="";x.classList.remove("ok","no");});fb.hidden=true;if(ins[0])ins[0].focus();});
    }
    function paint(){
      box.querySelectorAll("[data-m]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.m===mode));});
      paintList();drawG();
      if(finished){
        stitle.textContent="Finished";prac.innerHTML="";fb.hidden=true;
        learn.hidden=false;learn.innerHTML=steps[steps.length-1].learn.map(function(t){return "<div class='wl'>"+t+"</div>";}).join("")+
          "<p class='wnote'>"+(shown.some(Boolean)?"Finished, with some working shown. Try it again in Practice mode without help.":mode==="practice"?"Finished. Every step was correct.":"That is the full working.")+"</p>";
        retex(learn);pos.textContent="Done";bNext.disabled=true;bPrev.disabled=false;bRe.hidden=true;
        if(opts.onFinish)opts.onFinish(id);return;
      }
      var s=steps[si];
      stitle.textContent="Step "+(si+1)+" of "+steps.length+": "+s.title;
      pos.textContent=(si+1)+" / "+steps.length;
      bRe.hidden=mode!=="learn";
      if(mode==="learn"){
        prac.innerHTML="";fb.hidden=true;
        if(li===0){learn.hidden=false;learn.innerHTML="<p class='wnote' style='text-align:center;color:var(--muted)'>Press Next to see the working.</p>";}
        else showLines(li,true);
        bNext.disabled=false;
        bNext.textContent=li<s.learn.length?"Next":(si===steps.length-1?"Finish":"Next step");
      }else{
        if(prac.dataset.step!==String(si)){prac.dataset.step=String(si);fb.hidden=true;if(shown[si])showLines(s.learn.length);else{learn.innerHTML="";learn.hidden=true;}buildTask(s);}
        bNext.disabled=!done[si];
        bNext.textContent=si===steps.length-1?"Finish":"Next";
      }
      bPrev.disabled=si===0&&li===0;
    }
    bNext.addEventListener("click",function(){
      stopReplay();var s=steps[si];
      if(mode==="learn"){
        if(li<s.learn.length){li++;paint();return;}
        if(si===steps.length-1){finished=true;paint();return;}
        si++;li=0;paint();
      }else{
        if(si===steps.length-1){finished=true;paint();return;}
        si++;prac.dataset.step="";paint();
      }
    });
    bPrev.addEventListener("click",function(){
      stopReplay();
      if(finished){finished=false;li=steps[si].learn.length;prac.dataset.step="";paint();return;}
      if(mode==="learn"){if(li>0){li--;paint();return;}if(si>0){si--;li=steps[si].learn.length;paint();}}
      else if(si>0){si--;prac.dataset.step="";paint();}
    });
    bRe.addEventListener("click",function(){
      stopReplay();if(finished){finished=false;si=0;}
      li=0;paint();var n=steps[si].learn.length;
      for(var k=1;k<=n;k++)(function(k){replayT.push(setTimeout(function(){li=k;paint();},k*(REDUCED?500:800)));})(k);
    });
    paint();
    return {reset:function(){stopReplay();si=0;li=0;done=[];shown=[];finished=false;prac.dataset.step="";paint();}};
  }


  /* station 04: the derivative from the limit */
  (function(){
    var host=$("fp");if(!host)return;
    Prob(host,"d1",{});Prob(host,"d2",{practiceFirst:true});
  })();

  /* station 07: three guided examples */
  (function(){
    var host=$("poly");if(!host)return;
    Prob(host,"g1",{});Prob(host,"g2",{});Prob(host,"g3",{});
  })();

  /* station 08: all tutorial questions and extra practice */
  (function(){
    if(!$("pRoot"))return;
    var fin={};
    function onFinish(id){fin[id]=1;var n=Object.keys(fin).length;$("pScore").textContent="Questions completed: "+n;}
    ["q1a","q1b"].forEach(function(id){Prob($("pRoot"),id,{onFinish:onFinish,practiceFirst:true});});
    ["q2","q3","q4","q5"].forEach(function(id){Prob($("pPoly"),id,{onFinish:onFinish,practiceFirst:true});});
    ["q6a","q6b"].forEach(function(id){Prob($("pRat"),id,{onFinish:onFinish,practiceFirst:true});});
    ["e1","e2","e3"].forEach(function(id){Prob($("pExt"),id,{onFinish:onFinish,practiceFirst:true});});
  })();
