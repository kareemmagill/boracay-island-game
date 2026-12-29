// The three-tone shading, the outlines, painted textures, and the kit that nearly every model is built with.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0080 grad, grad.minFilter, grad.generateMipmaps, grad.needsUpdate, toon, lineMat, outline, texCanvas, …

// three tones per object: shadow, half-lit, lit
const grad=new THREE.DataTexture(new Uint8Array([90,90,90,255,170,170,170,255,255,255,255,255]),3,1,THREE.RGBAFormat);
grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.generateMipmaps=false;grad.needsUpdate=true;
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
function mergeGroup(g){g.updateMatrixWorld(true);const P=[],N=[],C=[];g.traverse(o=>{if(!o.isMesh)return;const geo=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld);
 const pa=geo.attributes.position,na=geo.attributes.normal,c=o.material.color;for(let i=0;i<pa.count;i++){P.push(pa.getX(i),pa.getY(i),pa.getZ(i));N.push(na.getX(i),na.getY(i),na.getZ(i));C.push(c.r,c.g,c.b)}});
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(P,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));out.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return out}
function concatGeo(list){const P=[],N=[],C=[];for(const g of list){const a=g.attributes;P.push(...a.position.array);N.push(...a.normal.array);C.push(...a.color.array)}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(P,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));out.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return out}
