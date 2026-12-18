import {abs,clamp,dist,at,bearing,PI,atan2,hypot} from './geometry.js';

export class Grid {
  constructor(cell=64){this.cell=cell;this.items=new Map()}
  put(o,x=o.x,z=o.z){
    const key=Math.floor(x/this.cell)*10000+Math.floor(z/this.cell);
    if(!this.items.has(key))this.items.set(key,[]);
    this.items.get(key).push(o);
  }
  near(x,z,r,fn){
    const c=this.cell;
    for(let i=Math.floor((x-r)/c);i<=Math.floor((x+r)/c);i++){
      for(let j=Math.floor((z-r)/c);j<=Math.floor((z+r)/c);j++){
        const list=this.items.get(i*10000+j);
        if(list)for(const o of list)fn(o);
      }
    }
  }
}
export function inside(x,z,p){
  let hit=false;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const a=p[i],b=p[i+1],c=p[j],d=p[j+1];
    if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
  }
  return hit;
}
export function dSegment(x,z,a,b){
  const u=b.x-a.x,v=b.z-a.z,k=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1));
  return Math.sqrt((x-a.x-k*u)**2+(z-a.z-k*v)**2);
}
const widths={primary:8,secondary:7,tertiary:6,residential:5,unclassified:5,service:4.2,track:3,pedestrian:3.8,footway:2,path:1.4,steps:1.5};
export function geography(data){
  const {grid,coast,meta}=data, W=grid.w,H=grid.h;
  const heights=new Int16Array(Uint8Array.from(atob(grid.z),c=>c.charCodeAt(0)).buffer);
  function dem(x,z){
    const u=clamp((x/grid.sx+.5)*W-.5,0,W-1.01),v=clamp((z/grid.sy+.5)*H-.5,0,H-1.01);
    const i=Math.floor(u)+Math.floor(v)*W, a=u%1,b=v%1;
    return ((1-b)*(heights[i]*(1-a)+heights[i+1]*a)+b*(heights[i+W]*(1-a)+heights[i+W+1]*a))*.1;
  }
  // Sample the western shoreline of Boracay in metres. Smooth the driving line at rocky outcrops.
  const shore=coast.reduce((a,b)=>a.length>b.length?a:b).filter(([x,y])=>x<210&&y<380&&y>-2660).map(([x,y])=>({x,z:-y}));
  const points=new Float32Array(3101).fill(9999);
  for(let j=1;j<shore.length;j++){
    const a=shore[j-1],b=shore[j];
    if(b.z<=a.z||dist(a,b)>250)continue;
    for(let z=Math.ceil(a.z);z<=b.z;z++)points[z+400]=Math.min(points[z+400],a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z));
  }
  const path=points.map((x,i)=>{let s=0;for(let j=-28;j<=28;j++)s+=points[clamp(i+j,0,3100)];return s/57});
  const edge=z=>{const u=clamp(z+400,1,3099);return path[u|0]*(1-u%1)+path[(u|0)+1]*(u%1)};
  const slope=z=>(edge(z+5)-edge(z-5))*.1;
  const lateral=(x,z)=>(z < -230 || z > 2470)?9999:(x-edge(z))/Math.sqrt(1+slope(z)**2);
  function strip(z,u=11){return at({x:edge(z),z,h:-Math.atan(slope(z))},u)}
  function raw(x,z){
    let h=dem(x,z);
    const u=lateral(x,z);
    if(u<95&&u>-200){
      const v=u<0?Math.max(-12,u*.125):Math.min(u*.225,1.25);
      const k=clamp((95-u)/36)*clamp((z+230)/110)*clamp((2470-z)/100);
      h=h*(1-k)+v*k;
    }
    return h>1.25?1.25+(h-1.25)*.33:h;
  }
  // Heights agree with the triangular ground mesh, including on steep streets.
  // A fixed 256 × 256 window reuses slots as the jetpack crosses the island.
  // Check the full grid key before every hit, including negative coordinates.
  const step=2.5, cells=new Float64Array(65536), tags=new Int32Array(65536);
  tags.fill(-2147483648);
  function node(i,j){
    const slot=((i&255)<<8)|(j&255),key=i*10000+j;
    if(tags[slot]!==key){
      cells[slot]=raw(i*step,j*step);
      tags[slot]=key;
    }
    return cells[slot];
  }
  function ground(x,z){
    const i=Math.floor(x/step),j=Math.floor(z/step),a=x/step-i,b=z/step-j;
    return a+b<1?node(i,j)*(1-a-b)+node(i+1,j)*a+node(i,j+1)*b:
      node(i+1,j+1)*(a+b-1)+node(i+1,j)*(1-b)+node(i,j+1)*(1-a);
  }
  const roads=[],roadGrid=new Grid(24), blocks=new Grid(32),obstacles=new Grid(12);
  const flip=p=>p.map((v,i)=>i%2?-v:v);
  const buildings=data.buildings.map((v,i)=>{
    const p=flip(v.p),xs=p.filter((_,j)=>!(j%2)),zs=p.filter((_,j)=>j%2);
    const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
    const b={...v,p,i,x0,x1,z0,z1,x:(x0+x1)/2,z:(z0+z1)/2};
    if(lateral(b.x,b.z)>18&&z1-z0<250&&x1-x0<250){
      for(let j=Math.floor(x0/32);j<=Math.floor(x1/32);j++)for(let k=Math.floor(z0/32);k<=Math.floor(z1/32);k++)blocks.put(b,j*32,k*32);
      return b;
    }
  }).filter(Boolean);
  const addRoad=(a,b,c,w,name)=>{
    const r={a,b,c,w,name,x:(a.x+b.x)/2,z:(a.z+b.z)/2,h:bearing(a,b),l:dist(a,b)};
    if(r.l<.05)return;
    roads.push(r);
    const n=Math.ceil(r.l/14);
    for(let k=0;k<n;k++){const o=at(r,0,r.l*((k+.5)/n-.5));roadGrid.put(r,o.x,o.z)}
  };
  for(const r of data.roads){
    const p=flip(r.p);
    for(let i=2;i<p.length;i+=2)addRoad({x:p[i-2],z:p[i-1]},{x:p[i],z:p[i+1]},r.c,widths[r.c]||3,r.n);
  }
  // Fictional drive, plus short connectors to existing footways.
  for(let z=2350;z>-100;z-=5)addRoad(strip(z),strip(z-5),'drive',8,'Shore Drive');
  for(const z of [173,475,850,991,1039,1126,1203,1573,1890,2200]){
    const a=strip(z);let b=null,best=75;
    roadGrid.near(a.x,a.z,75,r=>{
      if(r.c==='drive'||lateral(r.a.x,r.a.z)<18)return;
      const d=dist(a,r.a);if(d<best){best=d;b=r.a}
    });
    if(b)addRoad(a,b,'service',5,'Beach access');
  }
  function roadAt(x,z){
    let d=1e5,best;
    roadGrid.near(x,z,16,r=>{
      const k=dSegment(x,z,r.a,r.b)-r.w*.5;
      if(k<d){d=k;best=r}
    });
    return {r:best,d};
  }
  function solid(x,z,r=.28){
    let hit=false;
    blocks.near(x,z,r,b=>{
      if(hit||x<b.x0-r||x>b.x1+r||z<b.z0-r||z>b.z1+r)return;
      if(inside(x,z,b.p)){hit=true;return}
      for(let j=0,k=b.p.length-2;j<b.p.length;k=j,j+=2){
        if(dSegment(x,z,{x:b.p[j],z:b.p[j+1]},{x:b.p[k],z:b.p[k+1]})<r){hit=true;break}
      }
    });
    obstacles.near(x,z,r+4,b=>{if((b.x-x)**2+(b.z-z)**2<(r+b.r)**2)hit=true});
    return hit;
  }
  const areas=data.areas.map(a=>({k:a.k,p:flip(a.p)}));
  const places=data.pois.filter(p=>p.k==='place'||p.k==='sight').map(p=>({x:p.x,z:-p.y,n:p.n}));
  function area(o){
    if(lateral(o.x,o.z)<53&&o.z>-115&&o.z<2380)return ['White Beach','Station '+(o.z<1050?1:o.z<1810?2:3)];
    let d=1000,n='Boracay';
    for(const p of places){const k=dist(p,o);if(k<d){d=k;n=p.n}}
    return [n,'Boracay Island'];
  }
  function coords(o){return [meta.origin[0]-o.z/meta.my,meta.origin[1]+o.x/meta.mx]}
  const destinations=[['Station 2',strip(1090)],['Station 1',strip(820)],['Station 3',strip(2190)],["D’Mall",{x:-527.05,z:1170.85,h:-.276}],['Bulabog Beach',{x:21.15,z:1011.25,h:2.44}],['Puka Beach',{x:-1492.8,z:-2522.25,h:.21}],['Cagban Jetty',{x:1063.95,z:3505.8,h:-2.45}]];
  return {ground,step,node,strip,edge,lateral,roads,roadAt,coast,areas,buildings,places,area,coords,solid,obstacles,destinations,blocks,roadGrid};
}
