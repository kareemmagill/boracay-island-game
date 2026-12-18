// Exercise the game's software terrain with the same island data and player
// path as mobile.py, without requiring a GPU or browser.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PerspectiveCamera,Scene} from '../vendor/three.module.min.js';
import {geography} from '../geo.js';
import {islandSurface,jetControls} from '../flight.js';
import {world} from '../world.js';
import {coverage} from '../lod.js';

const g=geography(JSON.parse(readFileSync(new URL('../../boracay.json',import.meta.url))));
const scene=new Scene(),update=world(scene,g,true,true),p=g.strip(600,9);
const tiles=()=>scene.children.filter(o=>o.isGroup);
let frame=0;
const step=alt=>update(p,alt,frame++/30);
step(300);
const oldCount=tiles().length;
let count=oldCount;
for(let h=244;h>=0;h-=2){
  step(h);
  const n=tiles().length;
  assert.ok(n-count<=1,'stream at most one new mobile tile per descent frame');
  assert.ok(n-oldCount<=32,'limit the active mobile tile cache');
  count=n;
}
assert.ok(count>oldCount,'shore tiles appear on approach');
const resident=tiles().map(o=>o.id);
for(const h of [31,33,31,61,63,61,125,210,280,110,58,10]){
  step(h);
  assert.deepEqual(tiles().map(o=>o.id),resident,'a vertical flight reuses its scenery');
}
for(const [inner,outer] of [[40,115],[55,148],[82,192]]){
  assert.equal(coverage(inner,inner,outer),1);
  assert.equal(coverage(outer,inner,outer),0);
  for(let h=inner;h<outer;h++){
    const delta=coverage(h,inner,outer)-coverage(h+1,inner,outer);
    assert.ok(delta>0&&delta<.025,'continuous visibility across a metre of flight');
  }
}

const positions=islandSurface(g,true,true).geometry.attributes.position;
let tested=0;
for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i);
  if(z<0||z>2350||positions.getY(i)<=0)continue;
  const offset=g.lateral(x,z);
  if(Math.abs(offset)>120)continue;
  assert.ok(offset>=-1.1,'coastal triangles must follow the White Beach edge');
  tested++;
}
assert.ok(tested>100,'coastline was sampled');
const cam=new PerspectiveCamera(),animate=jetControls(cam);
for(const y of [199,200,201,1300,5849]){
  animate({jet:true,vy:0,y},0,false);
  assert.equal(cam.children[0].scale.y,Math.max(1,y*.0078));
}
console.log('Mobile terrain streaming, altitude fades, coastline and jet controls passed');
