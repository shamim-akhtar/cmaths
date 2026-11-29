
  /* ---------------- more practice (station 11, shared by Weeks 1, 2, 3 and 5) ---------------- */
  /* The questions are written into the page by extra-practice.py. This code only marks them. */
  (function(){
    var host=document.getElementById("xp");
    if(!host)return;
    var qs=Array.prototype.slice.call(host.querySelectorAll(".xq")),level="all";
    var score=document.getElementById("xscore"),reveal=document.getElementById("xReveal");

    /* reads a whole number, a decimal or a fraction such as -3/10 */
    function read(s){
      s=String(s).replace(/[−–]/g,"-").replace(/\s+/g,"").replace(/^\$/,"");
      if(!s)return NaN;
      var num=/^[+-]?(\d+\.?\d*|\.\d+)$/;
      var p=s.split("/");
      if(p.length===1)return num.test(s)?parseFloat(s):NaN;
      if(p.length!==2||!num.test(p[0])||!num.test(p[1])||parseFloat(p[1])===0)return NaN;
      return parseFloat(p[0])/parseFloat(p[1]);
    }
    function inScope(q){return level==="all"||q.dataset.level===level;}
    function update(){
      var tot=0,ok=0;
      qs.forEach(function(q){if(inScope(q)){tot++;if(q.dataset.ok==="1")ok++;}});
      score.textContent=(tot&&ok===tot)?"All "+tot+" correct":ok+" of "+tot+" correct";
    }
    function setWork(q,show){
      q.querySelector(".xsol").hidden=!show;
      q.querySelector(".xwork").textContent=show?"Hide working":"Working";
    }
    function setHint(q,show){
      q.querySelector(".xhint").hidden=!show;
      q.querySelector(".xhintb").textContent=show?"Hide hint":"Hint";
    }
    host.querySelectorAll(".xlev").forEach(function(b){
      b.addEventListener("click",function(){
        level=b.dataset.level;
        host.querySelectorAll(".xlev").forEach(function(o){o.setAttribute("aria-pressed",String(o===b));});
        qs.forEach(function(q){q.hidden=!inScope(q);});
        update();
      });
    });
    qs.forEach(function(q){
      var ins=q.querySelectorAll(".xin"),opts=q.querySelectorAll(".xopt"),fb=q.querySelector(".xfb");
      function wrong(){
        var tries=(+q.dataset.tries||0)+1;
        q.dataset.tries=tries;
        delete q.dataset.ok;
        fb.classList.add("no");
        if(tries===1){fb.textContent="Not yet. Read the hint and try again.";setHint(q,true);}
        else fb.textContent="Still not right. Open the working for the full steps.";
        update();
      }
      function right(){
        fb.textContent="Correct.";fb.classList.add("ok");
        /* show the answer in its usual written form, such as 10x - 3 instead of 10x + (-3) */
        if(q.dataset.tidy){
          fb.innerHTML="Correct. \\( "+q.dataset.tidy+" \\)";
          if(window.MathJax&&window.MathJax.typesetPromise)window.MathJax.typesetPromise([fb]).catch(function(){});
        }
        q.dataset.ok="1";delete q.dataset.tries;update();
      }
      opts.forEach(function(o){
        o.addEventListener("click",function(){
          opts.forEach(function(x){x.setAttribute("aria-pressed",String(x===o));x.classList.remove("right","wrong");});
        });
      });
      function check(){
        fb.classList.remove("ok","no");
        if(opts.length){
          var pick=null;
          opts.forEach(function(o){o.classList.remove("right","wrong");if(o.getAttribute("aria-pressed")==="true")pick=o;});
          if(!pick){fb.textContent="Choose an answer first.";return;}
          if(pick.dataset.right==="1"){pick.classList.add("right");right();}
          else{pick.classList.add("wrong");wrong();}
          return;
        }
        var all=true,blank=0,bad=0;
        ins.forEach(function(inp){
          inp.classList.remove("ok","no");
          if(!inp.value.trim()){blank++;all=false;return;}
          var v=read(inp.value);
          if(isNaN(v)){bad++;all=false;inp.classList.add("no");return;}
          if(Math.abs(v-read(inp.dataset.ans))<=parseFloat(inp.dataset.tol))inp.classList.add("ok");
          else{inp.classList.add("no");all=false;}
        });
        if(blank===ins.length){fb.textContent="Type an answer first.";return;}
        if(bad){fb.textContent="Type numbers only, such as 4, -2.5 or 3/10.";fb.classList.add("no");return;}
        if(blank){fb.textContent="Fill in every box, then check again.";fb.classList.add("no");return;}
        if(all)right();else wrong();
      }
      q.querySelector(".xcheck").addEventListener("click",check);
      ins.forEach(function(inp){
        inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();check();}});
      });
      q.querySelector(".xhintb").addEventListener("click",function(){setHint(q,q.querySelector(".xhint").hidden);});
      q.querySelector(".xwork").addEventListener("click",function(){setWork(q,q.querySelector(".xsol").hidden);});
    });
    reveal.addEventListener("click",function(){
      var show=this.dataset.on!=="1";
      this.dataset.on=show?"1":"0";
      this.textContent=show?"Hide every working":"Show every working";
      qs.forEach(function(q){setWork(q,show);});
    });
    document.getElementById("xReset").addEventListener("click",function(){
      qs.forEach(function(q){
        delete q.dataset.ok;delete q.dataset.tries;
        q.querySelectorAll(".xin").forEach(function(i){i.value="";i.classList.remove("ok","no");});
        q.querySelectorAll(".xopt").forEach(function(o){o.setAttribute("aria-pressed","false");o.classList.remove("right","wrong");});
        var f=q.querySelector(".xfb");f.textContent="";f.classList.remove("ok","no");
        setWork(q,false);setHint(q,false);
      });
      reveal.dataset.on="0";reveal.textContent="Show every working";
      update();
    });
    update();
  })();
