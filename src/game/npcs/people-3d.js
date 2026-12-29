// Turns the people near the camera into real 3D figures.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1040 P3D, P3D_TOW, P3D_GLSL, P3D_FRAG, P3D_LIGHT, P3D_KILL, p3dLookGeo, p3dInst, p3dGrid, p3dAdd, …
// ---------- people up close: real 3D figures near the camera focus, sprites further away ----------
// Everyone in the crowd within P3D.r metres (about 50) of the camera focus is drawn as a real 3D toon figure
// (the same FIG figures as the sprites, so looks, colours and children's scale match), animated on the graphics card by
// joint: walk and run with bending knees and elbows, each look's own manner (FIG.MAN), guard / punch / reel, lying and
// sitting on towels, knocked down. The few nearest to you get the more detailed figure (P3D.near).
// One InstancedBufferGeometry per look (6 draw calls + 6 shadow draws + 1 for towels) and one shared toon material;
// 2.28: no dark outline any more; shirts, dresses and swimwear are printed by CLOTH (people-models.js) from the person's own
// number (iP.x; -1 = the colours of the look), which also makes them slimmer or broader. The handover is done in the shaders:
// PEOPLE_NEAR (declared with PEOPLE_T) = (focus x, focus z, radius R, band) is shared by every crowd sprite shader and the 3D shader, both
// compute where the person is from the same numbers, and over the band [R-band, R] the sprite and the 3D figure
// split the pixels with the same screen dither (no popping line, never both, never neither). The CPU only
// gathers who is near (grid buckets) and writes their instance data each frame into preallocated arrays.
// Budget: at most P3D.budget figures and P3D.tris triangles; when a crowd is denser than that, R shrinks.
// API: P3D.on (false = all sprites), P3D.R, P3D.band, P3D.budget, P3D.tris, P3D.n/triN/r (stats).
// Anyone drawn in ISL.crowd.actorMesh / fightMesh / bodies (iA,iB,iP as before) gets a 3D twin automatically;
// the look index picks the 3D model (LOOKS entries added before initPeople3D get their own; others use look%n).
const P3D={R:50,band:5,margin:.6,budget:LOWQ?140:200,tris:LOWQ?60000:110000,near:LOWQ?9:16,nearR:22,on:true,r:0,n:0,triN:0,meshes:null};
const P3D_TOW=[['#e8372c','#f4efe4'],['#2f7fd1','#f6d34a'],['#3aa655','#f4efe4'],['#e0489a','#f6d34a'],['#f2832c','#2b2b33'],['#7fc8b8','#f4efe4'],['#6a2ca0','#f2c230'],['#f6d34a','#1f8fa8']];
const P3D_MAN={value:FIG.MAN.flat().map(a=>new THREE.Vector4(...a))};
/* aPart: 0 root, 1 body, 2-3 thighs, 4-5 upper arms, 6 hat, 7-8 shins, 9-10 forearms, 11 head. aMan: the look's manner */
const P3D_GLSL=`attribute vec3 iA;attribute vec3 iB;attribute vec4 iP;attribute vec4 iM;attribute float aPart;attribute float aMan;
uniform vec4 uDodge;uniform float uTime;uniform vec4 uNear;uniform vec4 uMan[${FIG.MAN.length*4}];varying float vFade;float p3Kill;
/* slimmer or broader, everything but the head */
vec3 p3Fat(){float f=aPart>10.5||(aPart>5.5&&aPart<6.5)||iP.x<0.?1.:.93+.15*fract(iP.x*37.7);return vec3(f,1.,f);}
mat3 p3X(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 p3Y(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 p3Z(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void p3Xf(out mat3 M,out vec3 T,float cut){
 float man=aMan;
 vec3 pos;float fy=0.,sp=iP.y;vec2 dir;
 if(iM.x<.5){vec3 d=iB-iA;float L=max(length(d.xz),.001);float k=fract(uTime*sp/(2.*L)+iP.x)*2.;float f=k<1.?k:2.-k;pos=iA+d*f;dir=(k<1.?1.:-1.)*d.xz;vec2 dd_=pos.xz-uDodge.xy;float dl_=length(dd_);if(dl_<uDodge.z){vec2 nd_=length(dir)>1e-5?normalize(dir):vec2(0.,1.),pp_=vec2(nd_.y,-nd_.x);float sd_=dot(dd_,pp_)<0.?-1.:1.,s_=1.-dl_/uDodge.z;pos.xz+=pp_*sd_*(uDodge.z-dl_)*1.15;pos.y+=s_*s_*.3;}}
 else{pos=iA;dir=iB.xz;}
 if(iM.y>3.5)fy=iM.z;else if(dot(dir,dir)>1e-8)fy=atan(dir.x,dir.y);
 float nd=length(pos.xz-uNear.xy);vFade=clamp((uNear.z-nd)/uNear.w,0.,1.);bool hat=aPart>5.5&&aPart<6.5;
 p3Kill=(nd>=cut||iP.w<=0.||(hat&&iM.w<.5))?1.:0.;
 float pose=iM.y,v=iP.z;vec3 gp=vec3(0.),bp=vec3(0.);float gx=0.,bx=0.,by=0.,bz=0.,k0=.05,k1=.05;vec3 hd=vec3(0.);vec2 l0=vec2(0.),l1=vec2(0.);vec4 a0=vec4(0.,0.,-.15,0.),a1=a0;
 if(pose<.5){float ph=sp<.01?0.:fract(uTime*sp/1.5+iP.x*7.)*6.2831853,s=sin(ph),c=cos(ph),run=smoothstep(2.6,4.6,sp),st=1.-smoothstep(.28,.55,sp),o=iP.x*40.;
  if(st>.5&&uMan[int(man)*4+3].x+uMan[int(man)*4+3].y<.9)man=12.+floor(fract(iP.x*7.31)*4.);
  int m=int(man+.5)*4;vec4 A=uMan[m],B=uMan[m+1],C=uMan[m+2],D=uMan[m+3];float q=1.-run,am=mix(1.,C.w*mix(1.,.35,st),q),sw=mix(1.,C.z,q);
  l0.x=s*.5*(1.+.5*run)*am;l1.x=-l0.x;k0=.06+max(0.,-c)*(.72+.75*run)*am;k1=.06+max(0.,c)*(.72+.75*run)*am;
  a0=mix(vec4(-s*.45*(1.+.8*run)*sw,-.04,-(.18+.30*max(0.,s)+1.15*run),0.),A,D.x*q);a1=mix(vec4(s*.45*(1.+.8*run)*sw,.04,-(.18+.30*max(0.,-s)+1.15*run),0.),B,D.y*q);
  bp.y=abs(c)*.04*(1.+run)*am+.022*D.w*abs(s)*q;if(v>1.5)a1=vec4(-.62,-.05,-1.75,0.);   /* holding an umbrella */
  bx=.16*run+C.x*q;by=-s*.07*sw;bz=s*.032*D.z*q;
  hd=vec3(C.y*q-bx*.7+D.w*.07*sin(ph*2.)*q,-by+mix(.16*sin(uTime*.4+o),.6*sin(uTime*.5+o),st)*q*(C.y>.3?.2:1.),-bz*.9);}
 else if(pose<3.5){l0=vec2(-.30,-.08);l1=vec2(.25,.08);k0=.35;k1=.25;hd.x=.08;
  if(pose<2.5){float pz=iM.z,am=pz>2.?1.:0.,ph=pz-am*4.,sg=am>.5?-1.:1.;a0=vec4(-.75,.12,-1.75,.25);a1=vec4(-.75,-.12,-1.75,-.25);bx=.10;
   if(ph<-.001){float w=-ph;if(am<.5)a0=mix(a0,vec4(-.25,-.25,-2.0,.1),w);else a1=mix(a1,vec4(-.25,.25,-2.0,-.1),w);by=.32*w*sg;bp.z=-.05*w;}
   else if(ph>.001){float e=ph;if(am<.5)a0=mix(a0,vec4(-1.62,.04,-.05,0.),e);else a1=mix(a1,vec4(-1.62,-.04,-.05,0.),e);by=-.42*e*sg;bp.z=.13*e;l0.x=-.30-.22*e;}
   else if(pose>1.5){a0=vec4(-1.62,.05,-.05,0.);by=-.38;bp.z=.1;l0.x=-.45;}hd.y=-by*.8;}
  else{bx=-.32;a0=vec4(-.5,-.6,-.6,0.);a1=vec4(-.4,.6,-.7,0.);l0.x=.2;l1.x=-.15;hd.x=-.25;}}
 else if(pose<4.5){bool fr=mod(v,2.)>.5;gx=fr?1.5707963:-1.5707963;gp=vec3(0.,.13,fr?-.95:.95);a0=vec4(0.,-.12,-.1,0.);a1=vec4(0.,.12,-.1,0.);
  if(mod(floor(v/2.),2.)>.5){if(fr){a0=vec4(2.9845130,0.,0.,1.25);a1=vec4(2.9845130,0.,0.,-1.25);}else{a0=vec4(-2.5,-.55,-1.9,.5);a1=vec4(-2.5,.55,-1.9,-.5);}}
  if(mod(floor(v/4.),2.)>.5){l0.y=.12;l1.y=-.12;}
  if(mod(floor(v/8.),2.)>.5){if(fr){float w=uTime*1.1+iA.x;k0=1.35+.30*sin(w);k1=1.35-.30*sin(w);}else{l0.x=-.85;k0=1.59;}}
  if(fr)hd.y=1.1;}
 else if(pose<5.5){gp.y=-.79;float w=floor(v+.5),o=iA.x*3.;hd=vec3(.05+.05*sin(uTime*.3+o),.55*sin(uTime*.35+o),0.);
  if(w<.5){bx=-.22;l0.x=l1.x=-1.35;k0=k1=.02;a0=vec4(.75,-.15,-.05,0.);a1=vec4(.75,.15,-.05,0.);}
  else if(w<1.5){bx=-.18;l0=vec2(-2.28,.05);k0=2.11;l1=vec2(-1.39,.08);k1=.02;a1=vec4(.72,.15,-.05,0.);a0=vec4(-1.02,.02,-.35,0.);}
  else{bx=.16;l0=vec2(-2.62,-.04);l1=vec2(-2.62,.04);k0=k1=2.11;a0=vec4(-1.18,.05,-.60,.55);a1=vec4(-1.18,-.05,-.60,-.55);}}
 else if(pose>6.5){float o=iP.x*40.,S;   /* 2.33: daily life (daily-life.js) */
  if(pose<7.5){S=sin(uTime*3.2+o);bx=.26;by=.26*S;bz=.03*S;l0=vec2(-.22,-.06);l1=vec2(.12,.06);k0=.22;k1=.10;a0=vec4(-.62,.22,-.55,0.);a1=vec4(-.95,-.30,-.35,0.);hd=vec3(.18,-.2*S,0.);}
  else if(pose<8.5){S=sin(uTime*.5+o);if(v>2.5){a0=vec4(-.12,-.30,-1.5,.5);a1=vec4(-.1,-.04,-.2,0.);hd=vec3(0.,.5*S,0.);l0.y=-.06;}
   else{bx=.16;a0=vec4(-.95,.04,-.62,.2);a1=v>.5?vec4(-1.15,-.05,-.5+.25*S,0.):vec4(.1,.12,-.15,0.);hd=vec3(-.04+.06*sin(uTime*1.7+o),.28*S,0.);l1=vec2(.16,.05);k1=.35;}}
  else if(pose<9.5){float c=fract(uTime/7.+iP.x);S=abs(cos(uTime*5.03));
   if(c<.72){bx=.24;l0=vec2(-.42,-.08);l1=vec2(-.12,.10);k0=.62;k1=.52;gp.y=-.07;a1=vec4(-.42-.42*S,0.,-.55+.1*S,0.);a0=vec4(-.35,-.42,-.9,0.);hd=vec3(-.2,.3*sin(uTime*.9),0.);}
   else{float u=(c-.72)/.28,m=smoothstep(0.,.24,u)*(1.-smoothstep(.62,.86,u)),j=sin(3.14159*clamp((u-.14)/.24,0.,1.));gp.y=.26*j;k0=k1=.1+.5*(1.-m);l0.x=l1.x=-.05-.22*(1.-m);
    a0=mix(vec4(-.5,.1,-1.1,0.),vec4(-2.75,.12,-.25,0.),m);a1=mix(vec4(-.5,-.1,-1.1,0.),vec4(-2.75,-.12,-.25,0.),m);hd.x=-.28*m;}}
  else if(pose<10.5){S=sin(uTime*2.6+o);bx=.2;gp.y=-.08;bp.x=.05*S;l0=vec2(-.34,-.12);l1=vec2(-.34,.12);k0=.6+.1*S;k1=.6-.1*S;a0=vec4(-.7+.1*S,-.55,-.9,0.);a1=vec4(-.7-.1*S,.55,-.9,0.);hd=vec3(-.15,.35*sin(uTime*.7+o),0.);}
  else if(pose<11.5){gp=vec3(0.,-.40,-.04);l0=vec2(-1.42,-.05);l1=vec2(-1.42,.06);k0=1.42;k1=1.30;a0=vec4(-.42,.10,-.85,.35);a1=vec4(-.42,-.10,-.85,-.35);S=sin(uTime*.9+o);
   if(v<.5){bx=-.10;hd=vec3(.42+.05*S,.12,.10);}   /* asleep */
   else if(v<1.5){bx=.02;hd=vec3(0.,.55*sin(uTime*.35+o),0.);}
   else{bx=-.06;a1=vec4(-.75,-.12,-1.55+.28*sin(uTime*8.+o),-.2);hd=vec3(.02,.3*sin(uTime*.4+o),0.);}}   /* fanning the heat away */
  else{gx=-1.5707963;gp=vec3(0.,.09,.86);a0=vec4(-2.6,-.35,-1.9,.4);a1=vec4(-.25,.10,-.9,-.5);l0.x=-.75;k0=1.45;hd=vec3(.1,.25,0.);bp.z=.008*sin(uTime*1.3+o);}}
 else{gx=-1.5707963;gp=vec3(0.,.13,.95);a0=vec4(0.,-1.25,-.3,-.4);a1=vec4(0.,1.1,-.2,-.6);l0=vec2(-.35,-.18);k0=.65;l1.y=.12;hd.y=.5;}
 mat3 Ry=p3Y(fy)*iP.w,Rr=Ry*p3X(gx),Mb=Rr*p3X(bx)*p3Y(by)*p3Z(bz);vec3 tb=pos+Ry*gp+Rr*bp;
 if(aPart<1.5){M=Mb;T=tb;return;}
 if(hat||aPart>10.5){M=Mb*p3X(hd.x)*p3Y(hd.y)*p3Z(hd.z);T=tb+Mb*vec3(0.,1.5,0.);return;}
 bool leg=aPart<3.5||(aPart>6.5&&aPart<8.5),low=aPart>6.5,sd=low?(leg?aPart>7.5:aPart>9.5):(leg?aPart>2.5:aPart>4.5);
 vec2 r=leg?(sd?l1:l0):(sd?a1.xy:a0.xy);
 M=Mb*p3X(r.x)*p3Z(r.y);T=tb+Mb*(leg?vec3(sd?.1:-.1,.92,0.):vec3(sd?.243:-.243,1.42,0.));
 if(low){T+=M*vec3(0.,leg?-.43:-.27,0.);if(leg)M=M*p3X(sd?k1:k0);else{vec2 e=sd?a1.zw:a0.zw;M=M*p3X(e.x)*p3Z(e.y);}}}
`;
const P3D_FRAG=`varying float vFade;float p3Ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
// lit like the baked sprites (lightScene: the key light fixed to the camera, upper left), so the handover does not
// change a figure's shading; the sun's shadow map still darkens the key light under palms and awnings
const P3D_LIGHT=`vec3 p3g=texture2D(gradientMap,vec2(dot(normal,vec3(-.333,.337,.881))*.5+.5,0.)).rgb;float p3s=1.;
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
p3s=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
#endif
reflectedLight.directDiffuse=material.diffuseColor*vec3(.85,.803,.733)*p3g*mix(.45,1.,p3s);reflectedLight.indirectDiffuse=material.diffuseColor*vec3(.379,.349,.549);
`;
const P3D_KILL='gl_Position=vec4(0.,0.,2.,1.);';
// one look as a single indexed geometry, a number on every point for the joint it follows (aPart) and what cloth it is (aCl).
// The shader's joints are at fixed places, so the small differences in hip and shoulder width are built into the points.
function p3dLookGeo(L,q){
 const M=personModel(crowdLook(L),q),o=M.look,G=FIG.parts(o,q),Bd=FIG.bodyOf(o),J={body:1,leg0:2,leg1:3,arm0:4,arm1:5,hat:6,knee0:7,knee1:8,el0:9,el1:10,head:11},P=[],N=[],C=[],K=[],H=[],F=[],I=[],mn=o.man||0;disposeScene(M.g);
 for(const k in J){const g=G[k];if(!g||!g.I.length)continue;const s=/0$/.test(k)?-1:/1$/.test(k)?1:0,dx=!s?0:s*(/leg|knee/.test(k)?Bd.hip-.1:Bd.sh-.243),n=g.P.length/3,b0=P.length/3;
  for(let i=0;i<n;i++){P.push(g.P[i*3]+dx,g.P[i*3+1],g.P[i*3+2]);N.push(g.N[i*3],g.N[i*3+1],g.N[i*3+2]);C.push(g.C[i*3],g.C[i*3+1],g.C[i*3+2]);K.push(J[k]);H.push(mn);F.push(g.F[i]||0)}
  for(const i of g.I)I.push(b0+i)}
 const geo=new THREE.InstancedBufferGeometry();geo.setIndex(I);
 geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 geo.setAttribute('aPart',new THREE.Float32BufferAttribute(K,1));geo.setAttribute('aMan',new THREE.Float32BufferAttribute(H,1));geo.setAttribute('aCl',new THREE.Float32BufferAttribute(F,1));
 return {geo,tri:I.length/3};
}
function p3dInst(geo,cap,specs){const o={};for(const [k,n] of specs){const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*n),n);a.setUsage(THREE.DynamicDrawUsage);geo.setAttribute(k,a);o[k]=a}geo.instanceCount=0;return o}
function p3dGrid(n,X,Z,cs){   // CSR buckets of static points
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,X(i));x1=Math.max(x1,X(i));z0=Math.min(z0,Z(i));z1=Math.max(z1,Z(i))}
 if(!n){x0=z0=x1=z1=0}const nx=Math.floor((x1-x0)/cs)+1,nz=Math.floor((z1-z0)/cs)+1,cell=new Int32Array(n),st=new Int32Array(nx*nz+1),it=new Int32Array(n);
 for(let i=0;i<n;i++){cell[i]=Math.floor((Z(i)-z0)/cs)*nx+Math.floor((X(i)-x0)/cs);st[cell[i]+1]++}
 for(let c=0;c<nx*nz;c++)st[c+1]+=st[c];const f=st.slice(0,-1);for(let i=0;i<n;i++)it[f[cell[i]]++]=i;
 return {x0,z0,cs,nx,nz,st,it};
}
function p3dAdd(d,k,i,l){const S=P3D;if(S.nc<S.cd.length){const j=S.nc++;S.cd[j]=d;S.ck[j]=k;S.ci[j]=i;S.cl[j]=l}}
function p3dFlush(l){l.geo.instanceCount=l.n;l.m.visible=l.n>0;if(!l.n)return;for(const k in l.at){const a=l.at[k];a.updateRange.offset=0;a.updateRange.count=l.n*a.itemSize;a.needsUpdate=true}}
function initPeople3D(){try{p3dInit()}catch(e){console.warn('people3d',e);P3D.meshes=null;PEOPLE_NEAR.value.z=0}}   // never take the island down with it
function p3dInit(){
 const C=ISL.crowd;if(!C)return;const S=P3D,V=LOOKS.length,CAP=256;
 const mat=toon({vertexColors:true});
 mat.onBeforeCompile=s=>{CLOTH.put(s);Object.assign(s.uniforms,{uDodge:PEOPLE_DODGE,uTime:PEOPLE_T,uNear:PEOPLE_NEAR,uMan:P3D_MAN});
  s.vertexShader=CLOTH.VS+P3D_GLSL+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nmat3 pM;vec3 pT;p3Xf(pM,pT,uNear.z);objectNormal=normalize(pM*objectNormal);')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nclothV(position,color,iP.x);transformed=pM*(transformed*p3Fat())+pT;')
   .replace('#include <project_vertex>','#include <project_vertex>\nif(p3Kill>.5)'+P3D_KILL);
  s.fragmentShader=CLOTH.FS+P3D_FRAG+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=clothF(diffuseColor.rgb);').replace('#include <clipping_planes_fragment>','if(p3Ign(gl_FragCoord.xy)>=vFade)discard;\n#include <clipping_planes_fragment>')
   .replace('#include <lights_fragment_begin>',P3D_LIGHT).replace('#include <lights_fragment_maps>','').replace('#include <lights_fragment_end>','')};
 const dmat=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
 dmat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uDodge:PEOPLE_DODGE,uTime:PEOPLE_T,uNear:PEOPLE_NEAR,uMan:P3D_MAN});
  s.vertexShader=P3D_GLSL+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmat3 pM;vec3 pT;p3Xf(pM,pT,uNear.z-uNear.w*.5);transformed=pM*(transformed*p3Fat())+pT;')
   .replace('#include <project_vertex>','#include <project_vertex>\nif(p3Kill>.5)'+P3D_KILL)};
 const mk=(L,q,CAP)=>{const {geo,tri}=p3dLookGeo(L,q),at=p3dInst(geo,CAP,[['iA',3],['iB',3],['iP',4],['iM',4]]),m=new THREE.Mesh(geo,mat);
  m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.customDepthMaterial=dmat;m.visible=false;scene.add(m);return {m,geo,tri,at,n:0,cap:CAP}};
 S.looks=LOOKS.map(L=>mk(L,0,CAP));S.fine=LOOKS.map(L=>mk(L,1,S.near));   /* the crowd, and the same people for the nearest few */
 // towels under the sunbathers: 5 strips (3 for the sitters), two colours per towel
 {const P=[],N=[],K=[],I=[];for(let k=0;k<5;k++){const g=B(.85,.03,.42);g.translate(0,.015,-.84+k*.42);const pa=g.attributes.position,na=g.attributes.normal,b0=P.length/3;
   for(let i=0;i<pa.count;i++){P.push(pa.getX(i),pa.getY(i),pa.getZ(i));N.push(na.getX(i),na.getY(i),na.getZ(i));K.push(k)}for(const i of g.index.array)I.push(b0+i);g.dispose()}
  const geo=new THREE.InstancedBufferGeometry();geo.setIndex(I);geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(1),3));geo.setAttribute('aK',new THREE.Float32BufferAttribute(K,1));
  const at=p3dInst(geo,CAP,[['iT',4],['iU',2]]),tm=toon({vertexColors:true}),cols=P3D_TOW.flat().map(c=>new THREE.Color(c));
  tm.onBeforeCompile=s=>{Object.assign(s.uniforms,{uNear:PEOPLE_NEAR,uTow:{value:cols}});
   s.vertexShader=`attribute float aK;attribute vec4 iT;attribute vec2 iU;uniform vec4 uNear;uniform vec3 uTow[16];varying float vFade;
mat3 p3Y(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
`+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nvColor=uTow[int(iU.y*2.+mod(aK,2.)+.5)];')
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=p3Y(iT.w)*objectNormal;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z+=iU.x<4.?.54:0.;transformed=p3Y(iT.w)*transformed+iT.xyz;float nd=length(iT.xz-uNear.xy);vFade=clamp((uNear.z-nd)/uNear.w,0.,1.);')
    .replace('#include <project_vertex>','#include <project_vertex>\nif(nd>=uNear.z||aK>=iU.x)'+P3D_KILL);
   s.fragmentShader=P3D_FRAG+s.fragmentShader.replace('#include <clipping_planes_fragment>','if(p3Ign(gl_FragCoord.xy)>=vFade)discard;\n#include <clipping_planes_fragment>')
    .replace('#include <lights_fragment_begin>',P3D_LIGHT).replace('#include <lights_fragment_maps>','').replace('#include <lights_fragment_end>','')};
  const m=new THREE.Mesh(geo,tm);m.frustumCulled=false;m.receiveShadow=true;m.visible=false;scene.add(m);S.towel={m,geo,at,n:0,cap:CAP}}
 // buckets: walkers by the middle of their stretch (padded by the longest half-stretch), sunbathers by position
 const W=C.walkers,nw=W.length;S.wPad=0;for(const q of W)S.wPad=Math.max(S.wPad,Math.hypot(q[1][0]-q[0][0],q[1][2]-q[0][2])/2);
 S.wG=p3dGrid(nw,i=>(W[i][0][0]+W[i][1][0])/2,i=>(W[i][0][2]+W[i][1][2])/2,32);
 const LC=C.lie.C.array;S.lG=p3dGrid(C.lie.n,i=>LC[i*3],i=>LC[i*3+2],32);
 const M=1024;S.cd=new Float32Array(M);S.ck=new Uint8Array(M);S.ci=new Int32Array(M);S.cl=new Uint8Array(M);S.hc=new Int32Array(256);S.ht=new Int32Array(256);S.V=V;
 S.meshes=S.looks.concat(S.fine).map(l=>l.m).concat(S.towel.m);for(const m of S.meshes){m.userData.noCut=1;m.traverse(q=>{q.userData.noCut=1;for(const x of [].concat(q.material||[]))if(x)x.userData.noCut=1})}S.r=S.R;
}
function stepPeople3D(dt){
 const S=P3D,C=ISL.crowd;if(!S.meshes||!C)return;const t0=performance.now();
 const fx=focus.x,fz=focus.z,T=PEOPLE_T.value,Rm=S.on?S.R:0,mg=S.margin,rq=Rm+mg,V=S.V,NL=S.looks.length,cd=S.cd,ck=S.ck,ci=S.ci,cl=S.cl,add=p3dAdd;S.nc=0;
 if(Rm>0){
  // crowd walkers (the same sums as the sprite shader), sunbathers and sitters
  const W=C.walkers,WP=C.wAttr.array;let G=S.wG,pad=rq+S.wPad;
  for(let cz=Math.max(0,Math.floor((fz-pad-G.z0)/G.cs)),cz1=Math.min(G.nz-1,Math.floor((fz+pad-G.z0)/G.cs));cz<=cz1;cz++)
   for(let cx=Math.max(0,Math.floor((fx-pad-G.x0)/G.cs)),cx1=Math.min(G.nx-1,Math.floor((fx+pad-G.x0)/G.cs));cx<=cx1;cx++){const c=cz*G.nx+cx;
    for(let j=G.st[c];j<G.st[c+1];j++){const i=G.it[j];if(WP[i*4+3]<=0)continue;const a=W[i][0],b=W[i][1],dx=b[0]-a[0],dz=b[2]-a[2],L=Math.max(Math.hypot(dx,dz),.001),x=T*WP[i*4+1]/(2*L)+WP[i*4],k=(x-Math.floor(x))*2,f=k<1?k:2-k;
     const d=Math.hypot(a[0]+dx*f-fx,a[2]+dz*f-fz);if(d<rq)add(d,0,i,WP[i*4+2]%NL)}}
  const LC=C.lie.C.array,LY=C.lie.Y.array;G=S.lG;pad=rq;
  for(let cz=Math.max(0,Math.floor((fz-pad-G.z0)/G.cs)),cz1=Math.min(G.nz-1,Math.floor((fz+pad-G.z0)/G.cs));cz<=cz1;cz++)
   for(let cx=Math.max(0,Math.floor((fx-pad-G.x0)/G.cs)),cx1=Math.min(G.nx-1,Math.floor((fx+pad-G.x0)/G.cs));cx<=cx1;cx++){const c=cz*G.nx+cx;
    for(let j=G.st[c];j<G.st[c+1];j++){const i=G.it[j];if(LC[i*3+1]<-500)continue;const d=Math.hypot(LC[i*3]-fx,LC[i*3+2]-fz);if(d<rq)add(d,1,i,(LY[i*2+1]%V)%NL)}}
  // promoted people: whatever the actor, fight-pose and knocked-down sprite meshes hold this frame
  for(let k=2;k<4;k++){const g=k===2?C.actorMesh.geometry:C.fightMesh.geometry,A=g.attributes.iA.array,P=g.attributes.iP.array;
   for(let i=0;i<g.instanceCount;i++){const d=Math.hypot(A[i*3]-fx,A[i*3+2]-fz);if(d<rq)add(d,k,i,P[i*4+2]%NL)}}
  {const B=C.bodies,A=B.C.array,Y=B.Y.array;for(let i=0;i<B.geo.instanceCount;i++){const d=Math.hypot(A[i*3]-fx,A[i*3+2]-fz);if(d<rq)add(d,4,i,(Math.floor(Y[i*2+1])-2*V)%NL)}}
 }
 const nc=S.nc;
 // radius: the largest (whole metre) that keeps within the figure and triangle budgets; grows back slowly
 const hc=S.hc,ht=S.ht,nb=Math.min(255,Math.ceil(rq));hc.fill(0);ht.fill(0);
 for(let j=0;j<nc;j++){const b=Math.min(nb,Math.floor(cd[j]));hc[b]++;ht[b]+=S.looks[cl[j]].tri+(ck[j]===1?60:0)}
 for(let b=1;b<=nb;b++){hc[b]+=hc[b-1];ht[b]+=ht[b-1]}
 let tr=Math.floor(Rm);while(tr>0){const b=Math.min(nb,Math.floor(tr+mg));if(hc[b]<=S.budget&&ht[b]<=S.tris)break;tr--}
 let rf=S.nearR;while(rf>0&&hc[Math.min(nb,rf-1)]>S.near)rf--;S.rf=rf;
 S.r=tr<S.r?tr:Math.min(tr,S.r+dt*6);const r=S.r,rc=r+mg;
 PEOPLE_NEAR.value.set(fx,fz,r,S.band);
 for(let j=0;j<NL;j++)S.looks[j].n=S.fine[j].n=0;const TW=S.towel;TW.n=0;let n=0,tri=0;
 const AM=C.actorMesh.geometry.attributes,FM=C.fightMesh.geometry.attributes,WP=C.wAttr.array,LC=C.lie.C.array,LY=C.lie.Y.array,BC=C.bodies.C.array,BY=C.bodies.Y.array;
 const nap=typeof TOD!=='undefined'&&TOD.ph===1;
 for(let j=0;j<nc;j++){if(cd[j]>=rc)continue;const l=(cd[j]<rf?S.fine:S.looks)[cl[j]];if(l.n>=l.cap)continue;const i=ci[j],k=ck[j],o=l.n++,A=l.at.iA.array,Bb=l.at.iB.array,P=l.at.iP.array,M=l.at.iM.array;n++;tri+=l.tri;
  if(k===0){const q=C.walkers[i],dy=q[3]||0;A[o*3]=q[0][0];A[o*3+1]=q[0][1]-dy;A[o*3+2]=q[0][2];Bb[o*3]=q[1][0];Bb[o*3+1]=q[1][1]-dy;Bb[o*3+2]=q[1][2];
   P[o*4]=WP[i*4];P[o*4+1]=WP[i*4+1];P[o*4+2]=S.umb&&S.umb[i]?2:0;P[o*4+3]=WP[i*4+3];M[o*4]=0;M[o*4+1]=0;M[o*4+2]=0;M[o*4+3]=1;
   if(q[4]){M[o*4]=1;M[o*4+1]=q[4];M[o*4+2]=q[5];M[o*4+3]=q[4]===12?0:1;P[o*4+2]=q[4]===11&&q[7]===0&&nap?0:q[4]===11&&q[7]===0?1:q[7]||0}}
  else if(k===1){const s=LY[i*2+1],v=s%V,lie=s<V,yaw=LY[i*2];A[o*3]=LC[i*3];A[o*3+1]=LC[i*3+1]-.2;A[o*3+2]=LC[i*3+2];Bb[o*3]=Bb[o*3+1]=Bb[o*3+2]=0;
   P[o*4]=lieSeed(LC[i*3],LC[i*3+2]);P[o*4+1]=0;P[o*4+2]=lie?(v%2)+(v%3===0?2:0)+(v%3===1?4:0)+(v%4<2?8:0):v%3;P[o*4+3]=1;M[o*4]=1;M[o*4+1]=lie?4:5;M[o*4+2]=yaw;M[o*4+3]=!lie&&v%2?1:0;
   if((lie||v%2===0)&&TW.n<TW.cap){const u=TW.n++,TA=TW.at.iT.array,TU=TW.at.iU.array;TA[u*4]=A[o*3];TA[u*4+1]=A[o*3+1];TA[u*4+2]=A[o*3+2];TA[u*4+3]=yaw;TU[u*2]=lie?5:3;TU[u*2+1]=lie?v%8:(v+1)%8;tri+=60}}
  else if(k===4){A[o*3]=BC[i*3];A[o*3+1]=Math.max(BC[i*3+1]-.24,gy(BC[i*3],BC[i*3+2]));A[o*3+2]=BC[i*3+2];Bb[o*3]=Bb[o*3+1]=Bb[o*3+2]=0;
   P[o*4]=bodySeed(BY[i*2+1]);P[o*4+1]=0;P[o*4+2]=0;P[o*4+3]=1;M[o*4]=1;M[o*4+1]=6;M[o*4+2]=BY[i*2];M[o*4+3]=0}
  else{const g=k===2?AM:FM,GA=g.iA.array,GB=g.iB.array,GP=g.iP.array;for(let e=0;e<3;e++){A[o*3+e]=GA[i*3+e];Bb[o*3+e]=GB[i*3+e]}
   P[o*4]=GP[i*4];P[o*4+1]=k===2?GP[i*4+1]:0;P[o*4+2]=0;P[o*4+3]=GP[i*4+3];M[o*4]=1;M[o*4+1]=k===2?0:1+GP[i*4+1];M[o*4+2]=k===3&&FIGHT.pz?FIGHT.pz[i]:0;M[o*4+3]=1}}
 for(let j=0;j<NL;j++){p3dFlush(S.looks[j]);p3dFlush(S.fine[j])}p3dFlush(TW);
 S.n=n;S.triN=tri;S.ms=performance.now()-t0;
}
