'use strict';
// ===== LA TRIBU : musique originale (chiptune Web Audio, moteur de music.js) =====
// Un thème par quartier, un thème de boss, la Survie, le titre et les jingles.
// Notation : NOTE:durée en doubles-croches (16 par mesure), '.' = silence, '~' = glissé, '|' = barre de mesure.
Object.assign(LEADS,{
 accord:{w:'square',w2:'sawtooth',det:8,fm:.35,ratio:2,cut:2600,vib:26,echo:.16,vol:.12},// accordéon de cuisine
 flute:{w:'triangle',w2:'sine',det:4,fm:.25,ratio:2,cut:3800,vib:18,echo:.3,vol:.15}});
// podorythmie : le pied qui tape
DK.reel={k:'X.x.X.x.X.x.X.x.',s:'....x.......x...',h:'..x...x...x...x.'};
Object.assign(SONGS,{
 lt_title:{bpm:132,lead:'brass',bass:'synth',order:['i','a','b','a'],loopFrom:1,secs:{
  i:{bars:4,ch:'G C D D',lead:'D5:2 G5:2 B5:2 D6:10 | E6:2 D6:2 C6:2 B5:2 A5:8 | D5:2 G5:2 B5:2 D6:6 E6:2 F#6:2 | G6:12 .:4',bass:'R---------------',dr:'build',arp:'pad',fill:'b'},
  a:{bars:8,ch:'G D Em C G D C D',lead:'G5:3 B5:1 D6:4 G6:4 F#6:2 E6:2 | D6:6 A5:2 F#5:4 A5:4 | B5:3 C6:1 D6:4 E6:4 G6:4 | E6:4 D6:2 C6:2 G5:8 | G5:3 B5:1 D6:4 G6:4 A6:2 B6:2 | A6:6 F#6:2 D6:4 A5:4 | C6:4 E6:4 G6:4 E6:4 | D6:4 F#6:4 A6:8',bass:'R.OR.OR.R.OR.O5.',dr:'reel',arp:'both',fill:'a'},
  b:{bars:8,ch:'C D Bm Em C D G G',lead:'E6:2 G6:2 C7:4 B6:4 G6:4 | F#6:2 A6:2 D7:4 C7:4 A6:4 | B6:4 F#6:4 D6:4 B5:4 | E6:12 .:4 | E6:2 G6:2 C7:4 B6:4 A6:4 | F#6:2 A6:2 D7:4 C7:4 A6:4 | B6:4 D7:4 B6:4 G6:4 | G6:16',bass:'R.R.O.R.R.R.O.5.',dr:'epic',arp:'pad',fill:'c',leadSet:'bell'}}},
 lt_select:{bpm:112,lead:'bell',bass:'slap',swing:.12,order:['a'],loopFrom:0,secs:{
  a:{bars:4,ch:'Dmaj7 Bm7 Em7 A7',lead:'F#5:2 A5:1 D6:1 .:2 C#6:2 .:2 A5:1 F#5:1 E5:4 | D5:2 F#5:1 B5:1 .:2 A5:2 .:8 | E5:2 G5:1 B5:1 .:2 D6:2 .:2 B5:1 G5:1 F#5:4 | E5:2 G5:2 A5:2 C#6:2 E6:8',bass:'R..O.R.7..R.5.3.',dr:'funk',arp:'up8'}}},
 // Sainte-Foy : reel d'automne à l'accordéon
 lt_foy:{bpm:120,lead:'accord',bass:'round',swing:.15,order:['i','a','b','a'],loopFrom:1,secs:{
  i:{bars:2,ch:'Am Am',lead:'',bass:'R.5.R.5.R.5.O.5.',dr:'reel',arp:''},
  a:{bars:8,ch:'Am G Am Em Am G C,G Am',lead:'A5:2 E5:1 A5:1 C6:2 A5:2 B5:2 G5:2 E5:2 G5:2 | A5:2 C6:1 D6:1 E6:4 D6:2 C6:2 B5:2 G5:2 | A5:2 E5:1 A5:1 C6:2 A5:2 B5:2 G5:2 D6:4 | B5:2 G5:2 E5:4 E5:2 G5:2 B5:4 | A5:2 E5:1 A5:1 C6:2 A5:2 B5:2 G5:2 E5:2 G5:2 | A5:2 C6:1 D6:1 E6:4 G6:2 E6:2 D6:2 B5:2 | C6:2 E6:2 G6:2 E6:2 D6:2 B5:2 G5:2 B5:2 | A5:8 E5:4 A5:4',bass:'R.5.R.5.R.5.O.5.',dr:'reel',arp:'up8',fill:'a'},
  b:{bars:8,ch:'F G C Am F G E E',lead:'A5:1 G5:1 F5:2 A5:2 C6:2 F6:4 E6:2 D6:2 | B5:1 A5:1 G5:2 B5:2 D6:2 G6:4 F6:2 E6:2 | E6:2 D6:2 C6:2 G5:2 E5:2 G5:2 C6:4 | A5:12 .:4 | A5:1 G5:1 F5:2 A5:2 C6:2 F6:4 E6:2 D6:2 | B5:1 A5:1 G5:2 B5:2 D6:2 G6:4 F6:2 E6:2 | G#5:2 B5:2 E6:2 G#5:2 B5:2 E6:2 G#6:4 | E6:8 B5:4 G#5:4',bass:'R.OR.OR.R.OR.O5.',dr:'groove',arp:'pad',fill:'c',leadSet:'fiddle'}}},
 // Saint-Roch : funk du soir sur le boulevard
 lt_roch:{bpm:104,lead:'brass',bass:'slap',swing:.18,order:['i','a','b','a'],loopFrom:1,secs:{
  i:{bars:2,ch:'Cm7 Cm7',lead:'',bass:'R..R..O.R.7..5..',dr:'funk',arp:''},
  a:{bars:8,ch:'Cm7 Cm7 Fm7 G7 Cm7 Cm7 Abmaj7 G7',lead:'C5:2 .:1 Eb5:1 .:2 G5:2 Bb5:3 G5:1 .:4 | .:8 Bb5:1 C6:1 Bb5:2 G5:2 Eb5:2 | F5:2 .:1 Ab5:1 .:2 C6:2 Eb6:3 C6:1 .:4 | D6:2 B5:2 G5:2 F5:2 D5:4 G5:4 | C5:2 .:1 Eb5:1 .:2 G5:2 Bb5:3 G5:1 .:4 | .:8 C6:1 D6:1 Eb6:2 D6:2 C6:2 | Eb6:4 C6:2 Ab5:2 G5:4 Eb5:4 | D5:2 F5:2 G5:2 B5:2 D6:8',bass:'R..R..O.R.7..5..',dr:'funk',arp:'pad',fill:'a'},
  b:{bars:8,ch:'Abmaj7 Bb7 Gm7 Cm7 Abmaj7 Bb7 G7 G7',lead:'C6:4 Eb6:4 G6:6 F6:2 | D6:4 F6:4 Ab6:6 G6:2 | F6:4 D6:4 Bb5:4 G5:4 | C6:12 .:4 | C6:4 Eb6:4 G6:6 Ab6:2 | Bb6:4 Ab6:4 G6:4 F6:4 | G6:2 F6:2 D6:2 B5:2 G5:2 B5:2 D6:2 F6:2 | G6:8 .:8',bass:'R.OR.OR.R.OR.O5.',dr:'groove',arp:'both',fill:'c',leadSet:'bell'}}},
 // Vieux-Québec : clochettes d'hiver sur les remparts
 lt_vieux:{bpm:96,lead:'bell',bass:'round',order:['i','a','b','a'],loopFrom:1,secs:{
  i:{bars:4,ch:'Em Em C D',lead:'B4:4 E5:4 G5:4 B5:4 | C6:8 B5:8 | E5:4 G5:4 C6:8 | D6:8 F#5:8',bass:'R---------------',dr:'intro',arp:'pad'},
  a:{bars:8,ch:'Em C G D Em C Am B7',lead:'E5:3 F#5:1 G5:4 B5:6 A5:2 | G5:4 E5:4 C5:8 | D5:3 E5:1 G5:4 B5:4 D6:4 | C#6:2 D6:2 A5:4 F#5:8 | E5:3 F#5:1 G5:4 B5:6 C6:2 | E6:4 D6:2 C6:2 G5:8 | A5:3 B5:1 C6:4 E6:4 C6:4 | D#6:8 B5:8',bass:'R...R.5.R...R.5.',dr:'half',arp:'ud',fill:'b'},
  b:{bars:8,ch:'Am Am Em Em C D B7 B7',lead:'A5:4 C6:4 E6:8 | D6:2 C6:2 B5:2 A5:2 E5:8 | G5:4 B5:4 E6:8 | F#6:4 E6:4 B5:8 | G6:4 E6:4 C6:8 | A6:4 F#6:4 D6:8 | D#6:2 F#6:2 B6:4 A6:2 F#6:2 D#6:4 | B5:16',bass:'R.R.O.R.R.R.O.5.',dr:'groove',arp:'pad',fill:'c',leadSet:'cold'}}},
 // Limoilou : été dans les ruelles, sautillant
 lt_limo:{bpm:138,lead:'fm',bass:'round',order:['a','b','a'],loopFrom:0,secs:{
  a:{bars:8,ch:'F C Dm Bb F C Bb C',lead:'F5:1 .:1 A5:1 .:1 C6:2 A5:2 F5:2 A5:2 C6:4 | E5:1 .:1 G5:1 .:1 C6:2 G5:2 E5:2 G5:2 C6:4 | D5:1 .:1 F5:1 .:1 A5:2 D6:2 C6:2 A5:2 F5:4 | Bb5:2 A5:2 G5:2 F5:2 D5:4 .:4 | F5:1 .:1 A5:1 .:1 C6:2 A5:2 F5:2 A5:2 C6:4 | E5:1 .:1 G5:1 .:1 C6:2 E6:2 G6:4 E6:4 | F6:2 D6:2 Bb5:2 D6:2 F6:2 D6:2 Bb5:2 G5:2 | C6:4 E6:4 F6:8',bass:'R.5.O.5.R.5.O.5.',dr:'bouncy',arp:'',fill:'a'},
  b:{bars:8,ch:'Bb Bb F F Gm Gm C C',lead:'D6:2 D6:2 F6:2 D6:2 Bb5:4 F5:4 | G5:2 A5:2 Bb5:2 C6:2 D6:8 | C6:2 C6:2 F6:2 C6:2 A5:4 F5:4 | A5:2 Bb5:2 C6:2 D6:2 C6:8 | Bb5:2 Bb5:2 D6:2 Bb5:2 G5:4 D5:4 | G5:2 A5:2 Bb5:2 C6:2 D6:4 E6:4 | G6:4 E6:4 C6:4 E6:4 | G6:8 .:8',bass:'R.R.O.R.R.5.O.5.',dr:'house',arp:'up',fill:'r',leadSet:'bell'}}},
 // Charlesbourg : printemps au Trait-Carré, flûte
 lt_charl:{bpm:116,lead:'flute',bass:'slap',swing:.1,order:['a','b','a'],loopFrom:0,secs:{
  a:{bars:8,ch:'G D Em C G D C D',lead:'B5:4 A5:2 G5:2 D5:4 G5:4 | A5:4 F#5:2 E5:2 D5:8 | E5:2 F#5:2 G5:2 B5:2 E6:4 D6:4 | C6:4 B5:2 A5:2 G5:4 E5:4 | B5:4 A5:2 G5:2 D6:4 G6:4 | F#6:4 E6:2 D6:2 A5:8 | G5:2 A5:2 B5:2 C6:2 E6:4 D6:2 C6:2 | D6:12 .:4',bass:'R..R.OR.R..R.O5.',dr:'groove',arp:'up8',fill:'a'},
  b:{bars:8,ch:'C C G G Am Am D D',lead:'E6:2 D6:2 C6:2 G5:2 E5:4 G5:4 | C6:4 E6:4 G6:8 | D6:2 C6:2 B5:2 G5:2 D5:4 G5:4 | B5:4 D6:4 G6:8 | C6:2 B5:2 A5:2 E5:2 C5:4 E5:4 | A5:4 C6:4 E6:8 | F#6:2 E6:2 D6:2 A5:2 F#5:2 A5:2 D6:4 | D6:8 F#6:8',bass:'R.OR.OR.R.OR.O5.',dr:'bouncy',arp:'pad',fill:'c',leadSet:'bell'}}},
 // Les ponts : épique, le dernier chantier
 lt_ponts:{bpm:144,lead:'brass',bass:'synth',order:['i','a','b','a'],loopFrom:1,secs:{
  i:{bars:2,ch:'Dm Dm',lead:'',bass:'R---R---R---R.R.',dr:'war',arp:'pad'},
  a:{bars:8,ch:'Dm Bb C A Dm Bb Gm A',lead:'D5:4 F5:2 A5:2 D6:6 C6:2 | Bb5:4 A5:2 G5:2 F5:4 D5:4 | C5:4 E5:2 G5:2 C6:6 Bb5:2 | A5:12 C#6:4 | D6:4 F6:2 E6:2 D6:4 A5:4 | Bb5:4 D6:2 F6:2 Bb6:8 | A6:4 G6:2 F6:2 E6:4 D6:4 | C#6:4 E6:4 A6:8',bass:'RRORRORRRRORR5O5',dr:'epic',arp:'both',fill:'a'},
  b:{bars:8,ch:'Gm C F Dm Gm A Dm A',lead:'G5:2 Bb5:2 D6:4 G6:4 F6:2 D6:2 | E6:2 C6:2 G5:4 C6:4 E6:4 | F6:6 E6:2 C6:4 A5:4 | D6:16 | G6:2 F6:2 D6:2 Bb5:2 G5:4 Bb5:4 | A5:2 C#6:2 E6:2 G6:2 A6:8 | F6:4 D6:4 A5:4 F6:4 | E6:8 C#6:8',bass:'R.ORR.ORR.ORR.O5',dr:'war',arp:'up',fill:'c',leadSet:'fm'}}},
 // boss : le Maire Tramway arrive
 lt_boss:{bpm:162,lead:'fm',bass:'heavy',order:['i','a','b'],loopFrom:1,secs:{
  i:{bars:2,ch:'Bm F#',lead:'B4:1 B4:1 .:2 B4:1 B4:1 .:2 D5:2 C#5:2 B4:2 A#4:2 | F#4:16',bass:'RRRRRRRRRRRRRRRR',dr:'build',arp:''},
  a:{bars:8,ch:'Bm Bm G F# Bm Bm Em F#',lead:'B5:2 F#5:2 B5:2 D6:2 C#6:2 B5:2 F#5:4 | G5:2 A5:2 B5:2 D6:2 C#6:4 A#5:4 | B5:2 D6:2 G6:4 F#6:2 E6:2 D6:4 | C#6:2 A#5:2 F#5:4 C#6:8 | B5:2 F#5:2 B5:2 D6:2 C#6:2 B5:2 F#5:4 | D6:2 E6:2 F#6:2 A6:2 G6:4 F#6:4 | E6:2 G6:2 B6:4 A6:2 G6:2 E6:4 | F#6:2 E6:2 C#6:2 A#5:2 F#6:8',bass:'RRORRORRRRORR7O5',dr:'boss',arp:'up',fill:'a'},
  b:{bars:8,ch:'G A Bm Bm G A F# F#',lead:'D6:8 G6:8 | E6:8 A6:8 | F#6:16 | F#6:4 E6:4 D6:4 C#6:4 | D6:8 G6:8 | A6:8 C#7:8 | A#6:16 | F#6:16',bass:'R.ORR.ORR.ORR.O5',dr:'war2',arp:'both',fill:'c',leadSet:'brass'}}},
 // Survie : ça ne s'arrête jamais
 lt_surv:{bpm:150,lead:'gtr',bass:'synth',order:['a','b'],loopFrom:0,secs:{
  a:{bars:8,ch:'Am F G Am Am F G E',lead:'A5:2 A5:2 C6:2 A5:2 E6:4 D6:2 C6:2 | A5:2 F5:2 A5:2 C6:2 F6:4 E6:2 D6:2 | B5:2 G5:2 B5:2 D6:2 G6:4 F6:2 D6:2 | E6:8 .:4 A5:4 | A5:2 A5:2 C6:2 A5:2 E6:4 G6:2 E6:2 | F6:2 E6:2 D6:2 C6:2 A5:4 C6:4 | D6:2 B5:2 G5:2 B5:2 D6:4 G6:4 | G#6:8 E6:8',bass:'R.R.R.R.R.R.O.R.',dr:'drive',arp:'up',fill:'a'},
  b:{bars:4,ch:'F G Am Am',lead:'C6:8 F6:8 | D6:8 G6:8 | E6:16 | A6:16',bass:'RRORRORRRRORR5O5',dr:'rock',arp:'pad',fill:'c',leadSet:'brass'}}},
 // fin : le thème du titre, en fête
 lt_win:{bpm:124,lead:'brass',bass:'round',order:['a','b'],loopFrom:0,secs:{
  a:{bars:8,ch:'G D Em C G D C D',tr:0,lead:'G5:3 B5:1 D6:4 G6:4 F#6:2 E6:2 | D6:6 A5:2 F#5:4 A5:4 | B5:3 C6:1 D6:4 E6:4 G6:4 | E6:4 D6:2 C6:2 G5:8 | G5:3 B5:1 D6:4 G6:4 A6:2 B6:2 | A6:6 F#6:2 D6:4 A5:4 | C6:4 E6:4 G6:4 E6:4 | D6:4 F#6:4 G6:8',bass:'R...R.5.R...R.5.',dr:'half',arp:'both',fill:'a',leadSet:'accord'},
  b:{bars:4,ch:'C D G G',lead:'E6:8 G6:8 | F#6:8 A6:8 | G6:16 | .:16',bass:'R-------R-------',dr:'epic',arp:'pad'}}},
 lt_clear:{bpm:150,lead:'brass',bass:'synth',loop:false,order:['a'],secs:{a:{bars:3,ch:'G C,D G',lead:'G5:2 B5:2 D6:2 G6:2 B5:2 D6:2 G6:4 | E6:2 G6:2 C7:4 D6:2 F#6:2 A6:4 | G6:12 .:4',bass:'R.O.R.O.R.O.R.O.',dr:'house',arp:'up',crashEnd:1}}},
 lt_over:{bpm:84,lead:'cold',bass:'round',loop:false,order:['a'],secs:{a:{bars:3,ch:'Dm,C Bb,A Dm',lead:'A5:4 G5:4 F5:4 E5:4 | D5:4 C5:4 Bb4:4 C#5:4 | D5:14 .:2',bass:'R---R---R---R---',dr:'half',arp:'pad'}}}});

// ===== nouveaux effets sonores =====
Object.assign(SFX,{
 calc(x){const p=panOf(x);O('square',J(2093,.02),2093,.035,.07,{pan:p});O('square',J(2637,.02),2637,.035,.06,{pan:p,t:.045});},
 build(x){const p=panOf(x);Nz(.12,.4,'lowpass',1800,300,{pan:p});O('square',J(330),660,.08,.14,{pan:p,t:.03});O('square',990,990,.06,.1,{pan:p,t:.1});},
 upgrade(){notes([[523,0,.07],[659,.06,.07],[784,.12,.07],[1047,.18,.18]],'square',.13);notes([[1568,.24,.2]],'triangle',.12);},
 sell(x){const p=panOf(x);[0,.06,.12].forEach((t,i)=>O('square',J(1568-i*300,.02),1400-i*300,.07,.1,{pan:p,t}));},
 storm(){Nz(2.4,.55,'bandpass',300,2400,{q:.8,a:.4,force:1,rev:.6});Nz(2.4,.35,'highpass',4000,1500,{a:.6,force:1});O('sine',60,40,1.6,.5,{force:1});duck(.5,1.2);},
 referendum(){O('triangle',1319,1319,.6,.25,{force:1,rev:.5});O('triangle',1760,1760,.5,.15,{t:.12,force:1,rev:.5});for(let i=0;i<6;i++)Nz(.25,.12,'bandpass',J(700,.3),500,{q:2,t:.2+i*.12,force:1});O('sine',120,50,.25,.7,{t:.05,force:1});},
 pothole(x){const p=panOf(x);Nz(.3,.8,'lowpass',2500,120,{pan:p,dist:1});O('sine',J(90),30,.4,.8,{pan:p});for(let i=0;i<4;i++)Nz(.06,.25,'bandpass',J(1800,.4),900,{q:5,pan:p,t:.08+i*.05});},
 burrow(x){const p=panOf(x);O('sawtooth',J(80),60,.6,.18,{pan:p,dist:1,lp:700,vib:24});Nz(.6,.3,'lowpass',900,100,{pan:p,a:.05});},
 emerge(x){const p=panOf(x);Nz(.35,.5,'lowpass',2000,200,{pan:p,dist:1});O('square',J(120),240,.2,.16,{pan:p,lp:1200});},
 snow(x){const p=panOf(x);Nz(.35,.45,'highpass',J(2500),6000,{pan:p,a:.04});Nz(.3,.25,'bandpass',800,300,{q:1,pan:p});},
 leak(){O('square',392,392,.12,.14,{force:1});O('square',311,311,.25,.14,{t:.13,force:1});},
 klaxon(){for(let i=0;i<3;i++)O('square',1046,1046,.09,.11,{t:i*.16,force:1,lp:3000});},
 lobby(x){const p=panOf(x);O('square',J(1568),1568,.05,.06,{pan:p});O('square',J(2093),2093,.12,.06,{pan:p,t:.05});},
 record(){notes([[784,0],[988,.1],[1175,.2],[1568,.3],[1319,.45],[1568,.6,.5]],'square',.15);notes([[392,0,.3],[523,.3,.6]],'triangle',.25);}});
