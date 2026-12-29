// The sailing paraws along White Beach and the dragon boats.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 2120 PARAWS
/* PARAWS: sailing paraws pulled up in the shallows along White Beach, after photos: white plywood hulls (one with a blue
   stern), a tall mast with rigging, the long double boom with the blue sail furled on it, bamboo outriggers on curved arms
   both sides, painted names. Unarmed: SAIL with the crew (₱1,500) and you take the helm; armed: you push one off yourself (Heat). */
var PARAWS={built:false,err:0,list:[],PRICE:1500,NAMES:['WIND SONG','ONLY SON','KEEP SMILING','SEA BREEZE','LUCKY STAR','TWO BROTHERS','AMIHAN','BLUE MARLIN'],
 model(name,stern){const g=new THREE.Group(),F=FRONTS,W='#f4f3ee',mat=c=>toon({color:c}),bx=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(B(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
  /* rebuilt (20 Dec): a slim plywood hull that sweeps up at both ends, a painted waterline band, the tall mast with a big striped
     sail set on its boom, bamboo outriggers on curved arms and the netting either side where the passengers sit */
  const HC=stern?'#1f5fa8':'#2a9d8f';
  bx(6.4,.62,.86,W,0,.32,0);bx(6.42,.12,.88,HC,0,.08,0);bx(6.44,.06,.9,'#d8b04a',0,.62,0);
  for(const [sx,rz] of [[1,.42],[-1,-.38]]){const e=bx(1.6,.5,.62,W,sx*3.7,.62,0);e.rotation.z=rz;const t=bx(.5,.18,.5,HC,sx*4.4,1.0,0);t.rotation.z=rz*1.2}
  bx(5.6,.06,.7,'#b88a52',0,.66,0);   /* deck planks */
  const nt=F.tex(256,48,(c,w,h)=>{c.clearRect(0,0,w,h);c.font='900 30px Impact,system-ui';c.textAlign='center';c.textBaseline='middle';const gr=c.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#e8372c');gr.addColorStop(.5,'#f6d34a');gr.addColorStop(1,'#3aa655');c.fillStyle=stern?gr:'#2a3a4a';c.fillText(name,w/2,h/2)});
  for(const s of [1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.45),new THREE.MeshBasicMaterial({map:nt,transparent:true,side:THREE.DoubleSide}));p.position.set(stern?-2.2:-1.6,.35,s*.47);if(s<0)p.rotation.y=Math.PI;g.add(p)}
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(.07,.11,9,8),mat('#e8e4d6'));mast.position.set(.8,4.9,0);g.add(mast);
  /* the sail: a tall triangle from the masthead down to the long boom, in bright stripes */
  const sc=document.createElement('canvas');sc.width=128;sc.height=256;{const c=sc.getContext('2d'),P=[['#f4efe4','#e8372c','#f6d34a','#2f7fd1'],['#f4efe4','#2a9d8f','#f2832c','#e0489a'],['#f6d34a','#e8372c','#2f7fd1','#f4efe4']][((name||'').length+(stern?1:0))%3];
   for(let i=0;i<8;i++){c.fillStyle=P[i%4];c.fillRect(0,i*32,128,32)}c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=2;for(let i=1;i<8;i++){c.beginPath();c.moveTo(0,i*32);c.lineTo(128,i*32);c.stroke()}}
  const stx=new THREE.CanvasTexture(sc),sg=new THREE.BufferGeometry(),top=[.8,9.1,0],ba=[.8,1.5,0],bb=[-5.2,1.15,0];
  sg.setAttribute('position',new THREE.Float32BufferAttribute([...top,...ba,...bb],3));sg.setAttribute('uv',new THREE.Float32BufferAttribute([1,1,1,0,0,0],2));sg.computeVertexNormals();
  const sail=new THREE.Mesh(sg,new THREE.MeshLambertMaterial({map:stx,side:THREE.DoubleSide}));sail.castShadow=true;g.add(sail);g.userData.sail=sail;
  const boom=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,6.2,6),mat('#c9b48a'));boom.rotation.z=Math.PI/2+.06;boom.position.set(-2.2,1.33,0);g.add(boom);
  const lm=new THREE.LineBasicMaterial({color:'#2a2a2a',transparent:true,opacity:.55}),pts=[];for(const [x,z] of [[4.3,0],[.8,3.3],[.8,-3.3],[-4.2,0]])pts.push(new THREE.Vector3(.8,9.2,0),new THREE.Vector3(x,.7,z));g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),lm));
  /* outriggers: long bamboo floats on three curved arms each side, a net stretched between hull and float */
  const net=document.createElement('canvas');net.width=net.height=64;{const c=net.getContext('2d');c.strokeStyle='#efe6cc';c.lineWidth=3;for(let i=0;i<=64;i+=10){c.beginPath();c.moveTo(i,0);c.lineTo(i,64);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(64,i);c.stroke()}}
  const ntx=new THREE.CanvasTexture(net);ntx.wrapS=ntx.wrapT=THREE.RepeatWrapping;ntx.repeat.set(5,2.5);
  for(const sd of [1,-1]){const fl=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,7.6,7),mat('#e2c98f'));fl.rotation.z=Math.PI/2;fl.position.set(.1,.14,sd*3.3);g.add(fl);
   for(const tip of [-1,1]){const c2=new THREE.Mesh(new THREE.ConeGeometry(.13,.6,7),mat('#e2c98f'));c2.rotation.z=-tip*Math.PI/2;c2.position.set(.1+tip*4.1,.14,sd*3.3);g.add(c2)}
   for(const x of [-2.2,.6,2.8]){const arm=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,3.5,5),mat('#d9c08a'));arm.rotation.x=Math.PI/2;arm.position.set(x,.92,sd*1.72);g.add(arm);
    const d=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.85,5),mat('#d9c08a'));d.position.set(x,.52,sd*3.3);g.add(d)}
   const nm=new THREE.Mesh(new THREE.PlaneGeometry(5,2.3),new THREE.MeshBasicMaterial({map:ntx,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));nm.rotation.x=-Math.PI/2;nm.position.set(.3,.9,sd*1.62);g.add(nm)}
  return g},
 /* a dive boat after a photo: blue-and-white tube hull, flat blue canopy on steel posts, orange life jackets hung under it,
    red life rings, a rack of dive tanks along the rail, twin black outboards and a boarding ladder at the stern */
 dive(name){const g=new THREE.Group(),F=FRONTS,mat=c=>toon({color:c}),bx=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(B(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
  bx(8,.55,2.6,'#f2f2ee',0,.35,0);bx(8.1,.38,2.7,'#2456b8',0,.8,0);bx(8.12,.06,2.72,'#1a1a22',0,.62,0);const bow=bx(1.4,.9,2.2,'#2456b8',4.4,.75,0);bow.rotation.z=.35;
  const nt=F.tex(256,48,(c,w,h)=>{c.clearRect(0,0,w,h);c.font='bold 30px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1d4a5a';c.fillText(name,w/2,h/2)});
  for(const sd of [1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.45),new THREE.MeshBasicMaterial({map:nt,transparent:true,side:THREE.DoubleSide}));p.position.set(2.4,.4,sd*1.32);if(sd<0)p.rotation.y=Math.PI;g.add(p)}
  for(const [x,z] of [[-3.4,1.1],[-3.4,-1.1],[-.4,1.1],[-.4,-1.1],[2.6,1.1],[2.6,-1.1]])bx(.06,2.2,.06,'#c8ccd0',x,2.05,z);bx(6.6,.06,2.6,'#1f3f8a',-.4,3.15,0);
  for(let i=0;i<9;i++)bx(.3,.45,.12,'#f05a28',-3.2+i*.7,2.85,(i%2?1:-1)*1.1);
  for(const x of [-.4,2.6]){const r=new THREE.Mesh(new THREE.TorusGeometry(.32,.07,6,14),mat('#e8372c'));r.position.set(x,2.2,1.16);g.add(r)}
  for(let i=0;i<7;i++)for(const z of [1.05,-1.05]){const t=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.6,8),mat('#a8b0b8'));t.position.set(.2+i*.45,1.25,z);g.add(t)}
  for(const z of [.45,-.45]){bx(.5,.7,.45,'#1a1a1e',-4.2,1.1,z);bx(.12,.8,.12,'#1a1a1e',-4.35,.45,z)}bx(.1,1.6,.6,'#c8ccd0',-4.05,1.5,1.2);bx(.6,.9,.6,'#2a2a2e',-.6,1.25,0);
  return g},
 /* a speedboat like the white cruiser off White Beach: white deep-V hull with a navy band, raked tinted windscreen, white
    cabin top with a rail, a little flag at the stern */
 speed(){/* from a photo: a sleek sports cruiser, navy topsides with a row of portholes, white boot stripe and deck, low raked
   windscreen under a white hardtop with a sunroof, rails along the foredeck, a small mast and a flag on a stern pole */
  const g=new THREE.Group(),mat=c=>toon({color:c}),bx=(w,h,d,c,x,y,z,rz)=>{const m=new THREE.Mesh(B(w,h,d),mat(c));m.position.set(x,y,z);if(rz)m.rotation.z=rz;m.castShadow=true;g.add(m);return m};
  const W='#f6f6f4',N='#16213e';
  bx(10,.35,2.9,W,0,.2,0);bx(10.1,.08,2.96,N,0,.4,0);bx(10,.7,3,N,-.1,.78,0);           // boot stripe, pin stripe, navy topsides
  const bow=(h,c,y,w,lift)=>{const G=new THREE.BoxGeometry(3,h,w),P=G.attributes.position;for(let i=0;i<P.count;i++)if(P.getX(i)>0){P.setZ(i,P.getZ(i)*.04);if(P.getY(i)<0)P.setY(i,P.getY(i)+lift)}G.computeVertexNormals();const m=new THREE.Mesh(G,mat(c));m.position.set(6.5,y,0);m.castShadow=true;g.add(m)};
  bow(.35,W,.2,2.9,.3);bow(.08,N,.4,2.96,0);bow(.7,N,.78,3,.25);bow(.12,W,1.18,2.8,0);   // tapered, raked bow
  for(let i=0;i<6;i++)for(const sz of [-1.51,1.51])bx(.26,.14,.03,'#cfd8e0',-2.6+i*1.1,.84,sz);  // portholes
  bx(9,.12,2.8,W,-.3,1.18,0);
  bx(4.6,.45,2.5,W,-.9,1.45,0);const ws=bx(1.5,.07,2.3,'#1a2430',1.7,1.62,0,.62);           // cabin and raked windscreen
  bx(3.8,.1,2.4,W,-1,2.02,0);bx(1.3,.04,1.2,'#1a2430',-.6,2.08,0);for(const sz of [-1.15,1.15])bx(.08,.5,.08,W,.6,1.77,sz); // hardtop, sunroof, pillars
  for(const sz of [-1.3,1.3]){bx(4.4,.04,.04,'#c8ccd0',3.4,1.55,sz*.9)}bx(.06,.6,.06,'#c8ccd0',-1.5,2.35,0);bx(.4,.06,.2,'#d0d4d8',-1.5,2.62,0); // rails, mast
  bx(1.2,.2,2.6,W,-5.3,.35,0);bx(.05,1.4,.05,'#c8ccd0',-4.6,1.6,.9);bx(.55,.34,.02,'#2a3a8a',-4.3,2.1,.9);bx(.28,.17,.025,'#d8302a',-4.44,2.18,.9); // swim platform, flag
  return g},
 build(){if(this.built)return true;if(typeof NPPL==='undefined'||!NPPL.plen||!ISL.ready||typeof seaBoat!=='function')return false;
  const ST=[[-863,851.2],[-524.9,1384.5],[-23.5,2265.6]];this.ST=ST;let k=0;
  for(const [sx,sz] of ST){let bs=0,bd=1e9;for(let q=0;q<NPPL.plen;q+=5){const a=NPPL.at(q);const d=Math.hypot(a[0]-sx,a[1]-sz);if(d<bd){bd=d;bs=q}}
   for(const off of [-30,-18,-6,6,18,30,42]){const a=NPPL.at(Math.max(0,Math.min(NPPL.plen,bs+off)));if(!a)continue;let [x,z,tx,tz]=a;const l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x+nx*15,z+nz*15)>islandElev(x-nx*15,z-nz*15)){nx=-nx;nz=-nz}
    let d=0;while(d<45&&islandElev(x+nx*d,z+nz*d)>-.35)d+=1;if(d>=45)continue;const sp=off===0&&this.list.some(q=>q.dv&&Math.hypot(q.x-x,q.z-z)<120),dv=off===42,pw=!dv&&!sp&&k%3!==2,od=d+(sp?40:dv?9:pw?3:5);let bx=x+nx*od,bz=z+nz*od;const yaw=Math.atan2(nz,-nx)+(k%2?.2:-.15),mi=k%M.bangkas.length;let g;
    if(sp){const ux=nz,uz=-nx,clr=(cx,cz)=>{for(let e=-7;e<=7;e+=1)for(const w of [-2,0,2]){const qx=cx+nx*e+ux*w,qz=cz+nz*e+uz*w;if(heightAt(qx,qz)>.15||blocked(qx,qz))return false}return true};for(const sh of [0,14,-14,28,-28,42,-42])if(clr(bx+ux*sh,bz+uz*sh)){bx+=ux*sh;bz+=uz*sh;break}}
    if(sp)g=this.speed();else if(dv)g=this.dive(['NEW WAVE 1','NEW WAVE 2','NEW WAVE 3'][ST.findIndex(q=>q[0]===sx)]||'NEW WAVE');else if(pw)g=this.model(this.NAMES[k%this.NAMES.length],k%4===1);else{g=new THREE.Group();const h=new THREE.Mesh(M.bangkas[mi],kitMat);h.castShadow=true;g.add(h)}
    g.position.set(bx,pw?-.05:dv||sp?-.15:0,bz);g.rotation.y=yaw;scene.add(g);let crew=null;
    if(k%2===0&&!sp){try{const P=personModel({skin:'#7a4a2a',top:k%4?'#f4f4f2':'#2a5fb8',topKind:'tee',bottom:'#1c1c22',bottomKind:'shorts',hair:'#121010'});P.g.position.set(bx-nx*3+nz*1.5,-.3,bz-nz*3-nx*1.5);P.g.rotation.y=Math.atan2(bx-P.g.position.x,bz-P.g.position.z);scene.add(P.g);crew=P.g}catch(e){}}
    this.list.push({g,x:bx,z:bz,nx,nz,yaw,crew,pw,dv,sp,mi,name:sp?'Luxury speedboat':dv?'Dive boat':pw?this.NAMES[k%this.NAMES.length]:'Motor bangka'});k++}}
  /* the moored bangkas off White Beach now gather only at the three stations */
  try{for(const b of life.boats){if(b.taken||b.x==null)continue;const nearSt=ST.some(([sx,sz])=>Math.hypot(b.x-sx,b.z-sz)<220);if(nearSt)continue;let wb=false;for(let q=0;q<NPPL.plen&&!wb;q+=25){const a=NPPL.at(q);if(Math.hypot(a[0]-b.x,a[1]-b.z)<180)wb=true}
   if(wb&&b.im){b.taken={};b.im.setMatrixAt(b.j,SEA_M0);b.im.instanceMatrix.needsUpdate=true}}}catch(e){console.warn('moor',e)}
  HINTS.unshift(()=>{const o=this.near();if(!o)return '';const t=APP||usedTouch?'Tap':'Press E to';return (o.pw?'Paraw '+o.name:o.name)+': '+(CRIME.cash<this.price(o)?t+' STEAL it (no cash: Heat!)':t+' RENT it (₱'+this.price(o).toLocaleString()+'), then you take the helm')});
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>{const o=this.near();return o?(CRIME.cash<this.price(o)?'STEAL':'RENT'):''});return this.built=true},
 near(){if(car.driving||MODE||CRIME.state||where!=='island')return null;const p=player.position;let b=null,bd=5.5;for(const o of this.list){const d=Math.hypot(p.x-o.x,p.z-o.z);if(!o.gone&&d<bd){bd=d;b=o}}return b},
 price(o){return o.pw?this.PRICE:o.ss?4000:o.sp?12000:o.dv?5000:3000},
 use(){const o=this.near();if(!o)return false;const pr=this.price(o),arm=CRIME.cash<pr;if(!arm&&CRIME.cash<pr){toast((o.pw?'Paraw':o.name)+': ₱'+pr.toLocaleString()+'. You can\'t afford it',2);return true}
  if(arm){try{grabHeat('robbery');SFX.P.whistle(o.x,o.z);scare(o.x,o.z,20,6,4)}catch(e){}}else{addCash(-pr);try{SFX.play&&SFX.play('cash')}catch(e){}}
  o.gone=1;o.g.visible=false;const Bt=seaBoat(o.pw?1:0,o.pw?0:o.mi,o.x+o.nx*3,o.z+o.nz*3,o.yaw+Math.PI,0,0);Bt.rented=1;if(o.dv||o.sp){Bt.g.children[0].visible=false;const m=o.ss?PONT.small(false):o.sp?this.speed():this.dive('NEW WAVE');m.position.y=-.3;Bt.g.add(m);Bt.lab=o.ss?'speedboat':o.sp?'luxury speedboat':'dive boat'}seaTake(Bt,'f');
  if(arm){toast('No cash: you jump in and the boatmen shout after you. You take the '+(o.sp?'luxury speedboat':o.dv?'dive boat':o.pw?'paraw':'bangka')+'. Heat up!',3);return true}
  toast(o.ss?'Speedboat rented from the pier, ₱4,000. Big outboard, canopy overhead: open her up!':o.sp?'Luxury speedboat rented, ₱12,000. Cream leather, twin engines: open her up!':o.dv?'Dive boat rented, ₱5,000. Tanks full, twin engines: she\'s yours to drive':o.pw?'The crew of '+o.name+' push you off and unfurl the sail. She\'s yours to steer: catch the wind!':'Motor bangka rented, ₱3,000. The boatman starts the engine for you: she\'s yours',3.5);return true},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('paraws',e);if(++this.err>5)this.built=true}}return}
  if((this.rT=(this.rT||0)-dt)<=0){this.rT=2;if(!MODE)for(const o of this.list)if(o.gone&&Math.hypot(player.position.x-o.x,player.position.z-o.z)>150){o.gone=0;o.g.visible=true}}}};
//@@ 2380 DRAGON, F2tex, dragonStep, dragonExit
/* ---------- DRAGON BOATS: from Kareem's photos at Kasbar, Station 1. Long white hulls with orange scales, a dragon head and tail,
   10 seats in pairs. Crews paddle up and down just off White Beach by day. Swim up and press E to jump in (free): you take the empty
   seat and call the stroke: W "Forward!", S "Back paddle!", Space "Hold!", E to get off into the water. */
var DRAGON={built:false,tries:0,boats:[],path:null,
 hull(){const g=new THREE.Group(),sc=F2tex();
  const side=new THREE.MeshLambertMaterial({map:sc});
  const h=new THREE.Mesh(new THREE.BoxGeometry(1.3,.55,12),[side,side,toon({color:'#f2f2ee'}),toon({color:'#f2f2ee'}),toon({color:'#f2f2ee'}),toon({color:'#f2f2ee'})]);h.position.y=.1;g.add(h);
  for(const sd of [-1,1]){const rim=new THREE.Mesh(B(.1,.1,12.1),toon({color:'#8a1a1a'}));rim.position.set(sd*.66,.4,0);g.add(rim)}const fl=new THREE.Mesh(B(1.2,.02,11.6),toon({color:'#dcdcd4'}));fl.position.y=.37;g.add(fl);
  for(const s of [1,-1]){const tip=new THREE.Mesh(new THREE.ConeGeometry(.62,1.6,4),toon({color:'#f2f2ee'}));tip.rotation.x=s*Math.PI/2;tip.rotation.y=Math.PI/4;tip.position.set(0,.12,s*6.75);tip.scale.y=1;g.add(tip)}
  /* dragon head at the bow (+z) and a curled tail at the stern */
  const hd=new THREE.Group();hd.position.set(0,.55,7.2);g.add(hd);const red=toon({color:'#c8281e'}),gold=toon({color:'#e8b830'});
  const neck=new THREE.Mesh(CY(.22,.3,1.1),red);neck.rotation.x=.5;neck.position.set(0,.35,-.15);hd.add(neck);
  const sk=new THREE.Mesh(B(.5,.42,.8),red);sk.position.set(0,.85,.2);hd.add(sk);const jaw=new THREE.Mesh(B(.42,.12,.7),gold);jaw.position.set(0,.6,.3);hd.add(jaw);
  for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),toon({color:'#fff'}));e.position.set(s*.22,.98,.35);hd.add(e);const hn=new THREE.Mesh(new THREE.ConeGeometry(.06,.45,6),gold);hn.position.set(s*.15,1.2,0);hn.rotation.x=-.6;hd.add(hn)}
  const tl=new THREE.Mesh(new THREE.ConeGeometry(.2,1.2,6),red);tl.position.set(0,.9,-7.1);tl.rotation.x=-.5;g.add(tl);
  const fin=new THREE.Mesh(B(.06,.35,.6),gold);fin.position.set(0,1.45,-7.3);g.add(fin);
  for(let i=0;i<5;i++){const sb=new THREE.Mesh(B(1.2,.06,.28),toon({color:'#9a7a52'}));sb.position.set(0,.3,-4+i*2);g.add(sb)}
  return g},
 crew(seat){const P=personModel({skin:['#a8724a','#8a5a3a','#c08a60','#6a4a2a'][seat%4],top:'#e86a1a',topKind:'tee',trim:'#f4d040',bottom:['#1a1a1a','#223a6a','#3a3a3a'][seat%3],bottomKind:'shorts',hair:'#111',hat:seat%3?null:'cap',hatC:'#f4f4f4'});
  for(const L of P.legs)L.rotation.x=-1.4;P.g.scale.setScalar(.92);return P},
 paddle(){const g=new THREE.Group(),sh=new THREE.Mesh(CY(.025,.025,1.5),toon({color:'#1a1a1a'}));sh.position.y=-.4;g.add(sh);const bl=new THREE.Mesh(B(.2,.45,.03),toon({color:'#e86a1a'}));bl.position.y=-1.2;g.add(bl);return g},
 build(){if(this.built||!ISL.ready||typeof NPPL==='undefined'||!NPPL.plen)return false;
  /* a line 30 m out from the water's edge, walked along White Beach both ways from Kasbar (Station 1) */
  const sea=(x,z)=>{let gx=0,gz=0;for(const r of [12,24]){gx+=islandElev(x-r,z)-islandElev(x+r,z);gz+=islandElev(x,z-r)-islandElev(x,z+r)}const l=Math.hypot(gx,gz)||1;return [gx/l,gz/l]};
  const off=(x,z)=>{const [nx,nz]=sea(x,z);let wet=null;for(let d=-40;d<160;d+=1){if(seaDepth(x+nx*d,z+nz*d)>0){wet=d;break}}if(wet==null)return null;let d=wet+28;while(d<wet+80&&seaDepth(x+nx*d,z+nz*d)<1.4)d+=2;return {ex:x+nx*wet,ez:z+nz*wet,x:x+nx*d,z:z+nz*d,nx,nz}};
  const walk=(sg)=>{const out=[];let x=-1455,z=126;for(let k=0;k<70;k++){const o=off(x,z);if(!o)break;out.push([o.x,o.z]);x=o.ex-o.nz*10*sg;z=o.ez+o.nx*10*sg}return out};
  const A=walk(1),Bk=walk(-1);const pts=Bk.slice(1).reverse().concat(A);
  if(pts.length<10)return false;
  /* smooth and measure */
  for(let k=0;k<3;k++)for(let i=1;i<pts.length-1;i++){pts[i]=[(pts[i-1][0]+pts[i][0]*2+pts[i+1][0])/4,(pts[i-1][1]+pts[i][1]*2+pts[i+1][1])/4]}
  const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));this.path={pts,L,len:L[L.length-1]};
  /* one boat off Kasbar at Station 1, one off Station 2 */
  let s0=0,bd=1e9;for(let i=0;i<pts.length;i++){const d=Math.hypot(pts[i][0]+1455,pts[i][1]-126);if(d<bd){bd=d;s0=L[i]}}
  const spans=[[Math.max(0,s0-180),Math.min(this.path.len,s0+180)],[Math.min(this.path.len-200,s0+260),Math.min(this.path.len,s0+620)]];
  spans.forEach(([a,b],k)=>{const g=this.hull();scene.add(g);const crew=[],pads=[];
   for(let i=0;i<10;i++){const row=i>>1,sd=i%2?1:-1,z=-4+row*2;const pd=this.paddle();pd.position.set(sd*.95,.9,z);g.add(pd);pads.push({pd,sd,ph:row*.15});
    if(k===0&&i===1){crew.push(null);continue}/* the free seat: back row, starboard */
    const P=this.crew(i+k*3);P.g.position.set(sd*.38,.3,z);P.body.position.y=-.62;P.g.rotation.y=0;g.add(P.g);crew.push(P)}
   /* drum at the bow, as dragon boat crews have */
   const dr=new THREE.Mesh(CY(.28,.28,.4,12),toon({color:'#c8281e'}));dr.position.set(0,.55,5.4);g.add(dr);
   this.boats.push({g,crew,pads,a,b,s:a+(b-a)*(k?.3:.6),dir:k?1:-1,face:k?1:-1,yaw:0,v:0,ph:0,cmd:0,free:k===0?1:-1,x:0,z:0})});
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.act());
  try{for(const bt of this.boats){const q=this.at((bt.a+bt.b)/2);MAP.blips.push({x:q[0],z:q[1],kind:'mark_🐉',col:'#e86a1a'})}}catch(e){}
  window.DRAGONB=this;return this.built=true},
 at(s){const P=this.path,L=P.L;let i=1;while(i<L.length-1&&L[i]<s)i++;const u=(s-L[i-1])/((L[i]-L[i-1])||1),a=P.pts[i-1],b=P.pts[i];return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,b[0]-a[0],b[1]-a[1]]},
 near(){if(!this.built||car.driving||MODE||where!=='island')return null;const p=player.position;for(const bt of this.boats)if(bt.free>0&&bt.g.visible&&Math.hypot(bt.x-p.x,bt.z-p.z)<9)return bt;return null},
 hint(){const b=this.near();return b?'Dragon boat, one seat free: '+((APP||usedTouch)?'tap JUMP IN':'press E to jump in')+' and paddle with the crew (free)':''},
 act(){return this.near()?'JUMP IN':''},
 use(){const b=this.near();if(!b)return false;this.ride(b);return true},
 ride(b){b.cmd=1;b.dir=b.face;MODE={name:'dragon',B:b,focus:new THREE.Vector3(b.x,.5,b.z),yaw:b.yaw,camD:16,camH:6,speed:0,hint:'',step:dragonStep,exit:dragonExit};SEA.sw=false;pAnim.pose='boat';pAnim.walk=false;
  toast('You jump into the dragon boat. The crew shouts you a welcome. '+((APP||usedTouch)?'Stick up: FORWARD · down: BACK PADDLE · BRAKE: HOLD · GET OUT to jump off':'W: "Forward!" · S: "Back paddle!" · Space: "Hold!" · E: jump off'),5)},
 step(dt){if(!this.built){if(++this.tries%90===1)try{this.build()}catch(e){console.warn('dragon',e)}return}
  const night=typeof NIGHT!=='undefined'&&NIGHT.on,p=player.position;
  for(const bt of this.boats){const mine=MODE&&MODE.B===bt;bt.g.visible=mine||!night;if(!bt.g.visible)continue;
   if(!mine){if(Math.hypot(bt.x-p.x,bt.z-p.z)>400&&bt.x)continue;bt.cmd=1;bt.dir=bt.face}
   const want=bt.cmd>0?(mine&&K.shift?4.6:3.6):bt.cmd<0?-1.6:0;bt.v+=(want-bt.v)*Math.min(1,dt*.7);
   bt.s+=bt.v*bt.face*dt;
   if(bt.s>bt.b||bt.s<bt.a){bt.s=Math.max(bt.a,Math.min(bt.b,bt.s));if(!mine){bt.face=-bt.face;bt.v=0}else{bt.v=0;bt.cmd=0;if(!bt.endT){bt.endT=1;toast('The steerer calls a hold: the shallows and the swimming area. Press S to back paddle, or turn round: tap W again',3)}}}else bt.endT=0;
   const [x,z,tx,tz]=this.at(bt.s);bt.x=x;bt.z=z;let ty=Math.atan2(tx*bt.face,tz*bt.face);let dy=ty-bt.yaw;while(dy>Math.PI)dy-=Math.PI*2;while(dy<-Math.PI)dy+=Math.PI*2;bt.yaw+=dy*Math.min(1,dt*.8);
   const bob=Math.sin(t*1.4+x*.1)*.05;bt.g.position.set(x,.05+bob,z);bt.g.rotation.set(Math.sin(t*1.1)*.01,bt.yaw,Math.sin(t*1.7+z)*.02);
   const pace=Math.abs(bt.v)>.2;bt.ph+=dt*(pace?(Math.abs(want)>3.8?7.5:5.5):0);
   for(const q of bt.pads){const u=Math.sin(bt.ph+q.ph)*(bt.v<0?-1:1);q.pd.rotation.set(pace?u*.7:.2,0,q.sd*-.35);q.pd.position.y=.9+(pace?Math.max(0,-u)*.15:0)}
   bt.crew.forEach((P,i)=>{if(!P)return;const u=Math.sin(bt.ph+bt.pads[i].ph)*(bt.v<0?-1:1);for(const A of P.arms)A.rotation.x=pace?-1.2+u*.7:-.4;P.body.rotation.x=pace?u*.18:0})}
  if(night&&window.KASBAR_DN)window.KASBAR_DN.visible=true;else if(window.KASBAR_DN)window.KASBAR_DN.visible=false}};
function F2tex(){if(DRAGON._tx)return DRAGON._tx;const c=document.createElement('canvas');c.width=256;c.height=32;const x=c.getContext('2d');x.fillStyle='#f2f2ee';x.fillRect(0,0,256,32);
 x.strokeStyle='#e8922a';x.lineWidth=3;for(let r=0;r<3;r++)for(let i=-1;i<26;i++){x.beginPath();x.arc(i*10+(r%2)*5,8+r*8,5,0,Math.PI);x.stroke()}x.fillStyle='#8a1a1a';x.fillRect(0,0,256,3);
 const t=new THREE.CanvasTexture(c);return DRAGON._tx=t}
function dragonStep(dt){const b=this.B;if(!b){MODE=null;return}const I=driveInput(),tc=usedTouch||APP;
 if(I.acc>.3&&b.cmd!==1){if(b.cmd===0&&b.v<.1&&b.endT){b.face=-b.face}b.cmd=1;toast('"Forward!" The drum starts and ten paddles dig in',1.6);try{SFX.P.splash&&SFX.P.splash(b.x,b.z,.6)}catch(e){}}
 else if(I.brk>.3&&!K.space&&b.cmd!==-1){b.cmd=-1;toast('"Back paddle!" The crew push the water forward and the boat slides backwards',1.8)}
 else if(K.space&&b.cmd!==0){b.cmd=0;toast('"Hold!" Paddles flat on the water',1.4)}
 const sx=Math.sin(b.yaw),sz=Math.cos(b.yaw),rx=sz,rz=-sx;/* seat: back row, starboard */
 player.position.set(b.x+rx*.38+sx*-4,.12+b.g.position.y,b.z+rz*.38+sz*-4);player.visible=true;pAnim.pose='boat';pAnim.head=b.yaw;
 this.focus.set(b.x,.5,b.z);this.yaw=Math.atan2(-sz,sx);this.speed=Math.abs(b.v);
 this.hint=b.cmd===1?(tc?'Paddling forward · stick down: BACK · BRAKE: HOLD · GET OUT':'Forward! · S back paddle · Space hold · Shift race pace · E jump off'):b.cmd===-1?(tc?'Back paddling · stick up: FORWARD':'Back paddle · W forward · E jump off'):(tc?'Holding · stick up: FORWARD':'Holding · W forward · S back · E jump off')}
function dragonExit(force){const b=this.B;MODE=null;pAnim.pose=undefined;if(!b)return;b.cmd=1;b.dir=b.face;
 const sx=Math.sin(b.yaw),sz=Math.cos(b.yaw);player.position.set(b.x+sz*2.2,.05,b.z-sx*2.2);player.visible=true;if(!force){try{seaLand()}catch(e){}toast('You jump off into the sea. The crew wave and paddle on',2.5)}}
