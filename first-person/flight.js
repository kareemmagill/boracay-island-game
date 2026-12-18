import * as T from './vendor/three.module.min.js';
import {Batch,PI,cos,sin,matte,clamp} from './geometry.js';
import {heights} from './vendor/elevation.js';

export const roofPalette=['#c04d37','#bec9ca','#e67d47','#439696','#a93727','#efe2d7','#a35b3e'];

// The terrain is baked from the same DEM as the street mesh. Decode only
// vertices near land. No canvas painting or GIS resampling at flight time.
export function islandSurface(g,software,low){
  const packed=atob(heights),grid=new Uint8Array(501*601);
  for(let i=0,k=0;i<packed.length;i++){
    const value=packed.charCodeAt(i);
    if(value===255)k+=packed.charCodeAt(++i);
    else grid[k++]=value;
  }
  const stride=low?2:1;
  const pos=[],uv=[],faces=[],index=new Uint32Array(grid.length);
  const shore=new Float32Array(grid.length);
  // The western beachfront is a short, nearly straight segment per grid
  // row. Clip its triangles at the actual coast instead of letting 30 m
  // triangles interpolate arbitrarily far out into the sea.
  for(let j=0;j<=600;j+=stride){
    const z=j*15-4200;
    if(z< -130||z>2380)continue;
    const edge=g.edge(z);
    for(let i=0;i<=500;i+=stride){
      const u=i*15-3750-edge;
      if(u>100)break;
      if(u> -170)shore[j*501+i]=u;
    }
  }
  function push(x,y,z){
    pos.push(x,y,z);uv.push(.5+x/7500,1-(z+4200)/9000);
    return pos.length/3-1;
  }
  function vertex(k){
    if(index[k])return index[k]-1;
    const i=k%501,j=Math.floor(k/501);
    const y=grid[k] ? grid[k]/6-1 : -1.2;
    const id=push(i*15-3750,y,j*15-4200);
    index[k]=id+1;
    return id;
  }
  function coastTriangle(a,b,c){
    const poly=[];
    let prev=c;
    for(const k of [a,b,c]){
      const u=shore[prev],v=shore[k];
      if((u<0)!==(v<0)){
        const f=u/(u-v),i=prev%501,j=Math.floor(prev/501);
        poly.push(push((i+f*(k%501-i))*15-3750,.01,(j+f*(Math.floor(k/501)-j))*15-4200));
      }
      if(v>=0)poly.push(vertex(k));
      prev=k;
    }
    for(let i=2;i<poly.length;i++)faces.push(poly[0],poly[i-1],poly[i]);
  }
  for(let j=0;j<600;j+=stride)for(let i=0;i<500;i+=stride){
    const a=j*501+i,b=a+stride,c=a+501*stride,d=c+stride;
    if(!(grid[a]|grid[b]|grid[c]|grid[d]))continue;
    if(shore[a]<0||shore[b]<0||shore[c]<0||shore[d]<0){
      coastTriangle(a,c,b);coastTriangle(b,c,d);
    }else faces.push(vertex(a),vertex(c),vertex(b),vertex(b),vertex(c),vertex(d));
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setIndex(faces);
  geom.computeVertexNormals();
  const colors=new Float32Array(pos.length);
  const sand=new T.Color('#ffe7b6'),grass=new T.Color('#95b961'),forest=new T.Color('#488f50');
  for(let k=0;k<pos.length;k+=3){
    const y=pos[k+1];
    (y<1.3?sand:y<7?grass:forest).toArray(colors,k);
  }
  geom.setAttribute('color',new T.BufferAttribute(colors,3));
  // The CPU rasterizer reads flat unindexed triangles and vertex colours.
  if(software)return new T.Mesh(geom.toNonIndexed(),matte);

  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const blend={value:0},covered={value:0};
  let ready=false;
  const map=new T.TextureLoader().load(low?'./vendor/boracay-low.webp':'./vendor/boracay.webp',()=>{ready=true});
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=low?1:4;
  const material=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true});
  material.onBeforeCompile=shader=>{
    shader.uniforms.atlasBlend=blend;
    shader.uniforms.covered=covered;
    // Draw land colours while fetching or decoding the atlas. Never expose
    // the default black texture or draw coarse hills through a finished road.
    shader.fragmentShader='uniform float atlasBlend,covered;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec2 local=(vMapUv-vec2(.5,1.-4200./9000.))*vec2(7500.,-9000.)-cameraPosition.xz;
        if(dot(local,local)<covered)discard;
        diffuseColor.rgb*=mix(vColor.rgb,texture2D(map,vMapUv).rgb,atlasBlend);
      `)
      .replace('#include <color_fragment>','');
  };
  const surface=new T.Mesh(geom,material);
  surface.userData.atlasBlend=blend;
  surface.userData.update=(dt,radius)=>{
    if(ready)blend.value=Math.min(1,blend.value+dt*3.5);
    covered.value=radius*radius;
  };
  return surface;
}

// Both hand controls are true camera-space geometry. Keep the horizon unobstructed.
export function jetControls(camera){
  const controls=new T.Group();camera.add(controls);
  const sticks=[];
  for(const s of [-1,1]){
    const b=new Batch();
    const black='#162232',metal='#8c9caa',amber='#ff9c13',skin='#bb7042';
    b.rod([0,-.27,.11],[0,.033,-.035],.053,metal,.046,10,true);
    b.rod([0,-.125,.035],[0,.025,-.034],.056,black,.051,10,true);
    b.box(0,.017,-.025,.144,.074,.13,black,.119,.115,0,-.021);
    b.box(0,.045,-.04,.127,.035,.118,amber,.114,.11,0,-.005);
    b.box(0,.04,.018,.081,.036,.02,black);
    for(let i=0;i<4;i++)b.box(-.03+i*.02,.04,.031,.014,.012,.004,'#4fffd6');
    b.rod([0,.061,-.05],[0,.077,-.05],.043,black,.041,10,true);
    b.rod([0,.077,-.05],[0,.087,-.05],.03,'#ef3020',.026,10,true);
    b.rod([s*.21,-.29,.26],[s*.036,-.078,.082],.099,skin,.074,9);
    b.rod([s*.092,-.145,.145],[s*.051,-.087,.082],.094,black,.081,10,true);
    b.rod([s*.075,-.132,.124],[s*.059,-.109,.104],.092,amber,.087,10,true);
    b.box(s*.025,-.049,.064,.143,.131,.095,black,.139,.082,0,-.04);
    b.rod([s*.036,-.059,.087],[-s*.047,.017,.034],.034,'#293443',.022,7,true);
    for(let i=0;i<4;i++)b.box(-s*.044,-.105+i*.03,.058-i*.014,.078,.027,.051,'#263043');
    const m=b.mesh(undefined,false);m.traverse(q=>{q.receiveShadow=false});controls.add(m);sticks.push(m);
  }
  return (p,t,boost)=>{
    controls.visible=p.jet;
    if(!p.jet)return;
    controls.scale.setScalar(Math.max(1,p.y*.0078));
    const v=Math.tan(camera.fov*PI/360);
    for(let i=0;i<2;i++){
      const m=sticks[i],s=i?1:-1;
      m.position.set(s*(camera.aspect<1?.82:.46)*v*camera.aspect*.49,-.414*v+.004*sin(t*4+i),-.49);
      m.scale.setScalar(v*1.12*(camera.aspect<1?.76:1));
      m.rotation.set(.25+clamp(p.vy*.006,-.17,.2),-.18*s,s*(.34+(boost?.11:0)));
    }
  };
}
