  /* ================================================================
     09. derivatives in computing
     ================================================================ */
  (function(){
    var svg=$("gdBox");if(!svg)return;
    var RATE=F(1,4),W0=F(0),path=[W0],timer=null;
    function L(w){return fadd(fmul(fsub(w,F(3)),fsub(w,F(3))),F(1));}
    function dL(w){return fmul(F(2),fsub(w,F(3)));}
    var P=GPlot(svg,{x:[-1,7],y:[0,12],xstep:1,ystep:2,xlabel:"w",ylabel:"L"});
    function draw(){
      var w=path[path.length-1],wv=fnum(w),lv=fnum(L(w)),m=fnum(dL(w));
      P.clear().axes().curve(function(x){return (x-3)*(x-3)+1;},-1,7,CF,2.4);
      path.forEach(function(q,i){if(i<path.length-1)P.dot(fnum(q),fnum(L(q)),CL,3.5);});
      P.line(wv-1.6,lv-1.6*m,wv+1.6,lv+1.6*m,CG,2).filled(wv,lv,CL);
      var n=path.length-1;
      $("gdOut").innerHTML="Steps taken: "+n+"<br>\\( w = "+ftex(w)+" \\) &nbsp; loss \\( L = "+ftex(L(w))+" \\)<br>Gradient \\( \\dfrac{dL}{dw} = 2("+ftex(w)+" - 3) = "+ftex(dL(w))+" \\)<br>"+
        (n>=7?"The gradient is now very close to 0, so the steps are very small. The loss is close to its lowest value, 1.":"Next step: \\( w - \\frac{1}{4} \\times ("+ftex(dL(w))+") = "+ftex(fsub(w,fmul(RATE,dL(w))))+" \\)");
      retex($("gdOut"));$("gdStep").disabled=n>=7;
    }
    function step(){if(path.length>7)return false;var w=path[path.length-1];path.push(fsub(w,fmul(RATE,dL(w))));draw();return true;}
    function pause(){if(timer){clearInterval(timer);timer=null;}$("gdPlay").textContent="Play";}
    $("gdStep").addEventListener("click",function(){pause();step();});
    $("gdPlay").addEventListener("click",function(){
      if(timer){pause();return;}
      if(path.length>7){path=[W0];draw();}
      this.textContent="Pause";timer=setInterval(function(){if(!step()||path.length>7)pause();},REDUCED?900:1000);
    });
    $("gdReset").addEventListener("click",function(){pause();path=[W0];draw();});
    choiceQ($("gdQ"),$("gdQs"),[
      {t:"To the left, so \\(w\\) gets smaller",w:"Not quite. A negative gradient means the curve goes downhill to the right. Moving left would climb the curve."},
      {t:"To the right, so \\(w\\) gets larger",ok:true,w:"Correct. A negative gradient means the curve goes downhill to the right, so \\(w\\) should increase. The rule \\(w - \\frac{1}{4} \\times \\text{gradient}\\) does this, because subtracting a negative number adds."},
      {t:"It should stay where it is",w:"Not quite. The gradient is not 0 at \\(w = 0\\), so the loss can still be reduced."}]);
    draw();
  })();

  (function(){
    var svg=$("spBox");if(!svg)return;
    var P=GPlot(svg,{x:[0,5.5],y:[0,30],xstep:1,ystep:5,xlabel:"t",ylabel:"s"});
    var P2=GPlot($("spBox2"),{x:[0,5.5],y:[0,12],xstep:1,ystep:3,xlabel:"t",ylabel:"v"});
    function draw(){
      var t=+$("spS").value,s=t*t,v=2*t;
      P.clear().axes().curve(function(x){return x*x;},0,5.5,CF,2.4);
      P.line(t-2,s-2*v,t+2,s+2*v,CG,2).filled(t,s,CL);
      P2.clear().axes().line(0,0,5.5,11,CG,2.4).line(t,0,t,v,CM,1.2,true).filled(t,v,CG);
      $("spV").textContent=neat(t)+" s";$("spP").textContent=neat(s);$("spSp").textContent=neat(v);
      $("spOut").innerHTML="\\( \\dfrac{ds}{dt} = 2("+t+") = "+v+" \\) m/s<br>"+(t===0?"At the start, the character is not moving yet.":"The steeper the tangent on the position graph, the higher the point on the speed graph.");
      retex($("spOut"));
    }
    $("spS").addEventListener("input",draw);
    numQ("sp1","sp1c","sp1s",8,{ok:"Correct. The speed is 2 × 4 = 8 metres per second.",fn:function(p){return isValue(p,16)?"16 m is the distance, s = 4². The speed is the derivative, 2t.":"Use ds/dt = 2t with t = 4.";}});
    draw();
  })();

  /* ================================================================
     10. exit quiz: one question from each pair, chosen at random
     ================================================================ */
  var BANK=[
    [{q:"The derivative of \\(f\\) at \\(x = 2\\) is 5. What does this tell you?",o:["The curve passes through the point (2, 5)","The gradient of the tangent at x = 2 is 5","The area under the curve is 5"],a:1,s:3,
      w:"The derivative at a point is the gradient of the tangent to the curve at that point."},
     {q:"A curve is going downhill from left to right at a point. What is the sign of the derivative there?",o:["Negative","Zero","Positive"],a:0,s:3,
      w:"Downhill means the tangent slopes downwards, so the gradient, and the derivative, is negative."}],
    [{q:"For \\(f(x) = x^2\\), the gradient of the secant between \\(x = 1\\) and \\(x = 1 + h\\) is \\(2 + h\\). What is the gradient at \\(x = 1\\)?",o:["2 + h","0","2"],a:2,s:3,
      w:"Let h get close to 0. Then 2 + h gets close to 2, so the gradient at x = 1 is 2."},
     {q:"Why do we use a limit to find the gradient at a point?",o:["Putting h = 0 into the gradient formula gives 0/0","The gradient at a point is always 0","A curve has no gradient"],a:0,s:4,
      w:"With h = 0 the two points are the same, and the formula gives 0/0. The limit tells us the value the gradient gets close to."}],
    [{q:"Differentiate \\(x^8\\).",o:["\\(8x^8\\)","\\(7x^8\\)","\\(8x^7\\)"],a:2,s:5,
      w:"Bring the power down and take 1 from the power: 8x⁷."},
     {q:"Differentiate \\(y = -3\\).",o:["\\(-3\\)","\\(0\\)","\\(-3x\\)"],a:1,s:5,
      w:"−3 is a constant. Its graph is a flat line, so the derivative is 0."}],
    [{q:"Differentiate \\(\\dfrac{1}{x^3}\\).",o:["\\(-\\dfrac{3}{x^4}\\)","\\(\\dfrac{1}{3x^2}\\)","\\(-\\dfrac{3}{x^2}\\)"],a:0,s:7,
      w:"Rewrite it as x to the power −3. The power rule gives −3 times x to the power −4, which is −3 over x⁴."},
     {q:"How do you write \\(\\sqrt{x}\\) as a power of \\(x\\) before differentiating?",o:["\\(x^{2}\\)","\\(x^{-1}\\)","\\(x^{\\frac{1}{2}}\\)"],a:2,s:5,
      w:"A square root is the power one half."}],
    [{q:"Differentiate \\(6x^4\\).",o:["\\(24x^3\\)","\\(6x^3\\)","\\(24x^4\\)"],a:0,s:6,
      w:"Keep the 6 and multiply it by the power: 6 × 4 = 24. Then take 1 from the power: 24x³."},
     {q:"Differentiate \\(-5x\\).",o:["\\(-5x\\)","\\(-5\\)","\\(0\\)"],a:1,s:6,
      w:"−5x is a straight line with gradient −5, so the derivative is −5."}],
    [{q:"Differentiate \\(f(x) = 2x^3 - 4x + 9\\).",o:["\\(6x^2 - 4x\\)","\\(6x^2 + 5\\)","\\(6x^2 - 4\\)"],a:2,s:6,
      w:"Differentiate each term: 2x³ gives 6x², −4x gives −4, and the constant 9 gives 0."},
     {q:"Differentiate \\(y = x^5 + 3x^2\\).",o:["\\(5x^4 + 6x\\)","\\(5x^4 + 3x\\)","\\(x^4 + 6x\\)"],a:0,s:6,
      w:"x⁵ gives 5x⁴, and 3x² gives 3 × 2x = 6x."}]
  ];
  (function(){
    var qhost=$("quiz");if(!qhost)return;
    var answered=0,correct=0,wrongS={},set=[];
    function upd(){
      $("score").textContent=answered===0?"0 of "+set.length+" answered":answered<set.length?answered+" of "+set.length+" answered":"All answered — "+correct+" of "+set.length+" correct";
      var rev=$("revisit");
      if(answered===set.length){var ss=Object.keys(wrongS).map(Number).sort();rev.hidden=false;
        rev.textContent=ss.length?"Worth another look: station"+(ss.length>1?"s ":" ")+ss.map(function(s){return "0"+s;}).join(", ")+". Use the panel to go back, or press New set of questions to try again.":"All six correct. Well done.";}
      else rev.hidden=true;
    }
    function build(){
      qhost.textContent="";answered=0;correct=0;wrongS={};
      set=BANK.map(function(pair){return pair[Math.floor(Math.random()*pair.length)];});
      set.forEach(function(item,i){
        var card=document.createElement("div");card.className="q";
        card.innerHTML="<div class='qt'><span class='qn'>"+(i+1)+".</span>"+item.q+"</div><div class='opts'></div><p class='why' hidden></p>";
        card.querySelector(".why").textContent=item.w;
        card.__q=item.q;card.__o=item.o; /* the text as written, for the test script */
        var opts=card.querySelector(".opts");
        item.o.forEach(function(text,k){
          var b=document.createElement("button");b.className="opt";b.type="button";b.textContent=text;
          b.addEventListener("click",function(){
            if(card.dataset.done)return;card.dataset.done="1";answered++;
            opts.querySelectorAll("button").forEach(function(x,xi){x.disabled=true;if(xi===item.a)x.classList.add("right");});
            if(k!==item.a){b.classList.add("wrong");wrongS[item.s]=1;}else correct++;
            card.querySelector(".why").hidden=false;upd();
          });opts.appendChild(b);
        });
        qhost.appendChild(card);
      });
      retex(qhost);upd();
    }
    $("quizReset").addEventListener("click",build);
    build();
  })();
