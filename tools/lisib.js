// Captures de lisibilité (mêmes scènes, aléatoire figé) : node tools/lisib.js avant|apres
// Bureau 1280x720 et téléphone Pixel 7 en paysage.
const {chromium,devices}=require('/workspace/pw/node_modules/playwright');
const TAG=process.argv[2]||'apres',DIR='/workspace/la-tribu/shots/',URL=process.env.URL||'file:///workspace/la-tribu/index.html',ONLY=(process.argv[3]||'').split(',').filter(Boolean);
const SEED=()=>{let s=777;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};};
const scenes={
 jeu:`const g=__game;g.startMap(0,1);const G=g.G;G.appuis=5000;G.m.pads.forEach((_,i)=>{if(i%3===2)return;g.build(i,g.DKEYS[i%5]);for(let k=0;k<(i%3);k++)g.upgrade(i);});G.wave=4;G.queue=[];g.nextWave();g.sim(60*9.3);G.appuis=245;G.pw[1]=30;`,
 panneau:`const g=__game;g.startMap(0,1);const G=g.G;G.appuis=5000;g.build(0,'calc');g.build(1,'petit');g.upgrade(1);G.wave=2;G.queue=[];g.nextWave();g.sim(60*6);G.appuis=150;G.sel=2;`,
 amelioration:`const g=__game;g.startMap(1,1);const G=g.G;G.appuis=5000;g.build(0,'shop');g.build(1,'calc');G.wave=3;G.queue=[];g.nextWave();g.sim(60*7);G.appuis=95;G.sel=0;`,
 bd:`__game.state='intro';`,
 quartiers:`const S=__game.SAVE;S.done=[1,1,1,1,0,0];S.stars=[[3,2,1],[3,1,0],[2,0,0],[1,0,0]];S.surv=[12,0,0,0,0,0];__game.state='maps';`,
 fin:`const g=__game;g.startMap(1,1);const G=g.G;G.wave=10;G.kills=184;G.patience=17;G.cost=4.12;g.act&&0;__endWin=1;`,
 defaite:`const g=__game;g.startMap(2,2);const G=g.G;G.wave=7;G.kills=96;G.patience=0;__endLose=1;`,
 records:`const S=__game.SAVE;S.scores=[{s:9150,mode:'SURVIE',map:'SAINT-ROCH',diff:1,w:27,d:'2026-10-18'},{s:6240,mode:'CAMPAGNE',map:'LES PONTS',diff:2,w:12,d:'2026-10-18'},{s:3120,mode:'CAMPAGNE',map:'VIEUX-QUÉBEC',diff:1,w:10,d:'2026-10-17'},{s:2400,mode:'SURVIE',map:'LIMOILOU',diff:0,w:15,d:'2026-10-17'}];__game.state='scores';`,
 aide:`__game.state='help';`,
 titre:`__game.state='title';`,
 pouvoirs:`const g=__game;g.startMap(0,1);const G=g.G;G.appuis=5000;G.m.pads.forEach((_,i)=>{if(i%3===2)return;g.build(i,g.DKEYS[i%5]);});G.wave=5;G.queue=[];g.nextWave();g.sim(60*8);g.power(1);g.sim(20);G.appuis=300;__hoverPow=1;`,
};
const PHONE=['jeu','panneau','quartiers','bd','fin','pouvoirs'];
(async()=>{const b=await chromium.launch();const errs=[];
 for(const dev of ['bureau','tel']){
  const ctx=dev==='bureau'?await b.newContext({viewport:{width:1280,height:720}}):await b.newContext({...devices['Pixel 7 landscape']});
  for(const k in scenes){if(dev==='tel'&&!PHONE.includes(k))continue;if(ONLY.length&&!ONLY.includes(k))continue;
   const p=await ctx.newPage();p.on('pageerror',e=>errs.push(dev+'/'+k+': '+e.message));await p.addInitScript(SEED);
   await p.goto(URL);await p.evaluate(()=>window.__game.fonts);await p.waitForTimeout(500);
   await p.evaluate(src=>{window.__endWin=0;window.__endLose=0;window.__hoverPow=0;eval(src);if(__endWin||__endLose)__game.endMap(!!__endWin);__game.SAVE.scores=__game.SAVE.scores||[];__game.render&&__game.render();},scenes[k]);
   if(k==='pouvoirs'&&dev==='bureau'){const r=await p.evaluate(()=>{const c=document.getElementById('c').getBoundingClientRect();return[c.left,c.top,c.width/384];});await p.mouse.move(r[0]+90*r[2],r[1]+207*r[2]);}
   await p.waitForTimeout(k==='fin'||k==='defaite'?1600:400);
   await p.screenshot({path:`${DIR}lisib-${TAG}-${dev}-${k}.png`});await p.close();}
  await ctx.close();}
 console.log('erreurs',errs);await b.close();})();
