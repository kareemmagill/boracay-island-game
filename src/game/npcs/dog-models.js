// How the dogs look and place their legs.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0640 DOG_LOOKS, DOG_PAR, DOG_J, DOG_OFF, DOG_PK, DOG_PROBE, dogParts, dogGeo
// coats: c body, b bib and belly, m muzzle, e ears, p socks; patch / stripe overlays; ear 0 pricked 1 half-folded; tail 0 sickle 1 curl
const DOG_LOOKS=[
 {c:'#c8955a',b:'#e6c899',m:'#3a2a22',e:'#8a5e36',p:'#e6c899',ear:0,tail:0},                 // fawn, black muzzle
 {c:'#7a4b2b',b:'#d9b48a',m:'#5a3620',e:'#5a3620',p:'#d9b48a',ear:1,tail:1},                 // brown, pale chest
 {c:'#2b2629',b:'#ece6da',m:'#2b2629',e:'#2b2629',p:'#ece6da',ear:0,tail:0},                 // black, white bib and socks
 {c:'#eee8dc',b:'#eee8dc',m:'#d8cfc0',e:'#6a4228',p:'#eee8dc',patch:'#6a4228',ear:1,tail:1}, // white with brown patches
 {c:'#7d5a3a',b:'#9a7552',m:'#2e2420',e:'#3b2a20',p:'#7d5a3a',stripe:'#3b2a20',ear:0,tail:0},// brindle
 {c:'#e3c991',b:'#f2e3c0',m:'#c9a46a',e:'#c9a46a',p:'#f2e3c0',ear:1,tail:1},                 // cream
 {c:'#b4652f',b:'#f0e6d6',m:'#8a4a22',e:'#8a4a22',p:'#f0e6d6',ear:0,tail:1},                 // ginger, white socks
 {c:'#f2eee6',b:'#f2eee6',m:'#e0d8cc',e:'#26222a',p:'#f2eee6',patch:'#26222a',ear:0,tail:0}];// white with black patches
// bones: 0 root (on the ground, mid-dog), 1 body (at the hips), 2 head (base of the neck), 3 jaw, 4 tail, 5-8 legs FL FR HL HR.
// Joint positions in the parent bone; the dog faces +z and its left is +x.
const DOG_PAR=[-1,0,1,2,1,1,1,1,1],DOG_J=[[0,0,0],[0,.36,-.24],[0,.14,.53],[0,.145,.19],[0,.16,-.02],[.07,-.02,.47],[-.07,-.02,.47],[.065,0,.02],[-.065,0,.02]];
const DOG_OFF=[.25,.75,0,.5, 0,.5,.5,0, 0,.12,.55,.67];   // leg phase offsets (FL FR HL HR) in the walk, the trot and the gallop
const DOG_PK=['sit','lie','side','bow','sc','hp','hy','hr','tp','wa','bp'],DOG_PROBE=[0,.5,1,1.6,2.3];
function dogParts(L){   // [bone, w,h,d, colour, x,y,z, rx,ry,rz] in each bone's own frame
 const P=[],a=(b,w,h,d,c,x,y,z,rx,ry,rz)=>P.push([b,w,h,d,c,x,y,z,rx||0,ry||0,rz||0]),DK='#1b1622';
 // body: slim rump, deeper chest, pale bib
 a(1,.19,.2,.31,L.c,0,.07,.12);a(1,.22,.27,.27,L.c,0,.06,.41);a(1,.15,.19,.03,L.b,0,.02,.548);a(1,.15,.03,.2,L.b,0,-.082,.41);
 if(L.patch){a(1,.2,.03,.19,L.patch,0,.175,.15);a(1,.23,.12,.1,L.patch,0,.11,.36)}
 if(L.stripe){for(const z of [.03,.12,.21])a(1,.2,.21,.028,L.stripe,0,.07,z);for(const z of [.33,.44])a(1,.23,.28,.028,L.stripe,0,.06,z)}
 // head: neck, skull, muzzle, nose, eyes, ears
 a(2,.11,.2,.12,L.c,0,.07,.03,.45);a(2,.15,.14,.16,L.c,0,.2,.1);a(2,.085,.065,.12,L.m,0,.175,.23);a(2,.045,.035,.025,DK,0,.195,.29);
 if(L.patch)a(2,.08,.08,.08,L.patch,.04,.22,.12);
 for(const s of [1,-1]){a(2,.03,.025,.012,DK,s*.045,.225,.18);
  if(L.ear){a(2,.06,.06,.035,L.e,s*.05,.29,.08,0,0,-s*.2);a(2,.06,.05,.03,L.e,s*.053,.315,.11,1.2,0,-s*.2)}
  else a(2,.055,.1,.04,L.e,s*.048,.31,.075,-.15,0,-s*.25)}
 // jaw, hinged at the back of the mouth, with a tongue that shows when it opens
 a(3,.075,.035,.11,L.m,0,-.005,.045);a(3,.05,.01,.07,'#d86a7a',0,.014,.04);
 // tail: a sickle or a curl over the back
 if(L.tail){a(4,.06,.16,.06,L.c,0,.08,-.02);a(4,.055,.055,.13,L.c,0,.17,.03);a(4,.05,.08,.05,L.c,0,.13,.09)}
 else{a(4,.05,.05,.2,L.c,0,.05,-.08,.6);a(4,.045,.045,.1,L.c,0,.14,-.15,1.2)}
 // legs hang from the shoulders and hips
 for(const b of [5,6]){a(b,.075,.2,.085,L.c,0,-.09,0);a(b,.06,.14,.065,L.p,0,-.255,.005);a(b,.07,.035,.1,L.p,0,-.3225,.02)}
 for(const b of [7,8]){a(b,.085,.2,.13,L.c,0,-.07,-.02);a(b,.06,.17,.065,L.c,0,-.25,-.04);a(b,.07,.035,.1,L.p,0,-.3425,-.015)}
 return P;
}
function dogGeo(looks){   // every dog in one geometry, boxes stamped from one unit cube; each vertex follows one bone (dog k uses bones 9k..9k+8)
 const U=new THREE.BoxGeometry(1,1,1).toNonIndexed(),up=U.attributes.position.array,un=U.attributes.normal.array,nv=up.length/3,parts=looks.map(dogParts);
 let n=0;for(const P of parts)n+=P.length*nv;
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),SI=new Float32Array(n*4),SW=new Float32Array(n*4);
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),one=new THREE.Vector3(1,1,1),col=new THREE.Color();let o=0;
 parts.forEach((PL,k)=>{for(const [b,w,h,d,c,x,y,z,rx,ry,rz] of PL){m.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),one);col.set(c);
  for(let i=0;i<nv;i++,o++){v.set(up[3*i]*w,up[3*i+1]*h,up[3*i+2]*d).applyMatrix4(m);P[3*o]=v.x;P[3*o+1]=v.y;P[3*o+2]=v.z;
   v.set(un[3*i],un[3*i+1],un[3*i+2]).applyQuaternion(q);N[3*o]=v.x;N[3*o+1]=v.y;N[3*o+2]=v.z;C[3*o]=col.r;C[3*o+1]=col.g;C[3*o+2]=col.b;SI[4*o]=k*9+b;SW[4*o]=1}}});
 U.dispose();const g=new THREE.BufferGeometry(),F=(k,a,s)=>g.setAttribute(k,new THREE.BufferAttribute(a,s));
 F('position',P,3);F('normal',N,3);F('color',C,3);F('skinIndex',SI,4);F('skinWeight',SW,4);return g;
}
