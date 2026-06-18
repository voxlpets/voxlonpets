/* ===================== 8BKARTUN — voxel pet engine (shared) ===================== */
(function () {
  "use strict";

  /* ---------- color helpers ---------- */
  function hexToRgb(h){h=h.replace("#","");return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)];}
  function clamp(v){return Math.max(0,Math.min(255,Math.round(v)));}
  function mul(hex,f){var c=hexToRgb(hex);return"rgb("+clamp(c[0]*f)+","+clamp(c[1]*f)+","+clamp(c[2]*f)+")";}
  function lighten(hex,a){var c=hexToRgb(hex);return"rgb("+clamp(c[0]+a)+","+clamp(c[1]+a)+","+clamp(c[2]+a)+")";}
  function box(x,y,z,w,h,d,color,tag){return{x:x,y:y,z:z,w:w,h:h,d:d,color:color,tag:tag||""};}

  /* ===================== BUILDERS ===================== */
  function buildPet(o){
    var body=o.body, head=o.head||body, snout=o.snout||lighten(body,40),
        leg=o.leg||head, hoof=o.hoof||mul(leg,0.55), ear=o.ear||head,
        nose=o.nose||"#3a2b2b", eye="#1a1414", es=o.earStyle||"up";
    var b=[];
    b.push(box(1,4,3, 7,6,7, body));
    b.push(box(0.7,9.7,2.7, 7.6,0.8,7.6, lighten(body,14)));
    if(o.mane){
      b.push(box(1.6,9.3,8.2, 5.8,1.3,4.6, o.mane));
      b.push(box(1.6,4.8,7.6, 5.4,5.4,1.1, o.mane));
      b.push(box(0.7,4.4,10.6, 1.6,5.2,2.4, o.mane));
      b.push(box(6.7,4.4,10.6, 1.6,5.2,2.4, o.mane));
    }
    b.push(box(2,5,8.5, 5,5,4.2, head));
    b.push(box(2.6,4.4,12, 3.8,3.2,2.6, snout));
    b.push(box(3.6,5.0,14.2, 1.8,1.2,0.7, nose));
    b.push(box(2.7,7.0,12.5, 0.9,1.2,0.7, eye, "eye"));
    b.push(box(4.9,7.0,12.5, 0.9,1.2,0.7, eye, "eye"));
    if(es==="up"){ b.push(box(2.3,10,9.2,1.3,2.2,1.3,ear)); b.push(box(5.4,10,9.2,1.3,2.2,1.3,ear)); }
    else if(es==="tall"){ b.push(box(2.5,10,9.4,1.2,4.0,1.2,ear)); b.push(box(5.3,10,9.4,1.2,4.0,1.2,ear)); }
    else if(es==="side"){ b.push(box(0.6,7.4,10.4,1.8,1.3,2.0,ear)); b.push(box(6.6,7.4,10.4,1.8,1.3,2.0,ear)); }
    else if(es==="floppy"){ b.push(box(0.8,5.4,10.2,1.4,3.2,2.2,ear)); b.push(box(6.8,5.4,10.2,1.4,3.2,2.2,ear)); }
    var legs=[[2,8],[6,8],[2,4],[6,4]];
    for(var i=0;i<legs.length;i++){
      b.push(box(legs[i][0],1,legs[i][1],1.6,3.4,1.6,leg));
      b.push(box(legs[i][0],0.4,legs[i][1],1.6,0.9,1.6,hoof));
      if(o.socks) b.push(box(legs[i][0],1.4,legs[i][1],1.62,1.4,1.62,o.socks));
    }
    if(o.chest) b.push(box(2.7,4.2,11.8,3.6,2.4,1.0,o.chest));
    if(o.tail)  b.push(box(3.4,5,1.2,1.4,3.2,1.4,o.tail));
    return b;
  }
  function buildBird(o){
    var body=o.body, belly=o.belly||lighten(body,60), beak=o.beak||"#f4a259",
        foot=o.foot||beak, wing=o.wing||mul(body,0.82), eye="#1a1414";
    var b=[];
    b.push(box(2.3,3,4.5, 5.4,6.8,5, body));
    b.push(box(3.1,3.2,9.2, 3.8,5.4,0.5, belly));
    b.push(box(3,9,5, 4,3.8,4, body));
    b.push(box(3.3,9.4,9.6, 0.9,1.0,0.6, eye, "eye"));
    b.push(box(5.0,9.4,9.6, 0.9,1.0,0.6, eye, "eye"));
    b.push(box(4.0,8.6,9.4, 1.8,1.2,1.6, beak));
    if(o.wattle) b.push(box(4.3,7.6,9.6,1.0,1.2,0.8,o.wattle));
    if(o.comb){ b.push(box(3.9,12.6,6.0,1.1,1.1,1.1,o.comb)); b.push(box(4.6,13.0,6.8,1.1,1.3,1.1,o.comb)); b.push(box(4.3,12.8,7.6,1.1,1.0,1.1,o.comb)); }
    b.push(box(1.7,3.6,4.8, 1.0,4.6,3.6, wing));
    b.push(box(7.0,3.6,4.8, 1.0,4.6,3.6, wing));
    var feet=[[3.4,6.0],[5.0,6.0]];
    for(var i=0;i<feet.length;i++){ b.push(box(feet[i][0],1,feet[i][1],1.3,2.0,1.3,foot)); b.push(box(feet[i][0]-0.2,0.4,feet[i][1]+1.0,1.7,0.7,1.7,foot)); }
    return b;
  }
  function buildTurtle(o){
    var shell=o.shell||"#3f7d3f", shellTop=o.shellTop||lighten(o.shell||"#3f7d3f",26), skin=o.skin||"#7fbf6a", eye="#1a1414";
    var b=[];
    b.push(box(1.6,2.4,2.6, 6.8,0.9,6.8, lighten(skin,20)));
    b.push(box(1.2,3.1,2.2, 7.6,2.7,7.6, shell));
    b.push(box(2.4,5.5,3.4, 5.2,1.8,5.2, shellTop));
    b.push(box(3.6,7.0,4.6, 2.8,1.2,2.8, shellTop));
    b.push(box(3.4,7.0,5.4,0.8,0.7,0.8, mul(shell,0.7)));
    b.push(box(4.9,7.0,5.4,0.8,0.7,0.8, mul(shell,0.7)));
    b.push(box(3,3.0,9.4, 3,3,2.8, skin));
    b.push(box(3.3,4.2,11.9,0.8,1.0,0.6, eye, "eye"));
    b.push(box(4.8,4.2,11.9,0.8,1.0,0.6, eye, "eye"));
    var legs=[[0.9,8.0],[7.0,8.0],[0.9,3.0],[7.0,3.0]];
    for(var i=0;i<legs.length;i++) b.push(box(legs[i][0],1.2,legs[i][1],2,1.9,2.2,skin));
    b.push(box(3.7,3.0,1.0,1.4,1.4,1.6, skin));
    return b;
  }

  function petDef(name,color){
    color=color||null;
    switch(name){
      case "SHEEP":   return buildPet({body:color||"#eef0f3",head:"#f3f4f6",snout:"#f6e6c4",leg:"#f6e6c4",hoof:"#7a4a2b",ear:"#f3e3c0",earStyle:"side",nose:"#caa46a"});
      case "CAT":     return buildPet({body:color||"#b8b3c4",snout:"#fff",ear:color||"#b8b3c4",earStyle:"up",nose:"#ff6f91",tail:color||"#b8b3c4",leg:color||"#b8b3c4"});
      case "DOG":     return buildPet({body:color||"#caa06a",snout:"#efe0c4",earStyle:"floppy",ear:mul(color||"#caa06a",0.78),nose:"#2b2320",leg:color||"#caa06a"});
      case "BUNNY":   return buildPet({body:color||"#e3e6ec",snout:"#fff",ear:"#ffd7e2",earStyle:"tall",nose:"#ff6f91",leg:color||"#e3e6ec",hoof:"#cfd3da"});
      case "PIG":     return buildPet({body:color||"#f3a6c0",snout:"#ef8fb0",ear:color||"#f3a6c0",earStyle:"up",nose:"#d96d93",leg:color||"#f3a6c0",hoof:"#cf6f93",tail:color||"#f3a6c0"});
      case "FOX":     return buildPet({body:color||"#f08a3c",snout:"#fff",chest:"#fff",ear:"#6b3a1c",earStyle:"up",nose:"#2b2320",socks:"#3a2a22",leg:color||"#f08a3c",tail:"#fff"});
      case "LION":    return buildPet({body:color||"#f0b24c",mane:"#b5651d",snout:"#ffe9c4",ear:"#caa46a",earStyle:"up",nose:"#7a4a2b",tail:"#b5651d",leg:color||"#f0b24c"});
      case "PENGUIN": return buildBird({body:color||"#2b303c",belly:"#f4f3ee",beak:"#f4a259",foot:"#f4a259",wing:color?mul(color,0.8):"#222732"});
      case "CHICKEN": return buildBird({body:color||"#f6f4ec",belly:"#fff",beak:"#f4a259",foot:"#f4a259",comb:"#ff3d5a",wattle:"#ff3d5a",wing:color?mul(color,0.85):"#e7e2d2"});
      case "TURTLE":  return buildTurtle({shell:color||"#3f7d3f",skin:"#8ccf6a"});
    }
    return buildPet({body:color||"#8b5cf6"});
  }

  var PET_ORDER=["SHEEP","CAT","LION","PENGUIN","TURTLE","FOX","DOG","CHICKEN"];
  var COLORS=["#eef0f3","#f0b24c","#8b5cf6","#39ff14","#00ffa3","#ff3d9a","#5cc8ff","#caa06a"];
  var VIBES=["IDLE","HYPER","ZEN"];
  var PERSONAS=["CHEERFUL","CHILL","SASSY","WISE","GAMER"];
  var PERSONA_DESC={
    CHEERFUL:"Cheerful, loves to cheer you on, and great at ideas.",
    CHILL:"Calm and relaxed, speaks softly and soothingly.",
    SASSY:"Playful and a little sassy, but still adores you.",
    WISE:"Wise and full of advice, like a calm old mentor.",
    GAMER:"Hyper and full of energy, talks like a competitive gamer."
  };
  var TASKS=["Reminders","Coding buddy","Motivation","Research","Journaling","Fitness","Study","Jokes"];

  /* expose for world.js */
  window.PetEngine={ petDef:petDef, mul:mul, lighten:lighten, box:box,
                     PET_ORDER:PET_ORDER, COLORS:COLORS, PERSONA_DESC:PERSONA_DESC };

  /* ===================== RENDER ===================== */
  function makeView(canvas){return{canvas:canvas,ctx:canvas.getContext("2d"),CW:canvas.width,CH:canvas.height,SC:12,OX:0,OY:0};}
  function projRaw(x,y,z){return[(x-z),(x+z)*0.5-y];}
  function fit(v,list,pad){
    pad=pad||0.84;var minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
    for(var i=0;i<list.length;i++){var bx=list[i];
      var cs=[[bx.x,bx.y,bx.z],[bx.x+bx.w,bx.y,bx.z],[bx.x,bx.y,bx.z+bx.d],[bx.x+bx.w,bx.y,bx.z+bx.d],[bx.x,bx.y+bx.h,bx.z],[bx.x+bx.w,bx.y+bx.h,bx.z],[bx.x,bx.y+bx.h,bx.z+bx.d],[bx.x+bx.w,bx.y+bx.h,bx.z+bx.d]];
      for(var c=0;c<8;c++){var p=projRaw(cs[c][0],cs[c][1],cs[c][2]);if(p[0]<minX)minX=p[0];if(p[0]>maxX)maxX=p[0];if(p[1]<minY)minY=p[1];if(p[1]>maxY)maxY=p[1];}}
    v.SC=Math.min((v.CW*pad)/(maxX-minX),(v.CH*pad)/(maxY-minY));
    v.OX=v.CW/2-((minX+maxX)/2)*v.SC;v.OY=v.CH/2-((minY+maxY)/2)*v.SC;
  }
  function proj(v,x,y,z,oy){return[v.OX+(x-z)*v.SC, v.OY+((x+z)*0.5-y)*v.SC+(oy||0)];}
  function poly(v,pts,fill){var c=v.ctx;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=fill;c.lineWidth=0.6;c.stroke();}
  function drawBox(v,bx,oy){
    var x0=bx.x,x1=bx.x+bx.w,y0=bx.y,y1=bx.y+bx.h,z0=bx.z,z1=bx.z+bx.d,col=bx.color;
    poly(v,[proj(v,x0,y1,z0,oy),proj(v,x1,y1,z0,oy),proj(v,x1,y1,z1,oy),proj(v,x0,y1,z1,oy)],col);
    poly(v,[proj(v,x0,y1,z1,oy),proj(v,x1,y1,z1,oy),proj(v,x1,y0,z1,oy),proj(v,x0,y0,z1,oy)],mul(col,0.82));
    poly(v,[proj(v,x1,y1,z0,oy),proj(v,x1,y1,z1,oy),proj(v,x1,y0,z1,oy),proj(v,x1,y0,z0,oy)],mul(col,0.62));
  }
  function renderScene(s){
    var v=s.view,c=v.ctx;c.clearRect(0,0,v.CW,v.CH);
    var bob=Math.sin(s.t)*s.amp;
    c.save();c.translate(v.CW/2,v.CH-v.CH*0.13);c.scale(1,0.32);
    var r=Math.max(v.CW*0.16,v.CW*0.30-Math.abs(bob));
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=s.shadow||"rgba(57,255,20,0.10)";c.fill();c.restore();
    var sorted=s.boxes.slice().sort(function(a,b){return ((a.x+a.w/2)+(a.z+a.d/2)+(a.y+a.h/2)*0.85)-((b.x+b.w/2)+(b.z+b.d/2)+(b.y+b.h/2)*0.85);});
    for(var i=0;i<sorted.length;i++){var bx=sorted[i];
      if(bx.tag==="eye"&&s.blink>0) drawBox(v,box(bx.x,bx.y+0.4,bx.z,bx.w,0.35,bx.d,bx.color),-bob);
      else drawBox(v,bx,-bob);}
  }

  var scenes=[];
  function tickScene(s){
    s.t+=s.speed;
    if(s.blink>0)s.blink--; else{s.nextBlink--;if(s.nextBlink<=0){s.blink=7;s.nextBlink=120+Math.floor((s.t*17+s.seed*53)%160);}}
  }
  function loop(){for(var i=0;i<scenes.length;i++){tickScene(scenes[i]);renderScene(scenes[i]);}requestAnimationFrame(loop);}

  /* ----- card scenes (SLOW & santai) ----- */
  [].forEach.call(document.querySelectorAll(".pet-card-canvas"),function(cv,idx){
    var v=makeView(cv);var boxes=petDef(cv.getAttribute("data-pet"),null);fit(v,boxes,0.82);
    scenes.push({view:v,boxes:boxes,t:idx*1.3,seed:idx+1,blink:0,nextBlink:60+idx*20,speed:0.014+idx*0.0015,amp:3,shadow:"rgba(160,80,255,0.16)"});
  });

  /* ----- hero showcase scene (slow cycle through pets) ----- */
  var heroCanvas=document.getElementById("heroPet");
  if(heroCanvas){
    var hv=makeView(heroCanvas);
    var hIdx=0, hBoxes=petDef(PET_ORDER[0],null); fit(hv,hBoxes,0.7);
    var heroScene={view:hv,boxes:hBoxes,t:0,seed:9,blink:0,nextBlink:90,speed:0.02,amp:5,shadow:"rgba(57,255,20,0.14)",cycle:0};
    scenes.push(heroScene);
    var nameEl=document.getElementById("heroName");
    setInterval(function(){
      hIdx=(hIdx+1)%PET_ORDER.length;
      heroScene.boxes=petDef(PET_ORDER[hIdx],null); fit(hv,heroScene.boxes,0.7);
      if(nameEl)nameEl.textContent=PET_ORDER[hIdx];
    },4200);
  }

  /* ===================== CREATOR / CONFIG ===================== */
  var creatorCanvas=document.getElementById("petCanvas");
  if(creatorCanvas){
    var cView=makeView(creatorCanvas);
    var cfg={pet:"SHEEP",color:null,vibe:"IDLE",owner:"",name:"Pixel",nick:"Pix",persona:"CHEERFUL",
             personaText:PERSONA_DESC.CHEERFUL,tasks:["Motivation","Jokes"],wallet:null};
    var cScene={view:cView,boxes:[],t:0,seed:7,blink:0,nextBlink:80,speed:0.03,amp:5,shadow:"rgba(57,255,20,0.13)"};
    scenes.push(cScene);

    function vibeSpeed(){return cfg.vibe==="HYPER"?0.085:cfg.vibe==="ZEN"?0.016:0.03;}
    function vibeAmp(){return cfg.vibe==="HYPER"?9:cfg.vibe==="ZEN"?3:5;}
    function rebuild(){cScene.boxes=petDef(cfg.pet,cfg.color);fit(cView,cScene.boxes,0.84);cScene.speed=vibeSpeed();cScene.amp=vibeAmp();
      var tag=document.getElementById("previewTag");if(tag)tag.textContent=cfg.pet;refreshReadout();}

    function chips(container,items,active,onPick){
      container.innerHTML="";
      items.forEach(function(it){
        var b=document.createElement("button");b.className="chip"+(active(it)?" active":"");b.textContent=it;
        b.addEventListener("click",function(){onPick(it);});
        container.appendChild(b);
      });
    }
    function rebuildPetChips(){chips(document.getElementById("petChips"),PET_ORDER,function(x){return cfg.pet===x;},function(x){cfg.pet=x;cfg.color=null;buildSwatches();rebuildPetChips();rebuild();});}
    function rebuildVibe(){chips(document.getElementById("vibeChips"),VIBES,function(x){return cfg.vibe===x;},function(x){cfg.vibe=x;rebuildVibe();rebuild();});}
    function rebuildPersona(){chips(document.getElementById("personaChips"),PERSONAS,function(x){return cfg.persona===x;},function(x){cfg.persona=x;cfg.personaText=PERSONA_DESC[x];var t=document.getElementById("inPersona");if(t)t.value=cfg.personaText;rebuildPersona();refreshReadout();});}
    function rebuildTasks(){chips(document.getElementById("taskChips"),TASKS,function(x){return cfg.tasks.indexOf(x)>=0;},function(x){var i=cfg.tasks.indexOf(x);if(i>=0)cfg.tasks.splice(i,1);else cfg.tasks.push(x);rebuildTasks();refreshReadout();});}
    function buildSwatches(){
      var el=document.getElementById("colorSwatches");el.innerHTML="";
      COLORS.forEach(function(hex){var s=document.createElement("button");s.className="swatch"+(cfg.color===hex?" active":"");s.style.background=hex;
        s.addEventListener("click",function(){cfg.color=hex;buildSwatches();rebuild();});el.appendChild(s);});
    }
    function refreshReadout(){
      var o=document.getElementById("roOwner");if(o)o.textContent=(cfg.owner||"—").toUpperCase();
      var n=document.getElementById("roName");if(n)n.textContent=(cfg.name||"PET").toUpperCase();
      var p=document.getElementById("roPersona");if(p)p.textContent=cfg.persona;
      var t=document.getElementById("roTasks");if(t)t.textContent=cfg.tasks.length;
    }

    var inName=document.getElementById("inName"), inNick=document.getElementById("inNick"), inPersona=document.getElementById("inPersona"), inOwner=document.getElementById("inOwner");
    if(inOwner)inOwner.addEventListener("input",function(){cfg.owner=inOwner.value;refreshReadout();});
    if(inName)inName.addEventListener("input",function(){cfg.name=inName.value;refreshReadout();});
    if(inNick)inNick.addEventListener("input",function(){cfg.nick=inNick.value;});
    if(inPersona)inPersona.addEventListener("input",function(){cfg.personaText=inPersona.value;});

    /* ----- Phantom wallet ----- */
    function phantomProvider(){ var p=window.phantom&&window.phantom.solana; if(p&&p.isPhantom)return p; if(window.solana&&window.solana.isPhantom)return window.solana; return null; }
    function shortAddr(a){ return a.slice(0,4)+"…"+a.slice(-4); }
    function setWallet(addr){
      cfg.wallet=addr;
      var st=document.getElementById("walletStatus"), bw=document.getElementById("btnWallet"), be=document.getElementById("btnEnter");
      if(st){ st.textContent="Connected: "+shortAddr(addr); st.className="wallet-status ok"; }
      if(bw){ bw.innerHTML='<span class="ph">&#128123;</span> '+shortAddr(addr); bw.classList.add("ok"); }
      if(be){ be.disabled=false; }
    }
    function connectWallet(){
      var p=phantomProvider(), st=document.getElementById("walletStatus");
      if(!p){ if(st){st.textContent="Phantom not found — opening phantom.app…"; st.className="wallet-status warn";} window.open("https://phantom.app/","_blank"); return; }
      p.connect().then(function(res){ setWallet(res.publicKey.toString()); }, function(){ if(st){st.textContent="Connection cancelled. Tap to try again."; st.className="wallet-status warn";} });
    }
    var bwl=document.getElementById("btnWallet"); if(bwl)bwl.addEventListener("click",connectWallet);
    // silently restore a previously trusted connection
    (function(){ var p=phantomProvider(); if(p&&p.connect){ p.connect({onlyIfTrusted:true}).then(function(res){ setWallet(res.publicKey.toString()); },function(){}); } })();

    function randomize(){
      cfg.pet=PET_ORDER[Math.floor(Math.random()*PET_ORDER.length)];
      cfg.color=Math.random()<0.5?null:COLORS[Math.floor(Math.random()*COLORS.length)];
      cfg.vibe=VIBES[Math.floor(Math.random()*VIBES.length)];
      cfg.persona=PERSONAS[Math.floor(Math.random()*PERSONAS.length)];cfg.personaText=PERSONA_DESC[cfg.persona];
      if(inPersona)inPersona.value=cfg.personaText;
      rebuildPetChips();rebuildVibe();rebuildPersona();buildSwatches();rebuild();
    }
    function enterWorld(){
      if(!cfg.wallet){
        var st=document.getElementById("walletStatus");
        if(st){ st.textContent="Connect Phantom first to enter →"; st.className="wallet-status warn"; }
        connectWallet(); return;
      }
      cfg.owner=((inOwner&&inOwner.value.trim())||cfg.owner||"Trainer");
      cfg.name=(inName&&inName.value)||cfg.name;cfg.nick=(inNick&&inNick.value)||cfg.nick;cfg.personaText=(inPersona&&inPersona.value)||cfg.personaText;
      try{localStorage.setItem("8bk_pet",JSON.stringify(cfg));}catch(e){}
      window.location.href="world.html";
    }
    function download(){var out=document.createElement("canvas");out.width=480;out.height=480;var oc=out.getContext("2d");oc.imageSmoothingEnabled=false;oc.drawImage(creatorCanvas,0,0,480,480);var a=document.createElement("a");a.download="voxlpets-"+cfg.pet.toLowerCase()+".png";a.href=out.toDataURL("image/png");a.click();}

    rebuildPetChips();rebuildVibe();rebuildPersona();rebuildTasks();buildSwatches();rebuild();
    var be=document.getElementById("btnEnter");if(be)be.addEventListener("click",enterWorld);
    var br=document.getElementById("btnRandom");if(br)br.addEventListener("click",randomize);
    var bd=document.getElementById("btnDownload");if(bd)bd.addEventListener("click",download);
  }

  /* ===================== TOKEN: countdown + copy ===================== */
  (function initToken(){
    var cd=document.getElementById("countdown"); if(!cd) return;
    var target=Date.UTC(2026,5,18,17,0,0); // Jun 18, 2026 · 5:00 PM UTC
    function p2(n){ return (n<10?"0":"")+n; }
    function set(id,v){ var e=document.getElementById(id); if(e)e.textContent=v; }
    function tick(){
      var diff=Math.max(0,target-Date.now());
      var s=Math.floor(diff/1000);
      var d=Math.floor(s/86400); s-=d*86400;
      var h=Math.floor(s/3600); s-=h*3600;
      var m=Math.floor(s/60); s-=m*60;
      set("cdD",p2(d)); set("cdH",p2(h)); set("cdM",p2(m)); set("cdS",p2(s));
    }
    tick(); setInterval(tick,1000);

    function copyText(val,cb){
      function done(){ cb(); }
      if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(val).then(done,done); }
      else { try{ var t=document.createElement("textarea"); t.value=val; document.body.appendChild(t); t.select(); document.execCommand("copy"); document.body.removeChild(t); }catch(e){} done(); }
    }

    var btn=document.getElementById("caCopy"), txt=document.getElementById("caText");
    if(btn&&txt){
      btn.addEventListener("click",function(){
        copyText(txt.textContent.trim(),function(){ var old="COPY"; btn.textContent="COPIED!"; btn.classList.add("ok"); setTimeout(function(){ btn.textContent=old; btn.classList.remove("ok"); },1300); });
      });
    }

    var navBtn=document.getElementById("navCa"), navWrap=document.getElementById("navCaWrap");
    if(navBtn&&navWrap){
      var navText=navWrap.querySelector(".ca-text"), navLabel=navText?navText.textContent:"CA : TBA";
      navBtn.addEventListener("click",function(){
        copyText(navBtn.getAttribute("data-ca")||"COMINGSOON",function(){
          navWrap.classList.add("ok"); if(navText)navText.textContent="COPIED!";
          setTimeout(function(){ navWrap.classList.remove("ok"); if(navText)navText.textContent=navLabel; },1300);
        });
      });
    }
  })();

  /* ===================== ENTRY ENFORCEMENT (landing) ===================== */
  /* Every user MUST create a pet + connect Phantom before world.html.
     Any link to world.html is intercepted: if no saved pet+wallet, bounce to the creator. */
  (function gateWorldLinks(){
    function hasPetWallet(){ try{ var o=JSON.parse(localStorage.getItem("8bk_pet")||"null"); return !!(o&&o.wallet); }catch(e){ return false; } }
    var links=document.querySelectorAll('a[href="world.html"], a[href="./world.html"]');
    if(!links.length) return;
    [].forEach.call(links,function(a){
      a.addEventListener("click",function(e){
        if(hasPetWallet()) return; // already created + connected → allow
        e.preventDefault();
        var c=document.getElementById("creator"); if(c&&c.scrollIntoView) c.scrollIntoView({behavior:"smooth"});
        var st=document.getElementById("walletStatus");
        if(st){ st.textContent="↑ Create your pet & connect Phantom first to enter the world."; st.className="wallet-status warn"; }
        var be=document.getElementById("btnWallet"); if(be) be.classList.add("nudge");
        setTimeout(function(){ if(be) be.classList.remove("nudge"); },1600);
      });
    });
  })();

  loop();
})();
