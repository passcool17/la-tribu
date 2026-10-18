// Captures « les fenêtres cachent le jeu » (mêmes scènes, aléatoire figé) : node tools/fenetres.js avant|apres [scènes]
// Bureau 1280x720 et téléphone Pixel 7 en paysage.
const {chromium,devices}=require('/workspace/pw/node_modules/playwright');
const TAG=process.argv[2]||'apres',DIR='/workspace/la-tribu/shots/',URL=process.env.URL||'file:///workspace/la-tribu/index.html',ONLY=(process.argv[3]||'').split(',').filter(Boolean);
const SEED=()=>{let s=777;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};};
const scenes={
 recrutement:`const g=__game;g.startMap(0,1);const G=g.G;G.appuis=5000;g.build(0,'calc');g.build(1,'petit');G.wave=3;G.queue=[];g.nextWave();g.sim(60*7);G.appuis=150;G.sel=3;G.opt=1;`,
 amelioration:`const g=__game;g.startMap(1,1);const G=g.G;G.appuis=5000;g.build(0,'shop');g.build(1,'calc');g.build(2,'plow');G.wave=3;G.queue=[];g.nextWave();g.sim(60*7);G.appuis=95;G.sel=1;`,
 pouvoirs:`const g=__game;g.startMap(0,1);const G=g.G;G.appuis=5000;G.m.pads.forEach((_,i)=>{if(i%3===2)return;g.build(i,g.DKEYS[i%5]);});G.wave=5;G.queue=[];g.nextWave();g.sim(60*8);g.power(1);g.sim(20);G.appuis=300;`,
 boss:`const g=__game;g.startMap(1,1);const G=g.G;G.appuis=5000;G.m.pads.forEach((_,i)=>{if(i%2)return;g.build(i,g.DKEYS[i%5]);g.upgrade(i);});G.wave=9;G.queue=[];g.nextWave();g.sim(60*16);G.appuis=200;`,
 visee:`const g=__game;g.startMap(2,1);const G=g.G;G.appuis=5000;G.m.pads.forEach((_,i)=>{if(i%3===2)return;g.build(i,g.DKEYS[i%5]);});G.wave=4;G.queue=[];g.nextWave();g.sim(60*9);G.aim=2;G.appuis=180;`,
 debut:`const g=__game;g.startMap(3,1);`,
};
const PHONE=['recrutement','amelioration','pouvoirs','boss'];
(async()=>{const b=await chromium.launch();const errs=[];
 for(const dev of ['bureau','tel']){
  const ctx=dev==='bureau'?await b.newContext({viewport:{width:1280,height:720}}):await b.newContext({...devices['Pixel 7 landscape']});
  for(const k in scenes){if(dev==='tel'&&!PHONE.includes(k))continue;if(ONLY.length&&!ONLY.includes(k))continue;
   const p=await ctx.newPage();p.on('pageerror',e=>errs.push(dev+'/'+k+': '+e.message));await p.addInitScript(SEED);
   await p.goto(URL);await p.evaluate(()=>window.__game.fonts);await p.waitForTimeout(500);
   await p.evaluate(src=>{window.__endWin=0;window.__endLose=0;window.__hoverPow=0;eval(src);if(__endWin||__endLose)__game.endMap(!!__endWin);__game.SAVE.scores=__game.SAVE.scores||[];__game.render&&__game.render();},scenes[k]);
   if(k==='pouvoirs'&&dev==='bureau'&&!process.env.NOHOVER){const r=await p.evaluate(()=>{const c=document.getElementById('c').getBoundingClientRect();return[c.left,c.top,c.width/384];});await p.mouse.move(r[0]+90*r[2],r[1]+207*r[2]);}
   await p.waitForTimeout(k==='fin'||k==='defaite'?1600:400);
   await p.screenshot({path:`${DIR}fenetres-${TAG}-${dev}-${k}.png`});await p.close();}
  await ctx.close();}
 console.log('erreurs',errs);await b.close();})();
