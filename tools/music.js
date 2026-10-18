// Vérifie la musique originale : chaque chanson lt_* compile et produit du son (rendu hors ligne), et les nouveaux effets jouent sans erreur.
// Usage : node tools/music.js [dossier_wav]   (écrit des extraits .wav si un dossier est donné)
const {chromium}=require('/workspace/pw/node_modules/playwright');const fs=require('fs');
const OUT=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
 await p.goto('file:///workspace/la-tribu/index.html');await p.waitForTimeout(500);
 const names=await p.evaluate(()=>Object.keys(SONGS).filter(k=>k.startsWith('lt_')));
 for(const n of names){const r=await p.evaluate(async n=>{const C=compile(n);const secs=SONGS[n].loop===false?4:10;const o=await renderMusicClip(n,secs);return{ok:!!C,peak:o.peak,b64:o.b64};},n);
  console.log((r.ok&&r.peak>.02&&r.peak<1.2?'OK   ':'ÉCHEC ')+n.padEnd(10)+' crête '+r.peak.toFixed(3));if(!(r.ok&&r.peak>.02))process.exitCode=1;
  if(OUT){fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(OUT+'/'+n+'.wav',Buffer.from(r.b64,'base64'));}}
 // effets : jouer en vrai contexte audio
 await p.mouse.click(300,200);await p.waitForTimeout(300);
 const sfx=await p.evaluate(async()=>{audio&&audio();const L=['calc','build','upgrade','sell','storm','referendum','pothole','burrow','emerge','snow','leak','klaxon','lobby','record'];const bad=[];for(const k of L){try{SFX[k](150);}catch(e){bad.push(k+': '+e.message);}await new Promise(r=>setTimeout(r,60));}return{bad,maps:MAPS.map(m=>m.song),miss:MAPS.filter(m=>!SONGS[m.song]).length};});
 console.log(sfx.bad.length?'ÉCHEC effets '+sfx.bad.join(', '):'OK   14 nouveaux effets jouent','| chansons des quartiers:',sfx.maps.join(' '),'manquantes',sfx.miss);
 if(sfx.bad.length||sfx.miss)process.exitCode=1;
 console.log(errs.length?'ÉCHEC erreurs JS: '+errs.join(' / '):'OK   aucune erreur JS');if(errs.length)process.exitCode=1;await b.close();})();
