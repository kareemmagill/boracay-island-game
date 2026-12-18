import * as T from './vendor/three.module.min.js';
export const {sin, cos, abs, hypot, PI, atan2, sqrt} = Math;
export const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x)), TAU=PI*2;
export function rng(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
export const at = (o,right=0,forward=0)=>({
  x:o.x+cos(o.h)*right+sin(o.h)*forward,
  z:o.z+sin(o.h)*right-cos(o.h)*forward,h:o.h
});
export const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export const bearing=(a,b)=>atan2(b.x-a.x,a.z-b.z);
export const angle=a=>atan2(sin(a),cos(a));
export function locate(m,o,y){
  m.position.set(o.x,y,o.z);
  m.rotation.y=-o.h;
  return m;
}
const colors=new Map();
function rgb(c){
  if(!colors.has(c)) colors.set(c,new T.Color(c));
  return colors.get(c);
}
export const matte = new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
export function grain(m,intensity=0.09){
  m.onBeforeCompile = sh=>{
    sh.vertexShader='varying vec3 pos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pos=position;');
    sh.fragmentShader='varying vec3 pos;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 q = fract(floor(pos * 50.) * vec3(.1031,.103,.0973));
      q+=dot(q,q.yxz+33.33);
      diffuseColor.rgb*=1.0+ (fract((q.x+q.y)*q.z)-.5)*${intensity.toFixed(3)}*clamp(1.-length(cameraPosition-pos)/45.,0.,1.);
    `);
  };
  m.customProgramCacheKey=()=>''+intensity;
  return m;
}
// One vertex-coloured buffer for a whole prop, city block or strip of coast.
// Local axes are +X right, +Y up, -Z forward. Headings run clockwise from north.
export class Batch {
  constructor(){ this.v=[]; this.c=[]; this.reset() }
  reset(){this.base({x:0,z:0,h:0},0)}
  base(o,y=0){this.x=o.x;this.z=o.z;this.y=y;this.co=cos(o.h);this.si=sin(o.h);return this}
  pt(x,y,z){return [this.x+x*this.co-z*this.si,this.y+y,this.z+z*this.co+x*this.si]}
  tri(a,b,c,col,shade=1){
    const {r,g,b:blue}=rgb(col);
    for(const p of [a,b,c]){
      this.v.push(this.x+p[0]*this.co-p[2]*this.si,this.y+p[1],this.z+p[2]*this.co+p[0]*this.si);
      const k=shade*(p[3]??1);
      this.c.push(r*k,g*k,blue*k);
    }
  }
  quad(a,b,c,d,col,k){this.tri(a,b,c,col,k);this.tri(a,c,d,col,k)}
  // Rectangular section with independently tapered top.
  box(x,y,z,w,h,l,col,tw=w,tl=l,dx=0,dz=0){
    const a=[x-w/2,y-h/2,z+l/2], b=[x+w/2,y-h/2,z+l/2], c=[x+w/2,y-h/2,z-l/2], d=[x-w/2,y-h/2,z-l/2],
      e=[x+dx-tw/2,y+h/2,z+dz+tl/2], f=[x+dx+tw/2,y+h/2,z+dz+tl/2],g=[x+dx+tw/2,y+h/2,z+dz-tl/2],i=[x+dx-tw/2,y+h/2,z+dz-tl/2];
    this.quad(a,b,f,e,col); this.quad(b,c,g,f,col,.95); this.quad(c,d,i,g,col); this.quad(d,a,e,i,col,.95);
    this.quad(e,f,g,i,col,1.04); this.quad(d,c,b,a,col,.63);
  }
  rod(a,b,r,col,r2=r,n=7,caps=false){
    const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    const u=new T.Vector3().crossVectors(axis,abs(axis.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
    const v=new T.Vector3().crossVectors(axis,u);
    let last,end;
    for(let i=0;i<=n;i++){
      const t=i*TAU/n;
      const vec=[0,1,2].map(j=>u.getComponent(j)*cos(t)+v.getComponent(j)*sin(t));
      const p=vec.map((x,j)=>a[j]+r*x),q=vec.map((x,j)=>b[j]+r2*x);
      if(i){
        this.quad(last,p,q,end,col);
        if(caps){this.tri(a,p,last,col);this.tri(b,end,q,col)}
      }
      last=p;end=q;
    }
  }
  geo(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.v,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    g.computeVertexNormals();return g;
  }
  mesh(mat=matte,shadows=true){
    const m=new T.Mesh(this.geo(),mat);
    m.castShadow=shadows; m.receiveShadow=true; return m;
  }
}
export function canvasTex(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
  return map;
}
const ink=new Map();
export function sign(s,text,o,y,w,h,bg='#102432',fg='#fff8e1',border=true){
  const key=[text,bg,fg,w/h,border].join();
  if(!ink.has(key)){
    const tex=canvasTex(768,Math.round(768*h/w),(g,W,H)=>{
      g.fillStyle=bg;g.fillRect(0,0,W,H);
      if(border){g.strokeStyle=fg;g.lineWidth=4;g.strokeRect(7,7,W-14,H-14)}
      g.fillStyle=fg;g.font='italic 900 '+H*.74+'px Arial,sans-serif';g.textBaseline='middle';g.textAlign='center';
      g.fillText(text,W*.50,H*.55,W*.9);
    });
    ink.set(key,new T.MeshBasicMaterial({map:tex}));
  }
  const m=locate(new T.Mesh(new T.PlaneGeometry(w,h),ink.get(key)),o,y);s.add(m);return m;
}
const shade=typeof document!=="undefined"&&new T.MeshBasicMaterial({map:canvasTex(128,128,g=>{
  const r=g.createRadialGradient(64,64,2,64,64,64);
  r.addColorStop(0,'rgba(15,14,30,.83)');r.addColorStop(.55,'rgba(15,18,40,.51)');r.addColorStop(1,'rgba(22,24,40,0)');
  g.fillStyle=r;g.fillRect(0,0,128,128);
}),transparent:true,depthWrite:false});
const plane=new T.PlaneGeometry(1,1);
export function contact(s,o,y,w,l){
  const m=locate(new T.Mesh(plane,shade),o,y);m.rotateX(-PI/2);
  m.scale.set(w,l,1);s.add(m);return m;
}
