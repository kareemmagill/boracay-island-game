// The night fireworks.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1290 FW

/* FIREWORKS: at night, every 40-110 s a short show of 5-12 shells launched from a barge out at sea off White Beach (Station 2):
   a glowing trail rises, then a burst of coloured sparks that fall and fade; a thump on launch and a bang on the burst (louder close up).
   One Points cloud per burst, additive and fog-free, all disposed after; nothing runs by day. */
var FW={list:[],t:25,show:0,next:0,pad:null,
 /* fw2: the show is put out at sea 140-260 m from you (inside the camera range), in the direction the camera looks if there is sea there */
 findNear(){const px=player.position.x,pz=player.position.z;let fx=0,fz=-1;try{const v=new THREE.Vector3();camera.getWorldDirection(v);fx=v.x;fz=v.z;const l=Math.hypot(fx,fz)||1;fx/=l;fz/=l}catch(e){}
  const a0=Math.atan2(fz,fx);let best=null;fs:for(const da of [0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2,3.14])for(const r of [170,210,140,250]){const a=a0+da,x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r;if(seaDepth(x,z)>4&&seaDepth(x+Math.cos(a)*30,z+Math.sin(a)*30)>4){best=[x,z];break fs}}
  return this.near=best},
 findPad(){if(this.pad)return this.pad;const L=MAP.labels.find(l=>l.n==='Station 2')||MAP.labels.find(l=>l.n==='Station 1');if(!L)return null;
  let x=L.x,z=L.z;for(let i=0;i<400&&seaDepth(x,z)<3;i++)x-=2;x-=220;return this.pad=[x,z]},
 snd(kind,x,z){try{const S=SFX;if(!S||!S.ctx||!S.on)return;const C=S.ctx,d=Math.hypot(x-player.position.x,z-player.position.z),v=Math.min(.9,260/(d+60))*(kind==='bang'?1:.35);if(v<.02)return;
  const n=C.createBuffer(1,C.sampleRate*(kind==='bang'?1.2:.5),C.sampleRate),b=n.getChannelData(0);for(let i=0;i<b.length;i++){const t=i/C.sampleRate;b[i]=(Math.random()*2-1)*Math.exp(-t*(kind==='bang'?4:9))*(kind==='bang'&&Math.random()<.02?2.5:1)}
  const src=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();src.buffer=n;f.type='lowpass';f.frequency.value=kind==='bang'?900:2200;g.gain.value=v;src.connect(f);f.connect(g);g.connect(S.master);src.start(C.currentTime+d/340)}catch(e){}},
 launch(){const P=this.near||this.findNear();if(!P)return;const x=P[0]+(Math.random()-.5)*40,z=P[1]+(Math.random()-.5)*90,h=28+Math.random()*30;
  const tr=new THREE.Mesh(new THREE.SphereGeometry(1.1,6,4),new THREE.MeshBasicMaterial({color:0xfff0c0,fog:false}));tr.position.set(x,1,z);scene.add(tr);
  this.list.push({k:'up',m:tr,x,z,y:1,h,vy:55+Math.random()*10});this.snd('thump',x,z)},
 burst(o){const N=160+Math.floor(Math.random()*100),pos=new Float32Array(N*3),vel=new Float32Array(N*3),col=new Float32Array(N*3);
  const pal=[[1,.25,.3],[.3,.7,1],[1,.85,.25],[.5,1,.45],[1,.45,1],[1,1,1],[1,.6,.2]],c1=pal[Math.random()*pal.length|0],c2=Math.random()<.4?pal[Math.random()*pal.length|0]:c1,sp=14+Math.random()*10,ring=Math.random()<.25;
  for(let i=0;i<N;i++){let ux=Math.random()*2-1,uy=Math.random()*2-1,uz=Math.random()*2-1;const l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;if(ring){uy*=.15}
   const s=sp*(ring?1:.6+Math.random()*.4);pos[i*3]=o.x;pos[i*3+1]=o.y;pos[i*3+2]=o.z;vel[i*3]=ux*s;vel[i*3+1]=uy*s;vel[i*3+2]=uz*s;const c=i%2?c1:c2;col[i*3]=c[0];col[i*3+1]=c[1];col[i*3+2]=c[2]}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const m=new THREE.PointsMaterial({size:5.5,vertexColors:true,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,sizeAttenuation:true});
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;scene.add(pts);this.list.push({k:'burst',m:pts,vel,t:0,life:2.6+Math.random()*.8});
  try{const L=new THREE.PointLight(new THREE.Color(c1[0],c1[1],c1[2]),3,600,1.5);L.position.set(o.x,o.y,o.z);scene.add(L);this.list.push({k:'light',m:L,t:0})}catch(e){}
  this.snd('bang',o.x,o.z)},
 step(dt){if(typeof NIGHT==='undefined'||!NIGHT.on||NONIGHT||where!=='island'){if(this.list.length)this.clear();return}
  this.t-=dt;if(this.t<=0&&!this.show){this.near=null;if(!this.findNear()){this.t=8;return}this.show=7+Math.floor(Math.random()*8);this.next=0;this.t=40+Math.random()*70}
  if(this.show>0){this.next-=dt;if(this.next<=0){this.launch();this.show--;this.next=.35+Math.random()*1.1;if(Math.random()<.25){this.launch();this.show=Math.max(0,this.show-1)}}}
  for(let i=this.list.length-1;i>=0;i--){const o=this.list[i];
   if(o.k==='up'){o.vy-=9.8*dt;o.y+=o.vy*dt;o.m.position.y=o.y;if(o.y>=o.h||o.vy<8){scene.remove(o.m);o.m.geometry.dispose();o.m.material.dispose();this.list.splice(i,1);this.burst(o)}}
   else if(o.k==='burst'){o.t+=dt;const a=o.m.geometry.attributes.position,P=a.array,V=o.vel,dr=Math.exp(-1.6*dt);for(let j=0;j<V.length;j+=3){V[j]*=dr;V[j+1]=V[j+1]*dr-6*dt;V[j+2]*=dr;P[j]+=V[j]*dt;P[j+1]+=V[j+1]*dt;P[j+2]+=V[j+2]*dt}a.needsUpdate=true;
    o.m.material.opacity=Math.max(0,1-(o.t/o.life)**2);if(o.t>=o.life){scene.remove(o.m);o.m.geometry.dispose();o.m.material.dispose();this.list.splice(i,1)}}
   else if(o.k==='light'){o.t+=dt;o.m.intensity=Math.max(0,3*(1-o.t/.6));if(o.t>.6){scene.remove(o.m);this.list.splice(i,1)}}}},
 clear(){for(const o of this.list){scene.remove(o.m);if(o.m.geometry)o.m.geometry.dispose();if(o.m.material)o.m.material.dispose()}this.list=[];this.show=0}};
{let last=performance.now();const tick=()=>{const n=performance.now(),dt=Math.min(.1,(n-last)/1000);last=n;try{if(!(typeof MAP!=='undefined'&&MAP.open))FW.step(dt)}catch(e){}requestAnimationFrame(tick)};requestAnimationFrame(tick)}
