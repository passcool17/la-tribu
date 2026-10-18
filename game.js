'use strict';
// ===== LA TRIBU : tower defense satirique (personnages fictifs) =====
// Le Maire Tramway veut poser ses rails jusqu'à l'hôtel de ville. Les citoyens de La Tribu bloquent le chantier.
const C=document.getElementById('c'),X=C.getContext('2d');
const W=384,H=216,HUD=15;
X.setTransform(2,0,0,2,0,0);X.imageSmoothingEnabled=false;
const TOUCHDEV=('ontouchstart' in window)||navigator.maxTouchPoints>0;
function fit(){const vw=innerWidth,vh=innerHeight-(TOUCHDEV?0:18),s=Math.min(vw/W,vh/H);C.style.width=Math.floor(W*s)+'px';C.style.height=Math.floor(H*s)+'px';}
addEventListener('resize',fit);fit();
// plein écran sur mobile au premier toucher
const FSAPI=!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);
function goFS(){const d=document.documentElement,rq=d.requestFullscreen||d.webkitRequestFullscreen;if(!rq||document.fullscreenElement||document.webkitFullscreenElement)return;try{const p=rq.call(d,{navigationUI:'hide'});if(p&&p.then)p.then(()=>{try{const q=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');if(q&&q.catch)q.catch(()=>{});}catch(e){}}).catch(()=>{});}catch(e){}}
if(TOUCHDEV){document.documentElement.classList.add('touch');document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>setTimeout(fit,120)));}

// ---------- images facultatives (illustrations générées) ----------
const IMG={};// (réservé à de futures illustrations)

// ---------- DONNÉES ----------
const DEFS={
 calc:{name:'LE CONTRIBUABLE',short:'CONTRIBUABLE',desc:'Sa calculatrice crache les vrais chiffres : tirs rapides.',cost:50,spr:'calc',
  lv:[{rng:48,rate:.55,dmg:6},{rng:54,rate:.45,dmg:10,cost:45},{rng:60,rate:.35,dmg:16,cost:85}]},
 petit:{name:'LA PÉTITIONNAIRE',short:'PÉTITION',desc:'Fait signer les ouvriers : ils se découragent (dégâts continus).',cost:60,spr:'petit',
  lv:[{rng:46,rate:1.1,dot:6,dur:3,tg:2},{rng:50,rate:1,dot:10,dur:3,tg:3,cost:55},{rng:54,rate:.9,dot:16,dur:3.5,tg:4,cost:95}]},
 plow:{name:'LA DÉNEIGEUSE',short:'DÉNEIGEUSE',desc:'Une vague de neige : ralentit et repousse le chantier.',cost:80,spr:'plow',
  lv:[{rng:38,rate:2.6,dmg:5,push:10,slow:.5,sdur:2},{rng:42,rate:2.3,dmg:8,push:14,slow:.45,sdur:2.5,cost:60},{rng:46,rate:2,dmg:12,push:18,slow:.38,sdur:3,cost:100}]},
 car:{name:'LE BOUCHON DE CIRCULATION',short:'BOUCHON',desc:"Des autos bloquent la rue et klaxonnent. Le tram les écrase !",cost:70,spr:'carR',
  lv:[{n:2,hp:80,honk:4,resp:8,rng:40},{n:2,hp:140,honk:7,resp:7,rng:40,cost:55},{n:3,hp:200,honk:10,resp:6,rng:40,cost:95}]},
 shop:{name:'LE COMMERÇANT DE SAINT-ROCH',short:'COMMERÇANT',desc:"Lance des tourtières (zone). Achat local : + appuis à chaque vague.",cost:100,spr:'shop',
  lv:[{rng:56,rate:2,dmg:18,spl:16,inc:6},{rng:60,rate:1.8,dmg:28,spl:18,inc:9,cost:80},{rng:64,rate:1.6,dmg:42,spl:22,inc:12,cost:130}]}};
const DKEYS=['calc','petit','plow','car','shop'];
const EN={
 worker:{name:'OUVRIER',hp:40,spd:18,rew:8,leak:1,cost:.04},
 consult:{name:'CONSULTANT',hp:30,spd:30,rew:11,leak:1,cost:.12,bill:1},
 bur:{name:'FONCTIONNAIRE',hp:110,spd:11,rew:20,leak:2,cost:.08,heal:1},
 railman:{name:'POSEUR DE RAILS',hp:70,spd:16,rew:13,leak:1,cost:.06},
 mixer:{name:'BÉTONNIÈRE',hp:230,spd:12,rew:34,leak:3,armor:.4,heavy:1,cost:.25},
 railer:{name:"LA POSEUSE DE RAILS",hp:2000,spd:7,rew:120,leak:10,armor:.3,heavy:1,crush:1,boss:1,cost:1},
 tram:{name:"LE MAIRE TRAMWAY",hp:4500,spd:6,rew:400,leak:99,armor:.3,heavy:1,crush:1,boss:1,ribbon:1,cost:3}};
const HPMUL=[1.1,1.6,1.95];
const BUDGET0=3.3,PATIENCE0=20;

// ---------- ÉTAT ----------
let state='title',G=null,T=0,menuSel=0,introPage=0,paused=false,speed=1;
const MAPCAN=[];function mapCan(i){return MAPCAN[i]||(MAPCAN[i]=renderMap(MAPS[i]));}
let SAVE={done:[0,0,0],stars:[0,0,0]};try{const s=JSON.parse(localStorage.laTribu||'null');if(s&&s.done)SAVE=s;}catch(e){}
function persist(){try{localStorage.laTribu=JSON.stringify(SAVE);}catch(e){}}
const unlocked=i=>i===0||SAVE.done[i-1];
function fmtG(v){return v.toFixed(2).replace('.',',')+' G$';}

function startMap(i){const m=MAPS[i];
 G={mi:i,m,wave:0,queue:[],enemies:[],towers:{},cars:[],shots:[],fx:[],appuis:m.appuis,patience:PATIENCE0,cost:BUDGET0,costShown:BUDGET0,maxS:0,t:0,auto:30,sel:-1,opt:-1,kills:0,leaks:0,bossOn:null,spent:0,shake:0,leakLog:{},dmgLog:{}};
 state='play';paused=false;speed=1;playSong(m.song);setMusicIntensity(0);}
function waveTotal(){return G.m.waves.length;}
function canCall(){return state==='play'&&G.wave<waveTotal()&&G.queue.length===0;}
function nextWave(){if(!canCall())return false;const w=G.m.waves[G.wave];
 // appel hâtif : bonus d'appuis
 if(G.wave>0&&G.auto>1){const b=Math.round(G.auto);G.appuis+=b;addTxt(W-70,H-30,'APPEL HÂTIF +'+b,'#7f7');}
 // achat local : chaque commerçant rapporte des appuis à chaque nouvelle vague
 if(G.wave>0){let inc=0;for(const k in G.towers){const tw=G.towers[k];if(tw.type==='shop')inc+=DEFS.shop.lv[tw.lv].inc;}if(inc){G.appuis+=inc;addTxt(70,HUD+12,'ACHAT LOCAL +'+inc,'#7f7');}}
 for(const[type,n,iv,delay] of w)for(let k=0;k<n;k++)G.queue.push({type,t:G.t+(delay||0)+k*iv});
 G.queue.sort((a,b)=>a.t-b.t);G.wave++;G.auto=0;G.armed=0;G.cost+=.07;
 if(w.some(g=>EN[g[0]].boss)){playSong('boss');setMusicIntensity(1);}else setMusicIntensity(Math.min(1,G.wave/waveTotal()));
 SFX.go();return true;}
function spawn(type){const d=EN[type],m=G.m,mul=d.boss?1:HPMUL[G.mi]*(1+G.wave*.04);
 const rew=Math.round(d.rew*(1+(HPMUL[G.mi]-1)*.35));const e={type,d,rew,s:-6,off:d.heavy?0:(Math.random()*8-4),hp:d.hp*mul,max:d.hp*mul,slowT:0,slowK:1,dots:[],blk:null,flash:0,f:Math.random()*4,healT:2+Math.random()*2,ribT:5,ph2:0,x:0,y:0,face:1};
 G.enemies.push(e);if(d.boss){G.bossOn=e;addTxt(W/2,70,d.name+' ARRIVE !','#ff5a3a',2.5,10);SFX.siren();G.shake=.4;}return e;}

// ---------- TOURS ----------
function padXY(i){return G.m.pads[i];}
function totalSpent(tw){const D=DEFS[tw.type];let s=D.cost;for(let l=1;l<=tw.lv;l++)s+=D.lv[l].cost;return s;}
function build(pi,type){const D=DEFS[type];if(G.towers[pi]||G.appuis<D.cost)return false;const[x,y]=padXY(pi);
 const tw={type,lv:0,pi,x,y,cd:.3,face:1,kick:0};G.towers[pi]=tw;G.appuis-=D.cost;
 if(type==='car'){const q=distPath(G.m,x,y);tw.s0=Math.max(30,Math.min(G.m.len-20,q.s));tw.slots=[];}
 SFX.confirm();puff(x,y,'#fff',8);return true;}
function upgrade(pi){const tw=G.towers[pi];if(!tw)return false;const D=DEFS[tw.type],nx=D.lv[tw.lv+1];if(!nx||G.appuis<nx.cost)return false;G.appuis-=nx.cost;tw.lv++;SFX.oneup();addTxt(tw.x,tw.y-20,'NIVEAU '+(tw.lv+1),'#ffd84a');return true;}
function sell(pi){const tw=G.towers[pi];if(!tw)return false;const r=Math.round(totalSpent(tw)*.6);G.appuis+=r;G.cars=G.cars.filter(c=>c.tw!==tw);delete G.towers[pi];SFX.coin();addTxt(tw.x,tw.y-14,'+'+r,'#7f7');return true;}
const CARSPR=['carR','carB','carW','carY'];
function towerUpdate(tw,dt){const D=DEFS[tw.type],L=D.lv[tw.lv];tw.kick=Math.max(0,tw.kick-dt*4);
 if(tw.type==='car'){// garde n autos sur la rue
  while(tw.slots.length<L.n)tw.slots.push({car:null,resp:0});
  tw.slots.forEach((sl,i)=>{if(sl.car&&sl.car.hp<=0){sl.car=null;sl.resp=L.resp;}if(!sl.car){sl.resp-=dt;if(sl.resp<=0){const s=tw.s0+(i-(L.n-1)/2)*11,q=posAt(G.m,s);sl.car={tw,s,x:q.x,y:q.y,dx:q.dx,dy:q.dy,hp:L.hp,max:L.hp,eng:[],spr:CARSPR[(tw.pi+i)%4],honkT:0,arrive:.4};G.cars.push(sl.car);SFX.honk&&SFX.honk(q.x);}}else sl.car.max=L.hp;});
  return;}
 tw.cd-=dt;if(tw.cd>0)return;
 const inR=G.enemies.filter(e=>e.hp>0&&e.s>0&&Math.hypot(e.x-tw.x,e.y-tw.y)<L.rng).sort((a,b)=>b.s-a.s);if(!inR.length){tw.cd=.1;return;}
 const t=inR[0];tw.face=t.x>=tw.x?1:-1;tw.cd=L.rate;tw.kick=1;
 if(tw.type==='calc'){G.shots.push({k:'num',x:tw.x+tw.face*5,y:tw.y-12,t,dmg:L.dmg,spd:170,ch:'$0123456789%'[(Math.random()*12)|0]});SFX.blip();}
 else if(tw.type==='petit'){inR.slice(0,L.tg).forEach(e=>G.shots.push({k:'paper',x:tw.x,y:tw.y-12,t:e,dot:L.dot,dur:L.dur,spd:110}));SFX.paper&&SFX.paper(tw.x);}
 else if(tw.type==='shop'){const lead=Math.min(18,t.d.spd*.7);const q=posAt(G.m,t.s+lead);G.shots.push({k:'pie',x0:tw.x,y0:tw.y-12,tx:q.x,ty:q.y,u:0,dur:.65,dmg:L.dmg,spl:L.spl});SFX.throwW&&SFX.throwW(tw.x);}
 else if(tw.type==='plow'){for(const e of inR){hurt(e,L.dmg,false,'plow');if(!e.d.heavy)e.s=Math.max(0,e.s-L.push);const k=e.d.heavy?(1+L.slow)/2:L.slow;if(k<e.slowK||e.slowT<=0){e.slowK=k;}e.slowT=L.sdur;}
  G.fx.push({k:'ring',x:tw.x,y:tw.y-2,r:L.rng,t:.45,m:.45});SFX.whoosh(tw.x,1);}}
function hurt(e,dmg,armorFull=true,src='?'){if(e.hp<=0)return;const a=e.d.armor||0,v=Math.min(e.hp,dmg*(1-(armorFull?a:a/2)));e.hp-=v;G.dmgLog[src]=(G.dmgLog[src]||0)+v;if(dmg>=4)e.flash=.05;if(e.hp<=0)kill(e);}
function kill(e){G.appuis+=e.rew;G.kills++;addTxt(e.x,e.y-18,'+'+e.rew,'#7f7',.8);puff(e.x,e.y-6,e.d.heavy?'#ffcf5a':'#fff',e.d.heavy?16:7);
 if(e.d.bill)addTxt(e.x,e.y-26,'FACTURE ANNULÉE','#9ff',1);
 if(e.type==='tram'){addTxt(W/2,80,'LE TRAMWAY EST EN PANNE !','#ffd84a',3,10);G.shake=.6;SFX.ko&&SFX.ko();}else if(e.d.boss){addTxt(W/2,80,'CHANTIER ARRÊTÉ !','#ffd84a',2.5,10);SFX.ko&&SFX.ko();}else SFX.crunch&&SFX.crunch(e.x);
 if(G.bossOn===e)G.bossOn=null;}

// ---------- ENNEMIS ----------
function enemyUpdate(e,dt){const d=e.d,m=G.m;e.flash=Math.max(0,e.flash-dt);
 // découragement (pétition)
 for(const o of e.dots){const k=Math.min(dt,o.t);o.t-=dt;hurt(e,o.dps*k,false,'petit');}e.dots=e.dots.filter(o=>o.t>0);if(e.hp<=0)return;
 if(e.slowT>0){e.slowT-=dt;if(e.slowT<=0)e.slowK=1;}
 // fonctionnaire : coup d'étampe « APPROUVÉ » qui soigne les voisins
 if(d.heal){e.healT-=dt;if(e.healT<=0){e.healT=4;let n=0;for(const o of G.enemies)if(o!==e&&o.hp>0&&!o.d.boss&&Math.hypot(o.x-e.x,o.y-e.y)<34){o.hp=Math.min(o.max,o.hp+o.max*.1);n++;}if(n){addTxt(e.x,e.y-22,'APPROUVÉ !','#ff4a4a',.9);SFX.stamp&&SFX.stamp(e.x);}}}
 // consultant : la facture monte tant qu'il est là
 if(d.bill)G.cost+=.004*dt;
 // Maire Tramway : inauguration = renforts
 if(d.ribbon){e.ribT-=dt;if(e.ribT<=0){e.ribT=e.ph2?6:8;for(let k=0;k<2;k++){const c=spawn('consult');c.s=Math.max(0,e.s-12-k*8);}addTxt(e.x,e.y-40,'« INAUGURATION ! »','#ffd84a',1.4);SFX.coins&&SFX.coins(e.x);}
  if(!e.ph2&&e.hp<e.max*.5){e.ph2=1;addTxt(W/2,74,'« ON NE RECULE PAS ! » LE MAIRE ACCÉLÈRE','#ff8a3a',2.5,9);for(let k=0;k<3;k++){const c=spawn('bur');c.s=Math.max(0,e.s-10-k*10);}G.shake=.3;}}
 // blocage par les autos
 let car=null;for(const c of G.cars){if(c.hp<=0||c.arrive>0)continue;if(e.s>c.s-7&&e.s<c.s+2){if(d.crush){c.hp=0;addTxt(c.x,c.y-12,'ÉCRASÉE !','#f84',.9);puff(c.x,c.y,'#ccc',10);SFX.smash&&SFX.smash('crate',c.x);continue;}
   if(c.eng.includes(e)||c.eng.length<2){car=c;if(!c.eng.includes(e))c.eng.push(e);break;}}}
 e.blk=car;
 if(car){car.hp-=(d.heavy?14:7)*dt;if(car.hp<=0){car.eng=[];puff(car.x,car.y,'#aaa',8);}}
 else{const sp=d.spd*e.slowK*(e.ph2?1.25:1);e.s+=sp*dt;e.f+=sp*dt*.18;}
 const q=posAt(m,e.s);e.x=q.x-q.dy*e.off;e.y=q.y+q.dx*e.off;if(Math.abs(q.dx)>.3)e.face=q.dx>0?1:-1;
 if(e.s>G.maxS)G.maxS=Math.min(m.len,e.s);
 if(e.s>=m.len){// rendu à l'hôtel de ville
  e.hp=0;G.leaks++;(G.leakLog[G.wave]=G.leakLog[G.wave]||[]).push(e.type);G.patience-=d.leak;G.cost+=d.cost*3;G.shake=.25;addTxt(W-40,HUD+12,'-'+Math.min(d.leak,PATIENCE0)+' PATIENCE','#f55');SFX.warn&&SFX.warn();if(G.bossOn===e)G.bossOn=null;}}

// ---------- PROJECTILES ----------
function shotUpdate(s,dt){
 if(s.k==='pie'){s.u+=dt/s.dur;if(s.u>=1){s.done=1;let n=0;for(const e of G.enemies)if(e.hp>0&&Math.hypot(e.x-s.tx,e.y-s.ty)<s.spl){hurt(e,s.dmg,false,'shop');n++;}puff(s.tx,s.ty,'#c9893c',10);SFX.splash&&SFX.splash(s.tx);}return;}
 const t=s.t;if(!t||t.hp<=0){s.done=1;return;}const dx=t.x-s.x,dy=t.y-8-s.y,dd=Math.hypot(dx,dy);
 if(dd<5){s.done=1;if(s.k==='num'){hurt(t,s.dmg,true,'calc');}else{t.dots.push({dps:s.dot,t:s.dur});if(t.dots.length>3)t.dots.shift();}return;}
 s.x+=dx/dd*s.spd*dt;s.y+=dy/dd*s.spd*dt;}

// ---------- EFFETS ----------
function addTxt(x,y,s,col,dur=1.1,size=7){G.fx.push({k:'txt',x,y,s,col,t:dur,m:dur,size});}
function puff(x,y,col,n){for(let i=0;i<n;i++)G.fx.push({k:'pt',x,y,vx:(Math.random()-.5)*60,vy:-Math.random()*50,t:.5,m:.5,col});}

// ---------- BOUCLE DE SIMULATION ----------
function update(dt){if(state!=='play'||paused)return;G.t+=dt;
 if(!G.queue.length&&G.wave<waveTotal()){if(!G.armed){G.armed=1;G.auto=G.wave===0?30:14;}G.auto-=dt;if(G.auto<=0)nextWave();}
 while(G.queue.length&&G.queue[0].t<=G.t)spawn(G.queue.shift().type);
 for(const k in G.towers)towerUpdate(G.towers[k],dt);
 for(const c of G.cars){c.arrive=Math.max(0,c.arrive-dt);c.eng=c.eng.filter(e=>e.hp>0&&e.blk===c);c.honkT-=dt;if(c.eng.length){const L=DEFS.car.lv[c.tw.lv];for(const e of c.eng)hurt(e,L.honk*dt,false,'car');if(c.honkT<=0){c.honkT=1.6;addTxt(c.x,c.y-12,'TUT!','#ffe84a',.5,6);}}}
 G.cars=G.cars.filter(c=>c.hp>0);
 for(const e of G.enemies)enemyUpdate(e,dt);G.enemies=G.enemies.filter(e=>e.hp>0);
 for(const s of G.shots)shotUpdate(s,dt);G.shots=G.shots.filter(s=>!s.done);
 for(const f of G.fx){f.t-=dt;if(f.k==='pt'){f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.k==='pt')f.vy+=140*dt;}else if(f.k==='txt')f.y-=10*dt;}G.fx=G.fx.filter(f=>f.t>0);if(G.fx.length>160)G.fx.splice(0,G.fx.length-160);
 G.shake=Math.max(0,G.shake-dt);G.costShown+=(G.cost-G.costShown)*Math.min(1,dt*3);
 if(G.patience<=0){G.patience=0;endMap(false);return;}
 if(G.wave>=waveTotal()&&!G.queue.length&&!G.enemies.length)endMap(true);}
function endMap(win){state=win?'win':'lose';G.endT=0;menuSel=0;G.sel=-1;
 if(win){const st=G.patience>=18?3:G.patience>=10?2:1;SAVE.done[G.mi]=1;SAVE.stars[G.mi]=Math.max(SAVE.stars[G.mi],st);G.stars=st;persist();playSong(G.mi===2?'win':'jclear');if(G.mi===2)state='ending';}
 else playSong('jover');}

// ---------- DESSIN : outils ----------
const ok=i=>i&&(i.width>0);
function text(s,x,y,col='#fff',size=7,align='left',sh='#1a1020'){X.font=`bold ${size}px monospace`;X.textAlign=align;X.textBaseline='top';if(sh){X.fillStyle=sh;X.fillText(s,x+.5,y+.5);X.fillText(s,x+1,y+1);}X.fillStyle=col;X.fillText(s,x,y);}
function wrapText(s,x,y,maxW,col,size,lh){X.font=`bold ${size}px monospace`;const words=s.split(' ');let line='',yy=y;for(const w of words){const t=line?line+' '+w:w;if(X.measureText(t).width>maxW&&line){text(line,x,yy,col,size);line=w;yy+=lh;}else line=t;}if(line)text(line,x,yy,col,size);return yy+lh;}
function rr(x,y,w,h,r){X.beginPath();if(X.roundRect)X.roundRect(x,y,w,h,r);else X.rect(x,y,w,h);}
function panel(x,y,w,h,o={}){X.save();rr(x-1,y-1,w+2,h+2,4);X.fillStyle='#120a18';X.fill();const g=X.createLinearGradient(0,y,0,y+h);g.addColorStop(0,o.c1||'#2a3a7a');g.addColorStop(1,o.c2||'#0e1434');X.globalAlpha=o.a??.94;rr(x,y,w,h,3);X.fillStyle=g;X.fill();X.globalAlpha=1;rr(x+.5,y+.5,w-1,h-1,3);X.strokeStyle=o.bd||'#ffd84a';X.lineWidth=1;X.stroke();X.fillStyle='rgba(255,255,255,.1)';X.fillRect(x+2,y+2,w-4,Math.min(h*.35,8));X.restore();}
function spr(img,x,y,face=1,sc=1,white=0,alpha=1){if(!ok(img))return;X.save();X.globalAlpha=alpha;X.translate(Math.round(x),Math.round(y));if(face<0)X.scale(-1,1);const a=Math.round(-img.width*sc/2),b=Math.round(-img.height*sc),w=Math.round(img.width*sc),h=Math.round(img.height*sc);X.drawImage(img,a,b,w,h);
 // touché : flash blanc partiel
 if(white){X.globalAlpha=alpha*.35;X.drawImage(whiteOf(img),a,b,w,h);}X.restore();}
function bar(x,y,w,h,p,c){X.fillStyle='#120a18';X.fillRect(x-1,y-1,w+2,h+2);X.fillStyle='#3a1010';X.fillRect(x,y,w,h);X.fillStyle=c;X.fillRect(x,y,Math.max(0,w*p),h);X.fillStyle='rgba(255,255,255,.3)';X.fillRect(x,y,Math.max(0,w*p),1);}
// fleur de lys pixel (drapeau)
const FDL=['....#....','...###...','.#.###.#.','###.#.###','#.#####.#','..#####..','....#....','.#######.','....#....'];
function fleur(x,y,s,col='#fff'){X.fillStyle=col;FDL.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='#')X.fillRect(x+i*s,y+j*s,s,s);}));}
function flag(x,y,s){X.fillStyle='#1a4ab8';X.fillRect(x,y,s*24,s*16);X.fillStyle='#fff';X.fillRect(x+s*11,y,s*2,s*16);X.fillRect(x,y+s*7,s*24,s*2);[[2,1],[15,1],[2,10],[15,10]].forEach(([a,b])=>fleur(x+a*s,y+b*s,s*.6));}
// ---------- BOUTONS (souris, toucher, clavier, manette) ----------
let BTN=[],hover=null,lastPtr='mouse';
function button(id,x,y,w,h,label,act,o={}){const b={id,x,y,w,h,act,nav:!!o.kb,dis:o.dis};BTN.push(b);const navOn=!!o.kb&&BTN.filter(q=>q.nav).length-1===menuSel;
 const hi=(hover&&hover.id===id)||navOn;panel(x,y,w,h,{c1:o.dis?'#3a3a44':hi?'#4a6ad0':(o.c1||'#2a3a7a'),c2:o.dis?'#22222a':(o.c2||'#0e1434'),bd:o.dis?'#777':hi?'#fff':(o.bd||'#ffd84a')});
 if(label)text(label,x+w/2,y+(h-(o.size||7))/2,o.dis?'#999':'#fff',o.size||7,'center');return b;}

// ---------- DESSIN : la partie ----------
function drawRails(){const m=G.m;if(G.maxS<=0)return;X.fillStyle='#6a4a2a';for(let s=0;s<G.maxS;s+=4){const q=posAt(m,s);X.save();X.translate(q.x,q.y);X.rotate(Math.atan2(q.dy,q.dx));X.fillRect(-1,-5,2,10);X.restore();}
 X.strokeStyle='#b8bec8';X.lineWidth=1;for(const k of[-3,3]){X.beginPath();let first=1;for(let s=0;s<=G.maxS;s+=4){const q=posAt(m,Math.min(s,G.maxS));const px=q.x-q.dy*k,py=q.y+q.dx*k;first?X.moveTo(px,py):X.lineTo(px,py);first=0;}X.stroke();}}
function drawPad(i){const[x,y]=G.m.pads[i],sel=G.sel===i;X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y+1,10,6,0,0,7);X.fill();X.fillStyle=G.m.theme==='winter'?'#9a8a78':'#8a7258';X.beginPath();X.ellipse(x,y,9,5,0,0,7);X.fill();X.fillStyle=G.m.theme==='winter'?'#b8a894':'#a88a68';X.beginPath();X.ellipse(x,y-1,7,3.5,0,0,7);X.fill();
 if(!G.towers[i]){const a=.55+.35*Math.sin(T*4+i);X.fillStyle=`rgba(255,255,255,${a})`;X.fillRect(x-3,y-1,7,1);X.fillRect(x,y-4,1,7);}
 if(sel){X.strokeStyle='#ffd84a';X.lineWidth=1;X.beginPath();X.ellipse(x,y,11,6.5,0,0,7);X.stroke();}}
function towerSprite(tw){const D=DEFS[tw.type];if(tw.type==='car')return SPR.carR[0];if(tw.type==='plow')return SPR.plow[(T*3|0)%2];const a=SPR[D.spr];return a[tw.kick>.5?1:0];}
function drawTower(tw){const im=towerSprite(tw),k=tw.kick;spr(im,tw.x-tw.face*k,tw.y+1,tw.face,1);
 for(let l=0;l<=tw.lv;l++){X.fillStyle='#ffd84a';X.fillRect(tw.x-4+l*3,tw.y+4,2,2);}
 if(tw.type==='car'){X.fillStyle='#ff7a1a';X.fillRect(tw.x-9,tw.y-15,4,8);X.fillStyle='#fff';X.fillRect(tw.x-9,tw.y-13,4,1);X.fillRect(tw.x-9,tw.y-10,4,1);}}
function drawEnemy(e){const d=e.d;let im;
 if(e.type==='tram'){const bob=Math.sin(T*6)*.5;spr(SPR.tram[0],e.x,e.y+6,e.face,1,e.flash>0);spr(SPR.mayor[(T*4|0)%2],e.x-e.face*4,e.y-15+bob,e.face,1,e.flash>0);
  if(e.ph2){X.fillStyle='rgba(255,60,30,.7)';X.fillRect(e.x-e.face*4-1,e.y-38,2,2);}return;}
 const arr=SPR[e.type]||SPR.worker;im=arr[(e.f|0)%arr.length];
 X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(e.x,e.y+1,d.heavy?14:5,2.5,0,0,7);X.fill();
 const by=e.blk?Math.sin(T*20)*.5:0;spr(im,e.x,e.y+2+by,e.face,1,e.flash>0);
 if(e.slowK<1){X.fillStyle='rgba(160,210,255,.8)';X.fillRect(e.x-4,e.y-3,2,2);X.fillRect(e.x+3,e.y-6,2,2);}
 if(e.dots.length){X.fillStyle='#6ab8ff';X.fillRect(e.x+5,e.y-20+(T*8%3),1,2);}
 if(e.hp<e.max&&!d.boss){bar(e.x-7,e.y-(d.heavy?24:26),14,2,e.hp/e.max,'#f44');}
 if(d.boss&&e.type==='railer'){}}
function drawCar(c){const im=SPR[c.spr][(T*2|0)%2],face=c.dx<-.3?-1:1,sh=c.eng.length?Math.sin(T*30)*.5:0;spr(im,c.x+sh,c.y+5-c.arrive*20,face,1,0,1-c.arrive);if(c.hp<c.max)bar(c.x-7,c.y-10,14,2,c.hp/c.max,'#5f5');}
function drawShot(s){if(s.k==='num'){text(s.ch,s.x,s.y-3,'#ffe84a',6,'center');return;}
 if(s.k==='paper'){spr(SPR.paper,s.x,s.y+3,1,1);return;}
 if(s.k==='pie'){const x=s.x0+(s.tx-s.x0)*s.u,y=s.y0+(s.ty-s.y0)*s.u-Math.sin(s.u*Math.PI)*24;spr(SPR.pie,x,y,1,1);}}
function drawFx(){for(const f of G.fx){const a=Math.min(1,f.t/f.m*2);X.globalAlpha=a;
 if(f.k==='txt')text(f.s,f.x,f.y,f.col,f.size||7,'center');else if(f.k==='pt'){X.fillStyle=f.col;X.fillRect(f.x,f.y,2,2);}else if(f.k==='ring'){const u=1-f.t/f.m;X.strokeStyle='rgba(235,245,255,.9)';X.lineWidth=2;X.beginPath();X.ellipse(f.x,f.y,f.r*u,f.r*u*.7,0,0,7);X.stroke();X.fillStyle='#fff';for(let a=0;a<10;a++)X.fillRect(f.x+Math.cos(a*.63)*f.r*u-1,f.y+Math.sin(a*.63)*f.r*u*.7-1,2,2);}}X.globalAlpha=1;}
const WEATHER=[];for(let i=0;i<70;i++)WEATHER.push({x:Math.random()*W,y:Math.random()*H,v:10+Math.random()*20,s:Math.random()<.3?2:1,c:Math.random()});
function weather(theme,dt){for(const p of WEATHER){p.y+=p.v*dt;p.x+=Math.sin(T+p.c*6)*6*dt;if(p.y>H){p.y=-2;p.x=Math.random()*W;}}
 if(theme==='winter')for(const p of WEATHER){X.fillStyle='rgba(255,255,255,.85)';X.fillRect(p.x|0,p.y|0,p.s,p.s);}
 else if(theme==='autumn')for(const p of WEATHER.slice(0,12)){X.fillStyle=p.c<.5?'#e07020':'#c8281e';X.fillRect(p.x|0,p.y|0,2,1);}
 else{const g=X.createRadialGradient(W/2,H/2,80,W/2,H/2,240);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(30,10,40,.45)');X.fillStyle=g;X.fillRect(0,0,W,H);}}
function optPos(i){const[x,y]=G.m.pads[i];const pts=[];for(let k=0;k<5;k++){const a=-Math.PI/2+(k-2)*.74;let ox=x+Math.cos(a)*33,oy=y+Math.sin(a)*28;pts.push([ox,oy]);}
 // reste dans l'écran
 let mx=0,my=0;for(const[a,b]of pts){mx=Math.min(mx,a-12);my=Math.min(my,b-12-HUD);}let Mx=0,My=0;for(const[a,b]of pts){Mx=Math.max(Mx,a+12-W);My=Math.max(My,b+18-H);}
 const dx=mx<0?-mx:Mx>0?-Mx:0,dy=my<0?-my:My>0?-My:0;
 // si on pousse vers le bas, on retourne le menu sous l'emplacement
 if(dy>8)return pts.map(([a,b])=>[a+dx,2*y-b+dy*0]);return pts.map(([a,b])=>[a+dx,b+dy]);}
function drawPlay(dt){const m=G.m;X.save();if(G.shake>0)X.translate((Math.random()-.5)*4*G.shake/.3,(Math.random()-.5)*4*G.shake/.3);
 X.drawImage(mapCan(G.mi),0,0);drawRails();
 // panneau de sortie
 if(m.theme!=='winter'){const e=m.path[m.path.length-1];panel(W-62,e[1]-26,58,12,{c1:'#2a6a3a',c2:'#14401e',bd:'#fff'});text('HÔTEL DE VILLE →',W-33,e[1]-23,'#fff',5,'center',null);}
 for(let i=0;i<m.pads.length;i++)drawPad(i);
 const sel=G.sel>=0&&G.towers[G.sel];if(sel){const L=DEFS[sel.type].lv[sel.lv];X.setLineDash([3,3]);X.strokeStyle='rgba(255,255,255,.75)';X.beginPath();X.arc(sel.x,sel.y,L.rng,0,7);X.stroke();X.setLineDash([]);X.fillStyle='rgba(255,255,255,.07)';X.fill();}
 if(G.sel>=0&&!sel&&G.opt>=0){const L=DEFS[DKEYS[G.opt]].lv[0],[px,py]=m.pads[G.sel];X.setLineDash([3,3]);X.strokeStyle='rgba(255,255,140,.8)';X.beginPath();X.arc(px,py,L.rng,0,7);X.stroke();X.setLineDash([]);}
 const ents=[];for(const k in G.towers)ents.push({y:G.towers[k].y,f:()=>drawTower(G.towers[k])});for(const e of G.enemies)ents.push({y:e.y,f:()=>drawEnemy(e)});for(const c of G.cars)ents.push({y:c.y+3,f:()=>drawCar(c)});
 ents.sort((a,b)=>a.y-b.y).forEach(o=>o.f());for(const s of G.shots)drawShot(s);
 weather(m.theme,dt);drawFx();X.restore();drawHUD();if(G.sel>=0)drawMenu();}
function drawHUD(){X.fillStyle='rgba(14,10,30,.88)';X.fillRect(0,0,W,HUD);X.fillStyle='#ffd84a';X.fillRect(0,HUD,W,1);
 // patience (cœur) et appuis (poing levé)
 X.fillStyle='#f33';X.fillRect(4,4,3,3);X.fillRect(8,4,3,3);X.fillRect(4,6,7,3);X.fillRect(5,9,5,1);X.fillRect(6,10,3,1);
 text(String(G.patience),14,3,G.patience<=5?'#f66':'#fff',8);
 X.fillStyle='#ffcf8a';X.fillRect(36,6,6,6);X.fillRect(36,3,2,3);X.fillRect(38,2,2,4);X.fillRect(40,3,2,3);
 text(String(Math.floor(G.appuis)),45,3,'#bfffbf',8);text('APPUIS',45+String(Math.floor(G.appuis)).length*5+3,5,'#8c8',5,'left',null);
 text('VAGUE '+Math.min(G.wave,waveTotal())+'/'+waveTotal(),104,4,'#fff',7);
 const wob=G.cost-G.costShown>.005?Math.sin(T*40):0;text('COÛT DU PROJET : '+fmtG(G.costShown),232,4+wob*.6,'#ff6a4a',7,'center');
 button('spd',W-56,1,17,12,speed===2?'x2':'x1',()=>{speed=speed===2?1:2;SFX.blip();},{nav:false,size:6});
 button('pause',W-37,1,15,12,'II',()=>{paused=!paused;SFX.pause&&SFX.pause();},{nav:false,size:6});
 button('mute',W-20,1,17,12,muted?'♪×':'♪',toggleMute,{nav:false,size:6});
 if(G.bossOn&&G.sel<0){const b=G.bossOn,by=H-16;panel(W/2-110,by,180,12,{c1:'#5a1a1a',c2:'#2a0a0a',bd:'#ff6a4a'});text(b.d.name,W/2-106,by+2,'#fff',6,'left',null);bar(W/2-26,by+3,92,5,b.hp/b.max,'#ff4a2a');}
 if(canCall()){const n=Math.ceil(G.auto);const lab=G.wave===0?'▶ LANCER LA VAGUE 1':'▶ VAGUE '+(G.wave+1)+' ('+n+')';button('wave',W-98,H-18,94,15,lab,()=>{nextWave();},{nav:false,c1:'#2a8a3a',c2:'#0e3a14',size:6});}
 if(G.wave===0&&G.sel<0&&!Object.keys(G.towers).length){panel(W/2-110,H-40,220,20,{a:.85});text('TOUCHE UN EMPLACEMENT « + » POUR PLACER UN CITOYEN',W/2,H-36,'#fff',6,'center');text('Bloque le chantier avant l\'hôtel de ville !',W/2,H-28,'#ffd84a',6,'center');}
 if(paused&&state==='play')drawPause();}
function drawMenu(){const i=G.sel,tw=G.towers[i],[x,y]=G.m.pads[i];
 if(!tw){const P=optPos(i);DKEYS.forEach((k,j)=>{const D=DEFS[k],[ox,oy]=P[j],afford=G.appuis>=D.cost,hi=G.opt===j;
   X.fillStyle='#120a18';X.beginPath();X.arc(ox,oy,11,0,7);X.fill();X.fillStyle=afford?(hi?'#4a6ad0':'#2a3a7a'):'#3a3a44';X.beginPath();X.arc(ox,oy,10,0,7);X.fill();X.strokeStyle=hi?'#fff':afford?'#ffd84a':'#777';X.stroke();
   const im=k==='car'?SPR.carR[0]:k==='plow'?SPR.plow[0]:SPR[D.spr][0];const sc=Math.min(1,16/im.width,17/im.height);spr(im,ox,oy+7*sc+1,1,sc,0,afford?1:.5);
   text(String(D.cost),ox,oy+9,afford?'#ffe84a':'#f88',6,'center');BTN.push({id:'opt'+j,x:ox-11,y:oy-11,w:22,h:22,act:()=>pickOpt(j)});});
  const j=G.opt>=0?G.opt:(hover&&/^opt/.test(hover.id)?+hover.id.slice(3):-1);if(j>=0){const D=DEFS[DKEYS[j]];info(D.name+' · '+D.cost+' APPUIS',D.desc,G.appuis>=D.cost?(lastPtr==='mouse'?'Clique pour placer':'Touche encore pour placer'):'Pas assez d\'appuis citoyens');}
  else info('CHOISIS UN CITOYEN','1 Contribuable · 2 Pétition · 3 Déneigeuse · 4 Bouchon · 5 Commerçant','');}
 else{const D=DEFS[tw.type],nx=D.lv[tw.lv+1],ref=Math.round(totalSpent(tw)*.6);const by=y-34<HUD+2?y+14:y-34;
  button('up',x-30,by,30,16,nx?'▲ '+nx.cost:'MAX',()=>{upgrade(i);},{nav:false,dis:!nx||G.appuis<nx.cost,c1:'#2a8a3a',c2:'#0e3a14',size:6});
  button('sell',x+2,by,30,16,'$ +'+ref,()=>{sell(i);G.sel=-1;},{nav:false,c1:'#8a3a2a',c2:'#3a0e0a',size:6});
  const L=D.lv[tw.lv];const st=tw.type==='car'?L.n+' autos · '+L.hp+' PV':tw.type==='petit'?L.tg+' cibles · '+L.dot+'/s':tw.type==='plow'?'recul '+L.push+' · ralenti '+Math.round((1-L.slow)*100)+' %':'dégâts '+L.dmg+' · portée '+L.rng;
  info(D.name+' · NIVEAU '+(tw.lv+1),D.desc,st+(nx?' → amélioration : '+nx.cost:''));}}
function info(a,b,c){panel(4,H-34,284,31,{a:.92});text(a,8,H-31,'#ffd84a',6);text(b,8,H-23,'#fff',5,'left',null);if(c)text(c,8,H-15,'#9fdcff',5,'left',null);}
function pickOpt(j){const k=DKEYS[j];if(G.appuis<DEFS[k].cost){SFX.block&&SFX.block();G.opt=j;return;}
 if(lastPtr==='mouse'||G.opt===j){build(G.sel,k);G.sel=-1;G.opt=-1;}else{G.opt=j;SFX.blip();}}
function toggleMute(){muted=!muted;if(BUS&&BUS.master)BUS.master.gain.value=muted?0:.9;}
function drawPause(){X.fillStyle='rgba(0,0,20,.6)';X.fillRect(0,0,W,H);panel(W/2-70,50,140,104);text('PAUSE',W/2,58,'#ffd84a',10,'center');
 button('p_go',W/2-55,78,110,18,'CONTINUER',()=>{paused=false;},{kb:1});
 button('p_re',W/2-55,100,110,18,'RECOMMENCER',()=>{startMap(G.mi);},{kb:1});
 button('p_q',W/2-55,122,110,18,'QUITTER (CARTES)',()=>{state='maps';paused=false;menuSel=0;playSong('select');},{kb:1});}

// ---------- ÉCRANS ----------
function skyline(t){// fond titre dessiné : coucher de soleil sur Québec en hiver
 const g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a1a5a');g.addColorStop(.45,'#c8487a');g.addColorStop(.7,'#ff9a4a');g.addColorStop(1,'#ffd27a');X.fillStyle=g;X.fillRect(0,0,W,H);
 X.fillStyle='#ffe8a0';X.beginPath();X.arc(110,120,22,0,7);X.fill();
 X.fillStyle='rgba(255,200,230,.35)';for(let i=0;i<5;i++)X.fillRect((i*97+t*4)%(W+80)-80,30+i*14,80,3);
 // falaise + château
 X.fillStyle='#2a1a3a';X.beginPath();X.moveTo(180,H);X.lineTo(200,128);X.lineTo(384,118);X.lineTo(384,H);X.fill();
 X.fillStyle='#3a2448';const cx=280;X.fillRect(cx-40,92,80,36);X.fillRect(cx-12,70,24,30);[[cx-40,84,10],[cx+30,84,10],[cx-12,62,24],[cx-26,88,8],[cx+18,88,8]].forEach(([x,y,w])=>{X.beginPath();X.moveTo(x-2,y+10);X.lineTo(x+w/2,y-10);X.lineTo(x+w+2,y+10);X.fill();X.fillRect(x,y+8,w,20);});
 X.fillStyle='#ffd870';for(let i=0;i<9;i++)for(let j=0;j<3;j++)if((i*7+j*3)%4)X.fillRect(cx-36+i*9,98+j*9,2,3);
 // ville basse
 X.fillStyle='#1e1230';for(let i=0;i<20;i++){const h=10+((i*37)%18);X.fillRect(i*12,150-h,11,h+10);}
 // remparts enneigés
 X.fillStyle='#4a3a5a';X.fillRect(0,150,W,18);X.fillStyle='#fff';X.fillRect(0,148,W,3);for(let i=0;i<W;i+=10){X.fillStyle='#4a3a5a';X.fillRect(i,144,6,6);X.fillStyle='#fff';X.fillRect(i,143,6,2);}
 X.fillStyle='#e8eef6';X.fillRect(0,166,W,50);X.fillStyle='#d0d8e4';for(let i=0;i<W;i+=7)X.fillRect(i,170+(i*13%30),3,1);
 // rails du chantier
 X.fillStyle='#6a4a2a';for(let i=0;i<W;i+=6)X.fillRect(i,196,2,9);X.fillStyle='#9aa0aa';X.fillRect(0,197,W,1);X.fillRect(0,203,W,1);}
function snowOverlay(dt){for(const p of WEATHER){p.y+=p.v*dt*.5;if(p.y>H){p.y=-2;p.x=Math.random()*W;}X.fillStyle='rgba(255,255,255,.8)';X.fillRect(p.x|0,p.y|0,p.s,p.s);}}
function logo(y){const s='LA TRIBU';X.font='bold 34px monospace';X.textAlign='center';X.textBaseline='top';
 for(const[dx,dy,c]of[[2,3,'#120a18'],[1,2,'#120a18'],[-1,0,'#120a18'],[1,0,'#120a18'],[0,-1,'#120a18'],[0,1,'#7a1a10']]){X.fillStyle=c;X.fillText(s,W/2+dx,y+dy);}
 const g=X.createLinearGradient(0,y,0,y+30);g.addColorStop(0,'#fff6a0');g.addColorStop(.5,'#ffb21a');g.addColorStop(1,'#ff5a1a');X.fillStyle=g;X.fillText(s,W/2,y);
 text('CONTRE LE TRAMWAY DU MAIRE',W/2,y+36,'#fff',9,'center');}
function drawTitle(dt){if(IMG.titlebg)X.drawImage(IMG.titlebg,0,0,W,H);else skyline(T);
 // La Tribu face au tram
 const line=['banlieue','petit','calc','deneige','shop'];line.forEach((k,i)=>spr(SPR[k][(T*3+i|0)%2===0?0:2],40+i*24,200,1,1.5));spr(SPR.plow[(T*3|0)%2],176,201,1,1.3);
 const tx=W-60+Math.sin(T*.8)*6;spr(SPR.tram[0],tx,203,-1,1.4);spr(SPR.mayor[(T*4|0)%2],tx+6,170,-1,1.4);
 snowOverlay(dt);logo(20);
 button('t_play',W/2-50,96,100,18,'JOUER',()=>{introPage=0;state='intro';SFX.confirm();},{kb:1});
 button('t_help',W/2-50,118,100,18,'COMMENT JOUER',()=>{state='help';SFX.blip();},{kb:1});
 text('Satire fictive · personnages inventés',W/2,H-10,'rgba(255,255,255,.7)',5,'center');}
const INTRO=[
 {img:'intro1',cap:"Québec, de nos jours. Le Maire Tramway dévoile son grand projet : « Un tramway pour tout le monde ! Coût : 3,30 G$... à peu près. »"},
 {img:'intro2',cap:"Mais les citoyens de La Tribu ont d'autres plans. Pétitions, calculatrices, déneigeuses et bouchons de circulation : la résistance s'organise !"}];
function drawIntroPanel(i){const p=INTRO[i];
 if(IMG[p.img]){X.drawImage(IMG[p.img],8,8,W-16,(W-16)*9/16);}
 else if(i===0){// salle du conseil
  X.fillStyle='#5a2a2a';X.fillRect(8,8,W-16,160);X.fillStyle='#7a3a32';for(let k=0;k<6;k++)X.fillRect(20+k*62,8,14,160);X.fillStyle='#3a1a1a';X.fillRect(8,140,W-16,28);
  flag(26,20,2);for(let k=0;k<4;k++)spr(SPR.consult[(T*4+k|0)%2],170+k*30,136,-1,2.2);
  X.fillStyle='#6a4a2a';X.fillRect(270,60,4,100);X.fillRect(330,60,4,100);X.fillStyle='#f4f0e0';X.fillRect(250,40,104,64);X.strokeStyle='#9ab';for(let k=0;k<10;k++){X.beginPath();X.moveTo(250+k*11,40);X.lineTo(250+k*11,104);X.stroke();}
  spr(SPR.tram[0],302,96,1,1.3);spr(SPR.mayor[(T*3|0)%2],110,166,1,4.2);
  for(let k=0;k<30;k++){X.fillStyle=['#ffd84a','#f55','#5af','#5f8'][k%4];X.fillRect((k*53+T*20*(k%3+1))%(W-20)+10,(k*31+T*30)%150+10,2,3);}}
 else{// rue enneigée
  skyline(T*.3);X.fillStyle='rgba(0,0,0,.15)';X.fillRect(8,8,W-16,160);spr(SPR.plow[0],300,166,-1,2.2);spr(SPR.carR[0],350,166,-1,1.6);
  ['banlieue','petit','calc','deneige','shop'].forEach((k,j)=>spr(SPR[k][0],40+j*48,168,1,3));
  [[16,166],[250,168],[220,168]].forEach(([a,b])=>spr(SPR.cone,a,b,1,2));snowOverlay(1/60);}
 X.strokeStyle='#120a18';X.lineWidth=3;X.strokeRect(8,8,W-16,160);X.strokeStyle='#fff';X.lineWidth=1;X.strokeRect(8,8,W-16,160);
 panel(8,172,W-16,38,{c1:'#f8f0d0',c2:'#e8d8a8',bd:'#120a18'});X.save();wrapText(p.cap,16,178,W-32,'#1a1020',7,9);X.restore();}
function wrapDark(){}
function drawIntro(){X.fillStyle='#120a18';X.fillRect(0,0,W,H);drawIntroPanel(introPage);
 text((introPage+1)+'/'+INTRO.length,W-14,199,'#555',6,'right',null);
 BTN.push({id:'i_next',x:0,y:0,w:W,h:H,act:introNext});button('i_skip',W-58,12,50,13,'PASSER ▶▶',()=>{state='maps';menuSel=0;playSong('select');},{size:6});}
function introNext(){SFX.blip();introPage++;if(introPage>=INTRO.length){state='maps';menuSel=0;playSong('select');}}
function drawHelp(){skyline(T);X.fillStyle='rgba(10,8,30,.82)';X.fillRect(0,0,W,H);text('COMMENT JOUER',W/2,8,'#ffd84a',10,'center');
 const L=["Le chantier du tramway avance sur la rue vers l'hôtel de ville. Arrête-le !","Touche un emplacement « + » pour y placer un citoyen de La Tribu.","Chaque ouvrier qui passe fait perdre de la PATIENCE (cœur). À zéro : les rails sont posés.","Tes APPUIS CITOYENS servent à recruter et améliorer. Chaque ennemi arrêté en rapporte.","Lance la vague suivante plus tôt pour gagner des appuis bonus."];
 let y=26;L.forEach(s=>{y=wrapText('· '+s,14,y,W-28,'#fff',6,8)+1;});y+=3;
 DKEYS.forEach((k,i)=>{const D=DEFS[k],im=k==='car'?SPR.carR[0]:k==='plow'?SPR.plow[0]:SPR[D.spr][0];spr(im,24,y+17,1,Math.min(1,18/im.height,22/im.width));text(D.name+' ('+D.cost+')',40,y+3,'#ffd84a',6);text(D.desc,40,y+11,'#ddd',5,'left',null);y+=19;});
 text('Clavier : ←→ emplacement · 1-5 recruter · U améliorer · V vendre · N vague · F vitesse · P pause · M muet',W/2,H-11,'#9fdcff',5,'center',null);
 button('h_back',8,H-30,60,14,'◀ RETOUR',()=>{state='title';menuSel=0;},{kb:1,size:6});}
function drawMaps(){skyline(T);X.fillStyle='rgba(10,8,30,.7)';X.fillRect(0,0,W,H);text('CHOISIS TON QUARTIER',W/2,10,'#ffd84a',10,'center');
 MAPS.forEach((m,i)=>{const x=12+i*124,y=34,lock=!unlocked(i);button('m'+i,x,y,112,128,'',()=>{if(lock){SFX.block&&SFX.block();return;}SFX.confirm();startMap(i);},{kb:1,dis:lock});
  X.drawImage(mapCan(i),x+4,y+4,104,58.5);if(lock){X.fillStyle='rgba(0,0,0,.65)';X.fillRect(x+4,y+4,104,58.5);text('VERROUILLÉ',x+56,y+28,'#ccc',7,'center');}
  text((i+1)+'. '+m.name,x+56,y+68,'#fff',7,'center');wrapText(m.sub,x+8,y+80,96,'#ffd84a',5,7);text(m.waves.length+' vagues',x+56,y+100,'#9fdcff',6,'center');
  for(let s=0;s<3;s++)text('★',x+44+s*12,y+110,s<SAVE.stars[i]?'#ffd84a':'#555',9,'center');});
 button('mp_back',8,H-22,60,14,'◀ TITRE',()=>{state='title';menuSel=0;playSong('title');},{kb:1,size:6});}
function drawEnd(){drawPlay(0);X.fillStyle='rgba(0,0,20,.55)';X.fillRect(0,0,W,H);const win=state==='win';
 panel(W/2-120,36,240,132,win?{}:{c1:'#5a1a1a',c2:'#2a0a0a',bd:'#ff6a4a'});
 if(win){text(G.m.name+' TIENT LE COUP !',W/2,44,'#ffd84a',9,'center');for(let s=0;s<3;s++)text('★',W/2-18+s*18,58,s<G.stars?'#ffd84a':'#555',14,'center');}
 else{text('LES RAILS SONT POSÉS...',W/2,44,'#ff8a6a',9,'center');text("Le chantier a atteint l'hôtel de ville.",W/2,60,'#fff',6,'center');}
 text('COÛT DU PROJET : '+fmtG(G.cost),W/2,80,'#ff6a4a',8,'center');text('(budget annoncé : '+fmtG(BUDGET0)+')',W/2,91,'#ccc',6,'center');
 text('Chantiers arrêtés : '+G.kills+'   ·   Patience : '+G.patience+'/'+PATIENCE0,W/2,103,'#fff',6,'center');
 if(win&&G.mi<2)button('e_next',W/2-104,128,100,18,'QUARTIER SUIVANT',()=>{startMap(G.mi+1);},{kb:1,size:6});
 else button('e_retry',W/2-104,128,100,18,'RÉESSAYER',()=>{startMap(G.mi);},{kb:1});
 button('e_maps',W/2+4,128,100,18,'QUARTIERS',()=>{state='maps';menuSel=0;playSong('select');},{kb:1});}
function drawEnding(){skyline(T);snowOverlay(1/60);spr(SPR.tram[0],270,200,-1,1.6);spr(SPR.mayor[0],276,164,-1,1.6);
 X.fillStyle='rgba(60,60,60,.6)';for(let k=0;k<6;k++){X.beginPath();X.arc(250+k*6+Math.sin(T*2+k)*3,150-k*9-(T*10%9),6+k,0,7);X.fill();}
 ['banlieue','petit','calc','deneige','shop'].forEach((k,i)=>spr(SPR[k][(T*6+i|0)%2?0:1],40+i*26,200-Math.abs(Math.sin(T*6+i))*4,1,1.6));
 panel(20,14,W-40,74);text('VICTOIRE DE LA TRIBU !',W/2,20,'#ffd84a',11,'center');
 let y=wrapText("Le tramway est tombé en panne avant même son inauguration. Le Maire Tramway annonce, ému... une nouvelle étude de faisabilité de 2 G$.",30,38,W-60,'#fff',6,9);
 text('COÛT FINAL DU PROJET : '+fmtG(G.cost),W/2,y+4,'#ff6a4a',8,'center');text('Merci d\'avoir défendu Québec !',W/2,y+17,'#9fdcff',6,'center');
 button('end_t',W/2-50,H-24,100,16,'RETOUR AU TITRE',()=>{state='title';menuSel=0;playSong('title');},{kb:1,size:6});}

// ---------- ENTRÉES ----------
function toLogical(e){const r=C.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];}
function hitBtn(x,y){for(let i=BTN.length-1;i>=0;i--){const b=BTN[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b;}return null;}
C.addEventListener('pointerdown',e=>{audio();e.preventDefault();lastPtr=e.pointerType||'mouse';if(TOUCHDEV&&FSAPI)goFS();const[x,y]=toLogical(e);tap(x,y);});
C.addEventListener('pointermove',e=>{const[x,y]=toLogical(e);hover=hitBtn(x,y);});
function tap(x,y){const b=hitBtn(x,y);
 if(state==='play'&&!paused){if(b){if(!b.dis||b.id==='up')b.act();return;}
  // emplacement touché ?
  const i=G.m.pads.findIndex(([a,c])=>Math.hypot(a-x,(c-y)*1.4)<12);if(i>=0&&i!==G.sel){G.sel=i;G.opt=-1;SFX.blip();return;}G.sel=-1;G.opt=-1;return;}
 if(b&&!b.dis)b.act();else if(b&&b.dis&&b.act&&state==='maps')b.act();}
function cyclePad(d){const n=G.m.pads.length;G.sel=G.sel<0?0:(G.sel+d+n)%n;G.opt=-1;SFX.blip();}
function act(k){// actions communes clavier + manette
 if(state==='play'&&!paused){
  if(k==='left')cyclePad(-1);else if(k==='right')cyclePad(1);
  else if(k==='up'||k==='down'){if(G.sel>=0&&!G.towers[G.sel]){G.opt=((G.opt<0?0:G.opt+(k==='down'?1:-1))+5)%5;}}
  else if(k==='ok'){if(G.sel<0)cyclePad(1);else if(G.towers[G.sel])upgrade(G.sel);else if(G.opt>=0){const kk=DKEYS[G.opt];if(build(G.sel,kk)){G.sel=-1;G.opt=-1;}}else G.opt=0;}
  else if(k==='back'){G.sel=-1;G.opt=-1;}
  else if(/^b[0-4]$/.test(k)){if(G.sel>=0&&!G.towers[G.sel]&&build(G.sel,DKEYS[+k[1]])){G.sel=-1;G.opt=-1;}}
  else if(k==='up1'){if(G.sel>=0)upgrade(G.sel);}else if(k==='sell'){if(G.sel>=0&&sell(G.sel))G.sel=-1;}
  else if(k==='wave')nextWave();else if(k==='speed')speed=speed===2?1:2;else if(k==='pause'){paused=true;menuSel=0;}
  return;}
 if(state==='play'&&paused&&k==='pause'){paused=false;return;}
 const nav=BTN.filter(b=>b.nav);if(!nav.length){if(k==='ok'&&state==='intro')introNext();return;}
 if(k==='left'||k==='up'){menuSel=(menuSel-1+nav.length)%nav.length;SFX.blip();}
 else if(k==='right'||k==='down'){menuSel=(menuSel+1)%nav.length;SFX.blip();}
 else if(k==='ok'){if(state==='intro')introNext();else{const b=nav[menuSel%nav.length];if(b)b.act();}}
 else if(k==='back'&&state!=='title'){state='title';menuSel=0;playSong('title');}}
const KEYS={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',Enter:'ok',Space:'ok',Escape:'back',Digit1:'b0',Digit2:'b1',Digit3:'b2',Digit4:'b3',Digit5:'b4',KeyU:'up1',KeyV:'sell',Backspace:'sell',KeyN:'wave',KeyF:'speed',KeyP:'pause'};
addEventListener('keydown',e=>{audio();if(e.code==='KeyM'){toggleMute();return;}const k=KEYS[e.code];if(!k||e.repeat)return;e.preventDefault();lastPtr='key';act(k);});
// manette : croix = emplacements/choix, A = valider, B = annuler, X = vague, Y = vitesse, Start = pause
let padPrev={};function pollPad(){const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g):null;if(!gp)return;const B=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed),ax=gp.axes||[];
 const st={left:B(14)||ax[0]<-.6,right:B(15)||ax[0]>.6,up:B(12)||ax[1]<-.6,down:B(13)||ax[1]>.6,ok:B(0),back:B(1),wave:B(2),speed:B(3),pause:B(9),sell:B(8)};
 for(const k in st){if(st[k]&&!padPrev[k]){audio();lastPtr='pad';act(k);}}padPrev=st;}

// ---------- BOUCLE PRINCIPALE ----------
let last=performance.now(),acc=0;const STEP=1/60;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;try{tick(dt);}catch(err){console.error(err);}}
function tick(dt){T+=dt;pollPad();if(state==='play'&&!paused){acc+=dt*speed;let n=0;while(acc>=STEP&&n<8){update(STEP);acc-=STEP;n++;}if(n>=8)acc=0;}
 BTN=[];X.setTransform(2,0,0,2,0,0);X.imageSmoothingEnabled=false;X.clearRect(0,0,W,H);
 if(state==='title')drawTitle(dt);else if(state==='intro')drawIntro();else if(state==='help')drawHelp();else if(state==='maps')drawMaps();
 else if(state==='play')drawPlay(dt);else if(state==='win'||state==='lose')drawEnd();else if(state==='ending')drawEnding();}
requestAnimationFrame(frame);playSong('title');
// API de test (bot Playwright) : simulation accélérée sans rendu
window.__game={get G(){return G;},get state(){return state;},set state(v){state=v;},MAPS,DEFS,DKEYS,EN,startMap,build,upgrade,sell,nextWave,canCall,distPath,
 optPos,sim(frames){for(let i=0;i<frames&&state==='play';i++)update(STEP);return state;},tap,act,
 render(){BTN=[];X.setTransform(2,0,0,2,0,0);tick(0);}};
