(function () {
  "use strict";

  // Copy buttons: copy the text of the named code block, confirm in place.
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-copy"));
      var note = document.getElementById(btn.getAttribute("data-copy") + "-note");
      if (!target) { return; }
      var text = target.textContent.replace(/\n+$/, "");
      function done() {
        btn.textContent = "Copied";
        if (note) { note.textContent = "Copied. Replace the placeholder values with your own."; }
        window.setTimeout(function () { btn.textContent = "Copy commands"; }, 2400);
      }
      function fallback() {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "absolute";
        area.style.left = "-9999px";
        document.body.appendChild(area);
        area.select();
        try { document.execCommand("copy"); done(); }
        catch (err) { if (note) { note.textContent = "Copy failed. Select the commands and copy them by hand."; } }
        document.body.removeChild(area);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        var settled = false;
        var timer = window.setTimeout(function () { if (!settled) { settled = true; fallback(); } }, 600);
        navigator.clipboard.writeText(text).then(
          function () { if (!settled) { settled = true; window.clearTimeout(timer); done(); } },
          function () { if (!settled) { settled = true; window.clearTimeout(timer); fallback(); } });
      } else { fallback(); }
    });
  });

  // Knot demo: sample data only, nothing leaves this page.
  var net = document.querySelector("[data-demo]");
  if (!net) { return; }
  var states = ["SENT", "ACCEPTED", "IN PROGRESS", "IN REVIEW", "DONE"];
  var i = -1;
  var target = "laptop node";
  var stateEl = net.querySelector("[data-state]");
  var log = net.querySelector("[data-log]");
  var empty = net.querySelector("[data-empty]");
  var routeBtn = net.querySelector("[data-route]");
  var resetBtn = net.querySelector("[data-reset]");
  var targetEl = net.querySelector("[data-target]");

  net.querySelectorAll(".knot").forEach(function (b) {
    b.addEventListener("click", function () {
      net.querySelectorAll(".knot").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true");
      target = b.getAttribute("data-node");
      targetEl.textContent = target;
    });
  });

  routeBtn.addEventListener("click", function () {
    if (i >= states.length - 1) { return; }
    i += 1;
    stateEl.textContent = states[i];
    empty.textContent = i === states.length - 1
      ? "Success state: sample task done on the " + target + ". In a real mesh the result and comment thread travel back over the same cords."
      : "Sample task is moving. Route again to advance its state.";
    var li = document.createElement("li");
    li.textContent = "Sample: task " + states[i].toLowerCase() + " on " + target + ".";
    log.appendChild(li);
    routeBtn.textContent = i >= states.length - 1 ? "Sample task done" : "Advance sample task";
  });

  resetBtn.addEventListener("click", function () {
    i = -1;
    stateEl.textContent = "not routed yet";
    log.innerHTML = "";
    empty.textContent = "Empty state: pick a knot, then route the slip to watch the state change.";
    routeBtn.textContent = "Route sample task";
  });
})();

// v2: woven net canvas, GSAP + Lenis signature scroll. Reduced motion: static net, no smooth scroll.
(function(){
"use strict";
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
var c=document.getElementById("net");
if(c){
 var x=c.getContext("2d"),W,H,nodes=[],t=0,DPR=Math.min(devicePixelRatio||1,1.75);
 function size(){W=c.width=c.offsetWidth*DPR;H=c.height=c.offsetHeight*DPR;nodes=[];
  var cols=Math.max(5,Math.round(c.offsetWidth/210)),rows=6;
  for(var i=0;i<cols;i++)for(var j=0;j<rows;j++)nodes.push({x:(i+.5)/cols*W+Math.sin(i*7+j*3)*30*DPR,y:(j+.5)/rows*H+Math.cos(i*3+j*5)*26*DPR,i:i,j:j,ph:i*.7+j*1.3});}
 size();addEventListener("resize",function(){size();if(reduced)draw();});
 function draw(){t+=.008;x.clearRect(0,0,W,H);
  var P=nodes.map(function(n){return{x:n.x+Math.sin(t*2+n.ph)*10*DPR,y:n.y+Math.cos(t*1.6+n.ph)*8*DPR,i:n.i,j:n.j};});
  x.strokeStyle="rgba(125,138,100,.55)";x.lineWidth=1.4*DPR;x.beginPath();
  P.forEach(function(p){P.forEach(function(q){if((q.i===p.i+1&&q.j===p.j)||(q.j===p.j+1&&q.i===p.i)){x.moveTo(p.x,p.y);x.quadraticCurveTo((p.x+q.x)/2,(p.y+q.y)/2+18*DPR,q.x,q.y);}});});
  x.stroke();
  var cols=Math.max.apply(null,P.map(function(p){return p.i;}))+1;
  var path=[P[cols*2+1],P[cols*3+2],P[cols*4+3],P[cols*5+4]].filter(Boolean);
  if(path.length>1){var seg=Math.floor(t*.7)%(path.length-1),f=(t*.7)%1,a=path[seg],b=path[seg+1];
   var px=a.x+(b.x-a.x)*f,py=a.y+(b.y-a.y)*f-Math.sin(f*Math.PI)*24*DPR;
   x.save();x.translate(px,py);x.rotate(-.12);x.fillStyle="#fffdf4";x.strokeStyle="#a9321f";x.lineWidth=2*DPR;
   var w=54*DPR,h=34*DPR;x.fillRect(-w/2,-h/2,w,h);x.strokeRect(-w/2,-h/2,w,h);
   x.fillStyle="#a9321f";x.font="700 "+11*DPR+"px monospace";x.textAlign="center";x.fillText("TASK",0,4*DPR);x.restore();}
  P.forEach(function(p){x.beginPath();x.arc(p.x,p.y,7*DPR,0,7);x.fillStyle="#e9e6d8";x.fill();x.strokeStyle="#46543a";x.lineWidth=2.4*DPR;x.stroke();
   x.beginPath();x.arc(p.x,p.y,2.4*DPR,0,7);x.fillStyle="#1c2016";x.fill();});
  if(!reduced&&document.visibilityState==="visible")requestAnimationFrame(draw);}
 draw();
 document.addEventListener("visibilitychange",function(){if(!reduced&&document.visibilityState==="visible")requestAnimationFrame(draw);});
 var st=document.getElementById("hero-state");
 if(st&&!reduced){var states=["SENT","ACCEPTED","IN PROGRESS","IN REVIEW","DONE"],si=0;
  setInterval(function(){si=(si+1)%states.length;st.textContent=states[si];},1600);}
}
if(reduced||!window.gsap)return;
gsap.registerPlugin(ScrollTrigger);
if(window.Lenis){var lenis=new Lenis({lerp:.09});lenis.on("scroll",ScrollTrigger.update);
 gsap.ticker.add(function(time){lenis.raf(time*1000);});gsap.ticker.lagSmoothing(0);}
gsap.from("h1",{y:70,opacity:0,duration:1.05,ease:"power3.out"});
gsap.from(".pitch",{y:46,rotate:1.4,opacity:0,duration:.9,delay:.25,ease:"power3.out"});
document.querySelectorAll(".block,.journey").forEach(function(el){
 gsap.from(el.querySelectorAll("h2,.lede"),{y:56,opacity:0,duration:.85,ease:"power3.out",
  scrollTrigger:{trigger:el,start:"top 78%"}});});
var cord=document.querySelector(".cord-line");
if(cord){gsap.fromTo(cord,{scaleX:0},{scaleX:1,ease:"none",
 scrollTrigger:{trigger:".journey",start:"top 70%",end:"bottom 85%",scrub:.6}});
 gsap.from(".states div",{y:70,opacity:0,stagger:.14,duration:.7,ease:"power3.out",
  scrollTrigger:{trigger:".states",start:"top 82%"}});}
gsap.utils.toArray(".ladder li,.status").forEach(function(el,i){
 gsap.from(el,{x:i%2?60:-60,opacity:0,duration:.75,ease:"power3.out",
  scrollTrigger:{trigger:el,start:"top 88%"}});});
})();
