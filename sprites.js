'use strict';
// ===== LA TRIBU : pixel art 16 bits dessiné par le code =====
// Chaque sprite est dessiné pixel par pixel sur un petit canevas (1 px = 1 px logique du jeu),
// puis reçoit un ombrage (côté droit/bas plus foncé) et un contour foncé, comme un sprite de Super Nintendo.
// Tous les personnages sont des caricatures fictives.
const SPR={};
function mkCan(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<1?v*k:v+(255-v)*(k-1))));return'#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1);}
// pinceau : p(x,y,w,h,couleur)
function painter(c){const x=c.getContext('2d');return(px,py,w,h,col)=>{x.fillStyle=col;x.fillRect(px,py,w,h);};}
// ombrage automatique + contour 1 px
function finish(c,outline='#1a1020'){const x=c.getContext('2d'),w=c.width,h=c.height,d=x.getImageData(0,0,w,h),a=d.data,o=new Uint8ClampedArray(a);
 const A=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&a[(j*w+i)*4+3]>0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;if(a[k+3]===0)continue;
  // bord droit ou bas d'une zone de couleur : un peu plus foncé ; bord haut-gauche : reflet
  const same=(ii,jj)=>A(ii,jj)&&a[(jj*w+ii)*4]===a[k]&&a[(jj*w+ii)*4+1]===a[k+1]&&a[(jj*w+ii)*4+2]===a[k+2];
  if(!same(i+1,j)||!same(i,j+1)){o[k]=a[k]*.78;o[k+1]=a[k+1]*.78;o[k+2]=a[k+2]*.82;}
  else if(!same(i-1,j)||!same(i,j-1)){o[k]=a[k]+(255-a[k])*.18;o[k+1]=a[k+1]+(255-a[k+1])*.18;o[k+2]=a[k+2]+(255-a[k+2])*.18;}}
 const oc=parseInt(outline.slice(1),16);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;if(a[k+3]>0)continue;if(A(i-1,j)||A(i+1,j)||A(i,j-1)||A(i,j+1)){o[k]=oc>>16;o[k+1]=oc>>8&255;o[k+2]=oc&255;o[k+3]=255;}}
 d.data.set(o);x.putImageData(d,0,0);return c;}
// version blanche (flash quand touché)
function whiteOf(c){if(c.__w)return c.__w;const o=mkCan(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height);c.__w=o;return o;}

// ---------- PERSONNAGES ----------
// Gabarit commun : 16 x 22, tourné vers la droite, pieds en bas. f = image de marche (0..3)
function person(o,f){const c=mkCan(18,24),p=painter(c),X0=2,Y0=1;const q=(x,y,w,h,col)=>p(X0+x,Y0+y,w,h,col);
 const bob=(f===1||f===3)?1:0,y=bob,step=[0,1,0,-1][f%4];
 // jambes + chaussures
 const pants=o.pants,shoe=o.shoe||'#3a2a1e';
 q(4+step,15,2,4,pants);q(8-step,15,2,4,shade(pants,.8));q(3+step,19,3,2,shoe);q(8-step,19,3,2,shoe);
 // corps
 const top=o.top;q(3,9+y,8,7,top);if(o.vest)q(4,9+y,6,6,o.vest);if(o.vestStripe){q(4,12+y,6,1,o.vestStripe);}
 if(o.apron){q(5,10+y,6,7,o.apron);}
 if(o.tie)q(7,9+y,1,4,o.tie);if(o.chain){q(4,9+y,6,1,o.chain);q(6,10+y,2,1,o.chain);}
 if(o.belt)q(3,15+y,8,1,o.belt);
 // bras (arrière puis avant)
 q(2,10+y,2,5,shade(o.arm||top,.85));
 const ax=o.armFwd?10:9;q(ax,10+y,2,4,o.arm||top);q(ax,14+y,2,1,o.glove||o.skin);
 // tête
 const sk=o.skin||'#f1c27d';q(4,2+y,7,7,sk);q(10,5+y,1,1,shade(sk,.85));
 q(8,4+y,1,1,'#1a1020');q(10,4+y,1,1,'#1a1020');if(o.glasses){q(7,4+y,4,1,o.glasses);q(7,4+y,1,2,o.glasses);q(10,4+y,1,2,o.glasses);}
 if(o.mous){q(8,6+y,3,1,o.mous);}if(o.beard){q(5,6+y,6,3,o.beard);q(8,6+y,2,1,sk);}
 q(9,7+y,1,1,'#a0504a');
 // cheveux / chapeau
 const hr=o.hair||'#4a2a12';
 if(o.hairStyle==='curly'){q(2,0+y,8,3,hr);q(1,2+y,4,7,hr);q(3,-1+y,6,1,hr);q(9,1+y,2,2,hr);}
 else if(o.hairStyle==='bun'){q(4,1+y,7,2,hr);q(4,3+y,2,3,hr);q(2,0+y,3,3,hr);}
 else if(o.hairStyle==='comb'){q(4,1+y,7,1,hr);q(4,2+y,2,3,hr);q(10,2+y,1,2,hr);}
 else if(o.hairStyle==='slick'){q(4,1+y,7,2,hr);q(4,3+y,2,2,hr);}
 else if(o.hairStyle==='braid'){q(4,1+y,7,2,hr);q(4,3+y,1,5,hr);q(3,7+y,2,4,hr);}
 else if(o.hairStyle!=='none'){q(4,1+y,7,2,hr);q(4,3+y,2,3,hr);}
 if(o.hat==='hard'){q(3,0+y,9,2,o.hatCol);q(4,-1+y,7,1,o.hatCol);q(2,2+y,11,1,shade(o.hatCol,.8));}
 if(o.hat==='tuque'){q(4,0+y,7,3,o.hatCol);q(4,2+y,7,1,shade(o.hatCol,.75));q(6,-2+y,3,2,o.hatCol);}
 if(o.hat==='cap'){q(3,0+y,8,2,o.hatCol);q(9,2+y,4,1,shade(o.hatCol,.7));}
 // objet tenu dans la main avant
 if(o.item)o.item(q,ax+1,9+y,f);
 return finish(c);}
const ITEMS={
 clip:(q,x,y)=>{q(x,y,5,6,'#8a5a2a');q(x+1,y+1,3,4,'#f4f4ee');q(x+1,y+2,3,1,'#6a8');q(x+2,y,1,1,'#ccc');},
 calc:(q,x,y)=>{q(x,y-1,5,7,'#383848');q(x+1,y,3,2,'#9fdc6a');q(x+1,y+3,1,1,'#ddd');q(x+3,y+3,1,1,'#f95');q(x+1,y+5,1,1,'#ddd');q(x+3,y+5,1,1,'#ddd');},
 pie:(q,x,y)=>{q(x-1,y+2,7,3,'#c9893c');q(x,y+1,5,1,'#e0a85a');q(x+1,y+3,3,1,'#8a5222');q(x-1,y+5,7,1,'#9a9aa8');},
 cone:(q,x,y)=>{q(x+1,y+1,2,1,'#ff7a1a');q(x,y+2,4,2,'#ff7a1a');q(x,y+3,4,1,'#fff');q(x-1,y+4,6,2,'#ff7a1a');q(x-2,y+6,8,1,'#c04a10');},
 invoice:(q,x,y,f)=>{const k=f%2;q(x,y-1-k,5,6,'#fdfdf5');q(x+1,y+k,1,3,'#2a8a3a');q(x+2,y+1-k,2,1,'#2a8a3a');q(x+1,y+4-k,3,1,'#aaa');},
 stamp:(q,x,y)=>{q(x+1,y-2,2,4,'#7a2a1a');q(x,y-3,4,2,'#a03a2a');q(x-1,y+2,6,3,'#c8282e');q(x-1,y+5,6,1,'#6a1010');},
 rail:(q,x,y)=>{q(x-14,y-4,18,2,'#9aa0aa');q(x-14,y-2,18,1,'#5a606a');},
 scissors:(q,x,y)=>{q(x,y-2,1,6,'#ffd84a');q(x+1,y-4,1,4,'#ffd84a');q(x+2,y-6,1,3,'#ffd84a');q(x-2,y+3,3,3,'#e0a820');q(x+1,y+3,3,3,'#e0a820');q(x-1,y+4,1,1,'#1a1020');q(x+2,y+4,1,1,'#1a1020');},
 shovel:(q,x,y)=>{q(x+1,y-6,1,12,'#8a5a2a');q(x-1,y+5,5,4,'#b8c0c8');},
};
const CHAR={
 petit:{hairStyle:'curly',hair:'#d2491a',top:'#3f7a3a',pants:'#5a4a30',shoe:'#5a3a1a',item:ITEMS.clip,armFwd:1},
 calc:{hairStyle:'comb',hair:'#c8c8c8',glasses:'#222',mous:'#bbb',top:'#7a7a86',pants:'#2a3a6a',item:ITEMS.calc,armFwd:1},
 shop:{hat:'cap',hatCol:'#555a66',hairStyle:'none',mous:'#3a2010',top:'#e8e8e0',apron:'#ffffff',pants:'#2a3050',item:ITEMS.pie,armFwd:1},
 worker:{hat:'hard',hatCol:'#ffd21a',hairStyle:'none',beard:'#5a3a1e',top:'#2a3a6a',vest:'#ff7a1a',vestStripe:'#ffe84a',pants:'#33508a',glove:'#c9a040',item:ITEMS.cone},
 consult:{hairStyle:'bun',hair:'#1e1e28',top:'#80848e',tie:'#1a9a9a',pants:'#80848e',shoe:'#eeeeee',item:ITEMS.invoice,armFwd:1},
 bur:{hairStyle:'comb',hair:'#9a9a9a',glasses:'#1a1a1a',top:'#c8a878',tie:'#7a4a20',pants:'#a08a5a',shoe:'#4a3020',item:ITEMS.stamp},
 railman:{hat:'hard',hatCol:'#ffd21a',hairStyle:'none',beard:'#3a2010',top:'#2a3a6a',vest:'#ff7a1a',vestStripe:'#ffe84a',pants:'#33508a',glove:'#c9a040',item:ITEMS.rail},
 mayor:{hairStyle:'slick',hair:'#1a1a22',mous:'#6a3a14',top:'#1e2a5a',tie:'#c81e1e',chain:'#ffd84a',pants:'#1e2a5a',shoe:'#111',item:ITEMS.scissors,armFwd:1},
 deneige:{hat:'tuque',hatCol:'#222',hairStyle:'braid',hair:'#e8c860',top:'#ff7a1a',vestStripe:'#dfe8f0',pants:'#ff7a1a',shoe:'#222',glove:'#333',item:ITEMS.shovel},
 banlieue:{hat:'tuque',hatCol:'#c81e1e',hairStyle:'none',beard:'#6a3a1a',top:'#b02020',pants:'#2a4a8a',shoe:'#6a4020'},
};
// chemise à carreaux du banlieusard
function plaid(c){const x=c.getContext('2d');x.fillStyle='rgba(20,0,0,.55)';for(let j=10;j<17;j+=2)x.fillRect(5,j,8,1);for(let i=5;i<13;i+=2)x.fillRect(i,10,1,7);}

// ---------- VÉHICULES ----------
function snowplow(f){const c=mkCan(30,20),p=painter(c);const b=f%2;
 p(3,6,14,7,'#ff7a1a');p(9,2,8,6,'#ff7a1a');p(10,3,6,3,'#7ac8f0');p(12,0,2,2,f%2?'#ffe84a':'#ff3020');
 p(4,8,4,2,'#ffffff');p(5,7,2,4,'#2a7ad0');// flocon sur la portière
 p(17,8,4,4,'#d06010');p(21,5,6,10,'#b8c4cc');p(22,6,5,1,'#e8eef2');p(26,4,2,12,'#8a96a0');
 p(4,12,5,5,'#222');p(5,13,3,3,'#888');p(13,12,5,5,'#222');p(14,13,3,3,'#888');p(15-b,14,1,1,'#ddd');
 return finish(c);}
function car(col,f){const c=mkCan(22,14),p=painter(c);
 p(1,5,20,5,col);p(5,1,11,5,col);p(6,2,4,3,'#9ad8f8');p(11,2,4,3,'#9ad8f8');p(19,6,2,2,'#ffe870');p(1,6,1,2,'#c00');
 p(3,9,4,4,'#1a1a1a');p(4,10,2,2,'#888');p(14,9,4,4,'#1a1a1a');p(15,10,2,2,'#888');
 if(f%2)p(20,0,2,1,'#ffe84a');return finish(c);}
function mixer(f){const c=mkCan(36,22),p=painter(c),r=f%4;
 p(2,12,24,4,'#3a3a3a');// châssis
 // tambour rayé qui tourne
 p(3,3,18,10,'#e8a020');for(let i=0;i<18;i+=4)p(3+((i+r)%18),3,2,10,'#ff6a10');p(3,3,18,1,'#ffd060');p(1,5,2,6,'#555');
 p(22,4,10,10,'#ffc21a');p(25,5,6,4,'#9ad8f8');p(31,10,2,2,'#fff');
 [5,13,27].forEach(x=>{p(x,14,6,6,'#1a1a1a');p(x+2,16,2,2,'#999');});return finish(c);}
function railer(f){const c=mkCan(46,32),p=painter(c),k=f%2;
 // chenilles
 p(2,22,32,8,'#2a2a2a');for(let i=0;i<32;i+=4)p(3+i+(k?2:0),23,2,6,'#555');p(3,21,30,1,'#444');
 p(4,12,28,10,'#ffc21a');p(18,4,12,10,'#ffc21a');p(20,6,8,5,'#9ad8f8');p(5,14,10,2,'#1a1a1a');
 // bras de grue + rail
 p(28,6,2,2,'#e0a010');for(let i=0;i<12;i++)p(29+i,6-((i/2)|0),2,2,'#e8b018');p(40,0,2,12,'#444');p(32,12+k,13,2,'#9aa0aa');
 // pile de traverses
 for(let j=0;j<4;j++)p(1,6+j*2,14,2,j%2?'#7a4a22':'#8a5a2a');
 return finish(c);}
function tram(f){const c=mkCan(64,26),p=painter(c);
 p(2,4,58,16,'#f4f6f8');p(2,13,58,3,'#2a5ab8');p(2,17,58,2,'#1a3a8a');
 for(let i=0;i<5;i++)p(6+i*10,6,7,6,'#5a7ab0');p(54,5,6,8,'#9ad8f8');p(60,14,2,2,'#ffe870');
 p(20,1,24,3,'#c8ccd0');p(30,0,2,1,'#888');p(4,20,10,4,'#2a2a2a');p(46,20,10,4,'#2a2a2a');
 p(0,23,64,2,'#6a6a72');return finish(c);}

// ---------- OBJETS / PROJECTILES ----------
function coneSpr(){const c=mkCan(10,12),p=painter(c);p(4,0,2,2,'#ff7a1a');p(3,2,4,3,'#ff7a1a');p(3,4,4,1,'#fff');p(2,5,6,4,'#ff7a1a');p(2,7,6,1,'#fff');p(0,9,10,2,'#c04a10');return finish(c);}
function pieSpr(){const c=mkCan(9,6),p=painter(c);p(0,1,9,4,'#c9893c');p(1,0,7,1,'#e0a85a');p(2,2,1,1,'#7a4218');p(5,2,2,1,'#7a4218');return finish(c);}
function paperSpr(){const c=mkCan(6,7),p=painter(c);p(0,0,6,7,'#fdfdf5');p(1,1,4,1,'#447');p(1,3,4,1,'#447');p(1,5,3,1,'#447');return finish(c);}
function invoiceSpr(){const c=mkCan(6,7),p=painter(c);p(0,0,6,7,'#fdfdf5');p(2,1,1,5,'#2a8a3a');p(1,2,3,1,'#2a8a3a');p(1,4,3,1,'#2a8a3a');return finish(c);}

// ---------- TOURS (défenseurs posés sur un emplacement) ----------
function towerBase(c,p,col){p(1,c.height-6,c.width-2,5,'#6a5a48');p(2,c.height-6,c.width-4,1,'#8a7a64');p(3,c.height-4,c.width-6,1,col);}
function buildAll(){
 const pf=(o,f)=>person(o,f);
 for(const k of ['petit','calc','shop','worker','consult','bur','railman','mayor','deneige','banlieue']){SPR[k]=[0,1,2,3].map(f=>pf(CHAR[k],f));}
 SPR.banlieue.forEach(plaid);
 SPR.plow=[0,1].map(snowplow);SPR.mixer=[0,1,2,3].map(mixer);SPR.railer=[0,1].map(railer);SPR.tram=[tram(0)];
 SPR.carR=[0,1].map(f=>car('#d62a2a',f));SPR.carB=[0,1].map(f=>car('#2a6ad6',f));SPR.carW=[0,1].map(f=>car('#e8e8e8',f));SPR.carY=[0,1].map(f=>car('#e8c020',f));
 SPR.cone=coneSpr();SPR.pie=pieSpr();SPR.paper=paperSpr();SPR.invoice=invoiceSpr();
}
buildAll();
