  /* ================================================================
     Mock Test 1: solutions, answer checks and the optional extras
     ================================================================ */
  var NS="http://www.w3.org/2000/svg";
  function mk(n,a){var e=document.createElementNS(NS,n);for(var p in a)e.setAttribute(p,a[p]);return e;}
  function $(id){return document.getElementById(id);}

  /* typeset maths now if it can be seen, otherwise when its question is next shown */
  var texLater=[];
  function retex(el){
    if(!(window.MathJax&&window.MathJax.typesetPromise))return;
    if(el.offsetParent===null){if(texLater.indexOf(el)<0)texLater.push(el);return;}
    window.MathJax.typesetPromise([el]).catch(function(){});
  }
  function flushTex(){
    if(!(window.MathJax&&window.MathJax.typesetPromise))return;
    var now=texLater.filter(function(e){return e.isConnected&&e.offsetParent!==null;});
    texLater=texLater.filter(function(e){return now.indexOf(e)<0&&e.isConnected;});
    if(now.length)window.MathJax.typesetPromise(now).catch(function(){});
  }
  if("MutationObserver" in window)
    new MutationObserver(function(){flushTex();}).observe(document.body,{attributes:true,attributeFilter:["hidden","open"],subtree:true});
  document.addEventListener("toggle",function(){flushTex();},true);

  /* ---------------- exact fractions ---------------- */
  function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=b;b=a%b;a=t;}return a||1;}
  function F(n,d){if(d===undefined)d=1;if(d<0){n=-n;d=-d;}var g=gcd(n,d);return {n:n/g,d:d/g};}
  function fmul(a,b){return F(a.n*b.n,a.d*b.d);}
  function fadd(a,b){return F(a.n*b.d+b.n*a.d,a.d*b.d);}
  function ftxt(a){return a.d===1?neg(a.n):neg(a.n)+"/"+a.d;}
  function neg(v){return String(v).replace(/-/g,"−");}

  /* a number typed by a student: whole number, decimal or fraction such as -3/5 */
  function parseNum(s){
    s=(s||"").trim().replace(/[−–]/g,"-").replace(/\s+/g,"").replace(/^\+/,"");
    if(!s)return null;
    var m=s.match(/^(-?)(\d+(?:\.\d+)?)\/(-?)(\d+(?:\.\d+)?)$/);
    if(m){var d=parseFloat(m[4]);if(!d)return null;var v=parseFloat(m[2])/d;return ((m[1]==="-")!==(m[3]==="-"))?-v:v;}
    if(/^-?(\d+\.?\d*|\.\d+)$/.test(s))return parseFloat(s);
    return null;
  }

  /* ---------------- small matrices and column vectors as HTML ---------------- */
  function mxHTML(rows,opt){
    opt=opt||{};
    var h='<span class="mx'+(opt.cls?" "+opt.cls:"")+'"'+(opt.id?' id="'+opt.id+'"':"")+'><span class="br l"></span><table><tbody>';
    rows.forEach(function(r,i){
      h+="<tr>";
      r.forEach(function(v,j){
        var c=opt.cell?opt.cell(i,j):"";
        h+='<td data-r="'+i+'" data-c="'+j+'"'+(c?' class="'+c+'"':"")+'>'+(opt.btn?'<button type="button" class="cb">'+v+"</button>":v)+"</td>";
      });
      h+="</tr>";
    });
    return h+'</tbody></table><span class="br r"></span></span>';
  }
  function colHTML(v){return mxHTML(v.map(function(x){return [typeof x==="number"?neg(x):x];}));}
  function nf(v){return neg(v);}
  function r3(v){return neg(+v.toPrecision(3));}
  function line(lhs,parts){return '<div class="xl"><span class="xlh">'+lhs+'</span>'+parts.join('<span class="xop">=</span>')+"</div>";}

  /* ---------------- worked solutions: show and hide ---------------- */
  function setSol(btn,open){
    var body=btn.closest(".solp").querySelector(".solbody");
    body.hidden=!open;
    btn.setAttribute("aria-expanded",String(open));
    btn.textContent=open?"Hide the solution":"Show the solution";
    var hint=btn.closest(".solp").querySelector(".solhint");
    if(hint)hint.hidden=open;
    if(open)retex(body);
  }
  document.querySelectorAll(".soltog").forEach(function(b){
    b.addEventListener("click",function(){setSol(b,b.getAttribute("aria-expanded")!=="true");});
  });
  $("openAll").addEventListener("click",function(){document.querySelectorAll(".soltog").forEach(function(b){setSol(b,true);});});
  $("closeAll").addEventListener("click",function(){document.querySelectorAll(".soltog").forEach(function(b){setSol(b,false);});});

  /* ---------------- extra: check your answers ---------------- */
  document.querySelectorAll(".ck").forEach(function(box){
    var ans=box.dataset.ans.split(",").map(Number),tol=parseFloat(box.dataset.tol)||1e-9,set=box.dataset.set==="1";
    var ins=box.querySelectorAll("input.ci"),fb=box.querySelector(".vfb");
    function check(){
      var got=[],blank=false,bad=false;
      ins.forEach(function(i){var v=parseNum(i.value);if(i.value.trim()==="")blank=true;else if(v===null)bad=true;got.push(v);});
      ins.forEach(function(i){i.classList.remove("ok","no");});
      if(blank){fb.className="vfb no";fb.textContent="Fill in every box first.";return;}
      if(bad){fb.className="vfb no";fb.textContent="Type numbers only, such as 7, -2.5 or 3/4.";return;}
      var ok;
      if(set){
        var a=ans.slice().sort(function(x,y){return x-y;}),g=got.slice().sort(function(x,y){return x-y;});
        ok=a.every(function(v,k){return Math.abs(v-g[k])<=tol;});
      }else{
        ok=true;
        got.forEach(function(v,k){var good=Math.abs(v-ans[k])<=tol;ins[k].classList.add(good?"ok":"no");if(!good)ok=false;});
        if(ins.length===1)ins[0].classList.remove("ok","no");
      }
      fb.className="vfb "+(ok?"ok":"no");
      fb.textContent=ok?"Correct.":(ins.length>1&&!set?"Not yet. The boxes in red need another look.":"Not yet. Compare your working with the worked solution.");
    }
    box.querySelector(".ckbtn").addEventListener("click",check);
    ins.forEach(function(i){
      i.setAttribute("inputmode","text");i.setAttribute("autocomplete","off");
      i.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();check();}});
      i.addEventListener("input",function(){fb.textContent="";i.classList.remove("ok","no");});
    });
  });

  /* ---------------- a simple graph of a quadratic ---------------- */
  function quadPlot(svg,f,x0,x1,y0,y1,xs,roots,xlab,ylab){
    while(svg.firstChild)svg.removeChild(svg.firstChild);
    var W=520,H=+svg.getAttribute("viewBox").split(" ")[3],L=44,R=12,T=12,B=28;
    function X(x){return L+(x-x0)/(x1-x0)*(W-L-R);}
    function Y(y){return T+(y1-y)/(y1-y0)*(H-T-B);}
    for(var gx=Math.ceil(x0);gx<=x1;gx++)svg.appendChild(mk("line",{x1:X(gx),y1:T,x2:X(gx),y2:H-B,stroke:"var(--line)","stroke-width":gx===0?1.4:.6}));
    var step=(y1-y0)>30?5:2;
    for(var gy=Math.ceil(y0/step)*step;gy<=y1;gy+=step){
      svg.appendChild(mk("line",{x1:L,y1:Y(gy),x2:W-R,y2:Y(gy),stroke:"var(--line)","stroke-width":gy===0?1.6:.6}));
      var t=mk("text",{x:L-6,y:Y(gy)+4,"text-anchor":"end","font-size":11,fill:"var(--muted)","font-family":"var(--mono)"});t.textContent=neg(gy);svg.appendChild(t);
    }
    for(gx=Math.ceil(x0);gx<=x1;gx+=1){
      if(gx%2&&x1-x0>8)continue;
      var u=mk("text",{x:X(gx),y:H-B+16,"text-anchor":"middle","font-size":11,fill:"var(--muted)","font-family":"var(--mono)"});u.textContent=neg(gx);svg.appendChild(u);
    }
    var d="";for(var i=0;i<=200;i++){var x=x0+(x1-x0)*i/200,y=f(x);d+=(i?"L":"M")+X(x).toFixed(1)+" "+Y(Math.max(y0-5,Math.min(y1+5,y))).toFixed(1);}
    var cp=mk("clipPath",{id:svg.id+"c"});cp.appendChild(mk("rect",{x:L,y:T,width:W-L-R,height:H-T-B}));svg.appendChild(cp);
    svg.appendChild(mk("path",{d:d,fill:"none",stroke:"var(--accent)","stroke-width":2.4,"clip-path":"url(#"+svg.id+"c)"}));
    roots.forEach(function(r){svg.appendChild(mk("circle",{cx:X(r),cy:Y(0),r:5,fill:"var(--surface)",stroke:"var(--good)","stroke-width":2.4}));});
    var yv=f(xs);
    if(yv>=y0&&yv<=y1){
      svg.appendChild(mk("line",{x1:X(xs),y1:Y(0),x2:X(xs),y2:Y(yv),stroke:"var(--hot)","stroke-width":1.4,"stroke-dasharray":"4 3"}));
      svg.appendChild(mk("circle",{cx:X(xs),cy:Y(yv),r:6,fill:"var(--hot)"}));
    }
    var a=mk("text",{x:W-R-2,y:Y(0)-6,"text-anchor":"end","font-size":12,fill:"var(--muted)","font-style":"italic"});a.textContent=xlab;svg.appendChild(a);
    var b=mk("text",{x:L+6,y:T+12,"font-size":12,fill:"var(--muted)"});b.textContent=ylab;svg.appendChild(b);
  }

  /* ---------------- Q1: p u + q v ---------------- */
  (function(){
    var u=[4,0,-3],v=[-2,6,1],P=$("q1p"),Q=$("q1q"),out=$("q1out");
    function upd(){
      var p=+P.value,q=+Q.value;$("q1pv").textContent=neg(p);$("q1qv").textContent=neg(q);
      var pu=u.map(function(x){return p*x;}),qv=v.map(function(x){return q*x;}),s=pu.map(function(x,k){return x+qv[k];});
      var mag=Math.sqrt(s.reduce(function(a,x){return a+x*x;},0));
      out.innerHTML=line(nf(p)+"u + "+(q<0?"("+nf(q)+")":nf(q))+"v",[colHTML(pu)+'<span class="xop">+</span>'+colHTML(qv),colHTML(s)])+
        '<p class="xmsg">Magnitude: √('+s.map(function(x){return x<0?"("+neg(x)+")²":x+"²";}).join(" + ")+")"+(Number.isInteger(mag)?" = "+mag:" ≈ "+r3(mag))+"</p>"+
        (p===3&&q===-2?'<p class="xmsg good">This is part (a): 3u − 2v = 16i − 12j − 11k.</p>':"");
    }
    P.addEventListener("input",upd);Q.addEventListener("input",upd);upd();
  })();

  /* ---------------- Q2: collinear points ---------------- */
  (function(){
    var K=$("q2k"),out=$("q2out");
    function upd(){
      var k=+K.value;$("q2kv").textContent=neg(k);
      var pr=[9,6,k-3],pq=[3,2,-4],r3v=F(k-3,-4);
      var ok=(k===-9);
      out.innerHTML=line("PR",[colHTML(pr)])+line("PQ",[colHTML(pq)])+
        '<table class="dtab rat"><thead><tr><th>Component</th><th>PR ÷ PQ</th></tr></thead><tbody>'+
        "<tr><td>First</td><td>9 ÷ 3 = 3</td></tr><tr><td>Second</td><td>6 ÷ 2 = 3</td></tr>"+
        '<tr><td>Third</td><td class="'+(ok?"okc":"noc")+'">'+neg(k-3)+" ÷ (−4) = "+ftxt(r3v)+"</td></tr></tbody></table>"+
        '<p class="xmsg '+(ok?"good":"")+'">'+(ok?"All three ratios are 3, so PR = 3PQ. P, Q and R are collinear when k = −9.":"The ratios are not all equal, so PR is not a multiple of PQ and the points are not on one line.")+"</p>";
    }
    K.addEventListener("input",upd);upd();
  })();

  /* ---------------- Q3: the dot product as t changes ---------------- */
  (function(){
    var T=$("q3t"),svg=$("q3svg"),out=$("q3out");
    function f(t){return t*t+2*t-8;}
    function upd(){
      var t=+T.value;$("q3tv").textContent=neg(t);
      quadPlot(svg,f,-6,4,-10,16,t,[-4,2],"t","a · b");
      var v=f(t);
      out.innerHTML='<p class="xmsg">a = ('+neg(t)+", 2, −1) and b = ("+neg(t)+", "+neg(t)+", 8)</p>"+
        '<p class="xmsg">a · b = ('+neg(t)+")("+neg(t)+") + (2)("+neg(t)+") + (−1)(8) = "+neg(t*t)+" + "+(2*t<0?"("+neg(2*t)+")":2*t)+" − 8 = <b>"+neg(v)+"</b></p>"+
        '<p class="xmsg '+(v===0?"good":"")+'">'+(v===0?"The dot product is 0, so a and b are orthogonal.":"The dot product is not 0, so the vectors are not orthogonal.")+"</p>";
    }
    T.addEventListener("input",upd);upd();
  })();

  /* ---------------- Q4: angle and unit vector for any points ---------------- */
  (function(){
    var box=$("q4pts"),out=$("q4out"),start={A:[1,2,-1],B:[3,-1,2],C:[4,3,1]},ins={};
    ["A","B","C"].forEach(function(n){
      var g=document.createElement("div");g.className="pt";
      g.innerHTML='<span class="ptn">'+n+"</span> (";
      ins[n]=[];
      start[n].forEach(function(v,k){
        var i=document.createElement("input");i.className="vin pin";i.value=v;i.setAttribute("aria-label",n+" coordinate "+(k+1));i.setAttribute("inputmode","text");
        i.addEventListener("input",upd);g.appendChild(i);ins[n].push(i);
        if(k<2)g.appendChild(document.createTextNode(", "));
      });
      g.appendChild(document.createTextNode(")"));box.appendChild(g);
    });
    function get(n){return ins[n].map(function(i){return parseNum(i.value);});}
    function sq(v){return v.map(function(x){return x<0?"("+neg(x)+")²":x+"²";}).join(" + ");}
    function upd(){
      var A=get("A"),B=get("B"),C=get("C");
      if(A.concat(B,C).some(function(x){return x===null;})){out.innerHTML='<p class="xmsg">Type a number in every box.</p>';return;}
      var ab=B.map(function(x,k){return +(x-A[k]).toFixed(6);}),ac=C.map(function(x,k){return +(x-A[k]).toFixed(6);});
      var dot=ab.reduce(function(s,x,k){return s+x*ac[k];},0),m1=Math.sqrt(ab.reduce(function(s,x){return s+x*x;},0)),m2=Math.sqrt(ac.reduce(function(s,x){return s+x*x;},0));
      var h=line("(a) AB = B − A",[colHTML(ab)])+line("AC = C − A",[colHTML(ac)]);
      h+='<p class="xmsg">(b) AB · AC = '+ab.map(function(x,k){return "("+neg(x)+")("+neg(ac[k])+")";}).join(" + ")+" = <b>"+neg(+dot.toFixed(6))+"</b></p>";
      h+='<p class="xmsg">|AB| = √('+sq(ab)+") ≈ "+r3(m1)+", &nbsp; |AC| = √("+sq(ac)+") ≈ "+r3(m2)+"</p>";
      if(m1===0||m2===0){h+='<p class="xmsg">One of the vectors is zero, so there is no angle. Move the points apart.</p>';out.innerHTML=h;return;}
      var c=Math.max(-1,Math.min(1,dot/(m1*m2))),th=Math.acos(c)*180/Math.PI;
      h+='<p class="xmsg">cos θ = '+neg(+dot.toFixed(6))+" ÷ ("+r3(m1)+" × "+r3(m2)+") ≈ "+neg(+c.toFixed(4))+", &nbsp; so θ ≈ <b>"+th.toFixed(1)+"°</b></p>";
      h+=line("(c) unit vector = AC ÷ |AC|",[colHTML(ac.map(function(x){return r3(x/m2);}))]);
      if(Math.abs(dot)<1e-9)h+='<p class="xmsg good">The dot product is 0, so AB and AC are perpendicular.</p>';
      out.innerHTML=h;
    }
    upd();
  })();

  /* ---------------- Q5: where each entry of AB comes from ---------------- */
  (function(){
    var A=[[2,-1],[3,4]],B=[[1,0,-2],[5,3,1]],AB=[[0,0,0],[0,0,0]];
    for(var i=0;i<2;i++)for(var j=0;j<3;j++)AB[i][j]=A[i][0]*B[0][j]+A[i][1]*B[1][j];
    var box=$("q5mx"),out=$("q5out");
    function fmt(m){return m.map(function(r){return r.map(neg);});}
    box.innerHTML='<span class="mxl">A</span>'+mxHTML(fmt(A),{id:"q5A"})+'<span class="mxl">B</span>'+mxHTML(fmt(B),{id:"q5B"})+'<span class="mxl">=</span>'+mxHTML(fmt(AB),{id:"q5AB",btn:true});
    var picked=null;
    function show(i,j){
      box.querySelectorAll("td").forEach(function(td){td.classList.remove("rowHit","colHit","cellHit");});
      $("q5A").querySelectorAll('td[data-r="'+i+'"]').forEach(function(td){td.classList.add("rowHit");});
      $("q5B").querySelectorAll('td[data-c="'+j+'"]').forEach(function(td){td.classList.add("colHit");});
      $("q5AB").querySelector('td[data-r="'+i+'"][data-c="'+j+'"]').classList.add("cellHit");
      var t1=A[i][0]*B[0][j],t2=A[i][1]*B[1][j];
      out.innerHTML='<p class="xmsg">Row '+(i+1)+" of A times column "+(j+1)+" of B:</p>"+
        '<p class="xmsg">('+neg(A[i][0])+")("+neg(B[0][j])+") + ("+neg(A[i][1])+")("+neg(B[1][j])+") = "+neg(t1)+" + "+(t2<0?"("+neg(t2)+")":t2)+" = <b>"+neg(t1+t2)+"</b></p>";
      picked=[i,j];
    }
    $("q5AB").querySelectorAll("button.cb").forEach(function(b){
      var td=b.parentNode;b.setAttribute("aria-label","Entry in row "+(+td.dataset.r+1)+", column "+(+td.dataset.c+1));
      b.addEventListener("click",function(){show(+td.dataset.r,+td.dataset.c);});
    });
  })();

  /* ---------------- Q6: M as x changes ---------------- */
  (function(){
    var X=$("q6x"),svg=$("q6svg"),out=$("q6out");
    function f(x){return x*x-x-6;}
    function upd(){
      var x=+X.value;$("q6xv").textContent=neg(x);
      quadPlot(svg,f,-4,6,-8,24,x,[-2,3],"x","det(M)");
      var d=f(x),xs=neg(x),x1=neg(x-1);
      var h=line("M",[mxHTML([[xs,"3"],["2",x1]])])+
        '<p class="xmsg">det(M) = ('+xs+")("+x1+") − (3)(2) = "+neg(x*(x-1))+" − 6 = <b>"+neg(d)+"</b></p>";
      if(d===0)h+='<p class="xmsg bad">The determinant is 0, so M has no inverse at x = '+xs+".</p>";
      else{
        var D=Math.round(d*4),fr=function(n){return ftxt(F(Math.round(n*4),D));};
        h+=line("M⁻¹ = (1 ÷ "+neg(d)+") ×",[mxHTML([[x1,"−3"],["−2",xs]]),mxHTML([[fr(x-1),fr(-3)],[fr(-2),fr(x)]])]);
        if(x===4)h+='<p class="xmsg good">This is part (c).</p>';
      }
      out.innerHTML=h;
    }
    X.addEventListener("input",upd);upd();
  })();

  /* ---------------- Q7: cofactors one at a time ---------------- */
  (function(){
    var A=[[1,2,-1],[2,-1,3],[3,1,1]],Bv=[-3,14,8],cof=[[null,null,null],[null,null,null],[null,null,null]];
    var box=$("q7mx"),out=$("q7out"),out2=$("q7out2");
    function minorOf(i,j){
      var m=[];for(var r=0;r<3;r++){if(r===i)continue;var row=[];for(var c=0;c<3;c++){if(c!==j)row.push(A[r][c]);}m.push(row);}
      return m;
    }
    function draw(sel){
      var cm=cof.map(function(r){return r.map(function(v){return v===null?"?":neg(v);});});
      box.innerHTML='<span class="mxl">A</span>'+mxHTML(A.map(function(r){return r.map(neg);}),{id:"q7A",btn:true,cell:function(r,c){return sel&&(r===sel[0]||c===sel[1])?(r===sel[0]&&c===sel[1]?"cellHit":"done covered"):"";}})+
        '<span class="mxl">cofactors</span>'+mxHTML(cm,{id:"q7C",cell:function(r,c){return sel&&r===sel[0]&&c===sel[1]?"cellHit":(cof[r][c]===null?"done":"");}});
      $("q7A").querySelectorAll("button.cb").forEach(function(b){
        var td=b.parentNode;b.setAttribute("aria-label","Find the cofactor of the entry in row "+(+td.dataset.r+1)+", column "+(+td.dataset.c+1));
        b.addEventListener("click",function(){pick(+td.dataset.r,+td.dataset.c);});
      });
      var n=cof.reduce(function(s,r){return s+r.filter(function(v){return v!==null;}).length;},0);
      $("q7adj").disabled=(n<9);
    }
    function calc(i,j){var m=minorOf(i,j),mn=m[0][0]*m[1][1]-m[0][1]*m[1][0],s=(i+j)%2?-1:1;cof[i][j]=s*mn;return {m:m,mn:mn,s:s};}
    function pick(i,j){
      var r=calc(i,j);draw([i,j]);
      out.innerHTML='<p class="xmsg">Cover row '+(i+1)+" and column "+(j+1)+". What is left is the minor:</p>"+
        line("",[mxHTML(r.m.map(function(x){return x.map(neg);}))])+
        '<p class="xmsg">Minor = ('+neg(r.m[0][0])+")("+neg(r.m[1][1])+") − ("+neg(r.m[0][1])+")("+neg(r.m[1][0])+") = "+neg(r.mn)+"</p>"+
        '<p class="xmsg">Position ('+(i+1)+", "+(j+1)+") has sign "+(r.s>0?"+":"−")+", so the cofactor is <b>"+neg(r.s*r.mn)+"</b>.</p>";
    }
    function transposeStep(){
      var adj=[[0,0,0],[0,0,0],[0,0,0]];for(var i=0;i<3;i++)for(var j=0;j<3;j++)adj[i][j]=cof[j][i];
      var det=A[0][0]*cof[0][0]+A[0][1]*cof[0][1]+A[0][2]*cof[0][2];
      out2.innerHTML=line("adj(A)",[mxHTML(adj.map(function(r){return r.map(neg);}))])+
        '<p class="xmsg">det(A) = 1('+neg(cof[0][0])+") + 2("+neg(cof[0][1])+") + (−1)("+neg(cof[0][2])+") = "+neg(det)+"</p>"+
        line("A⁻¹ = adj(A) ÷ "+det,[mxHTML(adj.map(function(r){return r.map(function(v){return ftxt(F(v,det));});}))]);
      $("q7inv").disabled=false;
      return {adj:adj,det:det};
    }
    var last=null;
    $("q7all").addEventListener("click",function(){for(var i=0;i<3;i++)for(var j=0;j<3;j++)calc(i,j);draw(null);out.innerHTML='<p class="xmsg">All nine cofactors are found. Now transpose them.</p>';});
    $("q7adj").addEventListener("click",function(){last=transposeStep();});
    $("q7inv").addEventListener("click",function(){
      if(!last)last=transposeStep();
      var prod=last.adj.map(function(r){return r[0]*Bv[0]+r[1]*Bv[1]+r[2]*Bv[2];});
      out2.innerHTML+='<p class="xmsg">X = A⁻¹B. Multiply adj(A) by B, then divide by '+last.det+":</p>"+
        last.adj.map(function(r,k){return '<p class="xmsg">'+r.map(function(v,c){return "("+neg(v)+")("+neg(Bv[c])+")";}).join(" + ")+" = "+neg(prod[k])+", &nbsp; ÷ "+last.det+" = <b>"+ftxt(F(prod[k],last.det))+"</b></p>";}).join("")+
        '<p class="xmsg good">x = '+ftxt(F(prod[0],last.det))+", y = "+ftxt(F(prod[1],last.det))+", z = "+ftxt(F(prod[2],last.det))+"</p>";
      $("q7inv").disabled=true;
    });
    $("q7reset").addEventListener("click",function(){
      cof=[[null,null,null],[null,null,null],[null,null,null]];last=null;draw(null);
      out.textContent="Press an entry of A to start.";out2.innerHTML="";$("q7inv").disabled=true;
    });
    draw(null);
  })();

  /* ---------------- Q8: any order ---------------- */
  (function(){
    var box=$("q8in"),out=$("q8out"),start=[[3,2,1340],[5,4,2300]],ins=[];
    var heads=["","Headsets","Controllers","Total ($)"];
    heads.forEach(function(t){var s=document.createElement("span");s.className="oh";s.textContent=t;box.appendChild(s);});
    start.forEach(function(r,i){
      var l=document.createElement("span");l.className="oh";l.textContent="Lab "+(i+1);box.appendChild(l);
      ins.push(r.map(function(v,k){
        var e=document.createElement("input");e.className="vin";e.value=v;e.setAttribute("aria-label","Lab "+(i+1)+" "+heads[k+1]);e.setAttribute("inputmode","numeric");
        e.addEventListener("input",upd);box.appendChild(e);return e;
      }));
    });
    function upd(){
      var v=ins.map(function(r){return r.map(function(e){return parseNum(e.value);});});
      if(v.some(function(r){return r.some(function(x){return x===null||!Number.isInteger(x);});})){out.innerHTML='<p class="xmsg">Use whole numbers in every box.</p>';return;}
      var a=v[0][0],b=v[0][1],c=v[1][0],d=v[1][1],p=v[0][2],q=v[1][2],det=a*d-b*c;
      var h=line("A",[mxHTML([[a,b],[c,d]].map(function(r){return r.map(neg);}))])+
        '<p class="xmsg">det(A) = ('+neg(a)+")("+neg(d)+") − ("+neg(b)+")("+neg(c)+") = <b>"+neg(det)+"</b></p>";
      if(det===0){out.innerHTML=h+'<p class="xmsg bad">The determinant is 0, so A has no inverse. The two labs are in the same ratio, so there is not enough information to find both prices.</p>';return;}
      h+=line("A⁻¹ = (1 ÷ "+neg(det)+") ×",[mxHTML([[neg(d),neg(-b)],[neg(-c),neg(a)]])]);
      var hN=d*p-b*q,cN=-c*p+a*q,hp=F(hN,det),cp=F(cN,det);
      h+='<p class="xmsg">h = ('+neg(d)+" × "+p+" + "+(-b<0?"("+neg(-b)+")":-b)+" × "+q+") ÷ "+neg(det)+" = <b>"+ftxt(hp)+"</b></p>";
      h+='<p class="xmsg">c = ('+(-c<0?"("+neg(-c)+")":-c)+" × "+p+" + "+neg(a)+" × "+q+") ÷ "+neg(det)+" = <b>"+ftxt(cp)+"</b></p>";
      var sense=(hp.n>0&&cp.n>0);
      h+='<p class="xmsg '+(sense?"good":"bad")+'">'+(sense?"One headset costs $"+ftxt(hp)+" and one controller costs $"+ftxt(cp)+".":"The maths works, but a price that is zero or negative does not make sense. Real orders would not give these totals.")+"</p>";
      out.innerHTML=h;
    }
    upd();
  })();
