// WebGL-less browsers still run the same Three.js scene and simulation.
// Draw opaque triangles into a small depth buffer with flat lighting.
import * as T from './vendor/three.module.min.js';

export function createRenderer(canvas,limited=false){
  const options={antialias:!limited,powerPreference:limited?'low-power':'high-performance',alpha:false};
  const context=canvas.getContext('webgl2',options);
  if(context)return new T.WebGLRenderer({canvas,context,...options});
  return software(canvas);
}

function software(canvas){
  const ctx=canvas.getContext('2d',{alpha:false}),frustum=new T.Frustum();
  const view=new T.Matrix4(),model=new T.Matrix4(),instance=new T.Matrix4();
  const gamma=Uint8ClampedArray.from({length:1025},(_,i)=>255*(i/1024)**.4545);
  let w,h,image,pixels,depth,focal,near,range;
  const linear=x=>gamma[Math.min(1024,Math.max(0,x*1024|0))];
  const rgb=(r,g,b)=>0xff000000|b<<16|g<<8|r;
  function resize(width,height,ratio){
    const k=Math.min(ratio,Math.sqrt(245000/(width*height)));
    w=canvas.width=Math.round(width*k);h=canvas.height=Math.round(height*k);
    image=ctx.createImageData(w,h);pixels=new Uint32Array(image.data.buffer);
    depth=new Float32Array(w*h);
  }
  // Ordered coverage for the same depth-writing level transitions as WebGL.
  const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let coverage=16;
  // Interpolate reciprocal distance, including across the car bonnet and road.
  function triangle(a,b,c,color){
    let tmp;
    if(a.y>b.y){tmp=a;a=b;b=tmp}
    if(b.y>c.y){tmp=c;c=b;b=tmp}
    if(a.y>b.y){tmp=a;a=b;b=tmp}
    const y0=Math.max(0,Math.ceil(a.y)),y1=Math.min(h,Math.ceil(c.y));
    if(y0>=y1)return;
    const dx=(c.x-a.x)/(c.y-a.y),dz=(c.q-a.q)/(c.y-a.y);
    const cross=b.x-a.x-(b.y-a.y)*dx;
    if(Math.abs(cross)<.0001)return;
    const dq=(b.q-a.q-(b.y-a.y)*dz)/cross;
    for(let y=y0;y<y1;y++){
      const u=y<b.y?a:b,v=y<b.y?b:c;
      const l=a.x+(y-a.y)*dx,r=u.x+(y-u.y)*(v.x-u.x)/(v.y-u.y);
      const x0=Math.max(0,Math.ceil(Math.min(l,r))),x1=Math.min(w,Math.ceil(Math.max(l,r)));
      let q=a.q+(y-a.y)*dz+(x0-l)*dq;
      for(let i=y*w+x0,end=y*w+x1;i<end;i++,q+=dq){
        if(q>depth[i]&&(coverage===16||bayer[(y&3)*4+((i-y*w)&3)]<coverage)){depth[i]=q;pixels[i]=color}
      }
    }
  }
  const vertex=()=>({x:0,y:0,z:0,q:0});
  const pts=[vertex(),vertex(),vertex()],clipped=[vertex(),vertex(),vertex(),vertex()];
  function project(v,x,y,z){
    v.q=1/z;v.x=w*.5+x*focal*v.q;v.y=h*.5-y*focal*v.q;
  }
  function clip(color){
    let n=0,u=pts[2];
    for(const v of pts){
      if((u.z<near)!==(v.z<near)){
        const t=(near-u.z)/(v.z-u.z);
        project(clipped[n++],u.x+t*(v.x-u.x),u.y+t*(v.y-u.y),near);
      }
      if(v.z>=near)project(clipped[n++],v.x,v.y,v.z);
      u=v;
    }
    for(let i=2;i<n;i++)triangle(clipped[0],clipped[i-1],clipped[i],color);
  }
  function mesh(m,camera){
    coverage=Math.round(m.material.opacity*16);
    if(!coverage)return;
    const g=m.geometry,p=g.attributes.position.array,c=g.attributes.color.array;
    const normal=g.attributes.normal.array;
    const skyLine=m.material.fog===false;
    for(let j=0;j<(m.isInstancedMesh?m.count:1);j++){
      if(m.isInstancedMesh){
        m.getMatrixAt(j,instance);model.multiplyMatrices(m.matrixWorld,instance);
      }else model.copy(m.matrixWorld);
      const e=view.multiplyMatrices(camera.matrixWorldInverse,model).elements;
      const max=skyLine?1600:range;
      if(m.isInstancedMesh&&(-e[14]>max||e[14]>18||Math.abs(e[12])>-e[14]*w/(2*focal)+22))continue;
      const u=model.elements;
      for(let i=0;i<p.length;i+=9){
        let zMin=Infinity,zMax=-Infinity,mask=15;
        for(let k=0,l=i;k<3;k++,l+=3){
          const a=p[l],b=p[l+1],d=p[l+2],v=pts[k];
          const z=v.z=-(a*e[2]+b*e[6]+d*e[10]+e[14]);
          const x=v.x=a*e[0]+b*e[4]+d*e[8]+e[12];
          const y=v.y=a*e[1]+b*e[5]+d*e[9]+e[13];
          zMin=Math.min(z,zMin);zMax=Math.max(z,zMax);
          const right=z*w*.5,top=z*h*.5;
          mask&=(x*focal>right?1:0)|(x*focal< -right?2:0)|(y*focal>top?4:0)|(y*focal< -top?8:0);
        }
        if(mask||zMax<near||zMin>max)continue;
        const nx=normal[i],ny=normal[i+1],nz=normal[i+2];
        const light=skyLine?1:.59+.58*Math.max(0,-.48*(nx*u[0]+ny*u[4]+nz*u[8])+.67*ny+.58*(nx*u[2]+ny*u[6]+nz*u[10]));
        const mist=skyLine?0:Math.min(1,Math.max(zMin,0)/max)**1.8;
        const scale=light*(1-mist);
        const color=rgb(linear(c[i]*scale+mist*.5),linear(c[i+1]*scale+mist*.8),linear(c[i+2]*scale+mist*.92));
        if(zMin<near){clip(color);continue}
        const a=pts[0],b=pts[1],d=pts[2];
        project(a,a.x,a.y,a.z);project(b,b.x,b.y,b.z);project(d,d.x,d.y,d.z);
        triangle(a,b,d,color);
      }
    }
  }
  function render(scene,camera){
    scene.updateMatrixWorld();
    const m=camera.matrixWorld.elements;
    focal=h*.5*camera.projectionMatrix.elements[5];near=camera.near;
    range=Math.min(14700,1/scene.fog.density);
    for(let y=0;y<h;y++){
      const dy=(h*.5-y)*m[5]/focal-m[9],k=Math.min(1,Math.abs(dy)*2);
      const sea=dy<0,inv=sea?-dy/(camera.position.y+.08):0;
      const f=Math.min(1,inv*12);
      const color=sea?rgb(26,135+90*f,190+30*f):rgb(204-150*k,239-73*k,255-10*k);
      pixels.fill(color,y*w,(y+1)*w);depth.fill(inv,y*w,(y+1)*w);
    }
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    scene.traverseVisible(m=>{
      if(!m.isMesh||!m.geometry.attributes.color||m.material.transparent||!frustum.intersectsObject(m))return;
      mesh(m,camera);
    });
    ctx.putImageData(image,0,0);
  }
  return {shadowMap:{},setDrawingBufferSize:resize,render,software:true};
}
