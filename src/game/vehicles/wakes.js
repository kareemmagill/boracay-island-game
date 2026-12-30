// The water behind boats: the churned trail, the spreading V, and the thin lines an outrigger leaves.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0681 WAKE
/* 2.34. Every moving boat leaves a ribbon along the way it really went, so the wake bends when the boat turns and stays behind when it
   stops. A ribbon is a row of points, one about every .2 s; the numbers on them (metres from the middle, metres since the bow passed) are
   turned into foam by the picture shader:  a white boil behind the stern that breaks up into patches, the V from the bow with its
   little feathered crests, a line behind each float of a bangka or paraw, and faint ripples across the middle.
   All the boats share one mesh and one draw. Call WAKE.boat(key, x, z, yaw, speed, D) every frame a boat moves; nothing else to clean up. */
const WAKE=(()=>{
 const N=LOWQ?8:14,M=42,K=7,F=11,U=[-1,-.62,-.28,0,.28,.62,1],S=[],V=new Float32Array(N*M*K*F),ib=new THREE.InterleavedBuffer(V,F),g=new THREE.BufferGeometry(),I=new Uint16Array(N*(M-1)*(K-1)*6);
 ib.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',new THREE.InterleavedBufferAttribute(ib,3,0));g.setAttribute('aA',new THREE.InterleavedBufferAttribute(ib,4,3));g.setAttribute('aB',new THREE.InterleavedBufferAttribute(ib,4,7));
 g.setIndex(new THREE.BufferAttribute(I,1));I._n=0;
 const um=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uC:{value:new THREE.Color('#f2fbff')}}]);
 const mat=new THREE.ShaderMaterial({uniforms:um,fog:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,
  vertexShader:`attribute vec4 aA,aB;varying vec4 vA,vB;varying vec2 vP;
#include <fog_pars_vertex>
void main(){vA=aA;vB=aB;vP=position.xz;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
  fragmentShader:`uniform vec3 uC;varying vec4 vA,vB;varying vec2 vP;
#include <fog_pars_fragment>
float h2(vec2 p){p=fract(p*vec2(.1031,.1030)+.5);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float foam(float c,float n){float th=mix(1.02,.02,sqrt(c));return smoothstep(th,th+.3,n);}
void main(){float d=abs(vA.x),b=vA.y,arm=vA.z,st=vA.w,hw=vB.x,ou=vB.y,ln=vB.z,tw=vB.w,k=b-ln;
 /* foam is lace: thin threads round dark holes, filling in to solid white where there is a lot of it */
 float n0=ns(vP*2.1),n1=ns(vP*5.3+7.),n2=ns(vP*11.7+3.),n=(1.-abs(2.*n0-1.))*.36+(1.-abs(2.*n1-1.))*.36+n2*.28;
 /* the boil behind the stern (two of them behind a catamaran) */
 float cw=(tw>0.?hw*.5:hw*1.25)+max(k,0.)*.075,cd=abs(d-tw),cm=1.-smoothstep(cw*.45,cw,cd),on=smoothstep(-.6,.5,k);
 float a=foam(min(1.,cm*on*st*1.25/(1.+max(k,0.)*.14)),n)*.95;
 a=max(a,cm*on*st*.2/(1.+max(k,0.)*.03));
 /* the V: thin and bright at the bow, wider and feathered further out */
 float w=.34+b*.05,am=1.-smoothstep(w*.25,w,abs(d-arm)),fe=.74+.26*sin(b*1.9-d*1.1);
 a=max(a,foam(min(1.,am*st*fe*exp(-b*.026)),n)*.9);a=max(a,am*st*.24*exp(-b*.02));
 /* the floats */
 if(ou>0.){float o=b-ln*.25,om=(1.-smoothstep(0.,.2+max(o,0.)*.022,abs(d-ou)))*smoothstep(0.,1.,o);a=max(a,foam(min(1.,om*st*1.3*exp(-max(o,0.)*.06)),n)*.9);}
 /* ripples across, inside the V */
 float r=pow(.5+.5*sin(b*1.55-d*d*.035),3.)*(1.-smoothstep(arm*.7,arm,d))*smoothstep(ln,ln+3.,b);a=max(a,r*st*.16);
 if(a<.012)discard;gl_FragColor=vec4(uC*mix(vec3(.66,.88,.95),vec3(1.),smoothstep(.3,.9,a)*(.55+.45*n)),a);
#include <fog_fragment>
}`});
 const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=3;m.visible=false;scene.add(m);
 for(let i=0;i<N;i++)S.push({key:null,n:0,h:0,q:new Float32Array(M*6),t:-99,live:0});
 const W={mesh:m,S,T:0,on:0,dims:new WeakMap(),
  /* sizes for a boat that has no SEA_BD entry (the Level 1 and 2 bangkas, the pump boats) */
  dim(geo){let D=this.dims.get(geo);if(!D){D=seaDim(geo,0);this.dims.set(geo,D)}return D},
  /* tw: how far out the two hulls of a catamaran are; out: how far out the floats are (0: none) */
  boat(key,x,z,yaw,v,D,out,tw){const sp=Math.abs(v);if(sp<.7||!D)return;const c=Math.cos(yaw),s=Math.sin(yaw),e=D.cx+(v<0?-1:1)*D.hl*.94,hx=x+c*e,hz=z-s*e;
   let o=null;for(const q of S)if(q.key===key){o=q;break}
   if(!o){let bs=1e9;for(const q of S){const sc=q.key?(q.live?1e6-Math.hypot(q.x-focus.x,q.z-focus.z):1e3+q.t):0;if(sc<bs){bs=sc;o=q}}if(o.key&&o.live&&Math.hypot(hx-focus.x,hz-focus.z)>Math.hypot(o.x-focus.x,o.z-focus.z))return;o.key=key;o.n=0;o.h=0}
   if(o.n&&Math.hypot(hx-o.x,hz-o.z)>12)o.n=0;   /* it was moved, not sailed */
   o.x=hx;o.z=hz;o.nx=s;o.nz=c;o.v=sp;o.man=D.man?1:0;o.hw=D.man?D.hw:Math.max(.35,D.hw||.8);o.out=out||0;o.tw=tw||0;o.ln=D.hl*1.88;o.life=D.man?4.2:Math.min(13,6.5+D.hl*.22);o.live=1;o.t=this.T;this.on=1},
  put(o,x,z,nx,nz,v,t){const i=o.h*6,q=o.q;q[i]=x;q[i+1]=z;q[i+2]=nx;q[i+3]=nz;q[i+4]=v;q[i+5]=t;o.h=(o.h+1)%M;if(o.n<M-1)o.n++},
  step(dt){this.T+=dt;if(!this.on)return;const T=this.T;let vi=0,rows=0,ii=0,any=0;
   for(const o of S){if(!o.key)continue;
    if(o.live&&(!o.n||T-o.lt>Math.min(.32,o.life/(M-3)))){this.put(o,o.x,o.z,o.nx,o.nz,o.v,T);o.lt=T}
    /* drop the points that have faded */
    while(o.n&&T-o.q[((o.h-o.n+M)%M)*6+5]>o.life)o.n--;
    if(!o.n){if(!o.live)o.key=null;o.live=0;continue}any=1;const r0=rows;let cnt=0;
    for(let j=o.live?-1:0;j<o.n;j++){let x,z,nx,nz,v,age;if(j<0){x=o.x;z=o.z;nx=o.nx;nz=o.nz;v=o.v;age=0}else{const i=((o.h-1-j+M)%M)*6,q=o.q;x=q[i];z=q[i+1];nx=q[i+2];nz=q[i+3];v=q[i+4];age=T-q[i+5]}
     const b=v*age,sp=.36*Math.pow(Math.min(1,8/v),.45),arm=o.hw*.55+b*sp*(o.man?.62:1),half=Math.max(arm+.3+b*.05,o.out+.5,o.tw+o.hw*.5),f=1-age/o.life,st=Math.min(1,Math.max(0,(v-.5)/3.2))*Math.min(1,f*1.7)*(o.man?.62*f:1);   /* a swimmer's wake: narrower, thinner, gone sooner */
     for(let k=0;k<K;k++){const d=U[k]*half;V[vi]=x+nx*d;V[vi+1]=.075;V[vi+2]=z+nz*d;V[vi+3]=d;V[vi+4]=b;V[vi+5]=arm;V[vi+6]=st;V[vi+7]=o.hw;V[vi+8]=o.out;V[vi+9]=o.ln;V[vi+10]=o.tw;vi+=F}
     rows++;cnt++}
    for(let r=r0;r<r0+cnt-1;r++)for(let k=0;k<K-1;k++){const a=r*K+k,c=a+K;I[ii++]=a;I[ii++]=c;I[ii++]=a+1;I[ii++]=a+1;I[ii++]=c;I[ii++]=c+1}
    o.live=0}
   m.visible=ii>0;if(!any){this.on=0;m.visible=false;return}
   ib.updateRange.offset=0;ib.updateRange.count=vi;ib.needsUpdate=true;g.index.updateRange.offset=0;g.index.updateRange.count=ii;g.index.needsUpdate=true;g.setDrawRange(0,ii);um.uC.value.copy(SEA_FX.disc.m.material.color)}};
 return W})();
