// The person you play: the 3D figure and how it moves, and the flat picture used when 3D figures are off.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1060 PL3D
// the player as a real 3D figure: the sprite sheet's model (straw hat, teal shirt with yellow flowers, shades), one
// merged draw call per weapon variant (rigModel), a dark back-face outline, posed every frame from pAnim / FIGHT
const PL3D={ok:null,v:{},cur:null,
 /* 2.08: throw away the built models so the next frame builds the new look (Level 2 called this, but it was missing, so Shannon kept the old speedos model) */
 rebuild(){for(const k in this.v){const v=this.v[k];try{player.remove(v.g);v.rig.mesh.geometry.dispose()}catch(e){}}this.v={};this.cur=null;this.ok=null},
 build(){
  /* the figure itself comes from characters/figure.js; here it gets what it holds. to('el0') = the right forearm, y measured from the shoulder */
  const LK=PL3D.look,look=FIG.fromPlayer(LK),tat=PL3D.tat&&FIG.ink(PL3D.tat.p,look.fem);
  const make=wk=>{const M=FIG.model(look,2,(to,box)=>{if(tat)tat(to,box);to('el0');
    if(wk==='knife'){box(.05,.1,.05,'#3b2a20',0,-.66,.008);box(.03,.28,.08,'#dfe4ea',0,-.85,.008)}
    if(wk==='kite')box(.62,.045,.045,'#2a2830',.27,-.6,0);
    if(wk==='rifle'){box(.1,.5,.13,'#8a5a32',0,-.3,-.02);box(.07,.9,.08,'#1c1e23',0,-1.0,.01);box(.05,.32,.05,'#111216',0,-1.6,.01);box(.09,.36,.1,'#0c0d10',0,-.82,.12);box(.11,.05,.12,'#0c0d10',0,-.66,.12);box(.11,.05,.12,'#0c0d10',0,-.98,.12);box(.06,.14,.12,'#1c1e23',0,-.72,-.11)}
    if(wk==='gun'||wk==='fire'){box(.075,.3,.09,'#2a2830',0,-.72,0);box(.06,.08,.15,'#3a3640',0,-.6,-.09);if(wk==='fire'){box(.18,.18,.18,'#ffd24a',0,-.98,0);box(.09,.09,.09,'#fff6c8',0,-.98,0)}}}),
    man=M.g,{body,legs,arms}=M;
   const rig=rigModel(man);rig.mesh.material.userData.noCut=1;rig.mesh.userData.noCut=1;rig.mesh.castShadow=true;
   // the rig's matrix uniform drives the outline shell too
   const {U,pre}=rig;
   const om=toon({color:'#1b1622',side:THREE.BackSide});om.userData.noCut=1;
   om.onBeforeCompile=s=>{s.uniforms.uPart=U;s.vertexShader=pre+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=(rigM()*vec4(objectNormal,0.)).xyz;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(rigM()*vec4(transformed,1.)).xyz+normalize(objectNormal)*.013;')};
   om.customProgramCacheKey=()=>'pl3dOutline'+rig.max;
   const ol=new THREE.Mesh(rig.mesh.geometry,om);ol.frustumCulled=false;ol.userData.noCut=1;
   const g=new THREE.Group();g.add(rig.mesh,ol);g.visible=false;player.add(g);return {man,body,legs,arms,rig,g,fig:M}};
  for(const k of ['none','knife','gun','fire','kite','rifle'])PL3D.v[k]=make(k);
 },
 update(){
  if(PL3D.ok===null){try{PL3D.build();PL3D.ok=true}catch(e){console.warn('player3d',e);PL3D.ok=false}}
  if(!PL3D.ok)return false;pSprite.visible=false;if(PRAG.on&&PRAG.pose())return true;
  const cuf=CRIME.state==='arrested'&&pAnim.pose!=='zap';
  const sw=pAnim.pose==='swim',kt=pAnim.pose==='kite',bt=pAnim.pose==='boat',ko=FIGHT.downT>0&&pAnim.pose!=='zap'&&!cuf,w=FIGHT.w,atk=pAnim.atk>0?1-pAnim.atk/.3:-1;
  const key=kt?'kite':ko?'none':w===2?'knife':w===3?(typeof ARMS!=='undefined'&&ARMS.cur==='sniper'&&PL3D.v.rifle?'rifle':FIGHT.flash>0||pAnim.pose==='horse'&&pAnim.atk>.21?'fire':'gun'):'none',M=PL3D.v[key];
  if(PL3D.cur!==M){if(PL3D.cur)PL3D.cur.g.visible=false;M.g.visible=true;PL3D.cur=M}
  const {man,body,legs,arms}=M,run=!!K.shift,ph=bob,s=Math.sin(ph);
  for(const l of [...legs,...arms])l.rotation.set(0,0,0);for(const l of legs)l.knee.rotation.set(0,0,0);for(const a of arms)a.elbow.rotation.set(0,0,0);body.rotation.set(0,0,0);body.position.set(0,0,0);man.rotation.set(0,pAnim.head||0,0);man.position.set(0,0,0);
  /* standing about or strolling with empty hands he is himself (FIG adds the idling); anything else holds the pose given here */
  M.fig.asleep=ko;M.fig.still=cuf||ko||pAnim.pose==='zap';M.fig.busy=!!(pAnim.pose||w||atk>=0||pAnim.pat||pAnim.pick||pAnim.guard>t||(typeof SNIPE!=='undefined'&&SNIPE.on));
  SPR.blob.visible=!sw&&!ko&&!bt&&pAnim.pose!=='horse'&&pAnim.pose!=='wbike';
  if(pAnim.pose==='zap'&&typeof zapPose==='function')zapPose(body,legs,arms,man);else if(cuf)PL3D.cuffPose(body,legs,arms);else if(ko){body.rotation.x=-Math.PI/2;body.position.set(0,.13,.95);arms[0].rotation.z=-1.25;arms[1].rotation.z=1.1;legs[0].rotation.z=-.18;legs[1].rotation.z=.12}
  else if(sw){if(pAnim.walk){body.rotation.x=Math.PI/2;body.position.set(0,0,-.95);const a=-Math.PI+(t*3%4)*Math.PI/2*1;arms[0].rotation.x=a;arms[1].rotation.x=a+Math.PI;legs[0].rotation.x=Math.sin(t*9)*.25;legs[1].rotation.x=-legs[0].rotation.x}
   else{const k=(Math.sin(t*3.2)+1)/2;body.position.y=-1.25;arms[0].rotation.z=-(1.15+k*.3);arms[1].rotation.z=1.15+k*.3;arms[0].rotation.x=arms[1].rotation.x=-.35;legs[0].rotation.x=-.2+k*.55;legs[1].rotation.x=.35-k*.55}}
  else if(typeof SNIPE!=='undefined'&&SNIPE.on){body.rotation.x=Math.PI/2;body.position.set(0,.18,-.85);arms[0].rotation.set(-2.95,0,.12);arms[1].rotation.set(-2.75,0,-.25);legs[0].rotation.z=-.1;legs[1].rotation.z=.1}
  else if(kt){const k=pAnim.walk?1:0;body.rotation.x=-(.3+k*.14);arms[0].rotation.x=arms[1].rotation.x=-1.15-k*.1;legs[0].rotation.x=-.35;legs[1].rotation.x=.3}
  else if(pAnim.pose==='horse'||pAnim.pose==='skate')ridePose(body,legs,arms,man);
  else if(pAnim.pose==='wbike'){const q=pAnim.pedal||0;body.position.y=-.42;body.rotation.x=.12;for(const i of [0,1]){const a=q+i*Math.PI;legs[i].rotation.x=-1.2+Math.sin(a)*.3;legs[i].knee.rotation.x=1.05-Math.cos(a)*.25-Math.sin(a)*.2}arms[0].rotation.x=arms[1].rotation.x=-1.3;arms[0].rotation.z=.12;arms[1].rotation.z=-.12}
  else if(bt){body.position.y=-.42;legs[0].rotation.x=legs[1].rotation.x=-1.45;arms[0].rotation.x=arms[1].rotation.x=-.75;arms[0].rotation.z=.15;arms[1].rotation.z=-.15}
  else{
   if(pAnim.walk){const r=run?1:0;legs[0].rotation.x=s*.6*(1+.45*r);legs[1].rotation.x=-legs[0].rotation.x;arms[0].rotation.x=-s*.55*(1+.7*r);arms[1].rotation.x=-arms[0].rotation.x;
    body.position.y=Math.abs(Math.cos(ph))*.05*(1+r);body.rotation.y=s*.08;body.rotation.x=.16*r}
   if(atk>=0){legs[0].rotation.x=-.3;legs[1].rotation.x=.25}
   const pk=atk>=0?Math.sin(Math.min(1,atk)*Math.PI):0;
   /* fists: a boxer's punch. Both fists come up to the chin, the hips turn, the striking arm snaps straight out at head height
      and comes back; it alternates jab and cross, with a step in on the front foot */
   if(w===0&&atk>=0){if(!PL3D.pd){PL3D.pd=1;PL3D.ps=PL3D.ps?0:1}
    const L=PL3D.ps,hi=L?0:1,lo=L?1:0,sg=L?1:-1,a=Math.min(1,atk),ext=a<.18?-.25*a/.18:a<.45?-.25+1.25*(a-.18)/.27:1-(a-.45)/.55,e=Math.max(0,ext),pull=Math.max(0,-ext);
    const ih=hi===0?1:-1,il=-ih;arms[hi].rotation.set(-.62-.95*e+.45*pull,0,ih*(.12-.10*e));arms[hi].elbow.rotation.x=-1.95*(1-e)-.05;arms[lo].rotation.set(-.62,0,il*.14);arms[lo].elbow.rotation.x=-2.0;
    body.rotation.y=sg*(-.15*pull+.5*e);body.rotation.x=.1+.08*e;body.position.z=.14*e;body.position.y=-.06;
    legs[hi].rotation.x=.18;legs[lo].rotation.x=-.32-.15*e}
   else if(w===0&&atk<0)PL3D.pd=0;
   if(w===1){arms[0].rotation.x=arms[1].rotation.x=-.62;arms[0].rotation.z=.12;arms[1].rotation.z=-.12;arms[0].elbow.rotation.x=arms[1].elbow.rotation.x=-1.7;if(pAnim.walk){arms[0].rotation.x+=s*.12;arms[1].rotation.x-=s*.12}
    if(atk>=0){arms[0].rotation.x=-.62-.95*pk;arms[0].rotation.z=.12-.1*pk;arms[0].elbow.rotation.x=-1.7*(1-pk);body.rotation.y=.35-.77*Math.min(1,atk*1.5);body.position.z=.08*pk}}
   if(w===2){arms[0].rotation.x=pAnim.walk?-.45+s*.15:-.45;if(atk>=0){arms[0].rotation.x=atk<.4?-.45-2.3*atk/.4:-2.75+2.05*(atk-.4)/.6;body.rotation.x=.18*pk;body.rotation.y=.25-.47*atk}}
   if(w===3&&key==='rifle'){/* the rifle in both hands: carried across the chest walking, up at the shoulder standing or firing */
    if(pAnim.walk&&atk<0){arms[0].rotation.set(-.95+s*.06,0,.25);arms[1].rotation.set(-1.05,0,-.55)}else{arms[0].rotation.set(FIGHT.flash>0?-1.62:-1.5,0,.05);arms[1].rotation.set(-1.3,0,-.5);body.rotation.y=.1}}
   else if(w===3){if(pAnim.walk&&atk<0)arms[0].rotation.x=-.3+s*.1;else{arms[0].rotation.x=FIGHT.flash>0?-1.7:-1.5;arms[1].rotation.x=-1.25;arms[1].rotation.z=-.45;body.rotation.y=.12}}
   PL3D.robPose(body,legs,arms);
  }
  M.rig.pose();PL3D.cuffShow(M,cuf);return true},
 /* robPose: bent at the waist with a hand in their pocket (or down to a sunbather's bag); then, if they noticed, both forearms up in front of the face */
 robPose(body,legs,arms){const Q=pAnim.pat;
  if(Q){if(t>=Q.t0+Q.dur||pAnim.walk)pAnim.pat=null;else{const u=(t-Q.t0)/Q.dur,k=Math.min(1,u*6,(1-u)*6),tap=u>.22&&u<.9?Math.sin((u-.22)*Q.dur*17):0;
   /* knees bent, feet where they were, down to the dog's back */
   const a=.8*k,hy=.92-.22*k;body.rotation.x=a;body.position.y=hy-.92*Math.cos(a);body.position.z=-.92*Math.sin(a)-.10*k;FIG.stand(PL3D.cur.fig,0,-.11,.012,.05*k);FIG.stand(PL3D.cur.fig,1,.11,.012,-.08*k);
   arms[0].rotation.set((-1.1+.2*tap)*k,0,.08*k);arms[1].rotation.set(-.95*k,0,.12*k);arms[1].elbow.rotation.x=-.7*k;return}}
  const P=pAnim.pick;
  if(P&&t<P.t0+P.dur){
   /* down on one knee, as if to tie a shoelace: front foot planted, back knee on the ground, back nearly straight. One hand rests
      on the front knee; the other slips slowly into the pocket (or the bag on the sand) with a small careful wiggle, comes out,
      and only then does he get up. Walking off cuts it short: he rises at once */
   const e=t-P.t0;if(pAnim.walk&&e>.2&&!P.cut){P.cut=1;P.dur=Math.min(P.dur,e+.22)}
   const D=P.dur,dn=Math.min(.34,D*.3),up=Math.min(.3,D*.25),k0=Math.max(0,Math.min(1,e/dn,(D-e)/up)),k=k0*k0*(3-2*k0),
    r0=Math.max(0,Math.min(1,(e-dn*.85)/.3,(D-up-e)/.22)),rc=r0*r0*(3-2*r0),wg=Math.sin(t*14)*.05*rc,lean=(P.low?.24:.1)*k;
   body.rotation.x=lean;body.rotation.y=-.28*k;body.position.y=(.485-.92*Math.cos(lean))*k;body.position.z=.03*k;   /* hips down to kneeling height */
   legs[0].rotation.x=-1.5*k-lean;if(legs[0].knee)legs[0].knee.rotation.x=1.05*k;   /* front leg: thigh level, shin down to the planted foot */
   legs[1].rotation.x=.05*k-lean;if(legs[1].knee)legs[1].knee.rotation.x=1.7*k;     /* back leg: knee on the ground, shin back, toes tucked */
   arms[0].rotation.set(-.42*k-lean,0,.12*k);                                       /* hand on the front knee */
   const rest=-.35,reach=P.low?-.78:-1.5;arms[1].rotation.set((rest+(reach-rest)*rc)*k-lean+wg,0,(-.12-.1*rc)*k);return}
  if(pAnim.guard>t){const r=pAnim.guard-t,e=Math.min(1,(1.1-Math.min(1.1,r))*7,r*5),sh=Math.sin(t*31)*.05*e;
   const F=PL3D.cur.fig;FIG.reach(F,0,.05,1.64+sh*.4,.26,-.7,-1,.3,e);FIG.reach(F,1,-.05,1.57-sh*.4,.30,.7,-1,.3,e);body.rotation.x=-.12*e;body.position.z=-.04*e;
   legs[0].rotation.x=-.18*e;legs[1].rotation.x=.22*e}},
 /* cuffPose: hands cuffed behind the back. Easy arrest: stands head down. Hard arrest: held a moment, then pitched face down onto the ground */
 cuffPose(body,legs,arms){const T=CRIME.stT||0;
  arms[0].rotation.set(.5,0,.35);arms[1].rotation.set(.5,0,-.35);
  if(!CRIME.hard){body.rotation.x=.08;legs[0].rotation.x=.04;legs[1].rotation.x=-.04;return}
  const u=Math.min(1,Math.max(0,(T-.45)/.55)),k=u*u*(3-2*u),bump=T>1&&T<1.25?Math.sin((T-1)/.25*Math.PI)*.05:0;
  body.rotation.x=k*Math.PI/2;body.position.y=.17*k+bump;legs[0].rotation.x=legs[1].rotation.x=0;
  if(k>=1){const hit=Math.max(0,Math.sin(T*9))**8;body.position.y+=hit*.03;legs[0].rotation.x=-.25*hit;legs[1].rotation.x=-.1-.2*hit}},
 /* the handcuffs: two steel rings at the wrists and the chain between, carried on the body so they never drop to the ground */
 cuffShow(M,on){let C=PL3D.cuffs;if(!C){if(!on)return;C=PL3D.cuffs=new THREE.Group();C.matrixAutoUpdate=false;const st=toon({color:'#c9ced6'});
   for(const x of [-.075,.075]){const r=new THREE.Mesh(new THREE.TorusGeometry(.058,.018,6,14),st);r.position.set(x,0,0);r.rotation.x=Math.PI/2+.5;C.add(r)}
   const ch=new THREE.Mesh(B(.1,.022,.022),toon({color:'#9aa1ab'}));C.add(ch);player.add(C);PL3D.cOff=new THREE.Matrix4().makeTranslation(0,.93,-.27)}
  C.visible=!!on;if(!on)return;M.man.updateMatrixWorld(true);C.matrix.multiplyMatrices(M.body.matrixWorld,PL3D.cOff)}
};
//@@ 1460 SPR, bakeSpriteSheet, player, SPR.sheet, SPR.tex, SPR.tex.magFilter, SPR.tex.generateMipmaps, …

// ---------- player: a 2.5D pixel sprite ----------
// An original beach tourist (straw hat, sunglasses, teal flower shirt, khaki shorts, sandals) is built once as a
// small 3D model, rendered at low resolution from 8 directions in a 7-frame walk (frame 0 stands still),
// outlined pixel by pixel into a sprite sheet, and then drawn in the world as a flat sprite that picks
// the row for the angle you see it from and the column for the step it is on.
const SPR={FW:64,FH:60,COLS:48,ROWS:PEOPLE_DIRS,H:2.3};   // 4 weapons x 10 frames, then 4 crawl, 2 treading water, 2 kitesurfing; ROWS viewing angles (3072 x 3840 px). 64 px wide: the knife stab, the aimed pistol and its flash, the crawl and the kite lean reach up to 1.17 m from the middle
function bakeSpriteSheet(){
 const {FW,FH,COLS,ROWS,H}=SPR,W=H*FW/FH;
 const sc=new THREE.Scene();sc.add(new THREE.AmbientLight('#8a7fc8',0.7));
 const key=new THREE.DirectionalLight('#fff1dc',0.85);key.position.set(-2,3,4);sc.add(key);
 const mat=c=>toon({color:c});
 const SKIN='#c98b5e',SHIRT='#2fa39a',KHAKI='#c8b07a';
 const box=(w,h,d,c,x,y,z,parent)=>{const m=new THREE.Mesh(B(w,h,d),mat(c));m.position.set(x,y,z);parent.add(m);return m};
 // one model per weapon (the figure faces +z, so his right hand is arms[0], at -x)
 const build=wk=>{const man=new THREE.Group(),body=new THREE.Group();man.add(body);
 // torso and head
 box(.4,.13,.23,KHAKI,0,.93,0,body);
 box(.42,.52,.24,SHIRT,0,1.2,0,body);
 for(const [x,y] of [[-.12,1.32],[.1,1.12],[-.05,1.02],[.13,1.38],[-.15,1.1]]){box(.07,.07,.01,'#f6d34a',x,y,.125,body);box(.07,.07,.01,'#f6d34a',-x,y+.04,-.125,body)}
 box(.16,.06,.01,'#f4efe4',0,1.43,.125,body);   // open collar
 box(.12,.08,.12,SKIN,0,1.49,0,body);
 box(.26,.28,.26,SKIN,0,1.66,0,body);
 box(.05,.06,.05,SKIN,0,1.63,.15,body);          // nose: shows which way he faces
 box(.25,.06,.03,'#15131a',0,1.69,.135,body);    // sunglasses
 box(.27,.13,.05,'#3b2a20',0,1.71,-.12,body);    // hair at the back
 const crown=new THREE.Mesh(CY(.15,.17,.15,10),mat('#e3c27a'));crown.position.set(0,1.88,0);body.add(crown);
 const band=new THREE.Mesh(CY(.172,.172,.045,10),mat('#c8322b'));band.position.set(0,1.83,0);body.add(band);
 const brim=new THREE.Mesh(CY(.32,.32,.03,14),mat('#d8b56a'));brim.position.set(0,1.81,0);body.add(brim);
 // limbs swing from the hips and shoulders
 const limb=(x,y)=>{const g=new THREE.Group();g.position.set(x,y,0);body.add(g);return g};
 const legs=[-.1,.1].map(x=>{const g=limb(x,.92);box(.17,.36,.19,KHAKI,0,-.17,0,g);box(.12,.42,.12,SKIN,0,-.55,0,g);box(.13,.05,.27,'#5a3a24',0,-.78,.04,g);return g});
 const arms=[-.27,.27].map(x=>{const g=limb(x,1.42);box(.14,.2,.16,SHIRT,0,-.08,0,g);box(.1,.38,.11,SKIN,0,-.36,0,g);box(.1,.1,.11,'#b87a50',0,-.58,0,g);return g});
  const hand=arms[0];
  if(wk==='knife'){box(.05,.1,.05,'#3b2a20',0,-.66,0,hand);box(.03,.28,.08,'#dfe4ea',0,-.85,0,hand)}
  if(wk==='kite')box(.62,.045,.045,'#2a2830',.27,-.6,0,hand);   // the control bar, held in both hands
  if(wk==='gun'||wk==='fire'){box(.075,.3,.09,'#2a2830',0,-.72,0,hand);box(.06,.08,.15,'#3a3640',0,-.6,-.09,hand);if(wk==='fire'){box(.18,.18,.18,'#ffd24a',0,-.98,0,hand);box(.09,.09,.09,'#fff6c8',0,-.98,0,hand)}}
  const rig=rigModel(man);sc.add(rig.mesh);rig.mesh.visible=false;return {man,body,legs,arms,rig}};
 const M={none:build('none'),knife:build('knife'),gun:build('gun'),fire:build('fire'),kite:build('kite')};
 const cam=new THREE.OrthographicCamera(-W/2,W/2,H,0,0.1,20);
 const EL=0.42;cam.position.set(0,Math.sin(EL)*8+H*.42,Math.cos(EL)*8);cam.lookAt(0,H*.42,0);
 cam.top=H*.58;cam.bottom=-H*.42;cam.updateProjectionMatrix();
 // columns: weapon*10 + frame (0 stand, 1-6 walk, 7-9 attack); rows: viewing angle
 const out=bakeCells(COLS,ROWS,FW,FH,(col,row)=>{
  if(col>=40){const f=col-40,m=f>=6?M.kite:M.none;for(const k in M)M[k].rig.mesh.visible=false;m.rig.mesh.visible=true;
   const {man,body,legs,arms}=m;man.rotation.y=row*Math.PI*2/ROWS;
   for(const l of [...legs,...arms])l.rotation.set(0,0,0);body.rotation.set(0,0,0);body.position.set(0,0,0);
   if(f<4){   // front crawl, face down, head first; drawn .75 m up here and lowered by that much in the game
    body.rotation.x=Math.PI/2;body.position.set(0,.75,-.95);const a=-Math.PI+f*Math.PI/2;arms[0].rotation.x=a;arms[1].rotation.x=a+Math.PI;
    legs[0].rotation.x=f%2?.25:-.25;legs[1].rotation.x=-legs[0].rotation.x}
   else if(f<6){const k=f-4;   // treading water, lowered 1.25 m in the game so only head and shoulders show
    arms[0].rotation.z=-(1.15+k*.3);arms[1].rotation.z=1.15+k*.3;arms[0].rotation.x=arms[1].rotation.x=-.35;legs[0].rotation.x=k?.35:-.2;legs[1].rotation.x=k?-.2:.35}
   else{const k=f-6;   // kitesurfing: leaning back against the pull, both hands on the bar
    body.rotation.x=-(.3+k*.14);arms[0].rotation.x=arms[1].rotation.x=-1.15-k*.1;legs[0].rotation.x=-.35;legs[1].rotation.x=.3}
   m.rig.pose();return [sc,cam]}
  const wi=Math.floor(col/10),f=col%10,wk=['none','fist','knife','gun'][wi],m=wk==='gun'&&f===8?M.fire:wk==='fist'?M.none:M[wk];
  for(const k in M)M[k].rig.mesh.visible=false;m.rig.mesh.visible=true;
  const {man,body,legs,arms}=m;man.rotation.y=row*Math.PI*2/ROWS;
  for(const l of [...legs,...arms])l.rotation.set(0,0,0);body.rotation.set(0,0,0);body.position.set(0,0,0);
  const walk=f>=1&&f<=6,atk=f>=7,ph=(f-.5)/6*Math.PI*2;
  if(walk){legs[0].rotation.x=Math.sin(ph)*.6;legs[1].rotation.x=-legs[0].rotation.x;arms[0].rotation.x=-Math.sin(ph)*.55;arms[1].rotation.x=-arms[0].rotation.x;body.position.y=Math.abs(Math.cos(ph))*.05;body.rotation.y=Math.sin(ph)*.08}
  if(atk){legs[0].rotation.x=-.3;legs[1].rotation.x=.25}
  if(wk==='fist'){arms[0].rotation.x=arms[1].rotation.x=-1.15;arms[0].rotation.z=.3;arms[1].rotation.z=-.3;
   if(walk){arms[0].rotation.x+=Math.sin(ph)*.12;arms[1].rotation.x-=Math.sin(ph)*.12}
   if(f===7){arms[0].rotation.x=-.85;body.rotation.y=.35}if(f===8){arms[0].rotation.x=-1.62;arms[0].rotation.z=.05;body.rotation.y=-.42;body.position.z=.08}if(f===9){arms[0].rotation.x=-1.3;body.rotation.y=-.15}}
  if(wk==='knife'){if(walk)arms[0].rotation.x=-.45+Math.sin(ph)*.15;else if(!atk)arms[0].rotation.x=-.45;
   if(f===7){arms[0].rotation.x=-2.75;body.rotation.y=.25}if(f===8){arms[0].rotation.x=-1.25;body.rotation.x=.18;body.rotation.y=-.22}if(f===9){arms[0].rotation.x=-.7;body.rotation.x=.08}}
  if(wk==='gun'){if(walk)arms[0].rotation.x=-.3+Math.sin(ph)*.1;else{arms[0].rotation.x=f===8?-1.7:-1.5;arms[1].rotation.x=-1.25;arms[1].rotation.z=-.45;body.rotation.y=.12}}
  m.rig.pose();return [sc,cam]});
 disposeScene(sc);out.tex.dispose();
 return out.canvas;
}
const player=new THREE.Group();
// the baked sprite sheet is only the fallback for when the 3D player model cannot be built: bake it on first use
SPR.sheet=null;SPR.tex=new THREE.CanvasTexture(document.createElement('canvas'));SPR.tex.magFilter=SPR.tex.minFilter=THREE.NearestFilter;SPR.tex.generateMipmaps=false;
SPR.tex.repeat.set(1/SPR.COLS,1/SPR.ROWS);
const pSprite=new THREE.Sprite(new THREE.SpriteMaterial({map:SPR.tex,alphaTest:.5}));
pSprite.scale.set(SPR.H*SPR.FW/SPR.FH,SPR.H,1);pSprite.center.set(.5,0.02);
player.add(pSprite);
// sprites cast no shadow, so a soft blob sits under his feet
{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),gr=x.createRadialGradient(16,16,2,16,16,16);gr.addColorStop(0,'rgba(20,14,30,.55)');gr.addColorStop(1,'rgba(20,14,30,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.05;player.add(m);SPR.blob=m}
const pAnim={head:0,walk:false};
function updateSprite(){if(PL3D.update())return;
 if(!SPR.sheet){SPR.sheet=bakeSpriteSheet();SPR.tex.image=SPR.sheet;SPR.tex.needsUpdate=true}
 const row=((Math.round((pAnim.head-az)/(Math.PI*2/SPR.ROWS))%SPR.ROWS)+SPR.ROWS)%SPR.ROWS;
 const sw=pAnim.pose==='swim',kt=pAnim.pose==='kite';
 const col=sw?(pAnim.walk?40+Math.floor(t*3)%4:44+Math.floor(t*1.6)%2):kt?46+(pAnim.walk?1:0):
  FIGHT.w*10+(pAnim.atk>0?(FIGHT.w===3?[8,7,9]:[7,8,9])[Math.min(2,Math.floor((1-pAnim.atk/.3)*3))]:pAnim.walk?1+Math.floor(((bob/(Math.PI*2))%1)*6):0);
 // knocked out: the sprite turns about its feet, so it is lifted by half a body width (or the ground hides the lower
 // half of the figure lengthwise), and it shows the plain standing frame, not a frozen stride or a raised pistol
 const ko=FIGHT.downT>0;
 pSprite.position.y=ko?.35:sw?(pAnim.walk?-.75:-1.25):0;SPR.blob.visible=!sw&&!ko;
 pSprite.material.rotation=ko?Math.PI/2:0;
 SPR.tex.offset.set((ko?0:col)/SPR.COLS,1-(row+1)/SPR.ROWS);
}
player.position.set(TX-27,0,TZ-STRIP_W/2-6);
let where='island';
scene.add(player);
//@@ 1630 PLAYER_LOOK
const PLAYER_LOOK={skin:'#e0a77c',top:'#2fa3a8',topKind:'shirt',bottom:'#d8c39a',bottomKind:'shorts',hair:'#3a2a1c',hat:'straw'};
