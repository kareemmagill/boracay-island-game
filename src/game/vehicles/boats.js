// Swimming, the swell and foam, boats you can take, boats that ram each other, beached dinghies and fuel.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0200 bangka, M.bangkas, paraw, M.paraws
// bangka: white outrigger boat with bamboo floats and a canopy
const bangka=(stripe,roof,len)=>{const L=len,h=[];
 h.push([B(L*.78,.9,1.4),WHITE,[0,.35,0]],[B(L*.16,.75,1),WHITE,[L*.46,.6,0],[0,0,.32]],[B(L*.12,.7,.95),WHITE,[-L*.44,.55,0],[0,0,-.28]],[B(L*.8,.2,1.42),stripe,[0,.62,0]],
  [CY(.13,.13,L*.95,6),'#d9c27a',[0,.18,3.1],[0,0,Math.PI/2]],[CY(.13,.13,L*.95,6),'#d9c27a',[0,.18,-3.1],[0,0,Math.PI/2]]);
 for(const x of [-L*.28,0,L*.28])h.push([B(.16,.16,6.6),'#6b4b2e',[x,1,0]]);
 if(roof){for(const x of [-L*.2,L*.2])for(const z of [-.6,.6])h.push([CY(.05,.05,1.5),'#ddd',[x,1.55,z]]);h.push([B(L*.5,.08,1.6),roof,[0,2.3,0]])}
 return kit(h)};
M.bangkas=[bangka('#2f7fd1','#2f7fd1',12),bangka('#e8372c','#f6d34a',11),bangka('#3aa655',null,9),bangka('#f2a51c','#ffffff',13)];
// paraw: narrow sailing outrigger with a striped sail
const paraw=cols=>{const h=[[B(7,.55,.7),WHITE,[0,.25,0]],[B(1,.45,.5),WHITE,[3.6,.4,0],[0,0,.35]],[CY(.1,.1,8,6),'#d9c27a',[0,.12,2.4],[0,0,Math.PI/2]],[CY(.1,.1,8,6),'#d9c27a',[0,.12,-2.4],[0,0,Math.PI/2]],
  [B(.12,.12,5),'#6b4b2e',[1.2,.6,0]],[B(.12,.12,5),'#6b4b2e',[-1.4,.6,0]],[CY(.06,.08,7),'#7b5a3a',[1,3.8,0]]];
 cols.forEach((c,i)=>{const sh=new THREE.Shape();const y0=1.2+i*1.9,y1=y0+1.9,w0=3.4-i*.8,w1=3.4-(i+1)*.8;sh.moveTo(1-w0*.5,y0);sh.lineTo(1+w0*.5,y0);sh.lineTo(1+w1*.5,y1);sh.lineTo(1-w1*.5,y1);
  h.push([new THREE.ShapeGeometry(sh),c,[0,0,.08]])});
 return kit(h)};
M.paraws=[paraw(['#e8372c','#f6d34a','#2f7fd1']),paraw(['#ffffff','#e8372c','#ffffff']),paraw(['#3aa655','#f6d34a','#e8372c'])];
//@@ 0680 BOAT, SEA, seaDepth, seaPB, seaWave, seaDim, SEA_BD, SEA_PD, SEA_PS, SEA_FLAG, SEA_DIVER, _so, …
// ---------- the sea: swimming, road vehicles that drown, and boats you can take over ----------
// One steady trade wind from the east-northeast (the Amihan) drives the paraws and the swell. BOAT.wind: {x,z} is the unit
// direction the air moves towards, speed in m/s. If the kites define KITE.wind, the boats follow that one (read every frame).
const BOAT={wind:{x:-Math.sin(1.178),z:Math.cos(1.178),speed:9},W:{x:-Math.sin(1.178),z:Math.cos(1.178),s:9},free:[],piers:[]};
const SEA={sw:false,sh:0,sv:0,rip:0,cd:0,cs:0,wrecks:[],divers:[],boat:null,nb:{o:null,src:''}};
// water depth in real metres (the seabed is drawn at half of it); 0 on land, on roads and jetties built out over the water, and on the test track
const seaDepth=(x,z)=>ISL.ready&&!inTrack(x,z)&&roadTop(x,z)<-50?-islandElev(x,z):0;
// the player (only) may go into water of any depth: buildings, vehicles and the map edge still stop him
function seaPB(x,z){if(inTrack(x,z)||!ISL.ready)return blocked(x,z);return Math.abs(x)>ISL.SX/2-50||Math.abs(z)>ISL.SY/2-50||!!pushOutB(x,z,.5)}
// the swell, running with the wind: three small sines at deep-water speeds (metres; the sea plane itself stays flat)
function seaWave(x,z){const W=BOAT.W,a=x*W.x+z*W.z,b=x*W.z-z*W.x;return .1*Math.sin(.21*a-1.43*t)+.055*Math.sin(.36*(.8*a+.6*b)-1.88*t+1.3)+.03*Math.sin(.62*(.6*a-.8*b)-2.46*t+4.1)}
// boat sizes from the shared models (they face +x, floats on outriggers at +-z): half length hl, centre cx, float offset out,
// hull half-width hw, footprint = 3 circles of radius rr along the keel (q apart), deck and rest heights, helm, draft dr, drags
function seaDim(g,k){g.computeBoundingBox();const b=g.boundingBox,hl=(b.max.x-b.min.x)/2,rr=k?2:2.6;
 return {k,hl,cx:(b.max.x+b.min.x)/2,out:b.max.z-.15,hw:k?.38:.72,rr,q:Math.max(0,hl-rr),deck:k?.53:.8,ry:k?-.1:-.15,bot:k?-.03:-.1,helm:-hl+(k?1:1.7),dr:k?.4:.5,cf:k?.022:.09,cr:k?.09:.06,lf:k?.05:.2,ls:k?3:1.5,kr:k?.14:.05,I:hl*hl/3}}
const SEA_BD=M.bangkas.map(g=>seaDim(g,0)),SEA_PD=seaDim(M.paraws[0],1);
// a free paraw's sail swings on its mast: split each model into hull and sail (the sail is its last three quads, 18 vertices)
const SEA_PS=M.paraws.map(g=>{const n=g.attributes.position.count,sub=(a,b)=>{const o=new THREE.BufferGeometry();for(const k of ['position','normal','color'])o.setAttribute(k,new THREE.Float32BufferAttribute(g.attributes[k].array.slice(a*3,b*3),3));return o};
 const sail=sub(n-18,n);sail.translate(-1,0,0);return {hull:sub(0,n-18),sail}});
const SEA_FLAG=kit([[B(.9,.2,.03),'#e8372c',[.45,0,0]]]);   // masthead pennant, streams downwind
const SEA_DIVER=kit([[ICO(.14),'#c98b5e',[0,.1,.2]],[B(.22,.1,.18),'#3b2a20',[0,.19,.15]],[B(.46,.12,.24),'#e8372c',[0,0,0]],[B(.1,.07,.55),'#c98b5e',[.28,.02,.15]],[B(.1,.07,.55),'#c98b5e',[-.28,.02,-.12]]]);
const _so=new THREE.Object3D();_so.rotation.order='YZX';const SEA_M0=new THREE.Matrix4().makeScale(0,0,0);
// foam discs, rings and spray drops: one instanced mesh each, used as a ring buffer; particles shrink away instead of fading
function seaPool(geo,n,col,op){const m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false}),n),a=m.instanceMatrix.array;
 a.fill(0);for(let i=0;i<n;i++)a[i*16+15]=1;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.renderOrder=3;m.visible=false;scene.add(m);return {m,n,i:0,on:0,d:new Float32Array(n*10)}}
const SEA_FX={disc:seaPool(new THREE.CircleGeometry(1,8).rotateX(-Math.PI/2),240,'#f2fbff',.8),ring:seaPool(new THREE.RingGeometry(.8,1,14).rotateX(-Math.PI/2),48,'#e8f8ff',.75),drop:seaPool(new THREE.BoxGeometry(.14,.14,.14),120,'#ffffff',.9)};
function seaFx(P,x,y,z,vx,vy,vz,s,gs,life){const o=P.i*10,d=P.d;d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=vx;d[o+4]=vy;d[o+5]=vz;d[o+6]=s;d[o+7]=gs;d[o+8]=0;d[o+9]=life;P.i=(P.i+1)%P.n;P.on=1}
function seaFxStep(P,dt,g){if(!P.on)return;const d=P.d,a=P.m.instanceMatrix.array;let live=0;
 for(let i=0;i<P.n;i++){const o=i*10;if(d[o+9]<=0)continue;const q=i*16;d[o+8]+=dt;
  if(d[o+8]>=d[o+9]||g&&d[o+1]<.04&&d[o+4]<0){d[o+9]=0;a[q]=a[q+5]=a[q+10]=0;continue}
  live++;if(g)d[o+4]-=9.8*dt;else{const k=1-Math.min(1,dt*.9);d[o+3]*=k;d[o+5]*=k}
  d[o]+=d[o+3]*dt;d[o+1]+=d[o+4]*dt;d[o+2]+=d[o+5]*dt;d[o+6]+=d[o+7]*dt;
  const f=d[o+8]/d[o+9],s=d[o+6]*(f>.6?(1-f)*2.5:1);a[q]=a[q+5]=a[q+10]=s;a[q+12]=d[o];a[q+13]=d[o+1];a[q+14]=d[o+2]}
 P.m.instanceMatrix.needsUpdate=true;P.m.visible=live>0;if(!live)P.on=0}
function seaSplash(x,z,n,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,r=Math.random(),v=sp*(.4+r);
  seaFx(SEA_FX.drop,x+Math.cos(a)*r*.6,.15,z+Math.sin(a)*r*.6,Math.cos(a)*v*.6,2+Math.random()*2.5+sp*.5,Math.sin(a)*v*.6,.8+Math.random()*.7,0,2)}
 seaFx(SEA_FX.ring,x,.07,z,0,0,0,.4,2+sp*.4,1.2);seaFx(SEA_FX.disc,x,.06,z,0,0,0,.5,1+sp*.3,1.6)}

// ---- swimming (called from the walking code): hulls push the player aside, ripples round him, the swim pose
function seaFoot(dt,wd,sw,mv){const p=player.position;
 if(sw)pAnim.pose='swim';else if(pAnim.pose==='swim')pAnim.pose=undefined;
 if(where!=='island'||!ISL.ready)return;
 const ex=ISL.SX/2-50.5,ez=ISL.SY/2-50.5;if(Math.abs(p.x)>ex)p.x=Math.sign(p.x)*ex;if(Math.abs(p.z)>ez)p.z=Math.sign(p.z)*ez;   // the map edge, out at sea
 if(wd>.1)seaHull(p,.45);
 if(wd>.2&&(sw||mv)){SEA.rip-=dt;if(SEA.rip<=0){SEA.rip=sw?(mv?.42:1.25):.32;seaFx(SEA_FX.ring,p.x,.07,p.z,0,0,0,sw?.35:.3,sw?1.1:1.3,sw?1.4:1);
   if(sw&&SEA.sv>1)seaFx(SEA_FX.disc,p.x-Math.sin(SEA.sh)*.7,.06,p.z-Math.cos(SEA.sh)*.7,0,0,0,.22,.3,1.2)}
  if(sw&&SEA.sv>2.4&&Math.random()<dt*5)seaFx(SEA_FX.drop,p.x-Math.sin(SEA.sh)*.9,.12,p.z-Math.cos(SEA.sh)*.9,0,1.5+Math.random(),0,.8,0,1)}
 else SEA.rip=0}
// after getting out of something: standing (or wading) on the bottom, or swimming at the surface
function seaLand(){const p=player.position,d=seaDepth(p.x,p.z);SEA.sw=d>1.1;SEA.sv=0;if(SEA.sw){p.y=.05;pAnim.pose='swim'}else{p.y=heightAt(p.x,p.z);if(pAnim.pose==='swim')pAnim.pose=undefined}}
function seaCap(p,r,bx,bz,yaw,D){if(Math.abs(p.x-bx)>D.hl+3||Math.abs(p.z-bz)>D.hl+3)return;const c=Math.cos(yaw),s=Math.sin(yaw),o=capsulePush(p.x,p.z,r,bx+c*D.cx,bz-s*D.cx,yaw,D.hl*1.8,D.hw*2);if(o){p.x+=o[0];p.z+=o[1]}}
function seaHull(p,r){
 for(const b of life.boats)if(!b.taken)seaCap(p,r,b.x,b.z,b.yaw,SEA_BD[b.mi|0]);
 for(const s of life.sails)if(!s.taken&&s.x!=null)seaCap(p,r,s.x,s.z,s.yaw,s.motor?SEA_BD[s.mi|0]:SEA_PD);
 for(const B of BOAT.free)seaCap(p,r,B.x,B.z,B.yaw,B.D)}

// ---- road vehicles in the sea (called from stepCar): boats are solid, spray and foam, and past the floor (sooner on
// a bike) the engine floods. The vehicle stays where it sank as a wreck (a VEH in mode 'wreck' nobody can enter);
// a driver is left inside until he presses E and swims out. Reset brings the car back at the start.
function seaFloodD(T){return T.bike?.62:Math.min(1.1,Math.max(.8,.55+T.wr*1.4))}
function seaCircOut(x,z,r,bx,bz,yaw,D){const lim=D.hl+D.rr+r;if(Math.abs(x-bx)>lim||Math.abs(z-bz)>lim)return null;const c=Math.cos(yaw),s=Math.sin(yaw),m=D.rr+r;
 for(let i=-1;i<=1;i++){const a=D.cx+i*D.q,dx=x-bx-c*a,dz=z-bz+s*a,d=Math.hypot(dx,dz);if(d<m&&d>1e-4)return [dx/d*(m-d),dz/d*(m-d)]}return null}
function seaBoatPush(x,z,r){let o;
 for(const b of life.boats)if(!b.taken&&(o=seaCircOut(x,z,r,b.x,b.z,b.yaw,SEA_BD[b.mi|0])))return o;
 for(const s of life.sails)if(!s.taken&&s.x!=null&&(o=seaCircOut(x,z,r,s.x,s.z,s.yaw,s.motor?SEA_BD[s.mi|0]:SEA_PD)))return o;
 for(const B of BOAT.free)if(o=seaCircOut(x,z,r,B.x,B.z,B.yaw,B.D))return o;
 return null}
function seaCar(dt){
 if(where!=='island'||!ISL.ready)return false;
 const d=seaDepth(car.x,car.z),T=VT[car.type],fx=Math.cos(car.yaw),fz=-Math.sin(car.yaw),lx=-fz,lz=fx,sp=Math.hypot(car.vx,car.vz);
 if(d>.2)for(let f=1;f>-2;f-=2){const q=Math.max(0,T.len/2-T.wid/2)*f,o=seaBoatPush(car.x+fx*q,car.z+fz*q,T.wid/2);
  if(o){car.x+=o[0];car.z+=o[1];const L=Math.hypot(o[0],o[1])||1,vn=(car.vx*o[0]+car.vz*o[1])/L;if(vn<0){car.vx-=1.3*vn*o[0]/L;car.vz-=1.3*vn*o[1]/L}}}
 // spray off the front corners, foam behind, and a big splash on the way in
 if(d>.3&&sp>1.5){SEA.cs-=dt*sp*Math.min(1,d)*3;while(SEA.cs<0){SEA.cs+=1;const sd=Math.random()<.5?-1:1,a=T.len*.45,w=T.wid*.5;
   seaFx(SEA_FX.drop,car.x+fx*a+lx*sd*w,.2,car.z+fz*a+lz*sd*w,car.vx*.5+lx*sd*(1+Math.random()*2),1.5+Math.random()*2.5+sp*.12,car.vz*.5+lz*sd*(1+Math.random()*2),1,0,1.5);
   seaFx(SEA_FX.disc,car.x-fx*a*.8+lx*sd*w,.06,car.z-fz*a*.8+lz*sd*w,lx*sd*.8,0,lz*sd*.8,.4,.6,2.2)}}
 if(SEA.cd<.3&&d>=.3&&sp>4)seaSplash(car.x+fx*T.len*.4,car.z+fz*T.len*.4,Math.min(24,6+sp),.12*sp);
 SEA.cd=d;
 if(d<seaFloodD(T))return false;
 // flooded: swap the car for a wreck in the same pose, which then settles half under, nose down
 const v=addVeh(car.type,car.ci,car.x,car.z,car.yaw,'wreck'),g=v.mesh.geometry;if(!g.boundingBox)g.computeBoundingBox();const top=g.boundingBox.max.y,bot=T.wr*1.4;
 v.wk={vx:car.vx,vz:car.vz,r:(car.yr||0)*.3,y:car.y-T.rideH,p:car.pitch,q:-car.roll,q0:(Math.random()-.5)*.12,wl:bot+(top-bot)*.5,age:0,ph:Math.random()*6.3,bt:0};
 v.wd={cx:0,hl:T.len/2,rr:T.wid/2+.3,q:Math.max(0,T.len/2-T.wid/2-.3)};
 v.mesh.position.set(car.x,v.wk.y,car.z);v.mesh.rotation.set(v.wk.q,car.yaw,v.wk.p);SEA.wrecks.push(v);
 if(SEA.wrecks.length>8)removeVeh(SEA.wrecks.shift());   // the oldest wreck goes once there are too many
 seaSplash(car.x+fx*T.len*.4,car.z+fz*T.len*.4,18,2.5);
 const drv=car.driving;car.driving=false;car.spawned=false;car.root.visible=false;car.vx=car.vz=0;SEA.cd=0;
 if(drv)MODE=seaSunkMode(v);
 if(drv&&typeof STORY!=='undefined'&&STORY.on)setTimeout(()=>{try{if(MODE&&MODE.name==='sunk')MODE.exit(true);die('drown')}catch(e){}},1600);   /* Level 1: a ride in the sea is a drowning, back to your checkpoint (it used to leave you stuck) */
 return true}
function seaSunkMode(v){const T=VT[v.ti];return {name:'sunk',v,focus:new THREE.Vector3(v.x,.05,v.z),yaw:v.yaw,camD:10.5,camH:3.4,speed:null,hint:'',
 step(){this.focus.set(v.x,.05,v.z);this.yaw=v.yaw;player.position.set(v.x,0,v.z);this.hint=usedTouch||APP?'Engine flooded: tap GET OUT':'Engine flooded: press E to get out'},
 exit(force){MODE=null;player.visible=true;pAnim.pose=undefined;if(force)return;
  // out of the driver's door (the other side if that is blocked), into the water beside the wreck
  const lx=Math.sin(v.yaw),lz=Math.cos(v.yaw),o=T.wid/2+.8;let x=v.x-lx*o,z=v.z-lz*o;if(seaPB(x,z)){x=v.x+lx*o;z=v.z+lz*o}
  player.position.set(x,0,z);seaLand();seaSplash(x,z,10,1.5);pAnim.head=SEA.sh=Math.atan2(x-v.x,z-v.z)}}}

// ---- boats: the instanced ones ride the swell (called from stepLife); taking one swaps it for a free boat
function seaPose(im,j,x,z,yaw,D,heel,nr){let y=0,p=0,q=heel;
 if(nr){const c=Math.cos(yaw),s=Math.sin(yaw),a=D.hl*.8,b=D.out,hB=seaWave(x+c*(D.cx+a),z-s*(D.cx+a)),hS=seaWave(x+c*(D.cx-a),z-s*(D.cx-a)),hP=seaWave(x-s*b,z-c*b),hR=seaWave(x+s*b,z+c*b);
  y=(hB+hS+hP+hR)*.25;p=(hB-hS)/(2*a)*.8;q-=(hR-hP)/(2*b)*.8}
 _so.position.set(x,D.ry+y,z);_so.rotation.set(q,yaw,p);_so.updateMatrix();im.setMatrixAt(j,_so.matrix)}
function seaWakeAI(s,dt){const v=Math.hypot(s.vx,s.vz);if(v<1)return;s.wk=(s.wk||0)-dt*v*.8;if(s.wk>0)return;s.wk+=1;
 const D=s.motor?SEA_BD[s.mi|0]:SEA_PD,c=Math.cos(s.yaw),sn=Math.sin(s.yaw),a=D.cx-D.hl,j=(Math.random()-.5)*.8;
 seaFx(SEA_FX.disc,s.x+c*a+sn*j,.06,s.z-sn*a+c*j,sn*j*.8,0,c*j*.8,.4+Math.random()*.2,.4,2.6)}
// the nearest boat whose hull is within 3 m (from outside the floats): a moored or sailing instance ('m', 's') or a free boat ('f')
function seaReach(x,z,o,src,bx,bz,yaw,D){const dx=x-bx,dz=z-bz;if(Math.abs(dx)>D.hl+3||Math.abs(dz)>D.hl+3)return;const c=Math.cos(yaw),s=Math.sin(yaw),q=D.hl*.9-D.hw;
 let a=dx*c-dz*s-D.cx;a=Math.max(-q,Math.min(q,a))+D.cx;const d=Math.hypot(dx-c*a,dz+s*a)-D.hw;if(d<SEA.nd){SEA.nd=d;SEA.nb.o=o;SEA.nb.src=src}}
function seaNearBoat(x,z){SEA.nd=3;SEA.nb.o=null;
 for(const b of life.boats)if(!b.taken)seaReach(x,z,b,'m',b.x,b.z,b.yaw,SEA_BD[b.mi|0]);
 for(const s of life.sails)if(!s.taken&&s.x!=null)seaReach(x,z,s,'s',s.x,s.z,s.yaw,s.motor?SEA_BD[s.mi|0]:SEA_PD);
 for(const B of BOAT.free)if(!B.man)seaReach(x,z,B,'f',B.x,B.z,B.yaw,B.D);
 if(!SEA.nb.o&&typeof DG!=='undefined')for(const B of DG.list)if(!B.man&&!B.dead&&Math.hypot(B.x-x,B.z-z)<(B.sy!=null?9:6.5)){SEA.nb.o=B;SEA.nb.src='f';break}   /* dinghy2: a generous reach (9 m for one waiting at the shore) */
 return SEA.nb.o?SEA.nb:null}
function seaHint(){if(where!=='island'||!ISL.ready||car.driving||MODE)return '';const p=player.position,c=seaNearBoat(p.x,p.z);if(!c)return '';
 const pw=c.src==='f'?c.o.k:c.src==='s'&&!c.o.motor?1:0;const fr=c.src==='f'&&c.o.rented;return (usedTouch||APP?'Tap GET IN to ':'Press E to ')+(fr?'take the helm of your ':CRIME.cash<(pw?1500:3000)?'steal the ':'rent the ')+(c.o.lab||(pw?'paraw':'bangka'))+(fr||CRIME.cash<(pw?1500:3000)?' (Heat!)':' (₱'+(pw?'1,500':'3,000')+')')}
function seaUse(){if(where!=='island'||!ISL.ready||car.driving||MODE)return false;const p=player.position,c=seaNearBoat(p.x,p.z);if(!c)return false;
 const fr=c.src==='f'&&(c.o.rented||!c.o.k&&c.o.mi==null||typeof DG!=='undefined'&&DG.list.includes(c.o)),pw=c.src==='f'?c.o.k:c.src==='s'&&!c.o.motor?1:0,pr=pw?1500:3000,arm=!fr&&CRIME.cash<pr;
 if(arm){try{grabHeat('robbery');SFX.P.whistle(p.x,p.z);scare(p.x,p.z,20,6,4)}catch(e){}}else if(!fr){if(CRIME.cash<pr){toast((pw?'Paraw':'Bangka')+' rental: ₱'+pr.toLocaleString()+'. You can\'t afford it',2);return true}addCash(-pr);try{SFX.play&&SFX.play('cash')}catch(e){}}
 seaTake(c.o,c.src);if(SEA.boat)SEA.boat.rented=1;if(arm)toast('No cash, so you shove off without paying. The '+(pw?'paraw':'bangka')+' is yours. Heat up!',2.6);else if(!fr)toast((pw?'Paraw':'Bangka')+' rented, ₱'+pr.toLocaleString()+'. She\'s yours to steer',2.6);return true}
// a free boat: the same model as a mesh of its own (a paraw's sail and pennant turn), simulated by seaSim
function seaBoat(k,mi,x,z,yaw,vx,vz){const D=k?SEA_PD:SEA_BD[mi],g=new THREE.Group(),h=new THREE.Mesh(k?SEA_PS[mi].hull:M.bangkas[mi],kitMat);
 g.rotation.order='YZX';h.castShadow=h.receiveShadow=true;g.add(h);
 const Bt={k,mi,D,g,x,z,yaw,vx,vz,r:0,u:0,thr:0,rud:0,y:0,vy:0,p:0,vp:0,q:0,vq:0,heel:0,th:Math.PI,G:0,trim:0,wk:0,idle:0,hintT:0,man:false};
 if(k){const sl=new THREE.Mesh(SEA_PS[mi].sail,kitMat);sl.position.x=1;sl.castShadow=true;g.add(sl);Bt.sail=sl;const f=new THREE.Mesh(SEA_FLAG,kitMat);f.position.set(1,7.3,0);g.add(f);Bt.flag=f}
 g.position.set(x,D.ry,z);g.rotation.set(0,yaw,0);scene.add(g);BOAT.free.push(Bt);return Bt}
/* the way out to sea from (x,z): the direction whose water gets deepest within 20 m; null if no land is near */
function seaYaw(x,z){let best=null,bd=1e9,land=false;for(let i=0;i<16;i++){const a=i/16*Math.PI*2,dx=Math.cos(a),dz=-Math.sin(a);let s=0;for(const r of[6,12,20,32]){const e=islandElev(x+dx*r,z+dz*r);s+=e;if(e>-2.5)land=true}if(s<bd){bd=s;best=a}}return land?best:null}
function seaTake(o,src){let Bt=o;
 if(src!=='f'){Bt=seaBoat(src==='s'&&!o.motor?1:0,o.mi|0,o.x,o.z,o.yaw,o.vx||0,o.vz||0);o.taken=Bt;o.im.setMatrixAt(o.j,SEA_M0);o.im.instanceMatrix.needsUpdate=true;
  if(src==='s')seaDiver(Bt)}   // the skipper of a moving boat dives off and swims for the beach
 const p=player.position;seaSplash(p.x,p.z,6,1);
 /* boarding a boat that is sitting by the beach: she swings round to point out to sea, no 3-point turn */
 if(Math.hypot(Bt.vx||0,Bt.vz||0)<1){try{const sy=seaYaw(Bt.x,Bt.z);if(sy!=null){Bt.yaw=sy;Bt.r=0;Bt.g.rotation.y=sy}}catch(e){}}
 if(Bt.dg)dgLaunch(Bt);Bt.man=true;Bt.thr=Bt.k&&src==='s'?1:0;Bt.rud=0;Bt.hintT=6;Bt.idle=0;SEA.boat=Bt;SEA.sw=false;
 player.visible=true;pAnim.pose='boat';pAnim.walk=false;
 MODE={name:'boat',B:Bt,focus:new THREE.Vector3(Bt.x,.8,Bt.z),yaw:Bt.yaw,camD:Bt.k?12:14,camH:4.2,speed:0,hint:'',step:seaBoatStep,exit:seaBoatExit}}
function seaBoatStep(dt){const Bt=this.B,D=Bt.D;seaSim(Bt,dt,true);
 const c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw),a=D.helm,y=D.ry+Bt.y+D.deck;
 player.position.set(Bt.x+c*a,y+a*Math.sin(Bt.p),Bt.z-s*a);player.visible=true;pAnim.pose='boat';pAnim.walk=false;pAnim.head=Math.atan2(c,-s);
 this.focus.set(Bt.x,y,Bt.z);this.yaw=Bt.yaw;this.speed=Math.abs(Bt.u);this.hint=seaBoatHint(Bt,dt);seaRunSwim(Bt,c,s)}
// a boat under way runs down swimmers in its path: fast = killed (blood in the water, reported like a hit-and-run), slow = they duck aside
function seaRunSwim(Bt,c,s){const sp=Math.abs(Bt.u),Q=ISL.swimQ,M=ISL.swimM;if(sp<1.2||!Q||!M)return;const D=Bt.D,L=2*(D.hl||4),W=2*(D.hw||1.2),cx=Bt.x+c*(D.cx||0),cz=Bt.z-s*(D.cx||0),R=L/2+1.5;
 const P=M.geometry.attributes.iP;if(!P)return;const A=P.array,ux=c*Math.sign(Bt.u),uz=-s*Math.sign(Bt.u);
 for(let i=0;i<Q.length;i++){if(A[i*4+3]===0)continue;const q=Q[i],a=q[0],b=q[1],dx=b[0]-a[0],dz=b[2]-a[2];if(Math.abs(a[0]-cx)>R+12||Math.abs(a[2]-cz)>R+12)continue;
  const Ln=Math.max(Math.hypot(dx,dz),.001),x=PEOPLE_T.value*q[2][1]/(2*Ln)+q[2][0],k=(x-Math.floor(x))*2,f=k<1?k:2-k,px=a[0]+dx*f,pz=a[2]+dz*f;
  if(Math.abs(px-cx)>R||Math.abs(pz-cz)>R)continue;if(!capsulePush(px,pz,.45,cx,cz,Bt.yaw,L,W))continue;
  if(sp>3){A[i*4+3]=0;P.needsUpdate=true;spray(px,.3,pz,ux,uz,22,1.4);RAG.startSea(px,pz,ux,uz,sp,i);if(typeof splat==='function')splat(px,pz,.35,1);if(typeof DMG!=='undefined'&&DMG.stats)DMG.stats.runKill++;
   crime(sp>8?'murder':'hitrun',px,pz);scare(px,pz,30,10,9);Bt.u*=.93}
  else{q[0]=[a[0]+(px-cx)*.15,a[1],a[2]+(pz-cz)*.15];}}}
// a swimmer run down: a body floating face down, bobbing with the swell, in a slowly spreading slick of blood
const FLOAT={list:[],mats:null};
function seaFloat(x,z,yaw,i){const F=FLOAT;
 if(!F.mats){const tc=['#3b8fd4','#e0465a','#f2b632','#3aa66b','#8e5bd0'];F.skin=toon({color:'#c98b5e'});F.suit=tc.map(c=>toon({color:c}));
  F.poolM=new THREE.MeshBasicMaterial({color:'#8a0d12',transparent:true,opacity:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});F.poolM.userData.noCut=1;F.mats=1;
  F.poolG=new THREE.CircleGeometry(1,24).rotateX(-Math.PI/2)}
 if(F.list.length>=12){const o=F.list.shift();scene.remove(o.g,o.p);o.g.traverse(m=>{if(m.geometry)m.geometry.dispose()});if(o.p.material!==F.poolM)o.p.material.dispose()}
 const g=new THREE.Group(),B=(w,h,d,m,px,py,pz,rx)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(px,py,pz);if(rx)b.rotation.x=rx;b.castShadow=false;g.add(b);return b};
 const su=F.suit[i%F.suit.length];
 B(.42,.22,.62,su,0,0,0);B(.24,.24,.26,F.skin,0,.02,.44);                      // swimsuit torso and head, face down
 B(.12,.12,.55,F.skin,-.3,-.02,.38,-.25);B(.12,.12,.55,F.skin,.3,-.02,.38,-.25);   // arms out in front
 B(.15,.15,.7,F.skin,-.12,-.03,-.62);B(.15,.15,.7,F.skin,.14,-.03,-.64);           // legs trailing
 g.rotation.y=yaw;g.position.set(x,.05,z);scene.add(g);
 const pm=F.poolM.clone(),pl=new THREE.Mesh(F.poolG,pm);pl.position.set(x,.09,z);pl.scale.setScalar(.4);pl.renderOrder=4;scene.add(pl);
 F.list.push({g,p:pl,x,z,t:0,ph:Math.random()*6.28,yaw})}
function seaFloatStep(dt){const F=FLOAT;for(let i=F.list.length-1;i>=0;i--){const o=F.list[i];o.t+=dt;
  // drifts slowly, rises and falls with the swell, rolls a little; the slick spreads to ~3.5 m and fades over two minutes
  o.x+=Math.sin(o.ph)*.05*dt;o.z+=Math.cos(o.ph)*.05*dt;const b=Math.sin(t*1.3+o.ph)*.05;
  o.g.position.set(o.x,.04+b,o.z);o.g.rotation.set(Math.sin(t*.9+o.ph)*.06,o.yaw+Math.sin(t*.2+o.ph)*.15,Math.sin(t*1.1+o.ph)*.08);
  const r=.4+3.1*(1-Math.exp(-o.t/10));o.p.scale.setScalar(r);o.p.position.set(o.x,.09+b*.3,o.z);o.p.material.opacity=.72*Math.max(0,1-o.t/120);
  if(o.t>180){scene.remove(o.g,o.p);o.g.traverse(m=>m.geometry&&m.geometry.dispose());o.p.material.dispose();F.list.splice(i,1)}}}
function seaBoatExit(force){if(!force&&typeof SB!=='undefined'&&SB.ship&&sbBoardFrom(this.B))return;const Bt=this.B,D=Bt.D;Bt.man=false;Bt.thr=0;Bt.idle=0;SEA.boat=null;MODE=null;pAnim.pose=undefined;player.visible=true;if(force)return;
 // off the side nearest the beach (wading there), else into the water beside the boat
 const c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw);let bx=Bt.x+c*(D.cx-D.hl-1.2),bz=Bt.z-s*(D.cx-D.hl-1.2),bd=1e9;
 for(const [a,b] of [[D.cx,-(D.out+1)],[D.cx,D.out+1],[D.cx-D.hl-1.2,0]]){const x=Bt.x+c*a+s*b,z=Bt.z-s*a+c*b;if(seaPB(x,z))continue;const d=seaDepth(x,z);if(d<bd){bd=d;bx=x;bz=z}}
 player.position.set(bx,0,bz);seaLand();seaSplash(bx,bz,8,1.5);pAnim.head=SEA.sh=Math.atan2(bx-Bt.x,bz-Bt.z)}
function seaBoatHint(Bt,dt){const tc=usedTouch||APP;Bt.hintT-=dt;
 if(Bt.hintT>0)return Bt.k?(tc?'Pad: steer, up/down trims the sail. GET OUT to jump off':'A/D steer, W/S trim the sail, E to jump off'):(tc?'Pad: throttle and steer, BRAKE cuts it. GET OUT to jump off':'W/S throttle, A/D steer, Space cuts it, E to jump off');
 if(Bt.G>.1&&Math.abs(Bt.u)<.5)return (Bt.k?'Aground: pole off':'Aground: reverse off')+(tc?' with the pad':' with S');
 if(Bt.k&&Bt.th<.75&&Math.abs(Bt.u)<1.5)return 'In irons: steer off the wind'+(tc?'':' with A or D');
 if(Bt.k&&Bt.thr<.05&&Math.abs(Bt.u)<1)return tc?'Push up on the pad to trim the sail':'Press W to trim the sail';
 return ''}

// ---- boat physics: a planar rigid body (heading, surge, sway, yaw) plus heave, pitch and roll on the swell
// motor bangka: thrust along the keel, astern weaker, a little prop-wash steering. paraw: sail force from the apparent
// wind, nothing within ~40 degrees of it (a luffing sail), most on a reach, and it heels with the side force.
// Drag is quadratic and far larger sideways (keel, outriggers); the rudder turns the boat in proportion to speed.
// Where the water is shallower than the draft the hull grinds to a stop, and it cannot climb the beach.
function seaSim(Bt,dt,man){
 const D=Bt.D,W=BOAT.W,n=dt>.03?3:2,h=dt/n,NB=man?1.3:1;   /* NB: when you drive, boats accelerate, reverse and turn 30% harder */
 if(man){const I=driveInput(),up=I.acc-I.brk;if(I.hand)Bt.thr=0;else if(up)Bt.thr=Math.max(Bt.k?0:-1,Math.min(1,Bt.thr+up*dt*1.17));
  Bt.rud+=(I.steer-Bt.rud)*Math.min(1,dt*(Math.abs(I.steer)>Math.abs(Bt.rud)?3.9:5.2));   /* 30% livelier at the helm (Kareem, 20 Dec) */Bt.idle=0;Bt.pole=Bt.k&&I.brk>0&&Bt.thr<.01?1:0}
 else if(Bt.ai&&!Bt.dead){Bt.idle=0}else{Bt.thr=0;Bt.rud*=1-Math.min(1,dt*2);Bt.idle+=dt}
 // heave, pitch and roll targets: the swell under the bow, stern, both floats and the middle, lifted where the seabed is higher than the hull
 const c0=Math.cos(Bt.yaw),s0=Math.sin(Bt.yaw),a0=D.hl*.8,ob=D.out,bx=Bt.x+c0*(D.cx+a0),bz=Bt.z-s0*(D.cx+a0),sx=Bt.x+c0*(D.cx-a0),sz=Bt.z-s0*(D.cx-a0),
  hB=seaWave(bx,bz),hS=seaWave(sx,sz),hP=seaWave(Bt.x-s0*ob,Bt.z-c0*ob),hR=seaWave(Bt.x+s0*ob,Bt.z+c0*ob),hC=seaWave(Bt.x,Bt.z),
  lB=Math.max(0,Math.min(1,islandH(bx,bz)-D.ry-D.bot)),lS=Math.max(0,Math.min(1,islandH(sx,sz)-D.ry-D.bot)),
  Yt=(hB+hS+hP+hR+hC)*.2+(lB+lS)*.5+(D.pl?Math.min(.18,Math.abs(Bt.u)*.012):0),Pt=Math.max(-.3,Math.min(.3,(hB-hS+lB-lS)/(2*a0)+(D.pl?Math.min(.1,Math.max(0,Math.abs(Bt.u)-3)*.014)*(Math.abs(Bt.u)>12?.75:1):0))),Qt=Math.max(-.35,Math.min(.35,-(hR-hP)/(2*ob)+Bt.heel+Bt.r*Bt.u*.015));
 for(let i=0;i<n;i++){
  const c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw),u=Bt.vx*c-Bt.vz*s,w=Bt.vx*s+Bt.vz*c;let aF=0,aS=0;
  const ax=W.x*W.s-Bt.vx,az=W.z*W.s-Bt.vz,A=Math.hypot(ax,az)||1e-3,af=(ax*c-az*s)/A,as=(ax*s+az*c)/A;   // apparent wind, boat frame (blowing towards)
  if(!Bt.k)aF+=(Bt.thr>0?Bt.thr*3.4:Bt.thr*1.5)*(D.th||1)*NB;
  else{const th=Math.acos(Math.max(-1,Math.min(1,-af))),g=Math.max(0,Math.min(1,(th-.6)/.3)),P=.016*A*A*g*g*(3-2*g)*Bt.thr,sd=P*(1+Math.cos(th))*.45*(as<0?-1:1);
   aF+=P*(.55+.45*Math.sin(th))*NB;aS+=sd;Bt.heel=Math.max(-.3,Math.min(.3,sd*.18));Bt.th=th}
  if(man&&Bt.G>.05){aF-=Bt.pole*1.2*NB;Bt.yaw-=Bt.rud*.3*h}   // aground: pole her off backwards (paraw), and pivot on the sand
  if(man){aF+=.0006*A*A*af;aS+=.0006*A*A*as}   // windage on hull and rig
  aF-=(u>0?D.cf:D.cr)*u*Math.abs(u)+D.lf*u;aS-=1.2*w*Math.abs(w)+D.ls*w;
  Bt.vx+=(aF*c+aS*s)*h;Bt.vz+=(aS*c-aF*s)*h;
  if(!man&&!Bt.ai){const dr=.1*Math.exp(-Bt.idle/80),k=Math.min(1,.3*h);Bt.vx+=(W.x*dr-Bt.vx)*k;Bt.vz+=(W.z*dr-Bt.vz)*k}   // left alone: drifts very slowly, then settles
  Bt.r+=(-D.kr*u*Bt.rud*NB-(Bt.k?0:.22*(D.tv||1)*Math.max(0,Bt.thr)*Bt.rud*NB)-1.5*Bt.r-.6*Bt.r*Math.abs(Bt.r))*h;
  seaGround(Bt,h);
  Bt.yaw+=Bt.r*h;Bt.x+=Bt.vx*h;Bt.z+=Bt.vz*h;Bt.u=u;
  Bt.vy+=(12*(Yt-Bt.y)-2.6*Bt.vy)*h;Bt.y+=Bt.vy*h;Bt.vp+=(12*(Pt-Bt.p)-2.6*Bt.vp)*h;Bt.p+=Bt.vp*h;Bt.vq+=(10*(Qt-Bt.q)-2.2*Bt.vq)*h;Bt.q+=Bt.vq*h}
 seaCollide(Bt);
 Bt.g.position.set(Bt.x,D.ry+Bt.y,Bt.z);Bt.g.rotation.set(Bt.q,Bt.yaw,Bt.p);if(Bt.bcS)bcPose(Bt,dt);
 const c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw),au=Math.abs(Bt.u);
 if(Bt.sail){// the sail trims itself (about half the wind angle, to leeward) or luffs and flaps; the pennant streams downwind
  const ax=W.x*W.s-Bt.vx,az=W.z*W.s-Bt.vz,A=Math.hypot(ax,az)||1e-3,af=(ax*c-az*s)/A,as=(ax*s+az*c)/A,th=Math.acos(Math.max(-1,Math.min(1,-af)));
  let tg;if(Bt.thr>.05&&th>.7)tg=(as<0?-1:1)*Math.max(.2,Math.min(1.35,th*.5));else{tg=Math.atan2(-as,af);if(tg>Math.PI/2)tg-=Math.PI;else if(tg<-Math.PI/2)tg+=Math.PI;tg+=Math.sin(t*13)*.12}   // luffing: edge-on to the wind
  Bt.trim+=wrapA(tg-Bt.trim)*Math.min(1,dt*3);Bt.sail.rotation.y=Bt.trim;Bt.flag.rotation.y=Math.atan2(-as,af)+Math.sin(t*9)*.15}
 // foam wake from the stern (the bow going astern), a bow wave and spray when fast
 if(au>1.2){Bt.wk-=dt*au*2.2;while(Bt.wk<0){Bt.wk+=1;const a=Bt.u>0?D.cx-D.hl:D.cx+D.hl;
  /* a catamaran (1.53): two wakes, one behind each hull's engine, spreading a little outward */
  for(const sd of Bt.cat?[-1,1]:[0]){const r=(Math.random()-.5)*(Bt.cat?.5:1.2),j=sd*D.hw*.78+r,o=r*.6+sd*.3;
   seaFx(SEA_FX.disc,Bt.x+c*a+s*j,.06,Bt.z-s*a+c*j,Bt.vx*.1+s*o,0,Bt.vz*.1+c*o,.35+Math.random()*.25,.45,2.8+Math.random())}}}
 if(au>4&&Math.random()<dt*au*1.5){const a=D.cx+D.hl*.85;for(const sd of [-1,1])seaFx(SEA_FX.disc,Bt.x+c*a+s*sd*D.hw,.06,Bt.z-s*a+c*sd*D.hw,s*sd*1.4+Bt.vx*.3,0,c*sd*1.4+Bt.vz*.3,.3,.5,1.6)}
 if(au>6&&Math.random()<dt*au*.8){const a=D.cx+D.hl*.9,sd=Math.random()<.5?-1:1;seaFx(SEA_FX.drop,Bt.x+c*a+s*sd*D.hw,.3,Bt.z-s*a+c*sd*D.hw,Bt.vx*.7+s*sd*1.5,2+Math.random()*1.5,Bt.vz*.7+c*sd*1.5,1,0,1.2)}}
// G: how far the keel (bow, middle, stern) sits below the seabed. Sliding friction grows with it, much weaker back down
// the slope into deeper water, so a boat noses in a little way and then sticks, but can back off
function seaGround(Bt,h){const D=Bt.D,c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw);let G=0,ux=0,uz=0;
 for(let k=-1;k<=1;k++){const a=D.cx+k*D.hl*.8,x=Bt.x+c*a,z=Bt.z-s*a,e=islandElev(x,z),g=D.dr+e;if(g<=0)continue;G+=g;
  const gx=islandElev(x+1,z)-islandElev(x-1,z),gz=islandElev(x,z+1)-islandElev(x,z-1),gl=Math.hypot(gx,gz);if(gl<1e-4)continue;ux+=gx/gl*g;uz+=gz/gl*g;
  if(e>.06){const vn=(Bt.vx*gx+Bt.vz*gz)/gl;if(vn>0){Bt.vx-=vn*gx/gl;Bt.vz-=vn*gz/gl}if(e>.25){Bt.vx-=gx/gl*h*4;Bt.vz-=gz/gl*h*4}}}   // on the sand: no further uphill
 Bt.G=G;if(G<=0)return;
 const ul=Math.hypot(ux,uz);if(ul>1e-6){ux/=ul;uz/=ul}else ux=uz=0;
 const vu=Bt.vx*ux+Bt.vz*uz,tx=Bt.vx-vu*ux,tz=Bt.vz-vu*uz,tl=Math.hypot(tx,tz),Gc=Math.min(G,1.2),fu=(vu>0?8:.8)*Gc*h,ft=8*Gc*h,nu=Math.sign(vu)*Math.max(0,Math.abs(vu)-fu),kt=tl>ft?1-ft/tl:0;
 Bt.vx=ux*nu+tx*kt;Bt.vz=uz*nu+tz*kt;Bt.r-=Math.sign(Bt.r)*Math.min(Math.abs(Bt.r),2*Gc*h)}
/* ---------- boat-on-boat collisions: hull capsules (five circles along the keel, the beam as radius), mass by type and size,
   an impulse along the contact normal with restitution and a yaw spin from off-centre hits, a heel and pitch kick on the boat
   that is hit, spray at the contact. Rammed by the player: a moored or sailing bangka/paraw comes loose and reacts too; hull
   health drops by the impact, much more on the lighter boat. A wooden boat stoved in breaks up and sinks (planks float), a
   motor boat catches fire, burns, then sinks. AI boats stop for a moment, then carry on. ---------- */
var BC={sink:[],planks:[],cool:0,stats:{hits:0,sunk:0,fires:0}};
function bcWood(B){return !('lab' in B)}
function bcMass(B){const D=B.D,L=2*(D.hl||3),W=bcWood(B)?2*Math.max(D.hw||.6,.5):2*Math.max(D.hw||0,D.rr||.8,.6),lab=(B.lab||'')+'';
 let f=bcWood(B)?(B.k?.35:.45):B.dg?.35:/cat|soniya/i.test(lab)||B.cat?1.7:/taxi|water taxi/i.test(lab)?1.1:/ferry|ship|roro/i.test(lab)?4:1;
 return Math.max(.3,L*W*f*.12)}   /* tonnes, roughly: dinghy ~0.4, bangka ~1.5, speedboat ~2.5, catamaran ~10 */
function bcMine(B){return !!B&&(B.man||(typeof SEA!=='undefined'&&SEA.boat===B))}
/* a moored or sailing life boat close to the player's boat, rammed: make it a free boat so it can be pushed, spun and sunk */
function bcLoose(Bt,o,src){if(!bcMine(Bt)||o.taken)return false;const D=Bt.D,OD=src==='s'&&!o.motor?SEA_PD:SEA_BD[o.mi|0],lim=D.hl+OD.hl+D.rr+OD.rr+.5;
 if(Math.abs(Bt.x-o.x)>lim||Math.abs(Bt.z-o.z)>lim)return false;if(Math.hypot(Bt.vx-(o.vx||0),Bt.vz-(o.vz||0))<1.2)return false;
 const B=seaBoat(src==='s'&&!o.motor?1:0,o.mi|0,o.x,o.z,o.yaw,o.vx||0,o.vz||0);o.taken=B;o.im.setMatrixAt(o.j,SEA_M0);o.im.instanceMatrix.needsUpdate=true;B.hp=100;B.loose=1;
 if(src==='s'&&typeof seaDiver==='function')seaDiver(B);return true}
/* the pair test: five circles along each hull; O (a free boat) shares the impulse by mass, fixed things (piers, wrecks) do not move */
function bcCC(Bt,ox,oz,oy,OD,ovx,ovz,O){const D=Bt.D,rA=Math.max(D.rr,(D.hw||D.rr)*.9),rB=Math.max(OD.rr,(OD.hw||OD.rr)*.9),lim=D.hl+OD.hl+rA+rB;if(Math.abs(Bt.x-ox)>lim||Math.abs(Bt.z-oz)>lim)return;
 const c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw),oc=Math.cos(oy),os=Math.sin(oy),m=rA+rB,qa=Math.max(0,D.hl-rA*.8)/2,qb=Math.max(0,OD.hl-rB*.8)/2;
 let best=0,bx=0,bz=0,ba=0,bb=0,bd=0;
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const a=D.cx+i*qa,b=(OD.cx||0)+j*qb,dx=Bt.x+c*a-ox-oc*b,dz=Bt.z-s*a-oz+os*b,d=Math.hypot(dx,dz);
  if(d>=m||d<1e-4)continue;const pen=m-d;if(pen>best){best=pen;bx=dx/d;bz=dz/d;ba=a;bb=b;bd=d}}
 if(!best)return;const nx=bx,nz=bz;
 const mA=bcMass(Bt),mB=O?bcMass(O):1e9,wA=1/mA,wB=1/mB,sw=wA+wB;
 Bt.x+=nx*best*wA/sw;Bt.z+=nz*best*wA/sw;if(O){O.x-=nx*best*wB/sw;O.z-=nz*best*wB/sw}
 const vn=(Bt.vx-ovx)*nx+(Bt.vz-ovz)*nz;if(vn>=0)return;
 const e=.35,J=-(1+e)*vn/sw,cx=Bt.x+c*ba-nx*rA,cz=Bt.z-s*ba-nz*rA;
 Bt.vx+=J*wA*nx;Bt.vz+=J*wA*nz;Bt.r+=(-s*ba*J*wA*nx-c*ba*J*wA*nz)/(D.I||D.hl*D.hl/3)*.8;
 if(O){O.vx-=J*wB*nx;O.vz-=J*wB*nz;O.r-=(-os*bb*J*wB*nx-oc*bb*J*wB*nz)/(OD.I||OD.hl*OD.hl/3)*.8;
  /* the boat that is hit heels away from the blow and pitches: a kick on its roll and pitch rates */
  const lat=(nx*os+nz*oc),k=Math.min(2.5,J*wB*.35);O.vq=(O.vq||0)+lat*k;O.vp=(O.vp||0)+(nx*oc-nz*os)*k*.4;O.idle=0;
  if(O.ai||O.route)O.stunT=Math.max(O.stunT||0,1.2+Math.min(3,-vn*.4))}
 {const lat=(nx*s+nz*c),k=Math.min(1.5,J*wA*.3);Bt.vq+=lat*k}
 const hit=-vn;if(hit<1)return;
 seaSplash(cx,cz,Math.min(26,5+hit*2.5),Math.min(3,.3+hit*.25));
 if(hit>2.5&&typeof dmgFx==='function')for(let q=0;q<Math.min(10,hit*1.5|0);q++){const a=Math.random()*6.28,sp=1+Math.random()*3;dmgFx(cx,.6,cz,Math.cos(a)*sp+nx*2,1+Math.random()*2.5,Math.sin(a)*sp+nz*2,.5+Math.random()*.4,.12,.1,.55,.4,.25,.45,.32,.2,-9.8)}
 if(BC.cool<=0&&typeof SFX!=='undefined'&&SFX.P&&SFX.P.crash){const wood=(O&&bcWood(O))||bcWood(Bt);SFX.P.crash(cx,cz,Math.min(14,hit*(wood?1.6:1.1)));BC.cool=.25}
 if(!O)return;
 const mine=bcMine(Bt)||bcMine(O);if(!mine||hit<2)return;const now=performance.now();if(now-(O.bcLast||0)<600)return;O.bcLast=now;BC.stats.hits++;
 /* hull damage: energy into each hull grows with the closing speed squared and with the other boat's mass share */
 const E=hit*hit,kB=mA/mB,kA=mB/mA,dB=E*.25*Math.min(5,kB),dA=E*.25*Math.min(5,kA);
 /* only a much lighter boat (over 2.5 times lighter) can be finished off by one blow; otherwise it is left battered, afloat */
 const hurt=(B,d,r)=>{if(B.bcS)return;const h0=B.hp==null?100:B.hp;B.hp=h0-d;if(r<2.5&&B.hp<12)B.hp=Math.min(h0,12);if(B.hp<=0)bcDown(B,hit)};
 hurt(O,dB,kB);hurt(Bt,dA,kA);
 const vic=bcMine(Bt)?O:Bt;if(typeof crime==='function'&&!vic.bcCrime){vic.bcCrime=1;crime('vandal',vic.x,vic.z)}}
/* out of the fight: wood breaks up and sinks; a motor boat burns, then sinks */
function bcDown(B,hit){if(B.bcS)return;const wood=bcWood(B);B.bcS={t:0,wood,fire:!wood,T:wood?6:12+Math.random()*4,y:0,rq:(Math.random()<.5?-1:1)*(.25+Math.random()*.35),rp:(Math.random()-.5)*.5};
 B.thr=0;B.ai=false;B.route=null;B.dead=true;
 if(wood){BC.stats.sunk++;for(let i=0;i<5;i++)bcPlank(B.x+(Math.random()-.5)*B.D.hl,B.z+(Math.random()-.5)*B.D.hl,B.vx,B.vz);seaSplash(B.x,B.z,22,2);if(typeof toast==='function'&&bcMine(SEA.boat))toast('Stove in · the bangka goes down',2)}
 else{BC.stats.fires++;if(typeof toast==='function')toast('The '+(B.lab||'boat')+' is on fire',2)}}
const BC_PG=new THREE.BoxGeometry(1.6,.08,.22),BC_PM=toon({color:'#8a6238'});
function bcPlank(x,z,vx,vz){if(BC.planks.length>24){const o=BC.planks.shift();scene.remove(o.m)}const m=new THREE.Mesh(BC_PG,BC_PM);m.position.set(x,.05,z);m.rotation.y=Math.random()*6.3;scene.add(m);
 BC.planks.push({m,x,z,vx:vx*.4+(Math.random()-.5)*2,vz:vz*.4+(Math.random()-.5)*2,ph:Math.random()*6.3,t:0})}
/* called right after seaSim poses a boat: a sinking hull rolls over, settles and goes under; a burning one smokes and flames */
function bcPose(B,dt){const S=B.bcS;S.t+=dt;const f=Math.min(1,S.t/S.T),burn=S.fire&&S.t<S.T*.7;
 if(S.fire&&S.t<S.T){const D=B.D,c=Math.cos(B.yaw),s=Math.sin(B.yaw);S.fx=(S.fx||0)-dt*14;while(S.fx<0){S.fx+=1;const a=(Math.random()-.5)*D.hl*1.4,x=B.x+c*a,z=B.z-s*a;
   if(typeof dmgFire==='function')dmgFire(x,D.ry+B.y+.6+(1-f)*.3,z,Math.max(1,D.hw||1)*1.4);
   if(Math.random()<.5&&typeof dmgFx==='function')dmgFx(x,D.ry+1.6,z,(Math.random()-.5)*.6,1.6+Math.random(),(Math.random()-.5)*.6,3+Math.random()*2,.9,2.6,.1,.09,.09,.32,.3,.3,-.6)}}
 const sk=S.fire?Math.max(0,(S.t-S.T*.6)/(S.T*.4)):f,dy=-sk*sk*(B.D.ry+2.4);
 B.vx*=1-Math.min(1,dt*.6);B.vz*=1-Math.min(1,dt*.6);B.r*=1-Math.min(1,dt*.8);
 B.g.position.y+=dy;B.g.rotation.set(B.q+S.rq*Math.min(1,sk*1.4),B.yaw,B.p+S.rp*sk);
 if(burn&&Math.random()<dt*1.2)seaSplash(B.x,B.z,4,.4);
 if(f>=1&&(!S.fire||S.t>=S.T))bcGone(B)}
function bcGone(B){if(B.bcGone)return;B.bcGone=1;
 if(typeof SEA!=='undefined'&&SEA.boat===B&&typeof MODE!=='undefined'&&MODE&&MODE.B===B){try{MODE.exit.call(MODE,false)}catch(e){}}
 scene.remove(B.g);const i=BOAT.free.indexOf(B);if(i>=0)BOAT.free.splice(i,1);if(typeof SB!=='undefined'&&SB.boats){const j=SB.boats.indexOf(B);if(j>=0)SB.boats.splice(j,1)}
 if(typeof DG!=='undefined'&&DG.list){const k=DG.list.indexOf(B);if(k>=0)DG.list.splice(k,1)}}
function bcStep(dt){BC.cool-=dt;for(let i=BC.planks.length-1;i>=0;i--){const o=BC.planks[i];o.t+=dt;o.vx*=1-Math.min(1,dt*.3);o.vz*=1-Math.min(1,dt*.3);o.x+=o.vx*dt;o.z+=o.vz*dt;
  o.m.position.set(o.x,(typeof seaWave==='function'?seaWave(o.x,o.z):0)+.03,o.z);o.m.rotation.z=Math.sin(t*1.3+o.ph)*.12;if(o.t>90){scene.remove(o.m);BC.planks.splice(i,1)}}}

// circle collisions with the other boats, wrecks and piers (others: moored and sailing boats are fixed, free boats share the push)
function seaCC(Bt,ox,oz,oy,OD,ovx,ovz,O){const D=Bt.D,lim=D.hl+OD.hl+D.rr+OD.rr;if(Math.abs(Bt.x-ox)>lim||Math.abs(Bt.z-oz)>lim)return;
 const oc=Math.cos(oy),os=Math.sin(oy),m=D.rr+OD.rr,sh=O?.5:1;
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw),a=D.cx+i*D.q,b=OD.cx+j*OD.q,dx=Bt.x+c*a-ox-oc*b,dz=Bt.z-s*a-oz+os*b,d=Math.hypot(dx,dz);
  if(d>=m||d<1e-4)continue;const nx=dx/d,nz=dz/d,pen=m-d;Bt.x+=nx*pen*sh;Bt.z+=nz*pen*sh;if(O){O.x-=nx*pen*.5;O.z-=nz*pen*.5}
  const vn=(Bt.vx-ovx)*nx+(Bt.vz-ovz)*nz;if(vn<0){const J=-1.3*vn*sh;Bt.vx+=J*nx;Bt.vz+=J*nz;Bt.r+=(-s*a*J*nx-c*a*J*nz)/D.I;if(O){O.vx-=J*nx;O.vz-=J*nz}if(-vn>2)seaSplash(Bt.x+c*a-nx*D.rr,Bt.z-s*a-nz*D.rr,6,-vn*.4)}}}
function seaCollide(Bt){const D=Bt.D;
 for(const b of life.boats)if(!b.taken&&!bcLoose(Bt,b,'b'))seaCC(Bt,b.x,b.z,b.yaw,SEA_BD[b.mi|0],0,0,null);
 for(const o of life.sails)if(!o.taken&&o.x!=null&&!bcLoose(Bt,o,'s'))seaCC(Bt,o.x,o.z,o.yaw,o.motor?SEA_BD[o.mi|0]:SEA_PD,o.vx,o.vz,null);
 for(const o of BOAT.free)if(o!==Bt&&!o.bcGone)bcCC(Bt,o.x,o.z,o.yaw,o.D,o.vx,o.vz,o);
 for(const v of SEA.wrecks)seaCC(Bt,v.x,v.z,v.yaw,v.wd,0,0,null);
 const P=BOAT.piers,R0=D.hl+D.rr+4;
 for(let k=0;k<P.length;k+=4){const ax=P[k],az=P[k+1],ex=P[k+2]-ax,ez=P[k+3]-az;if(Math.min(ax,ax+ex)>Bt.x+R0||Math.max(ax,ax+ex)<Bt.x-R0||Math.min(az,az+ez)>Bt.z+R0||Math.max(az,az+ez)<Bt.z-R0)continue;
  for(let i=-1;i<=1;i++){const c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw),a=D.cx+i*D.q,px=Bt.x+c*a,pz=Bt.z-s*a,l2=ex*ex+ez*ez||1;let f=((px-ax)*ex+(pz-az)*ez)/l2;f=f<0?0:f>1?1:f;
   const dx=px-ax-ex*f,dz=pz-az-ez*f,d=Math.hypot(dx,dz),m=D.rr+2;if(d>=m||d<1e-4)continue;const nx=dx/d,nz=dz/d;Bt.x+=nx*(m-d);Bt.z+=nz*(m-d);
   const vn=Bt.vx*nx+Bt.vz*nz;if(vn<0){Bt.vx-=1.3*vn*nx;Bt.vz-=1.3*vn*nz;Bt.r+=(s*a*1.3*vn*nx+c*a*1.3*vn*nz)/D.I}}}
 const ex=ISL.SX/2-60,ez=ISL.SY/2-60;if(Math.abs(Bt.x)>ex){Bt.x=Math.sign(Bt.x)*ex;Bt.vx=0}if(Math.abs(Bt.z)>ez){Bt.z=Math.sign(Bt.z)*ez;Bt.vz=0}}
// the skipper of a boat you take dives off, surfaces and swims for the beach, then ducks under
function seaDiver(Bt){if(SEA.divers.length>3)return;const sd=Math.random()<.5?1:-1,hx=Math.sin(Bt.yaw)*sd,hz=Math.cos(Bt.yaw)*sd,o=Bt.D.out+.8,x=Bt.x+hx*o,z=Bt.z+hz*o;
 seaSplash(x,z,14,2);const m=new THREE.Mesh(SEA_DIVER,kitMat);m.visible=false;m.position.set(x,.02,z);scene.add(m);SEA.divers.push({m,x,z,hx,hz,t:0,y:0,rt:0})}

// ---- once the island is built: register the boat hint and E action, keep the piers (boats bump into them)
function seaInit(D){HINTS.push(seaHint);USES.push(seaUse);try{sbInit(D)}catch(e){console.warn('sea2',e)}
 BOAT.piers.length=0;for(const pr of D.piers||[])for(let i=0;i<pr.p.length/2-1;i++)BOAT.piers.push(pr.p[2*i],-pr.p[2*i+1],pr.p[2*i+2],-pr.p[2*i+3]);
 try{dgInit()}catch(e){console.warn('dinghy',e)}try{b2Init()}catch(e){console.warn('boats2',e)}}
// ---- every frame: the wind, boats nobody is steering, wrecks, divers and the foam
function seaStep(dt){try{bcStep(dt)}catch(e){}
 {let w=BOAT.wind;try{if(typeof KITE!=='undefined'&&KITE&&KITE.wind)w=KITE.wind}catch(e){}
  if(!isFinite(w.x)||!isFinite(w.z)||!(Math.hypot(w.x,w.z)>1e-3))w=BOAT.wind;const l=Math.hypot(w.x,w.z);BOAT.W.x=w.x/l;BOAT.W.z=w.z/l;BOAT.W.s=+w.speed||(l>1.5?l:9)}
 if(where==='island'&&ISL.ready){
  for(const Bt of BOAT.free)if(!Bt.man&&!Bt.beach&&Math.abs(Bt.x-focus.x)<400&&Math.abs(Bt.z-focus.z)<400)seaSim(Bt,dt,false);
  // wrecks glide to a stop, then drift a little with the wind and settle half under, nose down, bobbing
  for(const v of SEA.wrecks){const w=v.wk;w.age+=dt;if(Math.abs(v.x-focus.x)>300||Math.abs(v.z-focus.z)>300)continue;
   const dr=.1*Math.exp(-w.age/45),k=Math.min(1,dt*1.4);w.vx+=(BOAT.W.x*dr-w.vx)*k;w.vz+=(BOAT.W.z*dr-w.vz)*k;
   const nx=v.x+w.vx*dt,nz=v.z+w.vz*dt;if(seaDepth(nx,nz)>.7){v.x=nx;v.z=nz}else w.vx=w.vz=0;
   v.yaw+=w.r*dt;w.r*=1-Math.min(1,dt*.8);
   w.y+=(Math.max(.05-w.wl,islandH(v.x,v.z)-.25)+Math.sin(t*1.2+w.ph)*.035-w.y)*Math.min(1,dt*(w.age<5?.7:2));   // half under, or down on the (drawn) seabed
   const k2=Math.min(1,dt*1.2);w.p+=(-.075+Math.sin(t*.9+w.ph)*.02-w.p)*k2;w.q+=(w.q0+Math.sin(t*.7+w.ph)*.03-w.q)*k2;
   v.mesh.position.set(v.x,w.y,v.z);v.mesh.rotation.set(w.q,v.yaw,w.p);
   w.bt-=dt;if(w.bt<=0){w.bt=w.age<5?.2:1.6+Math.random();const a=(Math.random()-.5)*v.wd.hl*2;seaFx(SEA_FX.ring,v.x+Math.cos(v.yaw)*a,.07,v.z-Math.sin(v.yaw)*a,0,0,0,.3,w.age<5?.9:1.6,1.2)}}
  for(let i=SEA.divers.length-1;i>=0;i--){const d=SEA.divers[i];d.t+=dt;d.m.visible=d.t>.7;
   if(d.t>2.5){const gx=islandElev(d.x+4,d.z)-islandElev(d.x-4,d.z),gz=islandElev(d.x,d.z+4)-islandElev(d.x,d.z-4),gl=Math.hypot(gx,gz);   // up the seabed slope: the beach
    if(gl>1e-3){const k=Math.min(1,dt*.6);d.hx+=(gx/gl-d.hx)*k;d.hz+=(gz/gl-d.hz)*k;const l=Math.hypot(d.hx,d.hz)||1;d.hx/=l;d.hz/=l}}
   const gone=d.t>24||d.t>3&&seaDepth(d.x,d.z)<.9,sp=d.t<.7?3:1.5;if(!gone){d.x+=d.hx*sp*dt;d.z+=d.hz*sp*dt}else d.y-=dt*.7;
   d.m.position.set(d.x,.02+d.y+Math.sin(d.t*6)*.03,d.z);d.m.rotation.set(Math.sin(d.t*6)*.12,Math.atan2(d.hx,d.hz),0);
   d.rt-=dt;if(d.rt<=0&&d.t>.7&&!gone){d.rt=.5;seaFx(SEA_FX.ring,d.x,.07,d.z,0,0,0,.3,1,1.2)}
   if(d.y<-.8){scene.remove(d.m);SEA.divers.splice(i,1)}}
 }
 if(where==='island'&&ISL.ready&&typeof sbStep==='function')sbStep(dt);
 seaFxStep(SEA_FX.disc,dt,0);seaFxStep(SEA_FX.ring,dt,0);seaFxStep(SEA_FX.drop,dt,1);
}
/* ---------- outboard dinghies: 3 m inflatables pulled up on the sand or at anchor in the shallows; take one with E / GET IN ----------
   Each is a free boat (sbNewBoat, so collisions, shots, fuel and the boat camera all work) with a light, nippy hull: ~12 knots, quick
   to turn. Bt.dg marks one. Beached (Bt.beach): not simulated, motor tilted up, roped to a stake, solid to walk into; taking it pushes it
   off into the water. Anchored (Bt.anc=[x,z,scope]): held on its anchor line, swinging bow to the wind, bobbing on the swell. */
var DG={list:[],line:null,circ:[]};
function dgParts(tube,cowl,tilt){const P=[[CY(.23,.23,2.5,8),tube,[-.05,.08,.6],[0,0,Math.PI/2]],[CY(.23,.23,2.5,8),tube,[-.05,.08,-.6],[0,0,Math.PI/2]],
  [CY(.23,.23,1.2,8),tube,[1.2,.08,0],[Math.PI/2,0,0]],[ICO(.235),tube,[1.2,.08,.6]],[ICO(.235),tube,[1.2,.08,-.6]],
  [B(2.5,.045,.05),'#2b2d33',[-.05,.31,.6]],[B(2.5,.045,.05),'#2b2d33',[-.05,.31,-.6]],
  [B(2.45,.06,1.0),'#3a3d42',[-.05,-.1,0]],[B(.08,.5,1.1),'#8a5a32',[-1.28,.08,0]],[B(.32,.06,1.2),'#a8743f',[.1,.16,0]],[B(.34,.22,.26),'#d23a2a',[-.82,.02,.24]]];
 const px=-1.33,py=.3,a=tilt?-1.2:0,ca=Math.cos(a),sa=Math.sin(a),M=(g,col,ox,oy,rz)=>P.push([g,col,[px+ox*ca-oy*sa,py+ox*sa+oy*ca,0],[0,0,a+(rz||0)]]);
 M(B(.12,.2,.26),'#2b2d33',-.06,0);M(B(.36,.4,.3),'#2a2c30',-.24,.2);M(B(.38,.08,.32),cowl,-.24,.43);M(B(.62,.05,.05),'#1b1c20',.22,.26,.15);
 M(B(.1,.76,.1),'#3a3d42',-.22,-.36);M(B(.3,.12,.12),'#2a2c30',-.24,-.72);M(B(.06,.16,.04),'#2a2c30',-.3,-.83);M(B(.04,.22,.22),'#888c92',-.42,-.72);
 return kit(P)}
function dgCirc(x,z,r){const C=ISL.circ;if(!C)return;const m=r+3,e=[x,z,r,1];for(let i=Math.floor((x-m)/32);i<=Math.floor((x+m)/32);i++)for(let j=Math.floor((z-m)/32);j<=Math.floor((z+m)/32);j++){const k=i*100000+j;(C.get(k)||C.set(k,[]).get(k)).push(e);DG.circ.push([k,e])}return e}
function dgUncirc(e){const C=ISL.circ;if(!C||!e)return;for(const [k,q] of DG.circ)if(q===e){const L=C.get(k);if(L){const i=L.indexOf(e);if(i>=0)L.splice(i,1)}}DG.circ=DG.circ.filter(q=>q[1]!==e)}
function dgFree(x,z,r){for(const b of BOAT.free)if(Math.hypot(b.x-x,b.z-z)<r+(b.D&&b.D.hl||3))return false;
 if(typeof life!=='undefined'&&life){for(const b of life.boats||[])if(b.x!=null&&Math.hypot(b.x-x,b.z-z)<r+6)return false;for(const b of life.sails||[])if(b.x!=null&&Math.hypot(b.x-x,b.z-z)<r+6)return false}
 return !(typeof sbSwimNear==='function'&&sbSwimNear(x,z,r))}
function dgInit(){if(DG.on||!MAP.labels||typeof sbNewBoat!=='function')return;DG.on=1;
 const V=[['#8a9098','#e8372c'],['#e8742c','#2b2d33'],['#d4d8dc','#2f6fa8']],GR=V.map(v=>dgParts(v[0],v[1],0)),GT=V.map(v=>dgParts(v[0],v[1],1));
 const D=sbD(GR[0],{hw:.8,out:.84,rr:.85,deck:-.1,ry:-.04,bot:-.16,helm:-.95,dr:.22,cf:.027,cr:.09,lf:.04,ls:2.6,kr:.13,th:1.8,tv:2.2,pl:1});   /* dinghy2: ~25 m/s (48 kn) flat out, quicker off the line than a speedboat (38 kn), planes */D.q=Math.max(0,D.hl-D.rr);D.I=D.hl*D.hl/3;
 const stakes=[],W=BOAT.W;let vi=0;
 const mk=(x,z,yaw,o)=>{const v=vi++%3,b=sbNewBoat(o.beach?GT[v]:GR[v],D,x,z,yaw,Object.assign({lab:'dinghy',dg:1,geoRun:GR[v],cruise:0},o));DG.list.push(b);return b};
 /* dinghy2: at the water's edge, floating in knee-deep water with the bow out to sea and the motor down, a stern line to a stake
    on the sand: walk up and go. (b.bx,b.bz = the water's edge behind the stern; b.sy = the heading it is held at.) */
 for(const [n,o0] of [['Station 1',60],['Station 3',-50],['Bulabog',30],['Diniwid',0],['Puka Beach',40]]){const L=sbLabel(n);if(!L)continue;const p=sbOffshore(L.x,L.z,.4,0);if(!p)continue;let done=false;
  for(const o of [o0,o0+22,o0-22,o0+44,o0-44,o0+70,o0-70]){if(done)break;const sx=p[0]+p[3]*o,sz=p[1]-p[2]*o;
   let x=sx,z=sz,gx=0,gz=0,gl=0;const G=()=>{gx=islandElev(x+2,z)-islandElev(x-2,z);gz=islandElev(x,z+2)-islandElev(x,z-2);gl=Math.hypot(gx,gz)};
   for(let m=0;m<300&&seaDepth(x,z)>=.05;m++){G();if(gl<1e-4)break;x+=gx/gl*.5;z+=gz/gl*.5}   /* uphill to the water's edge */
   if(seaDepth(x,z)>=.05||islandElev(x,z)<-.1)continue;const ex=x,ez=z;
   for(let m=0;m<90&&seaDepth(x,z)<.45;m++){G();if(gl<1e-4)break;x-=gx/gl*.3;z-=gz/gl*.3}   /* back out to knee depth */
   {if(seaDepth(x,z)<.45||Math.hypot(x-ex,z-ez)>26)continue;G();if(gl<1e-4)continue;
    const fx=-gx/gl,fz=-gz/gl,cx=x+fx*.6,cz=z+fz*.6;   /* seaward */
    if(seaDepth(cx+fx*1.3,cz+fz*1.3)<.45||!dgFree(cx,cz,8)||DG.list.some(q=>Math.hypot(q.x-cx,q.z-cz)<30))continue;
    let kx=ex,kz=ez;for(let m=0;m<24&&islandElev(kx,kz)<.18;m++){kx-=fx*.5;kz-=fz*.5}kx-=fx*1.2;kz-=fz*1.2;if(blocked(kx,kz))continue;
    const yaw=Math.atan2(-fz,fx),b=mk(cx,cz,yaw,{});b.sy=yaw;b.anc=[cx,cz,.6];b.stk=[kx,heightAt(kx,kz)+.55,kz];b.bx=ex;b.bz=ez;
    const ky=heightAt(kx,kz);stakes.push([CY(.05,.06,.7,5),'#6b4a2a',[kx,ky+.3,kz]]);b.rope=[cx-fx*1.35,b.D.ry+.3,cz-fz*1.35,kx,ky+.55,kz];done=true}}}
 /* at anchor off the beaches and by the jetty: bow to the wind, the anchor a few metres upwind */
 const anc=[];for(const [n,o0] of [['Station 2',-110],['Station 1',-80],['Bulabog',-60]]){const L=sbLabel(n);if(!L)continue;const p=sbOffshore(L.x,L.z,1.6,30);if(p)for(const o of [o0,o0-25,o0+25,o0-50]){const x=p[0]+p[3]*o,z=p[1]-p[2]*o;if(seaDepth(x,z)>1.1&&seaDepth(x,z)<5&&dgFree(x,z,14)){anc.push([x,z]);break}}}
 if(typeof SB!=='undefined'&&SB.jetty&&SB.jetty.land){const J=SB.jetty;for(const sd of [1,-1])for(const k of [30,45,60]){const x=J.land[0]+J.ux*k-J.uz*sd*22,z=J.land[1]+J.uz*k+J.ux*sd*22;if(seaDepth(x,z)>1.1&&seaDepth(x,z)<6&&dgFree(x,z,12)){anc.push([x,z]);break}}}
 for(const [x,z] of anc){const b=mk(x,z,Math.atan2(W.z,-W.x),{});b.anc=[x-W.x*6,z-W.z*6,6.5]}
 if(stakes.length){const m=new THREE.Mesh(kit(stakes),kitMat);m.castShadow=true;scene.add(m);DG.stakes=m}
 const n=DG.list.length,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));
 DG.line=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#2b2622',transparent:true,opacity:.6,depthWrite:false}));DG.line.frustumCulled=false;scene.add(DG.line);
 for(let i=0;i<n;i++)DG.list[i].li=i;
 for(const b of DG.list)if(b.rope)dgSet(b,b.rope)}
function dgSet(b,q){const a=DG.line.geometry.attributes.position.array,o=b.li*6;if(q)for(let k=0;k<6;k++)a[o+k]=q[k];else for(let k=0;k<6;k++)a[o+k]=0;DG.line.geometry.attributes.position.needsUpdate=true}
/* taking a beached one: slide it down the beach and out until it floats, bow to the sea, motor down */
function dgLaunch(b){if(!b.beach)return;b.beach=0;for(const e of b.col||[])dgUncirc(e);b.col=null;if(b.li!=null)dgSet(b,null);
 let x=b.bx,z=b.bz;const gx=islandElev(x+2,z)-islandElev(x-2,z),gz=islandElev(x,z+2)-islandElev(x,z-2),gl=Math.hypot(gx,gz)||1,dx=-gx/gl,dz=-gz/gl;
 for(let k=0;k<80&&seaDepth(x,z)<.55;k++){x+=dx*.5;z+=dz*.5}x+=dx*1.2;z+=dz*1.2;
 b.x=x;b.z=z;b.yaw=Math.atan2(-dz,dx);b.vx=dx*1.2;b.vz=dz*1.2;b.r=0;b.y=b.vy=b.p=b.vp=b.q=b.vq=0;b.g.children[0].geometry=b.geoRun;
 b.g.position.set(x,b.D.ry,z);b.g.rotation.set(0,b.yaw,0);seaSplash(x,z,8,1.2)}
/* dinghy2: what makes it look fast. Above ~9 m/s it skips off the swell (a kick up, bow high, a slap of
   spray when it lands); a rooster tail of spray kicks up behind the motor and a broad white wake fans out. Drop pool is shared, so
   the rate is capped. */
function dgFast(b,dt){const D=b.D,au=Math.abs(b.u||0),c=Math.cos(b.yaw),s=Math.sin(b.yaw),k=Math.min(1,au/25);
 if(b.u>11){b.hop=(b.hop||0)-dt;if(b.hop<=0){b.hop=.45+Math.random()*1.1;b.vy+=.7+Math.random()*.9*k;b.vp+=.5+Math.random()*.5;b.slap=.35}}
 if(b.slap>0){b.slap-=dt;if(b.slap<=0){const a=D.cx+D.hl*.6;seaSplash(b.x+c*a,b.z-s*a,4,1+k)}}
 if(b.u>5){const a=D.cx-D.hl-.25,sx=b.x+c*a,sz=b.z-s*a;b.rt=(b.rt||0)+dt*au*3;
  while(b.rt>1){b.rt-=1;const j=(Math.random()-.5)*.5,bk=(2+Math.random()*3)*k;
   seaFx(SEA_FX.drop,sx+s*j,.2,sz+c*j,b.vx*.35-c*bk+s*j*1.5,(2.5+Math.random()*3.5)*k+.8,b.vz*.35+s*bk+c*j*1.5,.9+Math.random()*.9,0,1+Math.random()*.4)}
  b.wf=(b.wf||0)+dt*au*.9;while(b.wf>1){b.wf-=1;for(const sd of [-1,1])seaFx(SEA_FX.disc,sx+s*sd*.9,.06,sz+c*sd*.9,s*sd*2.2*k,0,c*sd*2.2*k,.5+k*.4,.8+k*.6,2.6)}}}
function dgStep(b,dt){if(b.dead){if(b.col){for(const e of b.col)dgUncirc(e);b.col=null}if(b.li!=null&&!b.gone){b.gone=1;dgSet(b,null)}return}
 if(b.man){if(b.anc){b.anc=null;b.sy=null;dgSet(b,null)}if(!b.camSet&&MODE&&MODE.B===b){b.camSet=1;MODE.camD=8.5;MODE.camH=3.2;toast('Dinghy: the fastest thing on the water (28 knots) · hold on!',2.2)}dgFast(b,dt);return}
 b.camSet=0;
 if(b.beach){b.x=b.bx;b.z=b.bz;b.vx=b.vz=b.r=0;b.g.position.set(b.bx,b.by,b.bz);b.g.rotation.set(b.bq,b.yaw,b.bp);return}
 if(!b.anc||Math.abs(b.x-focus.x)>400||Math.abs(b.z-focus.z)>400)return;
 const A=b.anc,dx=A[0]-b.x,dz=A[1]-b.z,d=Math.hypot(dx,dz);if(d>A[2]){const k=Math.min(1,dt*1.5)*(d-A[2])/d;b.vx+=dx*k;b.vz+=dz*k;b.vx*=1-Math.min(1,dt*.8);b.vz*=1-Math.min(1,dt*.8)}
 if(b.sy!=null){b.r+=wrapA(b.sy-b.yaw)*dt*1.6;b.r*=1-Math.min(1,dt*1.5);const c=Math.cos(b.yaw),s=Math.sin(b.yaw),K=b.stk;dgSet(b,[b.x-c*1.35,b.D.ry+b.y+.3,b.z+s*1.35,K[0],K[1],K[2]]);return}   /* dinghy2: at the shore */
 const W=BOAT.W,ty=Math.atan2(W.z,-W.x)+Math.sin(t*.13+b.li)*.25;b.r+=wrapA(ty-b.yaw)*dt*.35;
 const c=Math.cos(b.yaw),s=Math.sin(b.yaw),bx=b.x+c*(b.D.cx+1.4),bz=b.z-s*(b.D.cx+1.4),fl=islandH(A[0],A[1]);dgSet(b,[bx,b.D.ry+b.y+.28,bz,A[0],Math.min(-.3,fl),A[1]])}
//@@ 0800 s3BoatFuel, s3Swim
// ---- fuel for motor boats the player drives; sail boats need none
function s3BoatFuel(dt){const Bt=MODE&&MODE.name==='boat'?MODE.B:null;S3.noThr=false;
 if(!Bt||Bt.k||Bt.cat){if(!(MODE&&MODE.name==='plane'))s3Fuel(false);return}
 const cap=Bt.ship?300:Bt.lab==='speedboat'||Bt.cg||Bt.lab==='parasail boat'?120:180;if(Bt.fuel==null)Bt.fuel=cap;
 Bt.fuel-=dt*(.08+.92*Math.abs(Bt.thr||0));if(Bt.fuel<=0){Bt.fuel=0;Bt.thr=0;S3.noThr=true;if(!Bt.toldF){Bt.toldF=1;toast('Out of fuel: drifting',2.2)}}
 s3Fuel(true);const f=Bt.fuel/cap;S3.fuelEl.textContent='FUEL '+'▮'.repeat(Math.ceil(f*10))+'▯'.repeat(10-Math.ceil(f*10));S3.fuelEl.style.color=f<.2?'#ff7a7a':'#fffaf0'}
// ---- swimming stamina: ~60 s, ~25 s flat out, faster drain far from land; empty = you drown
function s3Swim(dt){const sw=!MODE&&!car.driving&&SEA.sw&&!CRIME.state;let el=S3.stEl;
 if(!el){el=S3.stEl=document.createElement('div');el.style.cssText='position:absolute;left:60px;top:78px;z-index:6;padding:4px 8px;border-radius:6px;background:rgba(27,22,34,.8);color:#9fd0ea;font:700 12px system-ui;display:none';(document.getElementById('frame')||document.body).appendChild(el)}
 if(S3.sta==null)S3.sta=1;
 if(S3.drown!=null){S3.drown+=dt;player.position.y=-S3.drown*.8;if(S3.drown>2.2){S3.drown=null;S3.sta=1;if(typeof LV2!=='undefined'&&LV2.on&&LV2.pileXZ&&!CRIME.state){const q=LV2.pileXZ;SEA.sw=false;if(pAnim.pose==='swim')pAnim.pose=undefined;player.position.set(q[0]+.6,heightAt(q[0]+.6,q[1]+.6),q[1]+.6);try{Object.assign(LV2.mate,{x:q[0]+1.5,z:q[1]+1})}catch(e){}FIGHT.hp=Math.max(FIGHT.hp,60);toast('A lifeguard dives in and drags you back to the beach. "Rest first, then swim, sir!"',3.4)}else die('drown')}return}
 if(!sw){S3.sta=Math.min(1,S3.sta+dt/8);el.style.display='none';S3.w30=S3.w10=0;return}
 {const big=typeof LV2!=='undefined'&&LV2.on;if(el._big!==big){el._big=big;el.style.font=big?'900 17px system-ui':'700 12px system-ui';el.style.padding=big?'6px 11px':'4px 8px';el.style.border=big?'2px solid #9fd0ea':''}}   /* 2.06 (bug #19): easy to see in the story */
 const p=player.position;if((S3.farT=(S3.farT||0)-dt)<=0){S3.farT=1;let land=false;for(let k=0;k<16&&!land;k++){const a=k/16*6.283;for(const r of [100,250,400])if(islandElev(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r)>0){land=true;break}}S3.far=!land}
 S3.sta-=dt*(K.shift?1/25:1/60)*(S3.far?2.2:1);el.style.display='block';const f=Math.max(0,S3.sta);el.textContent='BREATH '+'▮'.repeat(Math.ceil(f*10))+'▯'.repeat(10-Math.ceil(f*10));el.style.color=f<.3?'#ff7a7a':'#9fd0ea';
 if(f<.3&&!S3.w30){S3.w30=1;toast('Getting tired: head for shore or a boat',2)}if(f<.1&&!S3.w10){S3.w10=1;toast('Exhausted! You are going under',2)}
 if(S3.sta<=0){S3.drown=0;pAnim.walk=false;toast('Drowning…',2)}}
//@@ 1340 no boat shadows

/* no boat shadows: every 2 s, anything floating on the water (top-level scene objects over the sea, below 4 m) stops casting shadows */
setInterval(()=>{if(typeof scene==='undefined'||typeof islandElev!=='function')return;for(const o of scene.children){const p=o.position;if(p.y>4||p.y<-6||o.userData.nbs)continue;if(islandElev(p.x,p.z)>-.05)continue;o.userData.nbs=1;o.traverse(m=>{if(m.isMesh)m.castShadow=false})}},2000);
