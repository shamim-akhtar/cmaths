  /* ================================================================
     Week 7 helpers for powers of x
     ================================================================ */
  /* c x^n as TeX, where c and n are fractions */
  function mono(c,n){
    c=F(c);n=F(n);
    if(c.n===0)return "0";
    if(n.n===0)return ftex(c);
    var coef=(c.n===1&&c.d===1)?"":(c.n===-1&&c.d===1)?"-":ftex(c);
    return coef+((n.n===1&&n.d===1)?"x":"x^{"+ftex(n)+"}");
  }
  /* a sum of terms [[c,n],...] as TeX */
  function polyTex(ts){
    var out="";
    ts.forEach(function(t){
      var s=mono(t[0],t[1]);if(s==="0")return;
      if(!out)out=s;else out+=(s.charAt(0)==="-"?" - "+s.slice(1):" + "+s);
    });
    return out||"0";
  }
  function dterm(t){var c=F(t[0]),n=F(t[1]);return [fmul(c,n),fsub(n,F(1))];}
  function evalPoly(ts,x){var s=0;ts.forEach(function(t){var c=fnum(F(t[0])),n=fnum(F(t[1]));s+=c*Math.pow(x,n);});return s;}
  function num(v){return neat(+v.toFixed(4));}

  /* a number question with a Check button */
  function numQ(inp,btn,out,ans,msg){
    $(btn).addEventListener("click",function(){
      var p=parseAns($(inp).value),say=$(out);say.hidden=false;
      if(!p){say.className="verdict no";say.textContent="Type a number.";return;}
      if(matches(p,F(ans))){say.className="verdict ok";say.textContent=msg.ok;}
      else{say.className="verdict no";say.textContent=msg.fn(p);}
    });
    $(inp).addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$(btn).click();}});
  }
  /* one choice question: the first correct click locks it */
  function choiceQ(host,why,opts){
    var done=false;
    opts.forEach(function(o){
      var b=document.createElement("button");b.className="opt";b.type="button";b.innerHTML=o.t;
      b.addEventListener("click",function(){
        if(done)return;host.querySelectorAll("button").forEach(function(x){x.classList.remove("wrong");});
        if(o.ok){done=true;b.classList.add("right");host.querySelectorAll("button").forEach(function(x){x.disabled=true;});}else b.classList.add("wrong");
        why.hidden=false;why.innerHTML=o.w;retex(why);
      });host.appendChild(b);});
    retex(host);
  }

  /* ================================================================
     01. limits recall
     ================================================================ */
  (function(){
    var rc=$("recap");if(!rc)return;
    var cards=[
      {q:"What does \\( \\displaystyle\\lim_{x \\to a} f(x) = L \\) mean?",
       a:"As \\(x\\) gets close to \\(a\\), \\(f(x)\\) gets close to \\(L\\). The limit is about values near \\(a\\), not only the value at \\(a\\)."},
      {q:"When does a limit exist?",
       a:"When \\(f(x)\\) gets close to the same number from the left and from the right."},
      {q:"Substitution gives \\(\\frac{0}{0}\\). What should you do?",
       a:"Simplify first. Factorise, cancel the common factor, then substitute again. \\(\\frac{0}{0}\\) is not the answer."},
      {q:"Can a limit exist at a point where the function is undefined?",
       a:"Yes. For example, \\(\\frac{x^2 - 9}{x - 3}\\) is undefined at \\(x = 3\\), but its limit as \\(x \\to 3\\) is 6."}
    ];
    cards.forEach(function(item,i){
      var card=document.createElement("div");card.className="flash";
      var inner=document.createElement("div");inner.className="flash-inner";
      var front=document.createElement("div");front.className="face front";
      front.innerHTML="<span class='ftag'>Question "+(i+1)+"</span><p class='fqmain'>"+item.q+"</p>";
      var fb=document.createElement("div");fb.className="fbtns";
      var turn=document.createElement("button");turn.className="fbtn";turn.type="button";turn.textContent="Turn over";
      fb.appendChild(turn);front.appendChild(fb);
      var back=document.createElement("div");back.className="face back ans";
      back.innerHTML="<span class='ftag'>Answer</span><p class='fans'>"+item.a+"</p>";
      var bb=document.createElement("div");bb.className="fbtns";
      var backBtn=document.createElement("button");backBtn.className="fbtn small";backBtn.type="button";backBtn.textContent="Turn back";
      bb.appendChild(backBtn);back.appendChild(bb);
      turn.addEventListener("click",function(){setTurned(card,true);});
      backBtn.addEventListener("click",function(){setTurned(card,false);});
      inner.appendChild(front);inner.appendChild(back);card.appendChild(inner);rc.appendChild(card);
    });
    retex(rc);
    $("rAll").addEventListener("click",function(){
      var on=this.dataset.on!=="1";this.dataset.on=on?"1":"0";
      this.textContent=on?"Turn them all back":"Turn them all over";
      rc.querySelectorAll(".flash").forEach(function(c,i){setTimeout(function(){setTurned(c,on);},i*110);});
    });
  })();

  /* short checks, in every panel that has data-vqgroup */
  var VHINTS={
    recall:["Put x = 2 into the expression.","Substitution gives 0/0. Factorise the top and cancel (x \u2212 1).","The limit uses the values near 3, not the value at 3."],
    pattern:["The power moves to the front. The new power is one less."],
    rewrite:["A power on the bottom of a fraction becomes a negative power on the top.","The n-th root is the power 1/n."],
    power:["Bring the power 7 down, then take 1 from the power.","What is the gradient of a flat line?","Write it as x to the power \u22123 first. Then \u22123 comes down, and \u22123 \u2212 1 = \u22124."],
    rules:["Keep the 4. Multiply it by the power 3, then take 1 from the power.","\u22126x is \u22126 times x to the power 1.","Differentiate each term on its own. For the second term, 4 \u00d7 2 = 8.","The constant 8 gives 0. \u22123x gives \u22123."]
  };
  document.querySelectorAll("[data-vqgroup]").forEach(function(panel){
    var gname=panel.dataset.vqgroup,qs=panel.querySelectorAll(".vq"),scoreEl=panel.querySelector(".vscore");
    function update(){var ok=0;qs.forEach(function(q){if(q.dataset.ok==="1")ok++;});scoreEl.textContent=(ok===qs.length?"All ":"")+ok+" of "+qs.length+" correct";}
    qs.forEach(function(q,qi){
      var ans=q.dataset.ans.split(",").map(function(s){return parseAns(s).frac;});
      var ins=q.querySelectorAll(".vin"),fb=q.querySelector(".vfb"),sol=q.querySelector(".vsol"),work=q.querySelector(".vwork");
      function check(){
        var all=true,any=false,blank=false;
        ins.forEach(function(inp,i){inp.classList.remove("ok","no");if(!inp.value.trim()){blank=true;all=false;return;}var p=parseAns(inp.value);any=true;
          if(p&&matches(p,ans[i]))inp.classList.add("ok");else{inp.classList.add("no");all=false;}});
        fb.classList.remove("ok","no");
        if(!any){fb.textContent="Type an answer first.";return;}
        if(blank){fb.textContent="Fill in every box.";fb.classList.add("no");return;}
        if(all){fb.textContent="Correct.";if(q.dataset.tidy){fb.innerHTML="Correct. \\( "+q.dataset.tidy+" \\)";retex(fb);}fb.classList.add("ok");q.dataset.ok="1";update();}
        else{var tries=(+q.dataset.tries||0)+1;q.dataset.tries=tries;var hint=(VHINTS[gname]||[])[qi];
          fb.textContent=(tries===1&&hint)?"Not yet. "+hint:"Still not right. Open the working for the full steps.";fb.classList.add("no");}
      }
      q.querySelector(".vcheck").addEventListener("click",check);
      ins.forEach(function(inp){inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();check();}});});
      work.addEventListener("click",function(){sol.hidden=!sol.hidden;work.textContent=sol.hidden?"Working":"Hide working";});
    });
    update();
  });

  /* ================================================================
     02. gradient of a straight line
     ================================================================ */
  (function(){
    var svg=$("grBox");if(!svg)return;
    var R={x:[-1,9],y:[-1,9]},P=GPlot(svg,{x:R.x,y:R.y,xstep:1,ystep:1});
    var ids=["grAx","grAy","grBx","grBy"];
    var TARGETS=[F(-2),F(0),F(3),F(-1,2),F(1,3)],ti=0;
    function val(id){var v=Math.round(+$(id).value);if(isNaN(v))v=0;return Math.max(-1,Math.min(9,v));}
    function pts(){return {ax:val("grAx"),ay:val("grAy"),bx:val("grBx"),by:val("grBy")};}
    function draw(){
      var p=pts(),dx=p.bx-p.ax,dy=p.by-p.ay;
      P.clear().axes();
      if(dx!==0){var m=dy/dx;P.line(-1,p.ay+m*(-1-p.ax),9,p.ay+m*(9-p.ax),CF,2.2);}
      else if(dy!==0)P.line(p.ax,-1,p.ax,9,CF,2.2);
      if(dx!==0&&dy!==0){
        P.line(p.ax,p.ay,p.bx,p.ay,CL,2,true).line(p.bx,p.ay,p.bx,p.by,CRt,2,true);
        P.text((p.ax+p.bx)/2,p.ay-0.55*(dy>0?1:-1)-0.1,"\u0394x = "+neat(dx),CL,12);
        P.text(p.bx+(dx>0?0.25:-0.25),(p.ay+p.by)/2,"\u0394y = "+neat(dy),CRt,12,dx>0?"start":"end");
      }
      P.filled(p.ax,p.ay,CL).filled(p.bx,p.by,CRt);
      P.text(p.ax-0.3,p.ay+0.45,"A",CL,13,"end");P.text(p.bx+0.3,p.by+0.45,"B",CRt,13,"start");
      var out=$("grOut"),h;
      if(dx===0&&dy===0)h="A and B are the same point. Two different points are needed to find a gradient.";
      else if(dx===0)h="\\( \\Delta x = 0 \\). The line is vertical. We cannot divide by 0, so its gradient is undefined.";
      else{
        var mf=F(dy,dx),same=(mf.n===dy&&mf.d===dx);
        h="\\( \\Delta y = "+p.by+" - "+(p.ay<0?"("+p.ay+")":p.ay)+" = "+dy+" \\)<br>\\( \\Delta x = "+p.bx+" - "+(p.ax<0?"("+p.ax+")":p.ax)+" = "+dx+" \\)<br>"+
          "\\( m = \\dfrac{"+dy+"}{"+dx+"}"+(same?"":" = "+ftex(mf))+" \\)<br>"+
          (dy===0?"The line is flat. Its gradient is 0.":mf.n>0?"The gradient is positive. The line goes uphill from left to right.":"The gradient is negative. The line goes downhill from left to right.");
      }
      out.innerHTML=h;retex(out);
    }
    function target(){$("grTarget").innerHTML="\\("+ftex(TARGETS[ti])+"\\)";retex($("grTarget"));$("grSay").hidden=true;}
    ids.forEach(function(id){$(id).addEventListener("input",draw);});
    /* dragging: the nearest of A and B follows the pointer and snaps to whole numbers */
    var drag=null;
    function where(e){
      var pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
      var s=pt.matrixTransform(svg.getScreenCTM().inverse());
      return {x:R.x[0]+(s.x-P.X(R.x[0]))/(P.X(R.x[1])-P.X(R.x[0]))*(R.x[1]-R.x[0]),
              y:R.y[0]+(s.y-P.Y(R.y[0]))/(P.Y(R.y[1])-P.Y(R.y[0]))*(R.y[1]-R.y[0])};
    }
    function move(e){
      if(!drag)return;var w=where(e);
      $(drag==="A"?"grAx":"grBx").value=Math.max(-1,Math.min(9,Math.round(w.x)));
      $(drag==="A"?"grAy":"grBy").value=Math.max(-1,Math.min(9,Math.round(w.y)));
      draw();
    }
    svg.style.touchAction="none";svg.style.cursor="grab";
    svg.addEventListener("pointerdown",function(e){
      var w=where(e),p=pts(),da=Math.hypot(w.x-p.ax,w.y-p.ay),db=Math.hypot(w.x-p.bx,w.y-p.by);
      if(Math.min(da,db)>1.6)return;
      drag=da<=db?"A":"B";try{svg.setPointerCapture(e.pointerId);}catch(err){}
      e.preventDefault();move(e);
    });
    svg.addEventListener("pointermove",move);
    ["pointerup","pointercancel","pointerleave"].forEach(function(n){svg.addEventListener(n,function(){drag=null;});});
    $("grCheck").addEventListener("click",function(){
      var p=pts(),dx=p.bx-p.ax,dy=p.by-p.ay,say=$("grSay"),t=TARGETS[ti];say.hidden=false;
      if(dx===0){say.className="verdict no";say.textContent=dy===0?"Move the points apart first.":"This line is vertical, so its gradient is undefined. Move one point sideways.";return;}
      var m=F(dy,dx);
      if(feq(m,t)){say.className="verdict ok";say.textContent="Correct. \u0394y \u00f7 \u0394x = "+dy+" \u00f7 "+dx+", which is the gradient asked for."+(t.n===0?" A flat line has gradient 0.":"");}
      else{say.className="verdict no";
        say.textContent=(t.n<0&&m.n>0)||(t.n>0&&m.n<0)?"The sign is wrong. A negative gradient goes downhill from left to right, and a positive gradient goes uphill.":
          t.n===0?"For gradient 0 the line must be flat, so A and B need the same y value.":
          "Your line has gradient "+dy+" \u00f7 "+dx+". Change \u0394y or \u0394x so that the division gives the target.";}
    });
    $("grNext").addEventListener("click",function(){ti=(ti+1)%TARGETS.length;target();});
    target();draw();
  })();

  /* ================================================================
     03. from a secant to a tangent
     ================================================================ */
  (function(){
    var svg=$("scBox");if(!svg)return;
    var H=["2","1","0.5","0.1","0.01","0.001"],k=-1,cur=null,stop=null,timer=null,revealed=false;
    var P=GPlot(svg,{x:[-2.5,3.5],y:[-1,10],xstep:1,ystep:2});
    function sgn(){return $("scLeft").checked?-1:1;}
    function hF(i){var h=parseAns(H[i]).frac;return sgn()<0?fsub(F(0),h):h;}
    function draw(){
      P.clear().axes().curve(function(x){return x*x;},-2.5,3.5,CF,2.4);
      if(revealed)P.line(-2.5,2*(-2.5)-1,3.5,2*3.5-1,CG,2.2);
      if(cur!==null){
        var xb=1+cur,yb=xb*xb,m=(yb-1)/(xb-1);
        P.line(-2.5,1+m*(-3.5),3.5,1+m*2.5,CRt,1.8,true);
        P.filled(xb,yb,CRt);P.text(xb+(cur>0?0.2:-0.2),yb-0.2,"B",CRt,13,cur>0?"start":"end");
      }
      P.filled(1,1,CL);P.text(0.8,1.5,"A",CL,13,"end");
      if(revealed)P.text(3.4,4.6,"tangent",CG,11,"end");
    }
    function table(){
      var tb=$("scTab").querySelector("tbody");tb.innerHTML="";
      for(var i=0;i<H.length;i++){
        var tr=document.createElement("tr");
        if(i<=k){var h=hF(i),xb=fadd(F(1),h),yb=fmul(xb,xb),dy=fsub(yb,F(1)),m=fdiv(dy,h);
          tr.innerHTML="<td>"+dec(h)+"</td><td>("+dec(xb)+", "+dec(yb)+")</td><td>"+dec(dy)+"</td><td class='cr'>"+dec(m)+"</td>";}
        else tr.innerHTML=(i===0&&k<0)?"<td colspan='4' class='empty'>Press Move B closer</td>":"<td>&nbsp;</td><td></td><td></td><td></td>";
        if(i===k)tr.className="new";tb.appendChild(tr);
      }
    }
    function to(n){
      if(stop)stop();
      var from=cur===null?sgn()*2.3:cur;k=n;table();
      $("scStep").disabled=n>=H.length-1;$("scBack").disabled=n<0;
      if(n<0){cur=null;draw();return;}
      var target=fnum(hF(n));
      stop=tween(650,function(e){cur=from+(target-from)*e;draw();},function(){cur=target;draw();});
    }
    function pause(){if(timer){clearTimeout(timer);timer=null;}$("scPlay").textContent="Play";}
    $("scStep").addEventListener("click",function(){pause();if(k<H.length-1)to(k+1);});
    $("scBack").addEventListener("click",function(){pause();if(k>=0)to(k-1);});
    $("scPlay").addEventListener("click",function(){
      if(timer){pause();return;}
      if(k>=H.length-1){cur=null;to(-1);}
      this.textContent="Pause";
      (function next(){if(k<H.length-1){to(k+1);timer=setTimeout(next,REDUCED?900:1150);}else pause();})();
    });
    function reset(){pause();if(stop)stop();cur=null;to(-1);}
    $("scReset").addEventListener("click",function(){revealed=false;$("scSay").hidden=true;$("scReveal").hidden=true;$("scGuess").value="";reset();});
    $("scLeft").addEventListener("change",reset);
    $("scCheck").addEventListener("click",function(){
      var p=parseAns($("scGuess").value),say=$("scSay");say.hidden=false;
      if(!p){say.className="verdict no";say.textContent="Type a number.";return;}
      if(matches(p,F(2))){revealed=true;say.className="verdict ok";say.textContent="Yes. As B gets closer to A, the gradient of the secant gets closer to 2.";$("scReveal").hidden=false;retex($("scReveal"));draw();}
      else if(k>=0&&isValue(p,fnum(fdiv(fsub(fmul(fadd(F(1),hF(k)),fadd(F(1),hF(k))),F(1)),hF(k))))){say.className="verdict no";say.textContent="That is the last gradient in the table. Which whole number are the gradients getting close to?";}
      else if(isValue(p,1)){say.className="verdict no";say.textContent="1 is the x value at A. Look at the gradient column instead.";}
      else{say.className="verdict no";say.textContent="Not quite. Move B closer and watch the last column of the table.";}
    });
    $("scBack").disabled=true;table();draw();
  })();

  /* positive, negative or zero */
  (function(){
    var svg=$("sgBox");if(!svg)return;
    function f(x){return (x*x*x-3*x)/2;}
    function df(x){return (3*x*x-3)/2;}
    var PT=[{n:"P",x:-2},{n:"Q",x:-1},{n:"R",x:0},{n:"S",x:1},{n:"T",x:2}],done={};
    var WHY={"1":"The curve goes uphill here, so the tangent slopes upwards.","-1":"The curve goes downhill here, so the tangent slopes downwards.","0":"The curve is flat at this point, so the tangent is horizontal."};
    var P=GPlot(svg,{x:[-2.7,2.7],y:[-2.6,2.6],xstep:1,ystep:1});
    function draw(){
      P.clear().axes().curve(f,-2.7,2.7,CF,2.4);
      PT.forEach(function(p){
        var y=f(p.x),m=df(p.x);
        if(done[p.n]){var L=0.75/Math.sqrt(1+m*m)*1.3;P.line(p.x-L,y-m*L,p.x+L,y+m*L,m===0?CM:m>0?CG:CB,2.6);}
        P.filled(p.x,y,CL);var lb={P:[-0.28,0.1,"end"],Q:[0,0.38,"middle"],R:[0.22,0.25,"start"],S:[0,-0.55,"middle"],T:[-0.28,0.1,"end"]}[p.n];P.text(p.x+lb[0],y+lb[1],p.n,CL,13,lb[2]);
      });
    }
    var host=$("sgRows");
    PT.forEach(function(p){
      var s=Math.sign(df(p.x));
      var row=document.createElement("div");row.className="vq";row.style.padding="10px 12px";
      row.innerHTML="<div class='vrow'><b style='font-family:var(--mono);color:var(--accent);min-width:1.2em'>"+p.n+"</b><span class='sgb'></span><span class='vfb'></span></div>";
      var bx=row.querySelector(".sgb"),fb=row.querySelector(".vfb");bx.style.display="inline-flex";bx.style.gap="6px";bx.style.flexWrap="wrap";
      [["Positive",1],["Zero",0],["Negative",-1]].forEach(function(o){
        var b=document.createElement("button");b.className="btn";b.type="button";b.textContent=o[0];
        b.addEventListener("click",function(){
          if(done[p.n])return;fb.classList.remove("ok","no");
          if(o[1]===s){done[p.n]=1;b.setAttribute("aria-pressed","true");bx.querySelectorAll("button").forEach(function(x){x.disabled=true;});
            fb.classList.add("ok");fb.textContent="Correct. "+WHY[String(s)];draw();
            var n=Object.keys(done).length;$("sgScore").textContent=(n===5?"All ":"")+n+" of 5 correct";}
          else{fb.classList.add("no");fb.textContent="Not yet. Move along the curve from left to right. At "+p.n+", is it going up, going down or flat?";}
        });bx.appendChild(b);});
      host.appendChild(row);
    });
    draw();
  })();

  /* ================================================================
     04. what f'(x) = 2x means
     ================================================================ */
  (function(){
    var svg=$("mnBox");if(!svg)return;
    var P=GPlot(svg,{x:[-3.5,3.5],y:[-2,10],xstep:1,ystep:2});
    var P2=GPlot($("mnBox2"),{x:[-3.5,3.5],y:[-7,7],xstep:1,ystep:2,ylabel:"f'(x)"});
    function draw(){
      var x=+$("mnS").value,y=x*x,m=2*x;
      P.clear().axes().curve(function(t){return t*t;},-3.5,3.5,CF,2.4);
      P.line(-3.5,y+m*(-3.5-x),3.5,y+m*(3.5-x),CG,2.2).filled(x,y,CL);
      P2.clear().axes().line(-3.5,-7,3.5,7,CG,2.4).line(x,0,x,m,CM,1.2,true).filled(x,m,CG);
      $("mnV").textContent=num(x);$("mnF").textContent=num(y);$("mnD").textContent=num(m);
      $("mnOut").innerHTML="Point on the curve: ("+num(x)+", "+num(y)+")<br>\\( f'("+(+x.toFixed(4))+") = 2("+(+x.toFixed(4))+") = "+(+m.toFixed(4))+" \\)<br>"+
        (Math.abs(m)<1e-9?"The tangent is flat at the lowest point.":m>0?"The curve goes uphill here, and the derivative is positive.":"The curve goes downhill here, and the derivative is negative.");
      retex($("mnOut"));
    }
    $("mnS").addEventListener("input",draw);
    numQ("mn1","mn1c","mn1s",6,{ok:"Correct. f'(3) = 2 \u00d7 3 = 6.",fn:function(p){return isValue(p,9)?"9 is the height of the curve, f(3). The gradient is f'(3) = 2 \u00d7 3.":"Use f'(x) = 2x with x = 3.";}});
    numQ("mn2","mn2c","mn2s",-3,{ok:"Correct. f'(\u22121.5) = 2 \u00d7 (\u22121.5) = \u22123. The curve goes downhill there.",fn:function(p){return isValue(p,3)?"Check the sign. x is negative, so 2x is negative.":isValue(p,2.25)?"2.25 is the height of the curve. The gradient is 2 \u00d7 (\u22121.5).":"Use f'(x) = 2x with x = \u22121.5.";}});
    draw();
  })();

  /* ================================================================
     05. the power rule, one move at a time
     ================================================================ */
  (function(){
    var sel=$("prN");if(!sel)return;
    var NS_=[["2",F(2)],["3",F(3)],["7",F(7)],["10",F(10)],["1",F(1)],["\u22121",F(-1)],["\u22122",F(-2)],["1/2",F(1,2)],["3/2",F(3,2)]],stage=0;
    NS_.forEach(function(o,i){var op=document.createElement("option");op.value=i;op.textContent=o[0];sel.appendChild(op);});
    function show(){
      var n=NS_[+sel.value][1],nt=ftex(n),lines=["\\[ \\frac{d}{dx}\\left(x^{"+nt+"}\\right) \\]"];
      if(stage>=1)lines.push("<p class='wnote'>Bring the power down to the front.</p>\\[ \\boxed{"+nt+"}\\;x^{"+nt+"} \\]");
      if(stage>=2){
        var res=mono(n,fsub(n,F(1))),extra="";
        if(n.n===1&&n.d===1)extra="<p class='wnote'>\\(x^0 = 1\\), so the answer is 1. The line \\(y = x\\) has gradient 1.</p>";
        else if(n.n<0)extra="<p class='wnote'>With a positive power this is \\("+(function(){var c=n,p=fsub(F(1),n);return (c.n<0?"-":"")+"\\dfrac{"+Math.abs(c.n)+"}{x^{"+ftex(p)+"}}";})()+"\\).</p>";
        lines.push("<p class='wnote'>Take 1 from the power.</p>\\[ "+nt+"\\,x^{"+nt+" - 1} = "+res+" \\]"+extra);
      }
      $("prShow").innerHTML=lines.join("");retex($("prShow"));
      $("prS1").disabled=stage>=1;$("prS2").disabled=stage!==1;
    }
    $("prS1").addEventListener("click",function(){stage=1;show();});
    $("prS2").addEventListener("click",function(){stage=2;show();});
    $("prReset").addEventListener("click",function(){stage=0;show();});
    sel.addEventListener("change",function(){stage=0;show();});
    show();
  })();

  /* the constant rule */
  (function(){
    var svg=$("crBox");if(!svg)return;
    var P=GPlot(svg,{x:[-4,4],y:[-1,7],xstep:1,ystep:1});
    P.clear().axes().line(-4,5,4,5,CL,2.6);P.text(2.2,5.5,"y = 5",CL,12,"start");P.text(-2,4.3,"gradient = 0",CM,11);
  })();

  /* ================================================================
     06. differentiate term by term
     ================================================================ */
  (function(){
    var host=$("tbCtl");if(!host)return;
    var T=[[2,3],[-3,2],[4,0]],COL=[CL,CRt,CG];
    T.forEach(function(t,i){
      var row=document.createElement("div");row.className="vrow";row.style.marginBottom="8px";
      row.innerHTML="<b style='font-family:var(--mono);min-width:4.2em'>Term "+(i+1)+"</b><label style='font-size:.85rem'>number <input type='number' class='vin' min='-9' max='9' step='1' value='"+t[0]+"' style='width:66px' aria-label='Term "+(i+1)+" number in front'></label>"+
        "<label style='font-size:.85rem'>power <select class='sel' aria-label='Term "+(i+1)+" power'></select></label>";
      row.querySelector("b").style.color=COL[i];
      var s=row.querySelector("select");
      for(var n=0;n<=5;n++){var o=document.createElement("option");o.value=n;o.textContent=n;if(n===t[1])o.selected=true;s.appendChild(o);}
      row.querySelector("input").addEventListener("input",function(){var v=Math.round(+this.value);T[i][0]=isNaN(v)?0:Math.max(-9,Math.min(9,v));paint();});
      s.addEventListener("change",function(){T[i][1]=+this.value;paint();});
      host.appendChild(row);
    });
    var svg=$("tbBox"),P=null;
    function paint(){
      var D=T.map(dterm);
      $("tbF").innerHTML="\\[ f(x) = "+polyTex(T)+" \\]";
      var rows=T.map(function(t,i){
        if(t[0]===0)return "";
        var c=t[0],n=t[1],how=n===0?"a constant gives 0":n===1?c+" \\times 1":c+" \\times "+n+"x^{"+n+" - 1}";
        return "<div class='wl'><b style='font-family:var(--mono);color:"+COL[i]+"'>Term "+(i+1)+"</b> &nbsp; \\( "+mono(c,n)+" \\;\\longrightarrow\\; "+(n===0?"0":how+" = "+mono(D[i][0],D[i][1]))+" \\)"+(n===0?" &nbsp; (a constant)":"")+"</div>";
      }).join("");
      $("tbD").innerHTML=(rows||"<div class='wl'>Every term is 0.</div>")+"\\[ f'(x) = "+polyTex(D)+" \\]";
      retex($("tbF"));retex($("tbD"));
      /* the graph: f with its tangent at the chosen x */
      var x=+$("tbX").value,y=evalPoly(T,x),m=0;
      T.forEach(function(t){if(t[1]>0)m+=t[0]*t[1]*Math.pow(x,t[1]-1);});
      var ys=[];for(var k=0;k<=40;k++)ys.push(evalPoly(T,-2+k*0.1));
      var lo=Math.min.apply(null,ys),hi=Math.max.apply(null,ys);if(hi-lo<4){var mid=(hi+lo)/2;lo=mid-2;hi=mid+2;}
      var pad=(hi-lo)*0.12;lo=Math.floor(lo-pad);hi=Math.ceil(hi+pad);
      P=GPlot(svg,{x:[-2.4,2.4],y:[lo,hi],xstep:1});
      P.clear().axes().curve(function(t){return evalPoly(T,t);},-2.4,2.4,CF,2.4);
      P.line(-2.4,y+m*(-2.4-x),2.4,y+m*(2.4-x),CG,2).filled(x,y,CL);
      $("tbXV").textContent=neat(x);
      $("tbOut").innerHTML="At \\(x = "+x+"\\), the gradient of the tangent is \\(f'("+x+") = \\) <b>"+num(m)+"</b>."+(Math.abs(m)<1e-9?" The tangent is flat here.":"");
      retex($("tbOut"));
    }
    $("tbX").addEventListener("input",paint);
    paint();
  })();
