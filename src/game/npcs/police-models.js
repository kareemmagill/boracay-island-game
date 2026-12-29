// How officers and their vehicles look.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0840 COP_LOOK, SEC_LOOK, copModel, copSeated, POL_VT, POL_GEO, polGeo, POL_LAMP, polLamps, polFlash
const COP_LOOK={skin:'#b98058',top:'#23365f',topKind:'shirt',bottom:'#1c2a4a',bottomKind:'shorts',hair:'#1b1512',hat:'cap',hatC:'#16213b'};
// variant 0: police officer, 1: traffic enforcer (hi-vis vest over the uniform), 2: security guard (navy, plain cap, no gun)
const SEC_LOOK={skin:'#c08a5e',top:'#2b3550',topKind:'shirt',bottom:'#2b3550',bottomKind:'shorts',hair:'#1b1512',hat:'cap',hatC:'#1f2638'};
function copModel(gun,variant){
 const sec=variant===2,P=personModel(sec?SEC_LOOK:COP_LOOK),trou=sec?'#2b3550':'#1c2a4a';
 for(const l of P.legs){if(l.children[1])l.children[1].material.color.set(trou);if(l.children[2])l.children[2].material.color.set('#141318')}
 const bx=(w,h,d,c,x,y,z,p)=>{const k=new THREE.Mesh(B(w,h,d),toon({color:c}));k.position.set(x,y,z);p.add(k);return k};
 bx(.42,.07,.25,'#141318',0,1.0,0,P.body);bx(.09,.09,.02,sec?'#d9d6de':'#f2c230',.12,1.34,.125,P.body);
 if(!sec){bx(.1,.15,.09,'#141318',-.24,.93,.02,P.body);bx(.08,.07,.02,'#f2c230',0,1.88,.15,P.body)}   // holster, cap badge
 else bx(.08,.1,.02,'#f4efe4',-.21,1.36,0,P.body);   // shoulder patch
 if(variant===1){bx(.43,.42,.25,'#d8f23a',0,1.21,0,P.body);bx(.44,.05,.26,'#e8e6dc',0,1.27,0,P.body);bx(.44,.05,.26,'#e8e6dc',0,1.12,0,P.body)}   // vest, reflective bands
 if(gun)bx(.07,.24,.11,'#1b1a1f',0,-.68,.05,P.arms[0]);
 return P;
}
function copSeated(seat,ride){const M=copModel(false),g=new THREE.Group(),sc=ride?.92:.85;g.add(M.g);M.g.rotation.y=Math.PI/2;M.g.scale.setScalar(sc);M.g.position.set(seat[0],seat[1]-.92*sc,seat[2]);bendKnees(M,ride?1.2:1.42);
 if(ride){M.legs.forEach((l,i)=>{l.rotation.x=-.95;l.rotation.z=(i?-1:1)*.18});M.arms.forEach(a=>a.rotation.x=-1.05)}else{M.legs.forEach(l=>l.rotation.x=-Math.PI/2);M.arms.forEach(a=>a.rotation.x=-1.2)}
 return g}
// the blue stripe along the doors, with the word for police over it
const polBand=(w,h,x,y,z,t)=>[1,-1].flatMap(s=>[[B(w,h,.012),'#1f4fa8',[x,y,s*z]],[SHP.word('PULISYA',t),'#f4f1ea',[x,y,s*(z+.009)],[0,s>0?0:Math.PI,0]]]);
// police vehicles: [VT index, livery band parts, light bar base and the two lamp positions]
const POL_VT={9:{band:polBand(2.3,.15,0,.72,.806,.12),bar:[B(.42,.08,1.1),'#26252b',[-.4,1.66,0]],lamps:[[-.4,1.75,.3],[-.4,1.75,-.3]],ls:[.34,.13,.42]},
 10:{band:polBand(2.85,.2,-.1,.98,.952,.15),bar:[B(.45,.08,1.2),'#26252b',[-.45,2.24,0]],lamps:[[-.45,2.33,.32],[-.45,2.33,-.32]],ls:[.36,.13,.46]},
 6:{band:[[B(.3,.09,.29),'#1f4fa8',[.2,.93,0]]],bar:[B(.06,.5,.06),'#26252b',[-.62,1.2,0]],lamps:[[-.62,1.5,.09],[-.62,1.5,-.09]],ls:[.1,.12,.12]}};
const POL_GEO={};
function polGeo(ti,crew){const k=ti+'|'+crew;if(POL_GEO[k])return POL_GEO[k];const T=VT[ti],L=POL_VT[ti];
 const parts=inPaint(T,'#f4f1ea');parts.push(...L.band,L.bar);for(const [f,s] of T.wh)parts.push(...SHP.at(wheelParts(T,12),f,T.wr,s));
 const list=[SHP.kit(parts)];if(crew){list.push(mergeGroup(copSeated(T.seat,T.ride)));if(!T.bike)list.push(mergeGroup(copSeated([T.seat[0],T.seat[1],-T.seat[2]],0)))}
 return POL_GEO[k]=SHP.pack(SHP.cat(list))}
const POL_LAMP={r1:new THREE.MeshBasicMaterial({color:'#ff2a1e'}),r0:new THREE.MeshBasicMaterial({color:'#5a1712'}),b1:new THREE.MeshBasicMaterial({color:'#2f7bff'}),b0:new THREE.MeshBasicMaterial({color:'#17265a'})};
function polLamps(parent,ti,dy){const L=POL_VT[ti],g=B(...L.ls);return L.lamps.map((p,i)=>{const m=new THREE.Mesh(g,i?POL_LAMP.b0:POL_LAMP.r0);m.position.set(p[0],p[1]-(dy||0),p[2]);parent.add(m);return m})}
function polFlash(lamps,on,ph){const f=((t+ph)*5|0)%2;lamps[0].material=on&&f?POL_LAMP.r1:POL_LAMP.r0;lamps[1].material=on&&!f?POL_LAMP.b1:POL_LAMP.b0}
//@@ 0860 COP3D
/* COP3D: officers near the player are full rigged 3D characters, like the crowd's 3D twins (see P3D).
   The officer sprites read COP3D.U as their uNear: (focus x, focus z, radius, band). Inside the radius the sprite is gone and a
   pooled 3D officer (copModel + rigModel, with the crowd's dark outline shell) stands in its place; over the band the two split
   the pixels with the same screen dither, so there is no popping line. The pose comes from the same state the sprite frame does
   (c.fr: 0-5 walk, 6 aim, 7 grab, 8 reel, 9 stand, 10 guard, 11 jab) but is smoothed: walk and run cycles follow c.wd and the
   speed, aiming shows the pistol with a recoil kick and a muzzle flash on every shot, arrests reach out to cuff.
   Cost: N pooled officers (8 on phones, 14 elsewhere), two draw calls each while visible, no allocation per frame. */
var COP3D={U:{value:new THREE.Vector4(0,0,-1e6,5)},N:LOWQ?8:14,pool:[],L:[],T:new Float32Array(15),made:0,fired:0,on:true,err:0,flash:null,fT:0,v:new THREE.Vector3(),n:0,
 mk(k){
  const P=copModel(false,k),gg=new THREE.Group();P.arms[0].add(gg);
  const gm=new THREE.Mesh(B(.07,.24,.11),toon({color:'#1b1a1f'}));gm.position.set(0,-.68,.05);gg.add(gm);
  const r=rigModel(P.g),ms=[];P.g.traverse(o=>{if(o.isMesh)ms.push(o)});for(const o of ms)o.parent.remove(o);
  const F={value:0},DI='if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=uCopF)discard;',
   fade=s=>{s.uniforms.uCopF=F;s.fragmentShader='uniform float uCopF;\n'+s.fragmentShader.replace('void main() {','void main() {\n'+DI)};
  const m=r.mesh.material,ob=m.onBeforeCompile;m.onBeforeCompile=s=>{ob(s);fade(s)};m.customProgramCacheKey=()=>'cop3dBody';m.userData.noCut=1;
  const fk={uniforms:{},vertexShader:'#include <beginnormal_vertex>\n#include <begin_vertex>'};ob(fk);const UP=fk.uniforms.uPart,pre=fk.vertexShader.split('\n')[0]+'\n';
  const om=toon({color:'#1b1622',side:THREE.BackSide});om.userData.noCut=1;
  om.onBeforeCompile=s=>{s.uniforms.uPart=UP;s.vertexShader=pre+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=(rigM()*vec4(objectNormal,0.)).xyz;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(rigM()*vec4(transformed,1.)).xyz+normalize(objectNormal)*.022;');fade(s)};
  om.customProgramCacheKey=()=>'cop3dOutline';
  const ol=new THREE.Mesh(r.mesh.geometry,om);ol.frustumCulled=false;ol.userData.noCut=1;r.mesh.add(ol);
  r.mesh.userData.noCut=1;r.mesh.visible=false;scene.add(r.mesh);
  return {k,P,r,gg,F,c:null,keep:false,yaw:0,J:new Float32Array(15),cat:-1,catT:0,pc:null,rec:0,fl:false}},
 init(){if(this.pool.length)return;
  /* the flash at the muzzle: two crossed additive quads, shared by every officer */
  const cv=document.createElement('canvas');cv.width=cv.height=64;const cx=cv.getContext('2d'),gr=cx.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,235,1)');gr.addColorStop(.25,'rgba(255,226,120,.95)');gr.addColorStop(.6,'rgba(255,150,40,.45)');gr.addColorStop(1,'rgba(255,120,20,0)');cx.fillStyle=gr;cx.fillRect(0,0,64,64);
  cx.globalCompositeOperation='lighter';cx.strokeStyle='rgba(255,240,180,.9)';cx.lineWidth=3;for(let i=0;i<4;i++){const a=i*Math.PI/4;cx.beginPath();cx.moveTo(32-Math.cos(a)*30,32-Math.sin(a)*30);cx.lineTo(32+Math.cos(a)*30,32+Math.sin(a)*30);cx.stroke()}
  const fm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});fm.userData.noCut=1;
  const fg=new THREE.Group(),pg=new THREE.PlaneGeometry(.42,.42);for(let i=0;i<3;i++){const q=new THREE.Mesh(pg,fm);if(i<2)q.rotation.y=i*Math.PI/2;else q.rotation.x=Math.PI/2;q.userData.noCut=1;fg.add(q)}
  fg.visible=false;fg.userData.noCut=1;scene.add(fg);this.flash=fg;
  /* a few ready from the start (officers, a traffic enforcer, a guard); more are made as they are needed, one a frame */
  for(const k of [0,0,0,1,2])this.pool.push(this.mk(k))},
 take(s,c){s.c=c;s.cat=-1;s.catT=0;s.pc=c.cool;s.rec=0;s.yaw=Math.atan2(c.dx||0,c.dz||1);s.fresh=true;return s},
 slot(c){const k=c.vk||0;for(const s of this.pool)if(s.c===c)return s;
  for(const s of this.pool)if(!s.c&&s.k===k)return this.take(s,c);
  if(this.made<1&&this.pool.length<this.N+4){this.made++;const s=this.mk(k);this.pool.push(s);return this.take(s,c)}
  return null},
 step(dt){const S=POLICE,U=this.U.value,PN=PEOPLE_NEAR.value;this.made=0;
  if(this.flash){this.fT-=dt;this.flash.visible=this.fT>0}
  const on=this.on&&this.pool.length&&where==='island'&&typeof P3D!=='undefined'&&P3D.on&&P3D.meshes&&PN.z>0;
  for(const s of this.pool){s.keep=false;if(s.bat)s.bat.visible=false}
  if(!on){U.z=-1e6;this.n=0;for(const s of this.pool)if(s.c){s.c=null;s.r.mesh.visible=false}return}
  const fx=PN.x,fz=PN.y,band=PN.w||5,L=this.L;let R=Math.max(PN.z,28);L.length=0;
  for(const c of S.cops){if(c.dead||c.fr==null)continue;const d=Math.hypot(c.x-fx,c.z-fz);if(d<R+band){c._d3=d;L.push(c)}}
  L.sort((a,b)=>a._d3-b._d3);
  let n=0;
  for(const c of L){if(c._d3>=R)break;if(n>=this.N){R=c._d3;break}const s=this.slot(c);if(!s){R=c._d3;break}s.keep=true;n++}
  U.set(fx,fz,R,band);this.n=n;
  const [px,pz]=selfXZ(),tt=performance.now()/1000;
  for(const s of this.pool){
   if(!s.keep){if(s.c){s.c=null;s.r.mesh.visible=false}continue}
   const c=s.c,f=Math.min(1,Math.max(0,(R-c._d3)/band));
   this.pose(s,c,dt,px,pz,tt);
   s.F.value=f;s.r.mesh.visible=f>0;s.r.mesh.castShadow=f>=.5;
   if(s.fl){s.fl=false;if(f>.2){const v=this.v.set(0,-.9,.05);s.gg.localToWorld(v);const fg=this.flash;fg.position.copy(v);fg.rotation.set(0,s.yaw,Math.random()*3);fg.scale.setScalar(.75+Math.random()*.5);fg.visible=true;this.fT=.06}}}},
 pose(s,c,dt,px,pz,tt){const P=s.P,T=this.T,J=s.J;T.fill(0);
  /* a shot: c.cool jumps up each time this officer fires */
  if(c.cool!=null&&s.pc!=null&&c.cool>s.pc+.2){s.rec=1;s.fl=true;this.fired++}s.pc=c.cool;s.rec=Math.max(0,s.rec-dt*7);
  let fr=c.fr,tx=c.dx||0,tz=c.dz||1;
  const dp=Math.hypot(px-c.x,pz-c.z);
  if(CRIME.state==='arrested'&&dp<3.2){fr=7;tx=px-c.x;tz=pz-c.z}   /* the arrest: reach out and cuff */
  const beat=CRIME.state==='arrested'&&CRIME.hard&&dp<4.2&&(CRIME.stT||0)>.8;if(beat){fr=13;tx=px-c.x;tz=pz-c.z}
  const sp=c.spd||0,moving=fr<6;let cat=moving?0:fr;
  if(moving){const ph=(((c.wd||0)/1.5)%1)*Math.PI*2,run=Math.min(1,Math.max(0,(sp-2)/4.5)),A=.48+.4*run,sw=Math.sin(ph);
   T[0]=sw*A;T[2]=-T[0];T[4]=-sw*(.42+.45*run)-.3*run;T[7]=sw*(.42+.45*run)-.3*run;T[6]=.06;T[9]=-.06;
   T[10]=.05+.16*run;T[12]=Math.abs(Math.cos(ph))*(.035+.06*run);
   if(c.gun&&!c.sec){T[4]=-1.05-.1*run;T[5]=0;T[6]=.12;T[14]=1;cat=12}}
  else if(fr===6){T[4]=-1.5-s.rec*.38;T[6]=.12;T[7]=-1.35-s.rec*.3;T[9]=-.42;T[0]=-.18;T[2]=.18;T[10]=-s.rec*.07;T[13]=-s.rec*.04;T[14]=1}
  else if(fr===7){T[4]=-1.15;T[6]=.25;T[7]=-1.15;T[9]=-.25;T[10]=.14;T[0]=-.32;T[2]=.22}
  else if(fr===8){T[10]=-.32;T[4]=-.5;T[6]=-.6;T[7]=-.4;T[9]=.6;T[0]=.2;T[2]=-.15}
  else if(fr===10){T[4]=-1.25;T[6]=.42;T[7]=-1.25;T[9]=-.42;T[10]=.08;T[0]=-.25;T[2]=.25}
  else if(fr===13){const q=((tt*1.35+(c.ph||0))%1),up=q<.62?q/.62:1-(q-.62)/.38,sw=up*up*(3-2*up);   /* copBeat: baton up high, then down hard */
   T[4]=-.35-2.5*sw;T[6]=.1;T[7]=-.55;T[9]=-.2;T[10]=.32-.18*sw;T[0]=-.3;T[2]=.25;T[14]=0}
  else if(fr===11){T[4]=-1.62;T[6]=.04;T[7]=-1.2;T[9]=-.45;T[11]=-.42;T[13]=.13;T[0]=-.47;T[2]=.25}
  else{const b=Math.sin(tt*1.7+(c.ph||0)*6.283);T[12]=b*.008;T[6]=.05+b*.02;T[9]=-.05-b*.02;T[4]=b*.03;T[7]=-b*.03;
   if(c.gun&&!c.sec){T[4]=-.35;T[6]=.08;T[14]=1}}
  if(cat!==s.cat){s.cat=cat;s.catT=0}else s.catT+=dt;
  if(s.fresh){s.fresh=false;J.set(T)}
  else{const k=(cat===0||cat===12)&&s.catT>.18?1:1-Math.exp(-dt*14);for(let i=0;i<14;i++)J[i]+=(T[i]-J[i])*k;J[14]=T[14]}
  const ty=Math.atan2(tx,tz);let dy=ty-s.yaw;dy-=Math.round(dy/(Math.PI*2))*Math.PI*2;s.yaw+=dy*Math.min(1,dt*12);
  P.legs[0].rotation.set(J[0],0,J[1]);P.legs[1].rotation.set(J[2],0,J[3]);
  P.arms[0].rotation.set(J[4],J[5],J[6]);P.arms[1].rotation.set(J[7],J[8],J[9]);
  P.body.rotation.set(J[10],J[11],0);P.body.position.set(0,J[12],J[13]);
  s.gg.scale.setScalar(J[14]>.5?1:1e-4);
  P.g.position.set(c.x,c.y,c.z);P.g.rotation.set(0,s.yaw,0);s.r.pose();
  if(fr===13){if(!s.bat){const b=new THREE.Group(),m=toon({color:'#17151b'});const st=new THREE.Mesh(B(.06,.62,.06),m);st.position.y=-.31;b.add(st);const hd=new THREE.Mesh(B(.12,.04,.04),m);hd.position.set(.04,-.08,0);b.add(hd);
    b.matrixAutoUpdate=false;b.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(b);s.bat=b;s.batO=new THREE.Matrix4().makeTranslation(0,-.6,.02)}
   P.g.updateMatrixWorld(true);s.bat.matrix.multiplyMatrices(P.arms[0].matrixWorld,s.batO);s.bat.matrixWorldNeedsUpdate=true;s.bat.visible=true}}};
