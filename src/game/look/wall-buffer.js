// Saves memory: packs the island's walls small as they are made, and lets go of the game's own copy of big shapes and pictures once the graphics chip has them.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0085 WallBuf, MEMO
/* 2.34. iOS closes a web page that uses too much memory, and Safari then loads it again: to the player the game "crashes and restarts".
   The walls used to be collected in ordinary lists (260 MB, never let go), copied into 112 MB of numbers and copied again to the
   graphics chip. WallBuf writes each corner once, straight into small numbers: place 12 bytes, facing 4, colour + style 4, picture 8,
   and two triangles that share corners (most walls are flat pairs) share them here too. */
class WallBuf{
 constructor(cap){this.cap=cap||65536;this.n=0;this.k=0;this.m=0;this.P=new Float32Array(this.cap*3);this.N=new Int8Array(this.cap*4);this.C=new Uint8Array(this.cap*4);this.U=new Float32Array(this.cap*2);this.I=new Uint32Array(this.cap*2);
  this.T=new Float32Array(15);this.Q=new Uint8Array(12);this.L=[0,0,0]}
 grow(a,n){const b=new a.constructor(n);b.set(a);return b}
 /* one corner; every third one finishes a triangle */
 add(x,y,z,r,g,b,u,v,st){const T=this.T,Q=this.Q,k=this.k,o=k*5,q=k*4,B=c=>c<=0?0:c>=1?255:Math.round(c*255);T[o]=x;T[o+1]=y;T[o+2]=z;T[o+3]=u;T[o+4]=v;Q[q]=B(r);Q[q+1]=B(g);Q[q+2]=B(b);Q[q+3]=Math.max(0,Math.min(255,Math.round(st*16)));
  if(k<2){this.k++;return}this.k=0;
  const ax=T[5]-T[0],ay=T[6]-T[1],az=T[7]-T[2],bx=T[10]-T[0],by=T[11]-T[1],bz=T[12]-T[2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const l=127/(Math.hypot(nx,ny,nz)||1);nx=Math.round(nx*l);ny=Math.round(ny*l);nz=Math.round(nz*l);
  if(this.n+3>this.cap){this.cap=Math.ceil(this.cap*1.5);this.P=this.grow(this.P,this.cap*3);this.N=this.grow(this.N,this.cap*4);this.C=this.grow(this.C,this.cap*4);this.U=this.grow(this.U,this.cap*2)}
  if(this.m+3>this.I.length)this.I=this.grow(this.I,Math.ceil(this.I.length*1.5));
  const {P,N,C,U,I,L}=this,a=L[0],e=L[1],f=L[2],had=this.m>0;
  for(let i=0;i<3;i++){const o=i*5,q=i*4;let id=-1;
   if(had)for(let h=0;h<3;h++){const w=h===0?a:h===1?e:f,p=w*3,c=w*4;if(P[p]===T[o]&&P[p+1]===T[o+1]&&P[p+2]===T[o+2]&&N[c]===nx&&N[c+1]===ny&&N[c+2]===nz&&U[w*2]===T[o+3]&&U[w*2+1]===T[o+4]&&C[c]===Q[q]&&C[c+1]===Q[q+1]&&C[c+2]===Q[q+2]&&C[c+3]===Q[q+3]){id=w;break}}
   if(id<0){id=this.n++;const p=id*3,c=id*4;P[p]=T[o];P[p+1]=T[o+1];P[p+2]=T[o+2];N[c]=nx;N[c+1]=ny;N[c+2]=nz;C[c]=Q[q];C[c+1]=Q[q+1];C[c+2]=Q[q+2];C[c+3]=Q[q+3];U[id*2]=T[o+3];U[id*2+1]=T[o+4]}
   L[i]=id;I[this.m++]=id}}
 tris(){return this.m/3}
 /* the finished shape. aSt comes out times 16: the wall shader divides it again */
 geo(){const n=this.n,g=new THREE.BufferGeometry(),cut=(a,l)=>a.length>l*1.02?a.slice(0,l):a.subarray(0,l),ib=new THREE.InterleavedBuffer(cut(this.C,n*4),4);
  this.C=null;g.setAttribute('position',new THREE.BufferAttribute(cut(this.P,n*3),3));this.P=null;g.setAttribute('normal',new THREE.BufferAttribute(cut(this.N,n*4),4,true));this.N=null;
  g.setAttribute('color',new THREE.InterleavedBufferAttribute(ib,3,0,true));g.setAttribute('aSt',new THREE.InterleavedBufferAttribute(ib,1,3,false));g.setAttribute('uv',new THREE.BufferAttribute(cut(this.U,n*2),2));this.U=null;
  g.setIndex(new THREE.BufferAttribute(cut(this.I,this.m),1));this.I=null;return g}
 /* the same from finished lists (D'Mall, the garden walls) */
 static from(P,C,U,S){const n=P.length/3,w=new WallBuf(n);for(let i=0;i<n;i++)w.add(P[3*i],P[3*i+1],P[3*i+2],C[3*i],C[3*i+1],C[3*i+2],U[2*i],U[2*i+1],S[i]);return w.geo()}
}
/* what can be let go after it has been handed to the graphics chip. Only for things that never change shape and that nothing measures later */
const MEMO={L:[],freed:0,
 /* numbers of a mesh that stands still: once it has been drawn the graphics chip has them, and the next tidy() frees them.
    (Asking three.js to tell when they are handed over is not enough: the first drawing can happen before this is called.) */
 keep(m){const g=m.geometry,q=[...Object.values(g.attributes),g.index].map(a=>a&&(a.isInterleavedBufferAttribute?a.data:a)).filter(a=>a&&a.array&&a.array.byteLength>=2048);
  for(const a of q)if(!a._memo){a._memo=1;this.L.push(a)}
  const was=m.onAfterRender;m.onAfterRender=function(){for(const a of q)a._up=1;m.onAfterRender=was;return was.apply(this,arguments)}},
 tidy(){this.L=this.L.filter(q=>{if(!q._up)return true;this.freed+=q.array.byteLength;q.array=new q.array.constructor(0);return false});return this.L.length},
 /* a picture drawn once: its canvas is emptied as soon as the graphics chip has it */
 pic(t){t.onUpdate=q=>{const c=q.image;q.onUpdate=null;if(!c||!c.width)return;this.freed+=c.width*c.height*4;q.image={width:c.width,height:c.height};if(c.getContext)c.width=c.height=1};return t},
 /* called once a second. The shops along the beach still trim the walls behind their signs just after the start, so wait for those */
 step(){if(this.L.length&&ISL.ready&&STARTED&&(this.t=(this.t||0)+1)>4&&(typeof WATS==='undefined'||WATS.built||this.t>40))this.tidy()},
 /* hand a picture over now, not at the first time it is seen, so the copy can go straight away */
 now(t){this.pic(t);try{R.initTexture(t)}catch(e){}return t}};
setInterval(()=>MEMO.step(),1000);
