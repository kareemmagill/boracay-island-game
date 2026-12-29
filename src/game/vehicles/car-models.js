// How every road vehicle looks. The same list also holds each one's size and handling numbers: those are rules, leave them.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1470 car

// ---------- the car: an original 70s-style pickup ----------
const car={root:new THREE.Group(),body:new THREE.Group(),wheels:[],spawned:false,driving:false};
{
 const paint=toon({color:'#f2a51c'}), stripe=toon({color:'#d8401f'}), glass=toon({color:'#2b3a55'}), dark=toon({color:'#2a2830'}),
  chrome=toon({color:'#e4e2e8'}), bed=toon({color:'#7a4a28'}), lamp=toon({color:'#fff6c8',emissive:'#7a6a30'}), tail=toon({color:'#ff3b3b',emissive:'#601010'});
 const b=(w,h,d,x,y,z,mat,noLine)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;if(!noLine)outline(m);car.body.add(m);return m};
 b(4.7,0.62,2.05,0,0.22,0,paint);                         // lower body
 b(4.72,0.14,2.07,0,0.2,0,stripe,true);                   // side stripe
 b(1.35,0.62,1.86,-0.15,0.84,0,[glass,glass,paint,paint,glass,glass]); // cabin with windows
 b(1.3,0.1,1.9,-0.2,1.17,0,paint);                        // roof
 b(1.5,0.08,1.75,-1.55,0.55,0,bed,true);                  // bed floor
 b(1.6,0.26,0.12,-1.55,0.66,0.97,paint);b(1.6,0.26,0.12,-1.55,0.66,-0.97,paint); // bed rails
 b(0.12,0.26,2.05,-2.33,0.66,0,paint);                    // tailgate
 b(1.7,0.03,0.28,1.55,0.545,0.3,stripe,true);b(1.7,0.03,0.28,1.55,0.545,-0.3,stripe,true); // hood stripes
 b(0.6,0.12,0.8,1.3,0.6,0,paint);                         // hood scoop
 b(0.18,0.24,2.2,2.42,0.08,0,chrome);b(0.18,0.24,2.2,-2.42,0.08,0,chrome); // bumpers
 b(0.06,0.16,0.3,2.36,0.3,0.7,lamp,true);b(0.06,0.16,0.3,2.36,0.3,-0.7,lamp,true);
 b(0.06,0.14,0.36,-2.36,0.32,0.72,tail,true);b(0.06,0.14,0.36,-2.36,0.32,-0.72,tail,true);
 const wg=new THREE.CylinderGeometry(0.4,0.4,0.34,14), hg=new THREE.CylinderGeometry(0.2,0.2,0.36,10);
 for(const [f,s] of [[1.5,0.95],[1.5,-0.95],[-1.45,0.95],[-1.45,-0.95]]){
  const w=new THREE.Group(), t=new THREE.Mesh(wg,dark), h=new THREE.Mesh(hg,chrome);
  t.rotation.x=h.rotation.x=Math.PI/2;t.castShadow=true;outline(t,30);w.add(t,h);w.userData={f,s,spin:0};
  car.root.add(w);car.wheels.push(w);
 }
 car.root.add(car.body);car.root.visible=false;scene.add(car.root);
}
//@@ 1620 notes on VT
// ---------- vehicles: 16 low-poly kinds seen on Boracay Street View, each with its own handling ----------
// Models face +x with the ground at y=0 and the driver's side at -z. P: acc (m/s² from rest), top (m/s), brk,
// steer (max wheel angle), wb (wheelbase), grip (sideways grip), bike (leans into turns instead of out).
//@@ 1640 VT, VT.forEach()
const VT=(()=>{const GL='#2b3a55',GLS='#9fd3e8',DK='#2a2830',CH='#d9d6de',LMP='#fff6c8',TL='#ff3b3b',WH='#f4f1ea',PI2=Math.PI/2;
 const lights=(x,y,z,back)=>[[B(.06,.15,.28),LMP,[x,y,z]],[B(.06,.15,.28),LMP,[x,y,-z]],[B(.06,.14,.3),TL,[back,y,z]],[B(.06,.14,.3),TL,[back,y,-z]]];
 return [
 {n:'pickup',wr:.4,ww:.34,len:4.8,wid:2.1,cols:['#f2a51c','#e8372c','#2f7fd1'],wh:[[1.5,.95],[1.5,-.95],[-1.45,.95],[-1.45,-.95]],seat:[-.1,.98,-.45],P:{acc:12,top:34,brk:15,steer:.62,wb:2.95,grip:26},
  parts:[[B(4.7,.62,2.05),'$',[0,.91,0]],[B(4.72,.14,2.07),'#d8401f',[0,.89,0]],[B(1.35,.62,1.86),GL,[-.15,1.53,0]],[B(1.3,.1,1.9),'$',[-.2,1.88,0]],[B(1.5,.08,1.75),'#7a4a28',[-1.55,1.24,0]],
   [B(1.6,.26,.12),'$',[-1.55,1.35,.97]],[B(1.6,.26,.12),'$',[-1.55,1.35,-.97]],[B(.12,.26,2.05),'$',[-2.33,1.35,0]],[B(.18,.24,2.2),CH,[2.42,.77,0]],[B(.18,.24,2.2),CH,[-2.42,.77,0]],...lights(2.36,.99,.7,-2.36)]},
 {n:'e-trike',wr:.3,ww:.16,len:3.2,wid:1.45,cols:['#3aa655','#2f7fd1','#f2c230'],cw:[5,4,1],wh:[[1.2,0],[-1,.62],[-1,-.62]],seat:[.55,.95,0],pass:[[-.8,1.0,.3]],P:{acc:7.5,top:13.75,brk:10,steer:.7,wb:2.2,grip:16},
  parts:[[B(2.9,.6,1.35),'$',[0,.8,0]],[B(2.92,.1,1.37),WH,[0,1.08,0]],[B(3.1,.08,1.45),WH,[0,2.05,0]],...[[1.3,.66],[1.3,-.66],[-1.4,.66],[-1.4,-.66]].map(([x,z])=>[B(.08,1,.08),WH,[x,1.55,z]]),
   [B(.05,.75,1.25),GLS,[1.38,1.55,0],[0,0,-.12]],[B(.5,.75,.55),'$',[1.35,.75,0]],[B(.9,.4,1.2),DK,[-.8,1.05,0]],[B(.06,.15,.3),LMP,[1.62,.95,0]],[B(.06,.12,.3),TL,[-1.46,.9,.4]],[B(.06,.12,.3),TL,[-1.46,.9,-.4]]]},
 {n:'tricycle',wr:.28,ww:.12,len:2.6,wid:1.8,cols:['#3aa655','#2f7fd1','#f2c230'],cw:[5,4,1],wh:[[1.0,-.4],[-.3,-.4],[-.1,.78]],seat:[0,.92,-.4],ride:1,pass:[[-.1,.75,.45]],P:{acc:8.75,top:18.75,brk:9,steer:.6,wb:1.3,grip:14},
  parts:[[B(1.5,.25,.2),'#d23b32',[.35,.65,-.4]],[B(.5,.25,.3),'#d23b32',[.55,.85,-.4]],[B(.7,.12,.28),DK,[0,.92,-.4]],[B(.06,.7,.06),CH,[.95,.75,-.4],[0,0,.3]],[B(.06,.06,.7),DK,[.85,1.12,-.4]],
   [B(1.6,.7,.9),'$',[-.1,.8,.45]],[B(.05,.5,.8),GLS,[.7,1.4,.45]],[B(2.4,.06,1.6),'#2f7fd1',[-.2,1.95,.15]],[B(.06,1.2,.06),CH,[.65,1.35,.85]],[B(.06,1.2,.06),CH,[-.95,1.35,.85]],[B(.06,1.2,.06),CH,[-.95,1.35,-.55]],[B(.06,.15,.2),LMP,[1.05,1.0,-.4]]]},
 {n:'multicab',wr:.28,ww:.2,len:3.4,wid:1.5,cols:[WH,'#f2a51c'],wh:[[1.05,.65],[1.05,-.65],[-1.0,.65],[-1.0,-.65]],seat:[1.05,.95,-.35],P:{acc:7,top:22,brk:12,steer:.65,wb:2.05,grip:20},
  parts:[[B(3.4,.7,1.5),'$',[0,.75,0]],[B(1.0,.75,1.45),'$',[1.15,1.45,0]],[B(.05,.6,1.3),GLS,[1.66,1.45,0]],[B(.8,.42,1.52),GLS,[1.15,1.5,0]],[B(2.2,.9,1.5),'#2f7fd1',[-.55,1.55,0]],
   [B(.15,.2,1.5),DK,[1.72,.5,0]],[B(.15,.2,1.5),DK,[-1.72,.5,0]],...lights(1.71,.85,.55,-1.71)]},
 {n:'van',wr:.34,ww:.24,len:4.6,wid:1.8,cols:['#e9e7e2','#b9bcc4'],wh:[[1.5,.78],[1.5,-.78],[-1.4,.78],[-1.4,-.78]],seat:[1.55,1.15,-.4],P:{acc:8,top:28,brk:12,steer:.55,wb:2.9,grip:18},
  parts:[[B(4.6,1.5,1.75),'$',[0,1.25,0]],[B(.06,.7,1.6),GLS,[2.31,1.6,0]],[B(3.2,.45,1.77),GL,[-.1,1.65,0]],[B(4.62,.12,1.77),'#e8372c',[0,.95,0]],[B(.15,.22,1.8),DK,[2.35,.6,0]],[B(.15,.22,1.8),DK,[-2.35,.6,0]],...lights(2.32,.85,.65,-2.32)]},
 {n:'scooter',wr:.24,ww:.1,len:1.8,wid:.7,bike:1,cols:['#6fc2b8','#e0489a','#f4f1ea'],wh:[[.62,0],[-.6,0]],seat:[-.3,1.0,0],ride:1,P:{acc:10,top:20,brk:14,steer:.7,wb:1.22,grip:22},
  parts:[[B(.6,.1,.32),WH,[.05,.42,0]],[B(.75,.45,.34),'$',[-.4,.72,0]],[B(.6,.1,.3),DK,[-.35,.98,0]],[B(.12,.7,.38),'$',[.42,.8,0],[0,0,.25]],[B(.06,.5,.06),CH,[.55,1.2,0],[0,0,.25]],[B(.08,.08,.6),DK,[.5,1.42,0]],[B(.08,.12,.16),LMP,[.6,1.25,0]],[B(.3,.06,.16),'$',[.6,.55,0]]]},
 {n:'motorbike',wr:.3,ww:.1,len:2,wid:.7,bike:1,cols:['#d23b32','#2a2830','#2f7fd1'],wh:[[.68,0],[-.64,0]],seat:[-.25,.98,0],ride:1,P:{acc:14,top:30,brk:16,steer:.68,wb:1.32,grip:24},
  parts:[[B(1.1,.12,.14),DK,[0,.62,0],[0,0,-.15]],[B(.5,.3,.3),'$',[.25,.88,0]],[B(.7,.1,.28),DK,[-.3,.95,0]],[B(.5,.3,.26),'$',[-.3,.75,0]],[B(.06,.75,.18),CH,[.6,.72,0],[0,0,.3]],[B(.08,.08,.7),DK,[.48,1.18,0]],[B(.1,.14,.18),LMP,[.62,1.0,0]],[CY(.05,.05,.7,6),CH,[-.3,.45,.18],[0,0,PI2]]]},
 {n:'bicycle',wr:.33,ww:.05,len:1.7,wid:.6,bike:1,cols:['#2f7fd1','#e8372c','#3aa655'],wh:[[.52,0],[-.52,0]],seat:[-.25,.94,0],ride:1,P:{acc:3.5,top:9,brk:8,steer:.8,wb:1.04,grip:18},
  parts:[[B(.7,.05,.05),'$',[0,.85,0]],[B(.75,.05,.05),'$',[.12,.62,0],[0,0,.55]],[B(.05,.5,.05),'$',[-.25,.65,0]],[B(.5,.05,.05),'$',[-.27,.35,0]],[B(.04,.55,.04),CH,[.47,.6,0],[0,0,.25]],[B(.06,.06,.55),DK,[.4,1.0,0]],[B(.25,.06,.14),DK,[-.28,.92,0]],[B(.3,.2,.3),'#c9a46a',[.62,.95,0]]]},
 {n:'pedicab',wr:.3,ww:.06,len:1.8,wid:1.4,cols:['#e8372c','#2f7fd1'],wh:[[.55,-.35],[-.5,-.35],[-.2,.55]],seat:[-.2,.94,-.35],ride:1,pass:[[-.2,.6,.45]],P:{acc:3,top:7,brk:6,steer:.6,wb:1.05,grip:12},
  parts:[[B(.7,.05,.05),DK,[0,.85,-.35]],[B(.05,.5,.05),DK,[-.25,.65,-.35]],[B(.04,.55,.04),CH,[.5,.6,-.35],[0,0,.25]],[B(.06,.06,.55),DK,[.42,1.0,-.35]],[B(.25,.06,.14),DK,[-.25,.92,-.35]],
   [B(1.1,.5,.7),'$',[-.2,.6,.45]],[B(1.6,.05,1.3),'#3aa655',[-.2,1.8,.1]],[B(.05,1.0,.05),CH,[.45,1.3,.75]],[B(.05,1.0,.05),CH,[-.8,1.3,.75]]]},
 {n:'hatchback',wr:.3,ww:.2,len:3.7,wid:1.62,cols:['#e8372c','#f4f1ea','#3aa655','#2f7fd1'],wh:[[1.2,.72],[1.2,-.72],[-1.15,.72],[-1.15,-.72]],seat:[-.05,.75,-.35],P:{acc:11,top:38,brk:16,steer:.65,wb:2.35,grip:28},
  parts:[[B(3.7,.6,1.6),'$',[0,.65,0]],[B(2.0,.6,1.5),GL,[-.35,1.25,0]],[B(1.9,.08,1.52),'$',[-.4,1.58,0]],[B(.12,.22,1.62),CH,[1.86,.5,0]],[B(.12,.22,1.62),CH,[-1.86,.5,0]],...lights(1.86,.78,.55,-1.86)]},
 {n:'SUV',wr:.4,ww:.26,len:4.8,wid:1.95,cols:['#b9bcc4','#2a2830','#f4f1ea'],wh:[[1.45,.85],[1.45,-.85],[-1.35,.85],[-1.35,-.85]],seat:[.1,1.25,-.42],P:{acc:10,top:36,brk:14,steer:.55,wb:2.8,grip:22},
  parts:[[B(4.6,.85,1.9),'$',[0,.95,0]],[B(2.7,.75,1.8),GL,[-.45,1.75,0]],[B(2.7,.1,1.85),'$',[-.45,2.15,0]],[B(2.2,.06,.06),DK,[-.45,2.24,.75]],[B(2.2,.06,.06),DK,[-.45,2.24,-.75]],
   [B(.15,.25,1.95),DK,[2.35,.65,0]],[B(.15,.25,1.95),DK,[-2.35,.65,0]],[CY(.38,.38,.25,10),DK,[-2.42,1.15,0],[0,0,PI2]],...lights(2.31,1.1,.7,-2.31)]},
 {n:'shuttle',wr:.4,ww:.3,len:6.6,wid:2.1,cols:[WH],wh:[[2.0,.9],[2.0,-.9],[-1.8,.9],[-1.8,-.9]],seat:[2.5,1.5,-.5],pass:[[0,1.5,.5],[-1.5,1.5,-.5]],P:{acc:6,top:25,brk:10,steer:.5,wb:3.8,grip:16},
  parts:[[B(6.5,2.1,2.05),'$',[0,1.65,0]],[B(5.4,.65,2.07),GL,[-.4,2.05,0]],[B(.06,.9,1.9),GLS,[3.26,2.0,0]],[B(6.52,.2,2.07),'#2f7fd1',[0,1.2,0]],[B(1.4,.25,1.2),'#d9d4cc',[-.5,2.82,0]],[B(.15,.25,2.1),DK,[3.3,.75,0]],[B(.15,.25,2.1),DK,[-3.3,.75,0]],...lights(3.27,.95,.8,-3.27)]},
 {n:'golf cart',wr:.22,ww:.18,len:2.4,wid:1.2,cols:['#3aa655','#f4f1ea'],wh:[[.85,.5],[.85,-.5],[-.8,.5],[-.8,-.5]],seat:[-.05,.9,-.25],pass:[[-.05,.9,.25]],P:{acc:6,top:10,brk:10,steer:.75,wb:1.65,grip:18},
  parts:[[B(2.3,.25,1.15),WH,[0,.45,0]],[B(.5,.4,1.15),'$',[.95,.75,0]],[B(.6,.15,1.1),'#7a4a28',[-.15,.85,0]],[B(.12,.5,1.1),'#7a4a28',[-.45,1.1,0]],[B(.6,.15,1.1),'#7a4a28',[-.85,.85,0]],
   ...[[.6,.5],[.6,-.5],[-.95,.5],[-.95,-.5]].map(([x,z])=>[B(.05,1.1,.05),CH,[x,1.45,z]]),[B(2.0,.08,1.25),WH,[-.15,2.02,0]],[B(.04,.6,1.05),GLS,[.62,1.35,0]]]},
 {n:'box truck',wr:.42,ww:.3,len:5.8,wid:2.0,cols:['#f6d34a','#f4f1ea','#3aa655'],wh:[[1.9,.85],[1.9,-.85],[-1.7,.85],[-1.7,-.85]],seat:[2.0,1.25,-.45],P:{acc:5,top:24,brk:9,steer:.48,wb:3.6,grip:14},
  parts:[[B(1.5,1.4,1.85),WH,[2.0,1.45,0]],[B(.06,.6,1.7),GLS,[2.76,1.75,0]],[B(5.6,.3,1.3),DK,[0,.7,0]],[B(3.8,2.1,2.0),'$',[-.8,1.95,0]],[B(3.82,.3,2.02),'#e8372c',[-.8,1.4,0]],[B(.15,.25,1.9),DK,[2.8,.7,0]],...lights(2.76,1.0,.7,-2.72)]},
 {n:'ATV',wr:.3,ww:.25,len:1.9,wid:1.2,cols:['#f2832c','#3aa655','#e8372c'],wh:[[.6,.5],[.6,-.5],[-.6,.5],[-.6,-.5]],seat:[-.12,1.0,0],ride:1,P:{acc:13,top:22,brk:14,steer:.75,wb:1.2,grip:30},
  parts:[[B(1.3,.35,.8),'$',[0,.7,0]],[B(.5,.08,.9),DK,[.65,.95,0]],[B(.5,.08,.9),DK,[-.6,.95,0]],...[[.6,.5],[.6,-.5],[-.6,.5],[-.6,-.5]].map(([x,z])=>[B(.5,.08,.32),'$',[x,.68,z]]),
   [B(.6,.12,.35),DK,[-.15,.95,0]],[B(.06,.3,.06),DK,[.35,1.05,0]],[B(.08,.08,.7),DK,[.35,1.2,0]],[B(.06,.1,.12),LMP,[.72,.85,.2]],[B(.06,.1,.12),LMP,[.72,.85,-.2]]]},
 {n:'jeepney',wr:.4,ww:.3,len:6.4,wid:2.0,cols:['#2f7fd1','#e8372c','#3aa655'],wh:[[2.1,.85],[2.1,-.85],[-1.7,.85],[-1.7,-.85]],seat:[1.5,1.4,-.45],pass:[[-1,1.3,.5],[-.2,1.3,-.5]],P:{acc:6,top:22,brk:9,steer:.45,wb:3.8,grip:15},
  parts:[[B(1.4,.8,1.6),CH,[2.6,1.15,0]],[B(.08,.6,1.2),'#eeeeee',[3.32,1.1,0]],[B(4.6,1.1,1.95),'$',[-.4,1.3,0]],[B(4.62,.18,1.97),'#f6d34a',[-.4,1.05,0]],[B(4.4,.6,1.97),DK,[-.4,2.15,0]],
   [B(5.2,.12,2.05),'#e8372c',[-.25,2.5,0]],[B(.06,.7,1.6),GLS,[1.85,2.05,0]],[B(.3,.25,.05),CH,[3.2,1.7,0]],[B(.4,.08,1.2),DK,[-2.8,.6,0]],[B(.06,.15,.3),LMP,[3.33,1.3,.6]],[B(.06,.15,.3),LMP,[3.33,1.3,-.6]]]},
 {n:'4x4',wr:.47,ww:.36,len:4.3,wid:1.95,cols:['#3d6b3a','#c9b48a','#e8372c','#2a2830','#f4f1ea'],wh:[[1.38,.86],[1.38,-.86],[-1.32,.86],[-1.32,-.86]],seat:[-.2,1.42,-.42],P:{acc:11,top:30,brk:14,steer:.6,wb:2.7,grip:24},
  parts:[[B(4.1,.82,1.86),'$',[0,1.08,0]],[B(4.12,.1,1.88),DK,[0,.7,0]],[B(2.3,.74,1.8),GL,[-.5,1.86,0]],[B(2.36,.1,1.84),'$',[-.5,2.27,0]],[B(.06,.62,1.6),GLS,[.68,1.84,0],[0,0,-.12]],
   [B(2.0,.05,.06),DK,[-.5,2.38,.8]],[B(2.0,.05,.06),DK,[-.5,2.38,-.8]],...[-1.3,-.8,-.3,.2].map(x=>[B(.06,.05,1.66),DK,[x,2.41,0]]),[B(.9,.22,1.2),'#7a4a28',[-.6,2.53,0]],
   [CY(.44,.44,.28,12),DK,[-2.2,1.25,0],[0,0,PI2]],[CY(.22,.22,.3,8),CH,[-2.22,1.25,0],[0,0,PI2]],[B(.14,.46,1.5),CH,[2.14,.98,0]],[B(.1,.1,1.7),CH,[2.2,1.22,0]],
   [B(.14,1.0,.14),DK,[.75,1.75,.93]],[B(.24,.14,.18),DK,[.82,2.27,.93]],
   ...[[1.38,.98],[1.38,-.98],[-1.32,.98],[-1.32,-.98]].map(([x,z])=>[B(1.12,.12,.22),DK,[x,1.0,z]]),...lights(2.06,1.22,.68,-2.06)]},
 {n:'trail pickup',wr:.48,ww:.36,len:5.1,wid:2.0,cols:['#e8372c','#f4f1ea','#2a2830','#f2832c'],wh:[[1.6,.9],[1.6,-.9],[-1.55,.9],[-1.55,-.9]],seat:[.15,1.5,-.44],P:{acc:12,top:33,brk:14,steer:.58,wb:3.15,grip:25},
  parts:[[B(4.95,.72,1.98),'$',[0,1.15,0]],[B(4.97,.1,2.0),DK,[0,.82,0]],[B(1.5,.72,1.86),GL,[.25,1.87,0]],[B(1.55,.1,1.9),'$',[.25,2.28,0]],[B(.06,.6,1.7),GLS,[1.0,1.85,0],[0,0,-.18]],
   [B(1.95,.08,1.82),'#7a4a28',[-1.55,1.53,0]],[B(1.95,.3,.1),'$',[-1.55,1.66,.95]],[B(1.95,.3,.1),'$',[-1.55,1.66,-.95]],[B(.1,.3,1.98),'$',[-2.5,1.66,0]],
   [B(.08,.75,.08),CH,[-.65,1.98,.86]],[B(.08,.75,.08),CH,[-.65,1.98,-.86]],[B(.08,.08,1.8),CH,[-.65,2.35,0]],[B(.5,.08,.08),CH,[-.4,2.2,.86],[0,0,.5]],[B(.5,.08,.08),CH,[-.4,2.2,-.86],[0,0,.5]],
   [B(.2,.12,1.4),DK,[.3,2.4,0]],...[-.5,-.17,.17,.5].map(z=>[B(.05,.09,.26),LMP,[.41,2.4,z]]),[B(.14,.5,1.6),CH,[2.55,1.05,0]],[B(.1,.1,1.8),DK,[2.6,1.32,0]],
   ...[[1.6,1.02],[1.6,-1.02],[-1.55,1.02],[-1.55,-1.02]].map(([x,z])=>[B(1.15,.12,.22),DK,[x,1.04,z]]),...lights(2.48,1.28,.72,-2.48)]},
 /* a mountain bike, after a photo on White Beach: black front, white rear triangle, orange fork, fat knobbly tyres, flat bars */
 {n:'mountain bike',wr:.37,ww:.07,len:1.8,wid:.7,bike:1,cols:['#18181c','#18181c','#2a2a30'],wh:[[.56,0],[-.54,0]],seat:[-.27,.98,0],ride:1,P:{acc:4.2,top:11,brk:9,steer:.8,wb:1.1,grip:20},
  parts:[[B(.62,.06,.06),'$',[.02,.86,0],[0,0,-.12]],[B(.8,.07,.07),'$',[.12,.6,0],[0,0,.62]],[B(.06,.5,.06),'#f2f2ee',[-.24,.66,0],[0,0,.12]],[B(.5,.05,.05),'#f2f2ee',[-.32,.38,0]],
   [B(.05,.48,.05),'#f2f2ee',[-.38,.62,0],[0,0,-.75]],[B(.05,.52,.05),'#ff9a2e',[.5,.62,.05],[0,0,.3]],[B(.05,.52,.05),'#ff9a2e',[.5,.62,-.05],[0,0,.3]],[B(.06,.2,.06),DK,[.44,.98,0],[0,0,.25]],
   [B(.06,.06,.7),DK,[.42,1.08,0]],[B(.26,.05,.13),DK,[-.3,1.0,0]],[CY(.12,.12,.03,10),'#d9d6de',[.56,.37,.07],[PI2,0,0]],[CY(.1,.1,.03,10),'#3a3a40',[-.06,.32,.05],[PI2,0,0]],[B(.08,.2,.08),'#1d2a3a',[.08,.7,.05],[0,0,.62]]]},
 /* an e-bike, the island's commonest rental: step-through frame, battery on the down tube, hub motor, basket and rack */
 {n:'e-bike',wr:.3,ww:.09,len:1.75,wid:.65,bike:1,kerb:1,cols:['#f4f1ea','#6fc2b8','#18181c','#e0489a'],wh:[[.55,0],[-.55,0]],seat:[-.27,.97,0],ride:1,P:{acc:5.5,top:12,brk:10,steer:.78,wb:1.1,grip:19},
  parts:[[B(.66,.13,.11),DK,[.1,.52,0],[0,0,.5]],[B(.5,.06,.06),'$',[.02,.72,0],[0,0,.25]],[B(.06,.52,.06),'$',[-.25,.62,0],[0,0,.12]],[B(.5,.05,.05),'$',[-.3,.32,0]],
   [B(.05,.5,.05),'$',[-.42,.52,0],[0,0,-.6]],[B(.05,.56,.05),CH,[.5,.6,0],[0,0,.25]],[B(.06,.2,.06),DK,[.45,.94,0],[0,0,.25]],[B(.06,.06,.6),DK,[.42,1.04,0]],
   [B(.28,.07,.15),DK,[-.28,.94,0]],[B(.4,.04,.22),DK,[-.52,.72,0]],[B(.28,.22,.32),'#3a3a40',[.62,.96,0]],[B(.06,.08,.12),LMP,[.6,.8,0]],[B(.04,.06,.12),TL,[-.73,.72,0]],
   [CY(.1,.1,.1,8),DK,[-.55,.3,0],[PI2,0,0]],[B(.42,.03,.05),'$',[.55,.62,.06],[0,0,.25]]]},
 ]})();
VT.forEach(T=>{T.ride=T.ride||0;T.P.wr=T.wr;T.P.len=T.len;T.P.wid=T.wid;T.P.bike=!!T.bike;T.rideH=T.wr+.288});
//@@ 1660 seatedGroup, _vgeo, vehCi, vehGeo, ORIG_CAR, car.type, car.ci, car.P, _cgeo, CARMAT, carGeo
function seatedGroup(look,seat,ride){const M=personModel(look),g=new THREE.Group(),sc=ride?.92:.85;g.add(M.g);M.g.rotation.y=Math.PI/2;M.g.scale.setScalar(sc);M.g.position.set(seat[0],seat[1]-.92*sc,seat[2]);
 if(ride){M.legs.forEach((l,i)=>{l.rotation.x=-.95;l.rotation.z=(i?-1:1)*.18});M.arms.forEach(a=>a.rotation.x=-1.05)}else{M.legs.forEach(l=>l.rotation.x=-Math.PI/2);M.arms.forEach(a=>a.rotation.x=-1.2)}
 return {g,M}}
const _vgeo=new Map();
/* trikeCols: a type with cw picks its colour by those weights */
function vehCi(ti,r,n){const W=VT[ti]&&VT[ti].cw;if(!W)return Math.floor(r*n);let a=r*W.reduce((p,q)=>p+q,0);for(let i=0;i<W.length;i++){a-=W[i];if(a<0)return i}return W.length-1}
function vehGeo(ti,ci,driver,pass){const key=ti+'|'+ci+'|'+driver+'|'+pass;if(_vgeo.has(key))return _vgeo.get(key);const T=VT[ti],col=T.cols[ci%T.cols.length];
 const parts=T.parts.map(p=>p[1]==='$'?[p[0],col,...p.slice(2)]:p);
 for(const [f,s] of T.wh){parts.push([CY(T.wr,T.wr,T.ww,10),'#2a2830',[f,T.wr,s],[Math.PI/2,0,0]],[CY(T.wr*.5,T.wr*.5,T.ww+.02,8),'#d9d6de',[f,T.wr,s],[Math.PI/2,0,0]])}
 const list=[kit(parts)];
 if(driver!=null)list.push(mergeGroup(seatedGroup(regLook(driver),T.seat,T.ride).g));
 if(pass&&T.pass)T.pass.forEach((q,i)=>list.push(mergeGroup(seatedGroup(regLook(driver+2+i),q,0).g)));
 const g=concatGeo(list);_vgeo.set(key,g);return g}
// the player's vehicle: swap the model and handling on the shared physics object
const ORIG_CAR={kids:[...car.body.children],wheels:[...car.wheels]};
car.type=0;car.ci=0;car.P=VT[0].P;
{const d=new THREE.Mesh(mergeGroup(seatedGroup(PLAYER_LOOK,[-.1,.98-VT[0].rideH,-.45],0).g),kitMat);d.visible=false;car.body.add(d);ORIG_CAR.kids.push(d);car.driver=d}
const _cgeo=new Map(),CARMAT={dark:toon({color:'#2a2830'}),chrome:toon({color:'#e4e2e8'})};
function carGeo(ti,ci){const T=VT[ti],k=ti+'|'+(ci%T.cols.length);let G=_cgeo.get(k);if(G)return G;
 const col=T.cols[ci%T.cols.length],body=kit(T.parts.map(p=>p[1]==='$'?[p[0],col,...p.slice(2)]:p));body.translate(0,-T.rideH,0);
 const wg=new THREE.CylinderGeometry(T.wr,T.wr,T.ww,12);
 G={body,bodyE:new THREE.EdgesGeometry(body,35),drv:mergeGroup(seatedGroup(PLAYER_LOOK,[T.seat[0],T.seat[1]-T.rideH,T.seat[2]],T.ride).g),
  wg,wE:new THREE.EdgesGeometry(wg,30),hg:new THREE.CylinderGeometry(T.wr*.5,T.wr*.5,T.ww+.02,8)};_cgeo.set(k,G);return G}
//@@ 1680 cutTop, TRIKE_CUT, setCarType
/* the tricycle you ride has its roof taken off, so you can see Shannon and Tox sitting in it */
function cutTop(geo,y){const a=geo.attributes.position.array,keep=[];const at={};for(const k in geo.attributes)at[k]={src:geo.attributes[k],out:[]};
 const n=geo.index?geo.index.count:a.length/3,ix=i=>geo.index?geo.index.array[i]:i,step=geo.isLine?2:3;
 for(let t=0;t<n;t+=step){let hi=true;for(let j=0;j<step;j++)if(a[ix(t+j)*3+1]<=y){hi=false;break}if(hi)continue;for(let j=0;j<step;j++){const v=ix(t+j);for(const k in at){const S=at[k].src,sz=S.itemSize;for(let q=0;q<sz;q++)at[k].out.push(S.array[v*sz+q])}}}
 const g=new THREE.BufferGeometry();for(const k in at)g.setAttribute(k,new THREE.Float32BufferAttribute(at[k].out,at[k].src.itemSize));return g}
const TRIKE_CUT={1:1.2,2:1.25};
function setCarType(ti,ci){const T=VT[ti];car.type=ti;car.ci=ci;car.P=T.P;car.P=l1P(car.P);car.trike=!!TRIKE_CUT[ti];
 // models come ready-built from carGeo (one per type and colour, kept), so swapping cars builds nothing and frees nothing
 for(const w of car.wheels)car.root.remove(w);car.wheels=[];while(car.body.children.length)car.body.remove(car.body.children[0]);
 const G=carGeo(ti,ci);if(TRIKE_CUT[ti]&&!G.bodyOpen){try{G.bodyOpen=cutTop(G.body,TRIKE_CUT[ti]);const e=G.bodyE;e.isLine=true;G.bodyEOpen=cutTop(e,TRIKE_CUT[ti]);delete e.isLine}catch(err){console.warn('open top',err)}}
 const m=new THREE.Mesh(G.bodyOpen||G.body,kitMat);m.castShadow=true;m.add(new THREE.LineSegments(G.bodyEOpen||G.bodyE,lineMat));car.body.add(m);
 const d=new THREE.Mesh(G.drv,kitMat);d.castShadow=true;car.body.add(d);car.driver=d;
 for(const [f,s] of T.wh){const w=new THREE.Group(),t=new THREE.Mesh(G.wg,CARMAT.dark),h=new THREE.Mesh(G.hg,CARMAT.chrome);t.rotation.x=h.rotation.x=Math.PI/2;t.castShadow=true;t.add(new THREE.LineSegments(G.wE,lineMat));w.add(t,h);w.userData={f,s,spin:0};car.root.add(w);car.wheels.push(w)}
}
