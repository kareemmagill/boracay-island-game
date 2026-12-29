// White Beach: the building fronts that face it, the loungers and the sand castles.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0250 inDeck, buildBeachfront

// ---------- White Beach waterfront: every building facing the beach gets a shop or restaurant front ----------
// From Street View: open terraces under thatch or canvas canopies, bamboo bars, glass resort lobbies behind
// hedges, signs on the canopy fascia, string lights, and tables, umbrellas and bean bags out on the sand.
function inDeck(x,z,m=0){const G=ISL.deckG;if(!G)return false;const cx=Math.floor(x/32),cz=Math.floor(z/32);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const d of G.get((cx+a)*100000+cz+b)||[]){const rx=x-d[0],rz=z-d[1],u=rx*d[2]+rz*d[3],l=rx*d[4]+rz*d[5];if(u>-m&&u<4.6+m&&Math.abs(l)<d[6]+m)return true}return false}
function buildBeachfront(D){ISL.deckG=new Map();
 let rs=17;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 const G=(x,z)=>Math.max(islandH(x,z),.3);
 // White Beach coastline points (three.js coords), facing west
 const cps=[],CH=new Map();
 for(const [x,y] of coastPoints(D,6)){if(y<-2650||y>-40||x>250)continue;const z=-y,gx=islandElev(x+5,z)-islandElev(x-5,z);if(gx<.5)continue;
  cps.push([x,z]);const k=Math.floor(x/40)*100000+Math.floor(z/40);(CH.get(k)||CH.set(k,[]).get(k)).push([x,z])}
 const nearCoast=(x,z)=>{let best=null,bd=80;const cx=Math.floor(x/40),cz=Math.floor(z/40);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const L=CH.get((cx+a)*100000+cz+b);if(L)for(const q of L){const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;best=q}}}return best?[best,bd]:null};
 const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length/2-1;i<p.length/2;j=i++){const xi=p[2*i],zi=p[2*i+1],xj=p[2*j],zj=p[2*j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
 const W=6;   // bay width the models are built for
 const THA='#b08a50',WOOD='#9a6b43',POST='#6b4b2e';
 const deck=[[B(4,.25,W),WOOD,[2,.12,0]],[B(.2,2.9,.2),POST,[3.9,1.45,-W/2+.25]],[B(.2,2.9,.2),POST,[3.9,1.45,W/2-.25]],[B(.2,2.9,.2),POST,[3.9,1.45,0]]];
 const frontWall=c=>[[B(.1,2.5,W-.8),'#2f3a4f',[.06,1.35,0]],[B(.26,3,.35),c,[.12,1.5,-W/2+.2]],[B(.26,3,.35),c,[.12,1.5,W/2-.2]]];
 /* 2.31: a clipped hedge the same size as before: a dark core with sprays of small leaves, lighter towards the top, a few red flowers */
 const hedge=(x,z,w,h,l)=>{const o=[[B(w*.9,h*.92,l*.97),'#2c5f2b',[x,h*.46,z]]],g=new THREE.PlaneGeometry(.17,.11),C=['#2f6a2f','#3f8038','#549a42','#74b352'];let q=5;const r=()=>{q=(q*16807)%2147483647;return q/2147483647};
  for(let i=0;i<78;i++){const top=i%3===0,sd=i%2?1:-1,u=r()-.5,v=r(),c=C[Math.min(3,Math.floor((top?2.2:v*2.6)+r()))];o.push(top?[g,c,[x+u*w*.92,h*.96,z+(v-.5)*l*.97],[-1.2+r()*.8,r()*6.3,0]]:[g,i%26===1?'#d8382f':c,[x+sd*w*.47,.06+v*h*.88,z+u*l*.97],[(r()-.5)*1.1,sd*1.57+(r()-.5)*.9,(r()-.5)*2]])}return o};
 const styles=[
  // thatched terrace
  kit([...deck,...frontWall('#7b5236'),[B(4.6,.18,W+.3),THA,[2.1,3.05,0],[0,0,-.2]],[B(.25,.5,W+.3),'#8a6a3c',[4.3,2.6,0]]]),
  // canvas canopy, green valance
  kit([...deck,...frontWall('#f4efe4'),[B(4.3,.08,W),'#f4f1ea',[2,3,0],[0,0,-.08]],[B(.06,.4,W),'#2e8b57',[4.15,2.75,0]],[B(.06,.4,W),'#2e8b57',[.1,2.95,0]]]),
  // bamboo bar with stools under a steep thatch
  kit([...deck,...frontWall('#c9a57a'),[B(.8,1.1,W*.8),'#c9a57a',[3.2,.8,0]],[B(1,.08,W*.85),'#7b5236',[3.2,1.38,0]],...[-2,-1,0,1,2].map(z=>[CY(.2,.2,.08,8),'#7b5236',[4.2,.85,z*.9]]),...[-2,-1,0,1,2].map(z=>[CY(.04,.04,.75,4),'#3b2f2a',[4.2,.45,z*.9]]),[prism(W+.4,4.8,1.7),THA,[2.1,2.95,0],[0,Math.PI/2,0]]]),
  // resort lobby: glass front, low hedge, white canopy
  kit([[B(.1,2.8,W-.6),'#4a6a8a',[.06,1.5,0]],[B(.1,.3,W),'#f4efe4',[.08,3,0]],[B(1.2,.12,W),'#f4efe4',[.6,3.1,0]],...hedge(3.4,-W*.28,.8,.8,W*.42),...hedge(3.4,W*.28,.8,.8,W*.42),[B(3,.12,1.6),'#cfc6b4',[1.8,.06,0]]])];
 const sL=styles.map(()=>[]),signQ=[],lights=[],tables=[],umbs=[[],[],[]],bags=[];
 const tableG=kit([[CY(.5,.5,.06,10),'#f4efe4',[0,.75,0]],[CY(.06,.06,.75,6),'#3b2f2a',[0,.37,0]],...[0,1,2,3].map(k=>[B(.45,.08,.45),'#7b5236',[Math.cos(k*1.57)*.95,.45,Math.sin(k*1.57)*.95]]),...[0,1,2,3].map(k=>[B(.08,.45,.45),'#7b5236',[Math.cos(k*1.57)*1.18,.7,Math.sin(k*1.57)*1.18],[0,-k*1.57,0]])]);
 const umb=c=>kit([[CY(.04,.04,2.5),'#f4efe4',[0,1.25,0]],[new THREE.ConeGeometry(1.7,.6,8),c,[0,2.5,0]]]);
 const umbG=[umb('#2e8b57'),umb('#f4f1ea'),umb('#d23b32')];
 const bagG=kit([[ICO(.55),'#f2c230',[0,.35,0],[0,0,0],[1,.6,1]]]),bagG2=kit([[ICO(.55),'#e8372c',[0,.35,0],[0,0,0],[1,.6,1]]]),bagG3=kit([[ICO(.55),'#2f7fd1',[0,.35,0],[0,0,0],[1,.6,1]]]);
 const bagsL=[[],[],[]];
 let nB=0,nBld=0;
 for(const b of D.buildings){
  const p=b.p,n=p.length/2;if(n<3)continue;let cx=0,cy=0;for(let i=0;i<n;i++){cx+=p[2*i]/n;cy+=p[2*i+1]/n}
  if(cy<-2700||cy>0||cx>300)continue;const nc=nearCoast(cx,-cy);if(!nc)continue;
  const poly=[];for(let i=0;i<n;i++)poly.push(p[2*i],-p[2*i+1]);
  let base=Infinity;for(let i=0;i<n;i++)base=Math.min(base,islandH(p[2*i],-p[2*i+1]));base=Math.max(base,.3);
  const style=Math.floor(R()*styles.length);let used=false;
  for(let i=0;i<n;i++){const j=(i+1)%n,ax=poly[2*i],az=poly[2*i+1],bx=poly[2*j],bz=poly[2*j+1],L=Math.hypot(bx-ax,bz-az);if(L<4)continue;
   const tx=(bx-ax)/L,tz=(bz-az)/L;let nx=tz,nz=-tx;const mx=(ax+bx)/2,mz=(az+bz)/2;if(inPoly(poly,mx+nx*.5,mz+nz*.5)){nx=-nx;nz=-nz}
   const c=nearCoast(mx,mz);if(!c)continue;const [q,d]=c,ux=(q[0]-mx)/d,uz=(q[1]-mz)/d;if(nx*ux+nz*uz<.55)continue;
   // frontage only: nothing else between this wall and the sand
   let clear=true;for(let s=2;s<Math.min(d-4,40);s+=2.5){if(pushOutB(mx+nx*s,mz+nz*s,.6)){clear=false;break}}if(!clear)continue;
   used=true;const nb=Math.max(1,Math.round(L/W)),w=L/nb,yaw=Math.atan2(-nz,nx);
   for(let k=0;k<nb;k++){const s=(k+.5)*w,x=ax+tx*s,z=az+tz*s;nB++;
    sL[style].push([x,base,z,yaw,1,1,w/W]);if(style<3)(ISL.tillQ||(ISL.tillQ=[])).push([x,base,z,nx,nz,tx,tz,style]);{const gk=Math.floor(x/32)*100000+Math.floor(z/32);(ISL.deckG.get(gk)||ISL.deckG.set(gk,[]).get(gk)).push([x,z,nx,nz,tx,tz,w/2])}addCirc(x+nx*3.9-tx*w/2*.8,z+nz*3.9-tz*w/2*.8,.2);addCirc(x+nx*3.9+tx*w/2*.8,z+nz*3.9+tz*w/2*.8,.2);
    if(style!==3)signQ.push({x:x+nx*(style===2?2:4.45),z:z+nz*(style===2?2:4.45),y:base+(style===0?2.6:style===1?2.75:3.6),nx,nz,tx,tz,w:Math.min(w*.7,4),word:Math.floor(R()*12)});
    if(style!==3){const y=base+2.55;for(let t=0;t<8;t++){const a=-w/2+w*t/8,b2=-w/2+w*(t+1)/8,sa=Math.sin(t/8*Math.PI*2)*.12,sb=Math.sin((t+1)/8*Math.PI*2)*.12;lights.push(x+nx*4.05+tx*a,y-.1-Math.abs(sa),z+nz*4.05+tz*a,x+nx*4.05+tx*b2,y-.1-Math.abs(sb),z+nz*4.05+tz*b2)}}
    // out on the sand
    const m=1+Math.floor(R()*3);for(let t=0;t<m;t++){const o=6.5+R()*8,lat=(R()-.5)*w*.8,px=x+nx*o+tx*lat,pz=z+nz*o+tz*lat;if(islandElev(px,pz)<.35||pushOutB(px,pz,1.3))continue;
     const r=R();if(r<.45){tables.push([px,G(px,pz),pz,R()*6]);addCirc(px,pz,.7);if(R()<.6)umbs[style===1?0:style===3?1:Math.floor(R()*3)].push([px,G(px,pz),pz,0])}
     else if(r<.75){bagsL[Math.floor(R()*3)].push([px,G(px,pz),pz,R()*6]);addCirc(px,pz,.6)}
     else{umbs[Math.floor(R()*3)].push([px,G(px,pz),pz,0]);addCirc(px,pz,.1)}}}
  }
  if(used)nBld++;
 }
 styles.forEach((g,i)=>place2(g,sL[i]));KNOCK.reg(place(tableG,tables),.7,'table');umbG.forEach((g,i)=>KNOCK.reg(place(g,umbs[i]),.35,'umb'));[bagG,bagG2,bagG3].forEach((g,i)=>KNOCK.reg(place(g,bagsL[i]),.6,'bag'));
 if(lights.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(lights,3));scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#ffd86b'})))}
 {const BG=['#f4efe4','#f6d34a','#2a2730','#c8322b','#2f7fd1','#2e8b57'],FG=['#c8322b','#2a2730','#f6d34a','#f4efe4','#f4efe4','#f4efe4'],L=[];
  for(const q of signQ){const name=nearestName(D,q.x-q.nx*4,q.z-q.nz*4,30);if(!name)continue;const c=Math.floor(R()*6);L.push({x:q.x+q.nx*.15,y:q.y,z:q.z+q.nz*.15,tx:q.tx,tz:q.tz,w:q.w,h:.52,name,bg:BG[c],fg:FG[c]})}
  signQ.length=nameSigns(L)}
 ISL.counts.beachfront={buildings:nBld,bays:nB,signs:signQ.length,tables:tables.length,umbrellas:umbs.flat().length,beanbags:bagsL.flat().length,coastPts:cps.length};
}
//@@ 1210 trunkAt, SANDC

/* sand castles: 3 sites along White Beach, as the local sand castle makers build them: a big scraped plinth of packed sand,
   spired castles on top, blue buckets and shovels stuck in the sand. Three builders in matching red team shirts (no name on
   them) work by day: one crouched carving the wall, one leaning in patting a tower into shape, one standing hands on hips with
   his face wrapped against the sun. The castle is solid on foot; drive into it and it is flattened, the builders stop and stare,
   then build it back up over about 2 minutes. */
/* is there a tree trunk within r of (x,z)? (a 4 m grid over TREES, built on first use) */
function trunkAt(x,z,r){let G=trunkAt.G;if(!G||trunkAt.n!==TREES.length){trunkAt.n=TREES.length;G=trunkAt.G=new Map();for(const t of TREES){const k=Math.floor(t[1]/4)*100000+Math.floor(t[3]/4);(G.get(k)||G.set(k,[]).get(k)).push(t)}}
 const c=Math.floor(x/4),d=Math.floor(z/4),m=Math.ceil(r/4);for(let a=-m;a<=m;a++)for(let b=-m;b<=m;b++)for(const t of G.get((c+a)*100000+d+b)||[])if(Math.hypot(t[1]-x,t[3]-z)<r)return true;return false}
var SANDC={list:[],tries:0,built:false,FR:[.3,.5,.71],
 castleGeo(){const T=THREE,G=new T.Group(),sand='#dcc79c',dark='#c6ad7c',win='#5a4630';
  const m=(geo,c,x,y,z,ry)=>{const o=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}));o.position.set(x,y,z);if(ry)o.rotation.y=ry;G.add(o);return o};
  /* the top: two castle clusters, keeps with windows and towers with conical spires (plinth top at y=1.1) */
  const keep=(x,z,w,h,d)=>{m(B(w,h,d),sand,x,1.1+h/2,z);for(let i=0;i<Math.max(1,Math.round(w/.22));i++)m(B(.06,.09,.01),win,x-w/2+.11+i*.22,1.1+h*.62,z+d/2+.005)};
  const tower=(x,z,r,h,sp)=>{m(CY(r,r*1.06,h,8),sand,x,1.1+h/2,z);m(CY(0,r*1.25,sp,8),dark,x,1.1+h+sp/2,z);m(B(.05,.08,.01),win,x,1.1+h*.7,z+r)};
  for(const [cx,k] of [[-.62,1],[.6,.85]]){keep(cx,0,.7*k,.28,.5*k);keep(cx+.18*k,.14,.4*k,.46,.3*k);
   tower(cx-.3*k,.18,.11*k,.4*k,.32*k);tower(cx+.05*k,-.05,.13*k,.62*k,.5*k);tower(cx+.32*k,.2,.1*k,.36*k,.3*k);tower(cx-.12*k,.24,.08*k,.25*k,.22*k)}
  const top=mergeGroup(G);G.clear();
  /* the plinth: a square frustum of packed sand, its wall scraped; a part-shaped sand column at the back corner */
  const p=new T.Mesh(CY(1.95,2.9,1.1,4),new T.MeshBasicMaterial({color:'#d3bc8c'}));p.rotation.y=Math.PI/4;p.position.y=.55;G.add(p);
  m(CY(.28,.33,.55,10),'#cdb586',1.05,1.38,-.55);const plinth=mergeGroup(G);G.clear();
  /* kit: 3 blue buckets (yellow labels) and 2 shovels stuck in the sand */
  for(const [x,z] of [[2.3,-.6],[2.55,-.15],[2.2,.5]]){m(CY(.17,.14,.33,10),'#3a8ac0',x,.165,z);m(B(.16,.1,.01),'#f2d23a',x,.17,z+.16)}
  for(const [x,z,a] of [[2.7,.9,.15],[2.95,.55,-.12]]){const g=new T.Group();g.position.set(x,0,z);g.rotation.z=a;G.add(g);
   const h=new T.Mesh(B(.04,1.05,.04),new T.MeshBasicMaterial({color:'#9a7448'}));h.position.y=.72;g.add(h);
   const gr=new T.Mesh(B(.14,.12,.05),new T.MeshBasicMaterial({color:'#2f6fc0'}));gr.position.y=1.26;g.add(gr);
   const bl=new T.Mesh(B(.22,.3,.03),new T.MeshBasicMaterial({color:'#2a2a30'}));bl.position.y=.12;g.add(bl)}
  const kit=mergeGroup(G);
  const flat=new T.CylinderGeometry(1.6,3.1,.35,10);return {top,plinth,kit,flat}},
 LOOK:[{top:'#c8283c',bottom:'#ff4fa0',hat:null},{top:'#c8283c',bottom:'#1b1622',hat:'bucket',hatC:'#8a7a5a'},{top:'#9e2236',bottom:'#3a3a40',hat:'scarf',hatC:'#6a3a5a'}],
 worker(L){const M=personModel({skin:'#8a5a3a',top:L.top,topKind:'tee',bottom:L.bottom,bottomKind:'shorts',hair:'#15110f',hat:L.hat,hatC:L.hatC,bare:true});
  const R=rigModel(M.g);R.mesh.castShadow=true;scene.add(R.mesh);return {M,R}},
 build(){if(this.built)return true;if(++this.tries>30||typeof NPPL==='undefined'||!NPPL.path)return false;const G=this.castleGeo();
  for(const fr0 of this.FR){let fr=fr0;for(let k=0;k<16;k++){const q=fr0+(k%2?1:-1)*Math.ceil(k/2)*4/NPPL.plen,[a0,b0]=NPPL.at(NPPL.plen*q);if(!trunkAt(a0,b0,4.2)){fr=q;break}}
   const [x0,z0,tx,tz]=NPPL.at(NPPL.plen*fr),l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x0+nx*6,z0+nz*6)<islandElev(x0-nx*6,z0-nz*6)){nx=-nx;nz=-nz}
   /* 1 m toward the sea from the walkers' line; the castle's long side faces along the beach */
   const x=x0-nx*1,z=z0-nz*1,y=Math.max(heightAt(x,z),.05),yaw=Math.atan2(-nx,-nz),mk=(geo,mat)=>{const o=new THREE.Mesh(geo,mat||kitMat);o.position.set(x,y,z);o.rotation.y=yaw;o.castShadow=true;o.receiveShadow=true;scene.add(o);return o};
   const c={x,z,y,yaw,ux:Math.cos(yaw),uz:-Math.sin(yaw),fx:Math.sin(yaw),fz:Math.cos(yaw),top:mk(G.top),plinth:mk(G.plinth),kit:mk(G.kit),flat:mk(G.flat,this.flatMat||(this.flatMat=toon({color:'#d3bc8c'}))),st:'ok',t:0,k:1,W:this.LOOK.map(L=>this.worker(L)),T:Math.random()*9};
   c.flat.visible=false;c.flat.position.y=y+.12;this.list.push(c)}
  /* a picture next to the castle costs ₱20, as on the real beach: the yellow button / E pays, the crew snap it */
  try{HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.act())}catch(e){}
  return this.built=true},
 PRICE:20,
 near(){if(car.driving||(typeof MODE!=='undefined'&&MODE)||CRIME.state||where!=='island'||(typeof NIGHT!=='undefined'&&NIGHT.on))return null;const p=player.position;
  for(const c of this.list)if(c.st==='ok'&&Math.hypot(p.x-c.x,p.z-c.z)<4.6)return c;return null},
 hint(){const c=this.near();if(!c)return '';if(c.snap>0)return 'Nice picture!';
  return (APP||usedTouch?'Tap the yellow button to ':'Press E to ')+'pay ₱'+this.PRICE+' for a picture with the sand castle'},
 act(){const c=this.near();return c&&!(c.snap>0)?'PHOTO':''},
 use(){const c=this.near();if(!c)return false;if(c.snap>0)return true;
  if(CRIME.cash<this.PRICE){toast('Sand castle builder: "Picture is ₱'+this.PRICE+' po." You don\'t have it.',2.4);return true}
  addCash(-this.PRICE);c.snap=6;try{SFX.play&&SFX.play('cash')}catch(e){}
  /* camera flash */let fl=document.getElementById('scFlash');if(!fl){fl=document.createElement('div');fl.id='scFlash';fl.style.cssText='position:fixed;inset:0;background:#fff;pointer-events:none;z-index:50;opacity:0;transition:opacity .5s'; document.body.appendChild(fl)}
  fl.style.transition='none';fl.style.opacity='.85';requestAnimationFrame(()=>{fl.style.transition='opacity .6s';fl.style.opacity='0'});
  toast('Click! A picture with the sand castle: ₱'+this.PRICE+'. "Salamat po!"',2.8);return true},
 /* where each builder stands, in the castle's own frame: [along, out (+ = the sea-facing wall's side), facing] */
 SPOT:[[-.5,2.4,0],[.9,2.3,0],[3.3,1.7,Math.PI*.25]],   /* the plinth's foot reaches 2.05 m out */
 crumble(c){if(c.st!=='ok'&&c.st!=='build')return;c.st='flat';c.t=20;c.k=0;try{SFX.P.thud&&SFX.P.thud(c.x,c.z,1.2)}catch(e){}toast('You flattened a sand castle. The builders are not happy.',3)},
 step(dt){if(where!=='island'){for(const c of this.list)c.top.visible=c.plinth.visible=c.kit.visible=c.flat.visible=false;return}
  if(!this.built&&!this.build())return;const day=!(typeof NIGHT!=='undefined'&&NIGHT.on),p=player.position,drv=car.driving,px=drv?car.x:p.x,pz=drv?car.z:p.z;
  for(const c of this.list){const d=Math.hypot(px-c.x,pz-c.z),vis=d<220;
   /* state: ok -> flat (20 s of staring) -> build (90 s, rising) -> ok */
   if(c.st==='flat'&&(c.t-=dt)<=0){c.st='build';c.t=90}
   if(c.st==='build'){c.t-=dt;c.k=Math.min(1,1-c.t/90);if(c.t<=0){c.st='ok';c.k=1}}
   const k=c.k;c.plinth.visible=vis&&k>.02;c.top.visible=vis&&k>.55;c.kit.visible=vis;c.flat.visible=vis&&c.st!=='ok';
   c.plinth.scale.set(1,Math.max(.02,Math.min(1,k/.55)),1);c.top.scale.set(1,Math.max(.02,(k-.55)/.45),1);c.top.position.y=c.y+1.1*(1-c.plinth.scale.y);
   /* solid: walkers are pushed out of the plinth; a vehicle at speed flattens it */
   const lx=(px-c.x)*c.ux+(pz-c.z)*c.uz,lz=(px-c.x)*c.fx+(pz-c.z)*c.fz,half=1.4+.65*(k>.3?1:0);
   if(c.st==='ok'||k>.3){if(Math.abs(lx)<half&&Math.abs(lz)<half){if(drv){if(Math.hypot(car.vx,car.vz)>2.5)this.crumble(c)}
     else if(!(typeof MODE!=='undefined'&&MODE&&MODE.name)){const ox=Math.abs(lx)>Math.abs(lz)?Math.sign(lx)*(half-Math.abs(lx)):0,oz=ox?0:Math.sign(lz||1)*(half-Math.abs(lz));p.x+=ox*c.ux+oz*c.fx;p.z+=ox*c.uz+oz*c.fz}}}
   if(c.snap>0)c.snap-=dt;if(c.offer>0)c.offer-=dt;
   if(!drv&&day&&c.st==='ok'&&d<7&&!(c.offer>0)&&!CRIME.state){c.offer=60;toast('Sand castle builder: "Picture with the castle? ₱'+this.PRICE+' only!"',2.6)}
   c.T+=dt;const work=day&&c.st!=='flat',T=c.T;
   c.W.forEach((w,i)=>{const M=w.M,show=vis&&day;w.R.mesh.visible=show;if(!show)return;const [a,o,f]=this.SPOT[i];
    const wx=c.x+c.ux*a+c.fx*o,wz=c.z+c.uz*a+c.fz*o;M.g.position.set(wx,Math.max(heightAt(wx,wz),.05),wz);M.g.rotation.y=c.yaw+Math.PI+f;   /* 0 = facing the castle */
    const b=M.body;b.rotation.set(0,0,0);b.position.y=0;for(const L of M.legs)L.rotation.set(0,0,0);for(const A of M.arms)A.rotation.set(0,0,0);
    if(!work||i===2){/* hands on hips; flattened castle: everybody stands and stares */for(const [A,sg] of [[M.arms[0],1],[M.arms[1],-1]]){A.rotation.z=sg*.75;A.rotation.x=.35}
     if(!work)b.rotation.y=Math.sin(T*.7+i)*.15}
    else if(i===0){/* crouched, scraping the wall */b.position.y=-.42;M.legs[0].rotation.x=M.legs[1].rotation.x=-1.25;b.rotation.x=.2;
     M.arms[1].rotation.x=-1.35+Math.sin(T*3.1)*.25;M.arms[1].rotation.z=Math.sin(T*3.1)*.2;M.arms[0].rotation.x=-1.1+Math.sin(T*3.1+1.6)*.15}
    else{/* leaning in over the plinth, patting a tower with both hands */b.rotation.x=.55;M.legs[0].rotation.x=-.25;M.legs[1].rotation.x=.15;
     const pat=Math.abs(Math.sin(T*4.2))*.25;M.arms[0].rotation.x=M.arms[1].rotation.x=-1.6+pat;M.arms[0].rotation.z=-.25;M.arms[1].rotation.z=.25}
    w.R.pose()})}}};
//@@ 1240 LOUNGE

/* resort loungers under the beachfront palms: rows of white wicker sun loungers, most with navy-and-white striped cushions,
   some with a yellow-striped towel over the back, little wicker side tables between pairs, sand heaped up round the palm
   trunks, the odd child's bucket and spade. One merged mesh per row. */
var LOUNGE={list:[],tries:0,built:false,FR:[.08,.1,.13,.15,.18,.21,.25,.28,.31,.35,.38,.42,.45,.48,.52,.55,.58,.62,.65,.69,.73,.77,.81,.86,.91,.94,.96],
 rowGeo(n,R,palms){const T=THREE,G=new T.Group(),m=(geo,c,x,y,z,rx)=>{const o=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}));o.position.set(x,y,z);if(rx)o.rotation.x=rx;G.add(o);return o};
  const W='#f1f0ea',NAVY='#232c46',OFF='#f4f4ef',YEL='#f2cf3a',sp=1.45,x0=-(n-1)*sp/2;this._xs=[];
  for(let i=0;i<n;i++){const x=x0+i*sp+(R()-.5)*.15,kind=R();if(this._blk&&this._blk(x)){this._xs.push(null);continue}this._xs.push(x);
   /* wicker frame: the flat bed, sea end at +z; four legs; the backrest raised at the inland end */
   m(B(.7,.08,1.4),W,x,.32,.25);for(const [lx,lz] of [[-.3,-.6],[.3,-.6],[-.3,.9],[.3,.9]])m(B(.06,.3,.06),W,x+lx,.15,lz);
   const back=m(B(.7,.07,.78),W,x,.62,-.72,.85);
   if(kind<.78){/* striped cushion across the bed and up the back */for(let k=0;k<8;k++)m(B(.66,.06,.17),k%2?OFF:NAVY,x,.39,-.4+k*.175);
    for(let k=0;k<4;k++){const t=-.72+(-.3+k*.2)*Math.cos(.85),o=m(B(.66,.06,.2),k%2?OFF:NAVY,x,.66+(.3-k*.2)*Math.sin(.85),t,.85)}
    if(kind<.32)/* a yellow-striped towel thrown over the back */for(let k=0;k<5;k++)m(B(.5,.03,.16),k%2?OFF:YEL,x+.03,.73+(.32-k*.16)*Math.sin(.85),-.75+(-.32+k*.16)*Math.cos(.85),.85)}
   if(i%2===0&&i<n-1)m(B(.48,.34,.48),W,x+sp/2,.17,.1)}
  /* sand heaped round the palm trunks in the row */for(const [px,pz] of palms){m(CY(.3,1.15,.6,9),'#eadfc8',px,.26,pz)}
  /* a bucket and spade or two */if(R()<.7){const bx=x0+R()*(n-1)*sp;m(CY(.1,.08,.14,8),'#ff4a7a',bx,.07,1.35);m(B(.08,.03,.25),'#40c0e0',bx+.2,.02,1.3)}
  return mergeGroup(G)},
 clear(x,z){const near=(L,r)=>L&&L.some(c=>Math.hypot(c.x-x,c.z-z)<r);return !(typeof SANDC!=='undefined'&&near(SANDC.list,12))&&!(typeof STALL!=='undefined'&&near(STALL.list,11))},
 build(){if(this.built)return true;if(++this.tries>30||typeof NPPL==='undefined'||!NPPL.path)return false;if(typeof STALL!=='undefined'&&!STALL.built)return false;
  let sd=11;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  if(typeof KITE!=='undefined'&&KITE.cx==null&&this.tries<25)return false;
  /* where the rows go: along White Beach's walkers' path, and along the Bulabog sand (found by walking in from the sea to the shore) */
  const AN=this.FR.map(fr=>NPPL.at(NPPL.plen*fr));
  if(typeof KITE!=='undefined'&&KITE.cx!=null){const Q=KITE;for(let s=Q.s0+30;s<=Q.s1-30;s+=34){let x=Q.cx+Q.ux*s+Q.nx*160,z=Q.cz+Q.uz*s+Q.nz*160,k=0;
    while(k++<120&&islandElev(x,z)<.2){x-=Q.nx*2;z-=Q.nz*2}if(k<120)AN.push([x-Q.nx*7,z-Q.nz*7,Q.ux,Q.uz])}}
  for(const A of AN){const [x0,z0,tx,tz]=A,l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x0+nx*6,z0+nz*6)<islandElev(x0-nx*6,z0-nz*6)){nx=-nx;nz=-nz}
   const yaw=Math.atan2(-nx,-nz),ux=Math.cos(yaw),uz=-Math.sin(yaw),fx=Math.sin(yaw),fz=Math.cos(yaw);
   /* the longest run of free loungers, 3-5 m inland of the walkers' line */let best=null;
   for(let o=3;o<=9&&!best;o+=1.5){const cx=x0+nx*o,cz=z0+nz*o;if(!this.clear(cx,cz))continue;let n=0;
    for(let k=8;k>=4;k--){const hw=(k-1)*1.45/2+.5;let ok=true;for(let a=-hw;a<=hw&&ok;a+=.7)for(const b of [-1.2,1.1]){const px=cx+ux*a+fx*b,pz=cz+uz*a+fz*b;if(blocked(px,pz)||pushOutB(px,pz,.3))ok=false}
     if(ok){n=k;break}}if(n)best={o,n,cx,cz}}
   if(!best)continue;const {n,cx,cz}=best,y=Math.max(heightAt(cx,cz),.05),hw=(n-1)*1.45/2+.6;
   /* palm trunks standing in or just behind the row */const palms=[];for(const t of TREES){if(!PALM.T.includes(t[0]))continue;const lx=(t[1]-cx)*ux+(t[3]-cz)*uz,lz=(t[1]-cx)*fx+(t[3]-cz)*fz;
    if(Math.abs(lx)<hw+2&&lz>-4&&lz<3)palms.push([lx,lz])}
   this._blk=lx=>{for(let b=-1.2;b<=1.1;b+=.4){if(trunkAt(cx+ux*lx+fx*b,cz+uz*lx+fz*b,.55))return true}return false};
   const g=new THREE.Mesh(this.rowGeo(n,R,palms.slice(0,8)),kitMat);this._blk=null;g.position.set(cx,y,cz);g.rotation.y=yaw;g.castShadow=g.receiveShadow=true;scene.add(g);
   this.list.push({x:cx,z:cz,y,yaw,ux,uz,fx,fz,hw,n,g,xs:this._xs})}
  try{HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.act())}catch(e){}
  this.hook();return this.built=true},
 /* ---- renting a sunbed: ₱150, lie down, rest (health back up), and lie low: officers further than 6 m don't see you,
    and every 8 s unseen on the sunbed cools Heat by one. Move to get up. */
 PRICE:150,lie:null,
 slot(){if(car.driving||(typeof MODE!=='undefined'&&MODE)||CRIME.state||where!=='island'||FIGHT.downT>0)return null;if(typeof LV2!=='undefined'&&LV2.on&&LV2.st!=='sunbed'||typeof STORY!=='undefined'&&STORY.on)return null;   /* in the story levels the sunbed button only comes up when the story asks for it */const p=player.position;
  for(const r of this.list){if(Math.hypot(p.x-r.x,p.z-r.z)>r.hw+3)continue;const lx=(p.x-r.x)*r.ux+(p.z-r.z)*r.uz,lz=(p.x-r.x)*r.fx+(p.z-r.z)*r.fz;
   if(lz<-2.2||lz>3.2)continue;let bi=-1,bd=1.3;   /* anywhere round a bed: beside it, at either end */r.xs.forEach((x,i)=>{if(x==null)return;const d=Math.abs(lx-x);if(d<bd){bd=d;bi=i}});if(bi>=0)return {r,i:bi}}return null},
 hint(){if(this.lie&&typeof LV2!=='undefined'&&LV2.on&&LV2.st==='asleep')return '';if(this.lie){const h=Math.round(FIGHT.hp);return 'On your sunbed: resting'+(h<100?' (health '+h+')':'')+(CRIME.heat?(CRIME.seen?' · an officer can see you!':' · lying low, Heat cooling'):'')+' · move to get up'}
  const s=this.slot();return s?(APP||usedTouch?'Tap the yellow button to ':'Press E to ')+'sunbathe on a free sunbed (₱150): tans you and cools your Heat':''},
 act(){if(this.lie&&typeof LV2!=='undefined'&&LV2.on&&LV2.st==='asleep')return '';return this.lie?'GET UP':this.slot()?'SUNBATHE ₱150':''},
 use(){if(this.lie){this.getUp();return true}const s=this.slot();if(!s)return false;
  if(this.PRICE&&CRIME.cash<this.PRICE){toast('Beach attendant: "Sunbed is ₱'+this.PRICE+', sir." You can\'t afford it.',2.4);return true}
  addCash(-this.PRICE);calmDown();const {r,i}=s,x=r.xs[i];this.lie={r,i,x:r.x+r.ux*x+r.fx*.75,z:r.z+r.uz*x+r.fz*.75,t:0,cool:0};
  player.position.x=this.lie.x;player.position.z=this.lie.z;try{SFX.play&&SFX.play('cash')}catch(e){}
  toast('₱150 to the attendant. Sunbathing: you tan and rest. Heat gone, nobody is after you now',3);return true},
 getUp(msg){if(!this.lie)return;const L=this.lie;this.lie=null;player.position.x=L.x+L.r.fx*.6;player.position.z=L.z+L.r.fz*.6;if(msg)toast(msg,2.2)},
 /* officers more than 6 m off can't see you on the sunbed */
 hidden(x,z){const L=this.lie;if(!L||Math.hypot(x-L.x,z-L.z)>.8)return false;
  if(typeof POLICE!=='undefined'&&POLICE.cops)for(const c of POLICE.cops)if(c.hp>0&&!c.dead&&Math.hypot(c.x-L.x,c.z-L.z)<6)return false;return true},
 hook(){if(this.hooked)return;this.hooked=1;const self=this;
  const cs=CRIME.copSees;CRIME.copSees=function(x,z){if(self.hidden(x,z))return false;return cs?cs.apply(this,arguments):false};
  const up=PL3D.update;PL3D.update=function(){const r=up.apply(this,arguments);const L=self.lie;if(r&&L&&PL3D.cur){const {man,body,legs,arms}=PL3D.cur;
   man.rotation.set(0,L.r.yaw,0);body.rotation.set(-Math.PI/2+.32,0,0);body.position.set(0,.3,0);legs[0].rotation.set(-.75,0,-.04);legs[0].knee.rotation.set(1.29,0,0);legs[1].rotation.set(-.12,0,.05);legs[1].knee.rotation.set(0,0,0);   /* one knee up, both feet on the bed */
   arms[0].rotation.set(-2.5,0,-.55);arms[1].rotation.set(-2.5,0,.55);PL3D.cur.fig.still=PL3D.cur.fig.asleep=true;arms[0].elbow.rotation.set(-1.9,0,.5);arms[1].elbow.rotation.set(-1.9,0,-.5);if(SPR.blob)SPR.blob.visible=false;const rg=PL3D.cur.rig;if(rg&&rg.pose)rg.pose()}return r}},
 step(dt){if(where!=='island'){for(const r of this.list)r.g.visible=false;return}if(!this.built&&!this.build())return;
  const p=player.position,drv=car.driving,L=this.lie;
  if(L){if(car.driving||CRIME.state||FIGHT.downT>0||where!=='island'){this.lie=null}
   else if(Math.hypot(p.x-L.x,p.z-L.z)>.05)this.getUp(CRIME.heat?'Up off the sunbed':'')
   else{p.x=L.x;p.z=L.z;L.t+=dt;
    /* officers further than 6 m look straight past you (their sight check is held off while you lie here) */
    if(typeof POLICE!=='undefined'&&POLICE.cops)for(const c of POLICE.cops)if(Math.hypot(c.x-L.x,c.z-L.z)>6){c.sees=false;c.sT=.25}
   FIGHT.hurtT=0;if(FIGHT.hp<100)FIGHT.hp=Math.min(100,FIGHT.hp+5*dt);
    if(CRIME.heat>0&&!CRIME.seen){L.cool+=dt;if(L.cool>=3){L.cool=0;CRIME.seenT=0;setHeat(CRIME.heat-1);toast(CRIME.heat?'Lying low on the sunbed · Heat down':'Lying low on the sunbed · Heat lost',2.2)}}else L.cool=0}}
  for(const r of this.list){const d=Math.hypot(p.x-r.x,p.z-r.z);if(r.off){r.g.visible=false;continue}r.g.visible=d<300||drv&&Math.hypot(car.x-r.x,car.z-r.z)<300;
   /* walkers step round the loungers (the gaps between them are too tight to walk through) */
   if(!drv&&!this.lie&&d<r.hw+3){const lx=(p.x-r.x)*r.ux+(p.z-r.z)*r.uz,lz=(p.x-r.x)*r.fx+(p.z-r.z)*r.fz;
    if(Math.abs(lx)<r.hw&&lz>-1.15&&lz<1.05){const dz=lz<0?-1.15-lz:1.05-lz,dx=(lx<0?-r.hw:r.hw)-lx;
     if(Math.abs(dz)<=Math.abs(dx)){p.x+=r.fx*dz;p.z+=r.fz*dz}else{p.x+=r.ux*dx;p.z+=r.uz*dx}}}}}};
