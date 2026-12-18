import * as T from './vendor/three.module.min.js';
import {Batch,rng,canvasTex,TAU,PI,cos,sin,clamp,locate,at} from './geometry.js';

// Ground albedo for the flight view. The coordinates coincide with the DEM mesh.
// Bake roads and contact shadows once so they still read from a long way up.
export function islandSurface(g,geom){
  const palette={wood:'#36844d',scrub:'#60a44c',resid:'#c1bc8c',comm:'#dac6a6',golf:'#86bc49',grass:'#80b548',pitch:'#8dbe55',wetland:'#376d55',rock:'#d4b098',beach:'#fff1c7',water:'#2894a4',pool:'#20c9d9'};
  const map=canvasTex(3072,3584,(c,w,h)=>{
    const rand=rng(71923);
    c.setTransform(w/7500,0,0,h/8850,w*.5,4050*h/8850);
    c.fillStyle='#78a756';c.fillRect(-3750,-4050,7500,8850);
    const path=p=>{
      c.beginPath();c.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      c.closePath();
    };
    c.lineCap=c.lineJoin='round';
    for(const k in palette)for(const a of g.areas)if(k===a.k){
      path(a.p);c.fillStyle=palette[k];c.fill();
    }
    for(const ring of g.coast){
      c.beginPath();for(const [x,y] of ring)c.lineTo(x,-y);
      c.strokeStyle='#f4dfad';c.lineWidth=31;c.stroke();
    }
    for(let j=0;j<97000;j++){
      const x=rand()*5400-2870,z=rand()*7100-3100,r=1+rand()*7.4;
      if(g.ground(x,z)<2.1)continue;
      c.fillStyle=['#32744299','#245f3f77','#2459318a','#2f794bae','#82bb5644'][j%5];
      c.beginPath();c.arc(x,z,r,0,TAU);c.fill();
    }
    c.save();c.translate(4,-4);c.fillStyle='#21303c80';
    for(const b of g.buildings){path(b.p);c.fill()}
    c.restore();
    for(let i=0;i<2;i++)for(const r of g.roads){
      const main=r.w>5;
      c.lineWidth=r.w+(i?0:main?4.8:1.9);
      c.strokeStyle=i?(main?'#777e81':'#cebda6'):'#f7e7c6';
      c.beginPath();c.moveTo(r.a.x,r.a.z);c.lineTo(r.b.x,r.b.z);c.stroke();
    }
    for(let z=-100;z<2350;z+=9){
      for(const dx of [5,17,25,30]){
        const p=g.strip(z,dx);
        c.fillStyle=['#3e803c','#386a35','#699939'][Math.floor(rand()*3)];
        c.beginPath();c.arc(p.x,p.z,3+rand()*1.7,0,TAU);c.fill();
      }
    }
  });
  const a=geom.attributes.position,uv=new Float32Array(a.count*2);
  for(let i=0;i<a.count;i++){
    uv[2*i]=.5+a.getX(i)/7500;
    uv[2*i+1]=1-(a.getZ(i)+4050)/8850;
  }
  geom.setAttribute('uv',new T.BufferAttribute(uv,2));
  return new T.Mesh(geom,new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide}));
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
    controls.scale.setScalar(Math.max(1,Math.floor(p.y/200)*1.56));
    const v=Math.tan(camera.fov*PI/360);
    for(let i=0;i<2;i++){
      const m=sticks[i],s=i?1:-1;
      m.position.set(s*(camera.aspect<1?.82:.46)*v*camera.aspect*.49,-.414*v+.004*sin(t*4+i),-.49);
      m.scale.setScalar(v*1.12*(camera.aspect<1?.76:1));
      m.rotation.set(.25+clamp(p.vy*.006,-.17,.2),-.18*s,s*(.34+(boost?.11:0)));
    }
  };
}
