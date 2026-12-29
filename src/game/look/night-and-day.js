// Night, and the four parts of the day: morning, daytime, sunset and night.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1300 nightstart

/* nightstart: the game starts at night (once, when the island is ready) */
(()=>{const iv=setInterval(()=>{try{if(typeof NIGHT==='undefined'||typeof ISL==='undefined'||!ISL.ready||where!=='island')return;clearInterval(iv)/* nightstart off: the game starts in daytime again */}catch(e){}},200)})();
//@@ 1430 NONIGHT, NIGHT, NIGHT.boot()
/* ---------- night: a hotel stay (or ?night, or NIGHT.set(true) in the console) turns Boracay to night ----------
   NIGHT.set(on)       switch (synchronous; the night dressing is built the first time and kept; set(false) puts the day back exactly)
   NIGHT.on            true at night
   NIGHT.sys.<name>    one entry per daytime system that night switches off: crowd, traffic, police, dogs, kites, sails, boats, people, rides.
                       Each has hide() / show() and NIGHT.off[name] (true while it is off). To bring a system back at night later,
                       call NIGHT.sys.traffic.show() (and NIGHT.sys.traffic.hide() to take it away again); NIGHT.set(false) shows them all.
   NIGHT.lit           which night dressing is on: lamps, strings, parties, neon, torches, music (set before the first night to skip one)
   NIGHT.stats()       counts of the night dressing (instances, draw calls it adds, point lights)
   Night lighting: a blue-violet sky with stars and a moon, dark fog, a low cool moonlight with no shadows, lit windows (a share of
   each building's windows, dark where BLACKOUT says the power is off), sodium street lamps with light pools, string lights on White
   Beach and D'Mall, beach parties with sweeping lights, a bar, lanterns, a bonfire and music, neon on D'Mall, tiki torches by the
   resorts, and a few real point lights moved to the glows nearest the player. No dancers yet: the parties are empty. */
/* night is switched off for now: the day goes from sunset straight to the next morning, a hotel room sleeps you through
   to morning, and there are no fireworks. ?night in the address brings it all back */
var NONIGHT=!/[?&]night\b/.test(location.search);
var NIGHT={on:false,built:false,lit:{lamps:1,strings:1,parties:1,neon:1,torches:1,music:1},off:{},sys:{},hid:[],dome:null,
 U:{uT:{value:0},uBO:{value:Array.from({length:8},()=>new THREE.Vector4(0,0,0,1))},uNight:{value:0}},
 PH:matchMedia('(pointer:coarse)').matches||/[?&]app\b/.test(location.search),
 SKY:['#2a2f5e','#232a55','#1e244c','#191f44','#151a3c','#111634','#0e122c','#0b0e25','#080a1e'],FOG:'#1c2248',
 /* the building windows: called from the building material's shader hook */
 winShader(sh){sh.uniforms.uNight=this.U.uNight;sh.uniforms.uBO=this.U.uBO;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWxz;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWxz=position.xz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNight;uniform vec4 uBO[8];varying vec2 vWxz;')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(uNight>0.&&vUv.y>0.){float wl=dot(texelColor.rgb,vec3(.3,.59,.11));'+
    'if(texelColor.b>texelColor.r+.05&&wl<.55){vec2 wc=vec2(floor(vUv.x*2.),floor(vUv.y));vec2 bc=floor(vWxz/11.);'+
    'float h=fract(sin(dot(wc+bc*3.7+vSt*1.31,vec2(12.9898,78.233)))*43758.5453),hb=fract(sin(dot(bc,vec2(39.3,11.7)))*9631.7);'+
    'float lit=step(h,(fl<.5?.62:.18+.4*hb));for(int i=0;i<8;i++){vec4 b=uBO[i];if(b.z>0.&&distance(vWxz,b.xy)<b.z)lit*=b.w;}'+
    'vec3 col=mix(vec3(1.,.66,.32),vec3(.72,.84,1.),step(.82,fract(h*7.3)));totalEmissiveRadiance+=col*lit*uNight*(fl<.5?1.25:1.);}}')},
 set(on){on=!!on&&!NONIGHT;if(on===this.on&&(this.ready||!on))return;this.on=on;try{sessionStorage.setItem('boracayNight',on?'1':'0')}catch(_){}
  if(on&&!this.ready){if(!ISL.ready){this.want=1;return}try{this.build()}catch(e){console.error('night build',e);this.on=false;return}}
  if(!this.ready)return;this.card(on);
  if(on)this.toNight();else this.toDay()},
 card(on){if(typeof SVC!=='undefined'&&SVC.hold)return;const fr=document.getElementById('frame');if(!fr)return;let c=document.getElementById('nightCard');
  if(!c){c=document.createElement('div');c.id='nightCard';c.style.cssText='position:absolute;inset:0;z-index:61;background:#05060f;display:flex;align-items:center;justify-content:center;color:#ffd34d;font:900 clamp(22px,min(5vw,7vh),44px) system-ui;text-shadow:2px 3px 0 #000;pointer-events:none;transition:opacity 1.4s';fr.appendChild(c)}
  c.textContent=on?'Night falls…':'Good morning';c.style.transition='none';c.style.opacity='1';setTimeout(()=>{c.style.transition='opacity 1.4s';c.style.opacity='0'},450)},
 /* ---- per-system switches: each hides what it draws and pauses what it steps; show() puts back what hide() took */
 mk(name,hide,show){const S=this;S.sys[name]={hide(){if(S.off[name])return;S.off[name]=true;hide()},show(){if(!S.off[name])return;S.off[name]=false;show()}}},
 /* hide an object for the night: kept invisible every frame (the game's own steps may try to show it) and put back as it was */
 hide(o,tag){if(!o||!o.isObject3D||o.userData.nHid)return;o.userData.nHid={v:o.visible,tag};o.visible=false;this.hid.push(o)},
 unhide(tag){this.hid=this.hid.filter(o=>{if(o.userData.nHid.tag!==tag)return true;o.visible=o.userData.nHid.v;delete o.userData.nHid;return false})},
 objs(x,out){if(!x)return out;if(x.isObject3D){out.push(x);return out}for(const k of ['g','m','mesh','M','R','cm','rd','ln','root','hull']){const v=x[k];if(!v)continue;if(v.isObject3D)out.push(v);else if(v.g&&v.g.isObject3D)out.push(v.g);else if(v.mesh&&v.mesh.isObject3D)out.push(v.mesh)}return out},
 systems(){const S=this,H=(L,tag)=>{for(const x of L)for(const o of S.objs(x,[]))S.hide(o,tag)};
  S.mk('crowd',()=>{/* anyone out of the crowd (fighting, fleeing, calm) goes back into it: no invisible attackers at night */if(typeof FIGHT!=='undefined')for(const a of FIGHT.actors.slice())if(!a.cop&&a.st!=='down'&&a.src)try{demote(a)}catch(e){}
    for(const o of scene.children)if(o.material&&o.material.uniforms&&o.material.uniforms.uCols&&!(typeof POLICE!=='undefined'&&o===POLICE.mesh))S.hide(o,'crowd');
    if(typeof P3D!=='undefined'&&P3D.meshes)H(P3D.meshes,'crowd')},()=>S.unhide('crowd'));
  S.mk('traffic',()=>{if(typeof VEH!=='undefined'){S.veh=[];for(let i=VEH.length-1;i>=0;i--)if(VEH[i]!==car)S.veh.push(VEH.splice(i,1)[0]);S.veh.reverse();for(const v of S.veh)S.hide(v.mesh,'traffic');S.veh0=1}
    if(typeof PEDS!=='undefined'){S.peds=PEDS.splice(0,PEDS.length);H(S.peds,'traffic')}
    S.trf=life.traffic;life.traffic=[];const J=typeof SB!=='undefined'&&SB.jetty;if(J&&J.trikes)H(J.trikes,'traffic')},
   ()=>{if(S.veh){for(const v of S.veh)if(VEH.indexOf(v)<0&&v!==car)VEH.push(v);S.veh=null}if(S.peds){PEDS.push(...S.peds);S.peds=null}if(S.trf){life.traffic=S.trf;S.trf=null}S.unhide('traffic')});
  S.mk('police',()=>{if(typeof POLICE!=='undefined'){for(const k of ['mesh','trL','cashM'])S.hide(POLICE[k],'police');if(POLICE.cops)H(POLICE.cops,'police')}},()=>S.unhide('police'));
  S.mk('dogs',()=>{if(typeof DOG!=='undefined'){S.hide(DOG.mesh,'dogs');S.hide(DOG.hull,'dogs');if(DOG.blobs&&DOG.blobs.isObject3D)S.hide(DOG.blobs,'dogs')}},()=>S.unhide('dogs'));
  S.mk('kites',()=>{S.kit=life.kites;life.kites=[];if(typeof KITE!=='undefined'&&KITE.meshes){if(!(MODE&&MODE.name==='kite'))H(KITE.meshes,'kites');KITE.vis=false}},
   ()=>{if(S.kit){life.kites=S.kit;S.kit=null}S.unhide('kites')});
  S.mk('sails',()=>{S.sl=life.sails;life.sails=[];const ims=new Set(S.sl.map(q=>q.im));for(const im of ims)S.hide(im,'sails')},()=>{if(S.sl){life.sails=S.sl;S.sl=null}S.unhide('sails')});
  /* boats under way: speedboats, parasail boats, tenders, water taxis, sailing cats, coast guard, ferries, parasails and paragliders.
     Kept: dinghies, catamarans at anchor (SONIYA too), the boat the player is on, the cruise ship */
  S.mk('boats',()=>{if(typeof SB==='undefined')return;const keep=b=>b.man||b.dg||b.ship||(b.b2&&!b.ai)||(typeof MODE!=='undefined'&&MODE&&MODE.B===b)||!b.ai;
    S.bt=[];for(let i=SB.boats.length-1;i>=0;i--){const b=SB.boats[i];if(!b.dead&&!keep(b)){S.bt.push(b);SB.boats.splice(i,1);S.hide(b.g,'boats')}}
    S.tw=SB.tows.splice(0,SB.tows.length);H(S.tw,'boats');S.gl=SB.gliders.splice(0,SB.gliders.length);H(S.gl,'boats');
    const J=SB.jetty;if(J&&J.ferries)H(J.ferries,'boats')},
   ()=>{if(S.bt){for(const b of S.bt.reverse())if(SB.boats.indexOf(b)<0)SB.boats.push(b);S.bt=null}if(S.tw){SB.tows.push(...S.tw);S.tw=null}if(S.gl){SB.gliders.push(...S.gl);S.gl=null}S.unhide('boats')});
  /* people outside the crowd: the jetty crowd, porters and guards, the helipad crew, the horse handlers */
  S.mk('people',()=>{const J=typeof SB!=='undefined'&&SB.jetty;if(J)for(const k of ['people','porters','guards'])if(J[k])H(J[k],'people');
    if(typeof S3!=='undefined'&&S3.hp){H(S3.hp.ppl||[],'people');if(S3.hp.crew)H([S3.hp.crew],'people')}
    if(typeof RIDES!=='undefined'&&RIDES&&RIDES.horses)for(const h of RIDES.horses)if(h.walker)S.hide(h.walker.mesh,'people')},()=>S.unhide('people'));
  /* horses stay, but nobody leads them about at night */
  S.mk('rides',()=>{if(typeof RIDES!=='undefined'&&RIDES&&RIDES.horses)for(const h of RIDES.horses)if(h.st==='led'){h.nSt=h.st;h.st='idle'}},
   ()=>{if(typeof RIDES!=='undefined'&&RIDES&&RIDES.horses)for(const h of RIDES.horses)if(h.nSt){if(h.st==='idle')h.st=h.nSt;delete h.nSt}});
 },
 /* ---- the switch ---- */
 toNight(){const S=this;S.day={bg:scene.background&&scene.background.clone(),fog:scene.fog&&scene.fog.color.clone(),amb:[S.amb.color.clone(),S.amb.intensity],
   sun:[sun.color.clone(),sun.intensity,sun.castShadow],band:S.dome?S.dome.material.uniforms.uC.value.map(c=>c.clone()):null};
  if(scene.background&&scene.background.isColor)scene.background.set(S.FOG);if(scene.fog)scene.fog.color.set(S.FOG);
  S.amb.color.set('#38427e');S.amb.intensity=.42;sun.color.set('#9db4ff');sun.intensity=.22;sun.castShadow=false;
  if(S.dome)S.dome.material.uniforms.uC.value.forEach((c,i)=>c.set(S.SKY[i]));
  S.tint(true);S.U.uNight.value=1;S.G.visible=true;S.sky.visible=true;for(const L of S.PL)L.visible=true;
  for(const k in S.sys)S.sys[k].hide();S.pT=0;S.mus(true)},
 toDay(){const S=this,D=S.day;if(!D)return;for(const k in S.sys)S.sys[k].show();
  if(D.bg&&scene.background)scene.background.copy(D.bg);if(D.fog&&scene.fog)scene.fog.color.copy(D.fog);S.amb.color.copy(D.amb[0]);S.amb.intensity=D.amb[1];
  sun.color.copy(D.sun[0]);sun.intensity=D.sun[1];sun.castShadow=D.sun[2]&&!(typeof QUAL!=='undefined'&&QUAL.lv>=3);if(D.band&&S.dome)S.dome.material.uniforms.uC.value.forEach((c,i)=>c.copy(D.band[i]));
  S.tint(false);S.U.uNight.value=0;S.G.visible=false;S.sky.visible=false;for(const L of S.PL){L.visible=false;L.intensity=0}S.mus(false);S.day=null},
 /* unlit materials (basic, sprites, points, lines) do not see the light change: darken them by night, put the colours back by day */
 tint(on){const S=this;if(on){S.tm=new Map();const k=new THREE.Color('#323e78'),ks=new THREE.Color('#8088b8');
   scene.traverse(o=>{if(o.userData.nm)return;const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(!m||S.tm.has(m)||!m.color||m.userData.nm)continue;
    if(!(m.isMeshBasicMaterial||m.isSpriteMaterial||m.isPointsMaterial||m.isLineBasicMaterial))continue;S.tm.set(m,m.color.clone());m.color.multiply(m.isSpriteMaterial?ks:k)}})}
  else if(S.tm){for(const [m,c] of S.tm)m.color.copy(c);S.tm=null}},
 /* ---- the night dressing, built once on the first night ---- */
 glowMat(far,depth){return new THREE.ShaderMaterial({uniforms:{uT:this.U.uT,uBO:this.U.uBO,uFar:{value:far},uFlat:{value:0}},
  vertexShader:'attribute vec4 iP;attribute vec4 iC;uniform float uT,uFar,uFlat;uniform vec4 uBO[8];varying vec2 vU;varying vec3 vC;varying float vK;'+
   'vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}'+
   'void main(){vU=position.xy*2.;float m=iC.w,k=1.,sz=abs(iP.w);vK=step(0.,iP.w);vec3 c=iC.rgb;'+
   'if(m>=200.)c=hue(fract(uT*.12+m*.137))*length(iC.rgb)*.8;else if(m>=100.)k=.75+.25*sin(uT*9.+m*3.1)*sin(uT*4.3+m*1.7)+.08*sin(uT*23.+m);'+
   'else if(m>=0.)k=.6+.4*sin(uT*2.4+m*6.283);'+
   'for(int i=0;i<8;i++){vec4 b=uBO[i];if(b.z>0.&&distance(iP.xz,b.xy)<b.z)k*=b.w;}'+
   'vec4 mv;if(uFlat>.5)mv=viewMatrix*modelMatrix*vec4(iP.xyz+vec3(position.x,0.,-position.y)*sz,1.);else{mv=viewMatrix*modelMatrix*vec4(iP.xyz,1.);mv.xy+=position.xy*sz;}'+
   'vC=c*k*(1.-smoothstep(uFar*.55,uFar,-mv.z));gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec2 vU;varying vec3 vC;varying float vK;void main(){float r=length(vU);if(r>1.)discard;float a=1.-r;a*=a;a=a*.75+vK*smoothstep(.3,.14,r);gl_FragColor=vec4(vC*a,1.);}',
  blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,depthTest:depth!==false,fog:false})},
 /* one instanced quad mesh from a list of [x,y,z,size(negative: no bright core),r,g,b,mode] */
 glowMesh(L,far,flat){const pl=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=pl.index;g.setAttribute('position',pl.attributes.position);
  const P=new Float32Array(Math.max(1,L.length)*4),C=new Float32Array(Math.max(1,L.length)*4);L.forEach((q,i)=>{P.set([q[0],q[1],q[2],q[3]],i*4);C.set([q[4],q[5],q[6],q[7]],i*4)});
  g.setAttribute('iP',new THREE.InstancedBufferAttribute(P,4));g.setAttribute('iC',new THREE.InstancedBufferAttribute(C,4));g.instanceCount=L.length;
  const m=new THREE.Mesh(g,this.glowMat(far));m.material.uniforms.uFlat.value=flat?1:0;m.frustumCulled=false;m.userData.nm=1;m.renderOrder=5;return m},
 build(){const S=this,t0=performance.now();S.G=new THREE.Group();S.G.userData.nm=1;S.G.visible=false;scene.add(S.G);
  S.amb=scene.children.find(o=>o.isAmbientLight);if(!S.amb){S.amb=new THREE.AmbientLight('#000000',0);scene.add(S.amb)}
  const GW=[],PO=[],ST=[],WI=[],NE=[],TR={post:[],bar:[],log:[],truss:[],arm:[]},C=x=>{const c=new THREE.Color(x);return [c.r,c.g,c.b]},rnd=(a,b)=>a+Math.random()*(b-a);
  const gh=(x,z)=>Math.max(typeof islandH==='function'?islandH(x,z):0,.05),sand=(x,z)=>!!(ISL.onSand&&ISL.onSand(x,z));
  const SOD=C('#ffad55'),SODP=C('#ff9a3c');S.cand=[];
  /* street lamps: the head glows sodium orange and throws a pool of light on the road */
  const Lm=(ISL.L&&ISL.L.lamp)||[];
  if(S.lit.lamps)for(const a of Lm){const hx=a[0]+Math.cos(a[3])*.95,hz=a[2]-Math.sin(a[3])*.95,hy=a[1]+5.78;
   GW.push([hx,hy,hz,2.6,SOD[0]*1.5,SOD[1]*1.5,SOD[2]*1.5,-1]);PO.push([hx,gh(hx,hz)+.22,hz,9,SODP[0]*.5,SODP[1]*.5,SODP[2]*.5,-1]);S.cand.push([hx,hy-.4,hz,'#ffb060',.7,18,0])}
  /* street lights on every third power pole (an arm reaching over the road), where the poles carry the roads the lamps do not */
  const Pl=ISL.L?[...(ISL.L.pole||[]),...(ISL.L.poleT||[])]:[];S.poleArms=[];
  if(S.lit.lamps)Pl.forEach((a,i)=>{if(i%3)return;const c=Math.cos(a[3]),s=-Math.sin(a[3]),hx=a[0]+c*1.5,hz=a[2]+s*1.5,hy=a[1]+7.1;
   if(Lm.some(b=>Math.abs(b[0]-hx)<14&&Math.abs(b[2]-hz)<14))return;S.poleArms.push(a);TR.arm.push([a[0],a[1],a[2],a[3],1]);
   GW.push([hx,hy,hz,2.4,SOD[0]*1.4,SOD[1]*1.4,SOD[2]*1.4,-1]);PO.push([hx,gh(hx,hz)+.22,hz,9,SODP[0]*.45,SODP[1]*.45,SODP[2]*.45,-1]);S.cand.push([hx,hy-.4,hz,'#ffb060',.7,18,0])});
  /* White Beach: the path lamps between Station 1 and Station 3, with the seaward side found from the sand */
  const lab=n=>(MAP.labels||[]).find(l=>l.n===n),S1=lab('Station 1')||{x:-863,z:851},S2=lab('Station 2')||{x:-525,z:1385},S3p=lab('Station 3')||{x:-23,z:2266};
  const segD=(x,z,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,u=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l));return Math.hypot(x-a.x-dx*u,z-a.z-dz*u)};
  const BL=[];Lm.forEach((a,i)=>{if(Math.min(segD(a[0],a[2],S1,S2),segD(a[0],a[2],S2,S3p))>170)return;const yw=a[3]-Math.PI/2,dx=Math.cos(yw),dz=-Math.sin(yw);
   for(const sg of [1,-1]){const nx=-dz*sg,nz=dx*sg;let f=0;for(let d=5;d<=34;d+=3)if(sand(a[0]+nx*d,a[2]+nz*d)){f=d;break}if(f){BL.push({i,x:a[0],y:a[1],z:a[2],nx,nz,dx,dz,f});break}}});
  S.beach=BL;
  /* string lights: a zig-zag of bulbs from lamp to lamp along the beach path, through a bamboo post (or a palm) on the sand side */
  const strand=(a,b,sag,col,step,mode)=>{const L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(2,Math.round(L/step));let px=a[0],py=a[1],pz=a[2];
   for(let k=1;k<=n;k++){const u=k/n,x=a[0]+(b[0]-a[0])*u,z=a[2]+(b[2]-a[2])*u,y=a[1]+(b[1]-a[1])*u-sag*4*u*(1-u);WI.push(px,py,pz,x,y,z);px=x;py=y;pz=z;
    if(k<n){const cc=col==='multi'?C(['#ff4f6d','#ffd34d','#4fd2ff','#7dff7a','#ff8a3c','#c86bff'][(k+((a[0]*7)|0))%6]):col;ST.push([x,y-.05,z,.5,cc[0]*1.6,cc[1]*1.6,cc[2]*1.6,mode<0?-1:(x*.31+z*.17+k*.37)%1])}}};
  const step=S.PH?1.5:.95,WARM=C('#ffd9a0'),palms=(ISL.L&&ISL.L.palms)||[];
  const PALM=(Array.isArray(palms)?palms:[]).flatMap(x=>Array.isArray(x)&&Array.isArray(x[0])?x:Array.isArray(x)?[x]:[]);const palmNear=(x,z,r)=>{let b=null,bd=r;for(const p of PALM)if(p.length>2){const d=Math.hypot(p[0]-x,p[2]-z);if(d<bd){bd=d;b=p}}return b};
  if(S.lit.strings)for(let j=0;j+1<BL.length;j++){const A=BL[j],B=BL[j+1];if(B.i!==A.i+1)continue;const d=Math.hypot(B.x-A.x,B.z-A.z);if(d<8||d>34)continue;
   const mx=(A.x+B.x)/2+A.nx*Math.min(9,A.f),mz=(A.z+B.z)/2+A.nz*Math.min(9,A.f),pm=palmNear(mx,mz,5);let P;
   if(pm)P=[pm[0],pm[1]+5.2,pm[2]];else{const g=gh(mx,mz);TR.post.push([mx,g,mz,0,1]);P=[mx,g+4.3,mz]}
   const col=j%3===1?'multi':WARM,ha=[A.x+A.dx*.05,A.y+5.4,A.z],hb=[B.x,B.y+5.4,B.z];strand(ha,P,.7,col,step,0);strand(P,hb,.7,col,step,0)}
  /* D'Mall: strands across the lanes between facing shop fronts, and neon outlines over the shops */
  const NEON=['#ff3fa4','#3ff2ff','#7dff5a','#b44bff','#ff8a2a','#fff04a'].map(C);
  if(typeof DMX!=='undefined'&&DMX.shops){const SH=DMX.shops,used=new Set();
   if(S.lit.strings)SH.forEach((a,i)=>{if(used.has(i)||i%2)return;let bj=-1,bd=22;SH.forEach((b,j)=>{if(j===i||used.has(j))return;const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
     if(d<5||d>=bd)return;if(a[11]*b[11]+a[12]*b[12]>-.6)return;if((dx*a[11]+dz*a[12])/d<.7)return;bd=d;bj=j});if(bj<0)return;used.add(i);used.add(bj);const b=SH[bj];
    strand([a[0]+a[11]*1.2,gh(a[0],a[1])+3.9,a[1]+a[12]*1.2],[b[0]+b[11]*1.2,gh(b[0],b[1])+3.9,b[1]+b[12]*1.2],.5,i%4?WARM:'multi',step,0)});
   if(S.lit.neon)SH.forEach((a,i)=>{if(i%2&&!a[9])return;const c=NEON[(i*7+3)%NEON.length],w=a[4]*.42,g=gh(a[0],a[1]),ox=a[0]+a[11]*.55,oz=a[1]+a[12]*.55,y0=g+2.75,y1=g+3.35;
    const hx='#'+new THREE.Color(c[0],c[1],c[2]).getHexString(),seg=(x0,yA,z0,x1,yB,z1)=>{const L=Math.hypot(x1-x0,yB-yA,z1-z0),n=Math.max(1,Math.round(L/.5));NE.push(yA===yB?[new THREE.BoxGeometry(L+.08,.08,.08),hx,[(x0+x1)/2,yA,(z0+z1)/2],[0,Math.atan2(-(z1-z0),x1-x0),0]]:[new THREE.BoxGeometry(.08,L,.08),hx,[x0,(yA+yB)/2,z0]]);for(let k=0;k<=n;k++){const u=k/n;GW.push([x0+(x1-x0)*u,yA+(yB-yA)*u,z0+(z1-z0)*u,-.9,c[0]*.3,c[1]*.3,c[2]*.3,-1])}};
    const lx=ox-a[2]*w,lz=oz-a[3]*w,rx=ox+a[2]*w,rz=oz+a[3]*w;seg(lx,y0,lz,rx,y0,rz);seg(lx,y1,lz,rx,y1,rz);seg(lx,y0,lz,lx,y1,lz);seg(rx,y0,rz,rx,y1,rz);
    GW.push([ox+a[11]*.3,(y0+y1)/2,oz+a[12]*.3,-w*1.7,c[0]*.13,c[1]*.13,c[2]*.13,-1]);if(i%5===0)S.cand.push([ox+a[11]*1.5,y1,oz+a[12]*1.5,'#'+new THREE.Color(c[0],c[1],c[2]).getHexString(),.45,14,0])})}
  /* beach parties: Station 2 first, then along the beach at least 150 m apart */
  S.party=[];if(S.lit.parties&&BL.length){const by=BL.slice().sort((a,b)=>Math.hypot(a.x-S2.x,a.z-S2.z)-Math.hypot(b.x-S2.x,b.z-S2.z));
   for(const A of by){if(S.party.length>=(S.PH?4:5))break;if(S.party.some(p=>Math.hypot(p.lx-A.x,p.lz-A.z)<150))continue;
    let d=Math.min(A.f+9,30);while(d>A.f&&!sand(A.x+A.nx*d,A.z+A.nz*d))d-=2;const x=A.x+A.nx*d,z=A.z+A.nz*d;if(!sand(x,z))continue;S.party.push({lx:A.x,lz:A.z,x,z,y:gh(x,z),nx:A.nx,nz:A.nz,dx:A.dx,dz:A.dz,ph:Math.random()*6})}
   for(const p of S.party){const {x,z,y,nx,nz,dx,dz}=p;const yaw=Math.atan2(-dz,dx);
    /* the bar: a counter along the path side with a glowing front and lanterns over it */
    const bx=x-nx*4,bz=z-nz*4;TR.bar.push([bx,gh(bx,bz),bz,yaw,1]);const bc=NEON[(S.party.indexOf(p)*2+1)%NEON.length];
    for(let k=-6;k<=6;k++)GW.push([bx+dx*k*.3+nx*.62,gh(bx,bz)+.75,bz+dz*k*.3+nz*.62,.5,bc[0]*1.2,bc[1]*1.2,bc[2]*1.2,-1]);
    for(let k=-2;k<=2;k++){const lx=bx+dx*k*1.1-nx*.2,lz=bz+dz*k*1.1-nz*.2;GW.push([lx,gh(bx,bz)+2.35,lz,.9,1.4,.75,.3,100+k*7+p.ph])}
    strand([bx-dx*3.2,gh(bx,bz)+2.6,bz-dz*3.2],[bx+dx*3.2,gh(bx,bz)+2.6,bz+dz*3.2],.35,'multi',.45,0);
    /* the light truss: two posts and a bar with three moving heads */
    for(const s of [-1,1])TR.post.push([x-nx*1.5+dx*s*4.5,y,z-nz*1.5+dz*s*4.5,0,1.25]);TR.truss.push([x-nx*1.5,y+5.2,z-nz*1.5,yaw,1]);
    p.heads=[-3,0,3].map((o,k)=>({x:x-nx*1.5+dx*o,y:y+5.1,z:z-nz*1.5+dz*o,c:new THREE.Color(['#ff3fa4','#3ff2ff','#b44bff','#7dff5a'][(k+S.party.indexOf(p))%4]),ph:k*2.1+p.ph}));
    for(const h of p.heads)GW.push([h.x,h.y,h.z,.8,h.c.r*2,h.c.g*2,h.c.b*2,-1]);
    /* the floor glows and cycles colour */
    PO.push([x+nx*2,y+.24,z+nz*2,14,1,1,1,200+p.ph]);
    /* the bonfire on the sand side */
    const fx=x+nx*9,fz=z+nz*9,fy=gh(fx,fz);TR.log.push([fx,fy,fz,rnd(0,3),1]);p.fire=[fx,fy,fz];
    GW.push([fx,fy+.7,fz,2.2,1.6,.62,.18,100+p.ph],[fx,fy+1.3,fz,1.5,1.5,.8,.3,107+p.ph],[fx,fy+2,fz,-2.6,.6,.25,.06,113+p.ph]);PO.push([fx,fy+.22,fz,9,.45,.2,.05,120+p.ph]);
    S.cand.push([fx,fy+1.6,fz,'#ff7a2a',1.6,24,1],[x,y+4,z,'#c86bff',1,22,2]);
    /* tiki torches round the party */
    for(const s of [-1,1])for(const q of [2,8]){const tx=x+dx*s*7+nx*q,tz=z+dz*s*7+nz*q;if(!sand(tx,tz))continue;const ty=gh(tx,tz);TR.post.push([tx,ty,tz,0,.42]);GW.push([tx,ty+1.95,tz,.9,1.6,.7,.2,100+tx])}}}
  /* tiki torches along the resort beachfronts (the big hotels) */
  if(S.lit.torches&&BL.length){const H=[];if(typeof SVC!=='undefined')for(const o of SVC.list)if(o.k==='hotel'&&o.tier!=='cheap')H.push([o.x,o.z]);for(const r of ISL.resorts||[])H.push([r[0],-r[1]]);
   BL.forEach((A,j)=>{if(j%2||!H.some(h=>Math.hypot(h[0]-A.x,h[1]-A.z)<130)||S.party.some(p=>Math.hypot(p.x-A.x,p.z-A.z)<40))return;
    for(const s of [-1.2,1.2]){const tx=A.x+A.nx*(A.f+1.5)+A.dx*s,tz=A.z+A.nz*(A.f+1.5)+A.dz*s;if(!sand(tx,tz))continue;const ty=gh(tx,tz);TR.post.push([tx,ty,tz,0,.42]);
     GW.push([tx,ty+1.95,tz,.9,1.6,.7,.2,100+tx+tz]);if(s>0)S.cand.push([tx,ty+2.2,tz,'#ff8a3c',.8,14,1])}})}
  /* the meshes: one for all the glows, one for the light pools, one for the wires, instanced posts, bars, logs and trusses */
  S.glow=S.glowMesh(GW.concat(ST),620,false);S.pool=S.glowMesh(PO,520,true);S.G.add(S.glow,S.pool);
  if(WI.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(WI,3));const w=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#20182a'}));w.userData.nm=1;w.material.userData.nm=1;w.frustumCulled=false;S.G.add(w)}
  if(NE.length){const nm=new THREE.Mesh(kit(NE),new THREE.MeshBasicMaterial({vertexColors:true,fog:false}));nm.userData.nm=1;nm.material.userData.nm=1;nm.frustumCulled=false;S.G.add(nm)}
  const BX=(w,h,d)=>new THREE.BoxGeometry(w,h,d),CYL=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n||6);
  const KG={post:kit([[CYL(.07,.09,4.6),'#8a6a42',[0,2.3,0]],[CYL(.11,.11,.25),'#5a4630',[0,4.4,0]]]),
   bar:kit([[BX(6.2,1.05,.9),'#6b4a2e',[0,.52,0]],[BX(6.6,.12,1.25),'#3d2a1a',[0,1.1,0]],[CYL(.07,.07,2.6),'#8a6a42',[-3.1,1.3,-.35]],[CYL(.07,.07,2.6),'#8a6a42',[3.1,1.3,-.35]],[BX(7,.12,2.4),'#a8854a',[0,2.62,.2]]]),
   log:kit([[CYL(.13,.13,1.8),'#4a3322',[0,.16,0],[0,0,Math.PI/2]],[CYL(.13,.13,1.8),'#3d2a1a',[0,.3,0],[Math.PI/2,0,Math.PI/2]],[CYL(.13,.13,1.7),'#4a3322',[0,.44,0],[0,.8,Math.PI/2]],[BX(1.6,.08,1.6),'#2a2420',[0,.03,0]]]),
   arm:kit([[BX(1.75,.09,.09),'#4a4d55',[.82,7.3,0]],[BX(.09,.6,.09),'#4a4d55',[.08,7.05,0]],[BX(.55,.14,.28),'#fff1b8',[1.5,7.2,0]]]),
   truss:kit([[BX(9.4,.22,.22),'#3a3d44',[0,0,0]],[BX(9.4,.08,.08),'#3a3d44',[0,-.35,0]]])};
  for(const k in TR){const L=TR[k];if(!L.length)continue;const im=new THREE.InstancedMesh(KG[k],kitMat,L.length);L.forEach((a,i)=>{_o.position.set(a[0],a[1],a[2]);_o.rotation.set(0,a[3]||0,0);_o.scale.setScalar(a[4]||1);_o.updateMatrix();im.setMatrixAt(i,_o.matrix)});
   im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.userData.nm=1;S.G.add(im);if(k==='arm'){S.armIm=im;S.armL=L}}
  /* the moving heads' beams: one instanced cone, additive, brightest at the lamp */
  const nb=S.party.length*3;if(nb){const cg=new THREE.ConeGeometry(2.4,26,14,1,true);cg.translate(0,-13,0);cg.rotateX(Math.PI);
   const bm=new THREE.InstancedMesh(cg,new THREE.ShaderMaterial({uniforms:{uT:S.U.uT},vertexShader:'attribute vec3 iCol;varying vec3 vC;varying float vY;void main(){vC=iCol;vY=position.y/26.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 vC;varying float vY;void main(){float a=pow(clamp(1.-vY,0.,1.),1.6)*.42;gl_FragColor=vec4(vC*a,1.);}',blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide}),nb);
   const ca=new Float32Array(nb*3);S.party.forEach((p,i)=>p.heads.forEach((h,k)=>ca.set([h.c.r,h.c.g,h.c.b],(i*3+k)*3)));cg.setAttribute('iCol',new THREE.InstancedBufferAttribute(ca,3));
   bm.frustumCulled=false;bm.userData.nm=1;bm.renderOrder=6;S.beams=bm;S.G.add(bm)}
  /* the sky: stars, the moon and its halo, and the moon's glitter on the sea; they follow the camera */
  S.sky=new THREE.Group();S.sky.visible=false;S.sky.userData.nm=1;scene.add(S.sky);
  {const N=S.PH?500:900,P=new Float32Array(N*3),A=new Float32Array(N);for(let i=0;i<N;i++){const u=Math.random(),th=Math.random()*Math.PI*2,y=.06+.94*Math.pow(u,.8),r=Math.sqrt(1-y*y);P.set([Math.cos(th)*r*560,y*560,Math.sin(th)*r*560],i*3);A[i]=Math.random()}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aR',new THREE.BufferAttribute(A,1));
   const st=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uT:S.U.uT},vertexShader:'attribute float aR;uniform float uT;varying float vA;void main(){vA=(.35+.65*aR)*(.75+.25*sin(uT*(1.+aR*3.)+aR*40.))*smoothstep(.04,.25,normalize(position).y);gl_PointSize=aR>.93?2.5:aR>.6?1.6:1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float vA;void main(){gl_FragColor=vec4(vec3(.85,.9,1.)*vA,1.);}',blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));st.frustumCulled=false;st.renderOrder=-997;S.sky.add(st)}
  S.moonDir=new THREE.Vector3(-.55,.42,.72).normalize();
  {const m=S.glowMesh([[0,0,0,46,1.05,1.05,1.15,-1],[0,0,0,-150,.25,.3,.45,-1]],1e5,false);m.renderOrder=-996;S.moon=m;S.sky.add(m)}
  {const pg=new THREE.PlaneGeometry(1,1);const gm=new THREE.Mesh(pg,new THREE.ShaderMaterial({uniforms:{uT:S.U.uT},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform float uT;varying vec2 vU;varying vec3 vW;void main(){vec2 c=floor(vW.xz*1.3);float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);'+
     'float s=step(.93,fract(h+uT*(.2+h*.5)))*(1.-abs(vU.x-.5)*2.)*smoothstep(0.,.15,vU.y)*(1.-vU.y*.85);gl_FragColor=vec4(vec3(.75,.85,1.)*s*.9,1.);}'}));
   gm.rotation.x=-Math.PI/2;gm.scale.set(60,420,1);gm.frustumCulled=false;gm.userData.nm=1;gm.renderOrder=4;S.glint=gm;S.G.add(gm)}
  /* the real lights: a few point lights moved to the glows nearest the player */
  S.PL=[];for(let i=0;i<(S.PH?4:6);i++){const L=new THREE.PointLight('#ffb060',0,24,1.6);L.visible=false;L.userData.nm=1;S.PL.push(L);S.G.parent.add(L)}
  S.systems();S.wrap();S.ready=true;S.built=true;S.ms=Math.round(performance.now()-t0);
  S.st={glows:GW.length+ST.length,bulbs:ST.length,pools:PO.length,lamps:Lm.length,poleLights:S.poleArms.length,beachLamps:BL.length,parties:S.party.length,posts:TR.post.length,wires:WI.length/6,pointLights:S.PL.length,ms:S.ms}},
 stats(){return Object.assign({on:this.on,off:Object.keys(this.off).filter(k=>this.off[k])},this.st||{})},
 /* the game's step functions skip what is switched off at night */
 wrap(){const S=this,W=(name,sys,get,set)=>{const f=get();if(typeof f!=='function'||f.nWrapped)return;const g=function(){if(S.on&&S.off[sys])return name==='crowdNear'?[]:undefined;return f.apply(this,arguments)};g.nWrapped=1;set(g)};
  W('stepPeople3D','crowd',()=>typeof stepPeople3D!=='undefined'&&stepPeople3D,f=>{stepPeople3D=f});
  W('crowdNear','crowd',()=>typeof crowdNear!=='undefined'&&crowdNear,f=>{crowdNear=f});
  W('policeStep','police',()=>typeof policeStep!=='undefined'&&policeStep,f=>{policeStep=f});
  W('stepDogs','dogs',()=>typeof stepDogs!=='undefined'&&stepDogs,f=>{stepDogs=f});
  /* traffic: TRAF and the ejected drivers live in stepVehicles; with VEH and PEDS empty only TRAF needs stopping */
  if(typeof TRAF!=='undefined'&&TRAF.step&&!TRAF.step.nWrapped){const f=TRAF.step;TRAF.step=function(){if(S.on&&S.off.traffic)return;return f.apply(this,arguments)};TRAF.step.nWrapped=1}},
 /* ---- every frame at night, from updateSky (after the game's steps, before the render) */
 frame(sunM,clouds,cam){const S=this;if(!S.ready)return;if(sunM)sunM.visible=false;if(clouds)clouds.visible=false;
  const now=performance.now()/1000,dt=Math.min(.1,now-(S.lt||now));S.lt=now;S.U.uT.value=now%1000;
  for(const o of S.hid)o.visible=false;
  /* the moon: low in the west-south-west, its light from the same side, no shadows */
  const tg=sun.target.position;sun.position.set(tg.x+S.moonDir.x*200,tg.y+S.moonDir.y*200,tg.z+S.moonDir.z*200);
  if(cam){S.sky.visible=true;const p=cam.position;S.sky.position.copy(p);const a=S.moon.geometry.attributes.iP;for(let i=0;i<2;i++){a.setXYZ(i,S.moonDir.x*520,S.moonDir.y*520,S.moonDir.z*520)}a.needsUpdate=true;
   const hx=S.moonDir.x,hz=S.moonDir.z,hl=Math.hypot(hx,hz);S.glint.position.set(p.x+hx/hl*230,.1,p.z+hz/hl*230);S.glint.rotation.set(-Math.PI/2,Math.atan2(-hx,-hz),0,'YXZ')}
  else S.sky.visible=false;
  /* the power cuts (BLACKOUT, from the power-pole patch): up to 8 dark circles for the windows and the glows */
  const BO=S.U.uBO.value;let n=0;if(typeof BLACKOUT!=='undefined'&&BLACKOUT.areas)for(const A of BLACKOUT.areas)for(const c of A.c||[]){if(n>=8)break;BO[n++].set(c[0],c[1],c[2],BLACKOUT.light(c[0],c[1]))}
  for(let i=n;i<8;i++)BO[i].set(0,0,0,1);
  /* a power pole knocked down (the power-pole patch) takes its street light with it */
  if(S.armIm&&typeof POLES!=='undefined'&&POLES.down&&POLES.down.length!==S.pd){S.pd=POLES.down.length;S.armL.forEach((a,i)=>{const dn=POLES.down.some(p=>Math.abs(p.x-a[0])<1.5&&Math.abs(p.z-a[2])<1.5);
    _o.position.set(a[0],a[1],a[2]);_o.rotation.set(0,a[3],0);_o.scale.setScalar(dn?0:1);_o.updateMatrix();S.armIm.setMatrixAt(i,_o.matrix)});S.armIm.instanceMatrix.needsUpdate=true}
  /* the party lights sweep */
  if(S.beams){let i=0;const tt=S.U.uT.value;for(const p of S.party)for(const h of p.heads){const a=Math.sin(tt*.9+h.ph)*.75,b=.35+.3*Math.sin(tt*1.3+h.ph*1.7);
    _o.position.set(h.x,h.y,h.z);_o.rotation.set(0,0,0);_o.rotateY(Math.atan2(-p.dz,p.dx)+a);_o.rotateX((p.nx*-p.dz+p.nz*p.dx>0?1:-1)*b);_o.scale.setScalar(1);_o.updateMatrix();S.beams.setMatrixAt(i++,_o.matrix)}S.beams.instanceMatrix.needsUpdate=true}
  /* the point lights: every quarter second the nearest lit glows get one each; they fade in and out with distance */
  const fx=focus.x,fz=focus.z;if((S.pT-=dt)<=0){S.pT=.25;const L=[];for(const c of S.cand){const d=Math.abs(c[0]-fx)+Math.abs(c[2]-fz);if(d<140)L.push([d,c])}L.sort((a,b)=>a[0]-b[0]);S.near=L.slice(0,S.PL.length).map(q=>q[1])}
  S.PL.forEach((Lt,i)=>{const c=S.near&&S.near[i];if(!c){Lt.intensity=0;return}const d=Math.hypot(c[0]-fx,c[2]-fz);let k=Math.max(0,Math.min(1,(130-d)/50));
   if(typeof BLACKOUT!=='undefined'&&BLACKOUT.light&&c[6]===0)k*=BLACKOUT.light(c[0],c[2]);
   if(c[6]===1)k*=.8+.2*Math.sin(now*11+c[0])*Math.sin(now*5.3+c[2]);if(c[6]===2){Lt.color.setHSL((now*.12+c[0]*.01)%1,.8,.6)}else Lt.color.set(c[3]);
   Lt.position.set(c[0],c[1],c[2]);Lt.distance=c[5];Lt.intensity=c[4]*k});
  S.music(fx,fz)},
 /* ---- party music: a four-on-the-floor kick, offbeat hats, a clap and a bassline, louder and brighter as you get closer */
 mus(on){const S=this;if(!on&&S.bus){try{S.bus.gain.setTargetAtTime(0,S.bus.context.currentTime,.05)}catch(_){}}},
 music(x,z){const S=this,F=typeof SFX!=='undefined'&&SFX;if(!S.lit.music||!S.party.length||!F||!F.ctx||!F.master)return;const c=F.ctx;
  if(!S.bus){S.bus=c.createGain();S.bus.gain.value=0;S.lp=c.createBiquadFilter();S.lp.type='lowpass';S.lp.frequency.value=800;S.bus.connect(S.lp);S.lp.connect(F.master);S.beat=0;S.nt=c.currentTime+.1}
  let d=1e9;for(const p of S.party)d=Math.min(d,Math.hypot(p.x-x,p.z-z));const k=Math.max(0,Math.min(1,1-d/240));const v=F.on?k*k*.55:0;
  S.bus.gain.setTargetAtTime(v,c.currentTime,.15);S.lp.frequency.setTargetAtTime(350+k*k*5200,c.currentTime,.2);if(v<.002){S.nt=c.currentTime+.05;return}
  const st=60/124/4;if(S.nt<c.currentTime-.2)S.nt=c.currentTime+.05;
  const BASS=[45,0,45,57,0,45,0,52,48,0,48,55,0,48,0,43];
  while(S.nt<c.currentTime+.3){const t0=S.nt,b=S.beat%16;
   if(b%4===0){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(150,t0);o.frequency.exponentialRampToValueAtTime(42,t0+.16);g.gain.setValueAtTime(.95,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.3);o.connect(g);g.connect(S.bus);o.start(t0);o.stop(t0+.32)}
   if(b%4===2&&F.noise){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=F.noise;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.22,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.07);s.connect(f);f.connect(g);g.connect(S.bus);s.start(t0,Math.random());s.stop(t0+.08)}
   if((b===4||b===12)&&F.noise){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=F.noise;f.type='bandpass';f.frequency.value=1500;f.Q.value=.8;g.gain.setValueAtTime(.35,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.15);s.connect(f);f.connect(g);g.connect(S.bus);s.start(t0,Math.random());s.stop(t0+.16)}
   const nn=BASS[b];if(nn){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=440*Math.pow(2,(nn-69)/12);f.type='lowpass';f.frequency.setValueAtTime(900,t0);f.frequency.exponentialRampToValueAtTime(160,t0+st*1.8);
    g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.28,t0+.01);g.gain.exponentialRampToValueAtTime(.001,t0+st*1.9);o.connect(f);f.connect(g);g.connect(S.bus);o.start(t0);o.stop(t0+st*2)}
   S.nt+=st;S.beat++}},
 /* ?night in the address, or a night carried over a reload in this tab: switch once the island is ready */
 boot(){const want=/[?&]night\b/.test(location.search)||(()=>{try{return sessionStorage.getItem('boracayNight')==='1'}catch(_){return false}})();
  const iv=setInterval(()=>{if(!(typeof ISL!=='undefined'&&ISL.ready&&ISL.L))return;if(this.want||want){if(!this.ready||!this.on){this.on=false;this.set(true)}}clearInterval(iv)},500)}};
NIGHT.boot();
//@@ 2450 TOD
/* ---------- TOD: the holiday's day, in four parts: morning, daytime, sunset and night ----------
   Morning is the beach as it was built (castle builders, sellers, joggers). Daytime: a higher, whiter sun. Sunset: the sky
   bands, sun, haze and shade go gold and pink. Night hands over to NIGHT (lights, parties). A hotel check-in that changes
   night and day moves the clock with it. The clock under Heat shows the part of the day and the time; tap it to skip ahead. */
var TOD={ph:0,t:0,N:['Morning','Daytime','Sunset','Night'],IC:['🌅','☀️','🌇','🌙'],LEN:[160,300,150,290],H:[[8,11],[11,16.5],[16.5,18.5],[18.5,32]],
 base:null,cur:null,el:null,wasNight:false,
 PAL:{sunset:{band:['#ffb27a','#ffc58f','#f7a07a','#e98a86','#c97a9a','#9a73ad','#6f69b3','#4f5aa8','#3b4a99'],sun:'#ffa463',si:.78,amb:'#8f7aa8',ai:.42,fog:'#f0b48a'}},
 grab(){const d=NIGHT.dome;if(!d||!scene.fog)return false;const a=scene.children.find(o=>o.isAmbientLight);
  this.base={band:d.material.uniforms.uC.value.map(c=>c.clone()),sun:sun.color.clone(),si:sun.intensity,amb:a.color.clone(),ai:a.intensity,fog:scene.fog.color.clone(),a};return true},
 target(){const B=this.base;if(this.ph===2){const P=this.PAL.sunset;return this._sp||(this._sp={band:P.band.map(c=>new THREE.Color(c)),sun:new THREE.Color(P.sun),si:P.si,amb:new THREE.Color(P.amb),ai:P.ai,fog:new THREE.Color(P.fog)})}
  return{band:B.band,sun:B.sun,si:this.ph===1?B.si*1.15:B.si,amb:B.amb,ai:this.ph===1?B.ai*1.05:B.ai,fog:B.fog}},
 go(ph,quiet){const skip=ph===3&&NONIGHT;if(skip)ph=0;this.ph=ph;this.t=0;const n=this.N[ph];if(skip&&!quiet)toast('\u{1F305} Morning: a new day on Boracay',2.6);if(ph===0&&CRIME.heat>0&&!CRIME.state){const was=CRIME.heat;CRIME.heat=0;CRIME.pts=0;CRIME.last=null;CRIME.calls.length=0;CRIME.emit('heat',0,was)}
  if(ph===3){if(!NIGHT.on)NIGHT.set(true)}else if(NIGHT.on)NIGHT.set(false);this.wasNight=NIGHT.on;
  if(!quiet&&ph!==3&&ph!==0)toast(this.IC[ph]+' '+n+(ph===2?': the sky turns gold over White Beach':': the sun is high'),2.6);this.hud()},
 clock(){const [a,b]=this.H[this.ph],h=a+(b-a)*Math.min(1,this.t/this.LEN[this.ph]),hh=Math.floor(h)%24,mm=Math.floor((h%1)*60/10)*10;return (hh%12||12)+':'+(mm<10?'0':'')+mm+(hh<12?' am':' pm')},
 hud(){if(!this.el){const c=document.getElementById('crimeHud');if(!c)return;const e=document.createElement('button');e.id='todHud';e.type='button';e.title='Time of day · tap to skip ahead';
   e.style.cssText='display:block;margin:4px 0 0 auto;font:800 12px system-ui;color:#fffaf0;background:rgba(27,22,34,.55);border:0;border-radius:8px;padding:2px 8px;text-shadow:1px 1px 0 #1b1622;cursor:pointer;pointer-events:auto';
   e.onclick=ev=>{ev.stopPropagation();this.go((this.ph+1)%4)};c.appendChild(e);this.el=e}
  this.el.textContent=this.IC[this.ph]+' '+this.N[this.ph]+' · '+this.clock()},
 step(dt){if(!this.base&&!NIGHT.on&&!this.grab())return;
  if(NIGHT.on!==this.wasNight){this.wasNight=NIGHT.on;if(NIGHT.on&&this.ph!==3){this.ph=3;this.t=0}else if(!NIGHT.on&&this.ph===3){this.ph=0;this.t=0}}
  if(!(typeof ATTRACT!=='undefined'&&ATTRACT.on)&&!(typeof STORY!=='undefined'&&STORY.on)&&!(typeof LV2!=='undefined'&&LV2.on)){this.t+=dt;if(this.t>=this.LEN[this.ph])this.go((this.ph+1)%4)}
  if((this.hT=(this.hT||0)-dt)<=0){this.hT=1;this.hud()}
  if(NIGHT.on||!this.base)return;
  const T=typeof RAIN!=='undefined'&&RAIN?RAIN.mix(this.target()):this.target(),k=Math.min(1,dt*.35),B=this.base,u=NIGHT.dome.material.uniforms.uC.value;
  u.forEach((c,i)=>c.lerp(T.band[i],k));sun.color.lerp(T.sun,k);sun.intensity+=(T.si-sun.intensity)*k;B.a.color.lerp(T.amb,k);B.a.intensity+=(T.ai-B.a.intensity)*k;
  scene.fog.color.lerp(T.fog,k);if(scene.background&&scene.background.isColor)scene.background.lerp(T.fog,k)}};
