// The hills: Mount Luho and its ridge, and the headland above Diniwid. The rest of the island stays flat.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0129 HILLS, makeHills, hillTilt, hillRay, hillFar
/* Real heights, only where the island is really high (2.25). The land everywhere else is still the low plain, so nothing there changes.
   A hill is the real ground smoothed over about 35 m, less a threshold, so slopes begin gently; it fades out at the edge of its oval
   and towards the coast. The heights sit on the same corners as the drawn ground and are read by the same triangles, so feet, wheels,
   roads and the picture agree to the millimetre. Everything asks islandElev / islandH / heightAt, which include the hill;
   ISL.hill(x,z) is the hill alone (0 on the plain). */
const HILLS=[
 {n:'Mount Luho',x:-250,z:-150,rx:900,rz:1000,fade:.72,from:22,k:1.12},
 {n:'Diniwid',x:-1950,z:-760,rx:720,rz:680,fade:.35,from:13,k:.95}];
/* real, base: height at data coordinates before and after the island was flattened */
function makeHills(real,base,GW,GH,SX,SY,roads){
 const F=new Float32Array(GW*GH),ON=new Uint8Array(GW*GH),CX=SX/(GW-1),CZ=SY/(GH-1),ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
 /* steps to the nearest sea or beach corner */
 const D=new Uint8Array(GW*GH).fill(9);let Q=[];for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)if(base(-SX/2+i*CX,SY/2-j*CZ)<.55){D[j*GW+i]=0;Q.push(j*GW+i)}
 for(let s=1;s<6;s++){const N=[];for(const q of Q){const i=q%GW,j=(q/GW)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=GW||v>=GH)continue;const w=v*GW+u;if(D[w]>s){D[w]=s;N.push(w)}}}Q=N}
 const K=[];for(let i=-5;i<=5;i++)K.push(Math.exp(-i*i/2/1.6/1.6));const KS=K.reduce((a,b)=>a+b);
 for(const H of HILLS){const i0=Math.max(1,Math.floor((H.x-H.rx+SX/2)/CX)),i1=Math.min(GW-2,Math.ceil((H.x+H.rx+SX/2)/CX)),j0=Math.max(1,Math.floor((H.z-H.rz+SY/2)/CZ)),j1=Math.min(GH-2,Math.ceil((H.z+H.rz+SY/2)/CZ)),
   w=i1-i0+1,h=j1-j0+1,A=new Float32Array(w*(h+10));
  for(let j=-5;j<h+5;j++)for(let i=0;i<w;i++){let s=0;for(let k=-5;k<=5;k++)s+=K[k+5]*Math.max(0,real(-SX/2+(i0+i+k)*CX,SY/2-(j0+j)*CZ));A[(j+5)*w+i]=s/KS}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=-SX/2+(i0+i)*CX,z=-SY/2+(j0+j)*CZ,m=1-ss(H.fade,1,Math.hypot((x-H.x)/H.rx,(z-H.z)/H.rz)),o=(j0+j)*GW+i0+i;if(m<=0||D[o]<2)continue;
   let s=0;for(let k=-5;k<=5;k++)s+=K[k+5]*A[(j+5+k)*w+i];const v=5*Math.log(1+Math.exp(Math.min(40,(s/KS-H.from)/5)))-.9;if(v>0)F[o]=Math.max(F[o],v*H.k*m*ss(.6,3.4,D[o]))}}
 /* roads are cut into the hillside: the corners round each road are nudged until it lies nearly level from side to side and climbs
    no steeper than about one in five */
 {const wt=(x,z)=>{const a=(x+SX/2)/CX,b=(z+SY/2)/CZ,i=Math.min(GW-2,Math.max(0,a|0)),j=Math.min(GH-2,Math.max(0,b|0)),o=j*GW+i,f=a-i,g=b-j;return f+g<=1?[[o,1-f-g],[o+1,f],[o+GW,g]]:[[o+GW+1,f+g-1],[o+GW,1-f],[o+1,1-g]]},
   val=w=>w[0][1]*F[w[0][0]]+w[1][1]*F[w[1][0]]+w[2][1]*F[w[2][0]],J=[];
  for(const r of roads||[]){const W={primary:4,secondary:4,tertiary:3.5,unclassified:3,residential:3,living_street:2.5,service:2.5,track:2}[r.c];if(!W)continue;let pv=null;
   for(let q=0;q+3<r.p.length;q+=2){const x0=r.p[q],z0=-r.p[q+1],x1=r.p[q+2],z1=-r.p[q+3],L=Math.hypot(x1-x0,z1-z0);if(L<.5)continue;const n=Math.max(1,Math.round(L/8)),nx=-(z1-z0)/L*W,nz=(x1-x0)/L*W;
    for(let s=0;s<n;s++){const u=(s+.5)/n,x=x0+(x1-x0)*u,z=z0+(z1-z0)*u,c=wt(x,z);if(val(c)<=0){pv=null;continue}J.push([wt(x+nx,z+nz),wt(x-nx,z-nz),W*2*.05]);if(pv)J.push([c,pv.c,Math.hypot(x-pv.x,z-pv.z)*.19]);pv={c,x,z}}}}
  const G=new Map();for(let it=0;it<40;it++)for(const [a,b,mx] of J){let e=val(a)-val(b);e=e>mx?e-mx:e<-mx?e+mx:0;if(!e)continue;G.clear();for(const [o,w] of a)G.set(o,(G.get(o)||0)+w);for(const [o,w] of b)G.set(o,(G.get(o)||0)-w);
   let n2=0;for(const [o,g] of G)if(F[o]>0)n2+=g*g;if(n2<.02)continue;const k=.45*e/n2;for(const [o,g] of G)if(F[o]>0)F[o]=Math.max(.01,F[o]-Math.max(-2,Math.min(2,k*g)))}}
 for(let j=0;j<GH-1;j++)for(let i=0;i<GW-1;i++){const o=j*GW+i;if(F[o]||F[o+1]||F[o+GW]||F[o+GW+1])ON[o]=1}
 const hill=(x,z)=>{const a=(x+SX/2)/CX,b=(z+SY/2)/CZ;if(!(a>=0&&b>=0&&a<GW-1&&b<GH-1))return 0;const i=a|0,j=b|0,o=j*GW+i;if(!ON[o])return 0;const f=a-i,g=b-j,B=F[o+GW],E=F[o+1];
  if(f+g<=1){const A=F[o];return A+f*(E-A)+g*(B-A)}const C=F[o+GW+1];return C+(1-f)*(B-C)+(1-g)*(E-C)};
 return {F,ON,CX,CZ,hill}}
/* sit something of length l on the slope: nose up or down, and leaning with the ground unless it is a two-wheeler */
function hillTilt(m,x,z,yaw,l,lean,bike){m.rotation.y=yaw;if(!ISL.hill||!ISL.hill(x,z)){m.rotation.x=lean||0;m.rotation.z=0;return}
 const c=Math.cos(yaw)*l*.36,s=-Math.sin(yaw)*l*.36,H=ISL.hill,p=Math.atan2(H(x+c,z+s)-H(x-c,z-s),l*.72);
 const r=bike?0:-Math.atan2(H(x-s*.5,z+c*.5)-H(x+s*.5,z-c*.5),l*.36);m.rotation.x=(lean||0)+r;m.rotation.z=p}
/* where a ray from the camera first meets the ground (null: it never does within 400 m) */
function hillRay(o,d){let k0=0;for(let k=1;k<400;k+=k<60?1:3){if(o.y+d.y*k<=Math.max(heightAt(o.x+d.x*k,o.z+d.z*k),0)){let a=k0,b=k;for(let i=0;i<8;i++){const m=(a+b)/2;if(o.y+d.y*m<=Math.max(heightAt(o.x+d.x*m,o.z+d.z*m),0))b=m;else a=m}return b}k0=k}return null}
/* the two hills seen from beyond the 760 m the game draws: a plain shape in haze, always behind everything else (its depth is squeezed
   against the far plane), fainter the further off it is. About 2,000 triangles and nothing to work out on the way */
function hillFar(){const {F,CX,CZ}=ISL.hm,GW=Math.round(ISL.SX/CX)+1,GH=Math.round(ISL.SY/CZ)+1,P=[],I=[],id=new Map(),st=2,at=(i,j)=>{const k=j*GW+i;if(!id.has(k)){id.set(k,P.length/3);P.push(-ISL.SX/2+i*CX,F[k]-.5,-ISL.SY/2+j*CZ)}return id.get(k)};
 for(let j=0;j+st<GH;j+=st)for(let i=0;i+st<GW;i+=st){const o=j*GW+i;if(Math.max(F[o],F[o+st],F[o+st*GW],F[o+st*GW+st])<5)continue;const a=at(i,j),b=at(i,j+st),c=at(i+st,j+st),d=at(i+st,j);I.push(a,b,d,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.clone(THREE.UniformsLib.fog),fog:true,side:THREE.DoubleSide,
  vertexShader:`uniform float fogFar;varying float fogUp,vD,vS;void main(){vec4 w=modelMatrix*vec4(position,1.);fogUp=w.y;vec4 p=viewMatrix*w;vD=length(w.xyz-cameraPosition);vS=dot(normal,normalize(vec3(-.5,.75,.3)));
   gl_Position=projectionMatrix*p;gl_Position.z=gl_Position.w*(.999945+.00005*min(vD/6000.,1.));if(fogFar>1e4)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`uniform vec3 fogColor;varying float fogUp,vD,vS;void main(){float k=exp(-max(vD-700.,0.)/5000.);gl_FragColor=vec4(fogColor*mix(vec3(1.),`+HILLHAZE+`*(.93+.1*vS),k),1.);}`}));
 m.frustumCulled=false;m.renderOrder=5;m.userData.noCut=1;m.raycast=()=>{};scene.add(m);ISL.hillFar=m}
