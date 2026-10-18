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
 quartiers:async()=>{await p.evaluate(()=>{__game.state='maps';});await p.waitForTimeout(250);await S('quartiers');},
};
for(const k in scenes)if(!ONLY.length||ONLY.includes(k))await scenes[k]();
console.log('erreurs',errs);await b.close();})();
