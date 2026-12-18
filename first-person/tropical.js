import * as T from './vendor/three.module.min.js';
import {Batch,rng,cos,sin,PI,TAU,at,locate,sign,contact,matte} from './geometry.js';

const bark=['#895037','#724331','#a56c43','#b68252','#94593e'];
const leaf=['#24764d','#2c9649','#58b537','#91c641','#187446','#488d2b','#437832'];
export function palm(seed,full=true,shore=false){
  const rand=rng(seed),b=new Batch();
  const tip=8+rand()*2;
  let last=[0,0,0];
  const n=full?26:shore?7:5;
  for(let j=1;j<=n;j++){
    const p=j/n,q=(j-1)/n,mid=[1.5*p**1.45,p*tip,.33*sin(p*PI)];
    const r=.145+.06*(1-q)+.17*Math.exp(-q*18);
    b.rod(last,mid,r,bark[(rand()*5)|0],r*.91,full?9:5);
    last=mid;
  }
  const [x,y,z]=last;
  const count=full?20:shore?14:10;
  for(let j=0;j<count;j++){
    const a=j*2.4+rand()*.23,c=cos(a),s=sin(a),k=j/count;
    const length=(2.9+2.2*sin(k*PI))*(.83+.29*rand()),rise=3.9-k*3.25;
    const color=leaf[Math.floor((rand()*3.8+3.5-k*3.5)%leaf.length)];
    function point(t,lateral=0,drop=0){
      const r=length*t*(.54+.55*Math.min(1,k*3));
      return [x+c*r-s*lateral,y+t*rise-3.1*t*t+1.1*sin(PI*t)-drop,z+s*r+c*lateral,.62+t*.6];
    }
    const seg=full?14:shore?6:4;
    for(let i=0;i<seg;i++){
      const t=i/seg,u=(i+1)/seg;
      const p=point(t),q=point(u);
      for(const side of [-1,1]){
        const w=v=>Math.pow(Math.max(0,sin(v*PI)),.58)*(.5+.22*k);
        const l=w(t)*side,r=w(u)*side;
        const v=point(t+.075,l,.42*Math.abs(l)+rand()*.12);
        const e=point(u+(full?.053:.075),r,.5*Math.abs(r)+rand()*.14);
        const light=(.84+rand()*.32)*(side===1?.87:1);
        b.quad(p,v,e,q,color,light);
        if((full||shore)&&i>1&&i<seg-2){
          b.tri(p,v,point(t+.095,l*1.29,.3+rand()*.2),color,.98);
        }
      }
    }
  }
  if(full)for(let j=0;j<10;j++){
    const a=j*2.4;
    b.rod([x+.32*cos(a),y-.3,z+.32*sin(a)],[x+.36*cos(a),y-.61-rand()*.32,z+.35*sin(a)],.16,j%2?'#958128':'#62531e',.07,6,true);
  }
  return b.geo();
}
export function bush(b,x,y,z,size,rand,flowers=false){
  for(let j=0;j<20;j++){
    const a=j*2.4,r=size*(.34+rand()*.73),h=size*(.35+rand()*.95);
    const c=cos(a),s=sin(a),w=size*.14;
    const p=[x,y,z,.32],q=[x+r*c,y+h*.66,z+r*s,1.24];
    const l=[x+c*r*.36+s*w,y+h*.71,z+s*r*.36-c*w],m=[x+c*r*.48,y+h*.82,z+s*r*.48],u=[x+c*r*.36-s*w,y+h*.71,z+s*r*.36+c*w];
    const col=leaf[j%leaf.length];
    b.quad(p,l,q,m,col);b.quad(p,m,q,u,col,.82);
    if(flowers&&j%3===0)b.rod(m,[m[0]+.04,m[1]+.135,m[2]],.045,j%2?'#ff4079':'#ff275c',.11,5,true);
  }
}
export function parasol(b,x,y,z,r,col){
  b.rod([x,y,z],[x,y+2.42,z],.04,'#f7f0de');
  const p=[x,y+2.6,z];
  for(let j=0;j<14;j++){
    const a=j*TAU/14,c=(j+1)*TAU/14,k=j%2?col:'#fff4d9';
    const l=[x+cos(a)*r,y+2.08,z+sin(a)*r],m=[x+cos(c)*r,y+2.08,z+sin(c)*r];
    b.tri(p,l,m,k);b.quad(l,m,[m[0],y+1.92,m[2]],[l[0],y+1.92,l[2]],k,.81);
  }
  for(const i of [-1,1]){
    b.box(x+.22,y+.25,z+i*.73,1.83,.12,.61,'#a8572c');
    b.box(x+.22,y+.35,z+i*.73,1.83,.11,.57,'#fff6e4');
    b.box(x+.95,y+.55,z+i*.73,.4,.43,.57,'#fff6e4',.14,.57,.14);
    for(const v of [-.46,.92])b.box(x+v,y+.15,z+i*.73,.09,.3,.54,'#824331');
  }
}
export function paraw(color,i){
  const b=new Batch();
  b.box(0,.2,0,.44,.63,6,'#fff6d7',.72,8);
  b.box(0,.54,0,.74,.08,8,color);
  for(const s of [-1,1]){
    for(const z of [-1.95,1.95])b.rod([0,.56,z],[s*2.8,.44,z],.049,'#ebdac0');
    b.rod([s*2.8,.23,2.65],[s*2.8,.23,-2.65],.11,'#eee3cd',.11,8,true);
    b.rod([s*2.8,.23,1.9],[0,8.7,-.6],.014,'#615648');
    b.rod([s*2.8,.23,-1.9],[0,8.7,-.6],.014,'#615648');
  }
  b.rod([0,0,-.6],[0,9,-.6],.069,'#64412c',.038);
  const cloth=(t,s)=>[.55*sin(t*PI)*s,8.8-t*7.65,-.6+t*s*4.12];
  for(let j=0;j<12;j++){
    const t=j/12,u=t+1/12;
    b.quad(cloth(t,0),cloth(t,1),cloth(u,1),cloth(u,0),j===7||j<2||j===10?'#fff7df':color);
  }
  b.tri([0,7.7,-.74],[0,1.1,-3.89],[.66,1.18,-.78],i%2?'#fff4d3':'#ffbc15');
  b.tri([0,9,-.6],[0,8.63,-.6],[0,8.8,.48],'#ff402b');
  return b.mesh();
}
const fronts=[
  ['MANGO SHAKE','#f76531','#ffe733'],['PARAW CLUB','#027c81','#01b4b2'],['COCO LOCO','#e34827','#f24827'],
  ['SURF SHOP','#008281','#00b8b0'],['ISLA GRILL','#994232','#fc812d'],['PALM  HOUSE','#075565','#22ae92']
];
// Low thatched beach stalls, decks, shutters, sun shades and rooftop signboards.
export function stall(group,b,o,y,i,rand){
  const [name,bg,awning]=fronts[i%fronts.length],wood='#95512e',dark='#522e22';
  o.h+=PI/2; b.base(o,y);
  b.box(0,.1,0,8.3,.32,5.5,wood);
  b.box(0,1.66,-1.24,8,3,3,'#eb9f52');
  b.box(0,1.63,.27,7.8,2.28,.1,'#263036');
  for(let j=-3.8;j<4;j+=1.9){
    b.box(j,1.81,1.93,.15,3.65,.15,wood);
    b.box(j,1.62,.38,.11,3,.12,dark);
    for(let k=0;k<5;k++)b.box(j+.38,1+k*.3,.48,.64,.041,.13,wood);
  }
  for(let j=0;j<7;j++){
    b.box(0,.31+j*.13,1.7,7.92,.123,.26,j%2?'#ba6e42':'#d7954f');
    b.box(-3+j, .52,2.36,.11,.62,.12,wood);
    b.box(-3+j,.84,2.36,.45,.12,.44,awning);
  }
  b.box(0,1.24,1.67,8,.15,.56,dark);
  for(let j=0;j<24;j++){
    b.box(rand()*7.5-3.75,1.44,.67,.11,.39,.11,['#c93813','#aac739','#fff2bd'][j%3]);
  }
  b.box(0,3.33,0,9,.3,6.18,dark);
  b.box(0,4.18,0,9.7,1.64,6.8,'#b87034',6.1,.63);
  for(let j=0;j<82;j++){
    const x=j*.116-4.73;
    b.box(x,3.39,3.29,.13,.2+rand()*.34,.23,['#cb873a','#945023','#eaab51'][j%3]);
    if(Math.abs(x)<3)b.rod([x,3.49,3.27],[x+.04,5.02,.27],.062,j%2?'#d1863e':'#b16b31');
  }
  for(let j=0;j<14;j++){
    const x=-3.9+j*.6,c=j%2?'#fff1cd':awning;
    b.quad([x-.3,3,1.9],[x+.3,3,1.9],[x+.3,2.6,3.75],[x-.3,2.6,3.75],c);
    b.box(x,2.5,3.74,.6,.21,.05,c);
  }
  b.box(0,3.63,3.61,5.49,1.05,.18,dark);
  sign(group,name,at(o,0,-3.71),y+3.63,5.3,.9,bg);
  for(const x of [-4,4]){
    b.box(x,.36,3.6,.95,.74,.95,'#bd6333',1.11,1.11);
    bush(b,x,.7,3.6,1.25,rand,true);
  }
}
