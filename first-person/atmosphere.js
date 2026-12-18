import * as T from './vendor/three.module.min.js';
import {Batch,rng,cos,sin,TAU,PI} from './geometry.js';
import {coverage,fading} from './lod.js';
const skyUrl='./vendor/kloofendal.jpg';
const skyShader=`
  varying vec3 dir;
  uniform sampler2D sky;
  void main(){
    vec3 d=normalize(dir);
    vec2 uv=vec2(.5+atan(d.z,d.x)*.159155+.32,.5+asin(d.y)*.31831);
    vec3 c=texture2D(sky,uv).rgb;
    float f=smoothstep(.55,.98,c.r);
    vec3 blue=mix(vec3(.66,.894,.962),vec3(.04,.52,.918),smoothstep(.0,.57,d.y));
    c=mix(blue*vec3(.95,.97,1.),vec3(1.,.994,.956),f);
    c=mix(c, vec3(.99,.95,.84), .32*pow(max(0.,dot(d,normalize(vec3(-.9,.6,.7)))),12.));
    c=mix(vec3(.87,.955,.954),c,smoothstep(-.03,.075,d.y));
    gl_FragColor=vec4(c,1.);
  }`;
const seaShader=`
  varying vec3 pos;
  uniform float time;
  uniform float ripples;
  uniform sampler2D noiseMap;
  float noise(vec2 p){return texture2D(noiseMap,p).r;}
  void main(){
    vec2 q=pos.xz;
    float d=length(cameraPosition.xz-q);
    vec2 p=mat2(.834,.552,-.552,.834)*q;
    float wave=noise(p*vec2(.015,.027)+time*.004);
    float fine=noise(p*vec2(.08,.018)-time*.007);
    float depth=-pos.y+.06*sin(time*1.8+p.x*2.+wave*4.);
    if(depth<-.06) discard;
    vec3 col=mix(vec3(.49,.954,.868),vec3(.015,.807,.829),smoothstep(.0,1.6,depth));
    col=mix(col,vec3(.012,.432,.72),smoothstep(1.,8.,depth));
    col=mix(col,vec3(.058,.46,.692),smoothstep(45.,220.,d));
    col+=vec3(.22,.20,.15)*(wave+fine-.94);
    float sun=pow(max(dot(normalize(q-cameraPosition.xz),normalize(vec2(-.98,-.11))),0.),4.);
    col+=smoothstep(.76,.9,fine*.67+wave*.46)*(.35+sun*.8);
    float surf=smoothstep(.07,-.02,depth+(fine-.4)*.12);
    float foam=smoothstep(.09,.0,abs(depth-.12+.05*sin(time+wave*6.))+.1*(fine-.45));
    col=mix(col,vec3(.98,1.,.98),clamp(foam*.72+surf,0.,1.));
    float detail=ripples*(1.-smoothstep(150.,580.,d));
    gl_FragColor=vec4(mix(vec3(.10588,.52549,.75686),col,detail),1.);
  }`;
export function atmosphere(scene,renderer,geo,low=false){
  const clock={value:0},ripples={value:1};
  scene.fog=new T.FogExp2('#b3e1ee',.006);
  scene.background=new T.Color('#a7dcf5');
  const skyMap=renderer.software ? new T.Texture() : new T.TextureLoader().load(skyUrl);
  skyMap.wrapS=T.RepeatWrapping;
  const sky=new T.Mesh(new T.SphereGeometry(1750,36,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{sky:{value:skyMap}},
    vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:skyShader
  }));
  sky.renderOrder=-3; scene.add(sky);
  const random=rng(377);
  const noiseMap=new T.DataTexture(Uint8Array.from({length:256*256},()=>random()*255),256,256,T.RedFormat);
  noiseMap.wrapS=noiseMap.wrapT=T.RepeatWrapping;noiseMap.magFilter=T.LinearFilter;noiseMap.minFilter=T.LinearMipMapLinearFilter;
  noiseMap.generateMipmaps=true;noiseMap.needsUpdate=true;
  const salt=new T.ShaderMaterial({
    uniforms:{time:clock,ripples,noiseMap:{value:noiseMap}},
    vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,0.,position.z,1.);}',
    fragmentShader:seaShader
  });
  // The same elevation field drives the wave line and the swimming threshold.
  const half=low?24:72,n=half*2+1;
  const offsets=Array.from({length:n},(_,i)=>{
    const f=(i-half)/half;
    return f*129.6+Math.sign(f)*Math.pow(Math.abs(f),11)*1300;
  });
  const waterGeo=new T.PlaneGeometry(1,1,n-1,n-1);
  waterGeo.rotateX(-PI/2);
  const water=new T.Mesh(waterGeo,salt);water.frustumCulled=false;
  scene.add(water);
  const deep=new T.Mesh(new T.PlaneGeometry(22000,22000),new T.MeshBasicMaterial({color:'#1b86c1',fog:false}));
  deep.rotation.x=-PI/2;deep.position.y=-.21;scene.add(deep);
  let ox,oz;
  function updateWater(x,z){
    ox=x;oz=z;
    const p=waterGeo.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=x+offsets[i%n],v=z+offsets[Math.floor(i/n)];
      p.setXYZ(i,u,geo.ground(u,v),v);
    }
    p.needsUpdate=true;
  }
  // A layered, distant island skyline.
  const bg=new Batch();
  for(let i=0;i<17;i++){
    const a=i*TAU/17, length=180+random()*400, h=22+random()*92,r=750+random()*290;
    let last,bottom,y=0;
    for(let j=0;j<=56;j++){
      const t=j/56,u=a+(t-.5)*length/r;
      y=.72*y+(random()-.5)*15;
      const el=Math.max(-4,(h+y+sin(t*10+i)*h*.33)*Math.pow(sin(t*PI),.6)-3);
      const top=[sin(u)*r,el,-cos(u)*r,1.15],b=[top[0],-9,top[2],.72];
      if(j)bg.quad(last,bottom,b,top,['#86bacc','#629fae','#97c4d4'][i%3]);
      last=top;bottom=b;
    }
  }
  const hills=bg.mesh(fading(new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})),false);
  scene.add(hills);
  const hemi=new T.HemisphereLight('#fffaff','#f3d4c5',1.78);
  const sun=new T.DirectionalLight('#fff0cf',2.35);
  sun.position.set(-55,75,68);
  sun.castShadow=!low;
  sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00027;sun.shadow.normalBias=.026;
  Object.assign(sun.shadow.camera,{left:-31,right:31,top:31,bottom:-31,near:5,far:205});
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(hemi,sun,sun.target);
  renderer.shadowMap.enabled=!low;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  let sx=0,sz=0;
  return (p,t,force=false)=>{
    clock.value=t;deep.position.x=p.x;deep.position.z=p.z;sky.position.copy(p);hills.position.set(p.x,0,p.z);
    hills.material.opacity=coverage(p.y,14,66);
    hills.visible=hills.material.opacity>0;
    ripples.value=coverage(p.y,45,165);
    water.visible=!renderer.software&&ripples.value>0;
    if(water.visible&&(ox===undefined||Math.abs(p.x-ox)>24||Math.abs(p.z-oz)>24))updateWater(Math.round(p.x/16)*16,Math.round(p.z/16)*16);
    if(low)return;
    sun.shadow.intensity=coverage(p.y,21,65);
    if(sun.shadow.intensity===0)return;
    if(force||Math.hypot(p.x-sx,p.z-sz)>6){
      sx=p.x;sz=p.z;
      sun.position.set(sx-55,75,sz+68);sun.target.position.set(sx,0,sz);
      renderer.shadowMap.needsUpdate=true;
    }
  };
}
