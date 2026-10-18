// Test de l'interface avec de vrais clics souris, des touchers et le clavier.
const {chromium}=require('/workspace/pw/node_modules/playwright');
const URL=process.argv[2]||'file:///workspace/la-tribu/index.html';
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1;};
(async()=>{const b=await chromium.launch();const errs=[];
 // --- souris ---
 let p=await b.newPage({viewport:{width:768,height:450}});p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.evaluate(()=>window.__game.fonts);await p.waitForTimeout(600);
 const L=async(x,y)=>{const r=await p.evaluate(()=>{const c=document.getElementById('c').getBoundingClientRect();return[c.left,c.top,c.width/384];});return[r[0]+x*r[2],r[1]+y*r[2]];};
 const click=async(x,y)=>{const[a,c]=await L(x,y);await p.mouse.click(a,c);await p.waitForTimeout(120);};
 const S=n=>p.screenshot({path:'/workspace/la-tribu/shots/'+n+'.png'});
 await S('01-titre');await click(192,105);ok(await p.evaluate(()=>__game.state)==='intro','JOUER ouvre la BD d\'intro');
 await S('02-bd-1');await click(150,100);await S('03-bd-2');await click(150,100);ok(await p.evaluate(()=>__game.state)==='maps','la BD mène au choix des quartiers');
 await click(339,158);ok(await p.evaluate(()=>__game.diff)===2,'clic : mode Difficile choisi');await click(98,158);ok(await p.evaluate(()=>__game.mode)===1,'clic : mode Survie choisi');await S('04-quartiers');await click(257,158);ok(await p.evaluate(()=>__game.diff)===1,'clic : retour au mode Normal');await click(38,158);ok(await p.evaluate(()=>__game.mode)===0,'clic : retour à la campagne');
 await click(340,201);ok(await p.evaluate(()=>__game.state)==='scores','clic : écran des records');await click(38,201);await p.evaluate(()=>{__game.state='maps';});await p.waitForTimeout(100);
 await click(60,45);ok(await p.evaluate(()=>__game.state)==='play','clic sur Sainte-Foy démarre la partie');
 await click(70,38);ok(await p.evaluate(()=>__game.G.sel)===0,'clic sur un emplacement ouvre le menu');await S('05-menu-recrutement');
 let o=await p.evaluate(()=>__game.optPos(0));await click(o[0][0],o[0][1]);ok(await p.evaluate(()=>__game.G.towers[0]&&__game.G.towers[0].type)==='calc','clic : contribuable placé');
 await click(70,38);await p.evaluate(()=>__game.G.appuis=500);await p.waitForTimeout(100);await S('06-menu-amelioration');
 const up=await p.evaluate(()=>{const b=__game.BTN.find(q=>q.id==='up');return[b.x+b.w/2,b.y+b.h/2];});await click(up[0],up[1]);ok(await p.evaluate(()=>__game.G.towers[0].lv)===1,'clic : amélioration niveau 2');
 await click(300,120);await click(W=384-51,216-10);ok(await p.evaluate(()=>__game.G.wave)===1,'bouton ▶ lance la vague 1');
 await click(20,205);ok(await p.evaluate(()=>__game.G.stormT>0),'clic : pouvoir Grosse tempête');
 await p.keyboard.press('KeyE');ok(await p.evaluate(()=>__game.G.refT>0),'clavier : pouvoir Référendum (E)');
 // clavier : → emplacement suivant, 2 = pétitionnaire
 await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await p.keyboard.press('Digit2');ok(await p.evaluate(()=>__game.G.towers[1]&&__game.G.towers[1].type)==='petit','clavier : pétitionnaire placée');
 await p.keyboard.press('KeyP');await p.waitForTimeout(150);await S('07-pause');await p.keyboard.press('KeyP');ok(await p.evaluate(()=>__game.state)==='play','pause / reprise au clavier');
 // fenêtres : Échap ferme le menu, un clic ailleurs aussi, Échap annule la visée
 await click(70,38);await p.keyboard.press('Escape');ok(await p.evaluate(()=>__game.G.sel)===-1,'Échap ferme le menu de l\'emplacement');
 await click(70,38);const far=await p.evaluate(()=>{const g=__game,m=g.G.m;for(let y=40;y<190;y+=6)for(let x=20;x<360;x+=6){if(g.distAll(m,x,y).d>22&&m.pads.every(([a,b])=>Math.hypot(a-x,b-y)>40)&&!g.BTN.some(q=>x>=q.x-4&&x<=q.x+q.w+4&&y>=q.y-4&&y<=q.y+q.h+4)&&!(g.G.infoBox&&x>=g.G.infoBox[0]&&x<=g.G.infoBox[0]+g.G.infoBox[2]&&y>=g.G.infoBox[1]&&y<=g.G.infoBox[1]+g.G.infoBox[3]))return[x,y];}return[200,120];});
 await click(far[0],far[1]);ok(await p.evaluate(()=>__game.G.sel)===-1,'clic ailleurs ferme le menu');
 await p.evaluate(()=>{__game.G.pw[2]=0;});await click(88,205);const aimOn=await p.evaluate(()=>__game.G.aim);await p.keyboard.press('Escape');ok(aimOn===2&&await p.evaluate(()=>__game.G.aim)===-1,'Échap annule la visée du nid-de-poule');
 // le menu de recrutement évite la rue : au plus 30 % des choix sur la chaussée (toutes cartes)
 const pct=await p.evaluate(()=>{const g=__game,keep=g.G.mi;let t=0,n=0;for(let mi=0;mi<6;mi++){g.startMap(mi);const G=g.G;for(let i=0;i<G.m.pads.length;i++){G._opt=null;for(const[a,c]of g.optPos(i)){t++;if(g.distAll(G.m,a,c).d<11)n++;}}}g.startMap(keep);return Math.round(n/t*100);});
 ok(pct<=30,'menu de recrutement hors de la rue ('+(100-pct)+' % des choix hors chaussée)');
 await p.close();
 // --- tactile (téléphone en paysage) ---
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.evaluate(()=>window.__game.fonts);await p.waitForTimeout(600);
 const tap=async(x,y)=>{const[a,c]=await L(x,y);await p.touchscreen.tap(a,c);await p.waitForTimeout(150);};
 await p.evaluate(()=>{__game.startMap(0);});await tap(70,84);o=await p.evaluate(()=>__game.optPos(1));
 await tap(o[1][0],o[1][1]);ok(!(await p.evaluate(()=>__game.G.towers[1])),'toucher 1 fois : sélection seulement (pas d\'achat par erreur)');await S('08-mobile-choix');
 await tap(o[1][0],o[1][1]);ok(await p.evaluate(()=>__game.G.towers[1]&&__game.G.towers[1].type)==='petit','2e toucher : pétitionnaire placée');
 await p.evaluate(()=>{__game.G.sel=-1;__game.G.opt=-1;__game.nextWave();});await tap(88,205);ok(await p.evaluate(()=>__game.G.aim)===2,'toucher : nid-de-poule en mode visée');await tap(230,112);ok(await p.evaluate(()=>__game.G.holes.length)===1,'toucher la rue : nid-de-poule creusé');
 await p.evaluate(()=>{__game.G.appuis=999;__game.nextWave();__game.sim(60*12);});await p.waitForTimeout(200);await S('09-mobile-jeu');
 await ctx.close();console.log('erreurs JS',errs);if(errs.length)process.exitCode=1;await b.close();})();
