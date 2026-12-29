// How light falls on things, the outlines, painted textures, the shared noise picture, and the kit that nearly every model is built with.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0080 grad, grad.minFilter, grad.generateMipmaps, grad.needsUpdate, toon, lineMat, outline, texCanvas, …

// light falls off smoothly round a shape; the shaded side is cooler than the sunny side (2.23; it was three hard tones)
const grad=(()=>{const n=32,d=new Uint8Array(n*4);for(let i=0;i<n;i++){const x=(i+.5)/n*2-1,s=(a,b)=>{const q=Math.min(1,Math.max(0,(x-a)/(b-a)));return q*q*(3-2*q)},k=.7*s(-.35,.65)+.3*s(-.02,.16),v=.37+.63*k;
  d[i*4]=255*Math.min(1,v*(.87+.13*k));d[i*4+1]=255*Math.min(1,v*(.94+.06*k));d[i*4+2]=255*Math.min(1,v*(1.14-.14*k));d[i*4+3]=255}
 return new THREE.DataTexture(d,n,1,THREE.RGBAFormat)})();
grad.minFilter=grad.magFilter=THREE.LinearFilter;grad.generateMipmaps=false;grad.needsUpdate=true;
/* one small picture that repeats without a seam, shared by the sea, the seabed, the ground and the high cloud:
   red + green = the slope of small waves, blue = their height, alpha = soft cloudy noise. WAVES.fbm(x,y) reads the noise in code (0 to 1) */
/* 2.33: rain (look/rain.js). x how wet the ground is, y how hard it rains, z how grey the sky is. WETG: wet ground, puddles that mirror
   the sky and the rings of falling drops; hold = how well this ground holds a puddle. wetWrap adds it to roads and pavings */
const WET={value:new THREE.Vector4(0,0,0,0)},WSKY={value:new THREE.Color('#a4afb7')},WETT={value:0};
const WETG=`uniform vec4 uWet;uniform vec3 uWSky;uniform float uWT;
float wH(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 wetC(sampler2D wv,vec3 c,vec3 w,float up,float hold){float W=uWet.x,ds=length(w-cameraPosition),vy=clamp((cameraPosition.y-w.y)/ds,0.,1.);
 float a=texture2D(wv,w.xz*.043).a*.78+texture2D(wv,w.zx*.19).a*.22,th=mix(.86,.53,W*hold),pd=smoothstep(th,th+.045,a)*step(.985,up)*step(.2,hold)*W,fr=pow(1.-vy,3.),rg=0.;
 c*=1.-W*(.16+.22*hold);c=mix(c,c*vec3(.94,.98,1.05),W*.6);
 if(uWet.y>.02&&ds<24.&&up>.9){for(int i=0;i<2;i++){float k=float(i);vec2 q=w.xz*(1.5+k)+k*7.3,d=floor(q);float h=wH(d),x=uWT*(1.2+.6*h)+h*7.,p=fract(x);vec2 f=fract(q)-.5-(vec2(h,wH(d+3.1))-.5)*.45;
   rg+=(1.-p)*smoothstep(.055,0.,abs(length(f)-p*.34))*step(wH(d+floor(x)*1.7),.25+.65*uWet.y);}rg*=(1.-ds/24.);}
 c=mix(c,uWSky,clamp(pd*(.34+.6*fr)+W*hold*.30*fr,0.,.9));return c+rg*(.05+.26*pd+.08*hold);}
`;
function wetWrap(m,hold){if(!m||m.userData.wet||Array.isArray(m)||m.isShaderMaterial)return;m.userData.wet=1;const prev=m.onBeforeCompile,pk=m.customProgramCacheKey.bind(m);
 m.onBeforeCompile=function(s,r){if(prev)prev.call(this,s,r);if(s.vertexShader.indexOf('#include <project_vertex>')<0||s.fragmentShader.indexOf('#include <color_fragment>')<0)return;
  Object.assign(s.uniforms,{uWet:WET,uWSky:WSKY,uWT:WETT,uWw:{value:WAVES}});
  s.vertexShader='varying vec4 vWw;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 ww=vec4(transformed,1.);vec3 wn=normal;\n#ifdef USE_INSTANCING\nww=instanceMatrix*ww;wn=mat3(instanceMatrix)*wn;\n#endif\nvWw=vec4((modelMatrix*ww).xyz,normalize(mat3(modelMatrix)*wn).y);}');
  s.fragmentShader='varying vec4 vWw;uniform sampler2D uWw;\n'+WETG+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(uWet.x>.001)diffuseColor.rgb=wetC(uWw,diffuseColor.rgb,vWw.xyz,abs(vWw.w),'+hold.toFixed(2)+');')};
 m.customProgramCacheKey=()=>'wet'+hold+'|'+pk();m.needsUpdate=true}
const WAVES=(()=>{const n=LITE?128:256,m=n-1,d=new Uint8Array(n*n*4),SN=new Float32Array(n);for(let i=0;i<n;i++)SN[i]=Math.sin(i/n*Math.PI*2);
 let s=17;const rn=()=>(s=(s*16807)%2147483647)/2147483647,W=[];
 for(let i=0;i<30;i++){const k=1.5+i*.42,a=rn()*6.283;W.push([Math.round(Math.cos(a)*k),Math.round(Math.sin(a)*k),rn()*n|0,1/Math.pow(k,1.15)])}
 const H=new Float32Array(n*n),X=new Float32Array(n*n),Y=new Float32Array(n*n),F=new Float32Array(n*n);let hm=0,xm=0;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let h=0,p=0,q=0;for(const [kx,ky,o,a] of W){const i=(kx*x+ky*y+o)&m,c=SN[(i+(n>>2))&m];h+=a*SN[i];p+=a*kx*c;q+=a*ky*c}
  const i=y*n+x;H[i]=h;X[i]=p;Y[i]=q;hm=Math.max(hm,Math.abs(h));xm=Math.max(xm,Math.abs(p),Math.abs(q))}
 let amp=.5,tot=0;for(let g=8;g<=n/2;g*=2){const L=new Float32Array(g*g).map(()=>rn()),st=n/g;tot+=amp;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/st,v=y/st,a=u|0,b=v|0,e=u-a,f=v-b,k=e*e*(3-2*e),l=f*f*(3-2*f),a1=(a+1)%g,b1=(b+1)%g;
   F[y*n+x]+=amp*((L[b*g+a]*(1-k)+L[b*g+a1]*k)*(1-l)+(L[b1*g+a]*(1-k)+L[b1*g+a1]*k)*l)}amp*=.62}
 for(let i=0;i<n*n;i++){const f=Math.min(1,Math.max(0,(F[i]/tot-.5)*1.7+.5));F[i]=f;d[i*4]=127.5+127.5*X[i]/xm;d[i*4+1]=127.5+127.5*Y[i]/xm;d[i*4+2]=127.5+127.5*H[i]/hm;d[i*4+3]=255*f}
 const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=LOWQ?2:4;t.needsUpdate=true;
 t.fbm=(x,y)=>F[((y|0)&m)*n+((x|0)&m)];return t})();
const toon=o=>{o=Object.assign({gradientMap:grad},o);delete o.flatShading;return new THREE.MeshToonMaterial(o)};   // MeshToonMaterial in r128 has no flatShading
const lineMat=new THREE.LineBasicMaterial({color:'#1b1622'});
function outline(m,ang){m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,ang||1),lineMat));return m}
function texCanvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function checker(a,b,n){return texCanvas(n*2,n*2,(x)=>{x.fillStyle=a;x.fillRect(0,0,n*2,n*2);x.fillStyle=b;x.fillRect(0,0,n,n);x.fillRect(n,n,n,n)})}
//@@ 0150 B, CY, ICO, kit, kitMat, kitMat.userData.noCut, _o, instBounds

// ---------- street detail: models seen along Boracay's roads in Street View ----------
// every model is built from a few low-poly parts merged into one geometry, drawn as instances
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),CY=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s||6),ICO=r=>new THREE.IcosahedronGeometry(r,0);
function kit(parts){
 const P=[],N=[],C=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
 for(const [g0,col,p,r,s] of parts){
  const g=g0.index?g0.toNonIndexed():g0.clone();
  m.compose(new THREE.Vector3(...(p||[0,0,0])),q.setFromEuler(e.set(...(r||[0,0,0]))),new THREE.Vector3(...(s||[1,1,1])));g.applyMatrix4(m);
  const pa=g.attributes.position,na=g.attributes.normal,c=new THREE.Color(col);
  for(let i=0;i<pa.count;i++){P.push(pa.getX(i),pa.getY(i),pa.getZ(i));N.push(na.getX(i),na.getY(i),na.getZ(i));C.push(c.r,c.g,c.b)}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;
}
const kitMat=toon({vertexColors:true,flatShading:true,side:THREE.DoubleSide});kitMat.userData.noCut=1;   // vehicles, boats, palms: never see-through
const _o=new THREE.Object3D();
// r128 culls an InstancedMesh by its base geometry's sphere (at the origin): give each one a sphere round all its instances
function instBounds(im,list){const geo=im.geometry;if(!geo.boundingSphere)geo.computeBoundingSphere();const gs=geo.boundingSphere,g=new THREE.BufferGeometry();g.index=geo.index;for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9,sm=1;for(const a of list){x0=Math.min(x0,a[0]);x1=Math.max(x1,a[0]);y0=Math.min(y0,a[1]);y1=Math.max(y1,a[1]);z0=Math.min(z0,a[2]);z1=Math.max(z1,a[2]);sm=Math.max(sm,a[4]||1,a[5]||1,a[6]||1)}
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),Math.hypot(x1-x0,y1-y0,z1-z0)/2+(gs.radius+gs.center.length())*sm);im.geometry=g}
//@@ 1650 mergeGroup, concatGeo
// a person sitting (or astride) in a seat, merged into one vertex-coloured geometry
function mergeGroup(g){g.updateMatrixWorld(true);const P=[],N=[],C=[];g.traverse(o=>{if(!o.isMesh||(o.parent&&o.parent.userData.hide))return;const geo=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld);
 const pa=geo.attributes.position,na=geo.attributes.normal,c=o.material.color,ca=o.material.vertexColors&&geo.attributes.color;for(let i=0;i<pa.count;i++){P.push(pa.getX(i),pa.getY(i),pa.getZ(i));N.push(na.getX(i),na.getY(i),na.getZ(i));if(ca)C.push(c.r*ca.getX(i),c.g*ca.getY(i),c.b*ca.getZ(i));else C.push(c.r,c.g,c.b)}});
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(P,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));out.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return out}
function concatGeo(list){const P=[],N=[],C=[];for(const g of list){const a=g.attributes;P.push(...a.position.array);N.push(...a.normal.array);C.push(...a.color.array)}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(P,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));out.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return out}
