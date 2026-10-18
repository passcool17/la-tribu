'use strict';
// ===== LA TRIBU : les 3 cartes (tracé, emplacements, vagues) et leur rendu pixel art =====
const MAPS=[
 {name:'SAINTE-FOY',sub:"LE CHEMIN DES BANLIEUSARDS",theme:'autumn',song:'s1',appuis:140,
  path:[[-12,60],[110,60],[110,150],[230,150],[230,70],[320,70],[320,175],[396,175]],
  pads:[[70,38],[70,84],[130,40],[135,110],[86,128],[170,126],[170,174],[205,104],[255,104],[255,46],[292,98],[345,140],[292,150],[350,196],[200,172]],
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
function prepPath(m){const P=m.path,seg=[];let L=0;for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);seg.push({a,b,l,s:L});L+=l;}m.seg=seg;m.len=L;}
function posAt(m,s){s=Math.max(0,Math.min(m.len,s));for(const g of m.seg){if(s<=g.s+g.l){const t=(s-g.s)/g.l;return{x:g.a[0]+(g.b[0]-g.a[0])*t,y:g.a[1]+(g.b[1]-g.a[1])*t,dx:(g.b[0]-g.a[0])/g.l,dy:(g.b[1]-g.a[1])/g.l};}}const g=m.seg[m.seg.length-1];return{x:g.b[0],y:g.b[1],dx:1,dy:0};}
function distPath(m,x,y){let best=1e9,bs=0;for(const g of m.seg){const vx=g.b[0]-g.a[0],vy=g.b[1]-g.a[1];let t=((x-g.a[0])*vx+(y-g.a[1])*vy)/(g.l*g.l);t=Math.max(0,Math.min(1,t));const d=Math.hypot(g.a[0]+vx*t-x,g.a[1]+vy*t-y);if(d<best){best=d;bs=g.s+t*g.l;}}return{d:best,s:bs};}
MAPS.forEach(prepPath);

// ---------- rendu procédural (une fois par carte, dans un canevas 384 x 216) ----------
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
const THEMES={
 autumn:{g:['#4f8a3a','#5a963f','#467c34','#62a046'],road:'#5a5d66',curb:'#9a9aa0',line:'#e8e0a0',trees:['#e0701a','#c8281e','#f0a020','#d85a10','#2e6a2a']},
 city:{g:['#6a5a52','#72625a','#625249','#7a6a60'],road:'#4a4c55',curb:'#8a8070',line:'#f0d070',trees:['#2e6a2a','#3a7a30']},
 winter:{g:['#e8eef6','#f4f8fc','#dce4ee','#ffffff'],road:'#8a7a68',curb:'#c8d0dc',line:null,trees:['#2a5a3a']}};
function renderMap(m){const c=mkCan(384,216),x=c.getContext('2d'),T=THEMES[m.theme],R=rng(m.name.length*7919+13),p=painter(c);
 // sol texturé
 for(let j=0;j<216;j+=2)for(let i=0;i<384;i+=2){p(i,j,2,2,T.g[(R()*T.g.length)|0]);}
 if(m.theme==='city'){// pavés de la place : quadrillage
  x.fillStyle='rgba(0,0,0,.12)';for(let j=0;j<216;j+=6)x.fillRect(0,j,384,1);for(let i=0;i<384;i+=8)for(let j=0;j<216;j+=12){x.fillRect(i+((j/6)%2?4:0),j,1,6);}}
 // route : bordure, chaussée, ligne
 const stroke=(w,col,dash)=>{x.strokeStyle=col;x.lineWidth=w;x.lineJoin='round';x.lineCap='butt';x.setLineDash(dash||[]);x.beginPath();m.path.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();x.setLineDash([]);};
 stroke(22,T.curb);stroke(18,T.road);
 if(T.line)stroke(1,T.line,[4,4]);
 if(m.theme==='winter'){// pavés + bancs de neige
  for(let s=0;s<m.len;s+=3){const q=posAt(m,s);for(let k=-7;k<=7;k+=3){const v=R();if(v<.5)p(Math.round(q.x-q.dy*k),Math.round(q.y+q.dx*k),2,1,v<.25?'#6a5a4a':'#9a8a74');}}
  for(let s=0;s<m.len;s+=2){const q=posAt(m,s);for(const k of[-11,11]){const bx=q.x-q.dy*k,by=q.y+q.dx*k;if(distPath(m,bx,by).d<10.5)continue;p(Math.round(bx-1),Math.round(by-1),3,3,R()<.5?'#ffffff':'#e8eef6');}}}
 // grain sur la chaussée
 const im=x.getImageData(0,0,384,216);for(let k=0;k<im.data.length;k+=4){const n=(R()-.5)*10;im.data[k]+=n;im.data[k+1]+=n;im.data[k+2]+=n;}x.putImageData(im,0,0);
 // décor : on évite le tracé, les emplacements et la bande du haut
 const free=(cx,cy,r)=>distPath(m,cx,cy).d>r+12&&!(m.theme==='winter'&&(Math.abs(cx-216)<r+12||(cx>318&&cy<104)))&&m.pads.every(([a,b])=>Math.hypot(a-cx,b-cy)>r+12)&&cy>14;
 const placed=[];const ok=(cx,cy,r)=>free(cx,cy,r)&&placed.every(([a,b,rr])=>Math.hypot(a-cx,b-cy)>r+rr);
 const items=[];
 if(m.theme==='city'){for(let t=0;t<400&&items.length<26;t++){const w=24+((R()*3)|0)*8,h=18+((R()*2)|0)*6,cx=R()*384,cy=20+R()*196;if(ok(cx,cy,Math.max(w,h)/2+2)){placed.push([cx,cy,Math.max(w,h)/2+2]);items.push(['bldg',cx,cy,w,h,R()]);}}
  for(let t=0;t<300&&items.length<46;t++){const cx=R()*384,cy=20+R()*196;if(ok(cx,cy,4)){placed.push([cx,cy,4]);items.push([R()<.5?'lamp':'tree',cx,cy]);}}}
 else{const nh=m.theme==='winter'?6:5;for(let t=0;t<400&&items.filter(i=>i[0]==='house').length<nh;t++){const cx=R()*384,cy=24+R()*190;if(ok(cx,cy,15)){placed.push([cx,cy,15]);items.push(['house',cx,cy,R()]);}}
  for(let t=0;t<900&&items.length<70;t++){const cx=R()*384,cy=18+R()*198;if(ok(cx,cy,5)){placed.push([cx,cy,5]);items.push(['tree',cx,cy,R()]);}}}
 if(m.theme==='winter')items.push(['wall'],['hall']);
 items.sort((a,b)=>(a[2]||0)-(b[2]||0));
 for(const it of items)drawDecor(x,p,m,T,it,R);
 return c;}
function drawDecor(x,p,m,T,it,R){const[k,cx,cy]=it,X=Math.round(cx),Y=Math.round(cy);
 if(k==='tree'){const col=T.trees[(R()*T.trees.length)|0];
  if(m.theme==='winter'||col==='#2e6a2a'&&R()<.6){// sapin
   p(X-1,Y+3,2,3,'#5a3a1e');for(let j=0;j<4;j++)p(X-1-j*1.5|0,Y-6+j*2.5|0,3+j*3,3,col);
   if(m.theme==='winter'){p(X-1,Y-7,2,1,'#fff');p(X-3,Y-3,2,1,'#fff');p(X+2,Y-1,2,1,'#fff');p(X-5,Y+1,3,1,'#fff');}return;}
  x.fillStyle='rgba(0,0,0,.25)';x.fillRect(X-4,Y+3,10,3);p(X-1,Y+1,2,4,'#5a3a1e');p(X-5,Y-6,10,8,col);p(X-4,Y-8,8,2,col);p(X-6,Y-4,12,4,col);p(X-3,Y-6,3,2,shade(col,1.35));p(X+2,Y-1,3,2,shade(col,.75));return;}
 if(k==='lamp'){p(X,Y-8,1,9,'#2a2a30');p(X-1,Y-10,3,2,'#ffe080');x.fillStyle='rgba(255,220,120,.18)';x.beginPath();x.arc(X,Y-6,7,0,7);x.fill();return;}
 if(k==='house'){const v=it[3],winter=m.theme==='winter',w=24,h=16,wall=winter?'#8a8a90':['#e8dcc0','#d8c8a8','#f0e8d8'][(v*3)|0],roof=winter?'#3a8a78':['#5a3a2a','#2a3a6a','#7a2a22'][(v*3)|0];
  x.fillStyle='rgba(0,0,0,.25)';x.fillRect(X-w/2+2,Y-h/2+3,w,h);p(X-w/2,Y-2,w,10,wall);p(X-w/2-1,Y-h/2-2,w+2,9,roof);p(X-w/2-1,Y-h/2-2,w+2,2,shade(roof,1.3));p(X-w/2,Y+5,w,1,shade(wall,.7));
  p(X-7,Y+1,4,3,'#7ac0e8');p(X+3,Y+1,4,3,'#7ac0e8');p(X-1,Y+1,3,7,'#6a3a1a');if(winter){p(X-w/2-1,Y-h/2-3,w+2,2,'#fff');p(X+6,Y-h/2-6,3,4,'#6a6a70');}
  else p(X+6,Y-h/2-5,3,4,'#8a4a3a');return;}
 if(k==='bldg'){const[, , ,w,h,v]=it,col=['#8a3a2a','#9a4a32','#7a6a60','#6a3226'][(v*4)|0],X0=Math.round(cx-w/2);const Y0=Math.round(cy-h/2);
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(X0+3,Y0+3,w,h);p(X0,Y0,w,h,col);p(X0,Y0,w,2,shade(col,1.3));p(X0+1,Y0+2,w-2,h-4,shade(col,.9));
  p(X0+3,Y0+4,5,4,'#4a4a52');// équipement de toit
  for(let i=X0+3;i<X0+w-3;i+=5)p(i,Y0+h-5,3,3,R()<.6?'#ffd870':'#3a3a48');
  const aw=['#2a8a4a','#c82a2a','#2a5ac8','#e8a020'][(v*7|0)%4];p(X0+2,Y0+h-1,w-4,2,aw);return;}
 if(k==='wall'){// fortifications vues du dessus : mur de pierre crénelé et enneigé, porte là où passe la rue
  const WX=208,WW=14,gate=150,G2=13;
  x.fillStyle='rgba(0,0,0,.25)';x.fillRect(WX+3,16,WW,200);
  for(let y=16;y<216;y++){if(Math.abs(y-gate)<G2)continue;const row=(y/4)|0;
   for(let i=0;i<WW;i++){const joint=y%4===0||((i+(row%2)*4)%8===0);p(WX+i,y,1,1,joint?'#5e5650':((row*5+i*3)%7?'#857c70':'#958c80'));}
   p(WX,y,1,1,'#2a2430');p(WX+WW-1,y,1,1,'#2a2430');
   if(y%7<4){p(WX+WW,y,3,1,'#857c70');if(y%7===0)p(WX+WW,y,3,1,'#ffffff');}else if(y%7===4)p(WX+WW,y,3,1,'#2a2430');
   if((y*13)%17<5)p(WX+2+((y*7)%9),y,3,1,'#ffffff');}// plaques de neige
  for(const ty of [gate-G2-9,gate+G2+1]){p(WX-4,ty-1,WW+8,10,'#2a2430');p(WX-3,ty,WW+6,8,'#958c80');p(WX-2,ty+1,WW+4,4,'#ffffff');p(WX-2,ty+5,WW+4,2,'#dce4ee');}
  return;}
 if(k==='hall'){// hôtel de ville au bout de la rue
  const X0=330,Y0=34;x.fillStyle='rgba(0,0,0,.3)';x.fillRect(X0+4,Y0+4,52,60);
  p(X0,Y0+14,52,46,'#a8a090');p(X0,Y0+14,52,2,'#c8c0b0');p(X0-2,Y0+6,56,10,'#3a8a78');p(X0-2,Y0+4,56,3,'#fff');
  p(X0+20,Y0-10,12,18,'#a8a090');p(X0+19,Y0-16,14,7,'#3a8a78');p(X0+19,Y0-17,14,2,'#fff');p(X0+23,Y0-6,6,6,'#f4f0e0');p(X0+25,Y0-5,1,3,'#222');p(X0+25,Y0-3,3,1,'#222');
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)p(X0+4+i*10,Y0+20+j*12,5,7,'#ffd870');
  p(X0+20,Y0+48,12,12,'#5a3a22');p(X0+16,Y0+58,20,4,'#c8c0b0');
  p(X0+44,Y0-6,1,14,'#444');p(X0+45,Y0-6,8,5,'#2a4ab0');p(X0+48,Y0-5,2,3,'#fff');return;}}
