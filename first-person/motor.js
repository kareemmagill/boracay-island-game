import * as T from './vendor/three.module.min.js';
import {PI,TAU,sin,cos,at,locate,contact,sign,Batch,matte} from './geometry.js';
const tire='#1a1c25',dark='#242733',rubber='#10111b',leather='#643931',chrome='#dbe5e5',steel='#657681',red='#ea1414';
const paint = new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:55,specular:0x525054});
function wheel(b,s,z,detail){
  const rim=(x,y,r,c,t=r,n=24)=>b.rod([s*x,.376,z],[s*y,.376,z],r,c,t,n,true);
  rim(.727,.995,.382,tire,.382,detail?28:12);
  rim(.99,1.025,.361,rubber,.323);
  rim(1.022,1.033,.28,chrome);rim(1.033,1.037,.247,dark);
  rim(1.036,1.043,.184,steel);rim(1.042,1.059,.079,chrome);
  if(detail)for(let j=0;j<10;j++){
    const a=TAU*j/10;
    b.rod([1.05*s,.376,z],[1.045*s,.376+cos(a)*.249,z+sin(a)*.249],.037,j%2?chrome:'#a2afb3',.013,5);
  }
}
// Traffic uses the inexpensive exterior until a player takes the wheel.
export function addCockpit(root,color,bodyBatch){
  if(root.userData.wheel)return;
  const b=bodyBatch||new Batch();
  for(const d of [-1,0,1]){
    const x=-.45+d*.18;
    b.rod([x,.813,-.47],[x,.813,-.451],.094,chrome,.094,20,true);
    b.rod([x,.813,-.45],[x,.813,-.438],.084,rubber,.084,20,true);
    b.rod([x,.813,-.428],[x-.041,.848,-.428],.006,red);
    for(let i=0;i<9;i++){
      const a=i*.545-.58;
      b.box(x+.07*cos(a),.813+.07*sin(a),-.429,.007,.012,.006,'#fffde4');
    }
  }
  b.rod([-.45,.727,-.51],[-.45,.805,-.194],.042,dark);
  const steering=new T.Group(),r=new Batch();
  for(let k=0;k<32;k++){
    const v=i=>[cos(i*TAU/32)*.203,sin(i*TAU/32)*.203,0];
    r.rod(v(k),v(k+1),.021,k===7||k===8?color:tire,.021,8);
    if([0,16,24].includes(k))r.rod([0,0,0],v(k),.021,steel);
  }
  r.rod([0,0,-.015],[0,0,.02],.061,dark,.061,12,true);
  r.box(0,0,.025,.052,.031,.01,color);
  steering.add(r.mesh());steering.position.set(-.45,.805,-.194);root.add(steering);root.userData.wheel=steering;
  const glass=new Batch();
  glass.quad([-.88,.867,-.79],[.88,.867,-.79],[.77,1.39,-.36],[-.77,1.39,-.36],'#59c1ed');
  const pane=glass.mesh(new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false}),false);root.add(pane);
  if(!bodyBatch)root.add(b.mesh());
}

export function carModel(color='#ffad03',detail=true,police=false){
  const root=new T.Group(),b=new Batch(),body=new Batch();
  // Chamfer the ends and leave a cutout in each sill for the tyres.
  b.box(0,.41,0,1.41,.36,4.37,dark);
  const sections=[[-2.31,.865,.65],[-2.18,.965,.76],[-1.67,1.007,.836],[-1.17,.996,.84],[-.7,.96,.841],[.75,.972,.85],[1.18,1.022,.923],[1.78,1.03,.927],[2.14,.985,.907],[2.24,.931,.857]];
  let prev;
  for(const [z,w,h] of sections){
    const row=[[-w,.58,z],[-w,.777*h+.117,z],[-w+.078,h,z],[-w+.25,h+.028,z],[w-.25,h+.028,z],[w-.078,h,z],[w,.777*h+.117,z],[w,.58,z]];
    if(prev)for(let i=0;i<7;i++){
      if(i===3&&z>-.68&&z<=1.18)continue;
      body.quad(prev[i],prev[i+1],row[i+1],row[i],color,i===0||i===6?.81:1);
    }
    prev=row;
  }
  for(const s of [-1,1]){
    for(const z of [-1.46,1.48]){
      wheel(b,s,z,detail);
      for(let i=0;i<12;i++){
        const a=i*PI/12,t=a+PI/12;
        const p=(u,r,x)=>[s*x,.38+sin(u)*r,z+cos(u)*r];
        b.quad(p(a,.39,1.034),p(t,.39,1.034),p(t,.436,1.034),p(a,.436,1.034),dark);
        body.quad(p(a,.436,1.034),p(t,.436,1.034),p(t,.48,1.004),p(a,.48,1.004),color);
      }
    }
    body.box(.872*s,.518,0,.186,.56,2.16,color,.163,2.4);
    b.box(.98*s,.313,0,.061,.07,2.24,tire);
    b.box(.974*s,.42,0,.012,.044,2.24,chrome);
    b.box(.973*s,.74,.578,.042,.058,.23,dark);
    b.box(.997*s,.76,.578,.023,.027,.22,chrome);
    b.box(.909*s,.873,.13,.068,.055,1.94,dark);
    for(const z of [-2.032,2.036])body.box(s*.869,.476,z,.168,.382,.402,color);
    for(const v of [-1,1]){
      b.box(.61*s,.565,2.067,.57,.07,.224,steel);
      b.box(.61*s,.564,2.19,.575,.084,.04,chrome);
    }
    // Bucket seats, padded edge, headrest and contrasting seams.
    b.box(.438*s,.525,.18,.67,.2,.785,dark);
    b.box(.438*s,.839,.519,.673,.692,.23,dark,.55,.237,0,.138);
    b.box(.438*s,.853,.413,.474,.572,.112,leather,.43,.129,0,.119);
    b.box(.438*s,1.225,.65,.408,.236,.236,dark,.34,.198,0,.023);
    b.box(.438*s,1.23,.526,.338,.165,.041,leather);
    for(const i of [-1,1])b.rod([.438*s+i*.097,1,.63],[.438*s+i*.097,1.23,.63],.019,chrome);
    b.rod([s*.889,.869,-.793],[s*.777,1.391,-.356],.045,dark,.042,6);
    b.rod([s*.898,.874,-.815],[s*.788,1.398,-.374],.024,chrome);
    b.rod([s*.883,.861,-.61],[s*1.118,.98,-.622],.03,dark);
    body.box(s*1.142,1,-.612,.239,.13,.168,color,.226,.122);
    b.box(s*1.142,1,-.522,.218,.113,.012,dark);
    b.box(s*1.142,1,-.513,.19,.085,.012,'#92cee3');
  }
  // Dashboard and glass.
  b.box(0,.774,-.68,1.796,.228,.44,'#242835');
  b.box(0,.672,-.471,1.677,.185,.043,'#161723');
  b.box(0,.651,0,.22,.13,1.42,dark);
  b.box(0,1.395,-.36,1.626,.06,.074,dark);
  b.box(0,1.419,-.37,1.598,.018,.078,chrome);
  b.box(0,1.325,-.328,.314,.102,.054,dark);
  b.box(0,1.325,-.298,.277,.079,.016,steel);
  b.box(0,.837,.993,1.853,.155,.431,rubber);
  b.box(0,.941,1.029,1.665,.097,.372,dark);
  if(detail)addCockpit(root,color,b);
  // Twin rally stripes and raised boot lip.
  for(const s of [-1,1]){
    const x=s*.168;
    for(let i=1;i<sections.length;i++){
      const [a,,p]=sections[i-1],[z,,h]=sections[i];
      if(z>-.69&&z<=1.18)continue;
      body.quad([x-.125,p+.034,a],[x+.125,p+.034,a],[x+.125,h+.034,z],[x-.125,h+.034,z],dark);
    }
    b.box(s*.74,1.006,2.049,.08,.13,.167,rubber);
  }
  body.box(0,1.08,2.057,1.968,.066,.249,color,1.961,.201);
  b.box(0,1.039,2.054,1.902,.018,.225,rubber);
  body.box(0,.627,2.136,1.87,.476,.226,color);
  b.box(0,.715,2.257,1.852,.238,.031,rubber);
  b.box(0,.718,2.28,1.8,.196,.019,tire);
  b.box(0,.419,2.209,1.937,.122,.191,dark);
  b.box(0,.476,2.253,1.907,.038,.13,chrome);
  b.box(0,.347,2.22,1.701,.13,.133,rubber);
  b.box(0,.733,2.292,.132,.046,.012,chrome);
  b.box(0,.512,2.322,.536,.177,.03,rubber);
  sign(root,'ISLA  01',{x:0,z:2.341,h:0},.513,.492,.139,'#ffcb36','#171626',false);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      b.box(s*(.418+.159*j),.707,2.303,.142,.128,.037,'#dc1413');
      b.box(s*(.418+.159*j),.731,2.329,.124,.055,.01,'#ff4023');
    }
    b.box(s*.261,.716,2.304,.113,.116,.031,'#ffebc6');
    for(const i of [0,1]){
      const x=s*(.662+i*.143);
      b.rod([x,.289,2.18],[x,.289,2.352],.071,chrome,.071,12,true);
      b.rod([x,.289,2.35],[x,.289,2.361],.056,rubber,.056,12,true);
    }
  }
  body.box(0,.521,-2.176,1.83,.392,.258,color);
  b.box(0,.547,-2.313,1.67,.182,.072,dark);
  b.box(0,.324,-2.221,1.882,.118,.22,rubber);
  for(const s of [-1,1])b.box(s*.658,.557,-2.361,.343,.13,.033,'#fffadb');
  if(police){
    b.box(0,1.392,.21,1.681,.148,1.195,'#f7f8f5');
    b.box(0,1.5,.22,1.32,.09,.255,rubber);
    for(const s of [-1,1]){
      b.box(s*.34,1.603,.22,.649,.12,.26,s<0?'#f43524':'#1b71ff');
      b.box(s*.804,1.14,.712,.085,.544,.19,chrome);
    }
    sign(root,'POLICE',{x:0,z:2.343,h:0},.708,.61,.133,'#121731','#ffffff',false);
  }
  root.add(b.mesh(),body.mesh(paint));return root;
}

// Preserve the convertible's silhouette, cockpit and stripes at a distance.
// A single draw replaces the dashboard, wheels, sign and glass during flyovers.
export function distantCar(color){
  const b=new Batch();
  b.box(0,.55,0,2.03,.68,4.51,color,1.91,4.34);
  b.box(0,.9,.2,1.7,.16,1.77,dark);
  b.box(0,1.14,-.52,1.73,.49,.07,'#567784',1.56,.08,0,.31);
  for(const side of [-1,1]){
    b.box(side*.17,.898,-1.44,.245,.02,1.45,dark);
    b.box(side*.17,.898,1.65,.245,.02,1.09,dark);
    b.box(side*.68,.65,2.24,.43,.16,.04,'#ec3025');
    for(const z of [-1.46,1.48])b.box(side*.91,.36,z,.28,.7,.71,tire);
  }
  return b.mesh(undefined,false);
}
