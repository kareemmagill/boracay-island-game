// How people look: bodies, hair, hats and clothes, and the flat pictures made from them for the far crowd.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0290 LOOKS, LOOK_SW, LOOK_REG, LOOKS.forEach(), lookFor, regLook, personModel, RIG_MAX, rigModel, …
/* the cast: 34 people, each somebody. build, style (hair), x (what they carry) and man (how they move, see MAN in characters/figure.js) */
const LOOKS=[
 // the dad on holiday: loud shirt, white socks in sandals, camera on his belly
 {skin:'#e3a583',top:'#d23b32',topKind:'shirt',print:'#f6d34a',bottom:'#2f5fa8',bottomKind:'shorts',hair:'#5a3a24',hat:'cap',hatC:'#f4efe4',badge:'#2f7fd1',build:'heavy',tache:'#5a3a24',x:['camera','socks'],man:0,smile:'grin'},
 {skin:'#e0a77c',top:'#f6d34a',topKind:'dress',bottom:'#f6d34a',bottomKind:'none',hair:'#4a2e1c',long:true,hat:'sunhat',shades:true,x:['sling'],bagC:'#e0489a',man:1},
 // boatman
 {skin:'#a86b45',top:null,topKind:'none',bottom:'#f2832c',bottomKind:'trunks',hair:'#15110f',build:'slim',stubble:1,x:['towel'],towelC:'#2f7fd1',man:2,smile:'grin'},
 // films everything
 {skin:'#e8b48c',top:'#e0489a',topKind:'bikini',bottom:'#2fa3c8',bottomKind:'skirt',hair:'#d9ae5e',long:true,shades:true,x:['phone','flower'],man:11,smile:'grin'},
 // first beer before noon
 {skin:'#d59a78',top:'#f4efe4',topKind:'tank',bottom:'#6d6a72',bottomKind:'shorts',hair:'#1b1512',hat:'cap',hatC:'#2f5fa8',hatBack:1,shades:true,stubble:1,x:['beer','ink'],build:'strong',man:9},
 {skin:'#d29a6c',top:'#3aa655',topKind:'shirt',print:'#f4efe4',bottom:'#e8e2d4',bottomKind:'shorts',hair:'#2a1e18',hat:'straw',tache:'#2a1e18',x:['coconut'],man:9},
 // beach vendor: long sleeves against the sun, headscarf, everything she sells in the basket on her head
 {skin:'#9c6440',top:'#e8e2d4',topKind:'long',bottom:'#3b3a46',bottomKind:'pants',hair:'#15110f',hat:'basket',hatC:'#7fc8b8',fem:1,man:8,smile:'grin'},
 // on his way to the basketball court
 {skin:'#b07548',top:'#f2c230',topKind:'jersey',trim:'#6a2ca0',bottom:'#6a2ca0',bottomKind:'shorts',hair:'#15110f',hat:'headband',hatC:'#f4efe4',man:4,build:'slim'},
 // retired, first winter here: hands behind his back, missing nothing
 {skin:'#f0c6a4',top:'#8fc3e6',topKind:'polo',trim:'#f4efe4',bottom:'#c8b07a',bottomKind:'shorts',hair:'#c9c6c0',hat:'bucket',hatC:'#e8e2d4',old:1,build:'heavy',x:['socks','glasses'],tache:'#d8d5cf',man:3},
 // backpacker
 {skin:'#e9bb94',top:'#4f7a3a',topKind:'tank',bottom:'#5a5f6b',bottomKind:'shorts',hair:'#8a5a2b',pack:'#c4562a',hat:'headband',hatC:'#e8372c',beard:'#8a5a2b',build:'slim',man:10},
 // surfer in a rash guard
 {skin:'#c4875a',top:'#1f8fa8',topKind:'rash',bottom:'#15131a',bottomKind:'trunks',hair:'#d6b060',style:'quiff',x:['zinc'],build:'strong',man:2},
 // sarong over a bikini
 {skin:'#ddae86',top:'#f2832c',topKind:'bikini',bottom:'#e0489a',bottomKind:'sarong',hair:'#3a2418',long:true,hat:'straw',bandC:'#e0489a',shades:true,x:['coconut'],man:9},
 {skin:'#7a4a2e',top:'#f4efe4',topKind:'shirt',bottom:'#2f5fa8',bottomKind:'pants',hair:'#0f0c0b',tache:'#0f0c0b',x:['watch'],man:0,smile:'grin'},
 // fell asleep in the sun
 {skin:'#f0a28a',top:'#e8372c',topKind:'bikini',bottom:'#e8372c',bottomKind:'none',hair:'#e6c878',long:true,style:'bob',shades:true,x:['zinc'],man:6,smile:'flat'},
 // cannot hear you
 {skin:'#a86b45',top:'#2b2b33',topKind:'tank',bottom:'#3aa655',bottomKind:'trunks',hair:'#15110f',x:['phones','chain'],gearC:'#e8372c',man:7,smile:'grin'},
 {skin:'#d6a27a',top:'#7fc8b8',topKind:'dress',bottom:'#7fc8b8',bottomKind:'none',hair:'#1b1512',hat:'scarf',hatC:'#f6d34a',fem:1,x:['phone'],man:5},
 // golf shirt, bald patch, important call any minute
 {skin:'#e4b893',top:'#f4efe4',topKind:'polo',trim:'#2f5fa8',bottom:'#2f5fa8',bottomKind:'shorts',hair:'#4a2e1c',style:'bald',shades:true,build:'heavy',x:['watch','phone'],man:5},
 {skin:'#5e3a26',top:'#e0489a',topKind:'tank',bottom:'#2fa3c8',bottomKind:'skirt',hair:'#0f0c0b',style:'afro',x:['flower'],flowerC:'#f6d34a',man:4,fem:1,smile:'grin'},
 {skin:'#c08055',top:'#2f7fd1',topKind:'jersey',trim:'#f4efe4',bottom:'#2f7fd1',bottomKind:'shorts',hair:'#1b1512',hat:'cap',hatC:'#f4efe4',hatBack:1,man:4},
 // took his T-shirt off on day three
 {skin:'#ee9a80',top:null,topKind:'none',bottom:'#c23a2c',bottomKind:'trunks',hair:'#b8602e',shades:true,build:'heavy',beard:'#b8602e',x:['tan','zinc'],man:6,smile:'flat'},
 // birdwatcher
 {skin:'#d2a07a',top:'#8c9a6a',topKind:'long',bottom:'#c8b07a',bottomKind:'pants',hair:'#c9c6c0',hat:'bucket',hatC:'#5f7a3a',old:1,x:['camera','glasses'],build:'old',man:3},
 // lost, but the phone knows
 {skin:'#e8b48c',top:'#c23a2c',topKind:'tee',bottom:'#23202a',bottomKind:'shorts',hair:'#6a4a32',pack:'#2f5fa8',x:['phone','socks'],glasses:1,man:5},
 {skin:'#8e5a38',top:'#f6d34a',topKind:'bikini',bottom:'#f6d34a',bottomKind:'none',hair:'#15110f',long:true,hat:'sunhat',bandC:'#2fa3c8',x:['sling'],bagC:'#e8c88a',man:1,smile:'grin'},
 {skin:'#efc3a0',top:'#f4efe4',topKind:'long',bottom:'#8fc3e6',bottomKind:'sarong',hair:'#c9c6c0',style:'bun',hat:'sunhat',bandC:'#6a2ca0',shades:true,old:1,x:['sling'],bagC:'#6a2ca0',man:3},
 // more swimwear, each one different: one-piece swimsuits (topKind 'swim', an optional trim band), bikinis, trunks and board shorts
 {skin:'#e8b48c',top:'#1f8fa8',topKind:'swim',trim:'#f4efe4',bottom:null,bottomKind:'none',hair:'#2a1e18',style:'bun',shades:true,x:['towel'],towelC:'#f2832c',man:1},
 {skin:'#9c6440',top:'#e8372c',topKind:'swim',bottom:null,bottomKind:'none',hair:'#15110f',style:'pony',man:4,smile:'grin'},
 {skin:'#f3cfb4',top:'#15131a',topKind:'swim',trim:'#f6d34a',bottom:null,bottomKind:'none',hair:'#e6c878',long:true,hat:'sunhat',bandC:'#15131a',shades:true,x:['coconut'],man:9},
 {skin:'#c4875a',top:'#7fc8b8',topKind:'bikini',bottom:'#7fc8b8',bottomKind:'none',hair:'#4a2e1c',style:'pony',hat:'cap',hatC:'#f4efe4',x:['phones'],gearC:'#7fc8b8',man:7},
 {skin:'#d6a27a',top:'#6a2ca0',topKind:'bikini',bottom:'#f2832c',bottomKind:'none',hair:'#15110f',style:'braids',shades:true,man:1,smile:'grin'},
 {skin:'#f4c9ac',top:'#f4efe4',topKind:'bikini',bottom:'#2f7fd1',bottomKind:'none',hair:'#b8602e',long:true,hat:'straw',bandC:'#2f7fd1',x:['phone'],man:11},
 // gym twice a day
 {skin:'#7a4a2e',top:null,topKind:'none',bottom:'#f6d34a',bottomKind:'trunks',hair:'#0f0c0b',shades:true,build:'strong',x:['chain','ink'],man:2},
 {skin:'#e0a77c',top:null,topKind:'none',bottom:'#3aa655',bottomKind:'shorts',hair:'#8a5a2b',hat:'cap',hatC:'#2f7fd0',build:'heavy',x:['beer'],stubble:1,man:9,smile:'grin'},
 // just back from the reef
 {skin:'#b07548',top:null,topKind:'none',bottom:'#e0489a',bottomKind:'shorts',hair:'#15110f',long:true,style:'dreads',beard:'#15110f',x:['mask'],man:2,fem:0,smile:'grin'},
 {skin:'#f0c6a4',top:'#e0489a',topKind:'swim',bottom:null,bottomKind:'none',hair:'#c9c6c0',hat:'sunhat',shades:true,old:1,build:'heavy',man:3,smile:'grin'},
 // 2.28: the T-shirt people. Their shirts are printed by CLOTH, so no two of them match
 // came for a week, stayed three years
 {skin:'#c98a5e',top:'#f58a27',topKind:'tee',bottom:'#4b5a6b',bottomKind:'shorts',hair:'#d6b060',long:true,style:'dreads',beard:'#c9974a',build:'slim',x:['chain','ink'],man:7,smile:'grin'},
 // the organiser: sunglasses up, bag across, everybody's passport in it
 {skin:'#e9bd9b',top:'#f4efe4',topKind:'tee',bottom:'#5f86b8',bottomKind:'shorts',hair:'#6b3a20',style:'pony',fem:1,shades:true,x:['sling','watch'],bagC:'#d42f35',man:5},
 // big smile, second mango shake of the morning
 {skin:'#8a5636',top:'#f5c22e',topKind:'tee',bottom:'#3f8fd6',bottomKind:'skirt',hair:'#0f0c0b',style:'braids',fem:1,x:['coconut','flower'],flowerC:'#ef5fa7',man:9,smile:'grin'},
 // the lad who rents out the paddle boards
 {skin:'#9a5f3a',top:'#169a94',topKind:'tee',bottom:'#d42f35',bottomKind:'trunks',hair:'#15110f',hat:'cap',hatC:'#23252e',hatBack:1,build:'strong',x:['watch'],man:2,smile:'grin'},
 // grandad on tour, with a T-shirt from every stop
 {skin:'#efc2a2',top:'#3f8fd6',topKind:'tee',bottom:'#c8b07a',bottomKind:'shorts',hair:'#d8d5cf',style:'bald',beard:'#d8d5cf',old:1,build:'heavy',x:['glasses','socks','camera'],man:3,smile:'grin'},
 // headphones, bucket hat, not listening
 {skin:'#e2b48c',top:'#a98be0',topKind:'tee',bottom:'#23252e',bottomKind:'pants',hair:'#1b1512',hat:'bucket',hatC:'#8cc63f',build:'slim',x:['phones'],gearC:'#f4efe4',man:7},
 // taking a picture of her lunch
 {skin:'#d9a67c',top:'#ef5fa7',topKind:'tee',bottom:'#f4efe4',bottomKind:'shorts',hair:'#15110f',long:true,style:'bob',fem:1,glasses:1,hat:'straw',bandC:'#169a94',x:['phone'],man:11,smile:'grin'},
 // built like a door, soft as butter
 {skin:'#5e3a26',top:'#d42f35',topKind:'tee',bottom:'#6d6a72',bottomKind:'shorts',hair:'#0f0c0b',beard:'#0f0c0b',build:'strong',shades:true,x:['beer','watch'],man:0,smile:'grin'}];
/* who wears swimwear: LOOK_SW (bikinis, swimsuits, bare chests, rash guards) and LOOK_REG (the rest); lookFor(p, r) picks one,
   swimwear with chance p. The sea is all swimwear, the sand about half, the beachfront path a fifth, inland none. */
const LOOK_SW=[],LOOK_REG=[];LOOKS.forEach((o,i)=>(['none','bikini','swim','rash'].includes(o.topKind)?LOOK_SW:LOOK_REG).push(i));
const lookFor=(p,r)=>{const L=r()<p?LOOK_SW:LOOK_REG;return L[Math.floor(r()*L.length)]},regLook=i=>LOOKS[LOOK_REG[((i|0)%LOOK_REG.length+LOOK_REG.length)%LOOK_REG.length]];
/* the shirt numbers of people without a walker's: from where they lie, and from the fraction on a body's look */
const lieSeed=(x,z)=>{const q=Math.sin(x*12.9898+z*78.233)*43758.5453;return q-Math.floor(q)},bodySeed=v=>{const f=v-Math.floor(v);return f<.004?-1:(f-.01)/.98};
/* in the crowd the flowers on a holiday shirt come from CLOTH, not from the look */
const crowdLook=o=>o.print?Object.assign({},o,{print:null}):o;
/* a person from a look, standing at 0,0 and facing +z. q: 2 the main characters, 1 people you meet, 0 the crowd. All built in characters/figure.js */
function personModel(o,q){if(o.hero)return FIG.model(o,2);const P=Object.assign({},o),k=P.topKind,b=P.bottomKind;
 if(P.man==null&&!P.plain){/* sellers, staff, crew and so on: a look without a character of its own gets one, always the same for the same look */
  let h=7;for(const c of [P.skin,P.top,P.topKind,P.bottom,P.hair,P.hat].join('|'))h=(h*31+c.charCodeAt(0))%9973;const pick=(n,k)=>Math.floor(h/k)%n,man=!P.long&&!P.fem&&!['dress','bikini','swim'].includes(k);
  if(!P.build)P.build=['','slim','','heavy','strong',''][pick(6,1)];P.man=[0,2,4,0,1][pick(5,6)];if(man&&!P.beard&&!P.tache){const f=pick(5,30);if(f===0)P.tache=P.hair;else if(f===1)P.stubble=1}
  if(!P.smile)P.smile=['grin','','','grin'][pick(4,150)]||undefined;if(!P.x&&pick(3,50)===0)P.x=['watch']}
 if(P.fem==null)P.fem=['dress','bikini','swim'].includes(k)||b==='skirt'||b==='sarong'||(P.long&&!P.beard)?1:0;
 if(P.fem&&(!k||k==='none')){P.topKind='bikini';P.top=P.top||P.bottom||'#2f7fd1'}
 if(b==='long')P.bottomKind='pants';if(P.glasses)P.x=(P.x||[]).concat('glasses');if(P.trim&&k==='tee')delete P.trim;
 return FIG.model(P,q==null?1:q)}
// One draw call per figure: every mesh under root (a personModel's g, or any group of meshes hung from groups) is
// merged into one vertex-coloured toon mesh, and each vertex follows the matrix of the group it hung from (uPart).
// Re-pose the original groups (rotation, position) and call pose(); keep root out of any rendered scene. The
// original meshes' geometries and materials are disposed; root keeps working as the skeleton.
/* CLOTH (2.28): what people's shirts are printed with. Everybody has a number (seed, 0 to 1; -1 = exactly the colours of their look) that picks
   the colour of their shirt, a second colour and a pattern: stripes, tie-dye, hibiscus, palm leaves, checks, dots, colour blocks, or one of eight
   chest prints drawn below. All on the graphics card, on the points figure.js marked as cloth (aCl); the far flat pictures use the same colours */
const CLOTH=(()=>{
 const PAL=['#f4efe4','#23252e','#1f3b6e','#3f8fd6','#169a94','#ef6a4e','#d42f35','#f5c22e','#8cc63f','#ef5fa7','#a98be0','#f58a27','#5f7a3a','#9aa0a8','#4fd0d0','#ffe3a8'].map(c=>new THREE.Color(c));
 /* eight chest prints, all made up for this game */
 const draw=()=>{const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const x=cv.getContext('2d'),S=256,T=(s,y,z,c,w)=>{x.font='900 '+z+'px "Arial Black",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(s,128,y,w||236)},
   disc=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()},wave=(y,h,n,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(24,y+40);for(let i=0;i<=40;i++)x.lineTo(24+i*5.2,y+Math.sin(i/40*Math.PI*2*n)*h);x.lineTo(232,y+40);x.closePath();x.fill()},
   palm=(a,b,h,c)=>{x.strokeStyle=c;x.lineCap='round';x.lineWidth=9;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+4,b-h*.6,a+20,b-h);x.stroke();for(let i=0;i<7;i++){const q=-2.9+i*.45;x.lineWidth=8;x.beginPath();x.moveTo(a+20,b-h);x.quadraticCurveTo(a+20+Math.cos(q)*34,b-h+Math.sin(q)*34-8,a+20+Math.cos(q)*56,b-h+Math.sin(q)*36+16);x.stroke()}};
  const A=[
   ()=>{const g=x.createLinearGradient(0,30,0,200);g.addColorStop(0,'#ffd23a');g.addColorStop(1,'#f0476a');disc(128,112,88,g);x.globalCompositeOperation='destination-out';for(let i=0;i<5;i++)x.fillRect(30,128+i*16,200,3+i*1.6);x.globalCompositeOperation='source-over';palm(112,204,120,'#16302c');T('SUNSET',230,34,'#f58a27')},
   ()=>{T('BORACAY',84,58,'#1f8fc0');wave(140,10,2.5,'#19b5b0');wave(166,10,2.5,'#f4efe4');wave(184,9,2.5,'#1f8fc0')},
   ()=>{x.font='900 92px "Arial Black",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#23252e';x.fillText('I',58,68);x.fillStyle='#e0303a';x.beginPath();x.moveTo(150,108);x.bezierCurveTo(70,62,112,14,150,48);x.bezierCurveTo(188,14,230,62,150,108);x.fill();T('BORA',164,78,'#23252e')},
   ()=>{x.fillStyle='#2f9e62';for(const [a,b,r] of [[72,84,.8],[184,84,-.8],[82,178,-.7],[174,178,.7]]){x.save();x.translate(a,b);x.rotate(r);x.beginPath();x.ellipse(0,0,34,15,0,0,7);x.fill();x.restore()}disc(128,46,21,'#2f9e62');x.fillStyle='#1c6b46';x.beginPath();x.ellipse(128,130,56,68,0,0,7);x.fill();x.strokeStyle='#9bd86a';x.lineWidth=6;x.beginPath();x.moveTo(128,66);x.lineTo(128,194);x.moveTo(80,104);x.lineTo(176,104);x.moveTo(76,152);x.lineTo(180,152);x.stroke()},
   ()=>{x.fillStyle='#2f6fd8';x.beginPath();x.moveTo(122,22);x.lineTo(122,164);x.lineTo(34,164);x.closePath();x.fill();x.fillStyle='#f5c22e';x.beginPath();x.moveTo(134,46);x.lineTo(214,164);x.lineTo(134,164);x.closePath();x.fill();x.fillStyle='#d42f35';x.beginPath();x.moveTo(28,174);x.quadraticCurveTo(128,206,228,174);x.lineTo(200,196);x.quadraticCurveTo(128,214,56,196);x.closePath();x.fill();T('PARAW',232,34,'#1f3b6e')},
   ()=>{x.save();x.translate(128,96);x.rotate(-.5);const g=x.createLinearGradient(-60,-50,60,50);g.addColorStop(0,'#ffe04a');g.addColorStop(1,'#f47b20');x.fillStyle=g;x.beginPath();x.ellipse(0,0,76,54,0,0,7);x.fill();x.restore();x.fillStyle='#3aa655';x.beginPath();x.ellipse(186,38,34,13,-.5,0,7);x.fill();T('MANGO',182,52,'#f47b20');T('EVERYTHING',224,28,'#3aa655')},
   ()=>{x.fillStyle='#e0489a';x.beginPath();x.moveTo(40,96);x.quadraticCurveTo(128,-20,216,96);x.quadraticCurveTo(128,44,40,96);x.fill();x.strokeStyle='#23252e';x.lineWidth=3;x.beginPath();x.moveTo(44,94);x.lineTo(124,176);x.lineTo(212,94);x.stroke();disc(124,166,10,'#23252e');x.lineWidth=11;x.lineCap='round';x.beginPath();x.moveTo(124,176);x.lineTo(136,198);x.stroke();x.strokeStyle='#19b5b0';x.beginPath();x.moveTo(100,210);x.lineTo(172,202);x.stroke();T('SEND IT',236,32,'#19b5b0')},
   ()=>{T('ISLAND',66,60,'#f58a27');T('TIME',122,72,'#ef5fa7');T('NO SHOES. NO RUSH.',176,20,'#3f8fd6');for(let i=0;i<5;i++)disc(64+i*32,206,8,['#f58a27','#f5c22e','#3aa655','#19b5b0','#ef5fa7'][i])}];
  A.forEach((f,i)=>{x.save();x.beginPath();x.rect(i%4*S+2,(i>>2)*S+2,S-4,S-4);x.clip();x.translate(i%4*S,(i>>2)*S);f();x.restore()});
  const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=LOWQ?2:4;t.generateMipmaps=true;t.premultiplyAlpha=true;return t};
 let tx=null;const U={uPal:{value:PAL},get uGr(){return{value:tx||(tx=draw())}}};
 /* which pattern (0 plain, 1 wide stripes, 2 thin stripes, 3 tie-dye, 4 hibiscus, 5 palm leaves, 6 checks, 7 dots, 8 colour block, 9 sunset fade, 10 zigzag, 20-27 chest print) and which two colours */
 const PICK=`uniform vec3 uPal[16];
vec3 clH(float s){return fract(s*vec3(91.7,457.3,1733.1)+vec3(.13,.57,.29));}
float clL(vec3 c){return dot(c,vec3(.3,.6,.1));}
float clPat(float k,vec3 h){float r=h.z;
 if(k<1.5)return r<.10?0.:r<.20?1.:r<.29?2.:r<.41?3.:r<.48?8.:r<.53?9.:20.+floor((r-.53)/.4701*8.);
 if(k<2.5)return r<.42?4.:r<.70?5.:r<.82?6.:r<.92?1.:10.;
 if(k<3.5)return r<.40?0.:r<.62?2.:r<.80?8.:1.;
 if(k<4.5)return r<.36?4.:r<.52?7.:r<.68?3.:r<.80?10.:r<.90?5.:0.;
 return r<.40?0.:r<.54?2.:r<.68?7.:r<.84?4.:10.;}
void clCol(vec3 h,out vec3 A,out vec3 B){float i=min(15.,floor(h.x*16.));A=uPal[int(i)];float j=mod(i+3.+floor(h.y*10.),16.);B=uPal[int(j)];if(abs(clL(A)-clL(B))<.22)B=clL(A)>.5?vec3(.10,.17,.33):vec3(.96,.92,.82);}
`;
 const VS='attribute float aCl;varying vec4 vClP;varying vec3 vClA;varying vec4 vClB;\n'+PICK+`void clothV(vec3 p,vec3 own,float seed){
 vClP=vec4(p,0.);vClA=vec3(-1.);vClB=vec4(0.);if(aCl<.5||seed<0.)return;float sl=step(8.,aCl),k=floor(aCl-8.*sl),bm=fract(aCl)/.9;vec3 h=clH(seed),A,B;clCol(h,A,B);float d=clPat(k,h);
 if(k>4.5){if(d<.5)return;A=own;if(abs(clL(A)-clL(B))<.22)B=clL(A)>.5?vec3(.10,.17,.33):vec3(.96,.92,.82);vClB.w=1.;}else vClB.w=max(own.r,max(own.g,own.b))/max(bm,.02);
 if(sl>.5&&(d>19.||d>7.5&&d<8.5))d=0.;vClP.w=d;vClA=A;vClB.rgb=B;}
`;
 const FS=`uniform sampler2D uGr;varying vec4 vClP;varying vec3 vClA;varying vec4 vClB;
float clL(vec3 c){return dot(c,vec3(.3,.6,.1));}
float clE(float x,float t,float w){return smoothstep(t-w,t+w,x);}
vec3 clothF(vec3 c){float d=floor(vClP.w+.5);vec2 u=vec2(vClP.x/.262+.5,(vClP.y-1.075)/.262);float gn=max(0.,d-20.);vec4 g=texture2D(uGr,vec2((mod(gn,4.)+u.x)*.25,1.-(floor(gn/4.)+1.-u.y)*.5));if(vClA.r<-.01)return c;float r=length(vClP.xz),a=atan(vClP.x,vClP.z),y=vClP.y,m=0.;vec2 q=vec2(a*max(r,.05),y);vec3 A=vClA,B=vClB.rgb,W=vec3(.97,.94,.88);
 float fw=clamp(length(fwidth(vClP.xyz)),.0005,.05);
 if(d<.5)return A*vClB.w;
 if(d<1.5){m=clE(abs(fract(y*10.)-.5)*2.,.5,min(.5,fw*20.));}
 else if(d<2.5){m=mix(clE(abs(fract(y*27.)-.5)*2.,.62,min(.38,fw*54.)),.38,clamp(fw*30.-.4,0.,1.));}
 else if(d<3.5){vec2 v=vec2(q.x-.03,y-1.20);float l=length(v),t=atan(v.y,v.x),s=l*34.+t*1.6+sin(t*9.+l*40.)*.5;float e=.5+.5*sin(s);return mix(mix(A,B,smoothstep(.25,.75,e)),W,smoothstep(.80,.98,.5+.5*sin(s*.5+1.3))*.8)*vClB.w;}
 else if(d<4.5){vec2 g=q*vec2(9.5,9.);g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),f=fract(g)-.5;float z=fract(sin(dot(i,vec2(12.9,78.2)))*437.5);f+=(vec2(z,fract(z*7.3))-.5)*.22;float l=length(f),t=atan(f.y,f.x)+z*6.28,w=fw*10.;
  float p=1.-clE(l,.25+.13*abs(cos(t*2.5)),w);vec2 f2=fract(g+vec2(.5,.52))-.5;float lf=1.-clE(length(f2*vec2(1.,2.6)*mat2(.7,.7,-.7,.7)),.30,w);vec3 o=mix(A,mix(A,vec3(.12,.36,.22),.75),lf);o=mix(o,B,p);return mix(o,vec3(1.,.86,.3),1.-clE(l,.085,w))*vClB.w;}
 else if(d<5.5){vec2 g=q*vec2(6.2,5.6);g.x+=.5*mod(floor(g.y),2.);float z=fract(sin(dot(floor(g),vec2(12.9,78.2)))*437.5);vec2 f=fract(g)-.5;float t=(z-.5)*2.4;f=mat2(cos(t),sin(t),-sin(t),cos(t))*f;float b=abs(f.x),w=fw*6.,en=.40*sqrt(max(0.,1.-f.y*f.y*4.8)),v=step(.36,abs(fract((f.y+b*.9)*11.)-.5)*2.);m=(1.-clE(b,en,w))*max(v,1.-clE(b,.022,w));m=mix(m,.42,clamp(fw*22.-.4,0.,1.));}
 else if(d<6.5){float w=min(.5,fw*40.);m=(clE(abs(fract(q.x*20.)-.5)*2.,.5,w)+clE(abs(fract(y*20.)-.5)*2.,.5,w))*.45;}
 else if(d<7.5){vec2 g=q*24.;g.x+=.5*mod(floor(g.y),2.);m=1.-clE(length(fract(g)-.5),.26,min(.24,fw*24.));}
 else if(d<8.5){float w=fw;m=clE(y,1.235,w);float l=clE(y,1.215,w)*(1.-m);return mix(mix(A,B,m),W,l)*vClB.w;}
 else if(d<9.5){m=smoothstep(.96,1.40,y);}
 else if(d<10.5){m=clE(abs(fract(y*13.+abs(fract(q.x*11.)-.5)*1.1)-.5)*2.,.55,min(.45,fw*26.));}
 else{if(vClP.z>0.&&u.x>.01&&u.x<.99&&u.y>.01&&u.y<.99&&g.a>.02){vec3 k=g.rgb/g.a;float lg=clL(k)-clL(A);if(abs(lg)<.13)k=clL(A)>.45?k*.45:mix(k,vec3(1.),.6);return mix(A,k,min(1.,g.a*1.15))*vClB.w;}return A*vClB.w;}
 return mix(A,B,m)*vClB.w;}
`;
 /* one flat colour for the same shirt far away */
 const FAR=PICK+'vec3 clFar(float s){vec3 h=clH(s),A,B;clCol(h,A,B);float d=clPat(1.,h);return d>.5&&d<9.5?mix(A,B,d>7.5?.5:.42):A;}\n';
 return{U,VS,FS,FAR,PAL,put:s=>{s.uniforms.uPal=U.uPal;s.uniforms.uGr=U.uGr}}})();
const RIG_MAX=16;   /* the shader is made for 8 or for 16 groups, whichever is enough */
function rigModel(root,clip,bake){
 const fig=root.userData.fig||null,nodes=[],P=[],N=[],C=[],K=[],Q=[],I=[],col=new THREE.Color();if(fig)FIG.adopt(fig);root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh)nodes.push(o)});
 if(nodes.length>RIG_MAX)throw new Error('rigModel: more than '+RIG_MAX+' groups');
 const MAX=nodes.length>8?16:8;
 root.traverse(o=>{if(!o.isMesh)return;const k=nodes.indexOf(o.parent);if(k<0)throw new Error('rigModel: a mesh hangs from a mesh');
  const g=o.geometry.clone();g.applyMatrix4(o.matrix);
  const pa=g.attributes.position,na=g.attributes.normal,ca=o.material.vertexColors&&g.attributes.color,b=P.length/3,ix=g.index;col.set(o.material.color||0xffffff);
  for(let i=0;i<pa.count;i++){P.push(pa.getX(i),pa.getY(i),pa.getZ(i));N.push(na.getX(i),na.getY(i),na.getZ(i));if(ca)C.push(col.r*ca.getX(i),col.g*ca.getY(i),col.b*ca.getZ(i));else C.push(col.r,col.g,col.b);K.push(k);const w=g.attributes.aCl?g.attributes.aCl.getX(i):0;Q.push(w);
   if(bake&&w>.5&&w%8<5){const e=C.length,m=Math.max(C[e-3],C[e-2],C[e-1])/Math.max(.02,w%1/.9);C[e-3]=C[e-2]=C[e-1]=Math.min(1,m)*.9}}
  if(ix)for(let i=0;i<ix.count;i++)I.push(b+ix.getX(i));else for(let i=0;i<pa.count;i++)I.push(b+i);
  g.dispose();o.geometry.dispose();[].concat(o.material).forEach(m=>{if(!m.userData.keep)m.dispose()})});
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setAttribute('aPart',new THREE.Float32BufferAttribute(K,1));geo.setAttribute('aCl',new THREE.Float32BufferAttribute(Q,1));geo.setIndex(I);
 const seed={value:-1},U={value:Array.from({length:MAX},()=>new THREE.Matrix4())},mat=toon({vertexColors:true}),pre='attribute float aPart;uniform mat4 uPart['+MAX+'];mat4 rigM(){return uPart[int(aPart+.5)];}\n';if(clip)mat.clippingPlanes=clip;
 mat.onBeforeCompile=s=>{s.uniforms.uPart=U;
  /* bake: for the far pictures. Shirts come out white and a little see-through, which marks them to be coloured when they are drawn */
  if(bake){s.vertexShader='attribute float aCl;varying float vBk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBk=aCl>.5&&mod(aCl,8.)<5.?.8:1.;');s.fragmentShader='varying float vBk;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.a=vBk>.9?1.:.8;\n#include <tonemapping_fragment>')}
  else{CLOTH.put(s);s.uniforms.uSeed=seed;s.vertexShader=CLOTH.VS+'uniform float uSeed;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nclothV(position,color,uSeed);');s.fragmentShader=CLOTH.FS+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=clothF(diffuseColor.rgb);')}
  s.vertexShader=pre+s.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=(rigM()*vec4(objectNormal,0.)).xyz;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(rigM()*vec4(transformed,1.)).xyz;')};
 mat.customProgramCacheKey=()=>'rig'+MAX+(bake?'b':'');
 const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;
 // its shadow follows the pose too (only used where castShadow is turned on)
 const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dm.onBeforeCompile=s=>{s.uniforms.uPart=U;
  s.vertexShader=pre+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(rigM()*vec4(transformed,1.)).xyz;')};
 dm.customProgramCacheKey=()=>'rigDepth'+MAX;mesh.customDepthMaterial=dm;
 /* only the groups the rig uses (parents come first in nodes), not the merged-away meshes. A FIG figure adds its own small movements on top */
 const pose=()=>{if(fig)FIG.live(fig);for(let i=0;i<nodes.length;i++){const n=nodes[i];if(n.matrixAutoUpdate)n.updateMatrix();if(n.parent)n.matrixWorld.multiplyMatrices(n.parent.matrixWorld,n.matrix);else n.matrixWorld.copy(n.matrix);if(n.userData.hide&&!n.visible)U.value[i].makeScale(0,0,0);else U.value[i].copy(n.matrixWorld)}
  if(fig){(fig.headW||(fig.headW=new THREE.Matrix4())).copy(fig.head.matrixWorld);if(fig.worn)fig.worn.matrix.copy(fig.headW);FIG.undo(fig)}};pose();
 return {mesh,pose,max:MAX,pre,U,seed};
}
function disposeScene(sc){sc.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>m.dispose())})}
// render a set of poses into a sheet of cells. setup(col,row) returns [scene,camera] for
// the cell; it should re-pose models built once (rigModel) rather than build new ones. All cells go into ONE
// render target the size of the sheet (its viewport and scissor pick the cell: in r128 these are render-target
// pixels, unlike R.setViewport, which is scaled by the pixel ratio and is reset by setRenderTarget), then one
// readback.
let BAKE_MS=0;
//@@ 0310 bakeCells, bakePaged, lightScene, PEOPLE_VS, peopleMesh
function bakeCells(cols,rows,CWp,CHp,setup,keep){
 const T0=performance.now(),W=CWp*cols,H=CHp*rows,buf=new Uint8Array(W*H*4);
 const rt=new THREE.WebGLRenderTarget(W,H,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false,depthBuffer:true,stencilBuffer:false});
 const prev=R.getRenderTarget(),cc=R.getClearColor(new THREE.Color()),ca=R.getClearAlpha(),sh=R.shadowMap.enabled,lc=R.localClippingEnabled;
 R.setClearColor(0,0);R.shadowMap.enabled=false;R.localClippingEnabled=true;
 try{
  rt.viewport.set(0,0,W,H);rt.scissorTest=false;R.setRenderTarget(rt);R.clear();rt.scissorTest=true;
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const [sc,cam]=setup(col,row),x=col*CWp,y=H-(row+1)*CHp;   // GL counts rows from the bottom
   rt.viewport.set(x,y,CWp,CHp);rt.scissor.set(x,y,CWp,CHp);R.setRenderTarget(rt);R.render(sc,cam)}
  R.readRenderTargetPixels(rt,0,0,W,H,buf);
 }finally{R.setRenderTarget(prev);R.setClearColor(cc,ca);R.shadowMap.enabled=sh;R.localClippingEnabled=lc;rt.dispose()}
 // hard-edge the alpha (2.28: no more dark line round people); a shirt keeps its mark (alpha 204)
 /* 2.34: in place, in the one copy that was read back, and handed over right away. It used to go through a canvas and a second copy,
    and all eight sheets waited in memory together until they were first seen */
 for(let s=0;s<buf.length;s+=4){const a=buf[s+3];if(a>100)buf[s+3]=a>150&&a<230?204:255;else buf[s]=buf[s+1]=buf[s+2]=buf[s+3]=0}
 let can=null;if(keep){can=document.createElement('canvas');can.width=W;can.height=H;const cx=can.getContext('2d'),img=cx.createImageData(W,H);for(let y=0;y<H;y++)img.data.set(buf.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);cx.putImageData(img,0,0)}
 BAKE_MS+=performance.now()-T0;
 const tex=new THREE.DataTexture(buf,W,H,THREE.RGBAFormat);tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;if(!keep)MEMO.now(tex);return {tex,canvas:can};
}
// bakePaged(n items, per columns each, rows, cell w, cell h, setup(globalCol,row)) -> {tex:[...], canvas, canvases, per: columns per page}
/* the shader side of a paged sheet: as many pictures as the sheet has pages (light mode has more, smaller pages) and pg(uv), which reads the page vPg */
const PGMAX=8,pgU=T=>Object.fromEntries([].concat(T).map((t,i)=>['map'+(i||''),{value:t}])),
 pgGLSL=T=>{const n=[].concat(T).length,m=i=>'map'+(i||'');return `uniform sampler2D ${Array.from({length:n},(_,i)=>m(i)).join()};vec4 pg(vec2 u){${Array.from({length:n-1},(_,i)=>`if(vPg<${i}.5)return texture2D(${m(i)},u);`).join('')}return texture2D(${m(n-1)},u);}`};
function bakePaged(n,per,rows,CWp,CHp,setup){
 const MW=Math.min(Math.max(LITE>1?1024:LITE?2048:4096,Math.ceil(n*per*CWp/PGMAX)),R.capabilities.maxTextureSize),np=Math.ceil(n*per*CWp/MW),pm=Math.ceil(n/np),o={tex:[],canvases:[],per:pm*per};
 for(let p=0;p*pm<n;p++){const k=Math.min(pm,n-p*pm),b=bakeCells(k*per,rows,CWp,CHp,(c,r)=>setup(p*pm*per+c,r));
  o.tex.push(b.tex)}
 return o;
}
function lightScene(){const sc=new THREE.Scene();sc.add(new THREE.AmbientLight('#8a7fc8',.7));const k=new THREE.DirectionalLight('#fff1dc',.85);k.position.set(-2,4,4);sc.add(k);return sc}
// the billboard shader shared by walkers and swimmers
const PEOPLE_VS=`uniform vec4 uDodge;uniform float uTime,uCols,uRows,uFrames,uStride,uFps,uW,uH;uniform vec4 uNear;attribute vec3 iA;attribute vec3 iB;attribute vec4 iP;varying vec2 vUv;varying float vFade;varying float vPg;varying vec3 vTint;
 ${CLOTH.FAR}
 #include <fog_pars_vertex>
 void main(){vPg=0.;vTint=iP.x<0.?vec3(1.):clFar(iP.x);
  #ifdef ACTOR
  vec3 pos=iA;vec2 dir=iB.xz;
  #else
  vec3 d=iB-iA;float L=max(length(d.xz),.001);float k=fract(uTime*iP.y/(2.*L)+iP.x)*2.;float f=k<1.?k:2.-k;
  vec3 pos=iA+d*f;vec2 dir=(k<1.?1.:-1.)*d.xz;
  vec2 dd_=pos.xz-uDodge.xy;float dl_=length(dd_);if(dl_<uDodge.z){vec2 nd_=length(dir)>1e-5?normalize(dir):vec2(0.,1.),pp_=vec2(nd_.y,-nd_.x);float sd_=dot(dd_,pp_)<0.?-1.:1.,s_=1.-dl_/uDodge.z;pos.xz+=pp_*sd_*(uDodge.z-dl_)*1.15;pos.y+=s_*s_*.3;}
  #endif
  #ifdef SWIM
  pos.y+=sin(uTime*2.+iP.x*30.)*.05;vFade=0.;
  #else
  float nd=length(pos.xz-uNear.xy);vFade=clamp((uNear.z-nd)/uNear.w,0.,1.);
  #ifdef DEPTH
  if(nd<uNear.z-uNear.w*.5){gl_Position=vec4(0.,0.,2.,1.);return;}
  #else
  if(vFade>=1.){gl_Position=vec4(0.,0.,2.,1.);return;}
  #endif
  #endif
  vec3 tc=cameraPosition-pos;vec2 n=length(tc.xz)>.001?normalize(tc.xz):vec2(0.,1.);
  float row=0.;if(uRows>1.){float a=atan(dir.x,dir.y)-atan(n.x,n.y);row=mod(floor(a/(6.2831853/uRows)+.5)+uRows*8.,uRows);}
  float fr=uStride>0.?floor(fract(uTime*iP.y/uStride+iP.x*7.)*uFrames):floor(mod(uTime*uFps+iP.x*17.,uFrames));
  #ifdef ACTOR
  #ifdef POSE
  fr=iP.y;
  #else
  if(iP.y<.01)fr=0.;
  #endif
  #endif
  float col=iP.z*uFrames+fr;vPg=floor((col+.5)/uCols);col-=vPg*uCols;
  vec3 rt=vec3(n.y,0.,-n.x);vec3 p=pos+rt*(position.x*uW*iP.w)+vec3(0.,position.y*uH*iP.w,0.);
  vUv=vec2((col+uv.x)/uCols,1.-(row+1.-uv.y)/uRows);
  vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`;
function peopleMesh(tex,list,u,defines,shadow){
 const base=new THREE.PlaneGeometry(1,1);base.translate(0,.5,0);
 const g=new THREE.InstancedBufferGeometry();g.index=base.index;g.attributes.position=base.attributes.position;g.attributes.uv=base.attributes.uv;
 const A=new Float32Array(list.length*3),Bb=new Float32Array(list.length*3),P=new Float32Array(list.length*4);
 list.forEach((q,i)=>{A.set(q[0],i*3);Bb.set(q[1],i*3);P.set(q[2],i*4)});
 g.setAttribute('iA',new THREE.InstancedBufferAttribute(A,3));g.setAttribute('iB',new THREE.InstancedBufferAttribute(Bb,3));g.setAttribute('iP',new THREE.InstancedBufferAttribute(P,4));g.instanceCount=list.length;
 const uni=Object.assign({uDodge:PEOPLE_DODGE,uTime:PEOPLE_T,uNear:PEOPLE_NEAR,uPal:CLOTH.U.uPal},pgU(tex)),PG=pgGLSL(tex);for(const k in u)uni[k]={value:u[k]};
 const mat=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),uni),defines,fog:true,side:THREE.DoubleSide,vertexShader:PEOPLE_VS,
  fragmentShader:`varying vec2 vUv;varying float vFade;varying float vPg;varying vec3 vTint;${PG}float p3Ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  #include <fog_pars_fragment>
  void main(){if(vFade>0.&&p3Ign(gl_FragCoord.xy)<vFade)discard;vec4 c=pg(vUv);if(c.a<.5)discard;gl_FragColor=vec4(c.a<.9?c.rgb*1.11*vTint:c.rgb,1.);
  #include <fog_fragment>
  }`});
 mat.uniforms.uTime=PEOPLE_T;
 const m=new THREE.Mesh(g,mat);m.frustumCulled=false;
 if(shadow){const dm=new THREE.ShaderMaterial({uniforms:uni,defines:Object.assign({DEPTH:1},defines),side:THREE.DoubleSide,vertexShader:PEOPLE_VS.replace(/#include <fog_[a-z_]+>/g,''),
   fragmentShader:`#include <packing>
   varying vec2 vUv;varying float vPg;${PG}void main(){if(pg(vUv).a<.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`});dm.uniforms.uTime=PEOPLE_T;m.customDepthMaterial=dm;m.castShadow=true}
 scene.add(m);return m;
}
