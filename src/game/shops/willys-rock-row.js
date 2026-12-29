// The Station 1 stretch between Jony's and Willy's Rock.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 2330 notes on ROW
/* ROW: the Station 1 stretch between Jony's and Willy's Rock, from Kareem's photos, in beach order: two derelict blocks (a
   peeling three-storey concrete shell with an open stairwell, and a long ruined shopfront of broken glass panels, white roof
   stumps and rusty corrugated iron, driftwood and a beached outrigger in front), The Sunny Side Cafe (white brick, two thatched
   eaves, yellow chairs and star lanterns, a white fire-escape ladder), Paraw Beach Club (mint walls, peaked bamboo-and-thatch
   gables, red shutters, white umbrellas, a turquoise shade sail and woven mats with yellow cushions on the sand), Cafe Got Soul
   (cream, long wood-framed windows, open cafe below), Smooth (white and glass, white loungers on the sand), the Diamond Water
   Edge Resort block (three storeys, stone facing, thatched eaves, concrete steps with white rails, Jonah's fruit shakes with a
   giant shake cup, New Wave Divers), Mai Tai beach bar (dark green, tiki mural, rooftop) and a derelict open-front shed.
   Signs are plain lettering, not the real logos. In the ruins you can lie low: HIDE sheds Heat. */
//@@ 2350 ROW
var ROW={built:false,err:0,P:[],
 SPEC:[
  {id:'braid',poi:[-1125,-470],w:16,name:'Boracay Hair Braid',ic:'💇',col:'#9a5ad0',K:'BRAID',O:[['Two cornrows with coloured thread',300,0,1],['Full head of box braids',1500,0,2],['One wrapped braid with beads',150,0,0]]},
  {id:'coffee37',poi:[-1108.6,-491.7],w:14,name:'37 Degrees Coffee',ic:'☕',col:'#e07a6a',K:'LATTE',O:[['Iced Spanish latte',180,10,0],['Americano',140,5,0],['Siomai rice from the food cart',160,25,0]]},
  {id:'vhotel',poi:[-1098.7,-501.6],w:13,name:'V Boutique Hotel',ic:'🏨',col:'#2a8ac8',K:'VROOM',O:[['Rooftop drink under the sails',380,5,1],['Night in a boutique room',6500,100,2]]},
  {id:'blakes',poi:[-1090.4,-519.6],w:12,name:"Blake's Wings & Steaks",ic:'🍗',col:'#3a5a8a',K:'WINGS',O:[['Buffalo wings, 6 pieces',395,30,0],['Ribeye steak',1450,60,1],['All-day sip: mango iced tea',180,10,0]]},
  {id:'truehome',poi:[-1083,-523.8],w:12,name:'True Home Bistro',ic:'🍳',col:'#555',K:'BISTRO',O:[['Big breakfast',450,40,0],['Seafood rice bowl',520,45,0],['Night in a sea-view room',7500,100,2]]},
  {id:'ruin1',poi:[-1070,-552],w:14,ruin:1},
  {id:'ruin2',poi:[-1061,-561],w:16,ruin:2},
  {id:'sunny',poi:[-1052.4,-569.9],w:13,name:'The Sunny Side Cafe',ic:'☀️',col:'#d8a800',K:'BRUNCH',O:[['Calamansi muffin and coffee',260,15,0],['Pancakes with bacon',420,30,0],['Sunny side breakfast plate',480,40,0],['Mango smoothie',220,15,0]]},
  {id:'paraw',poi:[-1027.1,-586],w:18,name:'Paraw Beach Club',ic:'⛵',col:'#2aa8a0',K:'LOUNGE',O:[['Cushion on the sand and a cocktail',450,10,1],['Bucket of beers',650,20,1],['Shisha and a table',900,0,2],['Nachos to share',380,25,0]]},
  {id:'soul',poi:[-1026.8,-596.9],w:14,name:'Cafe Got Soul',ic:'☕',col:'#e0782c',K:'COFFEE',O:[['Iced latte',190,10,0],['Spanish latte',210,10,0],['Avocado toast',360,30,0],['Chocolate cake',240,15,0]]},
  {id:'smooth',poi:[-1013.9,-617.5],w:16,name:'Smooth Cafe & Lounge',ic:'🍹',col:'#20305a',K:'SMOOTH',O:[['Lounger with a cocktail',550,10,1],['Iced coffee',220,10,0],['Truffle fries',340,25,0],['Seafood pasta',620,45,0]]},
  {id:'diamond',poi:[-982.3,-645],w:30,name:'Diamond Water Edge',ic:'💎',col:'#5a3a2a',K:'JONAH',O:[["Jonah's mango shake",170,15,0],["Jonah's chocolate-banana shake",190,18,0],['Ripe mango and yogurt shake',190,18,0]],K2:'DIVE',O2:[['Discover scuba dive, New Wave Divers',3500,0,2],['Fun dive for certified divers',2400,0,1],['Snorkel trip to Crocodile Island',1200,10,1]]},
  {id:'maitai',poi:[-972,-662],w:9,name:'Mai Tai Beach Bar',ic:'🗿',col:'#1e5a3a',K:'MAITAI',O:[['Mai tai',320,5,1],['Rooftop round of rum',600,0,2],['Pineapple tiki punch',280,8,0]]},
  {id:'ruin3',poi:[-964,-668],w:12,ruin:3},
  {id:'ruin4',poi:[-1232,-445],w:26,ruin:4},
  {id:'discov',poi:[-1464.6,-67.6],w:34,name:'Discovery Boracay beach bar',ic:'🍸',col:'#c8a878',K:'BAR',O:[['Beach mat and wedge cushions for the day',900,10,1],['Signature cocktail',420,10,1],['Mango shake',280,15,0],['Club sandwich and fries',650,50,0],['Terra Wellness massage, 60 min',2800,100,2]]},
  {id:'fridays',poi:[-1526.4,-14.7],w:30,ruin:5},
  {id:'kasbar',poi:[-1443.2,-119.8],w:16,name:'Kasbar, Flavors of Morocco',ic:'🫖',col:'#2a8a9a',K:'SHISHA',O:[['Shisha on a white sofa (apple, mint or grape)',700,0,2],['Chicken tagine with flatbread',480,45,0],['Mixed kebab platter',640,55,0],['Happy hour: buy one get one cocktail',270,10,1],['Moroccan mint tea',150,10,0]]},
  {id:'ambass',poi:[-1390.6,-94.9],w:30,name:'Al Fresco, Ambassador in Paradise',ic:'🦍',col:'#e0603a',K:'BUFFET',O:[['Breakfast buffet (6:30 to 10 am)',850,100,1],['Island-hopping trip from the activity desk',2500,0,2],['Seafood pasta under the bamboo',680,50,0],['Mango daiquiri at the stone bar',350,10,1],['Lounger and thatched umbrella for the day',600,0,1]]}],
 build(){if(this.built)return true;if(typeof JONY==='undefined'||!JONY.built||typeof RCX==='undefined'||!RCX.built||!SPA.w)return false;const F=FRONTS,sw=SPA.w;
  const taken=[WATS.w,TAPA.w,SPA.w,ASTO.w,JONY.w,WILLY&&WILLY.w,HAVA&&HAVA.w,PLAYA&&PLAYA.w].filter(Boolean).map(o=>({x:o.x,z:o.z,r:9}));
  /* 2.25: this took 17 s of every load (each place tried the whole beach front against every wall and vehicle). A front lies within
     32 m of its point on the path, so the tries go nearest first and stop once none left can be nearer than the best. Same places as before */
  const veh0=DMG.skipVeh;DMG.skipVeh=true;try{
  for(const sp of this.SPEC){let best=null,bd=1e9;const px0=sp.poi[0],pz0=-sp.poi[1],tries=[],add=(x,z,side)=>{const P=F.nearPath(x,z);if(P)tries.push([Math.hypot(P[0]-px0,P[1]-pz0)-32,x,z,side,P])};
   /* probe round the real spot itself: the shore curves towards Willy's Rock, so a front counts when it faces the sea there
      (the ground 20 m out along its normal is lower than 20 m behind it) */
   for(let gx=-70;gx<=70;gx+=5)for(let gz=-70;gz<=70;gz+=5)add(px0+gx,pz0+gz,0);
   for(let off=-900;off<=900;off+=3)add(sw.px+sw.tx*off-sw.nx*6,sw.pz+sw.tz*off-sw.nz*6,1);
   tries.sort((a,b)=>a[0]-b[0]);
   for(const [lb,x,z,side,P] of tries){if(lb>=bd)break;const c=RCX.front(x,z,16,P);if(!c)continue;
    if(side?c.nx*sw.nx+c.nz*sw.nz<.6:!(islandElev(c.x+c.nx*20,c.z+c.nz*20)<islandElev(c.x-c.nx*20,c.z-c.nz*20)-.3))continue;if(taken.some(o=>Math.hypot(o.x-c.x,o.z-c.z)<o.r+sp.w/2))continue;const d=Math.hypot(c.x-sp.poi[0],c.z+sp.poi[1]);if(d<bd){bd=d;best=c}}
   if(!best)continue;(this.dist=this.dist||{})[sp.id]=bd|0;taken.push({x:best.x,z:best.z,r:sp.w/2});try{this.one(sp,best,F)}catch(e){console.warn('row',sp.id,e)}}
  }finally{DMG.skipVeh=veh0}
  HINTS.unshift(()=>{const k=this.at();if(!k)return '';const t=APP||usedTouch?'Tap':'Press E:';if(k.hide)return k.who+': empty and half-collapsed. '+t+' HIDE to lie low and shed Heat';const o=k.O[k.sel];return k.who+': '+o[0]+', ₱'+o[1].toLocaleString()+(o[2]?', +'+o[2]+' health':'')+(o[3]?', Status +'+o[3]:'')+'. '+t+' '+k.K+' for the next, double-tap to buy'});
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>{const k=this.at();return k?k.hide?'HIDE':k.K:''});return this.built=true},
 one(sp,w,F){const g=RCX.grp(w.x+w.nx*1.6,w.z+w.nz*1.6,w.nx,w.nz);g.updateMatrixWorld(true);const b=(a,c,d,col,x,y,z)=>F.box(a,c,d,col,x,y,z,g),W=sp.w,h=W/2;
  const sign=(txt,bg,fg,font,ww,hh,x,y,z)=>{const t=F.tex(512,96,(c,Wd,Hd)=>{c.fillStyle=bg;c.fillRect(0,0,Wd,Hd);c.fillStyle=fg;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,Wd/2,Hd/2+4)});F.plane(ww,hh,t,x,y,z,g)};
  const thatch=(w2,y,z,d)=>{const m=b(w2,.35,d||1.6,'#9a7a52',0,y,z);m.rotation.x=.28};
  const post=(K,O,who,x)=>{const v=new THREE.Vector3(x,0,2.4);g.localToWorld(v);this.P.push({x:v.x,z:v.z,K,O,who,sel:0,lastT:-9})};
  if(sp.ruin){const grime=['#d8d2bc','#cfc8ae','#bdb59a'];
   if(sp.ruin===5){/* where Fridays was: a long bamboo fence on the sand, palms and an empty white block behind, three framed boards (from photo) */
    b(W-4,8,8,'#e6e4dc',0,4,-9);for(let x=-h;x<h;x+=.16){const hh=2.4+((x*37)%1+1)%1*.5;b(.13,hh,.13,['#c8b88a','#b8a878','#d4c69a'][Math.abs(Math.round(x*6))%3],x,hh/2,0)}
    const pic=(draw,x)=>{b(4.3,2.1,.06,'#8a6a3a',x,2.1,.12);F.plane(4.1,1.9,F.tex(256,118,draw),x,2.1,.16,g)};
    pic((c,Wd,Hd)=>{const gr=c.createLinearGradient(0,0,0,Hd);gr.addColorStop(0,'#3a7ae0');gr.addColorStop(.6,'#bfe6f4');gr.addColorStop(1,'#f4f4ee');c.fillStyle=gr;c.fillRect(0,0,Wd,Hd);c.fillStyle='#2ab0c0';c.fillRect(0,72,Wd,14);c.strokeStyle='#5a4a2a';c.lineWidth=4;for(const x of [60,150,210]){c.beginPath();c.moveTo(x,118);c.lineTo(x+30,20);c.stroke();c.fillStyle='#2a8a3a';c.beginPath();c.arc(x+30,20,18,0,7);c.fill()}},-4.6);
    pic((c,Wd,Hd)=>{c.fillStyle='#3a9a4a';c.fillRect(0,0,Wd,Hd);c.fillStyle='#8a7a5a';c.beginPath();c.moveTo(80,70);c.lineTo(128,25);c.lineTo(176,70);c.fill();c.fillStyle='#f4f4ee';c.fillRect(0,78,Wd,26);for(let i=0;i<12;i++){c.fillStyle='#fff';c.fillRect(8+i*20,74,14,6)}c.fillStyle='#5ad0e0';c.fillRect(0,104,Wd,14)},0);
    pic((c,Wd,Hd)=>{c.fillStyle='#f4f6fa';c.fillRect(0,0,Wd,Hd);c.fillStyle='#111';c.textAlign='center';c.font='bold 17px system-ui,sans-serif';c.fillText('WE WILL BE BACK SOON!',Wd/2,40);c.font='bold 13px system-ui,sans-serif';c.fillText('STAY TUNED',Wd/2,64);c.font='15px system-ui,sans-serif';c.fillText('F R I D A Y S',Wd/2,96)},4.6);
    for(const x of [-h+1,h-2])b(.12,4,.12,'#4a3a2a',x,2,.8);
    HINTS.push(()=>Math.hypot(player.position.x-g.position.x,player.position.z-g.position.z)<16?'Fridays used to be here. Now just a bamboo fence: "We will be back soon!"':'')}
   if(sp.ruin===1){b(W,9,8,grime[0],0,4.5,-4.5);for(let f=0;f<3;f++)for(let i=0;i<4;i++)b(1.2,1.4,.1,'#2a2a26',-h+2+i*3.3,1.6+f*3,-.45);b(3,6,4,'#eae6da',h-2,6,-1);b(.15,4,2.4,'#5a3a2a',h-3.5,5,-.6);for(let k=0;k<6;k++)b(1.2,.15,.6,'#6a4a32',h-3.4+k*.1,3+k*.6,-1.5+k*.2);
    for(let i=0;i<6;i++)b(.3,1+i%3*.4,.3,'#8a6a4a',-h+1+i*.6,7.5+i*.2,-3);b(W,.3,8.4,'#7a6a5a',0,9.1,-4.5)}
   if(sp.ruin===2){b(W,1,6,'#8a7a6a',0,4.4,-3);for(let i=0;i<=8;i++){const x=-h+i*W/8;b(.18,3.9,.18,'#7a6a5a',x,1.95,-.1);if(i<8)for(let r=0;r<3;r++)b(W/8-.25,1.1,.04,['#6a7276','#8a9296','#aeb4b0','#5a6266'][(i+r)%4],x+W/16,.7+r*1.2,-.1)}for(let i=0;i<7;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,1.6,8),toon({color:'#efe8d4'}));c.position.set(-h+1+i*W/6.5,5.7,-1);g.add(c)}
    for(const [x,c] of [[-h-.8,'#3a7a8a'],[-h-1.6,'#a8502a'],[-h-2.4,'#5a6a5a']])b(.8,2.6,.05,c,x,1.3,-.2)}
   if(sp.ruin===4){/* the fenced-off derelict lot near Willy's Rock: a rusty corrugated fence on bamboo posts, an empty pavilion of white
     columns under a dark hip roof, a peeling two-storey block, a big drooping ironwood tree, heaps of bamboo lattice and pipes,
     and a hand-painted NO TRESPASSING board */
    for(let i=0;i<13;i++){const x=-h+1+i*2;const p=b(1.95,1.3,.06,['#8a5a3a','#a8a49c','#7a4a32','#b0aca4'][i%4],x,.65,.4);p.rotation.y=(i%3-1)*.06;b(.12,2.2,.12,'#c8b88a',x-1,1.1,.45)}b(W,.1,.1,'#c8b88a',0,1.9,.45);
    for(const [x,z] of [[-6,-4],[-2,-4],[2,-4],[-6,-8],[-2,-8],[2,-8]])b(.5,3,.5,'#e4e0d4',x,1.5,z);const rf=new THREE.Mesh(new THREE.ConeGeometry(6.4,2,4),toon({color:'#4a3a32',flatShading:true}));rf.position.set(-2,4,-6);rf.rotation.y=Math.PI/4;g.add(rf);
    b(8,6.5,6,'#d8d4c6',h-5,3.25,-7);for(let i=0;i<3;i++)b(1.6,1.3,.08,'#2a2a26',h-7.5+i*2.5,4.6,-3.95);b(8.6,.3,7,'#6a3a2a',h-5,6.7,-7);
    const ct=new THREE.Mesh(new THREE.CylinderGeometry(.45,.6,9,7),toon({color:'#5a3a2a'}));ct.position.set(-h+4,4.5,-1.5);ct.rotation.z=.15;g.add(ct);
    for(let k=0;k<4;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(6-k*1.1,3.4,9),toon({color:k%2?'#6a8a52':'#7a9a5e',flatShading:true}));c.position.set(-h+5+k*.4,7.2+k*1.6,-1.5);g.add(c)}
    for(let i=0;i<8;i++){const l=b(4.5,.12,.12,['#c8b88a','#d8d0c0','#c84a2a','#4a9a6a'][i%4],-h+6+(i%3)*.6,.3+(i%3)*.15,2+(i%4)*.4);l.rotation.y=.4+(i%5)*.15;l.rotation.z=.08*(i%3)}
    for(let i=0;i<3;i++){const lt=b(2.4,1.6,.05,'#b8a888',-h+12+i*2.2,.9,1.6+i*.3);lt.rotation.set(-.5,(i-1)*.4,0)}
    const nt=F.tex(128,80,(c,Wd,Hd)=>{c.fillStyle='#f0ece2';c.beginPath();c.ellipse(Wd/2,Hd/2,Wd/2-2,Hd/2-2,0,0,7);c.fill();c.fillStyle='#111';c.font='bold 17px Impact,system-ui';c.textAlign='center';c.fillText('NO',Wd/2,22);c.fillText('TRESPASSING',Wd/2,42);c.font='bold 13px system-ui';c.fillText('PRIVATE PROPERTY',Wd/2,62)});
    b(.08,2.6,.08,'#8a7a5a',3,1.3,.8);F.plane(1.4,.9,nt,3,2.3,.85,g)
    /* beached kayaks (two blue, one white and grey) and a long orange pipe leaning on the fence, from the photo */
    for(const [x,c] of [[-h+2.5,'#2a6ad0'],[-h+4.2,'#3a8ae0'],[-h+5.9,'#c8ccd0']]){const k=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,3.6,8),toon({color:c}));k.position.set(x,.25,2.4);k.rotation.set(Math.PI/2,0,.15);k.scale.set(1,1,.55);g.add(k)}
    const op=b(6,.22,.22,'#e8582a',-h+6,.7,1.2);op.rotation.z=.18;op.rotation.y=-.25}
   if(sp.ruin===3){b(W,.4,6,'#d8d0b8',0,3.6,-2);for(const x of [-h+.3,-1,2.2,h-.3])b(.6,3.4,.6,'#e0d8c0',x,1.7,.6);for(let i=0;i<9;i++)b(.1,2.6,.1,'#b8ae94',-h+1.2+i*.5,1.3,.4);b(3,2.4,.05,'#8a8a82',3,1.3,.3);b(W,.5,1.6,'#9a8a6a',0,3.9,.4)}
   /* fallen palms' root balls on the sand (photo): a tangle of dark roots packed with coral rock, a stub of trunk */
   for(let r=0;r<0;r++){const sc=1.4+(r%2)*.4,v=new THREE.Vector3(-h+2+r*(W/3)+(r%2),0,5.5+r*1.3);const gb=rootBall(v.x,0,v.z,sc,r+sp.ruin*3,g);g.localToWorld(v);if(typeof addCirc==='function')addCirc(v.x,v.z,1.3*sc)}
   b(4,.35,.5,'#a89070',-1,.18,3.2);const bt=new THREE.Group();bt.position.set(2,0,4);g.add(bt);F.box(4.2,.6,.9,'#f0f0ec',0,.3,0,bt);F.box(4.2,.12,.95,'#3a7ac0',0,.6,0,bt);F.box(.08,.08,3.2,'#d0d0d0',.8,.7,0,bt);
   const v=new THREE.Vector3(0,0,2.2);g.localToWorld(v);this.P.push({x:v.x,z:v.z,hide:1,who:'Derelict building',lastT:-99});return}
  if(sp.id==='braid'){/* the roofless burnt-out hotel shell behind a black tarp fence on bamboo poles, braiders on plastic stools */
   b(W,8,7,'#e8dcb0',0,4,-5);for(let i=0;i<4;i++)b(2.4,2,.1,i%2?'#d8d4cc':'#3a3630',-h+2.5+i*3.6,5.5,-1.45);for(let i=0;i<12;i++){const r=b(.18,.18,7,'#4a4038',-h+.6+i*1.4,8.6+(i%3)*.4,-5);r.rotation.x=.15*(i%2?1:-1);r.rotation.z=(i%3-1)*.2}
   b(W-2,2.6,.08,'#1c1c1e',0,1.3,-.3);for(const y of [.8,2.1])b(W-2,.1,.12,'#c8b88a',0,y,-.24);
   const bt=F.tex(64,128,(c,Wd,Hd)=>{c.fillStyle='#f4ecd8';c.fillRect(0,0,Wd,Hd);c.fillStyle='#f0c020';c.font='900 11px system-ui';c.textAlign='center';c.fillText('BORACAY',Wd/2,14);c.fillText('HAIR BRAID',Wd/2,26);for(let i=0;i<24;i++){c.fillStyle=['#5a3a2a','#2a1a14','#8a5a3a','#c85a8a'][i%4];c.fillRect(4+(i%4)*14,34+Math.floor(i/4)*15,12,13)}});
   b(.05,2,.6,'#777',-4.2,1,.4);F.plane(1,2,bt,-4.2,1.05,.45,g);for(let i=0;i<10;i++)b(.05,1.4,.05,['#e04a8a','#4ac0e0','#f0d040','#8a4ae0','#40c080'][i%5],-3.2+i*.08,1.6,-.2);
   for(const x of [-1.5,1.5]){b(.5,.45,.5,x<0?'#e8e8e4':'#2a9a4a',x,.25,.8);const P=personModel({skin:'#a86b45',top:'#9a6ad8',topKind:'tee',bottom:'#e88aa8',bottomKind:'pants',hair:'#15110f',hat:null});P.g.position.set(x,0,.2);P.g.rotation.y=0;g.add(P.g)}
   const ub=new THREE.Mesh(new THREE.ConeGeometry(1.7,.6,10),toon({color:'#eee6d8'}));ub.position.set(h-1.5,2.6,1);g.add(ub);b(.06,2.4,.06,'#bbb',h-1.5,1.3,1);b(2,1.6,.8,'#e8a0c0',h-1.5,.8,1);post(sp.K,sp.O,'Beach braiders',0)}
  if(sp.id==='coffee37'){b(W,7,6,'#ecece6',0,3.5,-3.5);b(W,.12,1.2,'#7a5a4a',0,7,-.8);for(let i=0;i<6;i++)b(.12,.9,.12,'#7a3a2a',-h+1+i*1.3,7.5,-.4);b(W-1,2.4,.05,'#9ab4ba',0,1.4,-.45);b(W-1,.3,.8,'#1c1c1e',0,2.7,-.2);for(const x of [-5,-3,1,3,5])b(.5,.5,.5,'#f4f4f4',x,.3,.6);
   sign('37° COFFEE.','#e8857a','#fff','700 54px system-ui',3.6,.6,-3,3.4,-.42);const tr=new THREE.Mesh(new THREE.CylinderGeometry(.3,.35,7,8),toon({color:'#6ab890'}));tr.position.set(-h-.5,3.5,1.5);g.add(tr);post(sp.K,sp.O,sp.name,-3)}
  if(sp.id==='vhotel'){b(W,7,6,'#f4f4f2',0,3.5,-3.5);b(W/2,3.5,.1,'#a8583a',-h/2,5.2,-.5);b(3,3,.08,'#20262a',-h/2,5.2,-.42);b(W,.4,1.2,'#ece8de',0,3.2,-.3);for(const [x,a] of [[-4,.4],[-1,-.4],[2,.4],[5,-.4]]){const sl=new THREE.Mesh(new THREE.PlaneGeometry(3,2),toon({color:'#b8743a',side:THREE.DoubleSide}));sl.position.set(x,8.2,-2);sl.rotation.set(-1.2,0,a);g.add(sl)}
   for(let i=0;i<3;i++){const l=b(.7,.3,2,'#2a2420',2+i*1.4,.25,3);b(.5,.25,.3,'#e8742a',2+i*1.4,.5,3.7)}sign('V  BOUTIQUE HOTEL','#f4f4f2','#2a8ac8','700 40px system-ui',3.6,.6,3,2.4,-.42);post(sp.K,sp.O,sp.name,0)}
  if(sp.id==='discov'){/* Discovery Boracay from photos: white modern blocks with long glass, a dark timber pergola roof with curtain lights,
   a long beach bar with bottle shelves, wooden-slat high tables and rattan high stools on a deck, round white pedestal tables with glass tops and
   white woven chairs on the sand, a timber cocktail kiosk, the Terra Wellness stone sign, then on the sand: big two-colour beach mats with folding
   wedge cushions and blue towels, a giant four-in-a-row game and a basketball hoop, and a badminton net near the water. No Christmas inflatables. */
   b(W,10,9,'#f2f2ee',0,5,-6);for(let f=0;f<2;f++)b(W-2,2.2,.1,'#3a4a52',0,3.4+f*3.4,-1.45);b(W,.25,1.6,'#f2f2ee',0,5.6,-.8);
   b(W-2,.25,5,'#3a2a1e',0,4.4,1);for(let i=0;i<24;i++)b(.03,.5,.03,'#f8f0c0',-h+1.5+i*(W-3)/23,4.05,3.5);
   for(const x of [-h+3,-2,h-4])b(.6,4.4,.6,'#f4f4f0',x,2.2,3);
   b(W-6,.2,6,'#6a5a4a',0,.1,1.4);b(12,1.1,.6,'#3a2a1e',-2,.65,-.6);b(12.4,.08,.8,'#e8e8e0',-2,1.24,-.6);for(let i=0;i<10;i++)b(.08,.3,.08,['#e0b840','#c8c8c8','#5a7a3a'][i%3],-7+i*1.1,2.3,-1.3);
   for(let i=0;i<5;i++){const x=-9+i*3.4;const tb=new THREE.Mesh(CY(.32,.45,1.1,10),toon({color:'#7a5a3a'}));tb.position.set(x,.75,2.4);g.add(tb);b(.7,.04,.7,'#f4f4f0',x,1.32,2.4);for(const s of [-.6,.6]){b(.4,.05,.4,'#c8b490',x+s,.85,2.4);b(.4,.5,.05,'#c8b490',x+s,1.1,2.6)}}
   b(1.8,2.2,1.2,'#b88a52',h-7,1.1,3.4);b(2.2,.08,1.6,'#f4f4f0',h-7,2.6,3.4);for(const s of [-.9,.9])b(.08,1,.08,'#b88a52',h-7+s,2.1,3.4);
   for(const [x,z] of [[-8,7],[-2,8],[4,7]]){const pd=new THREE.Mesh(CY(.6,.45,.75,14),toon({color:'#f4f4f0'}));pd.position.set(x,.38,z);g.add(pd);const gl=new THREE.Mesh(CY(.62,.62,.04,14),new THREE.MeshBasicMaterial({color:'#bfe0dc',transparent:true,opacity:.75}));gl.position.set(x,.77,z);g.add(gl);
    for(let k=0;k<4;k++){const a=k*Math.PI/2+.4,cx=x+Math.cos(a)*1,cz=z+Math.sin(a)*1;b(.45,.05,.45,'#f4f4f0',cx,.45,cz);const bk=b(.45,.45,.05,'#f4f4f0',cx+Math.cos(a)*.2,.7,cz+Math.sin(a)*.2);bk.rotation.y=-a+Math.PI/2}}
   b(2.4,1.4,.4,'#d8ccb0',-h+2,.7,6);const tw=F.tex(128,64,(c,Wd,Hd)=>{c.fillStyle='#d8ccb0';c.fillRect(0,0,Wd,Hd);c.fillStyle='#a8823a';c.textAlign='center';c.font='italic 26px Georgia,serif';c.fillText('Terra',Wd/2,30);c.font='italic 13px Georgia,serif';c.fillText('Wellness Spa',Wd/2,50)});F.plane(2.3,1.2,tw,-h+2,.75,6.21,g);
   /* the mats: two-colour rectangles, wedge back-rest and a seat cushion, a towel over them */
   const MC=[['#f08a3a','#3a3a5a'],['#7a6ad0','#5a4aa8'],['#3a8a5a','#6a6a7a'],['#d89aa0','#6a6a7a']],CU=['#5a8ad8','#f0b040','#3aa8b8','#e88a3a'];
   for(let i=0;i<8;i++){const x=-h+3+(i%4)*7.5,z=12+(i>>2)*5;const m=MC[i%4];b(3,.02,2.4,m[0],x,.02,z);b(.7,.025,2.4,m[1],x-1.15,.025,z);
    const w=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.9,3),toon({color:CU[i%4]}));w.rotation.z=Math.PI/2;w.position.set(x-.4,.38,z-.4);g.add(w);b(.9,.18,.9,CU[(i+1)%4],x+.3,.1,z-.4);b(1.3,.05,.85,'#1a5ab0',x,.5,z-.4);
}
   /* giant four-in-a-row and a hoop */
   {const fx=6,fz=10;for(const s of [-1,1]){b(.14,1.6,.14,'#2a4ad0',fx+s*.95,.8,fz);b(.14,.1,.7,'#2a4ad0',fx+s*.95,.05,fz)}
    const cf=F.tex(140,120,(c,Wd,Hd)=>{c.fillStyle='#d8262c';c.fillRect(0,0,Wd,Hd);for(let r=0;r<6;r++)for(let k=0;k<7;k++){c.fillStyle=(r*7+k)%3?((r+k)%2?'#2a4ab0':'#2a8a5a'):'#ffffff';c.beginPath();c.arc(12+k*19,12+r*19,7,0,7);c.fill()}});
    b(1.8,1.3,.08,'#d8262c',fx,1.05,fz);F.plane(1.75,1.25,cf,fx,1.05,fz+.05,g);
    b(.08,2.9,.08,'#1a1a1a',fx+3,1.45,fz-1);b(.9,.6,.04,'#2a4ab0',fx+3,2.9,fz-.95);const rim=new THREE.Mesh(new THREE.TorusGeometry(.22,.02,6,14),toon({color:'#e83a1a'}));rim.rotation.x=Math.PI/2;rim.position.set(fx+3,2.7,fz-.7);g.add(rim)}
   /* a pop-up badminton net nearer the water */
   {const nz=24;for(const s of [-1,1]){const pl=new THREE.Mesh(CY(.03,.03,2.2),toon({color:'#1a1a1a'}));pl.position.set(s*2.4,1.1,nz);pl.rotation.z=-s*.35;g.add(pl)}const nt=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.55),new THREE.MeshBasicMaterial({color:'#2a2a2a',transparent:true,opacity:.45,side:THREE.DoubleSide}));nt.position.set(0,1.8,nz);g.add(nt)}
   {const P=personModel({skin:'#a8724a',top:'#f4f4f4',topKind:'tee',bottom:'#d8c8a0',bottomKind:'pants',hair:'#111',hat:null});P.g.position.set(h-7,0,4.6);g.add(P.g)}
   post(sp.K,sp.O,sp.name,h-7)}
  if(sp.id==='kasbar'){/* Kasbar, Station 1, from photos: a turquoise bar with a gold stencilled frieze, glass racks over the counter,
   brass lanterns and white tasselled parasol lamps; in front, under a bamboo frame with a clear roof and cream drapes, white wicker
   sofas with deep-red mandala cushions, glass-topped low tables each with a shisha pipe and a woven tissue box, light-blue shell
   chairs on wooden legs; a turquoise menu board and the hanging KASBAR sign. A waiter in a blue polo, khaki shorts and white clogs. */
   b(W,7,6,'#ecece6',0,3.5,-4);b(W-1,3.2,3.5,'#2ab0b0',0,1.6,-2.2);b(W-1,.5,.1,'#2ab0b0',0,3.4,-.42);
   const fr=F.tex(256,24,(c,Wd,Hd)=>{c.fillStyle='#2ab0b0';c.fillRect(0,0,Wd,Hd);c.fillStyle='#e0b840';for(let i=0;i<16;i++){const x=8+i*16;c.beginPath();c.arc(x,12,5,0,7);c.fill();c.fillRect(x+5,10,6,4)}});F.plane(W-1,.45,fr,0,3.4,-.36,g);
   b(5,1.1,.6,'#2ab0b0',-2,.55,-.9);b(5.2,.08,.8,'#6a4a2a',-2,1.12,-.9);for(let i=0;i<14;i++)b(.05,.22,.05,'#d8e8ec',-4.2+i*.33,2.6,-1.2);for(let i=0;i<6;i++)b(.08,.3,.08,['#e0b840','#5a7a3a','#c8c8c8'][i%3],-3.6+i*.6,1.3,-1);
   for(const x of [-h+.6,-3,1.6,h-.6])b(.35,3.2,.35,'#2ab0b0',x,1.6,-.5);
   for(const x of [-5,3]){b(.04,1.3,.04,'#c8a050',x,1.5,-.3);const pl=new THREE.Mesh(new THREE.ConeGeometry(.45,.35,10),toon({color:'#f4f2ea'}));pl.position.set(x,2.2,-.3);g.add(pl)}
   for(let x=-h+.5;x<=h-.5;x+=W/3)b(.14,3,.14,'#d8c08a',x,1.5,5);b(W,.14,.14,'#d8c08a',0,3,5);b(W,.14,.14,'#d8c08a',0,3.1,0);
   const rf=new THREE.Mesh(new THREE.BoxGeometry(W,.03,5.2),new THREE.MeshBasicMaterial({color:'#e8f4f4',transparent:true,opacity:.3}));rf.position.set(0,3.15,2.5);g.add(rf);
   for(let i=0;i<5;i++){const d=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,W/5,8,1,true,0,Math.PI),toon({color:i%2?'#c8e8e0':'#f4ecd0',side:THREE.DoubleSide}));d.rotation.z=Math.PI/2;d.position.set(-h+W/10+i*W/5,2.95,5);g.add(d)}
   const cush=F.tex(64,64,(c,Wd,Hd)=>{c.fillStyle='#6a1a1e';c.fillRect(0,0,Wd,Hd);c.strokeStyle='#e8c890';c.lineWidth=2;c.strokeRect(5,5,Wd-10,Hd-10);c.fillStyle='#1a2a4a';c.beginPath();c.moveTo(32,10);c.lineTo(54,32);c.lineTo(32,54);c.lineTo(10,32);c.fill();c.fillStyle='#e8c890';for(let k=0;k<8;k++){const a=k*Math.PI/4;c.beginPath();c.arc(32+Math.cos(a)*11,32+Math.sin(a)*11,3.5,0,7);c.fill()}c.fillStyle='#c84a2a';c.beginPath();c.arc(32,32,6,0,7);c.fill()});
   const cm=new THREE.MeshLambertMaterial({map:cush});
   for(const [x,z] of [[-4.5,1.6],[0,1.6],[4.5,1.6]]){b(3.2,.45,1,'#f4f4f0',x,.23,z);b(3.2,.75,.25,'#f4f4f0',x,.75,z-.4);
    for(const s of [-.8,.8]){const c=new THREE.Mesh(new THREE.BoxGeometry(.6,.6,.12),cm);c.position.set(x+s,.78,z-.2);c.rotation.x=-.15;g.add(c)}
    b(2.6,.4,1.1,'#f4f4f0',x,.2,z+1.4);const gl=new THREE.Mesh(new THREE.BoxGeometry(2.7,.03,1.2),new THREE.MeshBasicMaterial({color:'#a8d8d4',transparent:true,opacity:.6}));gl.position.set(x,.42,z+1.4);g.add(gl);
    b(.25,.03,.25,'#1a1a1a',x+.3,1.05,z+1.4);b(.04,.45,.04,'#1a1a1a',x+.3,.8,z+1.4);const vb=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),new THREE.MeshLambertMaterial({color:'#3a3a30',transparent:true,opacity:.85}));vb.scale.y=1.3;vb.position.set(x+.3,.6,z+1.4);g.add(vb);b(.2,.15,.2,'#b89a68',x-.3,.5,z+1.4);
    for(const s of [-.7,.7]){b(.45,.06,.45,'#8ad0dc',x+s,.48,z+2.5);const bk=b(.45,.5,.06,'#8ad0dc',x+s,.75,z+2.75);bk.rotation.x=-.2;for(const [dx,dz] of [[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]])b(.04,.45,.04,'#9a5a2a',x+s+dx,.22,z+2.5+dz)}}
   b(.08,1.8,.08,'#2ab0b0',h-1.2,.9,4.4);b(.08,1.8,.08,'#2ab0b0',h-.2,.9,4.4);const mn=F.tex(64,128,(c,Wd,Hd)=>{c.fillStyle='#f4f8fa';c.fillRect(0,0,Wd,Hd);c.fillStyle='#3a5aa8';for(let i=0;i<8;i++)c.fillRect((i%4)*16,(i>>2)*8,15,7);c.fillStyle='#555';for(let i=0;i<18;i++)c.fillRect(6,22+i*5,i%3?50:30,2)});F.plane(.9,1.5,mn,h-.7,1.2,4.45,g);
   const ks=F.tex(128,160,(c,Wd,Hd)=>{c.fillStyle='#f4f4f2';c.fillRect(0,0,Wd,Hd);c.fillStyle='#2a3aa8';c.textAlign='center';c.font='bold 34px Georgia,serif';c.fillText('KASBAR',Wd/2,96);c.font='italic 14px Georgia,serif';c.fillText('Flavors of Morocco',Wd/2,124)});
   b(.12,5,.12,'#6a5a4a',-h+.4,2.5,5.6);b(1.4,1.8,.12,'#9aa0a6',-h+.4,4.4,5.62);F.plane(1.3,1.7,ks,-h+.4,4.4,5.69,g);
   {const P=personModel({skin:'#a8724a',top:'#2a4ad8',topKind:'tee',bottom:'#7a6a42',bottomKind:'shorts',hair:'#111',hat:null,bare:true});P.g.position.set(1.8,0,4);P.g.rotation.y=.3;g.add(P.g);for(const L of P.legs){const cl=new THREE.Mesh(B(.15,.1,.26),toon({color:'#f4f4f4'}));cl.position.set(0,-.86,.04);L.add(cl)}const mm=new THREE.Mesh(B(.32,.02,.24),toon({color:'#eef2f6'}));mm.position.set(0,1.05,.32);P.body.add(mm)}
   {/* the club's spare dragon boat, pulled up on the sand under a grey tarp */const tb=new THREE.Mesh(B(1.2,.6,11),toon({color:'#7a8894'}));tb.position.set(0,.3,11);tb.rotation.y=.12;g.add(tb);
    const sc=new THREE.Mesh(B(.02,.4,2.2),new THREE.MeshLambertMaterial({map:F2tex()}));sc.position.set(.61,.32,15);sc.rotation.y=.12;g.add(sc)}
   {/* at night Kasbar fills up for dinner: diners on the sofas and chairs, lanterns lit */const dn=new THREE.Group();g.add(dn);window.KASBAR_DN=dn;dn.visible=false;const C=['#f4f4f4','#c83a5a','#2a6ab8','#f0c040','#3a3a3a','#e88a5a','#7ac0a0','#f4e0c0'];let n=0;
    for(const [x,z] of [[-4.5,1.6],[0,1.6],[4.5,1.6]]){for(const [dx,dz,ry] of [[-.8,0,0],[.8,0,0],[-.7,2.5,Math.PI],[.7,2.5,Math.PI]]){const P=personModel({skin:['#f0c8a0','#a8724a','#d8a880','#8a5a3a'][n%4],top:C[n%8],topKind:n%3?'tee':'long',bottom:C[(n+3)%8],bottomKind:n%2?'shorts':'pants',hair:['#111','#5a3a1a','#d8b060'][n%3],hat:null});n++;
      for(const L of P.legs)L.rotation.x=-1.4;P.g.position.set(x+dx,.25,z+dz);P.g.rotation.y=ry;dn.add(P.g)}
     const pl=new THREE.Mesh(CY(.18,.18,.04,10),toon({color:'#f4f4f4'}));pl.position.set(x-.4,.46,z+1.4);dn.add(pl);const fd=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),toon({color:'#b85a2a'}));fd.scale.y=.5;fd.position.set(x-.4,.5,z+1.4);dn.add(fd)}
    for(let i=0;i<6;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),new THREE.MeshBasicMaterial({color:'#ffc860'}));l.position.set(-h+1+i*(W-2)/5,2.6,2.5);dn.add(l)}}
   post(sp.K,sp.O,sp.name,h-.7)}
  if(sp.id==='ambass'){/* Al Fresco at Ambassador in Paradise, Station 1, from photos: a cream three-storey resort behind, a big open
   restaurant under an orange awning on cream columns with a stone-faced bar and lit bottle shelves, a bamboo pergola with a clear roof
   in front, grey wicker tables with orange napkins on the sand, thatched umbrellas over wicker loungers, waiters in orange and white,
   a giant black gorilla statue holding a hand-painted sign, and the painted Al Fresco board. */
   /* behind the restaurant (photos): a sandy courtyard round a long pool, ringed by cream four-storey round towers with tall
      conical thatched roofs and curved balconies, a glass lift tower, thatched umbrellas, purple-cushioned wicker sofas, round
      glass tables with brown chairs, festoon bulbs strung across; and the A-frame Island Activity Desk with orange striped towels
      and a row of bouncy animal toys. */
   const TH=(r,hgt,x,y,z)=>{const c=new THREE.Mesh(new THREE.ConeGeometry(r,hgt,12),toon({color:'#b8a07a',flatShading:true}));c.position.set(x,y,z);g.add(c)};
   const tower=(x,z,fl)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(3,3,fl*3,12),toon({color:'#ecdcaa'}));c.position.set(x,fl*1.5,z);g.add(c);
     for(let f=1;f<=fl;f++){const bal=new THREE.Mesh(new THREE.CylinderGeometry(3.5,3.5,.9,12,1,true,-1.2,2.4),toon({color:'#f4ead0',side:THREE.DoubleSide}));bal.position.set(x,f*3-2.3,z);g.add(bal);b(2,1.4,.1,'#3a3430',x,f*3-1.4,z+3.02)}
     TH(4.2,4,x,fl*3+2,z)};
   for(let i=0;i<5;i++)tower(-h+3+i*6,-26-(i%2)*2,4);for(const z of [-13,-19])tower(-h-1,z,4);
   {const L=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,15,10),new THREE.MeshLambertMaterial({color:'#a8c8d4',transparent:true,opacity:.7}));L.position.set(h-2,7.5,-25);g.add(L);TH(1.8,2,h-2,16,-25)}
   const pool=new THREE.Mesh(new THREE.BoxGeometry(W-10,.05,6),toon({color:'#3ab0d8'}));pool.position.set(2,.06,-17);g.add(pool);b(W-9,.12,.3,'#e8e0cc',2,.06,-13.9);b(W-9,.12,.3,'#e8e0cc',2,.06,-20.1);
   for(const x of [-6,2,10]){const u=new THREE.Mesh(new THREE.ConeGeometry(1.8,.9,10),toon({color:'#c8aa74',flatShading:true}));u.position.set(x,2.6,-12.6);g.add(u);b(.06,2.4,.06,'#2a2420',x,1.2,-12.6)}
   for(const x of [-8,-2,4]){b(2.4,.45,.8,'#8a8480',x,.25,-10.5);b(2.3,.12,.7,'#b8a0c8',x,.5,-10.5);b(2.4,.6,.2,'#8a8480',x,.65,-10.9)}
   for(const [x,z] of [[-5,-6.5],[1,-7],[7,-6.5]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.06,14),new THREE.MeshLambertMaterial({color:'#4a5a5a',transparent:true,opacity:.8}));t.position.set(x,.78,z);g.add(t);b(.1,.75,.1,'#7a746e',x,.38,z);
     for(let k=0;k<4;k++){const a=k*Math.PI/2;b(.55,.5,.55,'#8a8480',x+Math.cos(a)*1.15,.25,z+Math.sin(a)*1.15);b(.5,.06,.5,'#4a2e22',x+Math.cos(a)*1.15,.52,z+Math.sin(a)*1.15)}}
   for(let i=0;i<3;i++){for(let k=0;k<9;k++){const bl=new THREE.Mesh(new THREE.SphereGeometry(.08,6,4),new THREE.MeshBasicMaterial({color:'#ffd860'}));bl.position.set(-h+3+k*(W-6)/8,4.6-Math.sin(k/8*Math.PI)*.6,-6-i*5);g.add(bl)}b(W-6,.02,.02,'#222',0,4.4,-6-i*5)}
   /* the Island Activity Desk: an A-frame cream house with a thatched hood, a counter of rolled orange towels, bouncy animal toys */
   {const ax=-h+2,az=-4;b(6,6,5,'#ecd8a0',ax,3,az-1);const r1=b(4.6,.3,6,'#b8a07a',ax-1.6,7.2,az-1);r1.rotation.z=.95;const r2=b(4.6,.3,6,'#b8a07a',ax+1.6,7.2,az-1);r2.rotation.z=-.95;
    b(3.2,2.4,.08,'#2a2a30',ax,6.2,az+1.53);b(6.4,.5,.9,'#f0e4c0',ax,3.4,az+1.9);for(let i=0;i<12;i++)b(.18,.8,.06,'#8a4a2a',ax-2.8+i*.5,4,az+2.3);
    b(3.6,1.8,.4,'#5a3a24',ax,1.6,az+1.6);for(let i=0;i<8;i++)b(.3,.22,.3,i%2?'#f4f4f0':'#e8742a',ax-1.4+i*.4,2.2,az+1.85);for(let i=0;i<6;i++)b(.7,.08,.5,i%2?'#f4f4f0':'#e8742a',ax+2,1.2+i*.09,az+1.9);
    sign('Island Activity Desk','#f0e8d8','#8a5a2a','italic 600 30px Georgia,serif',3.4,.45,ax,2.8,az+1.85);sign('AMBASSADOR IN PARADISE','#ecd8a0','#c8603a','700 30px system-ui',3,.4,ax,5.2,az+1.6);
    ['#2a6ad0','#e03a3a','#30a050','#f0c020','#e890b0','#f0c020'].forEach((c,i)=>{const x=ax-1.6+i*.6,z=az+2.6;const bd=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),toon({color:c}));bd.scale.set(1.2,1,.9);bd.position.set(x,.3,z);g.add(bd);const hd=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),toon({color:c}));hd.position.set(x+.2,.55,z);g.add(hd)})}
   /* a beach security guard (style only): orange polo, navy cargo shorts, black cap with sunglasses up on it, radio on the belt */
   {const P=personModel({skin:'#9a6a44',top:'#f07a20',topKind:'tee',bottom:'#1c2a4a',bottomKind:'shorts',hair:'#111',hat:'cap',hatC:'#151515',bare:true});const bo=P.body,A=(geo,c,x,y,z,o)=>{const m=new THREE.Mesh(geo,o||toon({color:c}));m.position.set(x,y,z);bo.add(m);return m};
    A(B(.34,.05,.08),'#16161a',0,1.86,.06);A(B(.13,.07,.02),'',-.08,1.86,.11,new THREE.MeshBasicMaterial({color:'#ffc020'}));A(B(.13,.07,.02),'',.08,1.86,.11,new THREE.MeshBasicMaterial({color:'#ffc020'}));
    A(B(.4,.035,.02),'#f07a20',0,1.36,.115);A(B(.03,.32,.02),'#2a3a8a',-.07,1.28,.125).rotation.z=.25;A(B(.03,.32,.02),'#2a3a8a',.07,1.28,.125).rotation.z=-.25;A(B(.09,.13,.01),'#f4f4f4',0,1.09,.13);
    A(B(.42,.05,.25),'#111',0,.93,0);A(B(.07,.17,.05),'#1a1a1a',.22,.86,.06);A(B(.012,.1,.012),'#1a1a1a',.23,1.0,.06);A(B(.08,.07,.02),'#c8a040',-.12,1.32,.12);
    for(const L of P.legs){const sh=new THREE.Mesh(B(.15,.1,.26),toon({color:'#1a1a1e'}));sh.position.set(0,-.86,.04);L.add(sh)}
    P.g.position.set(h-8,0,12.5);P.g.rotation.y=.4;g.add(P.g);
    {const v=new THREE.Vector3(h-8,0,12.5);g.localToWorld(v);HINTS.push(()=>!car.driving&&Math.hypot(player.position.x-v.x,player.position.z-v.z)<4?(CRIME.heat>0?'\u0001guard\u0001Beach security (orange polo, radio on his belt) is watching you. Keep walking.':'\u0001guard\u0001Beach security: "'+(typeof TOD!=='undefined'&&TOD.ph===0?'Good morning, sir. ':'')+'Enjoy the beach."'):'')}
    const ou=new THREE.Mesh(new THREE.ConeGeometry(2.4,.7,8),toon({color:'#e8642a'}));ou.position.set(h-6.5,2.7,13.2);g.add(ou);b(.08,2.6,.08,'#a8804a',h-6.5,1.3,13.2)}
   b(W-4,.3,7,'#e8e0cc',0,3.6,-.5);const aw=b(W-2,.08,3,'#e8643a',0,4.1,3.2);aw.rotation.x=-.2;
   for(let i=0;i<6;i++)for(const z of [-2.5,1.5])b(.45,3.6,.45,'#f0e8d0',-h+3+i*4.6,1.8,z);
   b(6,1.2,1.2,'#c8b898',h-6,.6,-2.5);b(6,.12,1.4,'#5a3a24',h-6,1.25,-2.5);b(6,2.4,.3,'#6a4428',h-6,2.4,-3.6);for(let i=0;i<10;i++)b(.12,.4,.12,['#d8a040','#4a7a3a','#c8c8c8','#8a3a20'][i%4],h-8.6+i*.55,2.1+(i%2)*.8,-3.4);
   for(let x=-h+1;x<h-1;x+=3)for(const z of [3,6.5])b(.14,2.8,.14,'#d8c08a',x,1.4,z);for(const z of [3,6.5])b(W-2,.16,.16,'#d8c08a',0,2.8,z);
   const roof=new THREE.Mesh(new THREE.BoxGeometry(W-2,.04,3.6),new THREE.MeshBasicMaterial({color:'#e8f0f4',transparent:true,opacity:.35}));roof.position.set(0,2.9,4.75);g.add(roof);
   for(let i=0;i<7;i++)b(.18,.7,.18,'#c8a870',-h+3+i*4,2.4,4.7);
   const tbl=(x,z)=>{b(1.4,.08,.9,'#8a8480',x,.78,z);b(.08,.75,.08,'#7a746e',x,.38,z);b(.25,.02,.2,'#e8582a',x-.3,.83,z);b(.25,.02,.2,'#e8582a',x+.3,.83,z);for(const s of [-1,1]){b(.6,.45,.6,'#8a8480',x+s*1,.22,z);b(.6,.5,.12,'#8a8480',x+s*1,.6,z-.25)}};
   for(let i=0;i<5;i++){tbl(-h+3+i*5.5,1);tbl(-h+5.5+i*5.5,4.6)}
   for(let i=0;i<4;i++){const x=-h+3+i*3.2,z=10;const u=new THREE.Mesh(new THREE.ConeGeometry(1.6,.8,10),toon({color:'#b89a68',flatShading:true}));u.position.set(x,2.5,z);g.add(u);b(.06,2.3,.06,'#222',x,1.2,z);
    const l=b(.7,.3,2,'#8a8480',x+.6,.25,z-.4);b(.65,.08,1.3,i%2?'#8a6a8a':'#4a2a20',x+.6,.43,z-.7);const bk=b(.65,.08,.7,i%2?'#8a6a8a':'#4a2a20',x+.6,.65,z+.35);bk.rotation.x=.6}
   /* the gorilla statue: sitting, one palm held open, a fist planted on the sand gripping the sign post */
   {const G=new THREE.Group();G.position.set(h-4,0,9);G.rotation.y=-.3;g.add(G);const bl=toon({color:'#16161a'}),S=(r,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),bl);m.position.set(x,y,z);m.scale.set(sx||1,sy||1,sz||1);G.add(m);return m};
    S(1,0,1.3,0,1.05,1.15,.9);S(.62,0,2.45,-.05,1.05,.9,.9);S(.62,0,3.05,-.1,.85,1.05,.85);S(.5,0,2.2,.18,1.3,.35,.9);
    S(.28,0,2.95,.45,1,.6,.6);S(.13,-.12,3.12,.6,1,.6,.6);S(.13,.12,3.12,.6,1,.6,.6);for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),toon({color:'#e8e0c8'}));e.position.set(s*.16,3.2,.58);G.add(e)}
    for(const s of [-1,1]){S(.5,s*.7,.45,.35,1,.7,1.25);S(.32,s*.6,.15,1.05,1,.5,1.3);S(.32,s*1.05,1.9,.1,.8,1.6,.8)}
    S(.28,-.9,1.05,.85,1.2,.4,1.1);S(.3,1.0,.25,.95,.9,.9,.9);
    b(.06,1.4,.06,'#6a4a30',h-4+.9,.9,9.9);const st=F.tex(160,72,(c,Wd,Hd)=>{c.fillStyle='#f0e8de';c.fillRect(0,0,Wd,Hd);c.strokeStyle='#e0806a';c.lineWidth=6;c.strokeRect(3,3,Wd-6,Hd-6);c.fillStyle='#d8604a';c.font='bold 20px system-ui';c.textAlign='center';c.fillText('AMBASSADOR',Wd/2,32);c.fillText('IN PARADISE',Wd/2,56)});F.plane(1.6,.72,st,h-3.1,1.4,9.95,g);
    {const v=new THREE.Vector3(h-4,0,9);g.localToWorld(v);if(typeof addCirc==='function')addCirc(v.x,v.z,1.4);
     /* a landmark: the gorilla gets its own map marker, and a line when you walk up to it */
     MAP.blips.push({x:v.x,z:v.z,kind:'mark_🦍',col:'#16161a',_g:(window.GORILLA={x:v.x,z:v.z})});window.GORILLA={x:v.x,z:v.z};
     HINTS.push(()=>!car.driving&&Math.hypot(player.position.x-v.x,player.position.z-v.z)<5?'Landmark: the Ambassador gorilla, Station 1. "Meet me at the gorilla."':'')}}
   const af=F.tex(200,140,(c,Wd,Hd)=>{c.fillStyle='#ece6d0';c.fillRect(0,0,Wd,Hd);c.strokeStyle='#6aa85a';c.lineWidth=5;c.strokeRect(6,6,Wd-12,Hd-12);c.textAlign='center';c.fillStyle='#e8923a';c.font='italic bold 22px Georgia,serif';c.fillText('Al Fresco Restaurant',Wd/2,40);c.fillStyle='#2a7ad8';c.font='italic 17px Georgia,serif';c.fillText('Awarded no.1 restaurant',Wd/2,78);c.fillText('in the island of Boracay',Wd/2,104)});
   b(2,1.4,.06,'#ece6d0',h-1.2,.9,11.5);F.plane(2,1.4,af,h-1.2,.9,11.54,g);
   b(.9,1.3,.5,'#8a4a24',-h+1.5,.65,7.2);const bf=F.tex(80,120,(c,Wd,Hd)=>{c.fillStyle='#1c1814';c.fillRect(0,0,Wd,Hd);c.fillStyle='#c83a2a';c.beginPath();c.arc(Wd/2,44,22,0,7);c.fill();c.fillStyle='#fff';c.font='bold 12px system-ui';c.textAlign='center';c.fillText('₱850',Wd/2,48);c.fillStyle='#e8c060';c.font='bold 10px Georgia';c.fillText('BREAKFAST',Wd/2,88);c.fillText('BUFFET',Wd/2,102)});F.plane(.7,1,bf,-h+1.5,.75,7.46,g);
   for(const [x,z,r] of [[-h+6,2.6,0],[2,4.5,1]]){const P=personModel({skin:'#a8724a',top:'#f4f4f2',topKind:'tee',trim:'#e8642a',bottom:'#e8642a',bottomKind:'shorts',hair:'#111',hat:null});P.g.position.set(x,0,z);P.g.rotation.y=r*1.4;g.add(P.g)}
   post(sp.K,sp.O,sp.name,-h+1.5)}
  if(sp.id==='blakes'){b(W,8,6,'#5a7aa8',0,4,-3.5);for(const x of [-3.6,0,3.6]){b(3,2.2,.06,'#20262a',x,5.5,-.45);b(3,2,.06,'#20262a',x,1.8,-.45);for(const y of [3.1,6.9]){const t=b(3.4,.8,1,'#a8906a',x,y,-.1);t.rotation.x=.35}}
   const c=new THREE.Mesh(new THREE.CircleGeometry(1.1,20),toon({color:'#8a6a44'}));c.position.set(0,7.6,-.42);g.add(c);sign("Blake's",'#8a6a44','#fff','900 70px Georgia,serif',1.8,.5,0,7.65,-.4);b(W-1,.15,.5,'#c84a3a',0,.1,.8);
   const ub=new THREE.Mesh(new THREE.ConeGeometry(1.8,.8,10),toon({color:'#c8a870'}));ub.position.set(-1,2.8,1.6);g.add(ub);b(.06,2.6,.06,'#888',-1,1.3,1.6);b(5,.5,.6,'#b8a890',-2,.25,3.6);post(sp.K,sp.O,sp.name,0)}
  if(sp.id==='truehome'){b(W,7.5,6,'#d8d6cc',0,3.75,-3.5);for(const x of [-h+.8,h-.8])for(let i=0;i<6;i++)b(.12,2.8,.12,'#a8703a',x-.6+i*.24,5.2,-.3);b(W-3,2.4,.06,'#2a3036',0,5.2,-.45);b(W-3,.9,.06,'#d0d8dc',0,4.3,-.2);for(let i=0;i<7;i++){const l=b(1.3,.5,.2,'#9a6a3a',-4.2+i*1.4,3.1,-.2);l.rotation.x=.4}b(W-3,2.4,.06,'#20262a',0,1.3,-.45);
   sign('TRUE·HOME  hotel & bistro','#f4f4f2','#222','600 36px Georgia,serif',3.4,.7,0,3.9,-.3);b(W-3,.2,1.2,'#5a3a2a',0,.1,.6);post(sp.K,sp.O,sp.name,0)}
  if(sp.id==='sunny'){b(W,7.2,6,'#f6f6f2',0,3.6,-3.5);thatch(W+.6,3.4,-.1);thatch(W+.6,7,-.4);b(W-2,2.3,.05,'#cfd8dc',0,4.9,-.48);for(const x of [-4,-1,2,5]){b(.7,.8,.7,'#f0c020',x,.6,0);const s=new THREE.Mesh(new THREE.OctahedronGeometry(.3),toon({color:'#f2c21a'}));s.position.set(x+.6,2.4,-.4);g.add(s)}
   b(1.2,7,.2,'#fff',-h-.8,3.5,-1);for(let k=0;k<12;k++)b(1.1,.06,.25,'#fff',-h-.8,.5+k*.55,-.85);b(W,.6,1.2,'#d8c898',0,.3,1.6);sign('the SUNNY SIDE CAFE','#f6f6f2','#222','700 40px Georgia,serif',5,.9,0,5.85,-.45);post(sp.K,sp.O,sp.name,0)}
  if(sp.id==='paraw'){b(W,3.5,6,'#9ee0d4',0,1.75,-3.5);b(W,.8,1.5,'#6e7276',0,3.8,-.8);for(const x of [-4.5,4.5]){b(7.5,3,.2,'#7a2a2a',x,5.4,-.9);const r=new THREE.Mesh(new THREE.ConeGeometry(5.4,3.2,4),toon({color:'#8a6a44'}));r.rotation.y=Math.PI/4;r.scale.z=.7;r.position.set(x,8.4,-3);g.add(r)}
   for(const x of [-6,-2,2,6]){b(.08,2.6,.08,'#c8a870',x,1.3,2);const u=new THREE.Mesh(new THREE.ConeGeometry(1.6,.6,10),toon({color:'#f6f4ee'}));u.position.set(x,2.7,2);g.add(u)}
   const sail=new THREE.Mesh(new THREE.PlaneGeometry(8,3),toon({color:'#3ab8c0',side:THREE.DoubleSide}));sail.rotation.x=-1.2;sail.position.set(-3,3.6,1);g.add(sail);
   for(let i=0;i<8;i++){const x=-h+1.5+i*2.1;b(1.6,.03,1.1,'#8a7458',x,.02,5);b(.6,.25,.45,'#f2b818',x-.3,.15,5);b(.6,.25,.45,'#f2b818',x+.35,.15,4.8)}
   sign('PARAW  Beach Club','#9ee0d4','#fff','italic 700 44px Georgia,serif',5,1,-4.5,2.6,-.45);post(sp.K,sp.O,sp.name,0)}
  if(sp.id==='soul'){b(W,7,6,'#e8e0cc',0,3.5,-3.5);for(let i=0;i<6;i++)b(1.9,2,.08,i==5?'#8ad0d8':'#2a3036',-h+1.6+i*2.1,5,-.45);b(W,.15,.15,'#8a5a32',0,6,-.4);b(W,.15,.15,'#8a5a32',0,4,-.4);for(const x of [-4,-1,2,5]){b(.6,.05,.6,'#555',x,.8,-1);b(.05,.8,.05,'#555',x,.4,-1)}
   const o=new THREE.Mesh(new THREE.CircleGeometry(.7,16),toon({color:'#e0782c'}));o.position.set(-h+1.2,2.2,-.4);g.add(o);sign('CAFE GOT SOUL','#2a3036','#fff','700 40px system-ui',3.2,.7,3.5,5,-.38);post(sp.K,sp.O,sp.name,0)}
  if(sp.id==='smooth'){b(W,7,6,'#f4f4f0',0,3.5,-3.5);b(W-1,2.8,.05,'#bcd2d6',0,5.2,-.45);b(W-1,2.8,.05,'#9ab4ba',0,1.6,-.45);for(let i=0;i<10;i++){const l=b(.7,.3,2,'#f6f6f6',-h+1.2+i*1.6,.2,3.5);l.rotation.x=-.12}for(const x of [-5,2])
   {b(.08,2.4,.08,'#ccc',x,1.2,2);const u=new THREE.Mesh(new THREE.ConeGeometry(1.5,.5,10),toon({color:'#f6f4ee'}));u.position.set(x,2.5,2);g.add(u)}sign('Smooth','#f4f4f0','#20305a','italic 700 50px Georgia,serif',2.6,.7,0,3.5,-.42);post(sp.K,sp.O,sp.name,0)}
  if(sp.id==='diamond'){b(W,10,7,'#7a6a58',0,5,-4.2);for(let f=0;f<3;f++){thatch(W+.4,2.9+f*3.2,-.2);b(W-1,1.6,.06,'#c8d0d4',0,1.8+f*3.2,-.72)}b(W,1.4,2,'#a8a49a',0,.7,1.2);for(const x of [-6,5]){for(let k=0;k<5;k++)b(1.4,.28,.5,'#bdb9ae',x,.14+k*.28,3.4-k*.45);b(.06,1,2.4,'#fff',x+.75,1.4,2.4)}
   for(let i=0;i<14;i++)b(.12,.9,.12,'#8a6a4a',-h+1+i*2.2,1.85,2);b(W,.1,.1,'#8a6a4a',0,2.3,2);sign('DIAMOND  WATER EDGE RESORT','#2a2420','#eee','700 34px Georgia,serif',8,1.2,8,8.2,-.6);
   const cup=new THREE.Mesh(new THREE.CylinderGeometry(.55,.4,2,12),toon({color:'#f6f6f2'}));cup.position.set(3,1,3);g.add(cup);b(.08,.8,.08,'#fff',3.2,2.3,3);
   sign("jonah's fruit shake",'#f6d65a','#1a50a0','700 46px system-ui',3,.75,0,3.1,-.6);sign('NEW WAVE DIVERS','#f4f4f4','#14365a','900 46px system-ui',4.4,.8,-9,3.1,-.6);post(sp.K,sp.O,"Jonah's fruit shakes",3.5);post(sp.K2,sp.O2,'New Wave Divers',-9)}
  if(sp.id==='maitai'){b(W,8,6,'#1e5a3a',0,4,-3.5);b(W,.12,1.6,'#e8a030',0,8.1,-1.5);for(let i=0;i<8;i++)b(.06,1,.06,'#e8a030',-h+.5+i*1.15,8.6,-.8);b(W-1,2,.05,'#20262a',0,5.3,-.45);b(4,1,.1,'#c8302a',0,4.4,-.4);for(const x of [-2.6,2.6]){b(1,2,.1,'#d8c050',x,2.6,-.4);b(.6,.4,.12,'#3a3a1a',x,2.9,-.33)}
   for(let i=0;i<5;i++){const lf=new THREE.Mesh(new THREE.CircleGeometry(.6,6),toon({color:'#5ab04a'}));lf.position.set(-h+1+i*1.8,6.6+(i%2)*.5,-.42);g.add(lf)}b(W,.5,1,'#3a8a3a',0,1.6,.8);sign('MAI TAI','#1e5a3a','#f0c040','900 70px system-ui',3.4,1.1,0,6.7,-.38);post(sp.K,sp.O,sp.name,0)}
  try{MAP.labels.push({n:(sp.ic||'')+' '+sp.name,x:w.x,z:w.z,shop:1});if(SHOPLAB.list)SHOPLAB.list.push({x:w.x+w.nx*4,z:w.z+w.nz*4,n:sp.name,ic:sp.ic,col:sp.col})}catch(e){}},
 at(){if(car.driving||MODE||where!=='island')return null;const p=player.position;for(const k of this.P){if(!k.hide&&CRIME.state)continue;if(Math.hypot(p.x-k.x,p.z-k.z)<2.6)return k}return null},
 use(){const k=this.at();if(!k)return false;const now=performance.now()/1000;
  if(k.hide){if(now-k.lastT<12){toast('Keep your head down a bit longer',1.6);return true}k.lastT=now;const h=+CRIME.heat||0;if(h>0){CRIME.heat=Math.max(0,h-1);toast('You crouch in the ruins until the street goes quiet. Heat down to '+CRIME.heat,2.6)}else toast('Nobody is after you. Just broken glass and geckos in here',2.2);return true}
  const quick=now-k.lastT<.5;k.lastT=now;if(!quick){k.sel=(k.sel+1)%k.O.length;const o=k.O[k.sel];toast(k.who+': '+o[0]+', ₱'+o[1].toLocaleString()+'. Double-tap '+k.K+' to buy',2.4);return true}
  k.lastT=-9;const [n,pr,hp,st]=k.O[k.sel];if(CRIME.cash<pr){toast(n+': ₱'+pr.toLocaleString()+". You can't afford it",2);return true}addCash(-pr);if(hp)FIGHT.hp=Math.min(100,FIGHT.hp+hp);if(st){try{STATUS.add(st)}catch(e){}}toast(k.who+': '+n+'. ₱'+pr.toLocaleString()+(hp?', +'+hp+' health':'')+(st?', Status +'+st:''),3);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('row',e);if(++this.err>5)this.built=true}}}};
