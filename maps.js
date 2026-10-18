'use strict';
// ===== LA TRIBU : les 3 cartes (tracé, emplacements, vagues) et leur rendu pixel art =====
const MAPS=[
 {name:'SAINTE-FOY',sub:"LE CHEMIN DES BANLIEUSARDS",theme:'autumn',song:'s1',appuis:140,
  path:[[-12,60],[110,60],[110,150],[230,150],[230,70],[320,70],[320,175],[396,175]],
  alt:[[[-12,60],[110,60],[110,150],[110,198],[340,198],[340,175],[396,175]]],// embranchement : la rue du bas, plus courte
  pads:[[70,38],[70,84],[130,40],[135,110],[86,128],[170,126],[170,174],[205,104],[255,104],[255,46],[292,98],[345,140],[292,150],[372,200],[200,172],[250,178]],
  waves:[
   [['worker',6,1.6]],
   [['worker',8,1.2]],
   [['worker',6,1.2],['consult',4,1.4,4]],
   [['consult',10,.9]],
   [['worker',8,1],['bur',2,4,3]],
   [['mixer',2,6],['worker',8,.9,2]],
   [['bur',4,2.5],['consult',8,.8,3],['worker',8,.8,6]],
   [['mixer',4,4],['worker',12,.7,1],['consult',8,.7,8]]]},
 {name:'SAINT-ROCH',sub:"BOULEVARD RENÉ-LÉVESQUE",theme:'city',song:'s2',appuis:180,
  path:[[-12,40],[150,40],[150,100],[40,100],[40,170],[250,170],[250,60],[340,60],[340,140],[396,140]],
  pads:[[60,70],[110,70],[180,70],[172,24],[15,135],[70,135],[120,148],[180,140],[220,120],[218,196],[280,100],[280,140],[310,30],[312,100],[370,110],[370,170],[105,196]],
  waves:[
   [['worker',10,1]],
   [['consult',8,.8],['railman',4,2,3]],
   [['bur',4,2.5],['worker',10,.8,2]],
   [['mixer',3,4],['consult',8,.7,4]],
   [['railman',8,1.2],['bur',4,2,4]],
   [['worker',16,.5],['mixer',3,4,6]],
   [['consult',16,.45],['bur',6,1.6,2]],
   [['mixer',6,2.5],['railman',10,.8,4]],
   [['bur',6,1.5],['worker',14,.5,2],['consult',12,.5,8]],
   [['railer',1,1],['worker',12,.8,4],['mixer',4,3,10]]]},
 {name:'VIEUX-QUÉBEC',sub:"L'HÔTEL DE VILLE, EN PLEIN HIVER",theme:'winter',song:'s3',appuis:300,
  path:[[-12,180],[90,180],[90,110],[40,110],[40,48],[170,48],[170,150],[262,150],[262,60],[336,60]],
  pads:[[60,150],[120,150],[75,200],[15,80],[65,80],[115,80],[95,26],[145,24],[200,80],[140,120],[200,126],[200,180],[240,110],[290,110],[240,176],[300,32],[236,40]],
  waves:[
   [['worker',10,1.1]],
   [['consult',10,.8],['bur',2,3,5]],
   [['mixer',4,3],['railman',8,1,2]],
   [['bur',6,2],['consult',14,.5,3]],
   [['worker',20,.4],['mixer',4,3,4]],
   [['railer',1,1],['railman',10,.8,2]],
   [['mixer',8,2],['bur',6,2,5]],
   [['consult',24,.35],['worker',16,.4,4]],
   [['railer',2,8],['mixer',6,2.5,2],['bur',6,2,6]],
   [['tram',1,1],['consult',10,.7,6],['worker',16,.5,10],['mixer',4,4,14]]]}];

// ---------- géométrie du tracé ----------
function prep1(m){const P=m.path,seg=[];let L=0;for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);seg.push({a,b,l,s:L});L+=l;}m.seg=seg;m.len=L;}
// tracés multiples : la carte elle-même = tracé 0, m.alt = embranchements (tracés complets du départ à l'arrivée)
function prepPath(m){prep1(m);m.routes=[m].concat((m.alt||[]).map(p=>{const r={path:p};prep1(r);return r;}));}
function posAt(m,s){s=Math.max(0,Math.min(m.len,s));for(const g of m.seg){if(s<=g.s+g.l){const t=(s-g.s)/g.l;return{x:g.a[0]+(g.b[0]-g.a[0])*t,y:g.a[1]+(g.b[1]-g.a[1])*t,dx:(g.b[0]-g.a[0])/g.l,dy:(g.b[1]-g.a[1])/g.l};}}const g=m.seg[m.seg.length-1];return{x:g.b[0],y:g.b[1],dx:1,dy:0};}
function distPath(m,x,y){let best=1e9,bs=0;for(const g of m.seg){const vx=g.b[0]-g.a[0],vy=g.b[1]-g.a[1];let t=((x-g.a[0])*vx+(y-g.a[1])*vy)/(g.l*g.l);t=Math.max(0,Math.min(1,t));const d=Math.hypot(g.a[0]+vx*t-x,g.a[1]+vy*t-y);if(d<best){best=d;bs=g.s+t*g.l;}}return{d:best,s:bs};}
function distAll(m,x,y){let b=null;m.routes.forEach((r,ri)=>{const q=distPath(r,x,y);if(!b||q.d<b.d)b={d:q.d,s:q.s,ri};});return b;}
MAPS.forEach(prepPath);

// ---------- rendu des cartes (une fois par carte, en 768 x 432 = 2x la résolution logique) ----------
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
const THEMES={
 autumn:{g:[[86,150,64],[96,162,70],[76,136,58]],road:'#565962',curb:'#b4b4bc',line:'#f0dc78'},
 city:{g:[[122,106,96],[132,116,104],[112,98,88]],road:'#45474f',curb:'#a09888',walk:'#b8a890',line:'#f0d070'},
 winter:{g:[[236,242,250],[246,250,255],[222,232,244]],road:'#8c7c6a',curb:'#dce6f2',line:null}};
const MAPGLOW=[];// halos des lampadaires (dessinés en mode « lumière »)
function renderMap(m){const c=mkCan(768,432),x=c.getContext('2d'),T=THEMES[m.theme],R=rng(m.name.length*7919+13);
 // 1) sol texturé (ImageData : rapide)
 const im=x.createImageData(768,432),d=im.data;
 for(let j=0;j<432;j++)for(let i=0;i<768;i++){const k=(j*768+i)*4;let col=T.g[0],n=(R()-.5)*14;
  if(m.theme==='autumn'){const band=((i+j)>>5)%2;col=band?T.g[1]:T.g[0];if(R()<.04)col=T.g[2];}
  else if(m.theme==='city'){const row=j>>3,bx=(i+(row%2)*8)>>4,edge=(j%8===0)||((i+(row%2)*8)%16===0);const v=((bx*7+row*13)%5)/5;col=edge?[84,72,66]:[T.g[0][0]+v*18,T.g[0][1]+v*16,T.g[0][2]+v*14];n*=.6;}
  else{col=T.g[R()<.5?0:1];n*=.5;if(R()<.002){col=[255,255,255];n=0;}}
  d[k]=col[0]+n;d[k+1]=col[1]+n;d[k+2]=col[2]+n;d[k+3]=255;}
 x.putImageData(im,0,0);x.save();x.scale(2,2);
 // détails du sol
 if(m.theme==='autumn'){for(let k=0;k<500;k++){const a=R()*384,b=16+R()*200;x.fillStyle=['#e0701a','#c8281e','#f0a020','#5a9a3a','#ffffff'][(R()*5)|0];x.fillRect(a,b,R()<.5?1:1.5,.5+R()*.5);}}
 if(m.theme==='winter'){for(let k=0;k<160;k++){const a=R()*384,b=16+R()*200;x.fillStyle='rgba(150,175,215,.35)';x.beginPath();x.ellipse(a,b,4+R()*8,1.5+R()*2,0,0,7);x.fill();}}
 const stroke=(w,col,dash,cap='round')=>{x.strokeStyle=col;x.lineWidth=w;x.lineJoin='round';x.lineCap=cap;x.setLineDash(dash||[]);x.beginPath();for(const r of m.routes)r.path.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();x.setLineDash([]);};
 // 2) la rue
 x.save();x.translate(1.5,2);stroke(m.theme==='city'?32:24,'rgba(0,0,0,.28)');x.restore();
 if(T.walk){stroke(32,T.walk);x.save();x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=32;x.setLineDash([.5,5.5]);x.beginPath();for(const r of m.routes)r.path.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();x.restore();}
 stroke(23,shade(T.curb,.7));stroke(22,T.curb);stroke(18.5,shade(T.road,.75));stroke(18,T.road);
 m.routes.forEach((r,ri)=>{
 if(m.theme==='winter'){// pavés enneigés + traces de pneus
  for(let s=0;s<r.len;s+=1.6){const q=posAt(r,s);for(let k=-7;k<=7;k+=1.6){if(R()<.55){x.fillStyle=R()<.5?'#7a6a58':'#a49480';x.fillRect(q.x-q.dy*k-.6,q.y+q.dx*k-.4,1.3,.9);}}}
  x.save();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2.2;for(const k of[-4.5,4.5]){x.beginPath();for(let s=0;s<=r.len;s+=3){const q=posAt(r,s);const a=q.x-q.dy*k,b=q.y+q.dx*k;s?x.lineTo(a,b):x.moveTo(a,b);}x.stroke();}x.restore();
  // bancs de neige ombrés
  for(let s=0;s<r.len;s+=2.2){const q=posAt(r,s);for(const k of[-11.5,11.5]){const a=q.x-q.dy*k,b=q.y+q.dx*k;if(distAll(m,a,b).d<10.5)continue;x.fillStyle='rgba(120,150,200,.45)';x.beginPath();x.ellipse(a+.6,b+1,2.6,1.8,0,0,7);x.fill();x.fillStyle=R()<.5?'#ffffff':'#eef4fb';x.beginPath();x.ellipse(a,b,2.4,1.7,0,0,7);x.fill();}}}
 else{stroke(.6,'rgba(255,255,255,.55)',[]);x.save();x.lineWidth=.8;stroke(.8,T.line,[5,4],'butt');x.restore();
  // bordures blanches de voie
  for(const k of[-7.5,7.5]){x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=.5;x.beginPath();for(let s=0;s<=r.len;s+=2){const q=posAt(r,s),a=q.x-q.dy*k,b=q.y+q.dx*k;if(m.routes.some(o=>o!==r&&distPath(o,a,b).d<8.5&&distPath(o,q.x,q.y).d>1)){x.stroke();x.beginPath();continue;}s?x.lineTo(a,b):x.moveTo(a,b);}x.stroke();}
  // passages piétons, plaques d'égout, fissures
  for(const f of[.18,.55,.82]){const q=posAt(r,r.len*f);x.save();x.translate(q.x,q.y);x.rotate(Math.atan2(q.dy,q.dx));x.fillStyle='rgba(245,245,245,.85)';for(let k=-7;k<=6;k+=2.6)x.fillRect(-3,k,6,1.4);x.restore();}
  for(let k=0;k<6;k++){const q=posAt(r,r.len*(.08+k*.16)),o=(R()-.5)*8;x.fillStyle='#34363c';x.beginPath();x.arc(q.x-q.dy*o,q.y+q.dx*o,2,0,7);x.fill();x.strokeStyle='#6a6c74';x.lineWidth=.4;x.stroke();}
  x.strokeStyle='rgba(20,20,26,.5)';x.lineWidth=.4;for(let k=0;k<14;k++){const q=posAt(r,R()*r.len),o=(R()-.5)*12;let a=q.x-q.dy*o,b=q.y+q.dx*o;x.beginPath();x.moveTo(a,b);for(let t=0;t<4;t++){a+=(R()-.5)*4;b+=(R()-.5)*4;x.lineTo(a,b);}x.stroke();}}
 });
 // grain sur tout
 x.restore();{const g=x.getImageData(0,0,768,432),a=g.data;for(let k=0;k<a.length;k+=4){const n=(R()-.5)*9;a[k]+=n;a[k+1]+=n;a[k+2]+=n;}x.putImageData(g,0,0);}
 x.save();x.scale(2,2);
 // 3) décor : on évite la rue, les emplacements et la bande du haut
 const big=m.theme==='winter'?[[350,64,34,34],[345,165,36,36]]:[];
 const free=(cx,cy,r)=>distAll(m,cx,cy).d>r+13&&m.pads.every(([a,b])=>Math.hypot(a-cx,b-cy)>r+13)&&cy>14&&!(m.theme==='winter'&&Math.abs(cx-215)<r+12)&&big.every(([a,b,w,h])=>Math.abs(cx-a)>w+r||Math.abs(cy-b)>h+r);
 const placed=[],ok=(cx,cy,r)=>free(cx,cy,r)&&placed.every(([a,b,rr])=>Math.hypot(a-cx,b-cy)>r+rr);
 const items=[],add=(k,cx,cy,r,v)=>{placed.push([cx,cy,r]);items.push({k,x:cx,y:cy,v:v??R()});};
 const tries=(n,r,k,max)=>{let c=0;for(let t=0;t<n&&c<max;t++){const cx=R()*384,cy=18+R()*198;if(ok(cx,cy,r)){add(k,cx,cy,r);c++;}}};
 if(m.theme==='autumn'){tries(500,15,'house',6);tries(300,6,'leafpile',8);tries(1200,6,'tree',60);tries(400,4,'bush',20);}
 if(m.theme==='city'){tries(600,16,'bldg',22);tries(300,4,'lamp',16);tries(200,5,'bench',6);tries(200,3,'hydrant',6);tries(400,6,'ctree',14);}
 if(m.theme==='winter'){items.push({k:'wall'},{k:'hall',y:60},{k:'chateau',y:190});tries(500,14,'stone',6);tries(200,6,'snowman',3);tries(1200,6,'pine',60);}
 items.sort((a,b)=>(a.y||0)-(b.y||0));
 MAPGLOW[MAPS.indexOf(m)]=[];
 for(const it of items)drawDecor(x,m,it,R);
 // 4) ambiance : soir à Saint-Roch, froid au Vieux-Québec
 x.restore();
 if(m.theme==='city'){x.fillStyle='rgba(40,20,70,.28)';x.fillRect(0,0,768,432);}
 if(m.theme==='winter'){x.fillStyle='rgba(120,150,210,.08)';x.fillRect(0,0,768,432);}
 const vg=x.createRadialGradient(384,216,200,384,216,470);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,5,25,.35)');x.fillStyle=vg;x.fillRect(0,0,768,432);
 return c;}
function sh(x,cx,cy,rx,ry,a=.28){x.fillStyle=`rgba(10,10,30,${a})`;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill();}
function put(x,img,cx,by){x.drawImage(img,Math.round((cx-img.width/4)*2)/2,Math.round((by-img.height/2)*2)/2,img.width/2,img.height/2);}
function drawDecor(x,m,it,R){const{k}=it,X=it.x,Y=it.y,v=it.v;
 if(k==='tree'){const set=SPR.maple[(v*4)|0];if(v>.85){sh(x,X+2,Y+1,6,2.5);put(x,SPR.pine,X,Y+2);return;}sh(x,X+3,Y+1,8,3);put(x,set[(v*10|0)%2],X,Y+2);return;}
 if(k==='pine'){sh(x,X+3,Y+1,6,2.5,.2);put(x,SPR.pineSnow,X,Y+2);return;}
 if(k==='ctree'){x.fillStyle='#5a4a3a';x.fillRect(X-5,Y-1,10,4);x.fillStyle='#3a2a1a';x.fillRect(X-4,Y,8,2);sh(x,X+3,Y+1,7,3);put(x,SPR.maple[3][(v*10|0)%2],X,Y+2);return;}
 if(k==='bush'){sh(x,X+2,Y+1,5,2);put(x,SPR.bush[(v*2)|0],X,Y+2);return;}
 if(k==='leafpile'){put(x,SPR.leafPile,X,Y+3);return;}
 if(k==='lamp'){sh(x,X+3,Y+1,3,1.2);put(x,SPR.lamp,X,Y+2);MAPGLOW[MAPS.indexOf(m)].push([X,Y-13]);return;}
 if(k==='bench'){sh(x,X+2,Y+2,6,1.5);put(x,SPR.bench,X,Y+3);return;}
 if(k==='hydrant'){sh(x,X+2,Y+1,3,1.2);put(x,SPR.hydrant,X,Y+2);return;}
 if(k==='snowman'){sh(x,X+3,Y+1,5,2,.2);put(x,SPR.snowman,X,Y+3);return;}
 if(k==='house'){const walls=['#efe2c4','#dccbaa','#f4ecdc','#cfdce6'],roofs=['#6a3a2a','#2a3a6a','#7a2a22','#3a4a3a'];const img=it.img||(it.img=houseSpr(walls[(v*4)|0],roofs[(v*7|0)%4],0));
  // entrée + pelouse
  x.fillStyle='#a8a8a8';x.fillRect(X+2,Y+10,6,8);sh(x,X+3,Y+11,16,4);put(x,img,X,Y+12);return;}
 if(k==='stone'){const img=it.img||(it.img=houseSpr('#9a9490','#3a8a78',1));sh(x,X+3,Y+11,16,4,.2);put(x,img,X,Y+12);return;}
 if(k==='bldg'){const w=22+((v*3)|0)*6,h=14+((v*7|0)%2)*4,col=['#8a3a2a','#9a4a32','#7a6a60','#6a3226'][(v*4)|0],awn=['#2a8a4a','#c82a2a','#2a5ac8','#e8a020'][(v*9|0)%4];
  const img=bldgSpr(w,h,col,awn,i=>((i*7+v*100)|0)%3!==0);sh(x,X+4,Y+h/2+3,w/2+3,4,.35);put(x,img,X,Y+h/2+5);
  // fenêtres éclairées : halo
  MAPGLOW[MAPS.indexOf(m)].push([X,Y+h/2,1]);return;}
 if(k==='wall'){// remparts : mur de pierre crénelé, enneigé, porte là où passe la rue
  const WX=208,WW=14,gate=150,G2=13;x.fillStyle='rgba(20,20,50,.3)';x.fillRect(WX+WW,16,5,200);
  for(let y=16;y<216;y+=.5){if(Math.abs(y-gate)<G2)continue;const row=(y/3)|0;
   for(let i=0;i<WW;i+=.5){const joint=(y*2)%6<1||(((i*2)+(row%2)*6)%12<1);x.fillStyle=joint?'#5e5650':((row*5+i*6)%7<1?'#9a9084':'#857c70');x.fillRect(WX+i,y,.5,.5);}}
  x.fillStyle='rgba(20,20,50,.25)';x.fillRect(WX+WW+4,16,6,200);
  for(let y=16;y<216;y+=.5){if(Math.abs(y-gate)<G2)continue;const row=(y/2.5)|0;x.fillStyle=(y*2)%5<1?'#3e3840':(row%3?'#625a56':'#6c6460');x.fillRect(WX+WW,y,4,.5);}// face du mur (hauteur)
  x.fillStyle='#e8eef6';x.fillRect(WX+3.5,16,WW-7,200);x.fillStyle='#cdd6e4';for(let y=18;y<216;y+=4)x.fillRect(WX+4+((y*5)%5),y,2,.5);// chemin de ronde enneigé
  x.fillStyle='#2a2430';x.fillRect(WX-.5,16,.5,200);x.fillRect(WX+WW+4,16,.5,200);
  for(let y=16;y<216;y+=6){if(Math.abs(y-gate)<G2+2)continue;for(const mx of [WX-.5,WX+WW-3.5]){x.fillStyle='#2a2430';x.fillRect(mx-.5,y-.5,4.5,4.5);x.fillStyle='#958c80';x.fillRect(mx,y,3.5,3.5);x.fillStyle='#b0a898';x.fillRect(mx,y,3.5,1);x.fillStyle='#ffffff';x.fillRect(mx,y-.5,3.5,1.2);}}
  // échauguettes
  for(const ty of [52,196]){x.fillStyle='rgba(20,20,50,.3)';x.beginPath();x.ellipse(WX+WW+6,ty+4,6,3,0,0,7);x.fill();x.fillStyle='#2a2430';x.beginPath();x.arc(WX+WW+2,ty,5,0,7);x.fill();x.fillStyle='#958c80';x.beginPath();x.arc(WX+WW+2,ty,4.5,0,7);x.fill();x.fillStyle='#6a7484';x.beginPath();x.moveTo(WX+WW-3,ty+1);x.lineTo(WX+WW+2,ty-8);x.lineTo(WX+WW+7,ty+1);x.fill();x.fillStyle='#ffffff';x.beginPath();x.moveTo(WX+WW-1,ty-2);x.lineTo(WX+WW+2,ty-8);x.lineTo(WX+WW+4,ty-3);x.fill();}
  for(const ty of [gate-G2-10,gate+G2+.5]){x.fillStyle='#2a2430';x.fillRect(WX-4.5,ty-.5,WW+9,11);x.fillStyle='#958c80';x.fillRect(WX-4,ty,WW+8,10);x.fillStyle='#ffffff';x.fillRect(WX-3.5,ty+.5,WW+7,4);x.fillStyle='#dce4ee';x.fillRect(WX-3.5,ty+4.5,WW+7,2);x.fillStyle='#5e5650';x.fillRect(WX-4,ty+8,WW+8,2);}
  return;}
 if(k==='hall'){// hôtel de ville : pierre grise, toit de cuivre vert, clocheton, drapeau
  const X0=330,Y0=34;sh(x,X0+30,Y0+62,30,5,.3);
  x.fillStyle='#2a2430';x.fillRect(X0-1,Y0+13,54,49);x.fillStyle='#b0a898';x.fillRect(X0,Y0+14,52,47);
  for(let j=0;j<47;j+=3){x.fillStyle='rgba(0,0,0,.06)';x.fillRect(X0,Y0+14+j,52,.5);}
  x.fillStyle='#2a2430';x.fillRect(X0-3,Y0+3,58,13);x.fillStyle='#3a8a78';x.fillRect(X0-2,Y0+4,56,11);x.fillStyle='#5aaa98';x.fillRect(X0-2,Y0+4,56,2);x.fillStyle='#ffffff';x.fillRect(X0-2,Y0+3,56,2.5);
  for(let i=0;i<56;i+=4){x.fillStyle='#2e7464';x.fillRect(X0-2+i,Y0+6,.5,9);}
  x.fillStyle='#2a2430';x.fillRect(X0+19,Y0-11,14,18);x.fillStyle='#b0a898';x.fillRect(X0+20,Y0-10,12,17);x.fillStyle='#3a8a78';x.beginPath();x.moveTo(X0+18,Y0-10);x.lineTo(X0+26,Y0-20);x.lineTo(X0+34,Y0-10);x.fill();x.fillStyle='#fff';x.fillRect(X0+23,Y0-16,6,1.5);
  x.fillStyle='#f4f0e0';x.beginPath();x.arc(X0+26,Y0-3,3,0,7);x.fill();x.fillStyle='#222';x.fillRect(X0+25.8,Y0-5,.6,2.2);x.fillRect(X0+26,Y0-3,1.8,.6);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){x.fillStyle='#3a3040';x.fillRect(X0+3.5+i*10,Y0+19.5+j*11,6,8);x.fillStyle='#ffd870';x.fillRect(X0+4+i*10,Y0+20+j*11,5,7);x.fillStyle='#fff6c0';x.fillRect(X0+4+i*10,Y0+20+j*11,2,2);}
  MAPGLOW[MAPS.indexOf(m)].push([X0+26,Y0+36,1]);
  x.fillStyle='#5a3a22';x.fillRect(X0+20,Y0+48,12,13);x.fillStyle='#3a2414';x.fillRect(X0+25.5,Y0+48,1,13);x.fillStyle='#c8c0b0';x.fillRect(X0+15,Y0+60,22,3);
  x.fillStyle='#ccc';x.fillRect(X0+45,Y0-8,1,16);x.fillStyle='#1a4ab8';x.fillRect(X0+46,Y0-8,10,6);x.fillStyle='#fff';x.fillRect(X0+50,Y0-8,1.5,6);x.fillRect(X0+46,Y0-5.5,10,1.2);return;}
 if(k==='chateau'){// silhouette de château (toits de cuivre pointus) dans le coin
  const X0=312,Y0=126;sh(x,X0+36,Y0+78,40,6,.3);
  x.fillStyle='#2a2430';x.fillRect(X0-1,Y0+31,74,49);x.fillStyle='#8a5a42';x.fillRect(X0,Y0+32,72,47);
  for(let j=0;j<47;j+=2.5){x.fillStyle='rgba(0,0,0,.08)';x.fillRect(X0,Y0+32+j,72,.5);}
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){x.fillStyle='#ffd870';x.fillRect(X0+5+i*11,Y0+40+j*12,4,6);x.fillStyle='#3a2a2a';x.fillRect(X0+5+i*11,Y0+43+j*12,4,.6);}
  const roof=(cx,base,w,h,col='#3a8a78')=>{x.fillStyle='#1e3a34';x.beginPath();x.moveTo(cx-w/2-1,base);x.lineTo(cx,base-h-1);x.lineTo(cx+w/2+1,base);x.fill();x.fillStyle=col;x.beginPath();x.moveTo(cx-w/2,base);x.lineTo(cx,base-h);x.lineTo(cx+w/2,base);x.fill();x.fillStyle='#5aaa98';x.beginPath();x.moveTo(cx-w/2,base);x.lineTo(cx,base-h);x.lineTo(cx-w/6,base);x.fill();x.fillStyle='#ffffff';x.beginPath();x.moveTo(cx-w*.22,base-h*.45);x.lineTo(cx,base-h);x.lineTo(cx+w*.15,base-h*.6);x.fill();};
  x.fillStyle='#2a2430';x.fillRect(X0+5,Y0+21,62,12);x.fillStyle='#3a8a78';x.fillRect(X0+6,Y0+22,60,10);x.fillStyle='#ffffff';x.fillRect(X0+6,Y0+22,60,3);
  roof(X0+36,Y0+30,26,34);roof(X0+12,Y0+34,16,22);roof(X0+60,Y0+34,16,22);roof(X0+24,Y0+30,10,16);roof(X0+48,Y0+30,10,16);
  x.fillStyle='#8a5a42';x.fillRect(X0+31,Y0+10,10,22);x.fillStyle='#ffd870';x.fillRect(X0+34,Y0+16,4,5);roof(X0+36,Y0+11,13,18);
  MAPGLOW[MAPS.indexOf(m)].push([X0+36,Y0+52,1]);return;}}
