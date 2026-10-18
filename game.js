'use strict';
// ===== LA TRIBU : tower defense satirique (personnages fictifs) =====
// Le Maire Tramway veut poser ses rails jusqu'à l'hôtel de ville. Les citoyens de La Tribu bloquent le chantier.
const C=document.getElementById('c'),X=C.getContext('2d');
const W=384,H=216,HUD=15;
// le canevas est dessiné à la résolution réelle de l'écran (taille CSS x densité), pas en 768x432 agrandi :
// le texte reste net à toutes les tailles; les sprites restent pixelisés (imageSmoothing désactivé).
let RS=2;
const TOUCHDEV=('ontouchstart' in window)||navigator.maxTouchPoints>0;
function fit(){const vw=innerWidth,vh=innerHeight-(TOUCHDEV?0:18),s=Math.min(vw/W,vh/H),cw=Math.floor(W*s),ch=Math.floor(H*s);C.style.width=cw+'px';C.style.height=ch+'px';
 const dpr=window.devicePixelRatio||1;RS=Math.max(2,Math.min(cw*dpr,2560)/W);const bw=Math.round(W*RS),bh=Math.round(H*RS);RS=bw/W;if(C.width!==bw||C.height!==bh){C.width=bw;C.height=bh;}X.setTransform(RS,0,0,RS,0,0);X.imageSmoothingEnabled=false;}
addEventListener('resize',fit);fit();
// plein écran sur mobile au premier toucher
const FSAPI=!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);
function goFS(){const d=document.documentElement,rq=d.requestFullscreen||d.webkitRequestFullscreen;if(!rq||document.fullscreenElement||document.webkitFullscreenElement)return;try{const p=rq.call(d,{navigationUI:'hide'});if(p&&p.then)p.then(()=>{try{const q=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');if(q&&q.catch)q.catch(()=>{});}catch(e){}}).catch(()=>{});}catch(e){}}
if(TOUCHDEV){document.documentElement.classList.add('touch');document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>setTimeout(fit,120)));}

// ---------- images facultatives (illustrations générées) ----------
// illustrations (décors de True North Dragons réutilisés) + polices pixel
const IMG={};['titlebg','intro1'].forEach(k=>{const im=new Image();im.onload=()=>{IMG[k]=im;};im.src='assets/'+k+'.jpg';});
const FONTS_OK=document.fonts?Promise.all(['16px "Jersey 10"','16px "Press Start 2P"'].map(f=>document.fonts.load(f))).catch(()=>{}):Promise.resolve();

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
 lobby:{name:'LOBBYISTE',hp:55,spd:24,rew:14,leak:1,cost:.1,aura:1},
 foreuse:{name:'FOREUSE',hp:300,spd:10,rew:40,leak:2,armor:.2,heavy:1,cost:.3,burrow:1},
 tram:{name:"LE MAIRE TRAMWAY",hp:4500,spd:6,rew:400,leak:99,armor:.3,heavy:1,crush:1,boss:1,ribbon:1,cost:3}};
const HPMUL=[2,1.95,2.25,1.95,1.45,1.55];// mode Normal
// modes de difficulté : PV des ennemis, appuis de départ, patience, délai entre les vagues
const DIFF=[{name:'FACILE',hp:.6,ap:1.4,pat:30,auto:1.4,spd:1,col:'#5fd068',desc:'Pour découvrir : chantier lent, beaucoup de patience.'},{name:'NORMAL',hp:1,ap:1,pat:20,auto:1,spd:1,col:'#ffd84a',desc:'Le défi prévu.'},{name:'DIFFICILE',hp:1.06,ap:1.05,pat:18,auto:.85,spd:1.03,rew:.9,pcd:1.15,col:'#ff5a3a',desc:'Chantier blindé et pressé. Bonne chance !'}];
const BUDGET0=3.3,PATIENCE0=20;

// ---------- ÉTAT ----------
let state='title',G=null,T=0,menuSel=0,introPage=0,paused=false,speed=1;
const MAPCAN=[];function mapCan(i){return MAPCAN[i]||(MAPCAN[i]=renderMap(MAPS[i]));}
let SAVE={done:[0,0,0],stars:[[0,0,0],[0,0,0],[0,0,0]],diff:1,scores:[],surv:[]};try{const s=JSON.parse(localStorage.laTribu||'null');if(s&&s.done)SAVE=s;}catch(e){}
// ancienne sauvegarde : une note par carte = mode Normal
SAVE.stars=(SAVE.stars||[]).map(v=>Array.isArray(v)?v:[0,v|0,0]);if(SAVE.diff==null)SAVE.diff=1;SAVE.scores=SAVE.scores||[];SAVE.surv=SAVE.surv||[];
function starsOf(i,d){return (SAVE.stars[i]||[0,0,0])[d]|0;}
let diffSel=SAVE.diff,modeSel=0;// mode : 0 campagne, 1 survie
function persist(){try{localStorage.laTribu=JSON.stringify(SAVE);}catch(e){}}
const unlocked=i=>i===0||SAVE.done[i-1];
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];function fmtDate(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(d||'');return m?(+m[3])+' '+MOIS[+m[2]-1]:String(d||'');}
function fmtG(v){return v.toFixed(2).replace('.',',')+' G$';}

function startMap(i,d=diffSel,surv=false){const m=MAPS[i],D=DIFF[d];
 G={mi:i,m,diff:d,D,surv,waves:surv?[]:m.waves,pat0:D.pat,wave:0,queue:[],enemies:[],towers:{},cars:[],shots:[],fx:[],appuis:Math.round(m.appuis*D.ap),patience:D.pat,cost:BUDGET0,costShown:BUDGET0,rail:m.routes.map(()=>0),rc:0,pw:[0,0,0],aim:-1,stormT:0,refT:0,holes:[],t:0,auto:30,sel:-1,opt:-1,kills:0,leaks:0,bossOn:null,spent:0,shake:0,leakLog:{},dmgLog:{}};
 state='play';paused=false;speed=1;playSong(surv?'lt_surv':m.song);setMusicIntensity(0);}
function waveTotal(){return G.surv?1e9:G.waves.length;}
// mode Survie : vagues sans fin, de plus en plus fournies ; boss toutes les 10 vagues
function genWave(n){const k=n+1,w=[];
 const pool=[['worker',0],['consult',1],['railman',2],['bur',3],['lobby',4],['mixer',5],['foreuse',7]].filter(p=>k>p[1]).map(p=>p[0]);
 const groups=1+Math.min(3,(k/4)|0);
 for(let g=0;g<groups;g++){const t=pool[(n*5+g*3+((n/3)|0))%pool.length],heavy=EN[t].heavy;const tank=t==='bur'?.55:t==='lobby'?.7:1;w.push([t,heavy?Math.min(10,1+((k/6)|0)):Math.round(Math.min(30,4+k*.7)*tank),heavy?Math.max(1.6,3.4-k*.04):Math.max(.35,1.2-k*.025),g*5]);}
 if(k%10===0)w.push([k%20===0?'tram':'railer',1,1,2]);return w;}
function canCall(){return state==='play'&&G.wave<waveTotal()&&G.queue.length===0;}
function nextWave(){if(!canCall())return false;if(G.surv&&G.waves.length<=G.wave)G.waves.push(genWave(G.wave));const w=G.waves[G.wave];
 // appel hâtif : bonus d'appuis
 if(G.wave>0&&G.auto>1){const b=Math.round(G.auto);G.appuis+=b;addTxt(W-70,H-30,'APPEL HÂTIF +'+b,'#7f7');}
 // achat local : chaque commerçant rapporte des appuis à chaque nouvelle vague
 if(G.wave>0){let inc=0;for(const k in G.towers){const tw=G.towers[k];if(tw.type==='shop')inc+=DEFS.shop.lv[tw.lv].inc;}if(inc){G.appuis+=inc;addTxt(70,HUD+12,'ACHAT LOCAL +'+inc,'#7f7');}}
 for(const[type,n,iv,delay] of w)for(let k=0;k<n;k++)G.queue.push({type,t:G.t+(delay||0)+k*iv});
 G.queue.sort((a,b)=>a.t-b.t);G.wave++;G.auto=0;G.armed=0;G.cost+=.07;
 if(w.some(g=>EN[g[0]].boss)){playSong('lt_boss');G.bossSong=1;setMusicIntensity(1);}else{if(G.bossSong){G.bossSong=0;playSong(G.surv?'lt_surv':G.m.song);}setMusicIntensity(Math.min(1,G.surv?G.wave/20:G.wave/waveTotal()));}
 SFX.go();SFX.klaxon&&SFX.klaxon();return true;}
function spawn(type){const d=EN[type],m=G.m,mul=(d.boss?(1+(G.D.hp-1)*.8)*(m.bossMul||1):(G.surv?1.3:HPMUL[G.mi])*G.D.hp)*(d.boss?(G.surv?1+G.wave*.05:1):1+G.wave*(G.surv?.06:.04));
 const ri=d.boss?0:(G.rc++)%m.routes.length,Rt=m.routes[ri];const rew=Math.round(d.rew*(1+(HPMUL[G.mi]-1)*.35)*(G.D.rew||1));const e={type,d,rew,ri,R:Rt,s:-6,off:d.heavy?0:(Math.random()*8-4),hp:d.hp*mul,max:d.hp*mul,slowT:0,slowK:1,dots:[],blk:null,flash:0,f:Math.random()*4,healT:2+Math.random()*2,burT:3+Math.random()*3,under:0,boostT:0,ribT:5,ph2:0,x:0,y:0,face:1};
 G.enemies.push(e);if(d.aura)SFX.lobby(e.x);if(d.boss){G.bossOn=e;announce(d.name+' ARRIVE !','#ff7a5a',2.4);SFX.siren();G.shake=.4;}return e;}

// ---------- TOURS ----------
function padXY(i){return G.m.pads[i];}
function totalSpent(tw){const D=DEFS[tw.type];let s=D.cost;for(let l=1;l<=tw.lv;l++)s+=D.lv[l].cost;return s;}
function build(pi,type){const D=DEFS[type];if(G.towers[pi]||G.appuis<D.cost)return false;const[x,y]=padXY(pi);
 const tw={type,lv:0,pi,x,y,cd:.3,face:1,kick:0};G.towers[pi]=tw;G.appuis-=D.cost;
 if(type==='car'){const q=distAll(G.m,x,y),r=G.m.routes[q.ri];tw.ri=q.ri;tw.s0=Math.max(30,Math.min(r.len-20,q.s));tw.slots=[];}
 SFX.build(x);puff(x,y,'#fff',8);return true;}
function upgrade(pi){const tw=G.towers[pi];if(!tw)return false;const D=DEFS[tw.type],nx=D.lv[tw.lv+1];if(!nx||G.appuis<nx.cost)return false;G.appuis-=nx.cost;tw.lv++;SFX.upgrade();addTxt(tw.x,tw.y-20,'NIVEAU '+(tw.lv+1),'#ffd84a');return true;}
function sell(pi){const tw=G.towers[pi];if(!tw)return false;const r=Math.round(totalSpent(tw)*.6);G.appuis+=r;G.cars=G.cars.filter(c=>c.tw!==tw);delete G.towers[pi];SFX.sell(tw.x);addTxt(tw.x,tw.y-14,'+'+r,'#7f7');return true;}
const CARSPR=['carR','carB','carW','carY'];
function towerUpdate(tw,dt){const D=DEFS[tw.type],L=D.lv[tw.lv];tw.kick=Math.max(0,tw.kick-dt*4);
 if(tw.type==='car'){// garde n autos sur la rue
  while(tw.slots.length<L.n)tw.slots.push({car:null,resp:0});
  tw.slots.forEach((sl,i)=>{if(sl.car&&sl.car.hp<=0){sl.car=null;sl.resp=L.resp;}if(!sl.car){sl.resp-=dt;if(sl.resp<=0){const s=tw.s0+(i-(L.n-1)/2)*11,q=posAt(G.m.routes[tw.ri],s);sl.car={tw,s,ri:tw.ri,sOn:{},x:q.x,y:q.y,dx:q.dx,dy:q.dy,hp:L.hp,max:L.hp,eng:[],spr:CARSPR[(tw.pi+i)%4],honkT:0,arrive:.4};G.cars.push(sl.car);SFX.honk&&SFX.honk(q.x);}}else sl.car.max=L.hp;});
  return;}
 tw.cd-=dt;if(tw.cd>0)return;
 const inR=G.enemies.filter(e=>e.hp>0&&e.s>0&&!e.under&&Math.hypot(e.x-tw.x,e.y-tw.y)<L.rng).sort((a,b)=>(a.R.len-a.s)-(b.R.len-b.s));if(!inR.length){tw.cd=.1;return;}
 const t=inR[0];tw.face=t.x>=tw.x?1:-1;tw.cd=L.rate;tw.kick=1;
 if(tw.type==='calc'){G.shots.push({k:'num',x:tw.x+tw.face*5,y:tw.y-12,t,dmg:L.dmg,spd:170,ch:'$0123456789%'[(Math.random()*12)|0]});SFX.calc(tw.x);}
 else if(tw.type==='petit'){inR.slice(0,L.tg).forEach(e=>G.shots.push({k:'paper',x:tw.x,y:tw.y-12,t:e,dot:L.dot,dur:L.dur,spd:110}));SFX.paper&&SFX.paper(tw.x);}
 else if(tw.type==='shop'){const lead=Math.min(18,t.d.spd*.7);const q=posAt(t.R,t.s+lead);G.shots.push({k:'pie',x0:tw.x,y0:tw.y-12,tx:q.x,ty:q.y,u:0,dur:.65,dmg:L.dmg,spl:L.spl});SFX.throwW&&SFX.throwW(tw.x);}
 else if(tw.type==='plow'){for(const e of inR){hurt(e,L.dmg,false,'plow');if(!e.d.heavy){e.s=Math.max(0,e.s-L.push/(1+(e.pushN||0)*.35));e.pushN=(e.pushN||0)+1;}/* le recul s'use : plus de blocage sans fin (fonctionnaires qui se soignent sous une déneigeuse) */const k=e.d.heavy?(1+L.slow)/2:L.slow;if(k<e.slowK||e.slowT<=0){e.slowK=k;}e.slowT=L.sdur;}
  G.fx.push({k:'ring',x:tw.x,y:tw.y-2,r:L.rng,t:.45,m:.45});SFX.snow(tw.x);}}
function hurt(e,dmg,armorFull=true,src='?'){if(e.hp<=0)return;const a=e.d.armor||0,v=Math.min(e.hp,dmg*(1-(armorFull?a:a/2)));e.hp-=v;G.dmgLog[src]=(G.dmgLog[src]||0)+v;if(dmg>=4)e.flash=.05;if(e.hp<=0)kill(e);}
function kill(e){G.appuis+=e.rew;G.kills++;addTxt(e.x,e.y-18,'+'+e.rew,'#7f7',.8);puff(e.x,e.y-6,e.d.heavy?'#ffcf5a':'#fff',e.d.heavy?10:4);
 if(G.fx.length<150){const arr=SPR[e.type]||SPR.worker;if(!e.d.heavy)G.fx.push({k:'ko',img:Array.isArray(arr)?arr[0]:arr,x:e.x,y:e.y,face:e.face,t:.55,m:.55});G.fx.push({k:'cloud',x:e.x,y:e.y,t:.4,m:.4,s:e.d.heavy?1.8:1});G.fx.push({k:'coin',x:e.x,y:e.y-10,t:.7,m:.7});}
 if(e.d.bill)addTxt(e.x,e.y-26,'FACTURE ANNULÉE','#9ff',1);
 if(e.type==='tram'){announce('LE TRAMWAY EST EN PANNE !','#ffd84a',2.4);G.shake=.6;SFX.ko&&SFX.ko();}else if(e.d.boss){announce('CHANTIER ARRÊTÉ !','#ffd84a',2);SFX.ko&&SFX.ko();}else SFX.crunch&&SFX.crunch(e.x);
 if(G.bossOn===e)G.bossOn=null;}

// ---------- ENNEMIS ----------
// position d'une auto sur le tracé d'un ennemi (null si elle n'y est pas)
function carS(c,ri){if(c.ri===ri)return c.s;if(!(ri in c.sOn)){const q=distPath(G.m.routes[ri],c.x,c.y);c.sOn[ri]=q.d<5?q.s:null;}return c.sOn[ri];}
function enemyUpdate(e,dt){const d=e.d,m=e.R;e.flash=Math.max(0,e.flash-dt);
 // découragement (pétition)
 for(const o of e.dots){const k=Math.min(dt,o.t);o.t-=dt;hurt(e,o.dps*k,false,'petit');}e.dots=e.dots.filter(o=>o.t>0);if(e.hp<=0)return;
 if(e.slowT>0){e.slowT-=dt;if(e.slowT<=0)e.slowK=1;}
 e.boostT=Math.max(0,e.boostT-dt);
 // lobbyiste : ses « contacts » font accélérer les voisins
 if(d.aura)for(const o of G.enemies)if(o!==e&&o.hp>0&&!o.d.boss&&Math.abs(o.x-e.x)<32&&Math.hypot(o.x-e.x,o.y-e.y)<32)o.boostT=.3;
 // foreuse : passe sous terre (intouchable) puis ressort
 if(d.burrow&&e.s>8){e.burT-=dt;if(e.burT<=0){e.under=!e.under;e.burT=e.under?2:5.5;puff(e.x,e.y,'#8a6a4a',8);if(e.under)SFX.burrow(e.x);else{SFX.emerge(e.x);G.shake=Math.max(G.shake,.12);}}}
 // fonctionnaire : coup d'étampe « APPROUVÉ » qui soigne les voisins
 if(d.heal){e.healT-=dt;if(e.healT<=0){e.healT=4;let n=0;for(const o of G.enemies)if(o!==e&&o.hp>0&&!o.d.boss&&Math.hypot(o.x-e.x,o.y-e.y)<34){o.hp=Math.min(o.max,o.hp+o.max*.1);n++;}if(n){addTxt(e.x,e.y-22,'APPROUVÉ !','#ff4a4a',.9);SFX.stamp&&SFX.stamp(e.x);}}}
 // consultant : la facture monte tant qu'il est là
 if(d.bill)G.cost+=.004*dt;
 // Maire Tramway : inauguration = renforts
 if(d.ribbon){e.ribT-=dt;if(e.ribT<=0){e.ribT=e.ph2?6:8;for(let k=0;k<2;k++){const c=spawn('consult');c.ri=e.ri;c.R=e.R;c.s=Math.max(0,e.s-12-k*8);}addTxt(e.x,e.y-40,'« INAUGURATION ! »','#ffd84a',1.4);SFX.coins&&SFX.coins(e.x);}
  if(!e.ph2&&e.hp<e.max*.5){e.ph2=1;announce('« ON NE RECULE PAS ! » LE MAIRE ACCÉLÈRE','#ffa05a',2.2);for(let k=0;k<3;k++){const c=spawn('bur');c.ri=e.ri;c.R=e.R;c.s=Math.max(0,e.s-10-k*10);}G.shake=.3;}}
 // blocage par les autos
 let car=null;if(!e.under)for(const c of G.cars){if(c.hp<=0||c.arrive>0)continue;const cs=carS(c,e.ri);if(cs!=null&&e.s>cs-7&&e.s<cs+2){if(d.crush){c.hp=0;addTxt(c.x,c.y-12,'ÉCRASÉE !','#f84',.9);puff(c.x,c.y,'#ccc',10);SFX.smash&&SFX.smash('crate',c.x);continue;}
   if(c.eng.includes(e)||c.eng.length<2){car=c;if(!c.eng.includes(e))c.eng.push(e);break;}}}
 e.blk=car;
 if(car){car.hp-=(d.heavy?14:7)*dt;if(car.hp<=0){car.eng=[];puff(car.x,car.y,'#aaa',8);}}
 else{let sp=d.spd*G.D.spd*e.slowK*(e.ph2?1.25:1);if(G.stormT>0)sp*=d.boss?.7:.4;if(G.refT>0)sp*=d.boss?.5:0;if(e.holeK)sp*=e.holeK;if(e.boostT>0)sp*=1.3;if(e.under)sp*=1.2;e.s+=sp*dt;e.f+=sp*dt*.18;}
 const q=posAt(m,e.s);e.x=q.x-q.dy*e.off;e.y=q.y+q.dx*e.off;if(Math.abs(q.dx)>.3)e.face=q.dx>0?1:-1;
 if(e.s>G.rail[e.ri])G.rail[e.ri]=Math.min(m.len,e.s);
 if(e.s>=m.len){// rendu à l'hôtel de ville
  e.hp=0;G.leaks++;(G.leakLog[G.wave]=G.leakLog[G.wave]||[]).push(e.type);G.patience-=d.leak;G.cost+=d.cost*3;G.shake=.25;addTxt(W-40,HUD+12,'-'+Math.min(d.leak,G.pat0)+' PATIENCE','#f55');SFX.leak();if(G.bossOn===e)G.bossOn=null;}}

// ---------- PROJECTILES ----------
function shotUpdate(s,dt){
 if(s.k==='pie'){s.u+=dt/s.dur;if(s.u>=1){s.done=1;let n=0;for(const e of G.enemies)if(e.hp>0&&!e.under&&Math.hypot(e.x-s.tx,e.y-s.ty)<s.spl){hurt(e,s.dmg,false,'shop');n++;}puff(s.tx,s.ty,'#c9893c',6);if(G.fx.length<150)G.fx.push({k:'cloud',x:s.tx,y:s.ty,t:.35,m:.35,s:1.3});SFX.splash&&SFX.splash(s.tx);}return;}
 const t=s.t;if(!t||t.hp<=0){s.done=1;return;}const dx=t.x-s.x,dy=t.y-8-s.y,dd=Math.hypot(dx,dy);
 if(dd<5){s.done=1;if(s.k==='num'){hurt(t,s.dmg,true,'calc');if(G.fx.length<150)G.fx.push({k:'spark',x:t.x+(Math.random()*6-3),y:t.y-12,t:.18,m:.18});}else{t.dots.push({dps:s.dot,t:s.dur});if(t.dots.length>3)t.dots.shift();}return;}
 s.x+=dx/dd*s.spd*dt;s.y+=dy/dd*s.spd*dt;}

// ---------- EFFETS ----------
function announce(s,col='#ffd84a',dur=1.8){G.ann={s,col,t:dur,m:dur};}
function addTxt(x,y,s,col,dur=1.1,size=7){G.fx.push({k:'txt',x,y,s,col,t:dur,m:dur,size});}
function puff(x,y,col,n){for(let i=0;i<n;i++)G.fx.push({k:'pt',x,y,vx:(Math.random()-.5)*60,vy:-Math.random()*50,t:.5,m:.5,col});}

// ---------- BOUCLE DE SIMULATION ----------
// ---------- POUVOIRS ----------
const POW=[{k:'storm',name:'GROSSE TEMPÊTE',key:'Q',cd:55,desc:'Tout le chantier gèle : vitesse -60 % pendant 5 s (et un peu de dégâts).'},
 {k:'ref',name:'RÉFÉRENDUM',key:'E',cd:70,desc:"Tout s'arrête 3 s pour voter, même l'arrivée des renforts."},
 {k:'hole',name:'NID-DE-POULE',key:'R',cd:32,desc:'Un trou dans la rue : dégâts et ralenti pendant 8 s. Choisis où le creuser.'}];
function powerReady(j){return state==='play'&&G.wave>0&&G.pw[j]<=0;}
// x,y facultatifs : sans cible (clavier, manette), le nid-de-poule se creuse devant le premier ennemi
function power(j,x,y){if(!powerReady(j)){SFX.block&&SFX.block();return false;}const P=POW[j];
 if(P.k==='hole'){let px=x,py=y;if(px==null){const lead=G.enemies.filter(e=>e.s>0).sort((a,b)=>(a.R.len-a.s)-(b.R.len-b.s))[0];const q=lead?posAt(lead.R,lead.s+24):posAt(G.m,G.m.len*.6);px=q.x;py=q.y;}
  const q=distAll(G.m,px,py);if(q.d>14){addTxt(px,py-8,'PAS SUR LA RUE !','#f88',.8,6);SFX.block&&SFX.block();return false;}const p=posAt(G.m.routes[q.ri],q.s);G.holes.push({x:p.x,y:p.y,t:8,m:8});puff(p.x,p.y,'#6a5a4a',12);G.shake=.2;SFX.pothole(p.x);addTxt(p.x,p.y-14,'NID-DE-POULE !','#ffd84a',1);}
 else if(P.k==='storm'){G.stormT=5;for(const e of G.enemies)if(!e.d.boss)hurt(e,8*HPMUL[G.mi],false,'storm');announce('GROSSE TEMPÊTE !','#cfeeff',1.6);G.shake=.3;SFX.storm();}
 else if(P.k==='ref'){G.refT=3;announce('RÉFÉRENDUM : TOUT LE MONDE VOTE !','#ffd84a',1.4);SFX.referendum();}
 G.pw[j]=P.cd*(G.D.pcd||1);G.aim=-1;(G.powLog=G.powLog||{})[P.k]=(G.powLog[P.k]||0)+1;return true;}
function powersUpdate(dt){if(G.ann)G.ann.t-=dt;for(let j=0;j<3;j++)G.pw[j]=Math.max(0,G.pw[j]-dt);G.stormT=Math.max(0,G.stormT-dt);
 if(G.refT>0){G.refT-=dt;for(const q of G.queue)q.t+=dt;if(G.armed)G.auto+=dt;}
 for(const e of G.enemies)e.holeK=0;
 for(const h of G.holes){h.t-=dt;for(const e of G.enemies)if(e.hp>0&&e.s>0&&!e.under&&Math.hypot(e.x-h.x,(e.y-h.y)*1.3)<14){hurt(e,(e.d.heavy?12:8)*HPMUL[G.mi]*dt,false,'hole');e.holeK=.5;}}
 G.holes=G.holes.filter(h=>h.t>0);}
function update(dt){if(state!=='play'||paused)return;G.t+=dt;powersUpdate(dt);
 if(!G.queue.length&&G.wave<waveTotal()){if(!G.armed){G.armed=1;G.auto=(G.wave===0?30:14)*G.D.auto;}G.auto-=dt;if(G.auto<=0)nextWave();}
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
// pointage local (meilleurs 10)
function scoreOf(win){const k=1+G.diff*.5;return Math.round(G.surv?(G.wave*150+G.kills*5)*k:(G.kills*5+G.patience*40+(win?500:0))*k);}
function recordScore(win){const d=new Date(),e={s:scoreOf(win),mode:G.surv?'SURVIE':'CAMPAGNE',map:G.m.name,diff:G.diff,w:G.wave,d:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 SAVE.scores.push(e);SAVE.scores.sort((a,b)=>b.s-a.s);SAVE.scores=SAVE.scores.slice(0,10);G.score=e.s;G.rank=SAVE.scores.indexOf(e);
 if(G.surv)SAVE.surv[G.mi]=Math.max(SAVE.surv[G.mi]|0,G.wave);persist();}
function endMap(win){state=win?'win':'lose';G.endT=0;menuSel=0;G.sel=-1;if(win||G.surv)recordScore(win);else G.score=0,G.rank=-1;
 if(win){const st=G.patience>=G.pat0*.9?3:G.patience>=G.pat0*.5?2:1;SAVE.done[G.mi]=1;SAVE.stars[G.mi]=SAVE.stars[G.mi]||[0,0,0];SAVE.stars[G.mi][G.diff]=Math.max(SAVE.stars[G.mi][G.diff]|0,st);G.stars=st;persist();const fin=G.mi===2||G.m.final;playSong(fin?'lt_win':'lt_clear');if(fin)state='ending';}
 else playSong('lt_over');
 if(G.rank===0)setTimeout(()=>SFX.record(),1300);}

// ---------- DESSIN : outils ----------
const ok=i=>i&&(i.width>0);
const FNT='"Jersey 10", "Press Start 2P", monospace',FNT_T='"Press Start 2P", monospace';
// texte lisible : taille minimale 6 (≈ 12 px CSS sur téléphone), graisse 600, contour arrondi + ombre portée,
// position alignée sur les pixels réels de l'écran. sh=null : contour fin automatique (aucun si le texte est foncé).
const TMIN=6;
function isDarkCol(c){const m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c);if(!m)return false;let h=m[1];if(h.length===3)h=[...h].map(q=>q+q).join('');const n=parseInt(h,16);return(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))<90;}
// Jersey 10 (pixel, gras, chiffres et accents bien distincts) : son œil est plus petit, d'où le facteur 1,45
function setFont(size,font=FNT){const t=font===FNT_T,px=t?Math.max(size,5)+1:(Math.max(size,TMIN)+1.5)*1.45;X.font=`400 ${px}px ${font}`;if('wordSpacing' in X)X.wordSpacing='0px';if('letterSpacing' in X)X.letterSpacing=t?'0px':'0.35px';return t?px:px/1.45;}
function tw_(s,size,font){setFont(size,font);return X.measureText(String(s)).width;}
const SYMS=/([▶◀▲♪←→]+)/;
function text(s,x,y,col='#fff',size=7,align='left',sh='#1a1020',font=FNT){s=String(s);
 if(font===FNT&&SYMS.test(s)){const parts=s.split(SYMS).filter(Boolean),z=Math.max(size,TMIN),ws=parts.map(q=>SYMS.test(q)?tw_(q,z-2.5,FNT_T):tw_(q,z));let tot=ws.reduce((a,b)=>a+b,0),xx=align==='center'?x-tot/2:align==='right'?x-tot:x;
  parts.forEach((q,i)=>{if(SYMS.test(q))text(q,xx,y+.457*(z+1)-(z-1.5)/2+.5,col,z-2.5,'left',sh,FNT_T);else text(q,xx,y,col,size,'left',sh);xx+=ws[i];});return;}const px=setFont(size,font);X.textAlign=align;X.textBaseline='top';
 if(font!==FNT_T){const z=Math.max(size,TMIN);y+=.457*(z+1)-.697*(z+1.5);}// Jersey 10 : mêmes centres verticaux que l'ancienne police
 x=Math.round(x*RS)/RS;y=Math.round(y*RS)/RS;let o=sh,lw=Math.min(2.2,1.1+px*.07);if(o===null){o=isDarkCol(col)?null:'#120a18';lw*=.72;}
 if(o){X.lineJoin='round';X.miterLimit=2;X.strokeStyle=o;X.fillStyle=o;X.lineWidth=lw;X.strokeText(s,x+.35,y+.8);X.fillText(s,x+.35,y+.8);X.strokeText(s,x,y);}
 X.fillStyle=col;X.fillText(s,x,y);}
// Press Start 2P dessine les capitales accentuées comme des minuscules (É → é) : on écrit la lettre de base
// et on dessine l'accent nous-mêmes sur la grille 8x8 de la police (aigu, grave, circonflexe, tréma, cédille).
const ACC={'\u0301':[[3,-3,2,1],[2,-2,2,1]],'\u0300':[[2,-3,2,1],[3,-2,2,1]],'\u0302':[[2,-3,3,1],[1,-2,1,1],[5,-2,1,1]],'\u0308':[[1,-2,2,1],[4,-2,2,1]],'\u0327':[[3,7,2,1],[1,8,3,1]]};
function capsText(s,x,y,col,size,align,sh){const chars=[...s].map(c=>{const d=c.normalize('NFD');return /[A-Z]/.test(d[0])&&d.length>1?{b:d[0],m:[...d.slice(1)]}:{b:c,m:[]};});
 const base=chars.map(c=>c.b).join('');text(base,x,y,col,size,align,sh,FNT_T);
 const px=setFont(size,FNT_T),u=px/8,cw=X.measureText('E').width,tot=X.measureText(base).width;let x0=align==='center'?x-tot/2:align==='right'?x-tot:x;
 X.textBaseline='top';const top=Math.round(y*RS)/RS-X.measureText('E').actualBoundingBoxAscent;
 chars.forEach((c,i)=>{for(const m of c.m){const R=ACC[m];if(!R)continue;const cx=x0+i*cw;
  if(sh){X.fillStyle=sh;for(const[a,b,w,h]of R)X.fillRect(cx+a*u-u*.6,top+b*u-u*.6,w*u+u*1.2,h*u+u*1.2);for(const[a,b,w,h]of R)X.fillRect(cx+a*u+.35,top+b*u+.8,w*u,h*u);}
  X.fillStyle=col;for(const[a,b,w,h]of R)X.fillRect(cx+a*u,top+b*u,w*u,h*u);}});}
function title(s,x,y,col,size=8,align='center'){if(/[À-ÖØ-Þ]/.test(s))return capsText(s,x,y,col,size-1,align,'#1a1020');text(s,x,y,col,size-1,align,'#1a1020',FNT_T);}
function wrapText(s,x,y,maxW,col,size,lh,sh='#1a1020'){const words=s.split(' ');let line='',yy=y;for(const w of words){const t=line?line+' '+w:w;if(tw_(t,size)>maxW&&line){text(line,x,yy,col,size,'left',sh);line=w;yy+=lh;}else line=t;}if(line)text(line,x,yy,col,size,'left',sh);return yy+lh;}
// texte qui rétrécit (jamais sous la taille minimale) pour tenir dans une largeur
function fitText(s,x,y,maxW,col,size,align='left',sh){let z=size;while(z>TMIN&&tw_(s,z)>maxW)z-=.5;text(s,x,y,col,z,align,sh);}
function rr(x,y,w,h,r){X.beginPath();if(X.roundRect)X.roundRect(x,y,w,h,r);else X.rect(x,y,w,h);}
function panel(x,y,w,h,o={}){X.save();rr(x-1,y-1,w+2,h+2,3.5);X.fillStyle='#120a18';X.fill();const g=X.createLinearGradient(0,y,0,y+h);g.addColorStop(0,o.c1||'#34479a');g.addColorStop(1,o.c2||'#101640');X.globalAlpha=o.a??.95;rr(x,y,w,h,3);X.fillStyle=g;X.fill();X.globalAlpha=1;
 X.strokeStyle=o.bd||'#ffd84a';X.lineWidth=1;rr(x+.5,y+.5,w-1,h-1,2.5);X.stroke();X.strokeStyle='rgba(255,255,255,.18)';X.lineWidth=.5;rr(x+1.75,y+1.75,w-3.5,h-3.5,2);X.stroke();
 X.fillStyle='rgba(255,255,255,.12)';X.fillRect(x+2,y+2,w-4,Math.min(h*.4,7));X.fillStyle='rgba(0,0,0,.2)';X.fillRect(x+2,y+h-3,w-4,1);
 if(w>40&&h>14&&o.studs!==false){X.fillStyle=o.bd||'#ffd84a';[[x+2.5,y+2.5],[x+w-4,y+2.5],[x+2.5,y+h-4],[x+w-4,y+h-4]].forEach(([a,b])=>X.fillRect(a,b,1.5,1.5));}X.restore();}
function spr(img,x,y,face=1,sc=1,white=0,alpha=1,rot=0){if(!ok(img))return;const r=img.r||1;X.save();X.globalAlpha=alpha;X.translate(Math.round(x*2)/2,Math.round(y*2)/2);if(rot)X.rotate(rot);if(face<0)X.scale(-1,1);
 const w=img.width*sc/r,h=img.height*sc/r,a=Math.round(-w)/2,b=-h;X.drawImage(img,a,b,w,h);
 // touché : flash blanc partiel
 if(white){X.globalAlpha=alpha*.4;X.drawImage(whiteOf(img),a,b,w,h);}X.restore();}
// images des citoyens (pour les menus et écrans)
function iconOf(k,lv=0,f=0){if(k==='plow')return SPR.plow[lv][f%2];if(k==='car')return SPR.carR[f%2];const a=SPR[k];if(a&&a[lv]&&a[lv].idle)return a[lv].idle[f%2];return (SPR[k+'_idle']||SPR[k]||SPR.worker)[f%2];}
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
// rails posés par le chantier (traverses de bois + rails d'acier)
// rails posés par le chantier (traverses de bois + rails d'acier), un tracé à la fois
function drawRails(){G.m.routes.forEach((m,ri)=>{const L=G.rail[ri];if(L<=0)return;for(let s=0;s<L;s+=3.5){const q=posAt(m,s);X.save();X.translate(q.x,q.y);X.rotate(Math.atan2(q.dy,q.dx));X.fillStyle='#3a2414';X.fillRect(-1.25,-5.25,2.5,10.5);X.fillStyle='#7a4e2a';X.fillRect(-1,-5,2,10);X.fillStyle='#9a6a3a';X.fillRect(-1,-5,.5,10);X.restore();}
 for(const[k,col,w] of [[-3,'#2a2a30',1.6],[3,'#2a2a30',1.6],[-3.2,'#c8d0dc',.7],[2.8,'#c8d0dc',.7]]){X.strokeStyle=col;X.lineWidth=w;X.beginPath();for(let s=0;s<=L;s+=3){const q=posAt(m,Math.min(s,L)),px=q.x-q.dy*k,py=q.y+q.dx*k;s?X.lineTo(px,py):X.moveTo(px,py);}X.stroke();}
 const q=posAt(m,L);if(L<m.len-2){spr(SPR.cone,q.x-q.dy*7,q.y+q.dx*7+3);spr(SPR.cone,q.x+q.dy*7,q.y-q.dx*7+3);}});}
const PADS={};
function drawPad(i){const[x,y]=G.m.pads[i],sel=G.sel===i,th=G.m.theme;const img=PADS[th]||(PADS[th]=padSpr(th));spr(img,x,y+5);
 if(!G.towers[i]){const a=.6+.35*Math.sin(T*4+i);X.fillStyle=`rgba(255,255,255,${a})`;X.fillRect(x-3,y-.5,7,1.5);X.fillRect(x-.25,y-4,1.5,8);}
 if(sel){X.strokeStyle='#ffd84a';X.lineWidth=1;X.beginPath();X.ellipse(x,y,12+Math.sin(T*8)*.6,7,0,0,7);X.stroke();}}
function towerSprite(tw){if(tw.type==='car')return SPR.barrier;if(tw.type==='plow')return SPR.plow[tw.lv][(T*3|0)%2];const a=SPR[tw.type][tw.lv];return tw.kick>.35?a.atk[0]:a.idle[((T*2.2+tw.pi*.37)|0)%2];}
function drawTower(tw){const k=tw.kick;spr(SPR.base[tw.lv],tw.x,tw.y+5);
 if(tw.lv>=2)spr(SPR.flag,tw.x-12,tw.y+3);
 if(tw.type==='car'){spr(SPR.carR[0],tw.x+2,tw.y-3,1,.8);spr(SPR.barrier,tw.x,tw.y+2);spr(SPR.cone,tw.x+11,tw.y+3);return;}
 const im=towerSprite(tw);spr(im,tw.x-tw.face*k*.6,tw.y+1,tw.face,1);
 // éclat du tir
 if(k>.7&&tw.type==='calc'){spr(SPR.spark[1],tw.x+tw.face*9,tw.y-11);}}
function drawEnemy(e){const d=e.d;let im;
 if(e.type==='tram'){const bob=Math.sin(T*6)*.5;sh0(e.x,e.y+5,34,4);spr(SPR.tram[0],e.x,e.y+7,e.face,1,e.flash>0);
  const atk=e.ribT>(e.ph2?5.4:7.4);spr(atk?SPR.mayor_atk:SPR.mayor_idle[(T*3|0)%2],e.x-e.face*6,e.y-14+bob,e.face,1.15,e.flash>0);
  if(e.ph2){for(let k=0;k<3;k++){const t=(T*1.5+k/3)%1;X.globalAlpha=1-t;spr(SPR.puff[1],e.x-e.face*20,e.y-24-t*14,1,.6+t);}X.globalAlpha=1;}return;}
 if(e.under){spr(SPR.mound[(T*8|0)%2],e.x,e.y+3);if(((T*12)|0)%3===0&&G.fx.length<140)G.fx.push({k:'pt',x:e.x-e.face*12,y:e.y,vx:-e.face*20,vy:-20,t:.3,m:.3,col:'#8a6a4a'});if(e.hp<e.max)bar(e.x-7,e.y-12,14,2,e.hp/e.max,'#f44');return;}
 if(d.aura){X.strokeStyle=`rgba(255,216,74,${.35+.2*Math.sin(T*6)})`;X.lineWidth=.8;X.beginPath();X.ellipse(e.x,e.y,30,16,0,0,7);X.stroke();}
 if(e.boostT>0&&!d.aura){X.fillStyle='rgba(255,230,120,.7)';for(let k=0;k<3;k++)X.fillRect(e.x-e.face*(8+k*3)-1,e.y-14+k*4,4,.8);}
 const arr=SPR[e.type]||SPR.worker;im=arr[(e.f|0)%arr.length];
 sh0(e.x,e.y+1,d.heavy?(e.type==='railer'?24:e.type==='foreuse'?20:17):6,d.heavy?3.5:2.2);
 const by=e.blk?Math.sin(T*20)*.5:0;spr(im,e.x,e.y+2+by,e.face,1,e.flash>0);
 // poussière des engins lourds
 if(d.heavy&&!e.blk&&((T*10+e.off)|0)%4===0&&G.fx.length<140)G.fx.push({k:'dust',x:e.x-e.face*10,y:e.y,t:.5,m:.5});
 if(e.slowK<1){X.fillStyle='rgba(190,225,255,.9)';X.fillRect(e.x-5,e.y-4,1.5,1.5);X.fillRect(e.x+4,e.y-8,1.5,1.5);X.fillRect(e.x,e.y-1,1.5,1.5);}
 if(e.dots.length){X.fillStyle='#7ac8ff';X.fillRect(e.x+5,e.y-24+(T*8%3),1,2);X.fillRect(e.x+6.5,e.y-22+((T*8+1)%3),1,1.5);}
 if(e.hp<e.max&&!d.boss){bar(e.x-7,e.y-(d.heavy?27:31),14,2,e.hp/e.max,'#f44');}}
function sh0(x,y,rx,ry){X.fillStyle='rgba(10,10,30,.32)';X.beginPath();X.ellipse(x,y,rx,ry,0,0,7);X.fill();}
function drawCar(c){const im=SPR[c.spr][(T*2|0)%2],face=c.dx<-.3?-1:1,sh=c.eng.length?Math.sin(T*30)*.5:0;sh0(c.x,c.y+5,11,2.5);spr(im,c.x+sh,c.y+6-c.arrive*20,face,1,0,1-c.arrive);if(c.hp<c.max)bar(c.x-7,c.y-10,14,2,c.hp/c.max,'#5f5');}
function drawShot(s){if(s.k==='num'){text(s.ch,s.x,s.y-3,'#fff27a',7,'center');return;}
 if(s.k==='paper'){spr(SPR.paper,s.x,s.y+3,1,1,0,1,Math.sin(T*12+s.x)*.4);return;}
 if(s.k==='pie'){const x=s.x0+(s.tx-s.x0)*s.u,y=s.y0+(s.ty-s.y0)*s.u-Math.sin(s.u*Math.PI)*24;sh0(s.x0+(s.tx-s.x0)*s.u,s.y0+12+(s.ty-s.y0)*s.u,3,1.2);spr(SPR.pie,x,y,1,1,0,1,s.u*6);}}
function drawFx(){for(const f of G.fx){const a=Math.min(1,f.t/f.m*2),u=1-f.t/f.m;X.globalAlpha=a;
 if(f.k==='txt')text(f.s,Math.max(30,Math.min(W-30,f.x)),f.y,f.col,Math.max(7,f.size||7),'center');
 else if(f.k==='pt'){X.fillStyle=f.col;X.fillRect(f.x,f.y,1.5,1.5);}
 else if(f.k==='spark')spr(SPR.spark[Math.min(2,(u*3)|0)],f.x,f.y+4);
 else if(f.k==='cloud'){spr(SPR.puff[Math.min(3,(u*4)|0)],f.x,f.y+6,1,f.s||1);}
 else if(f.k==='dust'){X.globalAlpha=a*.5;spr(SPR.puff[0],f.x,f.y+3-u*4,1,.6+u);}
 else if(f.k==='ko'){X.globalAlpha=a;spr(f.img,f.x,f.y+2-Math.sin(u*Math.PI)*5,f.face,1,u<.2,a,f.face*u*1.3);
  for(let k=0;k<3;k++){const an=T*6+k*2.1;X.fillStyle='#ffd84a';X.fillRect(f.x+Math.cos(an)*6,f.y-22+Math.sin(an)*2,1.5,1.5);}}
 else if(f.k==='coin'){const p=Math.min(1,u*1.4),ex=44,ey=7,cx=f.x+(ex-f.x)*p*p,cy=f.y+(ey-f.y)*p-Math.sin(p*Math.PI)*16;spr(SPR.coin,cx,cy+3);}
 else if(f.k==='ring'){X.strokeStyle='rgba(235,245,255,.9)';X.lineWidth=2;X.beginPath();X.ellipse(f.x,f.y,f.r*u,f.r*u*.7,0,0,7);X.stroke();X.fillStyle='#fff';for(let a=0;a<12;a++)X.fillRect(f.x+Math.cos(a*.52)*f.r*u-1,f.y+Math.sin(a*.52)*f.r*u*.7-1,2,2);}}X.globalAlpha=1;}
const WEATHER=[];for(let i=0;i<80;i++)WEATHER.push({x:Math.random()*W,y:Math.random()*H,v:8+Math.random()*22,s:Math.random()<.3?2:1,c:Math.random()});
const GLOWC={};function glowCan(mi){if(GLOWC[mi])return GLOWC[mi];const c=document.createElement('canvas');c.width=768;c.height=432;const x=c.getContext('2d');for(const[a,b,big] of (MAPGLOW[mi]||[])){const r=big?40:24,g=x.createRadialGradient(a*2,b*2,0,a*2,b*2,r);g.addColorStop(0,'rgba(255,200,110,.55)');g.addColorStop(1,'rgba(255,160,60,0)');x.fillStyle=g;x.fillRect(a*2-r,b*2-r,r*2,r*2);}return GLOWC[mi]=c;}
function weather(theme,dt){for(const p of WEATHER){p.y+=p.v*dt;p.x+=Math.sin(T*.8+p.c*6)*8*dt;if(p.y>H){p.y=-2;p.x=Math.random()*W;}}
 if(theme==='winter'){for(const p of WEATHER){X.fillStyle=p.s>1?'rgba(255,255,255,.95)':'rgba(230,240,255,.7)';X.fillRect(p.x,p.y,p.s*.75,p.s*.75);}}
 else if(theme==='autumn'){for(const p of WEATHER.slice(0,16)){spr(SPR.leaf[(p.c*3)|0],p.x,p.y,1,1,0,1,T*2+p.c*9);}}
 else{X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.75+Math.sin(T*3)*.08+Math.sin(T*11)*.04;X.drawImage(glowCan(G?G.mi:1),0,0,W,H);X.restore();
  for(const p of WEATHER.slice(0,10)){X.fillStyle='rgba(255,220,150,.5)';X.fillRect(p.x,(p.y*.3+60)%H,1,1);}}}
// ---------- fenêtres qui ne cachent pas le jeu ----------
// combien de tracé (rue) passe sous un rectangle ; mis en cache par carte
const PATHPTS={};function pathPts(mi){if(PATHPTS[mi])return PATHPTS[mi];const a=[];for(const r of MAPS[mi].routes)for(let s=0;s<r.len;s+=4){const q=posAt(r,s);a.push(q.x,q.y);}return PATHPTS[mi]=a;}
function pathIn(x,y,w,h,pad=5){const a=pathPts(G.mi);let n=0;for(let k=0;k<a.length;k+=2)if(a[k]>x-pad&&a[k]<x+w+pad&&a[k+1]>y-pad&&a[k+1]<y+h+pad)n++;return n;}
function enemIn(x,y,w,h){let n=0;for(const e of G.enemies)if(e.hp>0&&e.x>x-8&&e.x<x+w+8&&e.y>y-4&&e.y<y+h+26)n++;return n;}
function ovl(a,b){return!(a[0]+a[2]<=b[0]||b[0]+b[2]<=a[0]||a[1]+a[3]<=b[1]||b[1]+b[3]<=a[1]);}
function offscr(x,y,w,h){return x<1||y<HUD+1||x+w>W-1||y+h>H-1;}
// le meilleur emplacement parmi des candidats : peu de rue dessous, rien d'autre de l'interface, dans l'écran
function pickBox(c,avoid,en=0){let best=c[0],bs=1e9;c.forEach((r,k)=>{let sc=pathIn(...r)+k*.5+en*enemIn(...r);if(offscr(...r))sc+=1000;for(const a of avoid)if(ovl(r,a))sc+=200;if(sc<bs){bs=sc;best=r;}});return best;}
// transparence quand un ennemi passe dessous : on voit toujours l'action
function seeThru(r){return enemIn(...r)?.45:1;}
// zones d'interface fixes en jeu
function uiZones(){const z=[[2,H-21,104,19]];if(canCall())z.push([W-102,H-21,100,19]);if(G.bossOn)z.push(bossBox());return z;}
// barre du boss : choisie une fois, là où la rue passe le moins (haut centre, haut gauche, haut droite, bas centre)
function bossBox(){const b=G.bossOn;if(!G._bb||G._bb.b!==b){const C=[[W/2-60,HUD+2,120,11],[3,HUD+2,120,11],[W-123,HUD+2,120,11],[W/2-60,H-16,120,11]];G._bb={b,r:C.map(r=>[r,pathIn(...r,8)]).sort((p,q)=>p[1]-q[1])[0][0]};}return G._bb.r;}
// bandeau d'annonce compact sous la barre du haut (une seule ligne, transparent si un ennemi passe)
function drawAnn(){let s=null,col='#fff',c1='#2a3a7a',c2='#0e1434',bd='#ffd84a';
 if(G.aim>=0){s=(lastPtr==='mouse'?'CLIQUE':'TOUCHE')+' LA RUE : NID-DE-POULE · Échap annule';c1='#8a5a1a';c2='#3a2408';col='#fff';}
 else if(G.ann&&G.ann.t>0){s=G.ann.s;col=G.ann.col;}
 else if(G.refT>0){s='RÉFÉRENDUM · '+Math.ceil(G.refT)+' s';c1='#1a4ab8';c2='#0e2a70';bd='#fff';}
 else if(G.wave===0&&!Object.keys(G.towers).length&&G.sel<0)s=(TOUCHDEV?'Touche':'Clique')+' un « + » pour placer un citoyen';
 if(!s)return;const w=Math.min(W-150,tw_(s,6.5)+14),h=11,y=HUD+(G.bossOn&&bossBox()[1]<HUD+5&&bossBox()[0]>W/2-w/2-120&&bossBox()[0]<W/2+w/2?14:2),x=W/2-w/2,r=[x,y,w,h];
 const fa=G.ann&&G.ann.t>0&&G.aim<0&&!(G.refT>0)?Math.min(1,G.ann.t*3):1;X.save();X.globalAlpha=seeThru(r)*fa*.92;panel(x,y,w,h,{c1,c2,bd,studs:false,a:.85});fitText(s,W/2,y+1.5,w-8,col,6.5,'center',null);X.restore();}
function optPos(i){const[x,y]=G.m.pads[i];if(G._opt&&G._opt.i===i&&G._opt.n===Object.keys(G.towers).length)return G._opt.p;
 const fans=[];for(const R of [31,40])for(let d=0;d<8;d++){const dir=-Math.PI/2+d*Math.PI/4,sp=R>35?.56:.7,pts=[];for(let k=0;k<5;k++){const a=dir+(k-2)*sp;pts.push([x+Math.cos(a)*R,y-4+Math.sin(a)*R*.86]);}fans.push(pts);}
 // rangées droites au-dessus / au-dessous
 for(const dy of [-30,26]){const pts=[];for(let k=0;k<5;k++)pts.push([x+(k-2)*23,y-4+dy]);fans.push(pts);}
 let best=fans[0],bs=1e9;fans.forEach((pts,f)=>{let sc=(f>=8&&f<16?3:0)+(f%8)*.05;for(const[a,b]of pts){if(a<12||a>W-12||b<HUD+12||b>H-14)sc+=60;const d=distAll(G.m,a,b).d;if(d<16)sc+=(16-d);for(const z of uiZones())if(ovl([a-11,b-11,22,24],z))sc+=40;}if(sc<bs){bs=sc;best=pts;}});
 // si rien ne convient tout à fait, on garde la meilleure et on la pousse dans l'écran
 best=best.map(([a,b])=>[Math.max(12,Math.min(W-12,a)),Math.max(HUD+12,Math.min(H-14,b))]);G._opt={i,n:Object.keys(G.towers).length,p:best};return best;}
function drawPlay(dt){const m=G.m;X.save();if(G.shake>0)X.translate((Math.random()-.5)*4*G.shake/.3,(Math.random()-.5)*4*G.shake/.3);
 X.drawImage(mapCan(G.mi),0,0,W,H);if(m.theme!=='city'){X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.55+Math.sin(T*3)*.05;X.drawImage(glowCan(G.mi),0,0,W,H);X.restore();}drawRails();
 // panneau de sortie
 if(m.theme!=='winter'){const e=m.path[m.path.length-1];panel(W-76,e[1]-28,72,14,{c1:'#2a7a3a',c2:'#124018',bd:'#fff',studs:false});text('HÔTEL DE VILLE',W-44,e[1]-25.5,'#fff',6,'center',null);arrowR(W-10,e[1]-21,'#fff');}
 for(const h of G.holes)drawHole(h);
 for(let i=0;i<m.pads.length;i++)drawPad(i);
 const sel=G.sel>=0&&G.towers[G.sel];if(sel){const L=DEFS[sel.type].lv[sel.lv];X.setLineDash([3,3]);X.strokeStyle='rgba(255,255,255,.75)';X.beginPath();X.arc(sel.x,sel.y,L.rng,0,7);X.stroke();X.setLineDash([]);X.fillStyle='rgba(255,255,255,.07)';X.fill();}
 if(G.sel>=0&&!sel&&G.opt>=0){const L=DEFS[DKEYS[G.opt]].lv[0],[px,py]=m.pads[G.sel];X.setLineDash([3,3]);X.strokeStyle='rgba(255,255,140,.8)';X.beginPath();X.arc(px,py,L.rng,0,7);X.stroke();X.setLineDash([]);}
 const ents=[];for(const k in G.towers)ents.push({y:G.towers[k].y,f:()=>drawTower(G.towers[k])});for(const e of G.enemies)ents.push({y:e.y,f:()=>drawEnemy(e)});for(const c of G.cars)ents.push({y:c.y+3,f:()=>drawCar(c)});
 ents.sort((a,b)=>a.y-b.y).forEach(o=>o.f());for(const s of G.shots)drawShot(s);
 weather(m.theme,dt);drawPowersFx();drawFx();X.restore();drawHUD();if(G.sel>=0)drawMenu();}
function drawHole(h){const a=Math.min(1,h.t*2,(h.m-h.t)*6);X.globalAlpha=a;X.fillStyle='rgba(20,14,10,.35)';X.beginPath();X.ellipse(h.x+1,h.y+1.5,14,8,0,0,7);X.fill();
 X.fillStyle='#4a3a2c';X.beginPath();for(let k=0;k<14;k++){const an=k/14*Math.PI*2,r=11+((k*7)%3);X.lineTo(h.x+Math.cos(an)*r,h.y+Math.sin(an)*r*.55);}X.fill();
 X.fillStyle='#1e1812';X.beginPath();X.ellipse(h.x,h.y,8,4.2,0,0,7);X.fill();X.fillStyle='rgba(120,160,200,.55)';X.beginPath();X.ellipse(h.x-1,h.y+.5,5,2.2,0,0,7);X.fill();
 X.fillStyle='rgba(255,255,255,.5)';X.fillRect(h.x-3+Math.sin(T*3)*1.5,h.y,2,.6);
 X.fillStyle='#7a6a58';for(let k=0;k<6;k++){const an=k*1.1;X.fillRect(h.x+Math.cos(an)*13,h.y+Math.sin(an)*6.5,1.5,1);}
 spr(SPR.cone,h.x-15,h.y+2);spr(SPR.cone,h.x+15,h.y+2);X.globalAlpha=1;}
function drawPowersFx(){
 if(G.stormT>0){const a=Math.min(1,G.stormT,(5-G.stormT)*3);X.fillStyle=`rgba(200,225,255,${.3*a})`;X.fillRect(0,HUD,W,H-HUD);X.strokeStyle=`rgba(255,255,255,${.7*a})`;X.lineWidth=.8;X.beginPath();
  for(let k=0;k<70;k++){const x=((k*53.7+T*260)%(W+60))-30,y=HUD+((k*97.3+T*180)%(H-HUD));X.moveTo(x,y);X.lineTo(x-7,y-4);}X.stroke();
  for(const e of G.enemies){X.fillStyle=`rgba(220,240,255,${.8*a})`;X.fillRect(e.x-5,e.y-1,10,1.5);X.fillRect(e.x-4,e.y-3,1.5,2);X.fillRect(e.x+3,e.y-3,1.5,2);}}
 if(G.refT>0){for(const e of G.enemies){if(e.d.boss)continue;const bx=e.x+4,by=e.y-30-Math.abs(Math.sin(T*5+e.off))*2;X.fillStyle='#120a18';X.fillRect(bx-4,by-4,9,9);X.fillStyle='#fff';X.fillRect(bx-3.5,by-3.5,8,8);text('?',bx+.5,by-4,'#1a4ab8',6,'center',null);}
}
 if(G.aim>=0){X.setLineDash([2,2]);X.strokeStyle='rgba(255,216,74,.8)';X.lineWidth=1;X.beginPath();for(const r of G.m.routes)r.path.forEach(([a,b],i)=>i?X.lineTo(a,b):X.moveTo(a,b));X.stroke();X.setLineDash([]);}}
// boutons des pouvoirs (bas gauche) : icône, recharge et touche
function powIcon(j,x,y){if(j===0){X.strokeStyle='#dff2ff';X.lineWidth=1.2;X.beginPath();for(let k=0;k<3;k++){const a=k*Math.PI/3;X.moveTo(x-Math.cos(a)*5,y-Math.sin(a)*5);X.lineTo(x+Math.cos(a)*5,y+Math.sin(a)*5);}X.stroke();X.fillStyle='#fff';X.fillRect(x-1,y-1,2,2);}
 else if(j===1){X.fillStyle='#120a18';X.fillRect(x-5.5,y-2.5,11,8);X.fillStyle='#e8eef6';X.fillRect(x-5,y-2,10,7);X.fillStyle='#1a4ab8';X.fillRect(x-5,y-2,10,1.5);X.fillStyle='#120a18';X.fillRect(x-2.5,y-2,5,1);X.fillStyle='#fff';X.fillRect(x-2,y-6,4,4.5);X.fillStyle='#c8281e';X.fillRect(x-1,y-5,2,1);}
 else{X.fillStyle='#4a3a2c';X.beginPath();X.ellipse(x,y+1,6,3.5,0,0,7);X.fill();X.fillStyle='#1e1812';X.beginPath();X.ellipse(x,y+1,3.5,2,0,0,7);X.fill();X.fillStyle='#ff7a1a';X.beginPath();X.moveTo(x+4,y+2);X.lineTo(x+6,y-5);X.lineTo(x+8,y+2);X.fill();X.fillStyle='#fff';X.fillRect(x+5,y-2,2,1);}}
function drawPowers(){POW.forEach((P,j)=>{const x=4+j*34,y=H-19,rd=powerReady(j),aim=G.aim===j;
 button('pw'+j,x,y,32,16,'',()=>{if(!powerReady(j)){SFX.block&&SFX.block();return;}if(P.k==='hole'&&lastPtr!=='key'&&lastPtr!=='pad'){G.aim=G.aim===j?-1:j;SFX.blip();}else power(j);},{nav:false,dis:!rd&&!aim,c1:aim?'#c8881e':j===0?'#2a6ab8':j===1?'#3a3aa8':'#8a5a2a',c2:'#101030',bd:aim||rd?'#fff':'#777'});
 powIcon(j,x+10,y+7.5);
 if(G.pw[j]>0){const f=Math.min(1,G.pw[j]/(P.cd*(G.D.pcd||1)));X.fillStyle='rgba(10,8,30,.6)';X.fillRect(x+1,y+1+14*(1-f),30,14*f);text(String(Math.ceil(G.pw[j])),x+24,y+3.5,'#fff',7,'center');}
 else{text(P.key,x+25,y+3.5,G.wave>0?'#ffd84a':'#aaa',7,'center');if(G.wave>0&&(T*2|0)%2===0){X.strokeStyle='rgba(255,255,255,.6)';X.lineWidth=.5;X.strokeRect(x-.5,y-.5,33,17);}}});
 const h=hover&&/^pw/.test(hover.id)?+hover.id.slice(2):-1;if(h>=0&&G.sel<0){const P=POW[h],a=P.name+' ('+P.key+') · '+P.cd+' s',L=splitLines(P.desc,6,238),w=Math.min(250,Math.max(tw_(a,6.5),...L.map(q=>tw_(q,6)))+12),hh=12+L.length*9,r=[3,H-23-hh,w,hh];X.save();X.globalAlpha=seeThru(r);panel(r[0],r[1],w,hh,{a:.86,studs:false});text(a,8,r[1]+2,'#ffd84a',6.5);L.forEach((q,k)=>text(q,8,r[1]+11+k*9,'#fff',6,'left',null));X.restore();}}
function drawHUD(){const g=X.createLinearGradient(0,0,0,HUD);g.addColorStop(0,'rgba(34,26,70,.94)');g.addColorStop(1,'rgba(14,10,30,.94)');X.fillStyle=g;X.fillRect(0,0,W,HUD);X.fillStyle='#120a18';X.fillRect(0,HUD,W,1.5);X.fillStyle='#ffd84a';X.fillRect(0,HUD-.5,W,.75);
 // patience (cœur) et appuis (pouce levé)
 const low=G.patience<=5,hb=low?1+Math.abs(Math.sin(T*6))*.15:1;spr(SPR.heart,8,12+hb*0,1,hb);
 text(String(G.patience),15,2,low?'#ff7a6a':'#fff',8);
 spr(SPR.thumb,40,12.5);const ap=String(Math.floor(G.appuis));text(ap,47,2,'#bfffbf',8);if(47+tw_(ap,8)+30<98)text('APPUIS',47+tw_(ap,8)+3,3.5,'#9fdf9f',6,'left',null);
 X.fillStyle='rgba(255,255,255,.1)';X.fillRect(98,2,1,HUD-4);
 text('VAGUE',103,3.5,'#9fdcff',6,'left',null);text(G.surv?String(G.wave):Math.min(G.wave,waveTotal())+'/'+waveTotal(),106+tw_('VAGUE',6),2,G.surv?'#ff9a4a':'#fff',8);
 // panneau du coût du projet
 const wob=G.cost-G.costShown>.005?Math.sin(T*40):0;panel(160,1.5,146,11,{c1:'#b0281e',c2:'#5a0e0a',bd:'#ffd84a',studs:false});text('COÛT DU PROJET',165,3.3,'#ffe2d0',6,'left',null);text(fmtG(G.costShown),302,2+wob*.6,'#fff27a',8,'right');
 button('spd',W-56,1,17,12,speed===2?'x2':'x1',()=>{speed=speed===2?1:2;SFX.blip();},{nav:false,size:6.5});
 button('pause',W-37,1,15,12,'II',()=>{paused=!paused;SFX.pause&&SFX.pause();},{nav:false,size:6});
 button('mute',W-20,1,17,12,muted?'♪×':'♪',toggleMute,{nav:false,size:6});
 drawPowers();
 if(G.bossOn){const b=G.bossOn,r=bossBox(),by=r[1],bx=r[0];X.save();X.globalAlpha=seeThru(r)*.95;panel(bx,by,120,11,{c1:'#5a1a1a',c2:'#2a0a0a',bd:'#ff6a4a',studs:false,a:.85});fitText(b.d.name,bx+4,by+1.5,58,'#fff',6,'left',null);bar(bx+65,by+3,51,5,b.hp/b.max,b.ph2&&(T*6|0)%2?'#ffb02a':'#ff4a2a');X.restore();}
 drawAnn();
 if(canCall()){const n=Math.ceil(G.auto),pulse=n<=5&&G.wave>0&&(T*4|0)%2;const lab=G.wave===0?(G.surv?'▶ LANCER LA SURVIE':'▶ LANCER LA VAGUE 1'):'▶ VAGUE '+(G.wave+1)+' ('+n+')';X.save();X.globalAlpha=seeThru([W-100,H-19,96,16]);button('wave',W-100,H-19,96,16,lab,()=>{nextWave();},{nav:false,c1:pulse?'#3aba4a':'#2a8a3a',c2:'#0e3a14',size:G.wave===0?6:7});X.restore();}
  if(paused&&state==='play')drawPause();}
function drawMenu(){const i=G.sel,tw=G.towers[i],[x,y]=G.m.pads[i];
 if(!tw){const P=optPos(i);DKEYS.forEach((k,j)=>{const D=DEFS[k],[ox,oy]=P[j],afford=G.appuis>=D.cost,hi=G.opt===j;
   X.globalAlpha=.9;X.fillStyle='#120a18';X.beginPath();X.arc(ox,oy,11,0,7);X.fill();X.fillStyle=afford?(hi?'#4a6ad0':'#2a3a7a'):'#3a3a44';X.beginPath();X.arc(ox,oy,10,0,7);X.fill();X.globalAlpha=1;X.strokeStyle=hi?'#fff':afford?'#ffd84a':'#777';X.stroke();
   const im=iconOf(k);const sc=Math.min(1,16/(im.width/im.r),17/(im.height/im.r));spr(im,ox,oy+7*sc+1,1,sc,0,afford?1:.5);
   BTN.push({id:'opt'+j,x:ox-11,y:oy-11,w:22,h:22,act:()=>pickOpt(j)});});
  // prix dessinés après toutes les bulles : jamais cachés par la bulle voisine
  DKEYS.forEach((k,j)=>{const D=DEFS[k],[ox,oy]=P[j];text(String(D.cost),ox,oy+7.5,G.appuis>=D.cost?'#ffe84a':'#ff9a8a',6.5,'center');});
  const j=G.opt>=0?G.opt:(hover&&/^opt/.test(hover.id)?+hover.id.slice(3):-1);if(j>=0){const D=DEFS[DKEYS[j]],ok_=G.appuis>=D.cost;let xs=1e9,ys=1e9,xe=-1e9,ye=-1e9;for(const[a,b]of P){xs=Math.min(xs,a-12);ys=Math.min(ys,b-12);xe=Math.max(xe,a+12);ye=Math.max(ye,b+16);}
   info(D.name+' · '+D.cost+(ok_?(lastPtr==='mouse'||lastPtr==='key'?'':' · touche encore'):' · manque '+(D.cost-Math.floor(G.appuis))),D.desc,[[xs,ys,xe-xs,ye-ys],[x-12,y-26,24,32]],!ok_);}}
 else{const D=DEFS[tw.type],nx=D.lv[tw.lv+1],ref=Math.round(totalSpent(tw)*.6);
  const R=pickBox([[x-35,y-36,70,16],[x-35,y+10,70,16],[x-84,y-14,70,16],[x+14,y-14,70,16]],uiZones());const bx=R[0]+35,by=R[1];
  button('up',bx-35,by,34,16,nx?'▲ '+nx.cost:'MAX',()=>{upgrade(i);},{nav:false,dis:!nx||G.appuis<nx.cost,c1:'#2a8a3a',c2:'#0e3a14',size:7});
  button('sell',bx+1,by,34,16,'$ +'+ref,()=>{sell(i);G.sel=-1;},{nav:false,c1:'#8a3a2a',c2:'#3a0e0a',size:7});
  const L=D.lv[tw.lv];const st=tw.type==='car'?L.n+' autos · '+L.hp+' PV':tw.type==='petit'?L.tg+' cibles · '+L.dot+'/s':tw.type==='plow'?'recul '+L.push+' · ralenti '+Math.round((1-L.slow)*100)+' %':'dégâts '+L.dmg+' · portée '+L.rng;
  info(D.name+' · NIV. '+(tw.lv+1),st+(nx?' · niveau suivant : '+nx.cost:' · niveau max'),[R,[x-12,y-26,24,32]]);}}
function splitLines(s,size,maxW){const out=[];let line='';for(const w of s.split(' ')){const t=line?line+' '+w:w;if(tw_(t,size)>maxW&&line){out.push(line);line=w;}else line=t;}if(line)out.push(line);return out;}
function info(a,b,avoid,warn){const L=splitLines(b,6,238),w=Math.min(250,Math.max(tw_(a,6.5),...L.map(q=>tw_(q,6)))+12),h=12+L.length*9;
 const C=[[3,H-h-23,w,h],[W-w-3,H-h-23,w,h],[3,HUD+3,w,h],[W-w-3,HUD+3,w,h],[3,H-h-3,w,h],[W-w-3,H-h-3,w,h]],key=G.sel+'|'+a;
 // choisi une fois à l'ouverture (rue, menu, ennemis présents), puis fixe : la fenêtre ne saute pas
 if(!G._ib||G._ib.k!==key){const b=pickBox(C,avoid.concat(uiZones()),4);G._ib={k:key,i:C.findIndex(c=>c===b)};}const r=C[G._ib.i];G.infoBox=r;
 X.save();X.globalAlpha=seeThru(r);panel(r[0],r[1],w,h,{a:.86,studs:false});text(a,r[0]+5,r[1]+2,warn?'#ff9a8a':'#ffd84a',6.5);L.forEach((q,k)=>text(q,r[0]+5,r[1]+11+k*9,'#fff',6,'left',null));X.restore();}
function pickOpt(j){const k=DKEYS[j];if(G.appuis<DEFS[k].cost){SFX.block&&SFX.block();G.opt=j;return;}
 if(lastPtr==='mouse'||G.opt===j){build(G.sel,k);G.sel=-1;G.opt=-1;}else{G.opt=j;SFX.blip();}}
function toggleMute(){muted=!muted;if(BUS&&BUS.master)BUS.master.gain.value=muted?0:.9;}
function drawPause(){X.fillStyle='rgba(0,0,20,.6)';X.fillRect(0,0,W,H);panel(W/2-70,50,140,104);text('PAUSE',W/2,58,'#ffd84a',10,'center');
 button('p_go',W/2-55,78,110,18,'CONTINUER',()=>{paused=false;},{kb:1});
 button('p_re',W/2-55,100,110,18,'RECOMMENCER',()=>{startMap(G.mi);},{kb:1});
 button('p_q',W/2-55,122,110,18,'QUITTER (CARTES)',()=>{state='maps';paused=false;menuSel=0;playSong('lt_select');},{kb:1});}

// ---------- ÉCRANS ----------
function skyline(t){if(IMG.titlebg){X.drawImage(IMG.titlebg,0,0,W,H);return;}
 const g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a1a5a');g.addColorStop(.45,'#c8487a');g.addColorStop(.7,'#ff9a4a');g.addColorStop(1,'#ffd27a');X.fillStyle=g;X.fillRect(0,0,W,H);
 X.fillStyle='#2a1a3a';X.beginPath();X.moveTo(180,H);X.lineTo(200,128);X.lineTo(384,118);X.lineTo(384,H);X.fill();X.fillStyle='#e8eef6';X.fillRect(0,166,W,50);}
function snowOverlay(dt){for(const p of WEATHER){p.y+=p.v*dt*.5;p.x+=Math.sin(T*.8+p.c*6)*5*dt;if(p.y>H){p.y=-2;p.x=Math.random()*W;}X.fillStyle=p.s>1?'rgba(255,255,255,.9)':'rgba(255,255,255,.6)';X.fillRect(p.x,p.y,p.s*.75,p.s*.75);}}
function star(x,y,r,col){X.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;X.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}X.closePath();X.fillStyle='#120a18';X.save();X.translate(.6,.8);X.fill();X.restore();X.fillStyle=col;X.fill();X.strokeStyle='#120a18';X.lineWidth=.8;X.stroke();}
function arrowR(x,y,col){X.fillStyle=col;X.beginPath();X.moveTo(x-3,y-3.5);X.lineTo(x+3,y);X.lineTo(x-3,y+3.5);X.fill();}
function dim(a,top=0){const g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(10,8,30,${a+top})`);g.addColorStop(.5,`rgba(10,8,30,${a})`);g.addColorStop(1,`rgba(10,8,30,${a+.1})`);X.fillStyle=g;X.fillRect(0,0,W,H);}
function logo(y){const s='LA TRIBU',sz=30;X.font=`${sz}px ${FNT_T}`;if('letterSpacing' in X)X.letterSpacing='0px';X.textAlign='center';X.textBaseline='top';
 for(let a=0;a<12;a++){const dx=Math.cos(a*.52)*2.2,dy=Math.sin(a*.52)*2.2;X.fillStyle='#120a18';X.fillText(s,W/2+dx,y+dy+1);}
 X.fillStyle='#7a1a10';X.fillText(s,W/2,y+2.5);
 const g=X.createLinearGradient(0,y,0,y+sz);g.addColorStop(0,'#fffbd0');g.addColorStop(.45,'#ffc21a');g.addColorStop(.55,'#ff9a1a');g.addColorStop(1,'#e8401a');X.fillStyle=g;X.fillText(s,W/2,y);
 // reflet qui passe
 const sx=((T*60)%420)-30;X.save();X.beginPath();X.rect(sx,y,10,sz);X.clip();X.fillStyle='rgba(255,255,255,.55)';X.fillText(s,W/2,y);X.restore();
 panel(W/2-112,y+37,224,14,{c1:'#c8281e',c2:'#7a1010',bd:'#fff',studs:false});title('CONTRE LE TRAMWAY DU MAIRE',W/2,y+41,'#fff',7);}
function lineup(y,sc,jump){const ks=['banlieue','petit','calc','deneige','shop'];ks.forEach((k,i)=>{const b=jump?Math.abs(Math.sin(T*6+i))*4:0;sh0(30+i*30,y,7*sc,2*sc);spr(iconOf(k,i===2?2:i===1?1:0,(T*2.4+i)|0),30+i*30,y-b,1,sc);});}
function drawTitle(dt){skyline(T);dim(.05,.45);
 const g=X.createLinearGradient(0,H-50,0,H);g.addColorStop(0,'rgba(10,8,30,0)');g.addColorStop(1,'rgba(10,8,30,.6)');X.fillStyle=g;X.fillRect(0,H-50,W,50);
 lineup(206,1.3);sh0(176,206,16,3);spr(SPR.plow[1][(T*3|0)%2],176,207,1,1.15);
 const tx=W-62+Math.sin(T*.8)*4;sh0(tx,206,44,4);spr(SPR.tram[0],tx,208,-1,1.3);spr(SPR.mayor_idle[(T*3|0)%2],tx+8,208-SPR.tram[0].height/SPR.tram[0].r*1.3+6,-1,1.3);
 snowOverlay(dt);logo(14);
 button('t_play',W/2-50,96,100,18,'JOUER',()=>{introPage=0;state='intro';SFX.confirm();},{kb:1,size:8,c1:'#2a9a3a',c2:'#0e4a18'});
 button('t_help',W/2-50,118,100,18,'COMMENT JOUER',()=>{state='help';SFX.blip();},{kb:1});
 button('t_rec',W/2-50,140,100,18,'RECORDS',()=>{state='scores';SFX.blip();},{kb:1});
 text('Satire fictive · personnages inventés',W/2,H-10,'#e8e0f0',6,'center');}
const INTRO=[
 {img:'intro1',cap:"Québec, de nos jours. Le Maire Tramway dévoile son grand projet : « Un tramway pour tout le monde ! Coût : 3,30 G$... à peu près. »"},
 {img:'intro2',cap:"Mais les citoyens de La Tribu ont d'autres plans. Pétitions, calculatrices, déneigeuses et bouchons de circulation : la résistance s'organise !"}];
function drawIntroPanel(i){const p=INTRO[i];X.save();X.beginPath();X.rect(8,8,W-16,160);X.clip();
 if(i===0){if(IMG.intro1)X.drawImage(IMG.intro1,8,8-20,W-16,(W-16)*9/16);else skyline(T);
  // le maire au micro, confettis
  sh0(70,166,22,4);spr(SPR.mayor_atk,70,168,1,2.6);X.fillStyle='#3a3a44';X.fillRect(112,118,2,48);X.fillStyle='#222';X.fillRect(110,114,6,6);
  for(let k=0;k<34;k++){X.fillStyle=['#ffd84a','#f55','#5af','#5f8'][k%4];X.fillRect((k*53+T*14*(k%3+1))%(W-20)+10,(k*31+T*30)%150+10,2,2.5);}}
 else{skyline(T);dim(.2);// la rue enneigée et La Tribu
  X.fillStyle='rgba(232,238,246,.95)';X.fillRect(8,140,W-16,30);X.fillStyle='#c8d4e4';for(let k=0;k<W;k+=9)X.fillRect(k,146+(k*13%20),4,1);
  sh0(300,166,22,4);spr(SPR.plow[2][(T*3|0)%2],300,168,-1,1.8);sh0(352,166,14,3);spr(SPR.carR[0],352,168,-1,1.5);
  ['banlieue','petit','calc','deneige','shop'].forEach((k,j)=>{sh0(36+j*46,166,12,3);spr(iconOf(k,j%3,(T*2+j)|0),36+j*46,168,1,2.3);});
  [[16,168],[250,168],[230,168]].forEach(([a,b])=>spr(SPR.cone,a,b,1,1.6));snowOverlay(1/60);}
 X.restore();X.strokeStyle='#120a18';X.lineWidth=3;X.strokeRect(8,8,W-16,160);X.strokeStyle='#ffd84a';X.lineWidth=1;X.strokeRect(8,8,W-16,160);
 panel(8,171,W-16,41,{c1:'#fdf8e6',c2:'#efe2b8',bd:'#120a18'});wrapText(p.cap,15,175,W-50,'#140a10',7.5,11,null);}
function wrapDark(){}
function drawIntro(){X.fillStyle='#120a18';X.fillRect(0,0,W,H);drawIntroPanel(introPage);
 text((introPage+1)+'/'+INTRO.length,W-14,177,'#5a3a1a',6,'right',null);if((T*2|0)%2)arrowR(W-20,203,'#5a3a1a');
 BTN.push({id:'i_next',x:0,y:0,w:W,h:H,act:introNext});button('i_skip',W-62,12,54,15,'PASSER ▶▶',()=>{state='maps';menuSel=0;playSong('lt_select');},{size:6});}
function introNext(){SFX.blip();introPage++;if(introPage>=INTRO.length){state='maps';menuSel=0;playSong('lt_select');}}
function drawHelp(){skyline(T);dim(.78);title('COMMENT JOUER',W/2,8,'#ffd84a',10);
 const L=["Le chantier du tramway avance sur la rue vers l'hôtel de ville. Arrête-le !","Touche un emplacement « + » pour y placer un citoyen de La Tribu.","Chaque ouvrier qui passe fait perdre de la PATIENCE (cœur). À zéro : les rails sont posés.","Tes APPUIS CITOYENS servent à recruter et améliorer. Chaque ennemi arrêté en rapporte.","Lance la vague suivante plus tôt pour gagner des appuis bonus."];
 let y=23;L.forEach(s=>{y=wrapText('· '+s,14,y,W-28,'#fff',6,8.5);});y+=2;
 DKEYS.forEach((k,i)=>{const D=DEFS[k],im=iconOf(k,0,(T*2)|0);panel(10,y,W-20,18,{a:.82,studs:false});spr(im,24,y+17,1,Math.min(1,17/(im.height/im.r),22/(im.width/im.r)));text(D.name+' ('+D.cost+')',40,y+1.5,'#ffd84a',6);fitText(D.desc,40,y+9.5,W-56,'#eee',6,'left',null);y+=19;});
 fitText(TOUCHDEV?'Touche une fois pour voir, une 2e fois pour acheter':'Clavier : 1-5 recruter · U améliorer · V vendre · Q E R pouvoirs',(64+W-4)/2,H-11.5,W-70,'#9fdcff',6,'center',null);
 button('h_back',6,H-14,52,12,'◀ RETOUR',()=>{state='title';menuSel=0;},{kb:1,size:6});}
function lockIcon(x,y){X.fillStyle='#120a18';X.fillRect(x-5,y-2,10,9);X.fillStyle='#c8c8d0';X.fillRect(x-4.5,y-1.5,9,8);X.strokeStyle='#c8c8d0';X.lineWidth=1.5;X.beginPath();X.arc(x,y-2,3,Math.PI,0);X.stroke();X.fillStyle='#120a18';X.fillRect(x-.5,y+1,1.5,3);}
function drawMaps(){skyline(T);dim(.62);title(modeSel?'SURVIE : CHOISIS TON QUARTIER':'CHOISIS TON QUARTIER',W/2,5,modeSel?'#ff9a4a':'#ffd84a',8);
 MAPS.forEach((m,i)=>{const x=8+(i%3)*124,y=17+((i/3)|0)*66,lock=!unlocked(i);
  button('m'+i,x,y,120,62,'',()=>{if(lock){SFX.block&&SFX.block();return;}SFX.confirm();startMap(i,diffSel,!!modeSel);},{kb:1,dis:lock,c1:m.bonus&&!lock?'#5a3a8a':undefined,c2:m.bonus&&!lock?'#1e1034':undefined});
  X.fillStyle='#120a18';X.fillRect(x+3,y+3,58,33.5);X.drawImage(mapCan(i),x+4,y+4,56,31.5);
  if(lock){X.fillStyle='rgba(0,0,0,.65)';X.fillRect(x+4,y+4,56,31.5);lockIcon(x+32,y+19);}
  fitText(m.name,x+5,y+41,72,lock?'#aaa':'#fff',7.5);
  if(modeSel){text(SAVE.surv[i]?'record :':'pas encore',x+64,y+6,'#ffb07a',6.5,'left',null);text(SAVE.surv[i]?'vague '+SAVE.surv[i]:'joué',x+64,y+16,'#ffb07a',6.5,'left',null);}else{text(m.waves.length+' vagues',x+64,y+6,'#9fdcff',6.5,'left',null);if(m.alt)text('2 rues',x+64,y+16,'#9fdcff',6.5,'left',null);}
  if(!modeSel){for(let s=0;s<3;s++)star(x+68+s*11,y+30,4.2,s<starsOf(i,diffSel)?DIFF[diffSel].col:'#555');for(let d=0;d<3;d++){X.fillStyle='#120a18';X.fillRect(x+100+d*5,y+27,4,4);X.fillStyle=starsOf(i,d)?DIFF[d].col:'#3a3a48';X.fillRect(x+100.5+d*5,y+27.5,3,3);}}
  if(m.bonus){panel(x+80,y+47,36,12,{c1:'#c8281e',c2:'#6a1010',bd:'#fff',studs:false});text('BONUS',x+98,y+48.5,'#fff',6,'center',null);}});
 ['CAMPAGNE','SURVIE'].forEach((n,k)=>{const on=modeSel===k;button('md'+k,8+k*62,151,60,15,n,()=>{modeSel=k;SFX.blip();},{kb:1,size:6,c1:on?(k?'#d86a1a':'#2a9a3a'):'#2a3a7a',c2:on?(k?'#6a2a08':'#0e4a18'):'#0e1434',bd:on?'#fff':'#ffd84a'});});
 DIFF.forEach((D,d)=>{const on=d===diffSel;button('d'+d,136+d*82,151,78,15,D.name,()=>{diffSel=d;SAVE.diff=d;persist();SFX.blip();},{kb:1,size:6,c1:on?D.col:'#2a3a7a',c2:on?shade(D.col,.45):'#0e1434',bd:on?'#fff':'#ffd84a'});});
 {const hv=hover&&/^m\d$/.test(hover.id)?+hover.id.slice(1):(BTN.filter(q=>q.nav)[menuSel]||{}).id;const mi=typeof hv==='number'?hv:/^m\d$/.test(hv||'')?+hv.slice(1):-1;
  if(mi>=0&&MAPS[mi])text(MAPS[mi].name+' : '+MAPS[mi].sub.toLowerCase().replace(/(^|[ '])([a-zéèàâ])/g,(a,b,c)=>b+c),W/2,169,'#ffd84a',6,'center');
  fitText(modeSel?'Survie : vagues sans fin. Tiens le plus longtemps possible ! ('+DIFF[diffSel].name.toLowerCase()+')':DIFF[diffSel].desc,W/2,180,W-170,'#eee',6,'center',null);}
 button('mp_back',8,194,60,14,'◀ TITRE',()=>{state='title';menuSel=0;playSong('lt_title');},{kb:1,size:6});
 button('mp_rec',W-76,194,68,14,'RECORDS',()=>{state='scores';SFX.blip();},{kb:1,size:6});}
function drawScores(){skyline(T);dim(.75);title('RECORDS DE LA TRIBU',W/2,8,'#ffd84a',10);panel(14,26,W-28,158,{a:.85});
 const cols=[[22,'#'],[40,'POINTAGE'],[96,'MODE'],[146,'QUARTIER'],[234,'DIFFICULTÉ'],[292,'VAGUE'],[322,'DATE']];cols.forEach(([x,n])=>text(n,x,30,'#9fdcff',6,'left',null));
 if(!SAVE.scores.length)text('Aucun record pour l\'instant : gagne un quartier ou joue en Survie !',W/2,100,'#fff',6,'center');
 SAVE.scores.forEach((e,i)=>{const y=42+i*14,c=i===0?'#ffd84a':i<3?'#fff':'#ccc';if(i%2===0){X.fillStyle='rgba(255,255,255,.06)';X.fillRect(18,y-2,W-36,13);}
  text(String(i+1),22,y,c,6.5);text(String(e.s),40,y,c,6.5);text(e.mode,96,y,e.mode==='SURVIE'?'#ffa45a':'#8fef8f',6,'left',null);fitText(e.map,146,y,84,c,6,'left',null);text(DIFF[e.diff].name,234,y,DIFF[e.diff].col,6,'left',null);text(String(e.w),300,y,c,6.5);text(fmtDate(e.d),322,y,'#ccc',6,'left',null);});
 button('sc_back',8,194,60,14,'◀ RETOUR',()=>{state='title';menuSel=0;},{kb:1,size:6});}
function drawEnd(){G.endT=(G.endT||0)+1/60;drawPlay(0);X.fillStyle='rgba(0,0,20,.55)';X.fillRect(0,0,W,H);const win=state==='win';
 panel(W/2-120,36,240,132,win?{}:{c1:'#5a1a1a',c2:'#2a0a0a',bd:'#ff6a4a'});
 text((G.surv?'SURVIE · ':'MODE ')+G.D.name,W/2,151,G.D.col,7,'center');
 if(G.score)text('POINTAGE : '+G.score+(G.rank>=0?'  ·  RECORD n° '+(G.rank+1)+' !':''),W/2,113,G.rank===0?'#ffd84a':'#9fdcff',7,'center');
 if(win){title(G.m.name+' TIENT LE COUP !',W/2,44,'#ffd84a',8);for(let s=0;s<3;s++){const p=Math.min(1,Math.max(0,(G.endT||0)*2-s*.5));star(W/2-18+s*18,66,6*(p<1?p*1.3:1),s<G.stars?'#ffd84a':'#555');}}
 else if(G.surv){title('SURVIE TERMINÉE',W/2,44,'#ff9a4a',8);text('La Tribu a tenu '+Math.max(0,G.wave-1)+' vagues complètes.',W/2,59,'#fff',7,'center');}
 else{title('LES RAILS SONT POSÉS...',W/2,44,'#ff8a6a',8);text("Le chantier a atteint l'hôtel de ville.",W/2,59,'#fff',7,'center');}
 text('COÛT DU PROJET : '+fmtG(G.cost),W/2,77,'#ff7a5a',8,'center');text('budget annoncé : '+fmtG(BUDGET0),W/2,89,'#ddd',6.5,'center');
 text('Chantiers arrêtés : '+G.kills+'  ·  Patience : '+G.patience+'/'+G.pat0,W/2,101,'#fff',6.5,'center');
 if(win&&G.mi+1<MAPS.length)button('e_next',W/2-104,128,100,18,'QUARTIER SUIVANT',()=>{startMap(G.mi+1);},{kb:1,size:6.5});
 else button('e_retry',W/2-104,128,100,18,'RÉESSAYER',()=>{startMap(G.mi,G.diff,G.surv);},{kb:1});
 button('e_maps',W/2+4,128,100,18,'QUARTIERS',()=>{state='maps';menuSel=0;playSong('lt_select');},{kb:1});}
function drawEnding(){skyline(T);dim(.1);snowOverlay(1/60);sh0(280,200,44,4);spr(SPR.tram[0],280,202,-1,1.3);spr(SPR.mayor_idle[0],288,202-SPR.tram[0].height/SPR.tram[0].r*1.3+6,-1,1.3);
 for(let k=0;k<6;k++){const t=(T*.6+k/6)%1;X.globalAlpha=1-t;spr(SPR.puff[2],262+Math.sin(T*2+k)*4-t*26,160-t*44,1,.6+t*1.2);}X.globalAlpha=1;
 lineup(204,1.3,1);
 panel(20,14,W-40,74);title('VICTOIRE DE LA TRIBU !',W/2,20,'#ffd84a',10);
 let y=wrapText(G.m.final?"Même sur les ponts, La Tribu n'a pas lâché ! Le Maire Tramway range ses ciseaux d'inauguration et annonce... un téléphérique. Coût : à déterminer.":"Le tramway est tombé en panne avant même son inauguration. Le Maire Tramway annonce, ému... une nouvelle étude de faisabilité de 2 G$.",30,36,W-60,'#fff',6,9);
 text('COÛT FINAL DU PROJET : '+fmtG(G.cost),W/2,y+3,'#ff6a4a',8,'center');fitText(G.m.final?'Merci d\'avoir défendu Québec !':'Bonus débloqués : Limoilou, Charlesbourg, Les ponts !',W/2,y+15,W-50,'#9fdcff',6.5,'center');
 button('end_t',W/2-50,H-24,100,16,'RETOUR AU TITRE',()=>{state='title';menuSel=0;playSong('lt_title');},{kb:1,size:6});}

// ---------- ENTRÉES ----------
function toLogical(e){const r=C.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];}
function hitBtn(x,y){for(let i=BTN.length-1;i>=0;i--){const b=BTN[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b;}return null;}
C.addEventListener('pointerdown',e=>{audio();e.preventDefault();lastPtr=e.pointerType||'mouse';if(TOUCHDEV&&FSAPI)goFS();const[x,y]=toLogical(e);tap(x,y);});
C.addEventListener('pointermove',e=>{const[x,y]=toLogical(e);hover=hitBtn(x,y);});
function tap(x,y){const b=hitBtn(x,y);
 if(state==='play'&&!paused){if(b){if(!b.dis||b.id==='up')b.act();return;}
  if(G.aim>=0){const j=G.aim;if(!power(j,x,y))G.aim=-1;return;}
  // emplacement touché ?
  const i=G.m.pads.findIndex(([a,c])=>Math.hypot(a-x,(c-y)*1.4)<12);if(i>=0&&i!==G.sel){G.sel=i;G.opt=-1;SFX.blip();return;}G.sel=-1;G.opt=-1;return;}
 if(b&&!b.dis)b.act();else if(b&&b.dis&&b.act&&state==='maps')b.act();}
function cyclePad(d){const n=G.m.pads.length;G.sel=G.sel<0?0:(G.sel+d+n)%n;G.opt=-1;SFX.blip();}
function act(k){// actions communes clavier + manette
 if(state==='play'&&!paused){
  if(k==='left')cyclePad(-1);else if(k==='right')cyclePad(1);
  else if(k==='up'||k==='down'){if(G.sel>=0&&!G.towers[G.sel]){G.opt=((G.opt<0?0:G.opt+(k==='down'?1:-1))+5)%5;}}
  else if(k==='ok'){if(G.sel<0)cyclePad(1);else if(G.towers[G.sel])upgrade(G.sel);else if(G.opt>=0){const kk=DKEYS[G.opt];if(build(G.sel,kk)){G.sel=-1;G.opt=-1;}}else G.opt=0;}
  else if(k==='back'){G.sel=-1;G.opt=-1;G.aim=-1;}
  else if(/^b[0-4]$/.test(k)){if(G.sel>=0&&!G.towers[G.sel]&&build(G.sel,DKEYS[+k[1]])){G.sel=-1;G.opt=-1;}}
  else if(k==='up1'){if(G.sel>=0)upgrade(G.sel);}else if(k==='sell'){if(G.sel>=0&&sell(G.sel))G.sel=-1;}
  else if(/^p[0-2]$/.test(k))power(+k[1]);
  else if(k==='wave')nextWave();else if(k==='speed')speed=speed===2?1:2;else if(k==='pause'){paused=true;menuSel=0;}
  return;}
 if(state==='play'&&paused&&k==='pause'){paused=false;return;}
 const nav=BTN.filter(b=>b.nav);if(!nav.length){if(k==='ok'&&state==='intro')introNext();return;}
 if(k==='left'||k==='up'){menuSel=(menuSel-1+nav.length)%nav.length;SFX.blip();}
 else if(k==='right'||k==='down'){menuSel=(menuSel+1)%nav.length;SFX.blip();}
 else if(k==='ok'){if(state==='intro')introNext();else{const b=nav[menuSel%nav.length];if(b)b.act();}}
 else if(k==='back'&&state!=='title'){state='title';menuSel=0;playSong('lt_title');}}
const KEYS={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',Enter:'ok',Space:'ok',Escape:'back',Digit1:'b0',Digit2:'b1',Digit3:'b2',Digit4:'b3',Digit5:'b4',KeyU:'up1',KeyV:'sell',Backspace:'sell',KeyN:'wave',KeyF:'speed',KeyP:'pause',KeyQ:'p0',KeyE:'p1',KeyR:'p2',Digit7:'p0',Digit8:'p1',Digit9:'p2'};
addEventListener('keydown',e=>{audio();if(e.code==='KeyM'){toggleMute();return;}const k=KEYS[e.code];if(!k||e.repeat)return;e.preventDefault();lastPtr='key';act(k);});
// manette : croix = emplacements/choix, A = valider, B = annuler, X = vague, Y = vitesse, Start = pause
let padPrev={};function pollPad(){const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g):null;if(!gp)return;const B=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed),ax=gp.axes||[];
 const st={left:B(14)||ax[0]<-.6,right:B(15)||ax[0]>.6,up:B(12)||ax[1]<-.6,down:B(13)||ax[1]>.6,ok:B(0),back:B(1),wave:B(2),speed:B(3),pause:B(9),sell:B(8),p0:B(4),p1:B(5),p2:B(6)};
 for(const k in st){if(st[k]&&!padPrev[k]){audio();lastPtr='pad';act(k);}}padPrev=st;}

// ---------- BOUCLE PRINCIPALE ----------
let last=performance.now(),acc=0;const STEP=1/60;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;try{tick(dt);}catch(err){console.error(err);}}
function tick(dt){T+=dt;pollPad();if(state==='play'&&!paused){acc+=dt*speed;let n=0;while(acc>=STEP&&n<8){update(STEP);acc-=STEP;n++;}if(n>=8)acc=0;}
 BTN=[];X.setTransform(RS,0,0,RS,0,0);X.imageSmoothingEnabled=false;X.clearRect(0,0,W,H);
 if(state==='title')drawTitle(dt);else if(state==='intro')drawIntro();else if(state==='help')drawHelp();else if(state==='maps')drawMaps();
 else if(state==='scores')drawScores();else if(state==='play')drawPlay(dt);else if(state==='win'||state==='lose')drawEnd();else if(state==='ending')drawEnding();}
requestAnimationFrame(frame);playSong('lt_title');
// API de test (bot Playwright) : simulation accélérée sans rendu
window.__game={get BTN(){return BTN;},endMap,DIFF,get diff(){return diffSel;},set diff(v){diffSel=v;},fonts:FONTS_OK,IMG,get G(){return G;},get state(){return state;},set state(v){state=v;},MAPS,DEFS,DKEYS,EN,get mode(){return modeSel;},set mode(v){modeSel=v;},get SAVE(){return SAVE;},genWave,startMap,build,upgrade,sell,nextWave,canCall,distPath,distAll,power,powerReady,POW,
 optPos,sim(frames){for(let i=0;i<frames&&state==='play';i++)update(STEP);return state;},tap,act,
 render(){BTN=[];X.setTransform(RS,0,0,RS,0,0);X.imageSmoothingEnabled=false;tick(0);},get RS(){return RS;}};
