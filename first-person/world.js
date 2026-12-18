import {parking,bayOffset,inBay} from './driving.js';
import * as T from './vendor/three.module.min.js';
import {Batch,rng,at,PI,TAU,cos,sin,hypot,abs,dist,angle,bearing,clamp,locate,sign,contact,matte,grain} from './geometry.js';
import {bush,parasol,palm,stall,paraw} from './tropical.js';
import {islandSurface} from './flight.js';

const paving=grain(matte.clone(),.265);
const colors=['#efcba2','#ffa982','#e0f0e4','#eeb15e','#ffc7ae','#d4ded6','#fff0d8','#90d1cc','#f6ddad'];
const roofs=['#c04d37','#bec9ca','#e67d47','#439696','#a93727','#efe2d7','#a35b3e'];


function groundPatch(g,b,x0,z0,size,step){
  const n=size/step;
  const row=[];
  for(let i=0;i<=n;i++){
    const x=x0+i*step;
    let prev;
    for(let j=0;j<=n;j++){
      const z=z0+j*step,y=g.node(x/step,z/step);
      const p=[x,y,z,.97+.047*sin(x*4.25+z*2.12)];
      if(i&&j&&Math.max(prev[1],row[j][1],y,row[j-1][1])>-.25){
        const u=g.lateral(x,z);
        let col=(y<1.51||u<62)?'#ffe7b6':(y>7?'#85b257':'#c2c383');
        if(u>15.55&&u<24&&z>0&&z<2350)col='#e2c694';
        b.tri(row[j-1],row[j],prev,col);b.tri(prev,row[j],p,col);
      }
      if(j)row[j-1]=prev;
      prev=p;
    }
    row[n]=prev;
  }
}
function road(g,b,r){
  const drive=r.c==='drive',n=Math.ceil(r.l/(drive?8:2.5)),w=r.w/2;
  const c=drive?'#555866':w>=2.5?'#666873':w>=2?'#b6a896':'#e6ceac';
  function ribbon(left,right,col,y,span=1,from=0){
    let p,q;
    for(let i=0;i<=n;i++){
      const z=(from+span*i/n-.5)*r.l;
      function vertex(u){
        const o=at(r,u,z);
        return [o.x,Math.max(g.ground(o.x,o.z),.06)+y,o.z];
      }
      const a=vertex(left),d=vertex(right);
      if(i)b.quad(p,q,d,a,col);
      p=a;q=d;
    }
  }
  ribbon(-w,w,c,drive?.095:.055,1+(drive?.17:.25)/r.l,-(drive?.085:.125)/r.l);
  if(drive){
    for(const s of [-1,1]){
      const l=s*w;
      ribbon(l-.33*s,l-.24*s,'#fff4d9',.107);
      ribbon(l,l+.83*s,'#d9ccb8',.12);
      ribbon(l-.04*s,l+.1*s,'#ffefd1',.154);
      ribbon(l+.04*s,l+.76*s,'#f4e6cf',.125,.965);
      ribbon(l-.11*s,l-.038*s,'#393942',.102);
      ribbon(s*.045,s*.124,'#ffc54b',.108, s>0?.63:1);
    }
    ribbon(w+.82,w+4.2,'#f1ddbc',.061);
  }else if(w>=3){
    ribbon(-.07,.07,'#fff6cb',.093,.58);
  }
}
function building(g,b,o,high){
  const p=o.p, rand=rng(o.i*1187+391),w=colors[Math.floor(rand()*colors.length)],roof=roofs[Math.floor(rand()*roofs.length)];
  const base=g.ground(o.x,o.z),h=clamp(o.h||6,3.4,35),top=base+h;
  const points=[];
  for(let j=0,k=p.length-2;j<p.length;k=j,j+=2){
    const x=p[k],z=p[k+1],u=p[j],v=p[j+1],l=hypot(u-x,v-z);
    points.push(new T.Vector2(u,v));
    if(!l)continue;
    b.quad([x,base-4,z,.48],[u,base-4,v,.48],[u,top,v],[x,top,z],w);
    if(!high||l<2.5)continue;
    b.base({x:(x+u)/2,z:(z+v)/2,h:Math.atan2(v-z,u-x)},base);
    b.box(0,h-.07,0,l+.24,.24,.52,roof);
    const floor=Math.max(1,Math.round(h/3.5)),n=Math.max(1,Math.floor(l/3.2));
    for(let a=0;a<floor;a++){
      if(a)b.box(0,a*h/floor,0,l+.17,.14,.39,'#fbf2df');
      for(let f=0;f<n;f++){
        const pos=l*((f+.5)/n-.5);
        b.box(pos,(a+.54)*h/floor,0,l/n*.62,1.62,.12,'#25435a');
        b.box(pos,(a+.54)*h/floor+.23,0,l/n*.56,1.06,.137,rand()>.34?'#528592':'#365063');
        b.box(pos,(a+.54)*h/floor+.96,0,l/n*.79,.17,.64,'#f7ebdc');
      }
    }
    b.reset();
  }
  for(const f of T.ShapeUtils.triangulateShape(points,[]))
    b.tri(...f.map(i=>[points[i].x,top,points[i].y]),roof);
}
function aerial(g,software){
  const b=new Batch(),step=15,group=new T.Group();
  for(let x=-3750;x<3750;x+=step)for(let z=-4050;z<4800;z+=step){
    const y=g.ground(x,z);if(y<-.4)continue;
    const a=[x,y-.65,z],d=[x+step,g.ground(x+step,z)-.65,z],e=[x,g.ground(x,z+step)-.65,z+step],f=[x+step,g.ground(x+step,z+step)-.65,z+step];
    const color=software ? (y<1.7?'#ffe7b6':y<7?'#95b961':'#488f50') : '#ffffff';
    b.tri(a,e,d,color);b.tri(d,e,f,color);
  }
  group.add(software ? b.mesh(matte,false) : islandSurface(g,b.geo()));
  const blocks=new Batch();
  for(const o of g.buildings)building(g,blocks,o,false);
  group.add(blocks.mesh(matte,false));return group;
}

export function world(scene,g,software=false){
  const tileSize=80,tiles=new Map(),trees=[],tallPalm=[],cheapPalm=[],boats=[];
  const random=rng(729);
  let vista;
  for(let j=0;j<4;j++){
    tallPalm.push(palm(72+j*727,true));cheapPalm.push(palm(98+j*917,false));
  }
  const rock=(o,r)=>g.obstacles.put({...o,r});
  function tree(o,size,angle,kind){
    trees.push({o,size,angle,kind});if(size>.62)rock(o,.21);
  }
  // Pre-index the collision shapes separately from the visible scenery.
  for(let z=-90;z<=2340;z+=9){
    const left=z===1089?1085:z+random()*3;
    tree(g.strip(left,5.88),.81+random()*.48,PI+random()*.78,Math.abs(z)%4);
    const right=z+random()*4, size=.75+random()*.56, heading=random()*3;
    if(!inBay(right))tree(g.strip(right,16.12),size,heading,Math.abs(z/9)%4);
    for(let j=0;j<3;j++)tree(g.strip(z+random()*7,26+random()*12),.7+random()*.65,random()*TAU,j);
  }
  for(let z=-60;z<2310;z+=14){
    if(hasExit(z))continue;
    const o=g.strip(z,22);
    for(let f=-3;f<=3;f+=1.5)rock(at(o,0,f),2.43);
  }
  function hasExit(z){return [173,475,850,991,1039,1126,1203,1573,1890,2200].some(n=>abs(n-z)<8)}
  for(let j=0;j<15;j++){
    const o=g.strip(1090-(j===0?46:j===1?82:(j-7)*65),j<2?-22+j*6:-23-random()*75);
    const s=paraw(['#1188ec','#ff5c26','#ec4374','#08a9b1','#ffbc18'][j%5],j);
    o.h+=.85+random()*.82;locate(s,o,0);scene.add(s);boats.push(s);
  }
  let last='',active=[];
  function makeTile(i,j,lod){
    const x=i*tileSize,z=j*tileSize,group=new T.Group(),b=new Batch(),land=new Batch(),asphalt=new Batch();
    const owns=o=>o.x>=x&&o.x<x+tileSize&&o.z>=z&&o.z<z+tileSize;
    const rand=rng(4223*i+57*j+1801),hi=lod===0;
    groundPatch(g,land,x,z,tileSize,g.step);
    const useBlocks=new Set(),useRoads=new Set();
    g.blocks.near(x+40,z+40,46,o=>{if(owns(o))useBlocks.add(o)});
    g.roadGrid.near(x+40,z+40,52,o=>{if(owns(o))useRoads.add(o)});
    for(const o of useBlocks)building(g,b,o,hi&&!software);
    for(const r of useRoads)road(g,asphalt,r);
    const used=new Map();
    function addTree(o,size,angle,kind){
      const geom=(hi&&!software&&g.lateral(o.x,o.z)<24?tallPalm:cheapPalm)[kind];
      if(!used.has(geom))used.set(geom,[]);
      used.get(geom).push(new T.Matrix4().makeRotationY(-angle).scale(new T.Vector3(size,size,size)).setPosition(o.x,g.ground(o.x,o.z)-.12,o.z));
    }
    for(const t of trees)if(owns(t.o))addTree(t.o,t.size,t.angle,t.kind);
    for(let a=0;a<63;a++){
      const o={x:x+rand()*80,z:z+rand()*80},y=g.ground(o.x,o.z),size=.4+.83*rand(),ang=rand()*TAU;
      if(y<.5||g.lateral(o.x,o.z)<35||g.roadAt(o.x,o.z).d<1.5||g.solid(o.x,o.z))continue;
      addTree(o,size,ang,a%4);
    }
    for(const [geo,ms]of used){
      const inst=new T.InstancedMesh(geo,matte,ms.length);
      for(let k=0;k<ms.length;k++)inst.setMatrixAt(k,ms[k]);
      inst.castShadow=hi;inst.receiveShadow=true;group.add(inst);
    }
    if(g.lateral(x+40,z+40)<160&&z<2410&&z>-150){
      for(let f=-60,k=0;f<2310;f+=14,k++){
        const o=g.strip(f,22);
        if(!owns(o)||hasExit(f))continue;
        if(hi)stall(group,b,o,1.25,k,rand);
        else{b.base(o,1.25);b.box(0,1.6,0,6,3.2,8,'#d78743');b.box(0,4,0,7,1.7,9,'#b4682f',2,7)}
        b.reset();
      }
      for(let f=-50,k=0;f<2310;f+=23,k++){
        const o=g.strip(f,3.7);
        if(!owns(o)||abs(f-1090)<18)continue;
        b.base(o,g.ground(o.x,o.z));parasol(b,0,0,0,1.63,['#e83423','#ffb50f','#00bace'][k%3]);b.reset();
      }
      for(let f=-70;f<2340;f+=3){
        const o=g.strip(f,6.42);
        if(!owns(o))continue;
        b.base(o,1.25);
        b.rod([0,-.16,0],[0,.82,0],.086,'#90532e',.081,7,true);
        b.rod([0,.61,0],[0,.74,0],.089,'#fbefd8');
        if(f%15!==2){
          const len=dist(o,g.strip(f+3,6.42));
          b.rod([0,.63,0],[0,.41,-len*.5],.023,'#ac8a5a');
          b.rod([0,.41,-len*.5],[0,.63,-len],.023,'#ae895a');
        }
        if(hi&&f%6!==2)bush(b,-.44,-.18,.43,.43,rand);
        b.reset();
      }
      for(const stop of parking){
        const o=g.strip(stop,bayOffset);
        if(!owns(o))continue;
        b.base(o,1.25);
        b.box(0,.081,0,2.87,.109,7.3,'#77777c');
        b.box(1.35,.146,0,.09,.015,7.27,'#fff4d9');
        for(const end of [-3.6,3.6])b.box(0,.146,end,2.8,.015,.1,'#fff4d9');
        b.reset();
      }
      for(let f=-80;f<2340;f+=4){
        const o=g.strip(f,16.45);
        if(!owns(o)||hasExit(f)||inBay(f))continue;
        b.base(o,1.28);b.box(0,.24,0,1.09,.48,1.75,'#ede3ce');
        bush(b,0,.43,-.4,.74,rand,true);bush(b,0,.42,.33,.86,rand);b.reset();
      }
      for(let f=-30;f<2340;f+=26){
        const o=g.strip(f,15.74);
        if(!owns(o)||inBay(f))continue;
        b.base(o,1.25);b.rod([0,0,0],[0,5.6,0],.095,'#294149',.064);
        b.rod([0,5.5,0],[-1.6,6,0],.062,'#294149');
        b.box(-1.67,6,0,.95,.16,.43,'#23303a');
        b.box(-1.67,5.9,0,.75,.08,.31,'#fff8cd');
        b.reset();
      }
    }
    if(land.v.length)group.add(land.mesh(paving,false));
    if(asphalt.v.length)group.add(asphalt.mesh(paving,false));
    if(b.v.length)group.add(b.mesh(matte,hi));
    return group;
  }

  return function update(p,alt,t){
    const high=alt>62;
    if(alt>28&&!vista){vista=aerial(g,software);scene.add(vista)}
    if(vista)vista.visible=alt>32;
    const ix=Math.floor(p.x/tileSize),iz=Math.floor(p.z/tileSize);
    const state=[ix,iz,high].join();
    if(last!==state){
      last=state;
      for(const tile of active)tile.visible=false;
      active=[];
      if(!high)for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
        if(a*a+b*b>10)continue;
        const level=abs(a)<=1&&abs(b)<=1?0:1;
        const id=[ix+a,iz+b,level].join();
        let obj=tiles.get(id);
        if(!obj){obj=makeTile(ix+a,iz+b,level);scene.add(obj)}
        tiles.delete(id);tiles.set(id,obj);active.push(obj);obj.visible=true;
      }
      if(tiles.size>64)for(const [key,obj]of tiles){
        if(tiles.size<=56)break;
        if(obj.visible)continue;
        obj.traverse(m=>{
          if(m.isInstancedMesh)m.dispose();
          else if(m.geometry)m.geometry.dispose();
        });
        scene.remove(obj);tiles.delete(key);
      }
    }
    for(const [i,m] of boats.entries()){m.position.y=.095*sin(t*.67+i);m.rotation.z=.038*sin(t*.76+i)}
  };
}
