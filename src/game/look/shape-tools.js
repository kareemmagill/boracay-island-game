// Tools for making shaped models: rounded panels, curved bodies, bent pipes, wheels, lettering, and the shiny paint for vehicles.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0195 SHP, vehMat
/* SHP makes geometry; models are lists of parts like kit()'s: [geometry, colour, [position], [rotation], [scale], shine].
   rb rounded box · loft skin over rings · body car body from stations [x, half width, bottom, top] · pipe bent tube · arc curved plate
   pan flat panel through points · ext cut-out plate with holes · word lettering · wheel · kit/cat join parts, keeping the shine */
const SHP=(()=>{
 let low=0;   /* 1 while building the light version for things far away: plain boxes, no lettering, no thin pipes */
 const V3=THREE.Vector3,geo=(P,N)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(N)g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g};
 /* smooth shading, except across edges sharper than deg */
 function smooth(g,deg){const p=g.attributes.position.array,n=p.length/9,F=new Float32Array(n*3),U=new Float32Array(n*3),M=new Map(),N=new Float32Array(p.length),cs=Math.cos((deg||38)*Math.PI/180);
  const key=i=>Math.round(p[i]*500)+','+Math.round(p[i+1]*500)+','+Math.round(p[i+2]*500),K=new Array(n*3);
  for(let f=0;f<n;f++){const o=f*9,ax=p[o+3]-p[o],ay=p[o+4]-p[o+1],az=p[o+5]-p[o+2],bx=p[o+6]-p[o],by=p[o+7]-p[o+1],bz=p[o+8]-p[o+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=Math.hypot(x,y,z)||1;
   F[f*3]=x;F[f*3+1]=y;F[f*3+2]=z;U[f*3]=x/l;U[f*3+1]=y/l;U[f*3+2]=z/l;for(let j=0;j<3;j++){const k=key(o+j*3);K[f*3+j]=k;(M.get(k)||M.set(k,[]).get(k)).push(f)}}
  for(let f=0;f<n;f++)for(let j=0;j<3;j++){let x=0,y=0,z=0;for(const q of M.get(K[f*3+j]))if(U[q*3]*U[f*3]+U[q*3+1]*U[f*3+1]+U[q*3+2]*U[f*3+2]>cs){x+=F[q*3];y+=F[q*3+1];z+=F[q*3+2]}
   const l=Math.hypot(x,y,z)||1,o=f*9+j*3;N[o]=x/l;N[o+1]=y/l;N[o+2]=z/l}
  g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g}
 /* a box with rounded edges */
 function rb(w,h,d,r){if(low){if(Math.max(w,h,d)<.2||Math.min(w,h,d)<.03&&Math.max(w,h,d)<.6)return null;return B(w,h,d)}if(Math.min(w,h,d)<.045)return B(w,h,d);r=Math.min(r==null?.04:r,w*.49,h*.49,d*.49);const P=[],N=[],H=[w/2,h/2,d/2];
  const v=(s,a)=>{const p=[0,1,2].map(i=>s[i]*(i===a?H[i]:H[i]-r)),n=[0,0,0];n[a]=s[a];return[p,n]};
  const tri=(a,b,c)=>{const e=[0,1,2].map(i=>b[0][i]-a[0][i]),f=[0,1,2].map(i=>c[0][i]-a[0][i]),x=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],m=[0,1,2].map(i=>a[1][i]+b[1][i]+c[1][i]);
   if(x[0]*m[0]+x[1]*m[1]+x[2]*m[2]<0)[b,c]=[c,b];for(const q of [a,b,c]){P.push(...q[0]);N.push(...q[1])}},quad=(a,b,c,e)=>{tri(a,b,c);tri(a,c,e)};
  for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3;for(const s of [1,-1]){const k=(i,j)=>{const q=[0,0,0];q[a]=s;q[b]=i;q[c]=j;return v(q,a)};quad(k(1,1),k(1,-1),k(-1,-1),k(-1,1));
    for(const u of [1,-1]){const e=(j,w2)=>{const q=[0,0,0];q[a]=s;q[b]=u;q[c]=j;return v(q,w2)};quad(e(1,a),e(-1,a),e(-1,b),e(1,b))}}}
  for(const x of [1,-1])for(const y of [1,-1])for(const z of [1,-1])tri(v([x,y,z],0),v([x,y,z],1),v([x,y,z],2));
  return geo(P,N)}
 const push=(P,a,b,c)=>P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
 /* a skin over rings of points; o.open: rings don't close, o.cap: fill the ends, o.deg: crease */
 function loft(R,o){o=o||{};const P=[],m=R[0].length,e=o.open?m-1:m;for(let i=0;i<R.length-1;i++)for(let j=0;j<e;j++){const k=(j+1)%m,a=R[i][j],b=R[i+1][j],c=R[i+1][k],d=R[i][k];push(P,a,b,c);push(P,a,c,d)}
  if(o.cap!==0)for(const [r,f] of [[R[0],0],[R[R.length-1],1]]){const c=[0,1,2].map(i=>r.reduce((s,q)=>s+q[i],0)/m);for(let j=0;j<e;j++){const k=(j+1)%m;f?push(P,c,r[k],r[j]):push(P,c,r[j],r[k])}}
  /* the outside must face outwards (shade and light depend on it): closed skins are checked by their volume, open ones by o.out, a direction they should face */
  let v=0;const C=[0,0,0];for(let i=0;i<P.length;i++)C[i%3]+=P[i]*3/P.length;
  for(let i=0;i<P.length;i+=9){const a=[P[i]-C[0],P[i+1]-C[1],P[i+2]-C[2]],b=[P[i+3]-C[0],P[i+4]-C[1],P[i+5]-C[2]],c=[P[i+6]-C[0],P[i+7]-C[1],P[i+8]-C[2]];
   if(o.out){const e=[0,1,2].map(k=>b[k]-a[k]),f=[0,1,2].map(k=>c[k]-a[k]);v+=(e[1]*f[2]-e[2]*f[1])*o.out[0]+(e[2]*f[0]-e[0]*f[2])*o.out[1]+(e[0]*f[1]-e[1]*f[0])*o.out[2]}
   else v+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])}
  if(v<0&&(o.out||!o.open))for(let i=0;i<P.length;i+=9)for(let k=3;k<6;k++){const t=P[i+k];P[i+k]=P[i+k+3];P[i+k+3]=t}
  return smooth(geo(P),o.deg)}
 /* a car body along x. Stations: [x, half width, bottom, top, crown]. Sides lean in a little at the sill and the shoulder */
 const SEC=[[.84,0],[.965,.09],[1,.36],[1,.62],[.975,.84],[.9,.97],[.72,1]];
 const body=(S,o)=>loft(S.map(([x,w,a,b,cr])=>{const r=SEC.map(([z,y])=>[x,a+(b-a)*y,w*z]);r.push([x,b+(cr==null?.02:cr),0]);for(let i=SEC.length-1;i>=0;i--)r.push([x,a+(b-a)*SEC[i][1],-w*SEC[i][0]]);return r}),Object.assign({deg:44},o));
 /* a roof or canopy: thin slab with soft edges, stations [x, half width, bottom, top] */
 const slab=(S,cr)=>loft(S.map(([x,w,a,b])=>[[x,a,w*.94],[x,(a+b)/2,w],[x,b,w*.93],[x,b+(cr||0)*.75,w*.5],[x,b+(cr||0),0],[x,b+(cr||0)*.75,-w*.5],[x,b,-w*.93],[x,(a+b)/2,-w],[x,a,-w*.94]]),{deg:50});
 /* a bent pipe through points */
 function pipe(p,r,n){n=n||5;if(low){if((Array.isArray(r)?r[0]:r)<.02)return null;n=3;if(p.length>4)p=[p[0],p[p.length>>1],p[p.length-1]];if(Array.isArray(r))r=r[0]}const Q=p.map(a=>new V3(a[0],a[1],a[2])),T=Q.map((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)];return b.clone().sub(a).normalize()});
  let u=Math.abs(T[0].y)<.9?new V3(0,1,0):new V3(1,0,0);const R=Q.map((q,i)=>{const t=T[i];u=u.clone().sub(t.clone().multiplyScalar(u.dot(t))).normalize();const w=new V3().crossVectors(t,u),rr=Array.isArray(r)?r[i]:r,o=[];
   for(let k=0;k<n;k++){const a=k/n*Math.PI*2,c=Math.cos(a)*rr,s=Math.sin(a)*rr;o.push([q.x+u.x*c+w.x*s,q.y+u.y*c+w.y*s,q.z+u.z*c+w.z*s])}return o});return loft(R,{deg:80})}
 /* points along a curve through a few points, for pipes */
 const curve=(p,n)=>new THREE.CatmullRomCurve3(p.map(a=>new V3(...a))).getPoints(n||8).map(q=>[q.x,q.y,q.z]);
 /* a curved plate round (x,y): mudguards and arches. a0 to a1 in radians from the front (+x), over the top */
 function arc(x,y,r,a0,a1,w,th,n){n=low?3:n||6;th=th||.02;const R=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,c=Math.cos(a),s=Math.sin(a);R.push([[x+c*r,y+s*r,-w/2],[x+c*(r+th),y+s*(r+th),-w*.36],[x+c*(r+th),y+s*(r+th),w*.36],[x+c*r,y+s*r,w/2]])}return loft(R,{deg:50})}
 const pan=p=>{const P=[];for(let i=1;i<p.length-1;i++)push(P,p[0],p[i],p[i+1]);return smooth(geo(P),20)};
 /* a plate cut to a shape in x,y (with holes), th thick, centred on z=0 */
 function ext(p,th,holes,bev){const S=new THREE.Shape(p.map(a=>new THREE.Vector2(a[0],a[1])));for(const h of holes||[])S.holes.push(new THREE.Path(h.map(a=>new THREE.Vector2(a[0],a[1]))));
  let g=new THREE.ExtrudeGeometry(S,{depth:th,bevelEnabled:!!bev,bevelThickness:bev||0,bevelSize:bev||0,bevelOffset:-(bev||0),bevelSegments:1,curveSegments:4});g=g.index?g.toNonIndexed():g;const o=geo(Array.from(g.attributes.position.array));o.translate(0,0,-th/2);return smooth(o,40)}
 /* rounded rectangle outline, for windows cut in a plate */
 const rr=(x0,y0,x1,y1,r)=>{const o=[];for(const [cx,cy,a] of [[x1-r,y1-r,0],[x0+r,y1-r,1],[x0+r,y0+r,2],[x1-r,y0+r,3]])for(let i=0;i<=2;i++){const q=(a+i/2)*Math.PI/2;o.push([cx+Math.cos(q)*r,cy+Math.sin(q)*r])}return o};
 /* a tiny 3 x 5 alphabet: each digit is one row of three dots */
 const FONT={};'A25755 B65656 C34443 D65556 E74647 F74644 G34553 H55755 I72227 J11152 K55655 L44447 M57755 N75555 O25552 P65644 Q25563 R65655 S34216 T72222 U55557 V55552 W55775 X55255 Y55222 Z71247 075557 126227 261247 361216 455711 574616 634757 771122 875757 975716 -00700 .00002 &25253 /11244 +02720'.split(' ').forEach(q=>FONT[q[0]]=q.slice(1));
 const WIDE={N:[4,[9,13,11,9,9]],M:[5,[17,27,21,17,17]],W:[5,[17,17,21,27,17]]};
 /* flat lettering, h tall, facing +z, centred */
 function word(s,h){if(low)return null;const u=h/5,P=[],G=[...s.toUpperCase()].map(c=>WIDE[c]||[3,(FONT[c]||'00000').split('').map(Number)]),W=G.reduce((a,g)=>a+g[0]+1,-1);let o=-W/2;
  for(const [w,f] of G){f.forEach((b,y)=>{for(let x=0;x<w;x++)if(b>>(w-1-x)&1){let e=x;while(e<w-1&&b>>(w-2-e)&1)e++;const X0=(o+x)*u*.92,X1=(o+e+1)*u*.92,Y0=(1.5-y)*u,Y1=(2.5-y)*u;push(P,[X0,Y0,0],[X1,Y0,0],[X1,Y1,0]);push(P,[X0,Y0,0],[X1,Y1,0],[X0,Y1,0]);x=e}});o+=w+1}
  if(!P.length)P.push(0,0,0,0,0,0,0,0,0);return geo(P,P.map((v,i)=>i%3===2?1:0))}
 /* ring round the z axis from [radius, z] pairs */
 function lathe(L,n){if(low)n=Math.min(n,7);const R=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;R.push(L.map(([r,z])=>[Math.cos(a)*r,Math.sin(a)*r,z]))}return loft(R,{open:1,cap:0,deg:40})}
 /* a wheel round the z axis, as parts. k: 'car' alloy, 'steel' pressed steel, 'moto' five-spoke cast, 'wire' thin with spokes, 'off' chunky */
 function wheel(r,w,k,n){if(low){const c=new THREE.CylinderGeometry(r,r,w,9),e=k==='wire'?.6:.55;return[[c,'#1d1d20',[0,0,0],[Math.PI/2,0,0]],[new THREE.CylinderGeometry(r*e,r*e,w+.02,7),k==='wire'?'#6a6d72':k==='car'||k==='off'?'#7c8086':'#d0d2d2',[0,0,0],[Math.PI/2,0,0]]]}
  const h=w/2,DK='#1d1d20',CH='#c4c8ce',o=[],wire=k==='wire',ri=r*(wire?.88:k==='moto'?.72:k==='off'?.58:.64);n=n||14;
  o.push([lathe([[ri,-h*.8],[r*.93,-h],[r,-h*.55],[r,h*.55],[r*.93,h],[ri,h*.8]],n),DK]);
  if(k==='car'||k==='off'||k==='steel'){for(const s of [1,-1]){o.push([lathe([[ri,h*.8*s],[ri*.9,h*.92*s],[ri*.84,h*.35*s],[.001,h*.35*s]],n),k==='steel'?'#d8d8d4':'#34363c']);
    if(k==='steel')o.push([lathe([[ri*.42,h*.35*s],[ri*.34,h*.8*s],[.001,h*.85*s]],8),CH]);
    else{for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.3;o.push([B(ri*.8,ri*.26,h*.3),k==='off'?'#8e9298':CH,[Math.cos(a)*ri*.46,Math.sin(a)*ri*.46,h*.72*s],[0,0,a]])}o.push([CY(ri*.2,ri*.24,h*.3,8),CH,[0,0,h*.8*s],[Math.PI/2*s,0,0]])}}
   if(k==='off')for(let i=0;i<n;i++){const a=i/n*Math.PI*2;o.push([B(r*.09,r*.2,w*.96),DK,[Math.cos(a)*r*.985,Math.sin(a)*r*.985,0],[0,0,a]])}}
  else{o.push([lathe([[ri,-h*.8],[ri*.93,-h*.5],[ri*.93,h*.5],[ri,h*.8]],n),CH]);
   if(wire)for(let i=0;i<7;i++){const a=i/7*Math.PI;for(const s of [1,-1])o.push([B(ri*1.86,r*.012,.004),CH,[0,0,s*.012],[0,s*.03,a+s*.12]])}
   else for(let i=0;i<5;i++){const a=i/5*Math.PI*2;o.push([B(ri*.82,r*.13,w*.4),'#4a4d54',[Math.cos(a)*ri*.52,Math.sin(a)*ri*.52,0],[0,0,a]])}
   o.push([CY(r*.13,r*.13,w*1.15,8),CH,[0,0,0],[Math.PI/2,0,0]])}
  return o}
 /* shine by colour: glass, chrome and lamps reflect most, rubber hardly at all */
 const SHINE={'#1b2530':.8,'#7fb3c4':.72,'#c4c8ce':.85,'#d9d6de':.8,'#fff6c8':.5,'#ff3b3b':.5,'#c4281c':.5,'#1d1d20':.06,'#2a2830':.14};
 function kitS(parts){const list=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();let n=0;
  for(const p of parts){if(!p[0])continue;const g=p[0].index?p[0].toNonIndexed():p[0].clone();m.compose(new V3(...(p[2]||[0,0,0])),q.setFromEuler(e.set(...(p[3]||[0,0,0]))),new V3(...(p[4]||[1,1,1])));g.applyMatrix4(m);list.push([g,new THREE.Color(p[1]),p[5]!=null?p[5]:SHINE[p[1]]||0]);n+=g.attributes.position.count}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),S=new Float32Array(n);let i=0;
  for(const [g,c,s] of list){const k=g.attributes.position.count;P.set(g.attributes.position.array,i*3);N.set(g.attributes.normal.array,i*3);for(let j=i;j<i+k;j++){C[j*3]=c.r;C[j*3+1]=c.g;C[j*3+2]=c.b;S[j]=s}i+=k}
  return fin(P,N,C,S)}
 const fin=(P,N,C,S)=>{const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(P,3));o.setAttribute('normal',new THREE.BufferAttribute(N,3));o.setAttribute('color',new THREE.BufferAttribute(C,3));o.setAttribute('gl',new THREE.BufferAttribute(S,1));return o};
 function cat(L){let n=0;for(const g of L)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),S=new Float32Array(n);let i=0;
  for(const g of L){const a=g.attributes;P.set(a.position.array,i*3);N.set(a.normal.array,i*3);C.set(a.color.array,i*3);if(a.gl)S.set(a.gl.array,i);i+=a.position.count}return fin(P,N,C,S)}
 /* smaller numbers for the graphics chip: a third of the memory. With a store, every colour of one shape shares its points */
 function pack(g,store,id){const a=g.attributes,n=a.position.count,N=new Int8Array(n*4),C=new Uint8Array(n*4),S=new Uint8Array(n*4),s0=store&&store.get(id);
  for(let i=0;i<n;i++){for(let j=0;j<3;j++){N[i*4+j]=Math.round(a.normal.array[i*3+j]*127);C[i*4+j]=Math.round(Math.min(1,a.color.array[i*3+j])*255)}C[i*4+3]=255;if(a.gl)S[i*4]=Math.round(a.gl.array[i]*255)}
  const o=new THREE.BufferGeometry(),A=(d)=>new THREE.BufferAttribute(d,4,true);o.setAttribute('position',s0?s0.position:a.position);o.setAttribute('normal',s0?s0.normal:A(N));o.setAttribute('gl',s0?s0.gl:A(S));o.setAttribute('color',A(C));
  if(store&&!s0)store.set(id,o.attributes);o.computeBoundingSphere();return o}
 /* move a list of parts */
 const at=(L,x,y,z)=>L.map(p=>{const q=p[2]||[0,0,0];return[p[0],p[1],[q[0]+x,q[1]+y,q[2]+z],p[3],p[4],p[5]]});
 const lite=f=>{low=1;try{return f()}finally{low=0}};
 return {lite,rb,loft,body,slab,pipe,curve,arc,pan,ext,rr,word,lathe,wheel,kit:kitS,cat,pack,at,smooth}})();
/* paint, chrome and glass: the usual soft light plus a reflection of the sky, a dark line of trees and the ground, and a glint of sun */
const vehMat=toon({vertexColors:true,side:THREE.DoubleSide,shadowSide:THREE.BackSide});vehMat.userData.noCut=1;
vehMat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uC:SKYU.uC,uTint:SKYU.uTint,uSunD:SKYU.uSunD,uSunC:SKYU.uSunC,uSunI:SKYU.uSunI});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float gl;varying float vGl;varying vec3 vOP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGl=gl;vOP=position;')
  /* thin roofs would shade themselves in stripes: look the shade up from half a metre above the surface */
  .replace('#include <shadowmap_vertex>',THREE.ShaderChunk.shadowmap_vertex.replace(/directionalLightShadows\[ i \]\.shadowNormalBias/g,'0.55'));
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGl;varying vec3 vOP;uniform vec3 uC[9];uniform vec3 uTint,uSunD,uSunC;uniform float uSunI;')
 .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`if(abs(vGl-.72)<.02){float gs=fract((vOP.x+vOP.y*1.25+vOP.z)*.95);if(gs>.17||gs>.10&&gs<.135)discard;}   /* clear glass: nothing but two slanting streaks of light */
 if(vGl>.02){vec3 eV=normalize(vViewPosition),eR=(vec4(reflect(-eV,normal),0.)*viewMatrix).xyz;float eu=eR.y;
  vec3 en=mix(vec3(.44,.42,.37),mix(uC[1],uC[6],sqrt(clamp(eu,0.,1.))),smoothstep(-.03,.05,eu));en=mix(en,vec3(.20,.27,.19),smoothstep(-.05,.02,eu)*(1.-smoothstep(.07,.16,eu))*.75)*uTint;
  float ef=pow(1.-clamp(dot(eV,normal),0.,1.),4.);outgoingLight=mix(outgoingLight,en,min(.85,vGl*vGl*.58+ef*vGl*.65))+uSunC*(uSunI*vGl*pow(max(dot(eR,uSunD),0.),70.)*.8);}
 gl_FragColor = vec4( outgoingLight, diffuseColor.a );`)};
vehMat.customProgramCacheKey=()=>'vehMat';
