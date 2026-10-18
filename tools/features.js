// Captures des nouveautés (aléatoire figé) : node tools/features.js [liste de scènes]
const {chromium}=require('/workspace/pw/node_modules/playwright');
const ONLY=(process.argv[2]||'').split(',').filter(Boolean);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:768,height:450}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{let s=777;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};});
await p.goto('file:///workspace/la-tribu/index.html');await p.evaluate(()=>window.__game.fonts);await p.waitForTimeout(800);
const S=n=>p.screenshot({path:`/workspace/la-tribu/shots/nouv-${n}.png`});
const setup=(mi,wave,secs,extra)=>p.evaluate(([mi,wave,secs,extra])=>{const g=__game;g.startMap(mi);const G=g.G;G.appuis=5000;
 G.m.pads.forEach((_,i)=>{if(i%3===2)return;g.build(i,g.DKEYS[i%5]);for(let k=0;k<(i%3);k++)g.upgrade(i);});
 G.wave=wave-1;G.queue=[];g.nextWave();g.sim(60*secs);G.appuis=420;if(extra)eval(extra);g.render();},[mi,wave,secs,extra||'']);
const scenes={
 pouvoirs:async()=>{await setup(0,6,14,"g.power(2,230,112);g.power(0);g.sim(50);");await p.waitForTimeout(150);await S('pouvoirs-tempete');},
 referendum:async()=>{await setup(0,7,12,"g.power(1);g.sim(30);");await p.waitForTimeout(150);await S('referendum-embranchement');},
 quartiers:async()=>{await p.evaluate(()=>{const S=__game.SAVE;S.done=[1,1,1,1,0,0];S.stars=[[3,2,1],[3,1,0],[2,0,0],[1,0,0]];__game.state='maps';});await p.waitForTimeout(250);await S('quartiers');},
 limoilou:async()=>{await setup(3,6,16);await p.waitForTimeout(150);await S('limoilou');},
 charlesbourg:async()=>{await setup(4,7,14);await p.waitForTimeout(150);await S('charlesbourg-foreuses');},
 ponts:async()=>{await setup(5,12,22);await p.waitForTimeout(150);await S('ponts-boss');},
 survie:async()=>{await p.evaluate(()=>{const g=__game;g.startMap(1,1,true);const G=g.G;G.appuis=5000;G.m.pads.forEach((_,i)=>{if(i%3===2)return;g.build(i,g.DKEYS[i%5]);g.upgrade(i);});for(let k=0;k<13;k++){G.queue=[];g.nextWave();g.sim(60*6);}G.enemies.forEach(e=>{});g.render();});await p.waitForTimeout(150);await S('survie');},
 records:async()=>{await p.evaluate(()=>{const S=__game.SAVE;S.scores=[{s:9150,mode:'SURVIE',map:'SAINT-ROCH',diff:1,w:27,d:'2026-10-18'},{s:6240,mode:'CAMPAGNE',map:'LES PONTS',diff:2,w:12,d:'2026-10-18'},{s:3120,mode:'CAMPAGNE',map:'VIEUX-QUÉBEC',diff:1,w:10,d:'2026-10-17'},{s:2400,mode:'SURVIE',map:'LIMOILOU',diff:0,w:15,d:'2026-10-17'}];__game.state='scores';});await p.waitForTimeout(250);await S('records');},
};
for(const k in scenes)if(!ONLY.length||ONLY.includes(k))await scenes[k]();
console.log('erreurs',errs);await b.close();})();
