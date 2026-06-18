/* ===================== VOXLPETS — VOXEL WORLD + CITY + PET BATTLE ===================== */
(function () {
  "use strict";
  var PE = window.PetEngine || {};
  function mul(hex,f){ return PE.mul ? PE.mul(hex,f) : hex; }
  function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
  function rnd(a,b){ return a+Math.random()*(b-a); }

  /* ---------- load pet config ---------- */
  var cfg = { pet:"SHEEP", color:null, owner:"Trainer", name:"Pixel", nick:"Pix", persona:"CHEERFUL",
              personaText:"Cheerful and supportive.", tasks:["Motivation","Jokes"], vibe:"IDLE", wallet:null };
  try { var raw = localStorage.getItem("8bk_pet"); if (raw) { var o = JSON.parse(raw); for (var k in o) cfg[k]=o[k]; } } catch(e){}

  /* ---------- ENTRY GATE: need a created pet + connected Phantom wallet ---------- */
  function phantomProvider(){ var p=window.phantom&&window.phantom.solana; if(p&&p.isPhantom)return p; if(window.solana&&window.solana.isPhantom)return window.solana; return null; }
  function showGate(hasPet){
    var g=document.getElementById("gate"); if(!g){ window.location.href="index.html#creator"; return; }
    g.style.display="flex";
    var s1=document.getElementById("gateStep1");
    if(hasPet&&s1){ s1.classList.add("done"); s1.innerHTML="&#10003; Pet created"; }
    var msg=document.getElementById("gateMsg"), btnC=document.getElementById("gateConnect");
    if(btnC) btnC.addEventListener("click",function(){
      if(!hasPet){ if(msg)msg.textContent="Create your pet first →"; window.location.href="index.html#creator"; return; }
      var p=phantomProvider();
      if(!p){ if(msg)msg.textContent="Phantom not found — opening phantom.app…"; window.open("https://phantom.app/","_blank"); return; }
      if(msg)msg.textContent="Connecting…";
      p.connect().then(function(res){
        var addr=res.publicKey.toString();
        try{ var saved=JSON.parse(localStorage.getItem("8bk_pet")||"{}"); saved.wallet=addr; localStorage.setItem("8bk_pet",JSON.stringify(saved)); }catch(e){}
        window.location.reload();
      },function(){ if(msg)msg.textContent="Connection cancelled. Try again."; });
    });
  }
  if(!cfg.wallet){ showGate(!!raw); return; }

  /* ---------- canvas ---------- */
  var cv = document.getElementById("world"), ctx = cv.getContext("2d");
  var CW, CH;
  function resize(){ CW = cv.width = window.innerWidth; CH = cv.height = window.innerHeight; }
  window.addEventListener("resize", resize); resize();

  /* ---------- iso projection (rotatable + zoomable camera) ---------- */
  var TILE = 28, camX = 0, camY = 0, zoom = 1, rot = 0, ZMIN = 0.55, ZMAX = 2.4, shakeX = 0, shakeY = 0;
  function projRaw(px,py,pz){
    var c=Math.cos(rot), s=Math.sin(rot), rx=px*c-py*s, ry=px*s+py*c, T=TILE*zoom;
    return [ (rx-ry)*T, (rx+ry)*T*0.5 - pz*T ];
  }
  function S(px,py,pz){ var r=projRaw(px,py,pz); return [ camX+r[0], camY+r[1] ]; }
  function depthOf(px,py,pz,h){ var c=Math.cos(rot), s=Math.sin(rot); return px*(c+s) + py*(c-s) + (pz+(h||0)*0.5); }
  function zoomBy(f){ zoom=Math.max(ZMIN,Math.min(ZMAX,zoom*f)); }
  function rotateBy(a){ rot+=a; }
  function resetCam(){ rot=0; zoom=1; }
  (function camControls(){
    var dragging=false, lastX=0, pinchD=0;
    cv.addEventListener("wheel",function(e){ e.preventDefault(); zoomBy(e.deltaY<0?1.12:0.89); },{passive:false});
    cv.addEventListener("mousedown",function(e){ dragging=true; lastX=e.clientX; });
    window.addEventListener("mousemove",function(e){ if(!dragging)return; rotateBy((e.clientX-lastX)*0.008); lastX=e.clientX; });
    window.addEventListener("mouseup",function(){ dragging=false; });
    cv.addEventListener("touchstart",function(e){ if(e.touches.length===1){ dragging=true; lastX=e.touches[0].clientX; } else if(e.touches.length===2){ pinchD=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY); dragging=false; } },{passive:true});
    cv.addEventListener("touchmove",function(e){ if(e.touches.length===1&&dragging){ var x=e.touches[0].clientX; rotateBy((x-lastX)*0.008); lastX=x; } else if(e.touches.length===2){ var d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY); if(pinchD)zoomBy(d/pinchD); pinchD=d; } },{passive:true});
    cv.addEventListener("touchend",function(e){ if(!e.touches.length){ dragging=false; pinchD=0; } });
  })();
  function drawVox(px,py,pz,w,h,d,color){
    var x0=px,x1=px+w, y0=py,y1=py+d, z0=pz,z1=pz+h, c=ctx;
    var a=S(x0,y0,z1),b=S(x1,y0,z1),cc=S(x1,y1,z1),dd=S(x0,y1,z1);
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(cc[0],cc[1]);c.lineTo(dd[0],dd[1]);c.closePath();
    c.fillStyle=color;c.fill();c.strokeStyle=color;c.lineWidth=0.7;c.stroke();
    var e=S(x0,y1,z1),f=S(x1,y1,z1),g=S(x1,y1,z0),hh=S(x0,y1,z0);
    c.beginPath();c.moveTo(e[0],e[1]);c.lineTo(f[0],f[1]);c.lineTo(g[0],g[1]);c.lineTo(hh[0],hh[1]);c.closePath();
    var ml=mul(color,0.82);c.fillStyle=ml;c.fill();c.strokeStyle=ml;c.stroke();
    var i=S(x1,y0,z1),j=S(x1,y1,z1),kk=S(x1,y1,z0),l=S(x1,y0,z0);
    c.beginPath();c.moveTo(i[0],i[1]);c.lineTo(j[0],j[1]);c.lineTo(kk[0],kk[1]);c.lineTo(l[0],l[1]);c.closePath();
    var md=mul(color,0.62);c.fillStyle=md;c.fill();c.strokeStyle=md;c.stroke();
  }
  function V(px,py,pz,w,h,d,color){ return {px:px,py:py,pz:pz,w:w,h:h,d:d,color:color,key:px+py+(pz+h*0.5)}; }

  /* ---------- map ---------- */
  var N = 48;
  var GRASS=0,GRASS2=1,PATH=2,WATER=3,SAND=4,FLOWER=5,STONE=6,PLAZA=7;
  var TILE_COL={0:"#3f9b46",1:"#46a850",2:"#caa15a",3:"#2f7de0",4:"#e6cf8f",5:"#4fb060",6:"#7d7f93",7:"#6f6790"};
  var TILE_H={0:1,1:1,2:0.86,3:0.5,4:0.95,5:1.05,6:1.1,7:0.84};
  var map=[], solid=[];
  function inB(x,y){ return x>=0&&y>=0&&x<N&&y<N; }
  function isRoad(t){ return t===PATH||t===PLAZA; }
  function walkable(x,y){ x=Math.round(x);y=Math.round(y); if(!inB(x,y))return false; return isRoad(map[y][x]); }
  function isRoadTile(x,y){ return inB(x,y)&&isRoad(map[y][x]); }

  var HROWS=[6,7,16,17,24,25,34,35,41,42];
  var VCOLS=[6,7,16,17,24,25,33,34,40,41];
  function gen(){
    for(var y=0;y<N;y++){ map[y]=[]; for(var x=0;x<N;x++){ map[y][x]=((x*7+y*13)%5===0)?GRASS2:GRASS; } }
    for(var ri=0;ri<HROWS.length;ri++){ var r=HROWS[ri]; for(var x2=5;x2<=43;x2++) map[r][x2]=PATH; }
    for(var ci=0;ci<VCOLS.length;ci++){ var c=VCOLS[ci]; for(var y2=5;y2<=43;y2++) map[y2][c]=PATH; }
    for(var py=23;py<=26;py++) for(var px=23;px<=26;px++) map[py][px]=PLAZA; // central plaza
  }

  /* ---------- static voxels ---------- */
  var STATIC=[], landmarks={};
  function markSolid(x,y,w,d){ for(var fx=Math.floor(x);fx<Math.ceil(x+w);fx++)for(var fy=Math.floor(y);fy<Math.ceil(y+d);fy++) if(inB(fx,fy)) solid[fy*N+fx]=1; }
  function building(x,y,h,body,roof){
    var w=3,d=3;
    STATIC.push(V(x,y,1,w,h,d,body));
    var wc=pick(["#5cc8ff","#ffd166","#39ff14","#ff79c6"]);
    for(var wy=1;wy<h-0.6;wy+=1.6){ STATIC.push(V(x+0.18,y+d,1+wy,0.5,0.5,0.02,wc)); STATIC.push(V(x+w,y+0.5,1+wy,0.02,0.5,0.5,wc)); }
    STATIC.push(V(x-0.18,y-0.18,1+h,w+0.36,0.45,d+0.36,roof));
    if(h>=6){ STATIC.push(V(x+1.5,y+1.5,1+h+0.4,0.12,1.0,0.12,"#3a2b55")); STATIC.push(V(x+1.45,y+1.45,1+h+1.4,0.22,0.22,0.22,"#ff3d9a")); }
    STATIC.push(V(x+1.25,y+d,1.05,0.5,0.9,0.02,"#2a1f1a"));
    markSolid(x,y,w,d);
  }
  function tree(x,y){ STATIC.push(V(x+0.38,y+0.38,1,0.24,1.4,0.24,"#7a4a2b")); STATIC.push(V(x-0.05,y-0.05,2.2,1.1,1.0,1.1,"#2f8a3e")); STATIC.push(V(x+0.12,y+0.12,3.0,0.8,0.8,0.8,"#37a04a")); }
  function bush(x,y){ STATIC.push(V(x,y,1,0.95,0.7,0.95,"#2f8a3e")); STATIC.push(V(x+0.2,y+0.2,1.6,0.6,0.5,0.6,"#37a04a")); }
  function rock(x,y){ STATIC.push(V(x,y,1,0.9,0.6,0.9,"#7d7f93")); STATIC.push(V(x+0.25,y+0.1,1.5,0.5,0.4,0.5,"#9a9cb0")); }
  function mushroom(x,y){ STATIC.push(V(x+0.35,y+0.35,1,0.3,0.5,0.3,"#efe6d8")); STATIC.push(V(x+0.15,y+0.15,1.45,0.7,0.35,0.7,"#ff3d5a")); }
  function crystal(x,y){ STATIC.push(V(x+0.3,y+0.3,1,0.4,0.5,0.4,"#5a3a7a")); STATIC.push(V(x+0.32,y+0.32,1.45,0.36,1.1,0.36,"#39ff14")); STATIC.push(V(x+0.36,y+0.36,2.5,0.28,0.5,0.28,"#9bffb0")); }
  function lamp(x,y){ STATIC.push(V(x+0.4,y+0.4,1,0.2,1.6,0.2,"#3a2b55")); STATIC.push(V(x+0.28,y+0.28,2.6,0.45,0.45,0.45,"#ffd166")); }
  function fountain(cx,cy){ STATIC.push(V(cx-1,cy-1,1,3,0.5,3,"#9a9cb0")); STATIC.push(V(cx-0.6,cy-0.6,1.5,2.2,0.4,2.2,"#2f7de0")); STATIC.push(V(cx-0.2,cy-0.2,1.9,0.9,1.4,0.9,"#7d7f93")); STATIC.push(V(cx,cy,3.3,0.5,0.5,0.5,"#5cc8ff")); markSolid(cx-1,cy-1,3,3); }

  function buildWorld(){
    gen();
    var pal=[["#5a3a7a","#9b6bdf"],["#2f6f8a","#5fd0e0"],["#8a3b5a","#ff79c6"],["#3a4a7a","#7d9bff"],["#6a5a3a","#caa15a"]];
    var anchors=[[9,9],[13,9],[20,9],[9,13],[20,13],[9,20],[13,20],[20,20],[9,30],[13,30],[20,30],[9,37],[20,37]];
    // Pet House first (red), others varied
    building(9,9,3,"#9a3b3b","#ff7a7a"); landmarks.house={x:7.5,y:10};
    for(var i=1;i<anchors.length;i++){ var a=anchors[i], col=pal[i%pal.length]; building(a[0],a[1],pick([3,4,5,6,7,8]),col[0],col[1]); }
    fountain(13,13);
    // PARK (east): pond + sand + flowers + crystals + lamp + trees
    for(var qy=19;qy<=22;qy++)for(var qx=35;qx<=39;qx++){ map[qy][qx]=WATER; }
    for(var sy=18;sy<=23;sy++)for(var sx=34;sx<=40;sx++){ if(map[sy][sx]!==WATER&&!isRoad(map[sy][sx])){ for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){ if(inB(sx+dx,sy+dy)&&map[sy+dy][sx+dx]===WATER){ map[sy][sx]=SAND; } } } }
    for(var fy=29;fy<=31;fy++)for(var fx=29;fx<=32;fx++){ if(map[fy][fx]===GRASS||map[fy][fx]===GRASS2) map[fy][fx]=FLOWER; }
    crystal(31,18); landmarks.crystal={x:33,y:18};
    crystal(36,8); landmarks.crystal2={x:34,y:8};
    for(var ff=0;ff<1;ff++){} landmarks.flower={x:33,y:30};
    lamp(38,10); landmarks.lamp={x:40,y:10};
    lamp(30,30); lamp(8,30);
    // extra mission landmarks (all on road tiles so they're reachable)
    landmarks.fountain={x:16,y:13}; landmarks.plaza={x:24,y:24}; landmarks.pond={x:34,y:20};
    landmarks.northgate={x:24,y:6}; landmarks.southgate={x:24,y:42}; landmarks.eastgate={x:41,y:24}; landmarks.westgate={x:6,y:24};
    // scatter nature on grass (never blocks: movement is road-only)
    for(var y=2;y<N-1;y++)for(var x=2;x<N-1;x++){
      var t=map[y][x]; if(t!==GRASS&&t!==GRASS2)continue; if(solid[y*N+x])continue;
      var hsh=(x*131+y*197)%100;
      if(x>=8&&x<=23&&y>=7&&y<=40){ continue; } // keep city blocks clean
      if(hsh<7) tree(x,y); else if(hsh<11) bush(x,y); else if(hsh<13) rock(x,y); else if(hsh<14) mushroom(x,y);
    }
  }
  buildWorld();

  /* ---------- pet boxes -> world voxels ---------- */
  function petBoxesVox(boxes,px,py,baseZ,list,scale,bob){
    scale=scale||0.13;
    for(var i=0;i<boxes.length;i++){ var b=boxes[i];
      list.push({ px:px+(b.x-4)*scale, py:py+(b.z-7)*scale, pz:baseZ+b.y*scale+(bob||0),
        w:b.w*scale, h:b.h*scale, d:b.d*scale, color:b.color,
        key:px+py+(baseZ+b.y*scale+b.h*scale*0.5)+(bob||0) }); }
  }
  function humanVox(px,py,baseZ,list,phase,shirt,hair){
    shirt=shirt||"#a855f7"; hair=hair||"#3a2b55"; var sway=Math.sin(phase)*0.04;
    list.push(V(px-0.22,py-0.05,baseZ,0.18,0.5+Math.max(0,Math.sin(phase))*0.05,0.18,"#2f2a44"));
    list.push(V(px+0.06,py-0.05,baseZ,0.18,0.5+Math.max(0,-Math.sin(phase))*0.05,0.18,"#2f2a44"));
    list.push(V(px-0.26,py-0.1,baseZ+0.5,0.5,0.6,0.4,shirt));
    list.push(V(px-0.26,py-0.1,baseZ+0.5,0.5,0.12,0.4,"#39ff14"));
    list.push(V(px-0.22,py-0.08+sway,baseZ+1.1,0.42,0.42,0.38,"#f1c89b"));
    list.push(V(px-0.24,py-0.1+sway,baseZ+1.45,0.46,0.16,0.42,hair));
    list.push(V(px-0.16,py-0.12+sway,baseZ+1.28,0.07,0.08,0.04,"#1a1414"));
    list.push(V(px+0.02,py-0.12+sway,baseZ+1.28,0.07,0.08,0.04,"#1a1414"));
  }

  var basePet = (PE.petDef?PE.petDef(cfg.pet,cfg.color):[]);
  var myBoxes = basePet.slice();

  /* ---------- pet accessories (boxes in pet-local space; concat onto the pet) ---------- */
  function bxA(x,y,z,w,h,d,c){ return {x:x,y:y,z:z,w:w,h:h,d:d,color:c}; }
  var ACCESSORIES=[
    {id:"bat", name:"Bat Cape", emoji:"🦇", desc:"Become the night — black cape + bat cowl.", price:320, build:function(){ return [
      bxA(0.7,1.4,1.3, 6.6,8.4,0.55, "#15151f"), bxA(1.6,9.0,1.9, 4.8,1.4,1.1, "#0c0c14"),
      bxA(2.1,10.0,9.0, 1.0,2.0,1.4, "#15151f"), bxA(4.9,10.0,9.0, 1.0,2.0,1.4, "#15151f") ]; }},
    {id:"hero", name:"Hero Cape", emoji:"🦸", desc:"Super-pet! Red cape + chest emblem.", price:320, build:function(){ return [
      bxA(0.7,1.2,1.3, 6.6,8.6,0.55, "#d32f3a"), bxA(1.6,9.0,1.9, 4.8,1.3,1.1, "#b3242f"),
      bxA(3.0,6.2,11.9, 2.0,2.0,0.5, "#ffd23f"), bxA(3.5,6.6,12.1, 1.0,1.2,0.3, "#d32f3a") ]; }},
    {id:"crown", name:"Gold Crown", emoji:"👑", desc:"Royalty incoming — a shining gold crown.", price:480, build:function(){ return [
      bxA(2.1,10.0,8.9, 3.8,1.2,3.4, "#ffd23f"), bxA(2.2,11.2,9.4, 0.7,1.0,0.7, "#ffe06b"),
      bxA(3.6,11.2,9.4, 0.7,1.3,0.7, "#ffe06b"), bxA(5.0,11.2,9.4, 0.7,1.0,0.7, "#ffe06b"),
      bxA(3.6,11.5,9.4, 0.5,0.5,0.5, "#ff3d9a") ]; }},
    {id:"tophat", name:"Top Hat", emoji:"🎩", desc:"Dapper classic black top hat.", price:200, build:function(){ return [
      bxA(1.9,9.9,8.6, 4.4,0.5,4.4, "#1a1a22"), bxA(2.6,10.3,9.2, 2.8,2.6,2.8, "#22222c"),
      bxA(2.58,11.6,9.18, 2.84,0.6,2.84, "#d32f3a") ]; }},
    {id:"wizard", name:"Wizard Hat", emoji:"🧙", desc:"Pointy purple hat of deep wisdom.", price:340, build:function(){ return [
      bxA(2.1,10.0,8.7, 4.2,0.5,4.2, "#5a2ea6"), bxA(2.7,10.4,9.2, 3.0,1.4,3.0, "#6b34c9"),
      bxA(3.1,11.7,9.5, 2.2,1.4,2.2, "#7c3aed"), bxA(3.5,13.0,9.7, 1.3,1.5,1.3, "#9b6bdf"),
      bxA(3.9,14.4,9.8, 0.6,0.7,0.6, "#ffd23f") ]; }},
    {id:"wings", name:"Angel Wings", emoji:"🪽", desc:"Soft white feathered wings.", price:560, build:function(){ return [
      bxA(0.1,4.4,1.9, 1.0,5.2,2.6, "#f4f3ee"), bxA(6.9,4.4,1.9, 1.0,5.2,2.6, "#f4f3ee"),
      bxA(-0.5,6.0,2.3, 0.9,3.0,1.8, "#ffffff"), bxA(7.6,6.0,2.3, 0.9,3.0,1.8, "#ffffff") ]; }},
    {id:"shades", name:"Cool Shades", emoji:"😎", desc:"Way too cool. Black sunglasses.", price:170, build:function(){ return [
      bxA(2.3,6.6,12.3, 4.0,1.0,0.45, "#15151f"), bxA(2.5,6.7,12.55, 1.3,0.8,0.3, "#2f7de0"),
      bxA(4.4,6.7,12.55, 1.3,0.8,0.3, "#2f7de0") ]; }},
    {id:"bow", name:"Pink Bow", emoji:"🎀", desc:"Adorable pink ribbon bow.", price:130, build:function(){ return [
      bxA(2.0,9.9,9.2, 1.5,1.4,1.0, "#ff3d9a"), bxA(4.5,9.9,9.2, 1.5,1.4,1.0, "#ff3d9a"),
      bxA(3.6,10.1,9.2, 0.8,1.0,1.0, "#ff79c6") ]; }},
    {id:"scarf", name:"Rainbow Scarf", emoji:"🧣", desc:"Cozy striped rainbow scarf.", price:150, build:function(){ return [
      bxA(2.0,8.7,8.3, 4.0,1.0,3.7, "#ff3d5a"), bxA(2.0,9.4,8.3, 4.0,0.6,3.7, "#ffd23f"),
      bxA(3.0,6.0,11.6, 1.2,3.0,0.6, "#39ff14") ]; }},
    {id:"santa", name:"Santa Hat", emoji:"🎅", desc:"Ho ho ho! Festive red hat + pom.", price:210, build:function(){ return [
      bxA(2.2,9.9,8.8, 4.0,0.7,4.0, "#f4f3ee"), bxA(2.7,10.5,9.2, 3.0,1.6,3.0, "#d32f3a"),
      bxA(3.4,11.9,9.6, 1.6,1.2,1.6, "#d32f3a"), bxA(3.7,12.9,9.8, 1.1,1.1,1.1, "#f4f3ee") ]; }},
    {id:"flame", name:"Flame Crest", emoji:"🔥", desc:"Blazing fire crown — legendary tier.", price:680, build:function(){ return [
      bxA(2.4,10.0,9.2, 0.9,1.8,0.9, "#ff7a3d"), bxA(3.55,10.0,9.2, 0.9,2.6,0.9, "#ff3d5a"),
      bxA(4.7,10.0,9.2, 0.9,1.8,0.9, "#ffd23f"), bxA(3.6,12.5,9.3, 0.6,0.8,0.6, "#fff3b0") ]; }},
    {id:"ninja", name:"Ninja Mask", emoji:"🥷", desc:"Stealth headband + face wrap.", price:240, build:function(){ return [
      bxA(2.0,8.6,8.9, 4.2,1.0,3.7, "#1f2a44"), bxA(2.0,8.6,12.3, 4.2,1.0,0.5, "#2a3a5a"),
      bxA(1.3,8.7,9.4, 0.7,0.8,2.6, "#2a3a5a") ]; }}
  ];
  function accById(id){ for(var i=0;i<ACCESSORIES.length;i++) if(ACCESSORIES[i].id===id) return ACCESSORIES[i]; return null; }
  function rebuildPet(){
    var arr=basePet.slice();
    for(var id in equipped){ if(equipped[id]){ var a=accById(id); if(a){ var bs=a.build(); for(var i=0;i<bs.length;i++) arr.push(bs[i]); } } }
    myBoxes=arr; pet.boxes=myBoxes;
    if(document.getElementById("petMini")) renderPetStatic(el("petMini"), myBoxes);
  }

  /* ---------- NPC trainers (walk only on roads) ---------- */
  var NPC_NAMES=["Rino","Mira","Dodi","Sasha","B912","Kael","Nia","Tomo","Vex","Luna","Cyra","Bo","Juno","Riko","Hana","Zed"];
  var SHIRTS=["#ff3d9a","#5cc8ff","#39ff14","#ffd166","#ff7a3d","#9b6bdf","#5fd0e0","#ff79c6"];
  var npcs=[], pathTiles=[];
  for(var py2=0;py2<N;py2++)for(var px2=0;px2<N;px2++){ if(isRoad(map[py2][px2])) pathTiles.push([px2,py2]); }
  function spawnNpcs(start){
    var used={};
    for(var k=0;k<14;k++){
      for(var tr=0;tr<60;tr++){ var p=pick(pathTiles); var key=p[0]+","+p[1];
        if(used[key])continue; if(Math.abs(p[0]-start[0])+Math.abs(p[1]-start[1])<6)continue;
        used[key]=1; var sp=pick(PE.PET_ORDER||["SHEEP"]); var col=Math.random()<0.5?null:pick(PE.COLORS||["#f0b24c"]);
        npcs.push({ x:p[0],y:p[1],tx:p[0],ty:p[1],sp:sp,col:col,boxes:PE.petDef(sp,col),
          name:pick(NPC_NAMES),shirt:pick(SHIRTS),level:1+Math.floor(Math.random()*5),
          phase:Math.random()*6,timer:Math.floor(Math.random()*120),defeated:false }); break; }
    }
  }
  function updateNpcs(){
    for(var i=0;i<npcs.length;i++){ var n=npcs[i];
      n.timer--; if(n.timer<=0){ n.timer=150+Math.floor(Math.random()*150);
        var opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(function(d){ return isRoadTile(Math.round(n.x)+d[0],Math.round(n.y)+d[1]); });
        if(opts.length){ var d=pick(opts); n.tx=Math.round(n.x)+d[0]; n.ty=Math.round(n.y)+d[1]; } }
      var dx=n.tx-n.x,dy=n.ty-n.y,dd=Math.hypot(dx,dy);
      if(dd>0.04){ n.x+=dx*0.03; n.y+=dy*0.03; n.phase+=0.18; } else n.phase+=0.03;
    }
  }
  function npcVox(n,list){
    petBoxesVox(n.boxes, n.x+0.7, n.y+0.7, 1, list, 0.10, Math.sin(n.phase)*0.03);
    humanVox(n.x,n.y,1,list,n.phase,n.shirt,"#2a1f3a");
    if(!n.defeated){ var pz=1+1.9+Math.sin(performance.now()/350+n.phase)*0.12;
      list.push(V(n.x-0.12,n.y-0.12,pz,0.24,0.24,0.06,"#ff3d9a"));
      list.push(V(n.x-0.05,n.y-0.05,pz+0.24,0.1,0.18,0.04,"#ff3d9a")); }
  }

  /* ---------- coins (on roads) ---------- */
  var coins=[];
  function spawnCoin(){ for(var t=0;t<60;t++){ var p=pick(pathTiles); if(p){ coins.push({x:p[0],y:p[1],t:Math.random()*6}); return; } } }
  for(var ci=0;ci<12;ci++) spawnCoin();

  /* ---------- player + pet ---------- */
  var player={x:24,y:24}, pet={x:24,y:25}, phase=0, keys={}, inBattle=false, trail=[];
  spawnNpcs([24,24]);
  function typing(e){ var t=e.target; if(!t)return false; var tag=(t.tagName||"").toLowerCase();
    return tag==="input"||tag==="textarea"||t.isContentEditable; }
  window.addEventListener("keydown",function(e){ if(typing(e))return; var k=e.key.toLowerCase();
    if(["arrowup","arrowdown","arrowleft","arrowright"," "].indexOf(k)>=0)e.preventDefault();
    keys[k]=true;
    if(k==="escape"){ if(shopOpen){ closeShop(); return; } if(guideOpen){ closeGuide(); return; } if(fashionOpen){ closeFashion(); return; } }
    if(k==="b"&&!inBattle&&!guideOpen&&!fashionOpen) toggleShop();
    if(k==="e"&&!inBattle&&!shopOpen&&!guideOpen&&!fashionOpen) tryInteract(); });
  window.addEventListener("keyup",function(e){ if(typing(e))return; keys[e.key.toLowerCase()]=false; });

  function nearestNpc(){ var best=null,bd=1e9; for(var i=0;i<npcs.length;i++){ var n=npcs[i]; if(n.defeated)continue;
    var d=Math.hypot(n.x-player.x,n.y-player.y); if(d<bd){bd=d;best=n;} } return bd<1.8?best:null; }

  function updateMove(){
    if(inBattle||shopOpen||guideOpen||fashionOpen) return;
    // WASD/arrows mapped to WORLD AXES so you follow the grid roads
    var dx=0,dy=0;
    if(keys["w"]||keys["arrowup"]) dy-=1;
    if(keys["s"]||keys["arrowdown"]) dy+=1;
    if(keys["a"]||keys["arrowleft"]) dx-=1;
    if(keys["d"]||keys["arrowright"]) dx+=1;
    var moved=false;
    if(dx||dy){ var len=Math.hypot(dx,dy);dx/=len;dy/=len; var sp=0.085;
      var nx=player.x+dx*sp, ny=player.y+dy*sp;
      if(walkable(nx,player.y)){ player.x=Math.max(5,Math.min(43,nx)); moved=true; }
      if(walkable(player.x,ny)){ player.y=Math.max(5,Math.min(43,ny)); moved=true; }
      if(moved){ phase+=0.25; walkDist+=0.16; if(happiness<100&&Math.random()<0.012)happiness=Math.min(100,happiness+1); trail.push({x:player.x,y:player.y}); if(trail.length>16) trail.shift(); }
    } else phase+=0.04;
    // pet follows the breadcrumb trail (stays on the road)
    var tgt = trail.length>0 ? trail[0] : {x:player.x,y:player.y};
    var pdx=tgt.x-pet.x, pdy=tgt.y-pet.y;
    pet.x+=pdx*0.16; pet.y+=pdy*0.16;
    // coins
    for(var i=coins.length-1;i>=0;i--){ if(Math.hypot(coins[i].x-player.x,coins[i].y-player.y)<0.7){
      coins.splice(i,1); coinCount+=5; coinsCollected++; addXp(8); updateHud(); spawnCoin(); bubble("+5 $VOXL pts",1000); refreshMission(); checkCollectMission(); saveGame(); } }
    // prompt
    var n=nearestNpc();
    if(n) prompt("⚔ [E] Challenge "+n.name+" (Lv"+n.level+")");
    else if(mIdx<M.length && M[mIdx].type==="goto" && Math.hypot(player.x-M[mIdx].at.x,player.y-M[mIdx].at.y)<1.7) prompt("◎ [E] Complete: "+M[mIdx].title);
    else prompt(null);
  }

  function tryInteract(){
    if(inBattle||shopOpen||guideOpen||fashionOpen) return;
    var n=nearestNpc(); if(n){ startBattle(n); return; }
    if(mIdx<M.length && M[mIdx].type==="goto"){ var m=M[mIdx];
      if(Math.hypot(player.x-m.at.x,player.y-m.at.y)<1.7) completeMission(); else bubble("Not at the mission spot yet!",1100); }
  }
  function counterFor(type){ return type==="collect"?coinsCollected:type==="feed"?timesFed:type==="walk"?Math.floor(walkDist):type==="upgrade"?upgradesBought:type==="fashion"?fashionWins:0; }
  function completeMission(){ var m=M[mIdx]; coinCount+=m.reward; addXp(m.reward);
    sys("MISSION COMPLETE — "+m.title+"  (+"+m.reward+" pts)"); petSay(m.line); toast("MISSION CLEAR  +"+m.reward+" pts");
    mIdx++; updateHud(); refreshMission(); saveGame(); }
  function checkActiveMission(){ if(mIdx>=M.length)return; var m=M[mIdx];
    if(m.type==="goto") return; // completed by walking to the spot + E
    if(m.type==="battle"){ if(battlesWon>=m.need) completeMission(); return; }
    if(m.type==="happy"){ if(happiness>=m.need) completeMission(); return; }
    if(["collect","feed","walk","upgrade","fashion"].indexOf(m.type)>=0){ if(m.base===undefined)m.base=counterFor(m.type); if(counterFor(m.type)-m.base>=m.need) completeMission(); }
  }
  function checkBattleMission(){ checkActiveMission(); }
  function checkCollectMission(){ checkActiveMission(); }
  function addXp(n){ xp+=n; var nl=Math.floor(xp/250)+1;
    if(nl>level){ var prevTier=tierOf(level).n; level=nl; var nt=tierOf(level);
      coinCount+=level*10; hunger=Math.min(100,hunger+20); happiness=Math.min(100,happiness+25);
      var ranked=(nt.n!==prevTier);
      toast("LEVEL UP! LVL "+level+(ranked?"  ★ "+nt.n+"!":""));
      petSay("We reached level "+level+"! "+(ranked?"We ranked up to "+nt.n+"! ":"")+"+"+(level*10)+" pts 🎉");
      updateCareHud(); } }

  /* ---------- missions ---------- */
  function L(nm,dx,dy){ var l=landmarks[nm]; return l?{x:l.x,y:l.y}:{x:dx,y:dy}; }
  var M=[
    {title:"Morning Stroll", desc:"Walk "+cfg.nick+" to the red Pet House.", type:"goto", at:L("house",7,10), reward:60, line:"Yay, a morning walk! I love going out with you 🌿"},
    {title:"Coin Rush", desc:"Collect 5 glowing coins around the city.", type:"collect", need:5, reward:80, line:"Shiny coins everywhere! We're getting rich, hehe 💰"},
    {title:"Feeding Time", desc:"Feed "+cfg.nick+" once (tap 🍖 FEED).", type:"feed", need:1, reward:70, line:"Nom nom! A full tummy makes me happy 🍖"},
    {title:"Fountain Wish", desc:"Make a wish at the central fountain.", type:"goto", at:L("fountain",16,13), reward:90, line:"I wished we'd be best friends forever ⛲"},
    {title:"Crystal Hunt", desc:"Find the Energy Crystal in the east park.", type:"goto", at:L("crystal",33,18), reward:100, line:"The crystal is shiny! Our energy is full again ⚡"},
    {title:"Battle Debut", desc:"Defeat 1 trainer (walk up, press E).", type:"battle", need:1, reward:130, line:"We won! Our first battle, awesome! 🔥"},
    {title:"Garden Care", desc:"Tend the flower garden with "+cfg.nick+".", type:"goto", at:L("flower",33,30), reward:110, line:"The flowers bloomed! So gentle of you 🌸"},
    {title:"Daily Walk", desc:"Take "+cfg.nick+" for a long walk (roam the roads).", type:"walk", need:90, reward:120, line:"That walk felt amazing! I love exploring with you 🐾"},
    {title:"Treasure Trot", desc:"Collect 12 coins on your travels.", type:"collect", need:12, reward:150, line:"Our coin pouch is getting heavy! 🪙"},
    {title:"Plaza Parade", desc:"Show off "+cfg.nick+" at the central plaza.", type:"goto", at:L("plaza",24,24), reward:120, line:"Everyone's watching us! Strike a pose ✨"},
    {title:"Happy Pet", desc:"Get "+cfg.nick+"'s mood to 90 (feed + walk).", type:"happy", need:90, reward:140, line:"I'm the happiest pet in the city! 🥰"},
    {title:"Power Up!", desc:"Buy 1 power upgrade in the SHOP (Power-Ups tab).", type:"upgrade", need:1, reward:160, line:"I can feel the power surging! ⚡💪"},
    {title:"Arena Rookie", desc:"Win 2 pet battles in total.", type:"battle", need:2, reward:180, line:"Two wins! We're getting strong 💪"},
    {title:"Stargazer Hill", desc:"Reach the park lamp and watch the stars.", type:"goto", at:L("lamp",40,10), reward:150, line:"So many stars... thanks for staying with me 🌟"},
    {title:"Eastern Pond", desc:"Visit the calm pond in the east park.", type:"goto", at:L("pond",34,20), reward:140, line:"The water's so peaceful. I saw my reflection! 🐟"},
    {title:"Coin Tycoon", desc:"Collect 20 coins around town.", type:"collect", need:20, reward:200, line:"We could buy the whole shop now! 🤑"},
    {title:"Twin Crystal", desc:"Find the second crystal up north.", type:"goto", at:L("crystal2",34,8), reward:170, line:"Two crystals?! Double the power ⚡⚡"},
    {title:"North Gate Run", desc:"Sprint to the city's north gate.", type:"goto", at:L("northgate",24,6), reward:160, line:"Made it! You're getting faster 🏃"},
    {title:"Arena Champion", desc:"Win 4 pet battles in total.", type:"battle", need:4, reward:260, line:"4 wins! You're the arena champ ✨"},
    {title:"Grand Tour", desc:"Travel all the way to the east gate.", type:"goto", at:L("eastgate",41,24), reward:200, line:"We toured the whole city together! 🗺️"},
    {title:"Coin Legend", desc:"Collect 32 coins — a true collector!", type:"collect", need:32, reward:280, line:"Legendary coin haul! 🏆"},
    {title:"Hearty Meals", desc:"Feed "+cfg.nick+" 3 times total — a well-fed pet!", type:"feed", need:3, reward:200, line:"All this food makes me unstoppable! 🍗"},
    {title:"War Machine", desc:"Buy 3 power upgrades total in the SHOP.", type:"upgrade", need:3, reward:300, line:"We're a true battle duo now! ⚔️🔥"},
    {title:"Runway Star", desc:"Win 1st place in a FASHION SHOW (👗 FASHION).", type:"fashion", need:1, reward:240, line:"We're the most fashionable pet in the city! 💅👑"},
    {title:"City Guardian", desc:"Win 6 pet battles and protect the city.", type:"battle", need:6, reward:360, line:"Six wins! The city is safe with us 🛡️"}
  ];
  var mIdx=0, coinCount=0, xp=0, level=1, battlesWon=0, coinsCollected=0;
  var owned={}, equipped={};
  /* ---------- pet care + power upgrades ---------- */
  var hunger=100, happiness=100, timesFed=0, walkDist=0, upgradesBought=0, fashionWins=0;
  var upg={power:0, vitality:0, focus:0};
  (function loadProgress(){ try{ var r=localStorage.getItem("8bk_save"); if(!r)return; var s=JSON.parse(r);
    if(s.wallet&&s.wallet!==cfg.wallet)return; // separate save per wallet
    if(typeof s.coins==="number")coinCount=s.coins; if(typeof s.xp==="number")xp=s.xp; if(typeof s.level==="number")level=s.level;
    if(typeof s.battlesWon==="number")battlesWon=s.battlesWon; if(typeof s.mIdx==="number")mIdx=Math.min(s.mIdx,M.length);
    if(typeof s.coinsCollected==="number")coinsCollected=s.coinsCollected;
    if(typeof s.hunger==="number")hunger=s.hunger; if(typeof s.happiness==="number")happiness=s.happiness;
    if(typeof s.timesFed==="number")timesFed=s.timesFed; if(typeof s.walkDist==="number")walkDist=s.walkDist;
    if(typeof s.upgradesBought==="number")upgradesBought=s.upgradesBought;
    if(typeof s.fashionWins==="number")fashionWins=s.fashionWins;
    if(s.upg&&typeof s.upg==="object"){ upg.power=s.upg.power||0; upg.vitality=s.upg.vitality||0; upg.focus=s.upg.focus||0; }
    if(s.owned&&typeof s.owned==="object")owned=s.owned; if(s.equipped&&typeof s.equipped==="object")equipped=s.equipped;
  }catch(e){} })();
  function saveGame(){ try{ localStorage.setItem("8bk_save",JSON.stringify({wallet:cfg.wallet,coins:coinCount,xp:xp,level:level,
    battlesWon:battlesWon,mIdx:mIdx,coinsCollected:coinsCollected,hunger:hunger,happiness:happiness,timesFed:timesFed,
    walkDist:walkDist,upgradesBought:upgradesBought,fashionWins:fashionWins,upg:upg,owned:owned,equipped:equipped})); }catch(e){} }

  /* ---------- level tiers + pet growth ---------- */
  var TIERS=[{min:0,n:"HATCHLING",c:"#b6a7dd"},{min:3,n:"ROOKIE",c:"#39ff14"},{min:7,n:"ADEPT",c:"#5cc8ff"},{min:12,n:"CHAMPION",c:"#ff3d9a"},{min:20,n:"LEGEND",c:"#ffd23f"}];
  function tierOf(lv){ var t=TIERS[0]; for(var i=0;i<TIERS.length;i++) if(lv>=TIERS[i].min)t=TIERS[i]; return t; }
  function xpForNext(){ return level*250; }
  function petGrow(){ return 1+Math.min(level,24)*0.012; } // pet visibly grows with level

  /* ---------- pet care ---------- */
  var lastFed=0, lastCare=0;
  function careTick(now){
    if(!lastCare){ lastCare=now; return; }
    if(now-lastCare<4500) return; lastCare=now;
    hunger=Math.max(0,hunger-3);
    if(hunger<35) happiness=Math.max(0,happiness-4); else happiness=Math.min(100,happiness+1);
    updateCareHud(); refreshMission(); checkActiveMission(); saveGame();
    if(hunger<=12 && (now%2<1)) bubble(cfg.nick+" is hungry! 🍖 tap FEED",1600);
  }
  function feedPet(){ var now=performance.now();
    if(now-lastFed<2500){ toast(cfg.nick+" is still chewing!"); return; }
    lastFed=now; hunger=Math.min(100,hunger+45); happiness=Math.min(100,happiness+15); timesFed++;
    petSay(pick(["Nom nom! Thank you "+(cfg.owner||"friend")+"! 🍖","Yummy! I feel stronger 💪","So tasty! 🥰"]));
    toast("FED "+cfg.nick+"  +HUNGER +MOOD"); updateCareHud(); checkActiveMission(); saveGame();
  }
  function careMult(){ // hungry / sad pets fight weaker
    var m=1; if(hunger<35)m-=0.15; if(happiness<35)m-=0.15; return Math.max(0.6,m);
  }
  function updateCareHud(){
    var h=el("hudHunger"); if(h)h.style.width=hunger+"%";
    var m=el("hudMood"); if(m)m.style.width=happiness+"%";
    var hp=el("hudHungerPct"); if(hp)hp.textContent=Math.round(hunger);
    var mp=el("hudMoodPct"); if(mp)mp.textContent=Math.round(happiness);
  }

  /* ---------- HUD ---------- */
  function el(id){ return document.getElementById(id); }
  function updateHud(){ el("hudCoin").textContent=coinCount; el("hudLvl").textContent=level; el("hudXpNum").textContent=xp; el("hudXp").style.width=((xp%250)/250*100)+"%";
    var t=el("hudTier"); if(t){ var tt=tierOf(level); t.textContent=tt.n; t.style.color=tt.c; }
    updateCareHud(); }
  function refreshMission(){
    el("mCount").textContent=Math.min(mIdx,M.length)+"/"+M.length;
    if(mIdx>=M.length){ el("mTitle").textContent="ALL DONE!"; el("mDesc").textContent="All missions complete! Challenge more trainers, collect coins, shop for accessories 🏙️"; el("mReward").textContent="★ MAX"; return; }
    var m=M[mIdx]; el("mTitle").textContent=m.title; el("mDesc").textContent=m.desc;
    var rt="+"+m.reward+" pts";
    if(m.type==="battle") rt+="  ("+Math.min(battlesWon,m.need)+"/"+m.need+" wins)";
    else if(m.type==="happy") rt+="  ("+Math.min(Math.round(happiness),m.need)+"/"+m.need+" mood)";
    else if(["collect","feed","walk","upgrade","fashion"].indexOf(m.type)>=0){ if(m.base===undefined)m.base=counterFor(m.type);
      var unit=m.type==="collect"?" coins":m.type==="feed"?" fed":m.type==="walk"?" steps":m.type==="fashion"?" wins":" upgrades";
      rt+="  ("+Math.min(m.need,counterFor(m.type)-m.base)+"/"+m.need+unit+")"; }
    el("mReward").textContent=rt;
  }

  /* ---------- prompt ---------- */
  var promptEl=el("prompt"), promptCur=null;
  function prompt(txt){ if(txt===promptCur)return; promptCur=txt; if(!txt){promptEl.style.display="none";return;} promptEl.textContent=txt; promptEl.style.display="block"; }

  /* ---------- chat ---------- */
  var FLAV={ CHEERFUL:{pre:["Yay! ","Hehe~ ","Sweet, "],emo:"😄"}, CHILL:{pre:["Hmm, ","Easy~ ","Okay... "],emo:"😌"},
    SASSY:{pre:["Heh, ","Obviously, ","Ugh~ "],emo:"😏"}, WISE:{pre:["Know this, ","Patience, ","Listen, "],emo:"🧙"}, GAMER:{pre:["GG! ","Let's go! ","Pro tip: "],emo:"🎮"} };
  function flav(){ return FLAV[cfg.persona]||FLAV.CHEERFUL; }
  function chatPush(cls,html){ var d=document.createElement("div"); d.className="msg "+cls; d.innerHTML=html; var log=el("chatLog"); log.appendChild(d); log.scrollTop=log.scrollHeight; }
  function esc(s){ return (s+"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function sys(t){ chatPush("sys",esc(t)); }
  function basePetSay(t){ chatPush("pet","<b>"+esc(cfg.nick)+":</b> "+esc(t)); }
  function replyTo(text){ var t=text.toLowerCase(),f=flav();
    if(/\bhi\b|hello|hey|yo\b/.test(t)) return pick(f.pre)+"Hi! I'm "+cfg.name+", call me "+cfg.nick+" "+f.emo;
    if(/name|who are you/.test(t)) return "My name is "+cfg.name+" — nickname "+cfg.nick+". My persona is "+cfg.persona+" "+f.emo;
    if(/battle|fight|versus|duel/.test(t)) return pick(f.pre)+"Walk up to a trainer (the pink ⚔ tag) and press E. I'm ready to fight! 🔥";
    if(/mission|quest|task list/.test(t)){ if(mIdx>=M.length)return pick(f.pre)+"All missions are done, let's just explore!"; return pick(f.pre)+"Mission: "+M[mIdx].title+" — "+M[mIdx].desc; }
    if(/task|help|can you do/.test(t)) return pick(f.pre)+"I can help with: "+((cfg.tasks&&cfg.tasks.length)?cfg.tasks.join(", "):"anything you need")+" "+f.emo;
    if(/joke|funny|laugh/.test(t)) return pick(["Why does a pixel never get lost? It always knows its coordinates!","The most honest voxel animal? The one that never blocks!","I'm on a pixel diet — getting blockier every day 😂"]);
    if(/level|xp|coin/.test(t)) return pick(f.pre)+"LVL "+level+", XP "+xp+", coins "+coinCount+", "+battlesWon+" battle wins!";
    if(/city|town|building|road/.test(t)) return pick(f.pre)+"The neon city is to the west. Lots of trainers hang out there!";
    if(/sad|tired|stress|down/.test(t)) return pick(f.pre)+"Take a deep breath. I'm here with you, one step at a time "+f.emo;
    return pick(f.pre)+pick(["I'm listening.","Interesting!","Tell me more.","Noted, I'll remember that."])+" "+f.emo;
  }
  el("chatForm").addEventListener("submit",function(e){ e.preventDefault(); var fld=el("chatField"),v=fld.value.trim(); if(!v)return;
    chatPush("me",esc(v)); fld.value=""; setTimeout(function(){ petSay(replyTo(v)); },420); });

  /* ---------- bubble + toast ---------- */
  var bubbleEl=el("bubble"),bubbleT=0,toastEl=el("toast"),toastT=0;
  function bubble(t,ms){ bubbleEl.textContent=t; bubbleEl.style.display="block"; bubbleT=performance.now()+(ms||1400); }
  function petSay(t){ basePetSay(t); bubble(cfg.nick+": "+t,2600); }
  function toast(t){ toastEl.textContent=t; toastEl.style.display="block"; toastT=performance.now()+1800; }

  /* ---------- PET SHOP (Accessories + Power-Ups) ---------- */
  var shopOpen=false, shopTab="acc";
  var UPGRADES=[
    {id:"power", name:"Power Core", emoji:"⚔️", desc:"+4 attack damage per level — hit harder in pet wars.", base:120},
    {id:"vitality", name:"Vital Heart", emoji:"❤️", desc:"+16 max HP per level — outlast your rivals.", base:120},
    {id:"focus", name:"Focus Lens", emoji:"🎯", desc:"+4% critical-hit chance per level.", base:140}
  ];
  function upgCost(u){ return u.base*(upg[u.id]+1); }
  function setShopTab(t){ shopTab=t; var a=el("tabAcc"),p=el("tabPow"); if(a)a.classList.toggle("on",t==="acc"); if(p)p.classList.toggle("on",t==="pow"); buildShopGrid(); }
  function buildShopGrid(){
    var g=el("shopGrid"); if(!g)return; g.innerHTML="";
    if(shopTab==="pow"){
      for(var j=0;j<UPGRADES.length;j++){ (function(u){
        var lv=upg[u.id], cost=upgCost(u), can=coinCount>=cost;
        var card=document.createElement("div"); card.className="shop-card"+(lv>0?" on":"");
        card.innerHTML='<div class="sc-emo">'+u.emoji+'</div><div class="sc-name">'+u.name+'</div><div class="sc-lv">LEVEL '+lv+'</div><div class="sc-desc">'+u.desc+'</div>';
        var btn=document.createElement("button"); btn.className="sc-btn"+(can?"":" no"); btn.textContent="◆ "+cost+"  ▲ UP"; if(!can)btn.disabled=true;
        btn.addEventListener("click",function(){ buyUpgrade(u); }); card.appendChild(btn); g.appendChild(card);
      })(UPGRADES[j]); }
    } else {
      for(var i=0;i<ACCESSORIES.length;i++){ (function(a){
        var on=!!equipped[a.id], have=!!owned[a.id], canAct=have||coinCount>=a.price;
        var card=document.createElement("div"); card.className="shop-card"+(on?" on":"");
        card.innerHTML='<div class="sc-emo">'+a.emoji+'</div><div class="sc-name">'+a.name+'</div><div class="sc-desc">'+a.desc+'</div>';
        var btn=document.createElement("button"); btn.className="sc-btn"+(on?" eq":"")+(canAct?"":" no");
        btn.textContent = have ? (on?"EQUIPPED ✓":"EQUIP") : ("◆ "+a.price); if(!canAct) btn.disabled=true;
        btn.addEventListener("click",function(){ onShopAction(a); }); card.appendChild(btn); g.appendChild(card);
      })(ACCESSORIES[i]); }
    }
    var bal=el("shopBal"); if(bal)bal.textContent=coinCount;
    var rd=el("shopRedeem"); if(rd)rd.textContent=coinCount;
  }
  function onShopAction(a){
    if(!owned[a.id]){
      if(coinCount<a.price){ toast("Not enough points!"); return; }
      coinCount-=a.price; owned[a.id]=true; equipped[a.id]=true; toast("Bought "+a.name+"! "+a.emoji);
      petSay(pick(flav().pre)+"I look amazing in my "+a.name+"! "+a.emoji);
    } else { equipped[a.id]=!equipped[a.id]; }
    rebuildPet(); updateHud(); buildShopGrid(); saveGame();
  }
  function buyUpgrade(u){ var c=upgCost(u); if(coinCount<c){ toast("Not enough points!"); return; }
    coinCount-=c; upg[u.id]++; upgradesBought++; toast("Upgraded "+u.name+" → Lv"+upg[u.id]+" "+u.emoji);
    petSay(pick(["I feel the power surging! ⚡","Power up! Bring on the pet wars 💪","Level "+upg[u.id]+" "+u.name+"! 🔥"]));
    updateHud(); buildShopGrid(); checkActiveMission(); saveGame(); }
  function openShop(){ if(inBattle||guideOpen)return; shopOpen=true; var s=el("shop"); if(s)s.style.display="flex"; var sp=el("shopPet"); if(sp)sp.textContent=cfg.name; setShopTab(shopTab); }
  function closeShop(){ shopOpen=false; var s=el("shop"); if(s)s.style.display="none"; }
  function toggleShop(){ shopOpen?closeShop():openShop(); }

  /* ---------- HOW TO PLAY / GUIDE ---------- */
  var guideOpen=false;
  function missionTag(t){
    if(t==="battle")return '<span class="gm-tag gm-battle">PET WAR</span>';
    if(t==="collect")return '<span class="gm-tag gm-collect">COLLECT</span>';
    if(t==="feed"||t==="happy")return '<span class="gm-tag gm-care">CARE</span>';
    if(t==="walk")return '<span class="gm-tag gm-walk">WALK</span>';
    if(t==="upgrade")return '<span class="gm-tag gm-up">UPGRADE</span>';
    if(t==="fashion")return '<span class="gm-tag gm-fashion">FASHION</span>';
    return '<span class="gm-tag gm-goto">TRAVEL</span>'; }
  function buildGuideMissions(){
    var ol=el("guideMissions"); if(!ol)return; ol.innerHTML="";
    for(var i=0;i<M.length;i++){ var m=M[i], done=i<mIdx;
      var li=document.createElement("li"); if(done)li.className="done";
      li.innerHTML='<div class="gm-top"><b>'+(done?"✓ ":"")+esc(m.title)+'</b>'+missionTag(m.type)+'<span class="gm-rw">+'+m.reward+' pts</span></div>'+esc(m.desc);
      ol.appendChild(li); }
    var gc=el("guideMcount"); if(gc)gc.textContent=M.length;
  }
  function openGuide(){ if(inBattle)return; if(shopOpen)closeShop(); guideOpen=true; var g=el("guide"); if(g)g.style.display="flex";
    if(el("guideOwner"))el("guideOwner").textContent=cfg.owner||"VOXLPETS"; if(el("guidePet"))el("guidePet").textContent=cfg.name;
    buildGuideMissions(); }
  function closeGuide(){ guideOpen=false; var g=el("guide"); if(g)g.style.display="none"; try{ localStorage.setItem("8bk_guide_seen","1"); }catch(e){} }

  /* ---------- FASHION CONTEST ---------- */
  var fashionOpen=false;
  var ACC_STYLE={bat:14,hero:14,crown:18,tophat:12,wizard:15,wings:20,shades:10,bow:9,scarf:9,santa:11,flame:22,ninja:11};
  function tierIndex(){ var idx=0; for(var i=0;i<TIERS.length;i++) if(level>=TIERS[i].min) idx=i; return idx; }
  function fashionScore(){
    var s=22, n=0;
    for(var id in equipped){ if(equipped[id]){ s+=(ACC_STYLE[id]||8); n++; } }
    s += Math.min(n,5)*3 + tierIndex()*4 + Math.round(happiness/10);
    return Math.max(10,Math.min(99, Math.round(s + rnd(-4,6))));
  }
  function openFashion(){ if(inBattle)return; if(shopOpen)closeShop(); if(guideOpen)closeGuide();
    fashionOpen=true; var f=el("fashion"); if(f)f.style.display="flex";
    if(el("fashionPet"))el("fashionPet").textContent=cfg.name;
    renderPetStatic(el("fashionCat"), myBoxes);
    var n=0; for(var id in equipped) if(equipped[id])n++;
    if(el("fScore"))el("fScore").textContent=fashionScore();
    if(el("fJudges"))el("fJudges").textContent = n===0 ? "Tip: equip accessories in the SHOP to raise your style score!" : "Judges are ready — walk the runway!";
    if(el("fResult"))el("fResult").innerHTML=""; if(el("fPodium"))el("fPodium").innerHTML="";
  }
  function closeFashion(){ fashionOpen=false; var f=el("fashion"); if(f)f.style.display="none"; }
  function runFashion(){
    var mine=fashionScore(), rn=NPC_NAMES.slice(), rivals=[];
    for(var i=0;i<3;i++) rivals.push({name:pick(rn), score:Math.round(rnd(34,88)), me:false});
    var all=rivals.concat([{name:cfg.name+" ("+cfg.nick+")", score:mine, me:true}]);
    all.sort(function(a,b){return b.score-a.score;});
    var place=4; for(var j=0;j<all.length;j++){ if(all[j].me){ place=j+1; break; } }
    var pod=el("fPodium"); if(pod){ pod.innerHTML=""; var medal=["🥇","🥈","🥉","4️⃣"];
      for(var k=0;k<all.length;k++){ var li=document.createElement("li"); if(all[k].me)li.className="me";
        li.innerHTML='<span class="fp-m">'+medal[k]+'</span> <b>'+esc(all[k].name)+'</b> <span class="fp-s">'+all[k].score+'</span>'; pod.appendChild(li); } }
    var reward= place===1?220:place===2?110:place===3?55:25;
    coinCount+=reward; addXp(Math.round(reward*0.6)); if(place===1) fashionWins++;
    if(el("fScore"))el("fScore").textContent=mine;
    if(el("fJudges"))el("fJudges").textContent='Judges: "'+pick(["Fabulous styling!","What a confident strut!","The crowd adores it!","Bold accessory choices!","A true runway icon!"])+'"';
    if(el("fResult"))el("fResult").innerHTML=(place===1?"🏆 1ST PLACE! ":place<=3?"Placed #"+place+"! ":"#"+place+" — keep styling! ")+"<b>+"+reward+" pts</b>";
    toast((place===1?"🏆 FASHION CHAMPION! ":"Fashion show — #"+place+"  ")+"+"+reward+" pts");
    petSay(place===1?pick(["I'm the most fashionable pet here! 💅✨","We owned that runway! 👑"]):"So much fun! Let's style up even more 💖");
    updateHud(); checkActiveMission(); saveGame();
  }

  /* ---------- static pet renderer ---------- */
  function renderPetStatic(canvas,boxes){
    var c=canvas.getContext("2d"); c.clearRect(0,0,canvas.width,canvas.height);
    var minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9; function pr(x,y,z){return[(x-z),(x+z)*0.5-y];}
    for(var i=0;i<boxes.length;i++){var b=boxes[i];
      var cs=[[b.x,b.y,b.z],[b.x+b.w,b.y,b.z],[b.x,b.y,b.z+b.d],[b.x+b.w,b.y,b.z+b.d],[b.x,b.y+b.h,b.z],[b.x+b.w,b.y+b.h,b.z],[b.x,b.y+b.h,b.z+b.d],[b.x+b.w,b.y+b.h,b.z+b.d]];
      for(var q=0;q<8;q++){var p=pr(cs[q][0],cs[q][1],cs[q][2]);if(p[0]<minX)minX=p[0];if(p[0]>maxX)maxX=p[0];if(p[1]<minY)minY=p[1];if(p[1]>maxY)maxY=p[1];}}
    var sc=Math.min((canvas.width*0.82)/(maxX-minX),(canvas.height*0.82)/(maxY-minY));
    var ox=canvas.width/2-((minX+maxX)/2)*sc, oy=canvas.height/2-((minY+maxY)/2)*sc;
    function P(x,y,z){return[ox+(x-z)*sc,oy+((x+z)*0.5-y)*sc];}
    var sorted=boxes.slice().sort(function(a,b){return ((a.x+a.w/2)+(a.z+a.d/2)+(a.y+a.h/2)*0.85)-((b.x+b.w/2)+(b.z+b.d/2)+(b.y+b.h/2)*0.85);});
    for(var s=0;s<sorted.length;s++){var b2=sorted[s],x0=b2.x,x1=b2.x+b2.w,y0=b2.y,y1=b2.y+b2.h,z0=b2.z,z1=b2.z+b2.d,col=b2.color;
      function fc(pts,fill){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(var q=1;q<pts.length;q++)c.lineTo(pts[q][0],pts[q][1]);c.closePath();c.fillStyle=fill;c.fill();}
      fc([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)],col);
      fc([P(x0,y1,z1),P(x1,y1,z1),P(x1,y0,z1),P(x0,y0,z1)],mul(col,0.82));
      fc([P(x1,y1,z0),P(x1,y1,z1),P(x1,y0,z1),P(x1,y0,z0)],mul(col,0.62)); }
  }
  rebuildPet();

  /* ===================== PET BATTLE ===================== */
  var battle=null;
  function startBattle(n){
    inBattle=true; el("battle").style.display="flex"; el("bLog").innerHTML="";
    var cm=careMult();
    var youHp=Math.round(60+level*14 + upg.vitality*16), foeHp=46+n.level*12;
    battle={ foe:n, youMax:youHp, youHp:youHp, foeMax:foeHp, foeHp:foeHp, youAtk:Math.round((11+level*2 + upg.power*4)*cm), foeAtk:8+n.level*2, crit:0.12+upg.focus*0.04, guard:false, turn:true, ultUsed:false };
    renderPetStatic(el("bYou"), myBoxes); renderPetStatic(el("bFoe"), n.boxes);
    el("bYouName").textContent=cfg.name+"  Lv"+level; el("bFoeName").textContent=n.name+"  Lv"+n.level;
    updateBattleBars(); bLog("⚔ PET WAR! "+cfg.nick+" (Lv"+level+") vs "+n.name+"'s "+n.sp+".");
    if(cm<1) bLog("⚠ "+cfg.nick+" is "+(hunger<35?"hungry":"unhappy")+" — attack is weaker! Feed & care for your pet.");
    setActions(true);
  }
  function updateBattleBars(){ el("bYouHp").style.width=Math.max(0,battle.youHp/battle.youMax*100)+"%"; el("bFoeHp").style.width=Math.max(0,battle.foeHp/battle.foeMax*100)+"%";
    el("bYouHpTxt").textContent=Math.max(0,Math.ceil(battle.youHp)); el("bFoeHpTxt").textContent=Math.max(0,Math.ceil(battle.foeHp)); }
  function bLog(t){ var d=document.createElement("div"); d.textContent=t; var l=el("bLog"); l.appendChild(d); l.scrollTop=l.scrollHeight; }
  function setActions(on){ var b=el("bActions").children; for(var i=0;i<b.length;i++){ var btn=b[i], ult=btn.getAttribute("data-move")==="ultimate"; btn.disabled = !on || (ult && battle && battle.ultUsed); } }
  function bFlash(id){ var e=el(id); if(!e)return; e.classList.add("b-flash"); setTimeout(function(){ e.classList.remove("b-flash"); },240); }
  function bShake(n){ var b=document.querySelector("#battle .battle-box"); if(!b)return; b.style.transform="translate("+((Math.random()-0.5)*n)+"px,"+((Math.random()-0.5)*n)+"px)"; setTimeout(function(){ b.style.transform=""; },90); }
  function dmg(base,mult,critC){ var d=base*mult*rnd(0.8,1.15); if(Math.random()<critC){ d*=1.8; return {d:d,crit:true}; } return {d:d,crit:false}; }
  function playerMove(move){
    if(!battle||!battle.turn) return; battle.turn=false; setActions(false); battle.guard=false; var r;
    if(move==="strike"){ r=dmg(battle.youAtk,1.0,battle.crit); battle.foeHp-=r.d; bLog(cfg.nick+" STRIKE — "+Math.ceil(r.d)+(r.crit?" CRIT!":"")); bFlash("bFoe"); bShake(r.crit?16:8); }
    else if(move==="special"){ if(Math.random()<0.22){ bLog(cfg.nick+" SPECIAL missed! 💨"); } else { r=dmg(battle.youAtk,1.55,battle.crit+0.08); battle.foeHp-=r.d; bLog(cfg.nick+" SPECIAL — "+Math.ceil(r.d)+(r.crit?" CRIT!":"")); bFlash("bFoe"); bShake(r.crit?20:12); } }
    else if(move==="ultimate"){ if(battle.ultUsed){ bLog("Ultimate already used!"); battle.turn=true; setActions(true); return; }
      battle.ultUsed=true; r=dmg(battle.youAtk,2.6,0.32); battle.foeHp-=r.d; bLog(cfg.nick+" ⚡ ULTIMATE BLAST — "+Math.ceil(r.d)+(r.crit?" CRIT!":"")+"! 🔥"); bFlash("bFoe"); bShake(24); }
    else { battle.guard=true; var heal=battle.youMax*0.08; battle.youHp=Math.min(battle.youMax,battle.youHp+heal); bLog(cfg.nick+" GUARD — healed "+Math.ceil(heal)+" HP 🛡️"); }
    updateBattleBars(); if(battle.foeHp<=0) return endBattle(true); setTimeout(foeMove,720);
  }
  function foeMove(){ var m=Math.random(),r;
    if(m<0.6){ r=dmg(battle.foeAtk,1.0,0.1); } else if(m<0.9){ r=dmg(battle.foeAtk,1.4,0.12); } else { bLog("The rival waits..."); battle.turn=true; setActions(true); return; }
    var inc=r.d*(battle.guard?0.5:1); battle.youHp-=inc;
    bLog("Rival attacks — "+Math.ceil(inc)+(r.crit?" CRIT!":"")+(battle.guard?" (blocked)":"")); bFlash("bYou"); bShake(r.crit?14:8); updateBattleBars();
    if(battle.youHp<=0) return endBattle(false); battle.turn=true; setActions(true);
  }
  function endBattle(win){
    setActions(false);
    if(win){ var rw=40+battle.foe.level*22; coinCount+=rw; addXp(rw); battlesWon++; battle.foe.defeated=true; bLog("🏆 VICTORY! +"+rw+" pts / +"+rw+" XP"); }
    else bLog("💀 Defeated... try again later.");
    saveGame();
    var btn=el("bClose"); btn.style.display="inline-block";
    btn.onclick=function(){ el("battle").style.display="none"; btn.style.display="none"; inBattle=false; updateHud();
      if(win){ petSay(pick([flav().pre[0]+"We beat "+battle.foe.name+"! 🔥","Great battle! Rival down 💪"])); checkBattleMission(); }
      else petSay("It's okay, we'll train more. I believe in us! "+flav().emo);
      battle=null; };
  }
  [].forEach.call(el("bActions").children,function(b){ b.addEventListener("click",function(){ playerMove(b.getAttribute("data-move")); }); });

  /* ---------- minimap ---------- */
  var mm=el("minimap"), mmctx=mm.getContext("2d");
  function drawMini(){ var s=mm.width/N; mmctx.clearRect(0,0,mm.width,mm.height);
    for(var y=0;y<N;y++)for(var x=0;x<N;x++){ mmctx.fillStyle=solid[y*N+x]?"#2a2440":TILE_COL[map[y][x]]; mmctx.fillRect(x*s,y*s,s+0.6,s+0.6); }
    if(mIdx<M.length&&M[mIdx].type==="goto"){ mmctx.fillStyle="#39ff14"; mmctx.fillRect(M[mIdx].at.x*s-1,M[mIdx].at.y*s-1,s+2,s+2); }
    mmctx.fillStyle="#ffd166"; for(var i=0;i<coins.length;i++) mmctx.fillRect(coins[i].x*s,coins[i].y*s,s,s);
    mmctx.fillStyle="#ff7a3d"; for(var j=0;j<npcs.length;j++){ if(!npcs[j].defeated) mmctx.fillRect(npcs[j].x*s,npcs[j].y*s,s+0.5,s+0.5); }
    mmctx.fillStyle="#ff3d9a"; mmctx.fillRect(pet.x*s-1,pet.y*s-1,s+1,s+1);
    mmctx.fillStyle="#fff"; mmctx.fillRect(player.x*s-1,player.y*s-1,s+2,s+2);
  }

  /* ---------- main loop ---------- */
  pet.boxes=myBoxes;
  function drawTag(wx,wy,wz,text,color){
    var p=S(wx,wy,wz); ctx.font='700 12px "Space Mono",monospace'; ctx.textBaseline="alphabetic"; ctx.textAlign="left";
    var w=ctx.measureText(text).width;
    ctx.fillStyle="rgba(10,7,18,.78)"; ctx.fillRect(p[0]-w/2-6,p[1]-15,w+12,18);
    ctx.fillStyle=color; ctx.fillText(text,p[0]-w/2,p[1]-2);
  }
  function frame(){
    var now=performance.now(); careTick(now);
    updateMove(); updateNpcs();
    var praw=projRaw(player.x,player.y,0);
    camX=CW/2-praw[0]+shakeX; camY=CH/2-praw[1]-40*zoom+shakeY;
    shakeX*=0.82; shakeY*=0.82;
    ctx.clearRect(0,0,CW,CH);
    // build ONE depth-sorted list (tiles + objects) so it draws correctly at any rotation
    var objs=[];
    var pad=Math.ceil(6/zoom);
    for(var y=0;y<N;y++)for(var x=0;x<N;x++){ var sp=S(x+0.5,y+0.5,0);
      if(sp[0]<-TILE*3||sp[0]>CW+TILE*3||sp[1]<-TILE*4||sp[1]>CH+TILE*5) continue;
      var t=map[y][x]; objs.push({px:x,py:y,pz:0,w:1,h:TILE_H[t],d:1,color:TILE_COL[t]});
      if(t===FLOWER&&(x+y)%2===0) objs.push({px:x+0.35,py:y+0.35,pz:TILE_H[t],w:0.22,h:0.25,d:0.22,color:(x%3?"#ff79c6":"#ffd166")}); }
    for(var si=0;si<STATIC.length;si++) objs.push(STATIC[si]);
    if(mIdx<M.length&&M[mIdx].type==="goto"){ var m=M[mIdx],pl=1+Math.sin(now/300)*0.12;
      objs.push(V(m.at.x-0.6,m.at.y-0.6,0.9,1.2,0.12,1.2,"#39ff14")); objs.push(V(m.at.x-0.18,m.at.y-0.18,1.0,0.36,1.0*pl,0.36,"#9bffb0")); }
    for(var c2=0;c2<coins.length;c2++){ var co=coins[c2]; co.t+=0.06; objs.push(V(co.x+0.3,co.y+0.3,1.0+Math.sin(co.t)*0.12,0.34,0.34,0.12,"#ffd166")); }
    for(var ni=0;ni<npcs.length;ni++) npcVox(npcs[ni],objs);
    petBoxesVox(pet.boxes, pet.x,pet.y,1,objs,0.13*petGrow(),0);
    humanVox(player.x,player.y,1,objs,phase);
    objs.sort(function(a,b){return depthOf(a.px,a.py,a.pz,a.h)-depthOf(b.px,b.py,b.pz,b.h);});
    for(var oi=0;oi<objs.length;oi++){ var v=objs[oi]; var sc=S(v.px,v.py,v.pz);
      if(sc[0]<-TILE*4||sc[0]>CW+TILE*4||sc[1]<-TILE*5||sc[1]>CH+TILE*6) continue;
      drawVox(v.px,v.py,v.pz,v.w,v.h,v.d,v.color); }
    // name tags: owner above the player, pet name + level above the pet
    drawTag(pet.x,pet.y,2.05+petGrow()*0.35,cfg.name+" Lv"+level,tierOf(level).c);
    drawTag(player.x,player.y,2.95,(cfg.owner||"You"),"#ffffff");
    if(bubbleEl.style.display==="block"){ var bp=S(player.x,player.y,2.4); bubbleEl.style.left=bp[0]+"px"; bubbleEl.style.top=bp[1]+"px"; bubbleEl.style.transform="translate(-50%,-100%)"; if(performance.now()>bubbleT)bubbleEl.style.display="none"; }
    if(toastEl.style.display==="block"&&performance.now()>toastT) toastEl.style.display="none";
    drawMini(); requestAnimationFrame(frame);
  }

  /* ---------- init ---------- */
  el("hudName").textContent=cfg.name; el("hudNick").textContent=cfg.nick; el("hudPersona").textContent=cfg.persona; el("chatName").textContent=cfg.name;
  if(el("hudOwner")) el("hudOwner").textContent=cfg.owner||"Trainer";
  document.title="VOXLPETS — "+cfg.name+"'s World";
  // shop wiring
  if(el("shopBtn")) el("shopBtn").addEventListener("click",openShop);
  if(el("shopClose")) el("shopClose").addEventListener("click",closeShop);
  if(el("btnRedeem")) el("btnRedeem").addEventListener("click",function(){ toast("Redemption opens at $VOXL launch — your "+coinCount+" pts are locked in! 💎"); });
  // guide wiring
  if(el("guideBtn")) el("guideBtn").addEventListener("click",openGuide);
  if(el("guideClose")) el("guideClose").addEventListener("click",closeGuide);
  if(el("guideStart")) el("guideStart").addEventListener("click",closeGuide);
  // care + shop tabs wiring
  if(el("feedBtn")) el("feedBtn").addEventListener("click",feedPet);
  if(el("tabAcc")) el("tabAcc").addEventListener("click",function(){ setShopTab("acc"); });
  if(el("tabPow")) el("tabPow").addEventListener("click",function(){ setShopTab("pow"); });
  // camera controls wiring
  if(el("camIn")) el("camIn").addEventListener("click",function(){ zoomBy(1.15); });
  if(el("camOut")) el("camOut").addEventListener("click",function(){ zoomBy(0.87); });
  if(el("camRotL")) el("camRotL").addEventListener("click",function(){ rotateBy(-Math.PI/8); });
  if(el("camRotR")) el("camRotR").addEventListener("click",function(){ rotateBy(Math.PI/8); });
  if(el("camReset")) el("camReset").addEventListener("click",resetCam);
  // fashion contest wiring
  if(el("fashionBtn")) el("fashionBtn").addEventListener("click",openFashion);
  if(el("fashionClose")) el("fashionClose").addEventListener("click",closeFashion);
  if(el("fashionGo")) el("fashionGo").addEventListener("click",runFashion);
  // chat hide/show + auto-collapse on small screens
  if(el("chatToggle")) el("chatToggle").addEventListener("click",function(){ var p=el("chatPanel"); if(p)p.classList.toggle("collapsed"); });
  if(window.innerWidth<=620){ var cp=el("chatPanel"); if(cp)cp.classList.add("collapsed"); }
  // show the guide automatically the first time
  try{ if(!localStorage.getItem("8bk_guide_seen")) setTimeout(openGuide,900); }catch(e){}
  updateHud(); refreshMission();
  sys("Welcome to "+cfg.name+"'s city, "+(cfg.owner||"Trainer")+"! 🏙️ Stay on the roads — many trainers roam here.");
  basePetSay(pick(flav().pre)+"Hi "+(cfg.owner||"friend")+"! I'm "+cfg.name+", your "+cfg.persona.toLowerCase()+" partner. Use WASD on the roads, press E to battle a ⚔ trainer, and tap 🛍 SHOP (or B) to dress me up! "+flav().emo);
  setTimeout(function(){ if(mIdx<M.length) petSay((mIdx===0?"First mission: ":"Next mission: ")+M[mIdx].title+". Check the tracker!"); else petSay("We cleared every mission! Let's just explore 🎉"); },1600);
  frame();
})();
