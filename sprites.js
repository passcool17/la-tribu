'use strict';
// ===== LA TRIBU : pixel art 16 bits dessiné par le code =====
// Les sprites sont dessinés en « pixels d'art » à 2x la résolution logique du jeu (c.r=2) :
// formes ombrées en 4 tons (lumière en haut à gauche), puis contour foncé d'un pixel.
// Tous les personnages sont des caricatures fictives.
const SPR={};
function mkCan(w,h,r=2){const c=document.createElement('canvas');c.width=w;c.height=h;c.r=r;return c;}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<1?v*k:v+(255-v)*(k-1))));return'#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1);}
const T4=col=>[shade(col,1.32),col,shade(col,.78),shade(col,.58)];
function painter(c){const x=c.getContext('2d');const f=(px,py,w,h,col)=>{x.fillStyle=col;x.fillRect(Math.round(px),Math.round(py),Math.round(w),Math.round(h));};f.x=x;return f;}
// sphère / ellipse ombrée
function ell(p,cx,cy,rx,ry,col,cut){const t=T4(col);for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){const nx=i/(rx+.5),ny=j/(ry+.5),d=nx*nx+ny*ny;if(d>1)continue;if(cut&&!cut(i,j))continue;const nz=Math.sqrt(1-d),l=(-nx*.55-ny*.65)*.55+nz*.62;p(cx+i,cy+j,1,1,t[l>.78?0:l>.5?1:l>.26?2:3]);}}
// cylindre vertical (bandes de lumière), coins arrondis
function cyl(p,x,y,w,h,col,round=0){const t=T4(col);for(let i=0;i<w;i++){const u=(i+.5)/w,k=u<.2?0:u<.62?1:u<.86?2:3;let y0=y,h0=h;if(round){const e=Math.max(0,round-Math.min(i,w-1-i));y0+=e;h0-=e;}p(x+i,y0,1,h0,t[k]);}}
function box(p,x,y,w,h,col){const t=T4(col);p(x,y,w,h,t[1]);p(x,y,w,1,t[0]);p(x,y,1,h,t[0]);p(x+w-2,y+1,2,h-1,t[2]);p(x,y+h-1,w,1,t[3]);}
// contour + léger reflet de contour
function finish(c,outline='#170d1c'){const x=c.getContext('2d'),w=c.width,h=c.height,d=x.getImageData(0,0,w,h),a=d.data,o=new Uint8ClampedArray(a);
 const A=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&a[(j*w+i)*4+3]>40;const oc=parseInt(outline.slice(1),16);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;if(A(i,j))continue;if(A(i-1,j)||A(i+1,j)||A(i,j-1)||A(i,j+1)){o[k]=oc>>16;o[k+1]=oc>>8&255;o[k+2]=oc&255;o[k+3]=255;}}
 d.data.set(o);x.putImageData(d,0,0);return c;}
function whiteOf(c){if(c.__w)return c.__w;const o=mkCan(c.width,c.height,c.r),x=o.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height);c.__w=o;return o;}
function flipOf(c){if(c.__f)return c.__f;const o=mkCan(c.width,c.height,c.r),x=o.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(c,0,0);c.__f=o;return o;}

// ---------- PERSONNAGES (40 x 58 pixels d'art = 20 x 29 logiques) ----------
// pose : 'idle' | 'atk' | 'walk' ; f = image ; lv = niveau d'amélioration (0..2) pour les citoyens
function person(o,pose,f,lv=0){const c=mkCan(44,60),p=painter(c),OX=2,OY=2,q=(x,y,w,h,col)=>p(OX+x,OY+y,w,h,col);
 const Q=Object.assign(q,{x:p.x});const E=(cx,cy,rx,ry,col,cut)=>ell(q,cx,cy,rx,ry,col,cut),CY=(x,y,w,h,col,r)=>cyl(q,x,y,w,h,col,r),B=(x,y,w,h,col)=>box(q,x,y,w,h,col);
 const walk=pose==='walk',bob=pose==='idle'?(f%2):walk?((f%2)?1:0):0,y0=bob;const sw=walk?[0,3,0,-3][f%4]:0;
 const sk=o.skin||'#f2c48e',pants=o.pants,shoe=o.shoe||'#4a3020';
 // jambes et chaussures
 CY(14-sw,41,6,11,shade(pants,.85));CY(21+sw,41,6,11,pants);
 B(13-sw,50,8,4,shade(shoe,.85));B(20+sw,50,9,4,shoe);
 // bras arrière
 CY(8,27+y0,5,12,shade(o.arm||o.top,.8),2);E(10,40+y0,2,2,shade(o.glove||sk,.85));
 // torse
 CY(11,26+y0,18,17,o.top,3);
 if(o.torso)o.torso(q,E,CY,B,y0,f,pose);
 // cou + tête
 q(17,24+y0,6,3,shade(sk,.8));
 E(20,15+y0,10,10,sk);E(12,17+y0,2,3,shade(sk,.85));
 // visage (vu de 3/4, tourné vers la droite)
 const ey=15+y0;q(21,ey,3,4,'#ffffff');q(26,ey,3,4,'#ffffff');q(23,ey+1,1,3,'#1a1020');q(28,ey+1,1,3,'#1a1020');
 q(21,ey-2,3,1,shade(o.hair||'#5a3a1e',.7));q(26,ey-2,3,1,shade(o.hair||'#5a3a1e',.7));
 q(29,ey+4,2,3,shade(sk,.82));// nez
 if(o.cheeks){q(21,ey+5,3,2,'#f08a80');q(28,ey+6,2,1,'#f08a80');}
 const mouth=o.grin?()=>{q(23,ey+8,6,2,'#ffffff');q(23,ey+10,6,1,'#9a2a2a');}:()=>q(24,ey+8,4,1,'#8a3a32');
 mouth();
 if(o.glasses){const g=o.glasses;q(20,ey-1,5,1,g);q(20,ey+4,5,1,g);q(20,ey-1,1,6,g);q(24,ey-1,1,6,g);q(25,ey+1,1,1,g);q(26,ey-1,4,1,g);q(26,ey+4,4,1,g);q(29,ey-1,1,6,g);q(14,ey+1,6,1,g);}
 if(o.mous)o.mous==='big'?(()=>{q(22,ey+6,9,2,'#6a3a14');q(21,ey+7,2,2,'#6a3a14');q(30,ey+7,2,2,'#6a3a14');q(20,ey+5,1,2,'#6a3a14');q(32,ey+5,1,2,'#6a3a14');q(24,ey+6,4,1,'#8a5a2a');})():(()=>{q(22,ey+6,8,2,o.mous);q(23,ey+6,3,1,shade(o.mous,1.3));})();
 if(o.beard){E(21,22+y0,7,4,o.beard,(i,j)=>j>=-1);q(23,ey+8,5,1,'#8a3a32');}
 // cheveux / chapeau
 const hr=o.hair||'#4a2a12',H=o.hairStyle;
 if(H==='curly'){[[13,10,4],[18,6,5],[24,7,4],[11,16,4],[11,22,4],[15,25,3],[28,10,3],[9,19,3]].forEach(([a,b,r])=>E(a,b+y0,r,r,hr));}
 else if(H==='comb'){E(14,12+y0,5,5,hr,(i,j)=>i<2);E(20,7+y0,8,3,shade(hr,1.1),(i,j)=>j<1);q(15,15+y0,2,5,hr);}
 else if(H==='bun'){E(20,9+y0,10,5,hr,(i,j)=>j<2);E(13,13+y0,3,5,hr);E(11,5+y0,4,4,hr);}
 else if(H==='slick'){E(20,9+y0,10,6,hr,(i,j)=>j<1||i<-5);q(14,9+y0,2,9,hr);q(19,5+y0,8,1,'#5a5a7a');}
 else if(H==='braid'){E(20,9+y0,10,5,hr,(i,j)=>j<1);E(12,16+y0,3,6,hr);[0,1,2,3].forEach(k=>E(10,24+k*4+y0,2,2,hr));}
 if(o.hat==='hard'){E(20,8+y0,11,7,o.hatCol,(i,j)=>j<2);B(7,9+y0,27,3,shade(o.hatCol,.9));q(18,2+y0,4,6,shade(o.hatCol,1.25));}
 if(o.hat==='tuque'){E(20,9+y0,10,7,o.hatCol,(i,j)=>j<2);B(9,9+y0,22,4,shade(o.hatCol,.8));for(let i=10;i<30;i+=2)q(i,10+y0,1,2,shade(o.hatCol,.6));E(18,1+y0,3,3,o.pom||'#ffffff');}
 if(o.hat==='cap'){E(20,9+y0,10,5,o.hatCol,(i,j)=>j<2);B(24,9+y0,12,3,shade(o.hatCol,.75));}
 // niveaux d'amélioration : foulard bleu (niv. 2), épinglette dorée (niv. 3)
 if(lv>=1){B(14,24+y0,14,4,'#2a62d8');q(14,25+y0,14,1,'#ffffff');B(12,27+y0,4,9,'#2a62d8');q(12,30+y0,4,1,'#ffffff');}
 if(lv>=2){E(23,32+y0,2,2,'#ffd84a');q(23,29+y0,1,2,'#fff6a0');}
 // bras avant + objet
 if(pose==='atk'){B(24,28+y0,13,5,o.arm||o.top);E(38,30+y0,3,3,o.glove||sk);if(o.item)o.item(Q,E,B,38,30+y0,'atk',f);}
 else{CY(25,27+y0,5,13,o.arm||o.top,2);E(27,41+y0,3,3,o.glove||sk);if(o.item)o.item(Q,E,B,28,38+y0,pose,f);}
 return finish(c);}
const ITEMS={
 clip:(q,E,B,x,y,pose)=>{const a=pose==='atk';B(x-2,y-8+(a?-2:0),10,13,'#9a6a32');q(x,y-6+(a?-2:0),6,10,'#fbfbf2');for(let k=0;k<4;k++)q(x+1,y-4+k*2+(a?-2:0),4,1,k===3?'#2a8a3a':'#8a8aa0');q(x+2,y-9+(a?-2:0),3,2,'#cfcfd8');if(a){q(x+8,y-12,2,7,'#2a4ab0');}},
 calc:(q,E,B,x,y,pose,f)=>{const a=pose==='atk';B(x-2,y-10,11,15,'#3a3c4c');q(x,y-8,7,4,a?'#c8ff8a':'#9fdc6a');q(x+1,y-7,1,2,'#2a4a1a');q(x+3,y-7,1,2,'#2a4a1a');q(x+5,y-7,1,2,'#2a4a1a');for(let i=0;i<3;i++)for(let j=0;j<3;j++)q(x+i*2+1,y-2+j*2,1,1,j===2&&i===2?'#ff8a4a':'#e8e8f0');},
 pie:(q,E,B,x,y,pose)=>{const dy=pose==='atk'?-6:-2;E(x+2,y+dy,7,3,'#d0903c');q(x-5,y+dy+2,15,2,'#a8a8b8');q(x,y+dy-1,1,1,'#7a4218');q(x+3,y+dy,2,1,'#7a4218');q(x+5,y+dy-2,1,1,'#7a4218');},
 cone:(q,E,B,x,y)=>{q(x+1,y-4,3,3,'#ff7a1a');q(x,y-1,5,4,'#ff7a1a');q(x,y,5,2,'#ffffff');q(x-1,y+3,7,4,'#ff7a1a');q(x-1,y+4,7,1,'#ffffff');q(x-3,y+7,11,2,'#b8480e');q(x+3,y-4,1,10,'#ffb070');},
 invoice:(q,E,B,x,y,pose,f)=>{const k=(f|0)%2;B(x-1,y-10-k,10,12,'#fdfdf5');q(x+3,y-9-k,1,9,'#2a8a3a');q(x+1,y-8-k,5,2,'#2a8a3a');q(x+1,y-5-k,5,1,'#2a8a3a');q(x+1,y-3-k,5,2,'#2a8a3a');},
 stamp:(q,E,B,x,y,pose,f)=>{const up=pose==='walk'&&(f%4)>1?-3:0;B(x,y-10+up,4,8,'#7a3a22');E(x+2,y-12+up,4,3,'#a0402a');B(x-3,y-2+up,10,5,'#d42a30');q(x-3,y+3+up,10,2,'#6a1010');},
 rail:(q,E,B,x,y)=>{B(x-34,y-18,40,4,'#a8b0ba');q(x-34,y-14,40,2,'#5a606a');q(x-34,y-18,40,1,'#e8eef4');},
 scissors:(q,E,B,x,y,pose,f)=>{const o=(f|0)%2?2:0;q(x,y-16,2,14,'#ffd84a');q(x+2,y-18+o,2,14,'#e8b820');q(x+1,y-17,1,12,'#fff6a0');E(x-2,y+1,3,3,'#e0a820',(i,j)=>Math.abs(i)>1||Math.abs(j)>1);E(x+5,y+1,3,3,'#e0a820',(i,j)=>Math.abs(i)>1||Math.abs(j)>1);},
 keys:(q,E,B,x,y)=>{E(x+1,y-1,2,2,'#c8c8d0',(i,j)=>i||j);q(x+2,y,4,1,'#c8c8d0');},
 brief:(q,E,B,x,y,pose,f)=>{const k=pose==='walk'?((f|0)%2):0;B(x-4,y-2+k,12,9,'#6a3a1a');q(x-4,y+1+k,12,1,'#4a2410');q(x,y-4+k,4,2,'#3a2010');q(x+1,y+2+k,2,2,'#ffd84a');},
};
const CHAR={
 petit:{hairStyle:'curly',hair:'#d8501a',top:'#3f7f3a',pants:'#4a3e2a',shoe:'#6a4020',item:ITEMS.clip,cheeks:1,
  torso:(q,E,CY,B,y)=>{B(11,25+y,18,4,'#e8d8b0');q(14,30+y,2,12,'#7a4a1e');q(20,30+y,1,13,'#2a5a2a');}},
 calc:{hairStyle:'comb',hair:'#d0d0d4',glasses:'#1e1e26',mous:'#c8c8c8',top:'#6a7890',pants:'#2a3660',item:ITEMS.calc,
  torso:(q,E,CY,B,y)=>{q(18,26+y,4,4,'#ffffff');[30,34,38].forEach(v=>q(21,v+y,2,2,'#d8d8e8'));q(19,30+y,1,13,shade('#6a7890',.7));}},
 shop:{hat:'cap',hatCol:'#5a5e6a',hairStyle:'none',mous:'#2a1408',top:'#f0f0e8',arm:'#f0f0e8',pants:'#2a3050',cheeks:1,item:ITEMS.pie,
  torso:(q,E,CY,B,y)=>{B(13,30+y,15,14,'#ffffff');q(15,26+y,2,5,'#d8d8d8');q(24,26+y,2,5,'#d8d8d8');q(17,34+y,7,4,'#e8e8f0');}},
 worker:{hat:'hard',hatCol:'#ffcc1a',hairStyle:'none',beard:'#5a3a1e',top:'#2a3a6a',pants:'#33508a',glove:'#c9a040',item:ITEMS.cone,
  torso:(q,E,CY,B,y)=>{B(12,27+y,16,15,'#ff7a1a');q(12,33+y,16,2,'#fff07a');q(12,38+y,16,2,'#fff07a');q(19,27+y,2,15,'#d05a10');}},
 consult:{hairStyle:'bun',hair:'#1c1c26',top:'#7c808c',pants:'#7c808c',shoe:'#f4f4f4',item:ITEMS.invoice,grin:1,
  torso:(q,E,CY,B,y)=>{q(17,26+y,6,10,'#ffffff');q(19,27+y,2,11,'#18a0a0');q(15,26+y,2,8,'#5c606c');q(23,26+y,2,8,'#5c606c');q(30,14+y,2,2,'#ffffff');q(13,30+y,3,3,'#e8e8f0');}},
 bur:{hairStyle:'comb',hair:'#9a9aa0',glasses:'#141414',top:'#c8a878',pants:'#a08a5a',shoe:'#4a3020',item:ITEMS.stamp,
  torso:(q,E,CY,B,y)=>{q(17,26+y,6,6,'#f0f0f0');q(19,27+y,2,9,'#7a4a20');[31,35,39].forEach(v=>q(15,v+y,2,2,'#8a6a40'));q(24,29+y,3,4,'#e8e8ff');q(25,28+y,1,2,'#2a4ab0');}},
 railman:{hat:'hard',hatCol:'#ffcc1a',hairStyle:'none',beard:'#3a2010',top:'#2a3a6a',pants:'#33508a',glove:'#c9a040',item:ITEMS.rail,
  torso:(q,E,CY,B,y)=>{B(12,27+y,16,15,'#ff7a1a');q(12,33+y,16,2,'#fff07a');q(12,38+y,16,2,'#fff07a');}},
 mayor:{hairStyle:'slick',hair:'#16161e',mous:'big',grin:1,top:'#1e2a5c',pants:'#1e2a5c',shoe:'#111111',item:ITEMS.scissors,cheeks:1,
  torso:(q,E,CY,B,y)=>{q(17,26+y,6,7,'#ffffff');q(19,27+y,2,12,'#d01e1e');for(let i=0;i<7;i++)q(14+i*2,27+y+Math.abs(3-i),2,2,'#ffd84a');E(20,34+y,3,3,'#ffd84a');q(20,33+y,1,3,'#2a4ab0');}},
 deneige:{hat:'tuque',hatCol:'#222228',pom:'#ff7a1a',hairStyle:'braid',hair:'#e8c860',top:'#ff7a1a',pants:'#ff7a1a',shoe:'#222',glove:'#333',cheeks:1,
  torso:(q,E,CY,B,y)=>{q(11,33+y,18,2,'#e0eaf2');q(11,38+y,18,2,'#e0eaf2');}},
 lobby:{hairStyle:'slick',hair:'#8a8a94',glasses:'#0a0a10',grin:1,top:'#2e3a32',pants:'#2e3a32',shoe:'#0e0e0e',item:ITEMS.brief,
  torso:(q,E,CY,B,y)=>{q(17,26+y,6,7,'#ffffff');q(19,27+y,2,12,'#e83a8a');q(14,26+y,3,10,'#222a24');q(23,26+y,3,10,'#222a24');q(24,29+y,3,2,'#ffffff');}},
 banlieue:{hat:'tuque',hatCol:'#c81e1e',hairStyle:'none',beard:'#6a3a1a',top:'#b02020',pants:'#2a4a8a',shoe:'#6a4020',item:ITEMS.keys,
  torso:(q,E,CY,B,y)=>{for(let j=27;j<43;j+=4)q(11,j+y,18,1,'#3a0a0a');for(let i=12;i<29;i+=4)q(i,27+y,1,16,'#3a0a0a');}},
};

// ---------- VÉHICULES ----------
function wheel(p,cx,cy,r){ell(p,cx,cy,r,r,'#2a2a30');ell(p,cx,cy,Math.max(1,r-3),Math.max(1,r-3),'#a8a8b4');p(cx,cy,1,1,'#555');}
function glass(p,x,y,w,h){for(let j=0;j<h;j++)p(x,y+j,w,1,shade('#7ac0ea',1.15-j/h*.45));for(let i=0;i<Math.min(w,h);i++)p(x+2+i,y+h-1-i,1,1,'rgba(255,255,255,.75)');}
function snowplow(f,lv){const c=mkCan(68,44),p=painter(c),beacon=f%2;
 box(p,4,16,34,14,'#ff7a1a');box(p,18,4,20,15,'#ff8a2a');glass(p,21,6,15,9);
 ell(p,27,9,3,3,'#222228');// conductrice (tuque)
 p(8,20,7,7,'#ffffff');p(11,19,1,9,'#2a7ad0');p(8,23,7,1,'#2a7ad0');p(9,21,5,5,'rgba(42,122,208,.6)');
 ell(p,28,2,3,2,beacon?'#ffd24a':'#ff3a20');if(lv>=1){box(p,19,2,4,2,'#ff3a20');box(p,33,2,4,2,'#2a6ad8');}
 if(lv>=2){p(4,25,34,2,'#ffd84a');}
 box(p,38,20,6,6,'#c05a10');// attache
 const bh=lv>=2?28:24;cyl(p,44,30-bh+4,9,bh,'#b8c4cc',2);p(52,30-bh+6,2,bh-4,'#7a8690');
 wheel(p,12,32,6);wheel(p,31,32,6);return finish(c);}
function car(col,f){const c=mkCan(46,30),p=painter(c);
 box(p,2,12,42,10,col);box(p,10,3,24,11,shade(col,.95));glass(p,12,5,9,8);glass(p,23,5,9,8);p(2,13,42,1,shade(col,1.4));
 p(41,14,3,3,'#fff4a0');p(2,14,2,3,'#d01010');p(20,15,6,1,shade(col,.6));
 wheel(p,11,23,5);wheel(p,34,23,5);if(f%2){p(42,0,2,3,'#ffe84a');p(38,1,2,2,'#ffe84a');}return finish(c);}
function mixer(f){const c=mkCan(80,48),p=painter(c),r=f%4;
 box(p,4,28,52,6,'#3a3a40');
 // tambour : rayures en spirale qui tournent
 const t=T4('#f0b030'),s=T4('#ff6a10');for(let j=-11;j<=11;j++)for(let i=-19;i<=19;i++){const nx=i/19.5,ny=j/11.5,d=nx*nx+ny*ny;if(d>1)continue;const l=(-nx*.4-ny*.7)*.5+Math.sqrt(1-d)*.62,k=l>.78?0:l>.5?1:l>.26?2:3;p(24+i,17+j,1,1,((i+j*1.2+r*4+40)%14)<6?s[k]:t[k]);}
 box(p,2,13,4,10,'#5a5a64');box(p,46,9,22,20,'#ffc21a');glass(p,52,11,13,9);p(65,24,3,3,'#fff4a0');p(46,22,22,2,'#d89a10');
 [12,30,58].forEach(x=>wheel(p,x,37,7));return finish(c);}
function railer(f){const c=mkCan(100,68),p=painter(c),k=f%2;
 box(p,4,46,66,16,'#2e2e34');for(let i=0;i<64;i+=6)box(p,5+i+(k?3:0),48,4,12,'#55555e');wheel(p,12,54,6);wheel(p,62,54,6);
 box(p,8,26,60,21,'#ffc21a');p(8,40,60,3,'#1a1a1a');for(let i=10;i<66;i+=8){p(i,40,4,3,'#ffd84a');}
 box(p,38,8,24,20,'#ffcc2a');glass(p,42,11,16,11);ell(p,50,14,3,3,'#ffcc1a');
 for(let i=0;i<26;i++)box(p,60+i,14-((i*0.6)|0),3,4,'#e8b018');box(p,84,0,3,22,'#444450');box(p,70,22+k*2,28,4,'#a8b0ba');p(70,22+k*2,28,1,'#eef2f6');
 for(let j=0;j<5;j++)box(p,2,8+j*4,32,4,j%2?'#7a4a22':'#8e5a2a');return finish(c);}
// foreuse à tunnel : long corps jaune, tête de coupe qui tourne, chenilles
function foreuse(f){const c=mkCan(92,50),p=painter(c),r=f%4;
 box(p,6,36,60,10,'#2e2e34');for(let i=0;i<58;i+=6)box(p,7+i+(r%2?3:0),38,4,6,'#55555e');wheel(p,12,41,5);wheel(p,60,41,5);
 cyl(p,8,12,58,24,'#f0b828',3);p(8,30,58,3,'#1a1a1a');for(let i=10;i<64;i+=8)p(i,30,4,3,'#ffd84a');box(p,14,4,22,10,'#d89a10');glass(p,18,6,12,6);
 box(p,40,6,14,7,'#5a5a64');p(42,8,10,1,'#8a8a94');
 // tête de coupe
 const t=T4('#8a909a');for(let j=-17;j<=17;j++)for(let i=-6;i<=6;i++){const nx=i/6.5,ny=j/17.5;if(nx*nx+ny*ny>1)continue;p(74+i,24+j,1,1,t[Math.abs(j)>13?2:1]);}
 for(let k=0;k<4;k++){const a=(k/4+r/16)*Math.PI;const dy=Math.round(Math.cos(a)*15);p(73,24-dy,4,2,'#3a3a44');p(73,24+dy,4,2,'#3a3a44');}
 for(let k=-2;k<=2;k++)ell(p,81,24+k*6,2,2,'#e8e8f0');p(66,14,6,20,'#6a6a74');return finish(c);}
function moundSpr(k){const c=mkCan(44,20),p=painter(c);ell(p,22,12,19,6,'#7a5a3a');ell(p,22,10,14,5,'#9a7a52');[[8,8],[30,6],[18,5],[36,11]].forEach(([a,b],i)=>p(a+(k?1:0),b,3,2,i%2?'#5a3a22':'#b8946a'));return finish(c,'#2a1a10');}
// décor des nouveaux quartiers
function triplexSpr(brick,v){const c=mkCan(64,70),p=painter(c);
 box(p,2,8,60,56,brick);for(let j=10;j<62;j+=3)for(let i=(j%6?3:0)+2;i<60;i+=6)p(i,j,1,1,shade(brick,.78));
 p(0,4,64,5,shade(brick,.55));p(0,4,64,1,shade(brick,1.3));
 for(let f=0;f<3;f++){const y=12+f*17;glass(p,8,y,9,10);glass(p,46,y,9,10);box(p,22,y-1,9,15,['#2a6a3a','#7a2a22','#2a4a8a'][(v+f)%3]);
  box(p,4,y+11,56,2,'#2a2a30');for(let i=4;i<60;i+=4)p(i,y+8,1,3,'#2a2a30');p(4,y+8,56,1,'#2a2a30');}
 // escalier extérieur en fer
 for(let k=0;k<12;k++){p(34+(k%6)*2-(k>=6?6:0),62-k*4,7,1,'#1e1e26');}p(33,14,1,50,'#1e1e26');p(43,14,1,50,'#1e1e26');
 box(p,0,62,64,6,'#9a9a9a');return finish(c);}
function poolSpr(){const c=mkCan(36,24),p=painter(c);box(p,0,0,36,24,'#e8e4dc');for(let j=0;j<18;j++)p(3,3+j,30,1,shade('#3ab0e8',1.15-j*.02));for(let i=0;i<6;i++)p(6+i*5,6+(i%2)*6,3,1,'#bff0ff');p(28,2,2,8,'#c8c8d0');return finish(c);}
function flowersSpr(v){return small(16,10,p=>{box(p,0,5,16,5,'#6a4a2a');for(let i=0;i<6;i++){p(1+i*2.5,3+(i%2),2,2,['#ff5a8a','#ffd84a','#ffffff','#c84aff'][(i+v)%4]);p(1.5+i*2.5,5,1,1,'#2a6a2a');}});}
function blossomSpr(seed){return treeSpr(['#f8b8d0','#ffd0e0','#e890b0'],seed);}
function churchSpr(){const c=mkCan(90,110),p=painter(c);
 box(p,10,50,70,56,'#b8b0a0');for(let j=52;j<104;j+=4)p(10,j,70,1,'#a09888');
 for(let j=0;j<22;j++)p(6+j*.2,30+j,78-j*.4,1,shade('#8a909c',1.2-j*.02));p(6,30,78,2,'#d8dce4');
 box(p,36,14,18,40,'#c8c0b0');for(let j=0;j<30;j++){const w=Math.max(1,Math.round(9-j*.3));p(45-w,j-14+14,w*2,1,shade('#c8ccd4',1.2-j*.012));}p(44,0,2,6,'#ffd84a');p(42,2,6,2,'#ffd84a');
 for(let i=0;i<4;i++){box(p,16+i*16,62,8,16,'#3a4a6a');p(17+i*16,63,6,1,'#8ab0e0');}box(p,39,80,12,26,'#5a3a22');p(44,80,2,26,'#3a2414');ell(p,45,40,4,4,'#3a4a6a');
 return finish(c);}
function boatSpr(){return small(30,14,p=>{box(p,2,6,26,6,'#f4f4f4');p(4,11,22,2,'#c81e1e');box(p,10,1,8,6,'#2a4a8a');glass(p,11,2,6,3);});}
function tram(f){const c=mkCan(136,56),p=painter(c);
 box(p,4,10,126,34,'#f4f6f8');p(4,30,126,6,'#2a5ab8');p(4,36,126,3,'#1a3a8a');p(4,11,126,2,'#ffffff');
 for(let i=0;i<6;i++)glass(p,12+i*17,15,12,12);glass(p,116,13,12,16);box(p,46,15,9,26,'#d8dce4');p(50,15,1,26,'#9aa0aa');
 p(127,32,3,4,'#fff4a0');p(4,32,2,4,'#d01010');box(p,40,4,52,6,'#c8ccd4');p(56,0,2,4,'#666');p(50,0,14,1,'#666');
 box(p,10,42,26,8,'#2a2a30');box(p,98,42,26,8,'#2a2a30');wheel(p,17,48,4);wheel(p,29,48,4);wheel(p,105,48,4);wheel(p,117,48,4);
 return finish(c);}

// ---------- OBJETS, EFFETS, DÉCOR ----------
function small(w,h,fn){const c=mkCan(w,h),p=painter(c);fn(p);return finish(c);}
function puffSpr(k){const c=mkCan(24,24),p=painter(c);const r=4+k*2;[[12,13,r],[8,11,r-2],[16,10,r-2]].forEach(([a,b,rr])=>ell(p,a,b,Math.max(1,rr),Math.max(1,rr),'#f0f0f4'));return c;}
function sparkSpr(k){const c=mkCan(16,16),p=painter(c),r=2+k*2;p(8-r,7,r*2+1,2,'#fff6a0');p(7,8-r,2,r*2+1,'#fff6a0');p(7,7,2,2,'#ffffff');if(k>0){p(4,4,2,2,'#ffd84a');p(10,10,2,2,'#ffd84a');p(10,4,2,2,'#ffd84a');p(4,10,2,2,'#ffd84a');}return c;}
// pouce levé : icône des appuis citoyens
function thumbSpr(){return small(16,16,p=>{box(p,3,7,9,7,'#ffcf8a');box(p,6,1,4,7,'#ffcf8a');box(p,0,7,3,7,'#2a62d8');p(4,9,7,1,'#d8a060');p(4,11,7,1,'#d8a060');});}
function heartSpr(){return small(16,14,p=>{ell(p,4,4,3,3,'#f03040');ell(p,10,4,3,3,'#f03040');for(let j=0;j<7;j++)p(1+j,6+j,13-j*2,1,shade('#f03040',.9-j*.03));p(3,2,2,1,'#ffb0b8');});}
function coinSpr(){return small(12,12,p=>{ell(p,5,5,4,4,'#ffd84a');p(4,3,2,5,'#c89a10');});}
function treeSpr(cols,seed){const c=mkCan(34,40),p=painter(c);let s=seed;const R=()=>(s=(s*9301+49297)%233280)/233280;
 box(p,15,26,5,10,'#6a4220');[[17,15,10],[11,19,7],[23,19,7],[14,10,7],[21,10,7],[17,6,6]].forEach(([a,b,r],i)=>ell(p,a,b,r,r-1,cols[(i+((R()*3)|0))%cols.length]));return finish(c,'#14200e');}
function pineSpr(snow){const c=mkCan(28,44),p=painter(c);box(p,12,34,4,8,'#5a3a1e');for(let k=0;k<4;k++){const w=6+k*5,y=4+k*8;for(let j=0;j<10;j++){const ww=Math.round(w*(j+2)/11);p(14-ww,y+j,ww*2,1,shade('#2a6a3a',1.15-j*.05-(k*.03)));}if(snow){p(14-w*.6,y+3,w*.9,2,'#ffffff');p(12,y,4,2,'#ffffff');}}return finish(c,'#0e2014');}
function bushSpr(col){const c=mkCan(22,16),p=painter(c);[[7,9,6],[14,8,6],[11,6,5]].forEach(([a,b,r])=>ell(p,a,b,r,r-1,col));return finish(c,'#14200e');}
function houseSpr(wall,roof,snow){const c=mkCan(60,50),p=painter(c);
 // toit à deux versants vu de 3/4 + façade
 box(p,6,24,48,22,wall);for(let j=0;j<20;j++){const col=shade(roof,1.1-j*.025);p(3,4+j,54,1,col);if(j%3===0)for(let i=4;i<56;i+=6)p(i+(j%6?3:0),4+j,1,1,shade(roof,.7));}
 p(3,4,54,2,shade(roof,1.35));if(snow){p(3,4,54,4,'#ffffff');p(6,8,48,2,'#e8eef6');}
 box(p,42,0,6,8,shade(wall,.7));glass(p,11,30,10,8);glass(p,38,30,10,8);box(p,26,30,8,16,'#6a3a1a');p(32,38,1,1,'#ffd84a');p(4,45,52,2,shade(wall,.6));
 return finish(c);}
function bldgSpr(w,h,col,awn,lit){const c=mkCan(w*2,h*2+10),p=painter(c),W2=w*2,H2=h*2;
 box(p,0,0,W2,H2-12,shade(col,.92));p(0,0,W2,2,shade(col,1.3));p(2,2,W2-4,H2-16,shade(col,.8));// toit
 box(p,6,5,10,7,'#7a7a86');box(p,W2-16,6,8,6,'#6a6a74');p(W2-14,8,4,1,'#3a3a40');
 box(p,0,H2-12,W2,22,col);for(let i=4;i<W2-6;i+=9){const on=lit(i);box(p,i,H2-8,6,7,on?'#ffd870':'#3a3a4a');if(on)p(i+1,H2-7,2,2,'#fff6c0');}
 for(let i=0;i<W2;i+=6)p(i,H2+3,6,4,(i/6)%2?awn:'#f4f4f4');p(0,H2+7,W2,1,shade(awn,.6));return finish(c);}
function lampSpr(){return small(10,34,p=>{box(p,4,8,2,24,'#2a2a34');box(p,1,2,8,6,'#3a3a44');p(2,4,6,3,'#ffe890');box(p,2,31,6,3,'#2a2a34');});}
function benchSpr(){return small(24,12,p=>{box(p,1,2,22,3,'#8a5a2a');box(p,1,6,22,3,'#7a4a22');p(3,9,2,3,'#333');p(19,9,2,3,'#333');});}
function hydrantSpr(){return small(10,14,p=>{box(p,2,3,6,10,'#d42a2a');ell(p,4,3,3,2,'#e84040');p(0,6,10,2,'#b81e1e');});}
function snowmanSpr(){return small(18,28,p=>{ell(p,9,20,7,6,'#ffffff');ell(p,9,9,5,5,'#ffffff');p(7,8,1,1,'#111');p(10,8,1,1,'#111');p(9,10,3,1,'#ff7a1a');p(6,13,7,2,'#c81e1e');box(p,5,1,8,4,'#222');});}
function leafPileSpr(){return small(22,10,p=>{for(let i=0;i<26;i++){const a=(i*37)%20,b=3+((i*13)%5);p(a+1,b,3,2,['#e0701a','#c8281e','#f0a020','#b85a10'][i%4]);}});}
function padSpr(theme,lv){const c=mkCan(30,20),p=painter(c),winter=theme==='winter',city=theme==='city';
 const st=winter?'#a8a090':city?'#8a8078':'#9a8468';ell(p,15,10,13,8,shade(st,.8));ell(p,15,9,11,6,st);
 for(let a=0;a<10;a++){const x=15+Math.cos(a*.63)*11,y=9+Math.sin(a*.63)*6.5;p(x-1,y-1,3,2,shade(st,a%2?1.2:.75));}
 return c;}
// socles des citoyens selon le niveau
function baseSpr(lv){const c=mkCan(34,16),p=painter(c);
 if(lv===0){box(p,3,4,28,9,'#8a5a2a');p(3,7,28,1,'#5a3a1a');p(10,4,1,9,'#5a3a1a');p(22,4,1,9,'#5a3a1a');}
 else{box(p,2,3,30,11,'#9a9aa4');for(let i=2;i<32;i+=6)p(i,7,1,7,'#6a6a74');p(2,7,30,1,'#6a6a74');if(lv>=2){p(2,3,30,2,'#ffd84a');p(2,12,30,2,'#c89a10');}}
 return finish(c);}
function flagSpr(){return small(16,26,p=>{box(p,1,0,2,26,'#c8c8d0');box(p,3,1,12,8,'#1a4ab8');p(8,1,2,8,'#ffffff');p(3,4,12,2,'#ffffff');});}
function barrierSpr(){return small(34,22,p=>{box(p,2,6,30,7,'#ffffff');for(let i=2;i<32;i+=8)p(i,6,4,7,'#ff6a10');box(p,4,13,3,8,'#555');box(p,27,13,3,8,'#555');p(14,0,6,6,'#ffd84a');p(16,1,2,4,'#1a1020');});}
function coneSpr(){return small(14,18,p=>{p(5,1,4,3,'#ff7a1a');p(4,4,6,4,'#ff7a1a');p(4,6,6,2,'#ffffff');p(3,8,8,5,'#ff7a1a');p(3,10,8,2,'#ffffff');box(p,0,13,14,3,'#c04a10');p(7,1,1,12,'#ffb070');});}
function pieSpr(){return small(18,12,p=>{ell(p,9,5,8,4,'#d0903c');p(1,8,16,2,'#a8a8b8');p(6,4,2,1,'#7a4218');p(11,3,2,1,'#7a4218');});}
function paperSpr(){return small(12,14,p=>{box(p,1,1,10,12,'#fdfdf5');for(let k=0;k<4;k++)p(3,3+k*2,6,1,'#5a5a8a');p(3,11,4,1,'#2a8a3a');});}
function leafSpr(col){return small(8,6,p=>{p(1,2,5,2,col);p(2,1,3,4,col);p(3,2,1,1,shade(col,.6));});}

function buildAll(){
 for(const k of ['petit','calc','shop']){SPR[k]=[0,1,2].map(lv=>({idle:[0,1].map(f=>person(CHAR[k],'idle',f,lv)),atk:[person(CHAR[k],'atk',0,lv)]}));}
 for(const k of ['worker','consult','bur','railman','mayor','deneige','banlieue','lobby']){SPR[k]=[0,1,2,3].map(f=>person(CHAR[k],'walk',f));SPR[k+'_idle']=[0,1].map(f=>person(CHAR[k],'idle',f));}
 SPR.mayor_atk=person(CHAR.mayor,'atk',0);
 SPR.plow=[0,1,2].map(lv=>[0,1].map(f=>snowplow(f,lv)));SPR.mixer=[0,1,2,3].map(mixer);SPR.railer=[0,1].map(railer);SPR.tram=[tram(0)];SPR.foreuse=[0,1,2,3].map(foreuse);SPR.mound=[0,1].map(moundSpr);
 SPR.carR=[0,1].map(f=>car('#d62a2a',f));SPR.carB=[0,1].map(f=>car('#2a6ad6',f));SPR.carW=[0,1].map(f=>car('#e8e8ec',f));SPR.carY=[0,1].map(f=>car('#e8c020',f));
 SPR.cone=coneSpr();SPR.pie=pieSpr();SPR.paper=paperSpr();SPR.thumb=thumbSpr();SPR.heart=heartSpr();SPR.coin=coinSpr();
 SPR.puff=[0,1,2,3].map(puffSpr);SPR.spark=[0,1,2].map(sparkSpr);SPR.base=[0,1,2].map(baseSpr);SPR.flag=flagSpr();SPR.barrier=barrierSpr();
 SPR.leaf=['#e0701a','#c8281e','#f0a020'].map(leafSpr);
 SPR.maple=[['#e0701a','#f09030','#c85a10'],['#c8281e','#e04a2a','#a01a18'],['#f0a020','#ffc040','#d88010'],['#3a7a30','#4a8a3a','#2e6a2a']].map((c,i)=>[0,1].map(k=>treeSpr(c,i*7+k*3+1)));
 SPR.pine=pineSpr(0);SPR.pineSnow=pineSpr(1);SPR.bush=['#3a7a30','#4a8a3a'].map(bushSpr);
 SPR.triplex=['#9a3a2a','#8a4a32','#a85a3a','#7a3a30'].map((b,i)=>triplexSpr(b,i));SPR.pool=poolSpr();SPR.flowers=[0,1].map(flowersSpr);SPR.blossom=[0,1].map(k=>blossomSpr(5+k*4));SPR.church=churchSpr();SPR.boat=boatSpr();
 SPR.lamp=lampSpr();SPR.bench=benchSpr();SPR.hydrant=hydrantSpr();SPR.snowman=snowmanSpr();SPR.leafPile=leafPileSpr();
}
buildAll();
