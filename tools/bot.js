// Bot Playwright : joue les 3 quartiers en plaçant et améliorant des citoyens, sans tricher sur l'économie.
// usage : node tools/bot.js [url] [cartes ex. 0,1,2] [essais]   (env DIFF=0|1|2 : Facile/Normal/Difficile, défaut 1)
const {chromium}=require('/workspace/pw/node_modules/playwright');
const URL=process.argv[2]||'file:///workspace/la-tribu/index.html',MAPS_=(process.argv[3]||'0,1,2').split(',').map(Number),RUNS=+(process.argv[4]||1);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:768,height:450}});const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push(m.text())});
await p.goto(URL);await p.waitForTimeout(800);await p.evaluate(([e,r,pw,sv])=>{window.__EARLY=e;window.__RATIO=r;window.__POW=pw;window.__SURV=sv;},[+(process.env.EARLY||0),+(process.env.RATIO||1),+(process.env.POW??1),+(process.env.SURV||0)]);
const results=[];
for(let r=0;r<RUNS;r++)for(const mi of MAPS_){
 await p.evaluate(([mi,D])=>{const g=__game;g.startMap(mi,D,!!window.__SURV);const m=g.MAPS[mi];
  // classement des emplacements : combien de tracé est à portée
  const cov=m.pads.map(([x,y],i)=>{let c=0;for(let s=0;s<m.len;s+=4){const q=g.distPath;}return i;});
  window.__bot={mi,step:0,shots:0,plan:['calc','petit','calc','plow','car','shop','calc','petit','shop','plow','calc','car','shop','petit','calc','shop','plow']};},[mi,+(process.env.DIFF??1)]);
 // ordre des emplacements selon la couverture du tracé (calculé côté page)
 await p.evaluate(()=>{const g=__game,m=g.G.m;const S=[];for(let s=0;s<m.len;s+=4){const q=g.G&&m.seg&&null;S.push(s);}
  const pos=(s,r)=>{for(const sg of r.seg){if(s<=sg.s+sg.l){const t=(s-sg.s)/sg.l;return[sg.a[0]+(sg.b[0]-sg.a[0])*t,sg.a[1]+(sg.b[1]-sg.a[1])*t];}}return r.path[r.path.length-1];};
  const pts=[];m.routes.forEach(r=>{for(let s=0;s<r.len;s+=4)pts.push(pos(s,r));});__bot.order=m.pads.map(([x,y],i)=>({i,c:pts.filter(([a,c])=>Math.hypot(a-x,c-y)<50).length,d:g.distPath(m,x,y)})).sort((a,b)=>b.c-a.c);});
 let shot=0;const t0=Date.now();
 for(let it=0;it<60000;it++){
  const st=await p.evaluate(()=>{const g=__game,G=g.G,B=__bot;if(g.state!=='play')return g.state;
   // 1) construire selon le plan sur le meilleur emplacement libre
   const free=B.order.filter(o=>!G.towers[o.i]),n=Object.keys(G.towers).length;
   const ups=Object.values(G.towers).map(t=>({t,c:(g.DEFS[t.type].lv[t.lv+1]||{}).cost})).filter(o=>o.c).sort((a,b)=>a.c-b.c);
   const wantBuild=free.length&&(n<3+G.wave*(window.__RATIO||1)||!ups.length);
   if(wantBuild){const want=B.plan[n%B.plan.length];let pad=free[0];
    if(want==='car'){pad=free.slice().sort((a,b)=>(a.d.d-b.d.d)||(a.d.s-b.d.s))[0];}
    if(G.appuis>=g.DEFS[want].cost)g.build(pad.i,want);}
   else if(ups.length&&G.appuis>=ups[0].c)g.upgrade(ups[0].t.pi);
   // 2) pouvoirs (désactivables : POW=0)
   if(window.__POW){if(g.powerReady(0)&&(G.enemies.length>=10||G.bossOn))g.power(0);if(g.powerReady(1)&&G.enemies.some(e=>e.s>e.R.len*.8))g.power(1);if(g.powerReady(2)&&G.enemies.length>=4)g.power(2);}
   // 3) appeler la vague quand le terrain est calme
   if(g.canCall()&&G.enemies.length<=(window.__EARLY|0))g.nextWave();
   return g.sim(30);});
  if(st!=='play'){break;}
  if(it%40===0){await p.evaluate(()=>__game.render());}
  // captures : début de partie, milieu, boss
  const info=await p.evaluate(mi=>({w:__game.G.wave,boss:!!__game.G.bossOn&&(mi<2||__game.G.bossOn.type==='tram'&&__game.G.bossOn.s>120),n:__game.G.enemies.length}),mi);
  if((shot===0&&info.w>=2&&info.n>6)||(shot===1&&info.w>=5&&info.n>8)||(shot===2&&info.boss)){
   await p.evaluate(()=>__game.render());await p.waitForTimeout(60);await p.screenshot({path:`/workspace/la-tribu/shots/bot-map${mi+1}-${['debut','milieu','boss'][shot]}.png`});shot++;}
 }
 if(await p.evaluate(()=>__game.state)==='play')console.log('BLOQUÉ',await p.evaluate(()=>JSON.stringify({q:__game.G.queue.length,auto:__game.G.auto,can:__game.canCall(),wave:__game.G.wave,en:__game.G.enemies.map(e=>({t:e.type,hp:Math.round(e.hp),s:Math.round(e.s),len:Math.round(e.R.len),under:e.under,x:Math.round(e.x),y:Math.round(e.y),spd:e.spd}))})));
 await p.evaluate(()=>__game.render());await p.waitForTimeout(80);
 const res=await p.evaluate(()=>{const g=__game,G=g.G;const tw={};Object.values(G.towers).forEach(t=>{tw[t.type]=(tw[t.type]||0)+1+t.lv*0;});return{state:g.state,map:G.m.name,mode:G.D.name+(G.surv?' SURVIE':''),score:G.score||0,wave:G.wave+'/'+(G.surv?'∞':G.m.waves.length),patience:G.patience,cost:+G.cost.toFixed(2),kills:G.kills,leaks:G.leaks,appuis:Math.round(G.appuis),simMin:+(G.t/60).toFixed(1),towers:tw,leakLog:JSON.stringify(G.leakLog),dmg:Object.fromEntries(Object.entries(G.dmgLog).map(([k,v])=>[k,Math.round(v)])),pow:JSON.stringify(G.powLog||{}),lv:Object.values(G.towers).map(t=>t.lv+1).join('')};});
 await p.screenshot({path:`/workspace/la-tribu/shots/bot-map${mi+1}-${['facile','normal','difficile'][+(process.env.DIFF??1)]}-fin-${res.state}.png`});
 results.push(res);console.log(JSON.stringify(res));
}
console.log('errors',[...new Set(errs)]);await b.close();})();
