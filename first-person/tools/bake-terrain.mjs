// Optional, only needed after changing the island data or its height model.
// From first-person/ use Node 24 and @napi-rs/canvas@0.1.100, then run
// node tools/bake-terrain.mjs. The game itself needs no Node dependencies.
// GIS credits and licenses for both generated assets are in ../credits.txt.
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {geography} from '../geo.js';
import {rng,TAU} from '../geometry.js';
import {roofPalette} from '../flight.js';

const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const file=name=>new URL('../'+name,import.meta.url);
const g=geography(JSON.parse(readFileSync(file('../boracay.json'))));
const palette={wood:'#36844d',scrub:'#60a44c',resid:'#c1bc8c',comm:'#dac6a6',golf:'#86bc49',grass:'#80b548',pitch:'#8dbe55',wetland:'#376d55',rock:'#d4b098',beach:'#fff1c7',water:'#2894a4',pool:'#20c9d9'};

function paint(w,h){
  const canvas=createCanvas(w,h),c=canvas.getContext('2d'),rand=rng(71923);
  c.setTransform(w/7500,0,0,h/9000,w*.5,4200*h/9000);
  c.fillStyle='#78a756';c.fillRect(-3750,-4200,7500,9000);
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
  // Match the sand and shore road to the ground tiles below the player.
  c.beginPath();
  for(let z=-100;z<2350;z+=5){ const p=g.strip(z,18);c.lineTo(p.x,p.z) }
  c.strokeStyle='#ffe7b6';c.lineWidth=58;c.stroke();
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
    c.strokeStyle=i?(main?'#666873':'#cebda6'):'#f7e7c6';
    c.beginPath();c.moveTo(r.a.x,r.a.z);c.lineTo(r.b.x,r.b.z);c.stroke();
  }
  for(let z=-100;z<2350;z+=9){
    for(const dx of [5,17,25,30]){
      const p=g.strip(z,dx);
      c.fillStyle=['#3e803c','#386a35','#699939'][Math.floor(rand()*3)];
      c.beginPath();c.arc(p.x,p.z,3+rand()*1.7,0,TAU);c.fill();
    }
  }
  // Same deterministic roof colours and footprints as the 3D buildings.
  for(const b of g.buildings){
    const seed=rng(b.i*1187+391);seed();
    c.fillStyle=roofPalette[Math.floor(seed()*roofPalette.length)];
    path(b.p);c.fill();
  }
  return canvas;
}
for(const [w,h,name] of [[1280,1536,'boracay-low'],[3000,3600,'boracay']]){
  writeFileSync(file('vendor/'+name+'.webp'),paint(w,h).toBuffer('image/webp',90));
}

// Sample the exact same terrain once, skipping ocean runs in the bundle.
// One byte per land sample, in sixths of a metre, at 15 m spacing.
const data=[];
let skip=0;
function flush(){
  while(skip){const n=Math.min(255,skip);data.push(255,n);skip-=n}
}
for(let j=-280;j<=320;j++)for(let i=-250;i<=250;i++){
  const y=g.node(i*6,j*6);
  if(y<-.4){skip++;continue}
  flush();
  const code=Math.round((y+.5)*6);
  if(code>=255)throw new Error('Terrain exceeds elevation encoding range');
  data.push(code);
}
writeFileSync(file('vendor/elevation.js'),
  '// Generated from boracay.json by tools/bake-terrain.mjs. See credits.txt.\n'+
  'export const heights="'+Buffer.from(data).toString('base64')+'";\n');
