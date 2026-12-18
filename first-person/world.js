import {parking,bayOffset,inBay} from './driving.js';
import * as T from './vendor/three.module.min.js';
import {Batch,rng,at,PI,TAU,sin,hypot,abs,dist,clamp,locate,matte,grain} from './geometry.js';
import {bush,parasol,palm,stall,paraw} from './tropical.js';
import {islandSurface,roofPalette} from './flight.js';
import {coverage,terrainMaterial,fading} from './lod.js';
const colors=['#efcba2','#ffa982','#e0f0e4','#eeb15e','#ffc7ae','#d4ded6','#fff0d8','#90d1cc','#f6ddad'];

function groundPatch(g,b,x0,z0,size,step){
  const n=size/step;
  const row=[];
  for(let i=0;i<=n;i++){
    const x=x0+i*step;
    let prev;
    for(let j=0;j<=n;j++){
      const z=z0+j*step,y=g.node(x/g.step,z/g.step);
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
function building(g,b,o,high,shell=false){
  const p=o.p, rand=rng(o.i*1187+391),w=colors[Math.floor(rand()*colors.length)],roof=roofPalette[Math.floor(rand()*roofPalette.length)];
  const base=g.ground(o.x,o.z),h=clamp(o.h||6,3.4,35),top=base+h;
  const points=[];
  let area=0;
  for(let j=0,k=p.length-2;j<p.length;k=j,j+=2)area+=p[k]*p[j+1]-p[k+1]*p[j];
  const side=area>0?-1:1;
  function pane(x,y,w,h,z,col){
    const u=x-w/2,v=x+w/2,a=y-h/2,c=y+h/2,d=side*z;
    b.quad([u,a,d],[v,a,d],[v,c,d],[u,c,d],col);
  }
  for(let j=0,k=p.length-2;j<p.length;k=j,j+=2){
    const x=p[k],z=p[k+1],u=p[j],v=p[j+1],l=hypot(u-x,v-z);
    points.push(new T.Vector2(u,v));
    if(!l)continue;
    b.quad([x,base-4,z,.48],[u,base-4,v,.48],[u,top,v],[x,top,z],w);
    if(shell||l<2.5)continue;
    b.base({x:(x+u)/2,z:(z+v)/2,h:Math.atan2(v-z,u-x)},base);
    if(high)b.box(0,h-.07,0,l+.24,.24,.52,roof);
    const floor=Math.max(1,Math.round(h/3.5)),n=Math.max(1,Math.floor(l/3.2));
    for(let a=0;a<floor;a++){
      const mid=(a+.54)*h/floor;
      if(!high){
        pane(0,mid,l*.8,1.42,.09,rand()>.34?'#528592':'#365063');
        continue;
      }
      if(a)b.box(0,a*h/floor,0,l+.17,.14,.39,'#fbf2df');
      for(let f=0;f<n;f++){
        const pos=l*((f+.5)/n-.5);
        pane(pos,mid,l/n*.62,1.62,.06,'#25435a');
        pane(pos,mid+.23,l/n*.56,1.06,.08,rand()>.34?'#528592':'#365063');
        pane(pos,mid+.96,l/n*.79,.17,.1,'#f7ebdc');
      }
    }
    b.reset();
  }
  for(const f of T.ShapeUtils.triangulateShape(points,[]))
    b.tri(...f.map(i=>[points[i].x,top,points[i].y]),roof);
}
// Keep roofs and walls in relief between street detail and the flat map.
// Reuse the same footprints and palette. Polygon offset lets nearby surfaces
// win the depth test where the two models coincide.
function skyline(scene,g,low){
  const size=185,reach=low?560:760,buckets=new Map(),cache=new Map();
  for(const b of g.buildings){
    const i=Math.floor(b.x/size),j=Math.floor(b.z/size),id=i*10000+j;
    if(!buckets.has(id))buckets.set(id,{x:(i+.5)*size,z:(j+.5)*size,blocks:[]});
    buckets.get(id).blocks.push(b);
  }
  return (p,alt,t)=>{
    const weight=(1-coverage(alt,14,40))*coverage(alt,480,940);
    for(const tile of cache.values())if(tile.mesh)tile.mesh.visible=false;
    if(alt>1060||alt<5)return;
    const wanted=[];
    for(const bucket of buckets.values()){
      const d=dist(p,bucket);
      if(d<reach+20)wanted.push({bucket,d});
    }
    wanted.sort((a,b)=>a.d-b.d);
    let remaining=40;
    for(const {bucket,d} of wanted){
      let tile=cache.get(bucket);
      if(!tile){
        if(!remaining)continue;
        tile={batch:new Batch(),cursor:0};
      }
      cache.delete(bucket);cache.set(bucket,tile);
      if(!tile.mesh){
        const end=Math.min(bucket.blocks.length,tile.cursor+remaining);
        while(tile.cursor<end){
          building(g,tile.batch,bucket.blocks[tile.cursor++],false,true);
          remaining--;
        }
        if(tile.cursor<bucket.blocks.length)continue;
        const material=fading(matte.clone());
        material.polygonOffset=true;material.polygonOffsetFactor=1;material.polygonOffsetUnits=4;
        tile.mesh=tile.batch.mesh(material,false);
        tile.mesh.receiveShadow=false;
        tile.born=t;tile.batch=null;
        scene.add(tile.mesh);
      }
      tile.mesh.material.opacity=weight*coverage(d,reach-175,reach)*(1-coverage(t-tile.born,0,.3));
      tile.mesh.visible=tile.mesh.material.opacity>0;
    }
    while(cache.size>(low?42:70)){
      const [key,{mesh}]=cache.entries().next().value;
      if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose()}
      cache.delete(key);
    }
  };
}
export function world(scene,g,software=false,low=software){
  const tileSize=80,tiles=new Map(),trees=new Map(),tallPalm=[],cheapPalm=[],boats=[];
  const shorePalm=palm(72,false,true);
  const random=rng(729);
  let vista;
  for(let j=0;j<(low?1:4);j++){
    if(!low)tallPalm.push(palm(72+j*727,true));
    cheapPalm.push(palm(98+j*917,false));
  }
  const rock=(o,r)=>g.obstacles.put({...o,r});
  function tree(o,size,angle,kind){
    const id=Math.floor(o.x/tileSize)*10000+Math.floor(o.z/tileSize);
    if(!trees.has(id))trees.set(id,[]);
    trees.get(id).push({o,size,angle,kind});
    if(size>.62)rock(o,.21);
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
  function makeTile(i,j,t,detail){
    const x=i*tileSize,z=j*tileSize,group=new T.Group(),b=new Batch(),land=new Batch();
    const surface=terrainMaterial(low?matte.clone():grain(matte.clone(),.265),vista,range,true);
    const buildings=terrainMaterial(matte.clone(),vista,range),foliage=terrainMaterial(matte.clone(),vista,range);
    const owns=o=>o.x>=x&&o.x<x+tileSize&&o.z>=z&&o.z<z+tileSize;
    const rand=rng(4223*i+57*j+1801);
    groundPatch(g,land,x,z,tileSize,low?5:g.step);
    const useBlocks=new Set(),useRoads=new Set();
    g.blocks.near(x+40,z+40,46,o=>{if(owns(o))useBlocks.add(o)});
    g.roadGrid.near(x+40,z+40,52,o=>{if(owns(o))useRoads.add(o)});
    for(const o of useBlocks)building(g,b,o,detail);
    for(const r of useRoads)road(g,land,r);
    const used=new Map();
    function addTree(o,size,angle,kind){
      const shore=g.lateral(o.x,o.z)<24;
      const geom=shore ? (detail?tallPalm[kind]:shorePalm) : cheapPalm[low?0:kind];
      if(!used.has(geom))used.set(geom,[]);
      used.get(geom).push(new T.Matrix4().makeRotationY(-angle).scale(new T.Vector3(size,size,size)).setPosition(o.x,g.ground(o.x,o.z)-.12,o.z));
    }
    for(const t of trees.get(i*10000+j)??[])addTree(t.o,t.size,t.angle,t.kind);
    for(let a=0;a<(low?15:63);a++){
      const o={x:x+rand()*80,z:z+rand()*80},y=g.ground(o.x,o.z),size=.4+.83*rand(),ang=rand()*TAU;
      if(y<.5||g.lateral(o.x,o.z)<35||g.roadAt(o.x,o.z).d<1.5||g.solid(o.x,o.z))continue;
      addTree(o,size,ang,a%4);
    }
    for(const [geo,ms]of used){
      const inst=new T.InstancedMesh(geo,foliage,ms.length);
      for(let k=0;k<ms.length;k++)inst.setMatrixAt(k,ms[k]);
      inst.castShadow=!low;inst.receiveShadow=!low;group.add(inst);
    }
    if(g.lateral(x+40,z+40)<160&&z<2410&&z>-150){
      // A strip point can shift by at most its lateral offset along z.
      // Only generate the few entries whose centres can be in this tile.
      const begin=(base,step)=>Math.max(0,Math.ceil((z-23-base)/step));
      const end=Math.min(2310,z+tileSize+23);
      for(let k=begin(-60,14),f=-60+k*14;f<end;f+=14,k++){
        const o=g.strip(f,22);
        if(!owns(o)||hasExit(f))continue;
        if(detail)stall(group,b,o,1.25,k,rand);
        else{
          // Keep the stall silhouette, counter and awning without modelling
          // each slat, bottle or roof reed on a small screen.
          const awning=['#ffe733','#01b4b2','#f24827','#00b8b0','#fc812d','#22ae92'][k%6];
          b.base(o,1.25);b.box(1.2,1.6,0,3,3.2,8,'#eb9f52');
          b.box(-.35,1.65,0,.1,2.3,7.8,'#263036');
          b.box(-1.7,.68,0,.6,1.36,8,'#95512e');
          b.box(0,4.18,0,6.8,1.64,9.7,'#b87034',.63,6.1);
          for(let j=0;j<12;j++)b.box(-2.8,2.88,j*.7-3.85,2,.2,.7,j%2?awning:'#fff1cd');
          for(const side of [-1,1])b.box(-2,1.6,side*3.8,.15,3.4,.15,'#95512e');
        }
        b.reset();
      }
      for(let k=begin(-50,23),f=-50+k*23;f<end;f+=23,k++){
        const o=g.strip(f,3.7);
        if(!owns(o)||abs(f-1090)<18)continue;
        b.base(o,g.ground(o.x,o.z));parasol(b,0,0,0,1.63,['#e83423','#ffb50f','#00bace'][k%3]);b.reset();
      }
      for(let f=-70+begin(-70,3)*3;f<Math.min(2340,z+tileSize+23);f+=3){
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
        if(detail&&f%6!==2)bush(b,-.44,-.18,.43,.43,rand);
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
      for(let f=-80+begin(-80,4)*4;f<Math.min(2340,z+tileSize+23);f+=4){
        const o=g.strip(f,16.45);
        if(!owns(o)||hasExit(f)||inBay(f))continue;
        b.base(o,1.28);b.box(0,.24,0,1.09,.48,1.75,'#ede3ce');
        if(!detail)b.box(0,.62,0,.87,.4,1.5,'#488d2b',.57,1.26);
        else{bush(b,0,.43,-.4,.74,rand,true);bush(b,0,.42,.33,.86,rand)}
        b.reset();
      }
      for(let f=-30+begin(-30,26)*26;f<Math.min(2340,z+tileSize+23);f+=26){
        const o=g.strip(f,15.74);
        if(!owns(o)||inBay(f))continue;
        b.base(o,1.25);b.rod([0,0,0],[0,5.6,0],.095,'#294149',.064);
        b.rod([0,5.5,0],[-1.6,6,0],.062,'#294149');
        b.box(-1.67,6,0,.95,.16,.43,'#23303a');
        b.box(-1.67,5.9,0,.75,.08,.31,'#fff8cd');
        b.reset();
      }
    }
    if(land.v.length)group.add(land.mesh(surface,false));
    if(b.v.length)group.add(b.mesh(buildings,!low));
    scene.add(group);
    return {group,surface,buildings,foliage,detail,born:t};
  }
  function release(tile){
    for(const m of tile.group.children){
      if(m.isInstancedMesh)m.dispose();
      else m.geometry.dispose();
    }
    tile.surface.dispose();tile.foliage.dispose();tile.buildings.dispose();
    scene.remove(tile.group);
  }

  // One persistent tile per position. Crossing a cell boundary no longer
  // reconstructs the entire ring. The next ring is streamed while still
  // invisible, with nearby cells taking priority over distant ones.
  const range=low?183:252,prefetch=range+36,limit=low?32:56;
  const backdrop=skyline(scene,g,low);
  let first=true,previous=0;
  return function update(p,alt,t){
    if(!vista){vista=islandSurface(g,software,low);scene.add(vista)}
    backdrop(p,alt,t);
    const wanted=[];
    if(alt<245){
      const ix=Math.floor(p.x/tileSize),iz=Math.floor(p.z/tileSize);
      const n=Math.ceil(prefetch/tileSize);
      for(let i=ix-n;i<=ix+n;i++)for(let j=iz-n;j<=iz+n;j++){
        const d=hypot(i*tileSize+40-p.x,j*tileSize+40-p.z);
        if(d<prefetch)wanted.push({i,j,d,id:i*10000+j});
      }
      wanted.sort((a,b)=>a.d-b.d);
    }
    for(const tile of tiles.values())tile.group.visible=false;
    const deadline=performance.now()+(low?2:4);
    let built=0,covered=alt<=55 ? range-65 : 0;
    for(const {i,j,d,id} of wanted){
      let tile=tiles.get(id);
      const detail=!low&&d<132;
      if(!tile){
        if(!(first&&alt<25&&d<120)&&built&&(built>=(low?1:2)||performance.now()>=deadline)){
          covered=Math.min(covered,d);
          continue;
        }
        tile=makeTile(i,j,first||d<65?t-1:t,detail);
        built++;
      }else if(detail&&!tile.detail&&!built){
        // Upgrade a cached approach tile once. Keep its detailed version
        // until eviction to prevent switching back and forth at a boundary.
        release(tile);
        tile=makeTile(i,j,tile.born,true);built++;
      }
      // Touch resident cells even when the frame budget is exhausted.
      tiles.delete(id);tiles.set(id,tile);
      const ramp=1-coverage(t-tile.born,0,.28);
      const visible=ramp*(software ? coverage(d,range-65,range) : Number(d<range));
      tile.surface.opacity=visible*coverage(alt,55,148);
      if(tile.surface.opacity<1)covered=Math.min(covered,d);
      tile.buildings.opacity=visible*coverage(alt,82,192);
      tile.foliage.opacity=visible*coverage(alt,40,115);
      tile.group.visible=tile.buildings.opacity>0;
      if(!tile.group.visible)continue;
      for(const m of tile.group.children){
        // Signs use shared canvas materials. Only show them near street level.
        m.visible=m.material.map ? alt<38&&d<134 : m.material.opacity>0;
      }
    }
    // A cell's farthest corner is 56.57 metres from its centre.
    vista.userData.update?.(t-previous,Math.max(0,covered-58)*coverage(alt,35,55));
    first=false;previous=t;
    while(tiles.size>limit){
      const [key,tile]=tiles.entries().next().value;
      release(tile);tiles.delete(key);
    }
    for(const [i,m] of boats.entries()){
      m.position.y=.095*sin(t*.67+i);m.rotation.z=.038*sin(t*.76+i);
    }
  };
}
