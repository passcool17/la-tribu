// capture d'une page locale (outil de développement)
const {chromium}=require('/workspace/pw/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:+(process.argv[4]||1400),height:+(process.argv[5]||900)}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);await p.screenshot({path:process.argv[3]});console.log('errors',errs);await b.close();})();
