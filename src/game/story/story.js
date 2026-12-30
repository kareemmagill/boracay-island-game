// Story mode: Shannon and Tox, Level 1, the guide, and turning the camera in the cut-scenes.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1930 PEACE, STORY, PKC, ORB, later
/* ---------- Level 1 · Intro (Beta 1.54): Shannon and Tox arrive at Cagban jetty port by bangka at midday, see the BORACAY
   letters, pick who leads, walk to the tricycle queue and ride to Nigi Nigi Nu Noos at Station 2 (OSM 11.95701 N 121.92739 E).
   PEACE turns off all fighting: no guns, punching, robbing or bribing. Vehicles take a third of the damage. Crashing into a
   car or a person brings the police, but reaching the hotel still wins. The side roads off the route are closed with
   barriers, and an invisible corridor keeps you within reach of the route. Tutorial cards explain each control once. ---------- */
var PEACE=false;
const STORY={on:false,lock:false,st:'',t:0,lead:null,mate:null,seen:{},HOTEL:{x:-284,z:1713},
 /* Kareem's pictures of the two of them, 19 Dec. pl = the figure you play, look = the same person drawn beside you; hero marks them for characters/figure.js.
    Shannon: red and orange scarf, loose blonde curls, black off-the-shoulder top.  Tox: worn leather tricorn, long black curls, braided goatee, a Polynesian
    sleeve on his right arm; an open holiday shirt for the trip over, shirtless after that */
 C:{sharon:{n:'Shannon',pl:{hero:'shannon',fem:1,shirt:'#1c1a20',topKind:'offshoulder',pants:'#f2efe6',high:1,hair:'#e6bd62',brow:'#a5793f',eye:'#5f8fae',long:1,curly:1,nohat:1,noshades:1,bandana:'#d0432a',skin:'#f2c8a8',earring:'#e8c04a'},
             look:{hero:'shannon',fem:1,skin:'#f2c8a8',top:'#1c1a20',topKind:'offshoulder',bottom:'#f2efe6',bottomKind:'shorts',high:1,hair:'#e6bd62',brow:'#a5793f',eye:'#5f8fae',long:true,curly:true,hat:'bandana',hatC:'#d0432a',earring:'#e8c04a'}},
    tox:{n:'Tox',pl:{hero:'tox',shirt:'#2f6fb0',open:1,pants:'#d8c9a0',nohat:1,noshades:1,tricorn:'#7c3f25',beard:'#16110f',braid:1,tribal:'#231d1f',neck:'#1d1714',bracelet:'#d4dae2',skin:'#b5763f',hair:'#16110f',eye:'#2a180e',smile:'grin',long:1,print:'#8fd3ff'},
             look:{hero:'tox',skin:'#b5763f',top:'#2f6fb0',topKind:'shirt',open:1,print:'#8fd3ff',bottom:'#d8c9a0',bottomKind:'shorts',hair:'#16110f',long:true,beard:'#16110f',braid:1,tribal:'#231d1f',neck:'#1d1714',bracelet:'#d4dae2',eye:'#2a180e',smile:'grin',hat:'tricorn',hatC:'#7c3f25'},
             pl2:{bare:1},look2:{topKind:'none'}}},
 /* what your partner has on now */
 wearing(k){try{if(typeof LV2!=='undefined'&&LV2.on)return LV2.out&&LV2.out[k]?LV2.out[k].lk:this.lk(k)}catch(e){}return this.C[k].look},
 /* the look for Level 2 on (Tox loses the shirt once he has arrived) */
 lk(k,pl){const c=this.C[k];return Object.assign({},pl?c.pl:c.look,(pl?c.pl2:c.look2)||{})},
 /* ---- world dressing, built for free roam too: the jetty port's arch, covered walkway, ticket booth and benches,
    the BORACAY letters by the exit, and the Nigi Nigi Nu Noos resort ---- */
 world(){const J=SB.jetty;try{if(J)this.port(J)}catch(e){console.warn('port',e)}try{this.hotel()}catch(e){console.warn('nigi',e)}},
 tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t},
 port(J){const g=new THREE.Group(),M=c=>toon({color:c}),bx=(w,h,d,c,x,y,z,ry)=>{const m=new THREE.Mesh(B(w,h,d),M(c));m.position.set(x,y,z);if(ry)m.rotation.y=ry;g.add(m);return m};
  const yaw=Math.atan2(J.ux,J.uz);   /* local +z runs from the shore out along the pier */
  const at=(s,lat)=>{const p=s>=0?sbOnPier(J,s,lat):[J.land[0]+J.ux*s+J.nx*lat,J.land[1]+J.uz*s+J.nz*lat];return p};
  /* covered walkway: the first 70 m of the pier, posts each side every 6 m under a green roof */
  const W0=3.2;for(let s=2;s<=70;s+=6)for(const sd of[-1,1]){const p=sbOnPier(J,s,0),x=p[0]+J.nx*W0*sd,z=p[1]+J.nz*W0*sd,y=heightAt(p[0],p[1]);bx(.18,3,.18,'#e8e2d4',x,y+1.5,z)}
  for(let s=2;s<70;s+=6){const p=sbOnPier(J,s+3,0),y=heightAt(p[0],p[1]);bx(7.4,.16,6.4,'#2f8a5a',p[0],y+3.05,p[1],yaw);bx(7.6,.12,.25,'#e8e2d4',p[0]+J.nx*0,y+2.92,p[1],yaw)}
  /* the arch at the shore end, CAGBAN JETTY PORT on its board (plain lettering, no logos) */
  const t=this.tex(512,96,(c,w,h)=>{c.fillStyle='#1d57a8';c.fillRect(0,0,w,h);c.fillStyle='#ffd34d';c.fillRect(0,h-10,w,10);c.fillStyle='#fff';c.font='bold 54px Arial Black,Impact,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('CAGBAN JETTY PORT',w/2,h/2-4)});
  const a0=at(-2,0),ay=heightAt(a0[0],a0[1]);for(const sd of[-1,1])bx(.5,4.6,.5,'#e8e2d4',a0[0]+J.nx*4.4*sd,ay+2.3,a0[1]+J.nz*4.4*sd,yaw);
  const brd=new THREE.Mesh(new THREE.BoxGeometry(9.4,1.3,.3),[M('#1d57a8'),M('#1d57a8'),M('#1d57a8'),M('#1d57a8'),new THREE.MeshBasicMaterial({map:t}),new THREE.MeshBasicMaterial({map:t})]);
  brd.position.set(a0[0],ay+4.9,a0[1]);brd.rotation.y=yaw+Math.PI;g.add(brd);
  /* ticket booth, a terminal fee window and benches beside the exit */
  const b0=at(-9,-9);const by=heightAt(b0[0],b0[1]);bx(3.2,2.6,2.4,'#f1ead8',b0[0],by+1.3,b0[1],yaw);bx(3.6,.2,2.8,'#c8322b',b0[0],by+2.7,b0[1],yaw);
  const bt=this.tex(256,64,(c,w,h)=>{c.fillStyle='#fff8e8';c.fillRect(0,0,w,h);c.fillStyle='#1b1622';c.font='bold 30px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('TERMINAL FEE',w/2,h/2)});
  const bl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.6),new THREE.MeshBasicMaterial({map:bt}));bl.position.set(b0[0]-J.nx*0+J.ux*1.22,by+2.1,b0[1]+J.uz*1.22);bl.rotation.y=yaw;g.add(bl);
  for(let k=0;k<4;k++){const p=at(-6-k*2.6,9);const y=heightAt(p[0],p[1]);bx(2.1,.12,.5,'#8a5a32',p[0],y+.48,p[1],yaw+Math.PI/2);bx(.1,.45,.4,'#3a3640',p[0],y+.22,p[1],yaw+Math.PI/2)}
  addCirc(b0[0],b0[1],1.6,0);
  /* the BORACAY letters: chunky cut-out letters, each painted with its own swirl of colour, on a white kerb */
  const L='BORACAY',cols=[['#a9c3e6','#6f8fc8'],['#e2553a','#b53a2e'],['#f0b84a','#d8892e'],['#3aa35a','#c8463a'],['#8a9ab8','#5d6e92'],['#f2cc3a','#d8a32a'],['#3b6fc8','#2a4e96']];
  /* the tricycle terminal: a paved car park beside the road out of the port, tricycles in marked bays and a row of motorbikes */
  try{const sh0=J.shed&&J.shed.position,LW=22,LD=9,lx=Math.cos(yaw),lz=-Math.sin(yaw),dx=Math.sin(yaw),dz=Math.cos(yaw);let L0=null,lb=1e9;
   const P0=(p,i,j)=>[p[0]+lx*i+dx*j,p[1]+lz*i+dz*j],rd=q=>roadTop(q[0],q[1])>-99;
   for(let s=-4;s>=-70;s-=1)for(let lat=-36;lat<=36;lat+=1){const p=at(s,lat);let ok=true;
    for(let i=-LW/2-.5;i<=LW/2+.5&&ok;i+=1.5)for(let j=-LD/2-.5;j<=LD/2+.5;j+=1.5){const q=P0(p,i,j);if(islandElev(q[0],q[1])<.3||pushOutB(q[0],q[1],.4)||rd(q)){ok=false;break}}
    if(!ok||(sh0&&Math.hypot(p[0]-sh0.x,p[1]-sh0.z)<16))continue;let nr=false;
    for(let i=-LW/2;i<=LW/2&&!nr;i+=2)for(const j of[-LD/2-3,LD/2+3])if(rd(P0(p,i,j))){nr=true;break}
    for(let j=-LD/2;j<=LD/2&&!nr;j+=2)for(const i of[-LW/2-3,LW/2+3])if(rd(P0(p,i,j))){nr=true;break}
    if(!nr)continue;const sc=-s+Math.abs(lat)*.3;if(sc<lb){lb=sc;L0=p}}
   if(L0){const y=heightAt(L0[0],L0[1]),P=(i,j)=>P0(L0,i,j);bx(LW,.08,LD,'#8f8b95',L0[0],y+.04,L0[1],yaw);
    for(const v of J.trikes)removeVeh(v);J.trikes.length=0;this.bikes=[];
    const fy=Math.atan2(-J.uz,J.ux);   /* every bay faces the sea */
    for(let k=0;k<6;k++){const i=-LW/2+1.9+k*3.4,q=P(i,-2);if(k<6){const r=P(i+1.7,-2);bx(.1,.02,4,'#f4f1ea',r[0],y+.09,r[1],yaw)}
     try{const ti=k%3?2:1,v=addVeh(ti,vehCi(ti,Math.random(),2),q[0],q[1],fy,'parked');J.trikes.push(v)}catch(e){}}
    for(let k=0;k<6;k++){const i=-LW/2+1.4+k*2.4,q=P(i,2.6),r=P(i+1.2,2.6);bx(.08,.02,2.4,'#f4f1ea',r[0],y+.09,r[1],yaw);try{const ti=k%2?1:2;this.bikes.push(addVeh(ti,vehCi(ti,Math.random(),2),q[0],q[1],fy,'parked'))}catch(e){}}
    /* TRICYCLE TERMINAL board on two posts, on the side by the road */
    const sl=rd(P(LW/2+3,0))?1:rd(P(-LW/2-3,0))?-1:0,bp=sl?P(sl*(LW/2+.4),0):P(0,-LD/2-.4),by=heightAt(bp[0],bp[1]),ry=sl?yaw+Math.PI/2:yaw;
    for(const o of[-2.6,2.6]){const q=sl?P(sl*(LW/2+.4),o):P(o,-LD/2-.4);bx(.16,3,.16,'#3a3440',q[0],by+1.5,q[1])}
    const bt=this.tex(512,96,(c,w,h)=>{c.fillStyle='#1f6b4a';c.fillRect(0,0,w,h);c.strokeStyle='#f4f1ea';c.lineWidth=6;c.strokeRect(5,5,w-10,h-10);c.fillStyle='#fff';c.font='bold 46px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('TRICYCLE TERMINAL',w/2,h/2+2)});
    const bm=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.05),new THREE.MeshBasicMaterial({map:bt,side:THREE.DoubleSide}));bm.position.set(bp[0],by+2.7,bp[1]);bm.rotation.y=ry;g.add(bm);
    this.lot={x:L0[0],z:L0[1],w:LW,d:LD,yaw}}else console.warn('lot: no room')}catch(e){console.warn('lot',e)}
  /* a clear patch of ground near the exit, out of the shed's way and clear of the trikes, with room in front to stand and look */
  const sx=yaw,ax=Math.cos(sx),az=-Math.sin(sx),fx=Math.sin(sx),fz=Math.cos(sx),sh=J.shed&&J.shed.position;let S0=null,bs=1e9;
  for(const [RK,RD,LM,ST] of [[10,4,12,3],[9,2,3,2],[8,1.5,1,1.5]]){if(S0)break;
  for(let s=-8;s>=-90;s-=ST)for(let lat=-36;lat<=36;lat+=ST){const p=at(s,lat);let ok=islandElev(p[0],p[1])>.3;
   for(let k=-8;k<=8&&ok;k+=2)for(const d of[-1,0,1,6,10])if(pushOutB(p[0]+ax*k+fx*d,p[1]+az*k+fz*d,.6)||islandElev(p[0]+ax*k+fx*d,p[1]+az*k+fz*d)<.2){ok=false;break}
   /* never on or beside a road: traffic and the route arrows must pass clear of the letters */
   for(let k=-RK;k<=RK&&ok;k+=2)for(let d=-RD;d<=RD;d+=RD/2){const x=p[0]+ax*k+fx*d,z=p[1]+az*k+fz*d;if(roadTop(x,z)>-99||vehPush(x,z,1)){ok=false;break}}
   if(ok&&this.lot){const L=this.lot,ex=p[0]-L.x,ez=p[1]-L.z,li=ex*Math.cos(L.yaw)-ez*Math.sin(L.yaw),lj=ex*Math.sin(L.yaw)+ez*Math.cos(L.yaw);if(Math.abs(li)<L.w/2+LM&&Math.abs(lj)<L.d/2+LM)ok=false}
   if(ok&&sh&&Math.hypot(p[0]-sh.x,p[1]-sh.z)<14)ok=false;if(ok)for(const v of J.trikes)if(Math.hypot(p[0]-v.x,p[1]-v.z)<10){ok=false;break}
   if(!ok)continue;const sc=Math.abs(s+22)+Math.abs(lat-10)*.6;if(sc<bs){bs=sc;S0=p}}}
  if(!S0)S0=at(-19,-13);const sy=heightAt(S0[0],S0[1]);   /* facing the people coming off the pier */
  const sg=new THREE.Group();sg.position.set(S0[0],sy,S0[1]);sg.rotation.y=sx;g.add(sg);
  const kerb=new THREE.Mesh(B(15.5,.45,1.6),M('#ecebe4'));kerb.position.set(0,.22,0);sg.add(kerb);
  for(let i=0;i<7;i++){const ch=L[i],[c1,c2]=cols[i];
   const tx=this.tex(128,160,(c,w,h)=>{const gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,c1);gr.addColorStop(.55,c2);gr.addColorStop(1,c1);c.fillStyle=gr;c.font='900 150px Arial Black,Impact,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(ch,w/2,h/2+8);
    c.globalCompositeOperation='source-atop';c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=10;for(let k=0;k<4;k++){c.beginPath();c.moveTo(-10,40+k*34);c.bezierCurveTo(40,10+k*34,80,70+k*34,140,30+k*34);c.stroke()}});
   const dark=this.tex(128,160,(c,w,h)=>{c.fillStyle=c2;c.font='900 150px Arial Black,Impact,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(ch,w/2,h/2+8)});
   const x=(i-3)*2.05;
   for(let k=0;k<6;k++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.6),new THREE.MeshBasicMaterial({map:k===0||k===5?tx:dark,alphaTest:.5,side:THREE.DoubleSide}));m.position.set(x,1.75,.3-k*.12);sg.add(m)}}
  for(let i=-7;i<=7;i+=1.4){const c=Math.cos(sx),s=Math.sin(sx);addCirc(S0[0]+c*i,S0[1]-s*i,.7,0)}
  this.sign={x:S0[0],z:S0[1],yaw:sx};
  /* 2.17 (Kareem): people walk round the BORACAY letters, not through them: crowd walkers whose beat crosses the sign are taken off it */
  {const ax=Math.cos(sx),az=-Math.sin(sx),cx=S0[0],cz=S0[1];let tries=0;const clr=()=>{const C=ISL.crowd;if(!C||!C.walkers){if(++tries<40)setTimeout(clr,500);return}let n=0;
    for(let i=0;i<C.walkers.length;i++){const w=C.walkers[i],q=w[0],q2=w[1];if(Math.min(q[0],q2[0])>cx+10||Math.max(q[0],q2[0])<cx-10||Math.min(q[2],q2[2])>cz+10||Math.max(q[2],q2[2])<cz-10)continue;
     const L=Math.hypot(q2[0]-q[0],q2[2]-q[2]),N=Math.max(2,Math.ceil(L/.4));for(let k=0;k<=N;k++){const f=k/N,x=q[0]+(q2[0]-q[0])*f-cx,z=q[2]+(q2[2]-q[2])*f-cz,u=x*ax+z*az,v=-x*az+z*ax;
      if(Math.abs(u)<8.2&&Math.abs(v)<1.4){C.wAttr.array[i*4+3]=0;n++;break}}}if(n)C.wAttr.needsUpdate=true;STORY.signCleared=n};clr()}
  /* and a guard every half second: anyone in the crowd who wanders into the letters (or stands in them) steps off the street; promoted people are pushed out like any wall */
  {const ax=Math.cos(sx),az=-Math.sin(sx),cx=S0[0],cz=S0[1];setInterval(()=>{try{const C=ISL.crowd;if(!C||document.hidden||Math.hypot(focus.x-cx,focus.z-cz)>150)return;
    let w=0,l=0;for(const c of crowdNear(cx,cz,10)){const x=c.x-cx,z=c.z-cz;if(Math.abs(x*ax+z*az)>8.4||Math.abs(-x*az+z*ax)>1.3)continue;
     if(c.kind==='w'){C.wAttr.array[c.i*4+3]=0;w++}else{C.lie.C.array[c.i*3+1]=-1000;l++}}if(w)C.wAttr.needsUpdate=true;if(l)C.lie.C.needsUpdate=true;STORY.signGuard=(STORY.signGuard|0)+w+l}catch(e){}},500)}
  scene.add(g);this.portG=g},
 /* Nigi Nigi Nu Noos: a Balinese-style garden resort. The map already has its footprint (a 6 m block): dress it as two
    storeys of dark timber and white render under a tall, steep thatched roof, with a carved entrance gate and its name board */
 /* 2.35 (bug #54): a small thatched roof: two slopes of three overlapping layers of cogon grass, a bundled ridge, crossed bamboo at each end.
    w along the ridge, d front to back, h high; it sits on y=0. One mesh */
 thatch(w,d,h,mat){const G=new THREE.Group(),a=Math.atan2(h,d/2),L=Math.hypot(h,d/2),put=(geo,c,x,y,z,rx,rz)=>{const m=new THREE.Mesh(geo,toon({color:c}));m.position.set(x,y,z);m.rotation.set(rx||0,0,rz||0);G.add(m)},CY=(r,l)=>new THREE.CylinderGeometry(r,r,l,7);
  for(const s of[-1,1]){for(let i=0;i<3;i++){const u=(i+.5)/3,l=L/3*1.42;put(B(w-i*.05,.1,l),['#a3854c','#b4965a','#c4a86c'][i],0,h*u+.05+i*.012,s*(d/2)*(1-u),s*(a-.09));put(B(w-i*.05+.02,.045,.05),'#8a6e3e',0,h*(i/3)+.055+i*.012,s*((d/2)*(1-i/3)+.015),0)}
   for(const e of[-1,1])put(CY(.04,L+.5),'#7a5a30',e*(w/2+.02),h/2+.1,s*d/4*.92,s*(a-Math.PI/2))}
  put(CY(.1,w+.12),'#8a6e3e',0,h+.1,0,0,Math.PI/2);const n=Math.max(3,Math.round(w/.9));for(let i=0;i<n;i++)put(B(.07,.17,.3),'#6e5228',-w/2+.25+i*(w-.5)/(n-1),h+.1,0);
  const r=new THREE.Mesh(mergeGroup(G),mat||kitMat);r.castShadow=true;return r},
 hotel(){const D=ISL.D;if(!D)return;const b=D.buildings.find(q=>/Nigi Nigi Nu Noos/i.test(q.n||''));if(!b)return;
  const n=b.p.length/2,P=[];for(let i=0;i<n;i++)P.push([b.p[2*i],-b.p[2*i+1]]);let cx=0,cz=0;for(const q of P){cx+=q[0]/n;cz+=q[1]/n}
  const e0=[P[1][0]-P[0][0],P[1][1]-P[0][1]],e1=[P[2][0]-P[1][0],P[2][1]-P[1][1]],L0=Math.hypot(...e0),L1=Math.hypot(...e1);let ry=Math.atan2(-e0[1],e0[0]);
  /* the gate faces the road the trike drops you on */try{const q=navSnap(navGraph('veh'),cx,cz);if(q&&(Math.sin(ry)*(q.x-cx)+Math.cos(ry)*(q.z-cz))<0)ry+=Math.PI}catch(e){}
  this.HOTEL={x:cx,z:cz};const g=new THREE.Group(),M=c=>toon({color:c}),y0=heightAt(cx,cz);g.position.set(cx,y0,cz);g.rotation.y=ry;
  const W=L0+.4,Dp=L1+.4,bx=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(B(w,h,d),M(c));m.position.set(x,y,z);g.add(m);return m};
  bx(W,3.1,Dp,'#f1ead8',0,1.55,0);bx(W+.3,.25,Dp+.3,'#5a3a24',0,3.2,0);bx(W,2.8,Dp,'#f1ead8',0,4.7,0);bx(W+1.6,.18,Dp+1.6,'#5a3a24',0,3.35,0);
  for(const sx of[-1,1])for(const sz of[-1,1])bx(.32,6.2,.32,'#4a2e1c',sx*(W/2+.05),3.1,sz*(Dp/2+.05));
  for(let k=-2;k<=2;k++){bx(.9,1.3,.06,'#3b2a20',k*(W/5),4.8,Dp/2+.03);bx(.9,1.6,.06,'#3b2a20',k*(W/5),1.6,Dp/2+.03)}
  /* the steep thatch: a four-sided pyramid, the eaves well out past the walls, with a second little roof cap on top */
  const roof=new THREE.Mesh(new THREE.ConeGeometry(Math.max(W,Dp)*.86,5.2,4,1).rotateY(Math.PI/4),M('#b89a5e'));roof.scale.set(W/Math.max(W,Dp),1,Dp/Math.max(W,Dp));roof.position.y=6.1+2.6;g.add(roof);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(.9,1.2,4),M('#8a6e3e'));cap.rotation.y=Math.PI/4;cap.position.y=11.6;g.add(cap);
  /* the gate and name board on the path side, and frangipani and palms in the garden */
  const nt=this.tex(512,128,(c,w,h)=>{c.fillStyle='#3b2a20';c.fillRect(0,0,w,h);c.strokeStyle='#d8b56a';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#f6e7c2';c.textAlign='center';c.textBaseline='middle';
   c.font='bold 46px Georgia,serif';c.fillText('Nigi Nigi Nu Noos',w/2,52);c.font='italic 26px Georgia,serif';c.fillText('"e" Nu Nu Noos · Beach Resort',w/2,98)});
  const gz=Dp/2+3.2;for(const sx of[-1,1])bx(.7,3,.7,'#7a6a58',sx*2.2,1.5,gz);bx(5.4,.5,.9,'#5a3a24',0,3.2,gz);
  const gr=this.thatch(6.2,2.3,1.15,toon({vertexColors:true,flatShading:true,side:THREE.DoubleSide,transparent:true}));gr.position.set(0,3.42,gz);g.add(gr);this.gateRoof=gr;
  const nb=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.9),new THREE.MeshBasicMaterial({map:nt}));nb.position.set(0,2.5,gz+.4);g.add(nb);
  const nb2=nb.clone();nb2.rotation.y=Math.PI;nb2.position.z=gz-.4;g.add(nb2);
  for(const [x,z] of[[-W/2-2,Dp/2+1.5],[W/2+2,Dp/2+1.2],[-W/2-1.5,-Dp/2-1],[W/2+1.8,-Dp/2-1.4]]){bx(.18,1.6,.18,'#6a5a4a',x,.8,z);const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.9,0),M('#3f8a3c'));f.position.set(x,1.9,z);g.add(f);
   for(let k=0;k<4;k++){const fl=new THREE.Mesh(new THREE.IcosahedronGeometry(.12,0),M(k%2?'#fff4e0':'#ffd0dc'));fl.position.set(x+Math.cos(k*1.6)*.7,2.2+Math.sin(k)*.2,z+Math.sin(k*1.6)*.7);g.add(fl)}}
  scene.add(g);this.hotelG=g;
  /* the room door on the front wall, for Level 2 */bx(1.1,2.2,.1,'#6a3f24',0,1.1,Dp/2+.06);bx(.3,.18,.04,'#d8b56a',0,2.05,Dp/2+.13);
  const c=Math.cos(ry),s=Math.sin(ry);this.DOOR={x:cx+s*gz,z:cz+c*gz};this.HG={cx,cz,ry,W,Dp,gz}
  /* more Nigi Nigi signs wherever you come into the resort: at the road entrance and at the beach entrance */
  this.signs=[];const post=(x,z,face)=>{if(pushOutB(x,z,1.4))return;const sg=new THREE.Group(),y=heightAt(x,z);sg.position.set(x,y,z);sg.rotation.y=face;
   const p=(w,h,d,col,px,py,pz)=>{const m=new THREE.Mesh(B(w,h,d),M(col));m.position.set(px,py,pz);m.castShadow=true;sg.add(m)};for(const sx of[-1,1])p(.22,2.6,.22,'#4a2e1c',sx*1.75,1.3,0);p(4,.14,.4,'#5a3a24',0,2.65,0);
   const r=this.thatch(4.5,1.35,.6);r.position.y=2.7;sg.add(r);
   for(const k of[1,-1]){const b=new THREE.Mesh(new THREE.PlaneGeometry(3.3,.82),new THREE.MeshBasicMaterial({map:nt}));b.position.set(0,1.95,k*.13);if(k<0)b.rotation.y=Math.PI;sg.add(b)}
   p(3.4,.9,.2,'#3b2a20',0,1.95,0);scene.add(sg);this.signs.push(sg);try{addCirc(x+Math.cos(face)*1.75,z-Math.sin(face)*1.75,.25,0);addCirc(x-Math.cos(face)*1.75,z+Math.sin(face)*1.75,.25,0)}catch(e){}};
  try{const q=navSnap(navGraph('veh'),cx,cz);if(q){const dx=q.x-cx,dz=q.z-cz,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;let x=q.x-ux*3.2,z=q.z-uz*3.2;
    if(roadTop(x,z)>-99){x-=ux*1.5;z-=uz*1.5}x+=-uz*3.5;z+=ux*3.5;post(x,z,Math.atan2(ux,uz))}}catch(e){console.warn('road sign',e)}
  try{for(let d=8;d<300;d+=2){const x=cx-d,z=cz;if(islandElev(x,z)<0){this.BEACH={x,z};for(let b=6;b<20;b+=2){const bx2=x+b;if(!pushOutB(bx2,z,1.4)&&roadTop(bx2,z)<=-99){post(bx2,z,-Math.PI/2);break}}break}}}catch(e){console.warn('beach sign',e)}
 },
 /* ---- the level ---- */
 begin(){if(this.on)return;try{NET.lvStart(1)}catch(e){}this.les={};this.lesHook();const J=SB.jetty;if(!J||!this.sign){toast('Level 1 could not find the jetty port: playing free roam',3);return}
  this.on=true;PEACE=true;this.J=J;document.body.classList.add('story');
  if(!this.hk){this.hk=1;CRIME.on('busted',()=>this.fail());CRIME.on('died',()=>this.fail())}
  DEMO._put(J.land[0]-J.ux*4,J.land[1]-J.uz*4,0);
  try{TOD.go(1,true);TOD.t=TOD.LEN[1]/5.5}catch(e){}   /* 12:00 midday; the clock stands still during the level */
  /* a few motorbikes and scooters parked beside the tricycle queue */
  try{if(false){this.bikes=[];let n=0;for(const v of this.J.trikes){if(n>=4)break;const px=Math.sin(v.yaw),pz=Math.cos(v.yaw);for(const sd of[3.2,-3.2]){const x=v.x+px*sd,z=v.z+pz*sd;if(pushOutB(x,z,.8)||vehPush(x,z,.9)||islandElev(x,z)<.2)continue;this.bikes.push(addVeh(n%2?6:5,n%3,x,z,v.yaw,'parked'));n++;break}}}}catch(e){console.warn('bikes',e)}
  try{equip(0)}catch(e){}try{setHeat(0)}catch(e){}try{wpClear()}catch(e){}try{addCash(250000-CRIME.cash)}catch(e){}   /* they arrive flush: ₱250,000 */
  if(car.spawned){car.root.visible=false;car.spawned=false;car.driving=false}
  try{this.route()}catch(e){console.warn('story route',e)}
  /* tricycles waiting for fares right outside the port exit, beside the road and spaced out */
  try{const P=this.pts;if(P&&!this.queue){this.queue=[];let acc=0;for(let i=1;i<P.length&&this.queue.length<5&&acc<90;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
    for(let d=0;d<L&&this.queue.length<5;d+=5.5){if(acc+d<12)continue;const cx=a[0]+ux*d,cz=a[1]+uz*d;let put=null;
     for(const o of[4.5,6,7.5,-4.5,-6,-7.5]){const x=cx-uz*o,z=cz+ux*o;if(islandElev(x,z)<.3||pushOutB(x,z,.9)||vehPush(x,z,1.8)||roadTop(x,z)>-99)continue;put=[x,z];break}
     if(put){const ti=this.queue.length%2?1:2;this.queue.push(addVeh(ti,vehCi(ti,Math.random(),2),put[0],put[1],Math.atan2(ux,uz),'parked'))}}acc+=L}
   const R=this.queue[0];if(R){this.rec=R;const fx=Math.sin(R.yaw),fz=Math.cos(R.yaw);
    for(const v of[...VEH]){if(v===R||v.mode!=='parked')continue;const dx=v.x-R.x,dz=v.z-R.z,f=dx*fx+dz*fz,l=dx*fz-dz*fx;
     if(f>-2&&f<20&&Math.abs(l)<2.8){const sd=l>=0?1:-1,nx=R.x+fx*f+fz*sd*3.4,nz=R.z+fz*f-fx*sd*3.4;
      if(islandElev(nx,nz)>.3&&!pushOutB(nx,nz,.9)&&roadTop(nx,nz)<-99){v.x=nx;v.z=nz;try{v.mesh.position.x=nx;v.mesh.position.z=nz}catch(e){}}else{try{removeVeh(v)}catch(e){}const qi=this.queue.indexOf(v);if(qi>0)this.queue.splice(qi,1)}}}}}}catch(e){console.warn('queue',e)}
  this.boat()},
 /* the bangka ride in: the camera sits behind the boat as it comes alongside the pier */
 boat(){const J=this.J,F=J.ferries[0];this.st='boat';this.t=0;this.lock=true;player.visible=false;
  const m=this.bangka();scene.add(m);this.bm=m;
  /* in from the open sea, coming alongside the berth at the pier's outer end */const sd=J.side||1;this.B1=[J.dock[0]+J.nx*sd*9,J.dock[1]+J.nz*sd*9];   /* 2.04: berth far enough out that the outriggers clear the pier */this.B0=[this.B1[0]+J.ux*150+J.nx*sd*40,this.B1[1]+J.uz*150+J.nz*sd*40];this.byaw=Math.atan2(-(this.B1[1]-this.B0[1]),this.B1[0]-this.B0[0]);
  /* Shannon and Tox stand at the bow, taking it all in; the other day-trippers sit on the benches facing forward */
  this.bp=[];const sit=(look,x,z)=>{const M=personModel(look);m.add(M.g);M.g.position.set(x,BK.seat-.9,z);M.g.rotation.y=Math.PI/2;M.legs[0].rotation.x=M.legs[1].rotation.x=-1.35;M.arms[0].rotation.x=M.arms[1].rotation.x=-.35;this.bp.push(M.g);return M},BK=m.userData;
  for(const [k,z] of[['sharon',-.38],['tox',.38]]){const M=personModel(this.C[k].look);m.add(M.g);M.g.position.set(BK.rows[0]+1.05,.66,z);M.g.rotation.y=Math.PI/2;this.bp.push(M.g)}
  let n=0;for(let r=0;r<BK.rows.length;r++)for(const z of[-.42,.42]){if((r*7+(z>0?3:0))%5===0)continue;try{sit(LOOKS[(n*5+r*3)%LOOKS.length],BK.rows[r],z)}catch(e){}n++}
  this.skipB=this.btn('SKIP ▸','storySkip',()=>this.land());
  this.tut=0;try{ORB.swept=0;ORB.zLo=ORB.zHi=ORB.z=1}catch(e){}
  this.card('Arriving at Boracay','<span class="duoF big"><img src="'+TOX_IMG+'" alt="Tox"><img src="'+SHARON_IMG+'" alt="Shannon"></span>'+'Shannon and Tox ride the bangka across from Caticlan to Cagban jetty port.<em class="tutLine">Let\'s look around: swipe and pinch</em><span class="tutOk"><button class="tick" aria-label="OK">✔</button><i class="tf"></i></span>',0,0,'scTop tutCard');
  const c=document.getElementById('storyCard'),go=e=>{if(e)e.stopPropagation();if(this.tut)return;this.tut=1;this.card(null);this.lesson('swipe')};if(c){const b=c.querySelector('.tick');if(b)b.onclick=go;const x=c.querySelector('.scX');if(x)x.addEventListener('pointerdown',go)}},
 /* the bangka lessons: a finger swiping left and right (turn the view), then two fingers pinching from the corners (zoom).
    Each has a box that turns green with a tick when you've done it; the bangka waits offshore until both are done */
 lesson(k){let h=document.getElementById('tutH');if(h)h.remove();{const o=document.getElementById('tutP');if(o)o.remove()}if(!k)return;h=document.createElement('div');h.id='tutH';h.className='t'+k;
  const tip='<svg viewBox="0 0 60 80"><path d="M22 76 C14 60 8 52 12 46 C16 41 22 46 24 50 L24 14 C24 6 36 6 36 14 L36 38 C44 36 52 40 50 50 L46 76 Z" fill="#e8372c" stroke="#1b1622" stroke-width="4" stroke-linejoin="round"/></svg>';
  /* 2.07 (bug #22): the hints sit a quarter of the way up the screen, off the picture; the pinch fingers travel from the top
     quarter to the bottom quarter, with the words: together = zoom OUT, apart = zoom IN */
  if(k!=='swipe'){const P=document.createElement('div');P.id='tutP';P.innerHTML='<div class="q q1">'+tip+'</div><div class="q q2">'+tip+'</div><div class="w wo">ZOOM OUT<small>fingers together</small></div><div class="w wi">ZOOM IN<small>fingers apart</small></div>';(document.getElementById('frame')||document.body).appendChild(P);this.lessonP=P}
  h.innerHTML=(k==='swipe'?'<div class="tz"><i class="al">◀</i><div class="fs">'+tip+'</div><i class="ar">▶</i></div>':'')+'<div class="tb"><b class="box"></b><span>'+(k==='swipe'?'Swipe to turn the view all the way round Shannon and Tox':'Pinch with two fingers to zoom all the way out')+'</span></div>';
  (document.getElementById('frame')||document.body).appendChild(h);this.lessonK=k},
 lessonStep(dt){if(!this.tut||this.tut>=3)return;const k=this.lessonK,pr=k==='swipe'?Math.min(1,ORB.swept/(2*Math.PI)):Math.min(1,Math.max(0,(ORB.zHi-1)/(ORB.ZMAX-.15-1))),done=pr>=1;   /* 2.04: a full turn, and zoomed right out */
  {const bx=document.querySelector('#tutH .box');if(bx&&!this.lessonOk)bx.style.background='linear-gradient(0deg,#7bd46a '+Math.round(pr*100)+'%,#fff '+Math.round(pr*100)+'%)'}
  if(done&&!this.lessonOk){this.lessonOk=1;const h=document.getElementById('tutH');if(h)h.classList.add('ok');{const P=document.getElementById('tutP');if(P)P.style.opacity='.3'}try{SFX.P.way()}catch(e){}
   setTimeout(()=>{this.lessonOk=0;if(this.st!=='boat')return;if(k==='swipe'){this.tut=2;this.lesson('pinch')}else{this.tut=3;this.lesson(null);toast('Here we go: Boracay!',2)}},900)}},
 /* the open passenger bangka they arrive on: its shape is in boat-shapes.js */
 bangka(){const g=new THREE.Group(),rows=[];for(let x=3.6;x>-4.6;x-=1.15)rows.push(x);const m=new THREE.Mesh(BSHAPE.open(rows),kitMat);m.castShadow=m.receiveShadow=true;g.add(m);g.userData={seat:1.02,rows};return g},
 boatStep(dt){const J=this.J,m=this.bm,T=14;if((this.tut||0)<3){this.t=Math.min(this.t,T*.62);try{this.lessonStep(dt)}catch(e){}}const k=Math.min(1,this.t/T),e=1-Math.pow(1-k,2.2);
  const x=this.B0[0]+(this.B1[0]-this.B0[0])*e,z=this.B0[1]+(this.B1[1]-this.B0[1])*e;m.position.set(x,-.15+seaWave(x,z)*.6,z);m.rotation.set(0,this.byaw,Math.sin(this.t*1.1)*.02);
  try{const D=WAKE.dim(m.children[0].geometry),h=this.wkP;if(h&&dt>0){const v=Math.hypot(x-h[0],z-h[1])/dt;this.wkV=(this.wkV==null?v:this.wkV+(v-this.wkV)*Math.min(1,dt*3));WAKE.boat(m,x,z,this.byaw,this.wkV,D,D.out)}this.wkP=[x,z]}catch(e){}
  if(this.t>=T+1.2)this.land()},
 /* dropped off on the shore: the camera turns to the BORACAY letters, then you choose who leads */
 land(){if(this.st!=='boat')return;try{ORB.z=1;ORB.a=0;ORB.d=null}catch(e){}try{this.lesson(null)}catch(e){}this.tut=3;this.st='sign';this.t=0;if(this.bm){scene.remove(this.bm);this.bm=null}this.kill('storySkip');this.card(null);
  const J=this.J,S=this.sign,fx=Math.sin(S.yaw),fz=Math.cos(S.yaw),p=[S.x+fx*11,S.z+fz*11];DEMO._put(p[0],p[1],Math.atan2(-fx,-fz));player.visible=false;
  /* Shannon (blonde, long hair) and Tox (tricorn hat) side by side, facing the camera with the BORACAY letters behind */
  try{this.duoP={x:p[0],z:p[1]};this.duo=[];const ux=-fx,uz=-fz,px=-uz,pz=ux;let i=0;for(const k of['sharon','tox']){const M=personModel(this.C[k].look),sd=i++?.55:-.55,x=p[0]+px*sd,z=p[1]+pz*sd;M.g.position.set(x,Math.max(0,heightAt(x,z)),z);M.g.rotation.y=Math.atan2(fx,fz);M.g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.noCut=1}});scene.add(M.g);this.duo.push(M.g)}}catch(e){console.warn('duo',e)}
  /* 2.17 (Kareem): WELCOME TO BORACAY! sits exactly where SELECT CHARACTER will be: the same overlay, with the cards laid out but invisible */
  this.card(null);try{const w=document.createElement('div');w.id='storyPick';w.className='welc';w.style.pointerEvents='none';w.style.background='none';
   w.innerHTML='<h2>WELCOME TO BORACAY!</h2><div class="duo2" style="visibility:hidden"><button><img src="'+TOX_CARD+'" alt=""><b>TOX</b></button><button><img src="'+SHARON_CARD+'" alt=""><b>SHANNON</b></button></div>';
   (document.getElementById('frame')||document.body).appendChild(w)}catch(e){this.card('Welcome to Boracay!','',0)}},
 signStep(){if(this.t>3.4&&this.st==='sign'){this.st='pick';this.picker()}},
 picker(){{const w=document.querySelector('#storyPick.welc');if(w)w.remove()}const o=document.createElement('div');o.id='storyPick';
  const bust=(fem)=>'<svg viewBox="0 0 120 130" width="120" height="130"><path d="M20 128 C20 96 40 86 60 86 C80 86 100 96 100 128 Z" fill="none" stroke="#1b1622" stroke-width="5"/>'+
   '<ellipse cx="60" cy="52" rx="24" ry="29" fill="none" stroke="#1b1622" stroke-width="5"/>'+(fem?'<path d="M34 50 C30 20 90 20 86 50 C92 72 96 92 86 104 M34 50 C28 72 24 92 34 104" fill="none" stroke="#1b1622" stroke-width="5" stroke-linecap="round"/>':
   '<path d="M36 44 C36 22 84 22 84 44 C76 36 50 34 36 44 Z" fill="none" stroke="#1b1622" stroke-width="5" stroke-linejoin="round"/>')+'</svg>';
  o.innerHTML='<h2>SELECT CHARACTER</h2><div class="duo2"><button data-k="tox"><img src="'+TOX_CARD+'" alt="Tox"><b>TOX</b></button><button data-k="sharon"><img src="'+SHARON_CARD+'" alt="Shannon"><b>SHANNON</b></button></div>';
  (document.getElementById('frame')||document.body).appendChild(o);this.card(null);
  try{const D=this.duo,v=new THREE.Vector3();if(D&&D.length===2){pcam.updateMatrixWorld();const sx=g=>v.setFromMatrixPosition(g.matrixWorld).project(pcam).x,w=o.querySelector('.duo2');if(sx(D[1])<sx(D[0]))w.insertBefore(w.querySelector('[data-k=tox]'),w.firstChild);else w.insertBefore(w.querySelector('[data-k=sharon]'),w.firstChild)}}catch(e){}   /* 2.16: cards in the same order as the 3D pair (left one first) */
  o.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();o.remove();this.pick(b.dataset.k)})},
 pick(k){this.runT=0;this.runOn=true;this.runL=performance.now();for(const g of this.duo||[])scene.remove(g);this.duo=null;this.duoP=null;player.visible=true;this.lead=k;try{localStorage.setItem('boracay.lead',k)}catch(e){}const mk=k==='sharon'?'tox':'sharon';try{PL3D.look=Object.assign({},this.C[k].pl);PL3D.rebuild?PL3D.rebuild():(()=>{for(const q in PL3D.v){const v=PL3D.v[q];player.remove(v.g);v.rig.mesh.geometry.dispose()}PL3D.v={};PL3D.cur=null;PL3D.ok=null})()}catch(e){console.warn('story look',e)}
  this.mate=sbPerson(this.C[mk].look,null);const p=player.position;Object.assign(this.mate,{x:p.x+1.2,z:p.z+1,st:'walk',hd:0,mk});this.mate.R.mesh.visible=true;try{CASES.couple(this.mate)}catch(e){}
  this.lock=false;this.st='walk';this.t=0;
  /* 2.04: the bangka lesson's pinch also zoomed the game camera right out (straight down from high up); start the walk close behind the two of them,
     facing the tricycle rank */
  try{chase.zoom=.55;chase.off=0;CAMX.aR=0;CAMX.aY=0;CAMX.aOut=CAMX.aIn=0;CAMX.d=0;const J=this.J,T=J&&J.trikes&&J.trikes.find(v=>v&&!v.dead);if(T){const h=Math.atan2(T.x-p.x,T.z-p.z);pAnim.head=h;player.rotation.y=0}}catch(e){}   /* 2.34 (bugs #42, #43): player.rotation.y used to be set to h too and stayed there, so the one you play walked up to 90° sideways all through Level 1 */
  this.hint('tap','Drag your thumb to walk')},   /* 2.19: walking is thumb-drag since 2.13 (there is no tap to walk) */
 /* ---- the companion: walks a step behind, rides along in the sidecar or on the back ---- */
 OKV:[1,2],L2V:[1,2,5,6,7,8,18,19],TWO:[5,6,7,18,19],okv(){return typeof LV2!=='undefined'&&LV2.on?this.L2V:this.OKV},BIKE:[],   /* Level 1 rides: tricycles and e-trikes only */
 /* on a motorbike the partner follows on a second bike along the lead's own track, 7 m back; it never takes damage */
 bike(dt){const P=this.mate,on=car.driving&&car.spawned&&(typeof LV2!=='undefined'&&LV2.on?this.TWO:this.BIKE).includes(car.type);   /* Level 2: on a bike or motorbike, your partner finds one too and rides close behind */
  if(!on){if(this.fb){scene.remove(this.fb.m);this.fb=null;this.trail=null}return false}
  if(!this.fb||this.fb.c!==car){if(this.fb)scene.remove(this.fb.m);const ti=car.type,T=VT[ti],m=new THREE.Mesh(vehGeo(ti,car.ci||0,null,false),vehMat);m.rotation.order='YXZ';m.castShadow=true;scene.add(m);
   try{const sd=T.seat||[0,.9,0],sg=seatedGroup(this.wearing(P.mk),sd,!!T.ride);m.add(sg.g||sg)}catch(e){console.warn('mate bike',e)}
   this.fb={m,c:car};const fx=Math.cos(car.yaw),fz=-Math.sin(car.yaw);this.trail=[[car.x-fx*7,car.z-fz*7],[car.x,car.z]];P.R.mesh.visible=false}
  const tr=this.trail,L=tr[tr.length-1];if(Math.hypot(car.x-L[0],car.z-L[1])>.4){tr.push([car.x,car.z]);if(tr.length>200)tr.shift()}
  let need=7,i=tr.length-1,x=car.x,z=car.z,yw=car.yaw;for(;i>0;i--){const a=tr[i],b=tr[i-1],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>=need){const k=need/d;x=a[0]+(b[0]-a[0])*k;z=a[1]+(b[1]-a[1])*k;yw=Math.atan2(-(a[1]-b[1]),a[0]-b[0]);need=0;break}need-=d}
  if(need>0){x=tr[0][0];z=tr[0][1];if(tr.length>1)yw=Math.atan2(-(tr[1][1]-tr[0][1]),tr[1][0]-tr[0][0])}
  const m=this.fb.m;m.position.set(x,Math.max(islandH(x,z),.2),z);m.rotation.set(0,yw,0);P.x=x;P.z=z;return true},
 /* on a skateboard: your partner finds a board too and rolls along just behind */
 skate(dt){const P=this.mate,on=typeof MODE!=='undefined'&&MODE&&MODE.name==='skate'&&MODE.S;
  if(!on){if(this.fs){scene.remove(this.fs.g);this.fs=null;this.strail=null;P.x=player.position.x+1.2;P.z=player.position.z+.8;P.R.mesh.visible=true}return false}
  const S=MODE.S;if(!this.fs){const g=new THREE.Group(),bd=new THREE.Mesh(B(.26,.05,.85),toon({color:'#e8452c'}));bd.position.y=.12;g.add(bd);for(const z of[-.28,.28])for(const x of[-.1,.1]){const w=new THREE.Mesh(B(.06,.07,.07),toon({color:'#f4efe4'}));w.position.set(x,.05,z);g.add(w)}
   let lk=this.C[P.mk].look;try{if(typeof LV2!=='undefined'&&LV2.on&&LV2.out&&LV2.out[P.mk])lk=LV2.out[P.mk].lk}catch(e){}const M=personModel(lk);M.g.position.y=.12;M.g.rotation.y=Math.PI/2;M.legs[0].rotation.x=.25;M.legs[1].rotation.x=-.25;M.arms[0].rotation.z=.6;M.arms[1].rotation.z=-.6;g.add(M.g);scene.add(g);this.fs={g,M};P.R.mesh.visible=false;this.strail=[[S.x,S.z]]}
  const tr=this.strail,L=tr[tr.length-1];if(Math.hypot(S.x-L[0],S.z-L[1])>.3){tr.push([S.x,S.z]);if(tr.length>200)tr.shift()}
  let need=3,x=S.x,z=S.z,yw=S.yaw;for(let i=tr.length-1;i>0;i--){const a=tr[i],b=tr[i-1],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>=need){const k=need/d;x=a[0]+(b[0]-a[0])*k;z=a[1]+(b[1]-a[1])*k;yw=Math.atan2(-(a[1]-b[1]),a[0]-b[0]);need=0;break}need-=d}
  if(need>0){x=tr[0][0];z=tr[0][1]}
  const sx=Math.sin(yw)*.9,sz=Math.cos(yw)*.9;x+=sx;z+=sz;   /* a little off to one side */
  this.fs.g.position.set(x,Math.max(0,heightAt(x,z)),z);this.fs.g.rotation.set(0,yw,Math.sin(this.t*3||0)*.04);P.x=x;P.z=z;return true},
 /* on a horse: your partner climbs up behind you (two on one horse is fine) */
 horse(dt){const P=this.mate,on=typeof MODE!=='undefined'&&MODE&&MODE.name==='horse'&&MODE.H&&MODE.H.M;
  if(!on){if(this.fh){try{this.fh.p.remove(this.fh.g)}catch(e){}this.fh=null;const q=player.position;P.x=q.x+1.2;P.z=q.z+.8;P.R.mesh.visible=true}return false}
  const H=MODE.H;if(!this.fh||this.fh.h!==H){if(this.fh)try{this.fh.p.remove(this.fh.g)}catch(e){}let lk=this.C[P.mk].look;try{if(typeof LV2!=='undefined'&&LV2.on&&LV2.out&&LV2.out[P.mk])lk=LV2.out[P.mk].lk}catch(e){}
   const M=personModel(lk),body=H.M.body;M.g.position.set(0,-.42,-.5);for(const [i,l] of M.legs.entries()){l.rotation.x=-1.3;l.rotation.z=(i?1:-1)*.35;if(l.knee)l.knee.rotation.x=1.1}M.arms[0].rotation.x=M.arms[1].rotation.x=-1.1;body.add(M.g);this.fh={g:M.g,p:body,h:H};P.R.mesh.visible=false}
  P.x=H.x;P.z=H.z;return true},
 mateStep(dt){const P=this.mate;if(!P)return;const near=true;if(this.mateKayak&&MODE)return;
  if(this.horse(dt))return;
  if(this.skate(dt))return;
  if(this.bike(dt))return;
  if(car.driving){if(!P.ride){P.R.mesh.visible=false;try{const T=VT[car.type],q=mateSeat(T),sgp=seatedGroup(this.wearing(P.mk),[q[0],q[1]-T.rideH,q[2]],q[3]);P.ride=sgp.g||sgp;car.body.add(P.ride);P.rideOn=car.body}catch(e){console.warn('mate ride',e);P.ride=1}}return}
  if(!P.ride&&!P.R.mesh.visible){P.R.mesh.visible=true;const s=Math.sin(car.yaw),c=Math.cos(car.yaw);P.x=car.x+s*1.8;P.z=car.z+c*1.8}
  if(P.ride){if(P.ride!==1&&P.rideOn)P.rideOn.remove(P.ride);P.ride=null;P.R.mesh.visible=true;const s=Math.sin(car.yaw),c=Math.cos(car.yaw);P.x=car.x+s*1.8;P.z=car.z+c*1.8}
  /* side by side on the lead's right, holding hands: the partner matches the lead's own steps, then closes the gap */
  const p=player.position,hd=pAnim.head||0,tx=p.x-Math.cos(hd)*.62,tz=p.z+Math.sin(hd)*.62,dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);
  const lp=this.lp||[p.x,p.z],vx=(p.x-lp[0])/Math.max(dt,1e-3),vz=(p.z-lp[1])/Math.max(dt,1e-3);this.lp=[p.x,p.z];const lv=Math.min(9,Math.hypot(vx,vz)),swim=typeof SEA!=='undefined'&&SEA.sw&&seaDepth(P.x,P.z)>.9;
  if(d>25){P.x=tx;P.z=tz}else if(!swim){const k=Math.min(1,dt*(d>3?2:5));let nx=P.x+(lv<9?vx*dt:0)+dx*k,nz=P.z+(lv<9?vz*dt:0)+dz*k;const o=pushOutB(nx,nz,.25);if(o){nx+=o[0];nz+=o[1]}P.x=nx;P.z=nz}
  const walking=lv>.3||d>.6;if(!swim)P.hd=d>1.5?Math.atan2(dx,dz):hd;if(walking)P.ph+=dt*Math.max(lv,1.2)*2.6;
  const M=P.M;
  if(swim){/* 2.35 (bug #56): in the sea, each with their own water: about two and a half metres off the lead's right, drifting a little nearer and
     further, ahead and behind. Shannon does the breaststroke, Tox the crawl */
   const sh=SEA.sh||hd,T=this.t+(LV2.t||0),of=2.5+.35*Math.sin(T*.37),al=-.35+.55*Math.sin(T*.23+1),sx=p.x-Math.cos(sh)*of+Math.sin(sh)*al,sz=p.z+Math.sin(sh)*of+Math.cos(sh)*al,ox=P.x,oz=P.z,q=Math.min(1,dt*1.8);
   P.x+=(lv<9?vx*dt*.9:0)+(sx-P.x)*q;P.z+=(lv<9?vz*dt*.9:0)+(sz-P.z)*q;const pv=Math.min(5,Math.hypot(P.x-ox,P.z-oz)/Math.max(dt,1e-3));P.sv=(P.sv||0)+(pv-(P.sv||0))*Math.min(1,dt*4);
   P.hd=P.swm?P.hd+wrapA(sh-P.hd)*Math.min(1,dt*2.5):sh;P.swm=1;this.hold=false;const br=P.mk==='sharon',mv=P.sv>.45;P.sw=(P.sw||1.3)+dt*(mv?.75+P.sv*.2:.8);
   M.g.position.set(P.x,p.y+Math.sin(T*1.9)*.03,P.z);M.g.rotation.set(0,P.hd,0);swimStroke(M,br,P.sw,mv);P.R.pose();swimWater('swim2',P.x,P.z,P.hd,mv?P.sv:0,br,P.sw,dt);return}
  if(P.swm){P.swm=0;for(const o of [...M.arms,...M.legs,...M.arms.map(a=>a.elbow),...M.legs.map(l=>l.knee),M.body,M.head])if(o)o.rotation.set(0,0,0);M.body.position.set(0,0,0)}
  this.hold=d<1;M.arms[1].rotation.z=this.hold?.42:0;sbPose(P,walking,near);if(this.hold)M.arms[1].rotation.x*=.3;P.R.pose()},
 /* the lead's right hand reaches for the partner's (after the player model has been posed this frame) */
 hands(){if(!(this.on||typeof LV2!=='undefined'&&LV2.on)||!this.mate||car.driving||!this.hold||!PL3D.cur||!PL3D.cur.arms)return;const A=PL3D.cur.arms[0];A.rotation.z=-.42;A.rotation.x*=.3;if(PL3D.cur.rig&&PL3D.cur.rig.pose)PL3D.cur.rig.pose()},
 /* ---- the route: from the tricycle queue to the road outside the resort; every side road off it gets a barrier ---- */

 route(){const J=this.J,G=navGraph('veh');let ax=0,az0=0,n=0;for(const v of J.trikes){ax+=v.x;az0+=v.z;n++}if(!n){ax=J.land[0]-J.ux*25;az0=J.land[1]-J.uz*25;n=1}
  const s=navSnap(G,ax/n,az0/n),e=navSnap(G,this.HOTEL.x,this.HOTEL.z);if(!s||!e)return;this.DROP={x:e.x,z:e.z};
  const ns=navAstar(G,s,e)||[];const pts=[[J.land[0],J.land[1]],[s.x,s.z]];for(const id of ns)pts.push([G.X[id],G.Z[id]]);pts.push([e.x,e.z],[this.HOTEL.x,this.HOTEL.z]);this.pts=pts;
  const on=new Set(ns);const done=new Set(),bars=[];const own=new Set();try{const N=G.X.length;for(let i=1;i<ns.length;i++){const a=Math.min(ns[i-1],ns[i]),b=Math.max(ns[i-1],ns[i]),sg=G.seg.get(a*N+b);if(sg)own.add(sg[0])}}catch(e){}G.blockCh=new Set();
  for(let i=0;i<ns.length;i++){const id=ns[i];for(const ed of G.A[id]){if(on.has(ed.to))continue;const k=Math.min(id,ed.to)+'_'+Math.max(id,ed.to);if(done.has(k))continue;done.add(k);
    try{const N=G.X.length,a=Math.min(id,ed.to),b=Math.max(id,ed.to),sg=G.seg.get(a*N+b);if(sg&&!own.has(sg[0]))G.blockCh.add(sg[0])}catch(e){}   /* the sat-nav never routes down a closed road */
    const dx=G.X[ed.to]-G.X[id],dz=G.Z[ed.to]-G.Z[id],L=Math.hypot(dx,dz)||1,f=Math.min(6,L*.6);bars.push([G.X[id]+dx/L*f,G.Z[id]+dz/L*f,Math.atan2(dx,dz)])}}
  this.bars=[];this.closedR=[];const M1=toon({color:'#f2742c'}),M2=toon({color:'#f4f1ea'});
  for(const [x,z,a] of bars){if(Math.hypot(x-J.land[0],z-J.land[1])<30)continue;{let rd=1e9;const P=this.pts;for(let i=1;i<P.length;i++){const ax=P[i-1][0],az=P[i-1][1],ex=P[i][0]-ax,ez=P[i][1]-az,l2=ex*ex+ez*ez||1;let u=((x-ax)*ex+(z-az)*ez)/l2;u=u<0?0:u>1?1:u;rd=Math.min(rd,Math.hypot(ax+ex*u-x,az+ez*u-z))}if(rd<4.5)continue}   /* never across the route itself */const g=new THREE.Group();g.position.set(x,heightAt(x,z),z);g.rotation.y=a;
   for(let k=-3;k<=3;k++){const m=new THREE.Mesh(B(1.05,.85,.5),(k&1)?M2:M1);m.position.set(k*1.1,.42,0);g.add(m);const c=Math.cos(a),s2=Math.sin(a);addCirc(x+c*k*1.1,z-s2*k*1.1,.62,0)}
   const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.5),new THREE.MeshBasicMaterial({map:this.closedTex||(this.closedTex=this.tex(256,64,(c,w,h)=>{c.fillStyle='#c8322b';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 38px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('ROADWORKS',w/2,h/2)})),side:THREE.DoubleSide}));
   sg.position.set(0,1.15,0);g.add(sg);this.works(g,this.bars.length);scene.add(g);this.bars.push(g)}
  /* traffic never uses a dug-up side road: those roads are closed to it, so the only through route is the one Shannon and Tox take */
  try{const BP=bars.filter(b=>Math.hypot(b[0]-J.land[0],b[1]-J.land[1])>=30);for(const r of TRAF.routes){if(!r.pts||r.pts.length<2)continue;let hit=false,on=0;
   for(const q of r.pts){if(this.near(q[0],q[1])<9)on++;if(!hit)for(const b of BP)if(Math.hypot(q[0]-b[0],q[1]-b[1])<7){hit=true;break}}
   if(!hit)for(let i=1;i<r.pts.length&&!hit;i++){const a=r.pts[i-1],c=r.pts[i],ex=c[0]-a[0],ez=c[1]-a[1],l2=ex*ex+ez*ez||1;for(const b of BP){let u=((b[0]-a[0])*ex+(b[1]-a[1])*ez)/l2;u=u<0?0:u>1?1:u;if(Math.hypot(a[0]+ex*u-b[0],a[1]+ez*u-b[1])<3){hit=true;break}}}
   let cross=false;for(let i=1;i<r.pts.length&&!cross;i++){const a=r.pts[i-1],c=r.pts[i];for(const b of BP){const bx=Math.cos(b[2])*4.2,bz=-Math.sin(b[2])*4.2,p0x=b[0]-bx,p0z=b[1]-bz,p1x=b[0]+bx,p1z=b[1]+bz,o=(ax,az,bx2,bz2,cx,cz)=>Math.sign((bx2-ax)*(cz-az)-(bz2-az)*(cx-ax));
    if(o(a[0],a[1],c[0],c[1],p0x,p0z)!==o(a[0],a[1],c[0],c[1],p1x,p1z)&&o(p0x,p0z,p1x,p1z,a[0],a[1])!==o(p0x,p0z,p1x,p1z,c[0],c[1])){cross=true;break}}}   /* the route runs right through a barrier */
   if(cross||hit&&on<r.pts.length*.85){r.closed=1;this.closedR.push(r)}}
   for(const v of TRAF.list.slice())if(v.r&&v.r.closed)removeVeh(v)}catch(e){console.warn('closeR',e)}
  try{for(const b of POLICE.beats)if(this.near(b.x,b.z)<60&&b.cops&&b.cops.length){for(const c of b.cops)dropCop(c);b.cops=[];b.mat=false}}catch(e){}},
 /* roadworks behind each barrier: a dug trench, a spoil heap and cones; an excavator at every third, a flooded hole at every fourth */
 works(g,k){const W=this.WM||(this.WM={hole:toon({color:'#3b2a20'}),dirt:toon({color:'#8a5a34'}),cone:toon({color:'#f2742c'}),yel:toon({color:'#f2b821'}),dk:toon({color:'#2a2830'}),wat:new THREE.MeshBasicMaterial({color:'#5f8fa8',transparent:true,opacity:.82})});for(const k of['hole','wat']){W[k].polygonOffset=true;W[k].polygonOffsetFactor=-4;W[k].polygonOffsetUnits=-8}
  const add=(geo,m,x,y,z,ry,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;if(rz)o.rotation.z=rz;o.castShadow=true;g.add(o);return o};
  if(k%4===3){const w=add(new THREE.PlaneGeometry(6,5),W.wat,0,.14,5);w.rotation.x=-Math.PI/2;w.castShadow=false}else add(B(4.2,.06,2.4),W.hole,0,.1,4.2);
  add(new THREE.ConeGeometry(1.4,1.1,7),W.dirt,2.6,.55,6.2);for(const x of[-2.6,-1.3,1.3]){add(new THREE.ConeGeometry(.22,.7,8),W.cone,x,.35,2.2)}
  if(k%3===0){const e=new THREE.Group();e.position.set(-1.6,0,7.4);e.rotation.y=.6;g.add(e);const a=(geo,m,x,y,z,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(rz)o.rotation.z=rz;o.castShadow=true;e.add(o)};
   a(B(2.6,.5,2),W.dk,0,.25,0);a(B(2.2,1.3,1.8),W.yel,0,1.15,0);a(B(.9,.9,.9),W.dk,.55,1.6,.4);a(B(2.6,.3,.3),W.yel,1.9,2.1,0,.5);a(B(2,.25,.25),W.yel,3.4,1.5,0,-1.1);a(B(.7,.6,.8),W.dk,3.9,.45,0)}},
 near(x,z){const P=this.pts;if(!P)return 0;let best=1e9;for(let i=1;i<P.length;i++){const ax=P[i-1][0],az=P[i-1][1],bx=P[i][0]-ax,bz=P[i][1]-az,L=bx*bx+bz*bz||1,t=Math.max(0,Math.min(1,((x-ax)*bx+(z-az)*bz)/L)),d=Math.hypot(x-ax-bx*t,z-az-bz*t);if(d<best)best=d}
  const J=this.J;return Math.min(best,Math.hypot(x-J.land[0],z-J.land[1])-40)},
 fence(){const drv=car.driving,x=drv?car.x:player.position.x,z=drv?car.z:player.position.z,d=this.near(x,z);
  if(d<(drv?34:130)){this.ok=[x,z];return}
  /* 2.07 (bug #21): wherever the arrows on the ground lead, you may go. The walking route can cut across gardens and alleys
     more than 130 m from the road, and the fence used to stop you there */
  try{const R=typeof WP!=='undefined'&&WP.goal&&WP.rt;if(R&&R.pts){const P=R.pts,i0=Math.max(1,(R.i||0)-30),i1=Math.min(P.length,(R.i||0)+80);for(let i=i0;i<i1;i++){const ax=P[i-1][0],az=P[i-1][1],bx=P[i][0]-ax,bz=P[i][1]-az,L=bx*bx+bz*bz||1,u=Math.max(0,Math.min(1,((x-ax)*bx+(z-az)*bz)/L));if(Math.hypot(x-ax-bx*u,z-az-bz*u)<(drv?25:45)){this.ok=[x,z];return}}}}catch(e){}
  if(!this.ok)return;   /* on foot you can take the footpaths, well away from the road */
  if(drv){car.x=this.ok[0];car.z=this.ok[1];car.vx*=-.3;car.vz*=-.3}else{player.position.x=this.ok[0];player.position.z=this.ok[1];try{TAPGO.stop()}catch(e){}}
  if(t-(this.fT||0)>3){this.fT=t;toast('That way is closed: follow the arrows to Nigi Nigi',2.2)}},
 goal(){try{WP.goal={x:this.DOOR?this.DOOR.x:this.HOTEL.x,z:this.DOOR?this.DOOR.z:this.HOTEL.z};const [px,pz]=mapSelf();WP.rt=navRoute(px,pz);WP.offT=0;WP.reT=performance.now();WP.lastTurn=null;wpSync()}catch(e){console.warn('story goal',e)}},
 crash(x,z){if(!this.on||this.st==='done'||this.st==='boat')return;if(CRIME.heat<1)try{setHeat(1)}catch(e){}
  if(!this.seen.crash){this.seen.crash=1;this.card('Careful!','You hit another vehicle, so the police are after you. Keep going: reach Nigi Nigi and you still win.',1,6)}},
 /* ---- the per-frame step: called from the main loop ---- */
 step(dt){if(!this.on)return;this.t+=dt;
  /* the Level 1 clock: real time from picking a character to the Nigi Nigi gate (deaths and restarts count; a paused app doesn't) */{const nw=performance.now();if(this.runOn&&this.st!=='done')this.runT+=Math.min(.25,(nw-(this.runL||nw))/1000);this.runL=nw}
  if(this.dying){const D=this.dying;D.t+=dt;if(car.driving){car.vx*=Math.exp(-1.5*dt);car.vz*=Math.exp(-1.5*dt)}else FIGHT.downT=99;if(D.t>=1.7){this.dying=null;this.lock=false;document.documentElement.classList.remove('zapBW');FIGHT.downT=0;if(this.st!=='done')this.retry(D.cause);else this.lock=!!this.mikeT||this.winT!=null}return}try{this.mileStep()}catch(e){}
  if(this.st==='boat'){this.boatStep(dt);return}if(this.st==='sign'){this.signStep();return}if(this.st==='pick'||this.st==='done')return;
  try{this.mateStep(dt)}catch(e){console.warn('mate',e)}this.fence();
  if(FIGHT.w)try{equip(0)}catch(e){}
  const p=player.position,J=this.J;
  try{this.rideLine(dt,(this.st==='walk'||this.st==='toride'||this.st==='drive')&&!car.driving&&!this.lock&&!this.dying&&!(typeof POLES!=='undefined'&&POLES.pz),this.st==='drive')}catch(e){console.warn('ride line',e)}
  if(this.st==='walk'){if(!this.p0)this.p0=[p.x,p.z];if(Math.hypot(p.x-this.p0[0],p.z-this.p0[1])>4){this.st='toride';
    this.hint('tap','Follow the arrows to your tricycle',7)}}
  if(this.st==='toride'&&car.driving){this.st='drive';this.t=0;this.goal();faceRoute();try{setTimeout(()=>WORM.setup(),400)}catch(e){}
   if(this.seen.drive||usedTouch||APP){this.seen.drive=1;this.card(null)}else if(this.seen.drive=1)this.card('Driving',(usedTouch||APP?'Push the thumb stick (bottom left) to steer and go. ':'Use W A S D or the arrow keys to steer and go. ')+'Follow the arrows on the road to Nigi Nigi. '+(usedTouch||APP?'Tap EXIT (bottom right)':'Press E')+' to get off.',1,9)}
  /* as soon as you get on a ride, the thumb stick pulses with a STEER HERE tag until you touch it */
  {const inV=car.driving&&car.spawned;if(inV&&this.lastV!==car){this.lastV=car;this.stickHint=true}if(!inV)this.lastV=null;if(typeof MOB!=='undefined'&&MOB.stick)this.stickHint=false;document.body.classList.toggle('stickHint',!!(inV&&this.stickHint&&(usedTouch||APP)))}
  if(this.st==='drive'){try{WORM.step(dt)}catch(e){}
   if(car.driving&&car.spawned&&car.broke){if(!this.brokeAt||this.brokeAt.c!==car)this.brokeAt={c:car,x:car.x,z:car.z};car.x=this.brokeAt.x;car.z=this.brokeAt.z;car.vx=car.vz=0;
    if(this.smokeOn!==car){this.smokeOn=car;this.smokeT=t;this.nBroke=(this.nBroke||0)+1;if(this.nBroke<=1)this.card('Your ride broke down!',(usedTouch||APP?'Tap EXIT':'Press E')+' to get out, then get in another tricycle.',1,8);else this.card(null)}}
    document.body.classList.toggle('exitHint',!!(this.nBroke>1&&car.driving&&car.spawned&&car.broke&&(usedTouch||APP)));   /* from the second breakdown on: no card, just a finger on EXIT */   /* the full card only the first two times */
   if(car.driving&&this.DROP&&Math.hypot(car.x-this.DROP.x,car.z-this.DROP.z)<16&&!this.seen.drop){this.seen.drop=1;this.card('You made it!',(usedTouch||APP?'Tap EXIT':'Press E')+', then walk the last bit to the Nigi Nigi gate.',1,8)}
   /* at the drop-off: stop near the sign and the driver lets you off, then you both walk on to the gate */
   if(car.driving&&this.DROP&&Math.hypot(car.x-this.DROP.x,car.z-this.DROP.z)<18&&Math.hypot(car.vx,car.vz)<4.5){this.dropT=(this.dropT||0)+dt;if(this.dropT>1){this.dropT=0;try{exitCar()}catch(e){}const H=this.DOOR||this.HOTEL;setTimeout(()=>{try{if(!car.driving&&this.st!=='done')TAPGO.go(H.x,H.z,1.5)}catch(e){}},500);this.card('You made it!','Walk the last bit through the Nigi Nigi gate.',1,5)}}else this.dropT=0;
   if(!car.driving&&this.t>2&&!this.seen.walkOn&&!(this.DROP&&Math.hypot(p.x-this.DROP.x,p.z-this.DROP.z)<40)){this.seen.walkOn=1;this.card('On foot','Tap any car, trike or bike to take it, or walk. Follow the arrows to Nigi Nigi.',1,6)}}
  const H=this.DOOR||this.HOTEL,dx=(car.driving?car.x:p.x)-H.x,dz=(car.driving?car.z:p.z)-H.z;if(this.st!=='walk'&&Math.hypot(dx,dz)<(car.driving?9:5))this.win()},
 /* a little victory fanfare */
 fanfare(){try{const S=SFX;if(!S||!S.on||!S.ctx)return;const c=S.ctx,t0=c.currentTime+.05,g=c.createGain();g.gain.value=.22;g.connect(S.master||c.destination);
  for(const [f,a,l] of[[523,0,.16],[659,.16,.16],[784,.32,.16],[1047,.48,.5],[784,.98,.16],[1047,1.14,.7]]){const o=c.createOscillator(),e=c.createGain();o.type='square';o.frequency.value=f;o.connect(e);e.connect(g);e.gain.setValueAtTime(.0001,t0+a);e.gain.exponentialRampToValueAtTime(1,t0+a+.02);e.gain.exponentialRampToValueAtTime(.0001,t0+a+l);o.start(t0+a);o.stop(t0+a+l+.05)}}catch(e){}},
 welcome(f){try{let w=document.getElementById('nnWel');if(w)w.remove();w=document.createElement('div');w.id='nnWel';
   const c=document.createElement('canvas');c.width=640;c.height=190;const x=c.getContext('2d');x.fillStyle='#3b2a20';x.fillRect(0,0,640,190);x.strokeStyle='#d8b56a';x.lineWidth=10;x.strokeRect(8,8,624,174);x.fillStyle='#f6e7c2';x.textAlign='center';x.textBaseline='middle';x.font='bold 70px Georgia,serif';x.fillText('Nigi Nigi Nu Noos',320,78);x.font='italic 32px Georgia,serif';x.fillText('Beach Resort · Boracay',320,142);
   let conf='';const CC=['#ff3b6b','#ffd34d','#3bd1ff','#7dff8a','#ff9a3b','#c77dff'];for(let i=0;i<36;i++)conf+=`<i style="left:${(i*37)%100}%;background:${CC[i%6]};animation-delay:${(i%9)*.22}s;animation-duration:${2.2+(i%5)*.35}s"></i>`;
   w.innerHTML=`<div class="nnConf">${conf}</div><div class="nnW">WELCOME TO</div><img alt="Nigi Nigi Nu Noos" src="${c.toDataURL()}">`;f.insertBefore(w,f.firstChild)}catch(e){}},
 /* arriving at the gate: Mike welcomes them and checks them in (big portrait), then the congratulations scene */
 win(){if(this.st==='done'||this.mikeT)return;try{WORM.clear()}catch(e){}try{NET.lvDone(1)}catch(e){}try{CRIME.heat=0;CRIME.seen=0;calmDown()}catch(e){}   /* 2.04: made it to Mike: the police give up, sirens off */this.finT=this.runT||0;this.runOn=false;try{CASES.clear()}catch(e){}this.st='done';this.mikeT=1;this.card(null);this.lock=true;try{wpClear()}catch(e){}try{TAPGO.stop()}catch(e){}if(car.driving)try{exitCar()}catch(e){}
  const pick=this.lead||'sharon';(async()=>{try{if(typeof DLG==='undefined')throw 0;DLG.big=true;
   await DLG.line('mike','Howzit! You made it! I\'m Mike. I look after everybody here at Nigi Nigi Nu Noos.');
   await DLG.line('mike','Welcome, my brother from another mother! And welcome to Boracay!');
   await DLG.line('mike','Right, let\'s get you checked in. Two names... one room... and done. Your bags are already in your room.');
   await DLG.line('mike','Now go freshen up, and let\'s grab a beer at sunset. Lekker!')}catch(e){}
   try{DLG.big=false;DLG.close()}catch(e){}this.win2()})()},
 /* the jetty: a flowing line of yellow arrows on the ground from you to the nearest waiting tricycle or motorbike, and a bouncing arrow over it, until you're on a ride */
 rideLine(dt,on,coneOnly){let L=this.rl;
  if(!on){if(L){L.mesh.visible=L.cone.visible=false}return}
  if(!coneOnly&&typeof WP!=='undefined'&&WP.goal)wpClear();
  if(!L){const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle='#ffd34d';x.strokeStyle='#1b1622';x.lineWidth=5;x.lineJoin='round';x.beginPath();x.moveTo(8,46);x.lineTo(32,18);x.lineTo(56,46);x.lineTo(44,46);x.lineTo(32,32);x.lineTo(20,46);x.closePath();x.stroke();x.fill();
   const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
   const mesh=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,side:THREE.DoubleSide}));mesh.renderOrder=5;mesh.frustumCulled=false;scene.add(mesh);
   const cone=new THREE.Mesh(new THREE.ConeGeometry(.55,1.1,4),new THREE.MeshBasicMaterial({color:'#ffd34d'}));cone.rotation.x=Math.PI;scene.add(cone);
   L=this.rl={mesh,cone,tex,t:0,v:null,k:0}}
  L.t+=dt;L.tex.offset.y-=dt*1.6;const p=player.position;
  if((L.k-=dt)<=0){L.k=.25;let best=null,bd=1e9;const live=new Set(VEH);for(const v of coneOnly?VEH.filter(v=>(v.mode==='parked'||v.mode==='ai'&&v.drv!=null)&&this.okv().includes(v.ti)&&!v.broke&&Math.abs(v.x-p.x)<70&&Math.abs(v.z-p.z)<70):[...(this.J.trikes||[]),...(this.bikes||[]),...(this.queue||[])]){if(!v||!live.has(v)||(coneOnly?!(v.mode==='parked'||v.mode==='ai'):v.mode!=='parked'))continue;let d=Math.hypot(v.x-p.x,v.z-p.z);
    /* on foot again: an approaching tricycle (one heading your way) counts as closer, so the cone picks it up as it comes */
    if(coneOnly&&v.mode==='ai'){const sp=v.v||0,hx=Math.cos(v.yaw),hz=-Math.sin(v.yaw),toward=((p.x-v.x)*hx+(p.z-v.z)*hz)/(d||1);if(d>45||toward<.2&&d>8)continue;d*=.7}
    if(d<bd){bd=d;best=v}}
   if(coneOnly&&best&&best!==L.v&&!this.coneTip){this.coneTip=1;try{this.hint('tap',best.mode==='ai'?'A tricycle is coming! Tap it to get in':'Tap the tricycle under the cone to get in',5)}catch(e){}}if(!coneOnly){let rv=this.rec&&this.rec.mode==='parked'&&live.has(this.rec)&&!this.rec.broke?this.rec:null;const cv=this.cpV&&this.cpV.mode==='parked'&&live.has(this.cpV)&&!this.cpV.broke?this.cpV:null;
     if(cv&&(!rv||Math.hypot(cv.x-p.x,cv.z-p.z)<Math.hypot(rv.x-p.x,rv.z-p.z)))rv=cv;if(rv)best=rv}   /* 2.19 (Kareem): after a respawn the arrows lead to the tricycle parked beside you, not back to the jetty */
    L.v=best;
   if(best){const dx=best.x-p.x,dz=best.z-p.z,len=Math.max(.01,Math.hypot(dx,dz)-1.6),ux=dx/(Math.hypot(dx,dz)||1),uz=dz/(Math.hypot(dx,dz)||1),nx=-uz*.8,nz=ux*.8,N=Math.max(2,Math.ceil(len/1.2)),pos=[],uv=[],idx=[];
    const ty=(()=>{try{return heightAt(best.x,best.z)}catch(_){return p.y}})();
    for(let i=0;i<=N;i++){const f=i/N,x=p.x+ux*(.8+len*f*(1-.8/Math.max(len,.8))),z=p.z+uz*(.8+len*f*(1-.8/Math.max(len,.8)));let gy=p.y+(ty-p.y)*f;try{gy=Math.max(gy,heightAt(x,z))}catch(_){}gy+=.09;
     pos.push(x+nx,gy,z+nz,x-nx,gy,z-nz);const v=f*len/1.2;uv.push(0,v,1,v);if(i<N){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const g=L.mesh.geometry;g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere()}}
  const v=L.v;L.mesh.visible=!!v&&!coneOnly;L.cone.visible=!!v;if(v){let y=p.y;try{y=heightAt(v.x,v.z)}catch(_){}const big=coneOnly||v===this.cpV;L.cone.scale.setScalar(big?1.6:1);L.cone.position.set(v.x,y+(big?3.2:2.6)+Math.sin(L.t*5)*.3,v.z);L.cone.rotation.y+=dt*2}},
 /* minimalist hints: a bouncing red thumb (tap) or two red fingertips pinching, with a short label; gone at the first touch */
 hint(kind,txt,sec){let h=document.getElementById('gHint');if(h)h.remove();if(!kind)return;h=document.createElement('div');h.id='gHint';h.className='h'+kind;
  const tip=(c)=>'<svg viewBox="0 0 60 80" class="'+c+'"><path d="M22 76 C14 60 8 52 12 46 C16 41 22 46 24 50 L24 14 C24 6 36 6 36 14 L36 38 C44 36 52 40 50 50 L46 76 Z" fill="#e8372c" stroke="#1b1622" stroke-width="4" stroke-linejoin="round"/></svg>';
  h.innerHTML=(kind==='pinch'?'<div class="hp">'+tip('f1')+tip('f2')+'<i class="ar">⟷</i></div>':'<div class="ht"><i class="rip"></i>'+tip('f0')+'</div>')+'<span>'+txt+'</span>';
  (document.getElementById('frame')||document.body).appendChild(h);const kill=()=>{h.remove();removeEventListener('pointerdown',kill,true)};addEventListener('pointerdown',kill,true);clearTimeout(this.hT);this.hT=setTimeout(kill,(sec||8)*1000)},
 runFmt(t){t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')},
 l1best(){try{return +(localStorage.getItem('boracay.l1best')||0)}catch(e){return 0}},
 /* your time, your best on this phone, and the island's fastest five */
 l1res(){const ms=Math.round((this.finT||0)*1000),b0=this.l1best(),nb=ms>0&&(!b0||ms<b0);if(nb)try{localStorage.setItem('boracay.l1best',ms)}catch(e){}this.l1ms=ms;
  return '<span id="l1t">⏱ Your time <b>'+this.runFmt(ms/1000)+'</b>'+(nb&&b0?' · <i>NEW BEST!</i>':b0?' · Best '+this.runFmt(Math.min(b0,ms)/1000):'')+'</span><span id="l1b"></span>'},
 l1list(L,me){const el=document.getElementById('l1b');if(!el)return;if(!L||!L.length){el.innerHTML=me||'';return}
  el.innerHTML='<b class="l1h">FASTEST ON THE ISLAND</b>'+L.slice(0,5).map((r,i)=>'<span class="l1r">'+(i+1)+'. '+GAME.esc(r.name)+' <em>'+this.runFmt(r.score/1000)+'</em></span>').join('')+(me||'')},
 l1send(){const ms=this.l1ms;if(!(ms>=60000))return;const el=document.getElementById('l1b');if(!el)return;const n=GAME.name();
  const go=nm=>{el.innerHTML='<span class="l1r">Saving…</span>';NET.submit(nm,ms,Math.round(ms/1000),'level1').then(j=>this.l1list(j.scores,'<span class="l1r">You are <b>#'+(j.rank|0)+'</b> as '+GAME.esc(nm)+'</span>'),()=>this.l1list(null,'<span class="l1r">Saved on this phone as '+GAME.esc(nm)+'. The island board is coming soon.</span>'))};
  if(n){go(n);return}
  el.innerHTML='<form id="l1f"><input maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="YOUR NAME"><button type="submit">SAVE TIME</button></form>';
  const f=el.querySelector('form'),inp=f.querySelector('input');for(const ev of['keydown','keyup','keypress','pointerdown','touchstart'])inp.addEventListener(ev,e=>e.stopPropagation());
  f.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();const nm=GAME.clean(inp.value);if(!nm)return;try{localStorage.setItem('boracay.name',nm)}catch(_){}go(nm)})},
 win2(){try{CASES.clear()}catch(e){}this.st='done';this.card(null);try{wpClear()}catch(e){}const f=document.getElementById('fate');if(f){f.className='win l1w';f.querySelector('b').textContent='MISSION ACCOMPLISHED';this.welcome(f);this.fanfare();this.winT=0;this.lock=true;try{TAPGO.stop()}catch(e){}if(car.driving)try{exitCar()}catch(e){}
  const sm=f.querySelector('small');sm.innerHTML='<span class="duoF"><img src="'+TOX_IMG+'" alt="Tox"><img src="'+SHARON_IMG+'" alt="Shannon"></span>'+this.C[this.lead].n+' and '+this.C[this.lead==='sharon'?'tox':'sharon'].n+' checked in at Nigi Nigi Nu Noos.'+(CRIME.heat?' With the police right behind you!':'')+this.lessons()+UNLOCK.html([['trike','Tricycles'],['moto','Motorbikes']],'You can now drive these')+this.l1res()+'<br><span class="sBtns"><button id="sNext">NEXT: LEVEL 2</button><button id="sAgain">PLAY AGAIN</button><button id="sFree">FREE ROAM</button></span>';PROG.done(1);PROG.lockBtn(document.getElementById('sFree'),null);
  const tl=document.getElementById('tally');if(tl)tl.hidden=true;f.hidden=false;
  /* a proper congratulations moment: the buttons only come up after a few seconds, so a tap that was walking you in can't skip it */
  {const sb=f.querySelector('.sBtns');if(sb){sb.style.visibility='hidden';sb.style.opacity='0';setTimeout(()=>{sb.style.visibility='';sb.style.transition='opacity .6s';sb.style.opacity='1'},5000)}}
  try{this.l1send()}catch(e){console.warn('l1 board',e)}document.getElementById('sNext').onclick=e=>{e.stopPropagation();goPage('?level2')};document.getElementById('sAgain').onclick=e=>{e.stopPropagation();goPage('?level1')};document.getElementById('sFree').onclick=e=>{e.stopPropagation();if(PROG.n<PROG.FREE){toast(PROG.why(null),3);return}this.free()}}},
 /* back to the tricycle terminal at the jetty, ready to get a ride */
 /* Level 1 steering helper: the ride is steered toward a point a little way ahead along the route; your own steering still wins,
    and the further you drift off the route the harder it pulls you back */
 assist(I,vF){const P=this.pts,av=Math.abs(vF);if(av<1.2||vF<0||this.st==='done')return;const x=car.x,z=car.z;
  let bi=0,bd=1e9,bt=0;const i0=this.ai==null?0:Math.max(0,this.ai-12),i1=this.ai==null?P.length-1:Math.min(P.length-1,this.ai+20);
  for(let i=i0;i<i1;i++){const a=P[i],b=P[i+1],ex=b[0]-a[0],ez=b[1]-a[1],l2=ex*ex+ez*ez||1;let u=((x-a[0])*ex+(z-a[1])*ez)/l2;u=u<0?0:u>1?1:u;const d=Math.hypot(a[0]+ex*u-x,a[1]+ez*u-z);if(d<bd){bd=d;bi=i;bt=u}}
  if(bd>40){this.ai=null;return}this.ai=bi;
  let need=Math.max(6,Math.min(18,av*.8)),i=bi,px=P[i][0]+(P[i+1][0]-P[i][0])*bt,pz=P[i][1]+(P[i+1][1]-P[i][1])*bt;
  while(need>0&&i<P.length-1){const b=P[i+1],d=Math.hypot(b[0]-px,b[1]-pz);if(d>=need){px+=(b[0]-px)*need/d;pz+=(b[1]-pz)*need/d;break}need-=d;px=b[0];pz=b[1];i++}
  let e=Math.atan2(-(pz-z),px-x)-car.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));
  const st=Math.abs(I.steer||0),w=Math.max(bd>4?.8:.35,1-st/.7)*Math.min(1,av/3);
  car.yr+=Math.max(-.6,Math.min(.6,e*2.4))*w},
 /* milestones every kilometre left on the route: pass one and it becomes your restart point */
 miles(){if(this.mi||!this.pts||this.pts.length<2)return;this.mi=[];const P=this.pts,c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=c[c.length-1];
  for(let k=Math.floor((T-150)/1000);k>=1;k--){const sAt=T-k*1000;let i=1;while(i<P.length-1&&c[i]<sAt)i++;const L=c[i]-c[i-1]||1,f=(sAt-c[i-1])/L,ux=(P[i][0]-P[i-1][0])/L,uz=(P[i][1]-P[i-1][1])/L,x=P[i-1][0]+ux*L*f,z=P[i-1][1]+uz*L*f;
   let side=null;for(const o of[4.5,6,7.5,-4.5,-6,-7.5]){const qx=x-uz*o,qz=z+ux*o;if(roadTop(qx,qz)<=-99&&!pushOutB(qx,qz,.8)&&islandElev(qx,qz)>.2){side=[qx,qz,o];break}}if(!side)side=[x-uz*4.5,z+ux*4.5,4.5];
   const g=new THREE.Group(),y=heightAt(side[0],side[1]);g.position.set(side[0],y,side[1]);g.rotation.y=Math.atan2(x-side[0],z-side[1]);
   const pm=(w,h,d,col,py)=>{const m=new THREE.Mesh(B(w,h,d),toon({color:col}));m.position.y=py;m.castShadow=true;g.add(m);return m};pm(.9,1.4,.4,'#f4f1ea',.7);pm(.92,.4,.42,'#e8372c',1.5);
   const t=this.tex(256,256,(cx,w,h)=>{cx.fillStyle='#f4f1ea';cx.fillRect(0,0,w,h);cx.fillStyle='#e8372c';cx.fillRect(0,0,w,70);cx.fillStyle='#fff';cx.font='bold 46px sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('NIGI NIGI',w/2,36);cx.fillStyle='#1b1622';cx.font='bold 110px sans-serif';cx.fillText(k+' km',w/2,160)});
   const fm=new THREE.Mesh(new THREE.PlaneGeometry(.86,.86),new THREE.MeshBasicMaterial({map:t}));fm.position.set(0,1.05,.215);g.add(fm);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(.7,.09,6,20),new THREE.MeshBasicMaterial({color:'#ffd34d'}));ring.rotation.x=Math.PI/2;ring.position.y=2.4;g.add(ring);
   scene.add(g);try{addCirc(side[0],side[1],.55,0)}catch(e){}this.mi.push({k,x,z,ux,uz,sx:side[0],sz:side[1],g,ring,hit:false})}},
 mileStep(){if(!this.mi)this.miles();if(!this.mi)return;const p=car.driving&&car.spawned?{x:car.x,z:car.z}:player.position,t=this.t;
  for(const m of this.mi){m.ring.rotation.z=t*2;m.ring.position.y=2.4+Math.sin(t*3+m.k)*.15;if(m.hit)continue;if(Math.hypot(p.x-m.x,p.z-m.z)<14){m.hit=true;this.cp=m;m.ring.material.color.set('#5fd38a');try{SFX.P.way()}catch(e){}toast('✅ Checkpoint: '+m.k+' km to Nigi Nigi',2.4)}}},
  retry(cause){try{NET.lvRetry(1)}catch(e){}if(this.les&&cause)this.les['die_'+cause]=1;
   /* 2.15 (Kareem): electrocuted, you start again a little way back down the road from where it happened, not at the last checkpoint, with no Heat */
   if(cause==='electrocuted'&&POLES.lastZ&&this.pts&&this.pts.length>2){const [zx,zz]=POLES.lastZ;POLES.lastZ=null;try{setHeat(0)}catch(e){}try{POLES.clearNear(zx,zz,60);POLES.fixNear(zx,zz,110)}catch(e){console.warn('fix',e)}   /* 2.20 (Kareem): the wire that got you is gone and the pole stands again: nothing is left on the road */const P=this.pts;let bi=0,bd=1e9;
    for(let i=0;i<P.length;i++){const d=Math.hypot(P[i][0]-zx,P[i][1]-zz);if(d<bd){bd=d;bi=i}}let j=bi,acc=0;while(j>0&&acc<14){acc+=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);j--}
    const k=Math.min(P.length-1,j+1),L=Math.hypot(P[k][0]-P[j][0],P[k][1]-P[j][1])||1;this.retryCp(cause,{sx:P[j][0],sz:P[j][1],ux:(P[k][0]-P[j][0])/L,uz:(P[k][1]-P[j][1])/L,near:1});return}
   if(this.cp){this.retryCp(cause);return}this.why=cause;this.nRetry=(this.nRetry||0)+1;try{if(car.driving)exitCar()}catch(e){}FIGHT.hp=100;FIGHT.downT=0;try{setHeat(0)}catch(e){}
  const L=this.lot,J=this.J;let x,z;if(L){x=L.x-Math.sin(L.yaw)*(L.d/2+3);z=L.z-Math.cos(L.yaw)*(L.d/2+3)}else{x=J.land[0]-J.ux*20;z=J.land[1]-J.uz*20}
  {const o=pushOutB(x,z,.5);if(o){x+=o[0];z+=o[1]}}DEMO._put(x,z,0);player.visible=true;this.mateBeside(x,z);this.ok=[x,z];this.st='toride';this.smokeOn=null;this.goal();
  this.clean();this.card(cause==='arrested'?'Caught by the police':'Dead on arrival','Try again from the jetty port.',1,5)},
 /* LESSONS LEARNED (end of Level 1): everything that would have raised Heat, or hurt, on the way */
 lesHook(){if(this.lesOn)return;this.lesOn=1;const on=()=>this.on&&this.les&&this.st!=='done';
  try{CRIME.on('crime',k=>{if(on())this.les[k]=1});CRIME.on('heat',(h,w)=>{if(on()&&h>w)this.les.alert=1})}catch(e){}},
 lessons(){const L=this.les||{},T={die_electrocuted:'⚡ Electrocutions hurt. Keep away from fallen power lines.',alert:'🚨 The police were alerted. Witnesses call the cops on crimes they see.',
   shotAt:'🔫 Police will shoot to kill if you commit a serious offence.',hitrun:'🛺 Running people over is a hit and run. The police come after you.',
   vandal:'💥 Smashing cars and property is vandalism.',theft:'🔑 Taking a ride that isn\'t yours is vehicle theft.',carjack:'🔑 Pulling someone out of their ride is carjacking.',
   explosion:'🔥 Blowing things up brings the whole police force.',assault:'👊 Hitting people is assault.',copassault:'👮 Never lay a hand on a police officer.',
   gunfire:'🔫 Shots fired: the police are called straight away.',shooting:'🔫 Shooting at people is a serious offence.',pickpocket:'👛 Pickpockets get reported.',robbery:'👛 Robbery gets reported.',
   die_arrested:'🚓 The police caught you. Lose them before they box you in.',die_hit:'🚑 Getting run over hurts.',die_shot:'🚑 Getting shot hurts. A lot.',die_blast:'🚑 Explosions hurt.',die_drown:'🌊 You can drown in the sea.',die_fall:'🚑 Falls hurt.',die_beaten:'🚑 Fights hurt.'};
  const out=Object.keys(T).filter(k=>L[k]).map(k=>'<li>'+T[k]+'</li>');
  return '<div class="les"><b>LESSONS LEARNED</b><ul>'+(out.length?out.join(''):'<li>😎 A clean ride: no crimes, no trouble. Nice one!</li>')+'</ul></div>'},
 howDied(c){return ({electrocuted:'You were electrocuted! ',shot:'You were shot! ',blast:'You were blown up! ',hit:'You were run over! ',drown:'You drowned! ',fall:'You fell! ',beaten:'You were beaten up! '})[c]||(c?'You were badly hurt! ':'')},
 /* 2.16 (bug #37): your mate is put down beside you on open ground, on the same side of any wall (it used to be 1 m east, even inside a building) */
 mateBeside(x,z){if(!this.mate)return;let best=null;ring:for(const r of[1.1,1.6,2.2,3])for(let k=0;k<12;k++){const a=k*.5236,mx=x+Math.cos(a)*r,mz=z+Math.sin(a)*r;
   if(blocked(mx,mz)||blocked((x+mx)/2,(z+mz)/2)||blocked(mx+.35,mz)||blocked(mx-.35,mz)||blocked(mx,mz+.35)||blocked(mx,mz-.35))continue;best=[mx,mz];break ring}
  const m=best||[x,z];this.mate.x=m[0];this.mate.z=m[1]},
 retryCp(cause,m0){if(this.les&&cause)this.les['die_'+cause]=1;const m=m0||this.cp;this.why=cause;this.nRetry=(this.nRetry||0)+1;try{if(car.driving)exitCar()}catch(e){}FIGHT.hp=100;FIGHT.downT=0;try{setHeat(0)}catch(e){}
  let bx=m.sx+m.ux*3,bz=m.sz+m.uz*3,px=m.sx-m.ux*2,pz=m.sz-m.uz*2,ux=m.ux,uz=m.uz;
  /* park the tricycle on the route itself (it could land on grass behind a wall), pointing the way to go, with you at the roadside beside it */
  try{const P=this.pts;let bi=0,bd=1e9;for(let i=0;i<P.length-1;i++){const d=Math.hypot(P[i][0]-m.sx,P[i][1]-m.sz);if(d<bd){bd=d;bi=i}}
   let j=bi,acc=0;while(j<P.length-1&&acc<4){acc+=Math.hypot(P[j+1][0]-P[j][0],P[j+1][1]-P[j][1]);j++}const a0=P[bi],a1=P[Math.min(P.length-1,j+1)],L=Math.hypot(a1[0]-a0[0],a1[1]-a0[1])||1;
   ux=(a1[0]-a0[0])/L;uz=(a1[1]-a0[1])/L;bx=a0[0]+ux*2;bz=a0[1]+uz*2;px=bx-ux*1.5+uz*2.6;pz=bz-uz*1.5-ux*2.6;const o=pushOutB(px,pz,.4);if(o){px+=o[0];pz+=o[1]}}catch(e){}
  try{if(this.cpV)removeVeh(this.cpV)}catch(e){}
  try{this.cpV=addVeh(2,vehCi(2,Math.random(),2),bx,bz,Math.atan2(-uz,ux),'parked');this.cpU=[ux,uz]}catch(e){}
  DEMO._put(px,pz,Math.atan2(ux,uz));player.visible=true;this.mateBeside(px,pz);this.ok=[px,pz];this.st='toride';this.smokeOn=null;this.goal();
  this.clean();this.card(cause==='arrested'?'Caught by the police':m.near?'⚡ Be careful next time!':'Dead on arrival',m.near?'Back on the road just before the spot. The line crew has cleared the fallen wire. Your tricycle is right here.':'Try again from the '+m.k+' km checkpoint. Your tricycle is right here.',1,5);
  {const n=this.nRetry;let k=0;const tip=()=>{try{if(!this.on||this.nRetry!==n||this.st!=='toride'||car.driving)return;if(document.getElementById('gHint')&&++k<12){setTimeout(tip,1000);return}this.hint('tap','Tap the tricycle under the cone to get in',5)}catch(e){}};setTimeout(tip,5300)}},   /* 2.19: the tip once the card has gone (after any other tip on screen) */
 /* a fresh start: burnt-out cars, scorch and oil marks, burning cars and building fires from the run before are all cleared */
 clean(){try{for(const v of DMG.wrecks)try{removeVeh(v)}catch(e){}DMG.wrecks.length=0;DMG.sc.count=0;DMG.scN=0;DMG.sc.instanceMatrix.needsUpdate=true}catch(e){}
  try{for(const v of VEH)if(v){v.burnT=null;if(v.broke&&v!==this.cpV){v.broke=0;v.hp=dmgMax(v)}}}catch(e){}
  try{for(const o of BFIRE.on)bfxEnd(o);BFIRE.on.length=0;BFIRE.heat.clear()}catch(e){}try{DMG.n=0;DMG.mesh.count=0}catch(e){}try{SARI.fixAll()}catch(e){}},
 fail(why){if(!this.on||this.st==='done')return;this.st='done';this.card(null);setTimeout(()=>{const f=document.getElementById('fate');if(!f)return;const sm=f.querySelector('small');if(sm)sm.innerHTML=(sm.innerHTML||'')+'<br><span class="sBtns"><button id="sAgain">TRY AGAIN</button></span>';
  const b=document.getElementById('sAgain');if(b)b.onclick=e=>{e.stopPropagation();goPage('?level1')}},600)},
 free(){try{WORM.clear()}catch(e){}try{navGraph('veh').blockCh=null}catch(e){}try{NET.fr=true;NET.event('ffa')}catch(e){}const f=document.getElementById('fate');if(f)f.hidden=true;this.on=false;PEACE=false;this.lock=false;document.body.classList.remove('story','stickHint');
  for(const g of this.bars||[])scene.remove(g);for(const r of this.closedR||[])r.closed=0;this.pts=null;if(this.mate){if(this.mate.ride&&this.mate.ride!==1&&this.mate.rideOn)this.mate.rideOn.remove(this.mate.ride);scene.remove(this.mate.R.mesh)}this.mate=null;toast('Free roam: the whole island is open',2.5)},
 /* ---- HUD: a tutorial card (title, text, OK) and a corner button ---- */
 card(h,txt,ok,sec,cls){let c=document.getElementById('storyCard');if(!h){if(c)c.remove();return}
  if(!c){c=document.createElement('div');c.id='storyCard';(document.getElementById('frame')||document.body).appendChild(c)}
  c.className=cls||'';c.innerHTML='<i class="scX" role="button" aria-label="Close">✕</i><b>'+h+'</b>'+(txt?'<span>'+txt+'</span>':'')+(ok?'<button>GOT IT</button>':'');const b=c.querySelector('button');if(b)b.onclick=e=>{e.stopPropagation();c.remove()};const x=c.querySelector('.scX');x.onpointerdown=x.onclick=e=>{e.stopPropagation();e.preventDefault();c.remove()};
  clearTimeout(this.cT);if(sec)this.cT=setTimeout(()=>{if(c.parentNode)c.remove()},sec*1000)},
 btn(txt,id,f){const b=document.createElement('button');b.id=id;b.className='storyBtn';b.textContent=txt;b.onclick=e=>{e.stopPropagation();f()};(document.getElementById('frame')||document.body).appendChild(b);return b},
 kill(id){const e=document.getElementById(id);if(e)e.remove()},
 /* the cutscene cameras: behind the bangka, then a look at the BORACAY letters */
 cam(dt){ORB.on=!!(this.on&&(this.st==='boat'||this.st==='sign'||this.st==='pick'||this.st==='done'&&this.winT!=null)||typeof LV2!=='undefined'&&LV2.on&&LV2.talkOn&&LV2.st!=='sunset');if(!ORB.on&&!ORB.d){ORB.a*=Math.max(0,1-dt*3);ORB.z+=(1-ORB.z)*Math.min(1,dt*3)}document.documentElement.classList.toggle('cutscene',ORB.on);if(!this.on)return;
  /* the bangka: low and close, so you can see the two of them at the bow; swipe to look around */
  if(this.st==='boat'&&this.bm){const m=this.bm,c=Math.cos(this.byaw),s=-Math.sin(this.byaw),a=ORB.a,ox=(-c*4.5-s*7.5)*ORB.z,oz=(-s*4.5+c*7.5)*ORB.z,ca=Math.cos(a),sa=Math.sin(a),bx=m.position.x+c*4.65,bz=m.position.z+s*4.65;pcam.position.set(bx+ox*ca-oz*sa,1.4+ORB.z*.5+Math.max(0,ORB.z-1)*3,bz+ox*sa+oz*ca);pcam.lookAt(bx,1.9+Math.min(1,ORB.z)*.5,bz)}   /* 2.04: the orbit centres on Shannon and Tox at the bow */
  /* at the BORACAY letters: the two of them face the camera with the sign behind; swipe to look around */
  else if(this.st==='done'&&this.winT!=null){this.winT+=dt;const p=player.position,a=this.winT*.35+ORB.a,r=6.5*ORB.z,gy=Math.max(0,heightAt(p.x,p.z));pcam.position.set(p.x+Math.sin(a)*r,gy+2.6,p.z+Math.cos(a)*r);pcam.lookAt(p.x,gy+1.2,p.z)}   /* the win: the camera circles the two of them at the gate */
  else if((this.st==='sign'||this.st==='pick')&&this.sign){const S=this.sign,p=this.duoP||player.position,tx=S.x-p.x,tz=S.z-p.z,tl=Math.hypot(tx,tz)||1,ux=tx/tl,uz=tz/tl,a=ORB.a,CD=this.st==='pick'?PKC.cd:2.9,ox=(-ux*CD-uz*.25)*ORB.z,oz=(-uz*CD+ux*.25)*ORB.z,   /* 2.12 (bug #28): close on the two faces */ca=Math.cos(a),sa=Math.sin(a),gy=Math.max(0,heightAt(p.x,p.z));
   if(this.st==='pick'&&!this.pickA&&this.pickA!==0){let best=0;for(const da of[0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.6,-2.6,3.14]){const c2=Math.cos(da),s2=Math.sin(da),cx=p.x+ox*c2-oz*s2,cz=p.z+ox*s2+oz*c2;if(CAMX.roofAt(cx,cz)<gy+1.5&&CAMX.roofAt((cx+p.x)/2,(cz+p.z)/2)<gy+1.5){best=da;break}}this.pickA=best;ORB.a=best}   /* swing round until the camera is out in the open */
   const pk=this.st==='pick';pcam.position.set(p.x+ox*ca-oz*sa,gy+(pk?PKC.h:1.6),p.z+ox*sa+oz*ca);if(pk){const lx=p.x+ux*PKC.f,lz=p.z+uz*PKC.f;pcam.lookAt(lx,gy+PKC.ly-PKC.tall*Math.max(0,Math.min(1,(1/ASPECT-1.3)/.9)),lz);
    /* 2.16 (Kareem): the two of them turn to face the camera, and the cards follow the order they stand in on screen */
    for(const g of this.duo||[])g.rotation.y=Math.atan2(pcam.position.x-g.position.x,pcam.position.z-g.position.z)+PKC.rot}else pcam.lookAt(p.x,gy+1.4,p.z)}   /* sign: the faces fill the middle; pick: the faces in the top half, the cards below */}};   /* picking: the pair stand in the top half, the cards sit low */
/* ORB: swipe a finger (or drag the mouse) across the picture to turn the camera in the cut-scenes and conversations */
/* 2.16: pick-screen framing: camera distance, height, how far towards the sign it looks, look height (and how much lower on a tall phone) */
var PKC={cd:7,h:2.7,f:4,ly:-1.7,tall:1,rot:0};   /* 2.16 (Kareem): pulled back so the pair and the whole BORACAY sign are in view above the cards */
var ORB={a:0,z:1,on:false,d:null,ZMAX:4,
 init(){const cv=document.getElementById('c');if(!cv||this.ok)return;this.ok=1;
  /* one finger swipes left/right to turn; two fingers pinch to zoom (zoom only, no turning). swept and zLo/zHi tell the bangka lesson how far you went */
  this.P=new Map();this.swept=0;this.zLo=1;this.zHi=1;const two=()=>{const [a,b]=[...this.P.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1},setZ=z=>{this.z=Math.max(.45,Math.min(ORB.ZMAX,z));this.zLo=Math.min(this.zLo,this.z);this.zHi=Math.max(this.zHi,this.z)};
  addEventListener('pointerdown',e=>{if(!this.on||e.target!==cv)return;this.P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(this.P.size===2){this.d=null;this.pz={d0:two(),z0:this.z}}else if(this.P.size===1)this.d={id:e.pointerId,x:e.clientX,y:e.clientY,a0:this.a,z0:this.z}},true);
  addEventListener('pointermove',e=>{const q=this.P.get(e.pointerId);if(q){q.x=e.clientX;q.y=e.clientY}
   if(this.pz&&this.P.size>=2){setZ(this.pz.z0*this.pz.d0/two());return}
   if(this.d&&e.pointerId===this.d.id){const na=this.d.a0-(e.clientX-this.d.x)*.012;this.swept+=Math.abs(na-this.a);this.a=na}},true);
  addEventListener('wheel',e=>{if(this.on)setZ(this.z*(e.deltaY>0?1.1:1/1.1))},true);
  const up=e=>{this.P.delete(e.pointerId);if(this.P.size<2)this.pz=null;if(this.d&&e.pointerId===this.d.id)this.d=null};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true)}};
setTimeout(()=>{try{ORB.init()}catch(e){}},0);
