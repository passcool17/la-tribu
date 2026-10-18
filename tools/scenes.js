// Captures des mêmes scènes (aléatoire figé) pour comparer avant / après.
// usage : node tools/scenes.js prefixe   (ex. avant, apres)
const {chromium}=require('/workspace/pw/node_modules/playwright');
const PRE=process.argv[2]||'scene',URL=process.argv[3]||'file:///workspace/la-tribu/index.html';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:768,height:450}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{let s=12345;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};});
await p.goto(URL);await p.evaluate(()=>window.__game.fonts);await p.waitForTimeout(900);const S=n=>p.screenshot({path:`/workspace/la-tribu/shots/${PRE}-${n}.png`});
await S('titre');
const setup=async(mi,wave,secs)=>{await p.evaluate(([mi,wave,secs])=>{const g=__game;g.startMap(mi);const G=g.G;G.appuis=5000;
 G.m.pads.forEach((_,i)=>{if(i%3===2)return;g.build(i,g.DKEYS[i%5]);for(let k=0;k<(i%3);k++)g.upgrade(i);});
 G.wave=wave-1;G.queue=[];g.nextWave();g.sim(60*secs);G.appuis=420;},[mi,wave,secs]);await p.waitForTimeout(250);};
await setup(0,5,14);await S('carte1');await setup(1,6,16);await S('carte2');await setup(2,5,14);await S('carte3');
await setup(2,10,26);await S('boss');
console.log('erreurs',errs);await b.close();})();
