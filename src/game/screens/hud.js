// Messages, cash and Heat, and the small readouts while you play.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0570 toast, tipStack, tip timer
function toast(msg,sec){const el=document.getElementById('toast');if(!el)return;el.textContent=msg;el.style.opacity=1;CRIME.toastT=sec||2.5;tipStack()}
function tipStack(){const h=document.getElementById('hint'),de=document.documentElement;if(!h)return;const on=+h.style.opacity>0&&h.textContent.trim();de.classList.toggle('tipBoth',!!on);const fa=document.getElementById('fate');de.classList.toggle('fateOn',!!(fa&&!fa.hidden));const bm=document.getElementById('bigmap');de.classList.toggle('mapOn',!!(bm&&!bm.hidden));if(on)de.style.setProperty('--hintH',h.offsetHeight+'px')}
setInterval(tipStack,250);
//@@ 0600 drawCrimeHud
function drawCrimeHud(dt){GAME.tick(dt);
 const cEl=document.getElementById('cash'),hEl=document.getElementById('heat');if(!cEl)return;
 const d=CRIME.cash-CRIME.shown;if(d){CRIME.shown+=Math.sign(d)*Math.max(1,Math.min(Math.abs(d),Math.ceil(Math.abs(d)*dt*6)))}
 {const sn=Math.round(CRIME.shown);if(sn!==CRIME._sn){CRIME._sn=sn;cEl.textContent='₱'+sn.toLocaleString()}}cEl.className=d>0?'up':d<0?'down':'';
 if(CRIME.pipT>0)CRIME.pipT-=dt;
 const on=CRIME.heat,fl=(t*4|0)%2,blink=on&&!CRIME.seen&&(t*2.2|0)%2;
 for(let i=0;i<5;i++){const p=hEl.children[i+1];p.className=i<on?(blink?'dim':CRIME.seen||CRIME.pipT>0?(fl^(i%2)?'r':'b'):'r'):''}
 hEl.classList.toggle('hot',on>0);
 const box=document.getElementById('pops');if(!box)return;
 while(box.children.length<6){const s=document.createElement('b');box.appendChild(s)}
 const cm=curCam(),W=FRW,H=FRH;
 for(let i=0;i<6;i++){const el=box.children[i],q=CRIME.pops[i];if(!q){el.style.display='none';continue}
  q.t+=dt;if(q.t>1.6){CRIME.pops.splice(i,1);i--;continue}
  _v.set(q.x,heightAt(q.x,q.z)+2.4+q.t*1.3,q.z).project(cm);if(_v.z>1){el.style.display='none';continue}
  el.style.display='block';el.textContent=q.txt;el.style.color=q.col;el.style.opacity=Math.min(1,(1.6-q.t)*2.5).toFixed(2);
  el.style.transform=`translate(${Math.round((_v.x+1)/2*W)}px,${Math.round((1-_v.y)/2*H)}px) translate(-50%,-50%)`}
}
//@@ 1310 starthud
/* starthud: no advice line during the opening fly-down; the weapon name and icon only show when you hold a weapon (unarmed: just the health bar) */
setInterval(()=>{try{const fly=typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<INTRO.dur,/* INTRO.t stops just past dur, so no grace period */h=document.getElementById('hint');if(h)h.style.visibility=fly?'hidden':'';
 const un=typeof FIGHT==='undefined'||!FIGHT.w;for(const id of ['wIcon','wName']){const e=document.getElementById(id);if(e)e.style.display=un?'none':''}}catch(e){}},150);
//@@ 2050 X / Z readout
/* where am I: a small X / Z readout under the mini-map, so a screenshot says exactly where on the island it was taken */
setInterval(()=>{try{const m=document.getElementById('mmap');if(!m||!ISL.ready||document.getElementById('load')||document.getElementById('busy'))return;   /* not over the loading screens */
 let e=document.getElementById('xyz');if(!e){e=document.createElement('div');e.id='xyz';e.innerHTML='<span></span><b id="fpsM" title="Tap to test"></b>';(m.parentElement||document.body).appendChild(e);
  /* 2.22: the frame meter's line; a tap on it runs the frame test. The tap stops here, so it never walks or steers */
  const fm=e.lastChild;for(const ev of['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click','contextmenu'])fm.addEventListener(ev,q=>{q.stopPropagation();if(ev==='pointerdown')FMETER.test()})}
 const r=m.getBoundingClientRect(),pr=(e.offsetParent||document.body).getBoundingClientRect(),vis=r.width>0&&getComputedStyle(m).display!=='none';e.style.display=vis?'block':'none';if(!vis)return;
 const [x,z]=mapSelf();let dg='';try{const W=typeof window!=='undefined'?window:{},L=(typeof STORY!=='undefined'&&STORY.on)?'L1 '+STORY.st:(typeof LV2!=='undefined'&&LV2.on)?'L2 '+LV2.st:'free';
  dg=L+' lk'+(typeof STORY!=='undefined'&&STORY.lock?1:0)+' dn'+(FIGHT.downT>0?Math.round(FIGHT.downT):0)+' '+(MOB.ctx||'-')+' st'+(MOB.stick?1:0)+' p'+(pad.x||pad.y?1:0)+' v'+(player.visible?1:0)+(car.driving?' car':'')+(MODE?' '+MODE.name:'')+(CRIME.state?' '+CRIME.state:'')+(typeof SVC!=='undefined'&&SVC.hold?' hold':'')+(typeof TAPGO!=='undefined'&&TAPGO.g?' tap':'')+(typeof DLG!=='undefined'&&DLG.el?' dlg':'')}catch(_){}
 /* a small debug line under the position: which level and step, and what is holding the controls */
 {const fm=e.lastChild,tx=FMETER.text();if(fm.textContent!==tx)fm.textContent=tx;fm.style.color=FMETER.col()}
 e.firstChild.innerHTML='X '+Math.round(x)+' · Z '+Math.round(z)+(dg?'<br><small style="font:700 9px/1.3 ui-monospace,Menlo,monospace;opacity:.85">'+dg+'</small>':'');e.style.textAlign='center';e.style.left=(r.left-pr.left+r.width/2)+'px';e.style.top=(r.bottom-pr.top+5)+'px';
 /* the speed sits right under the X / Z readout */const sp=document.getElementById('speed');if(sp&&!sp.hidden){const er=e.getBoundingClientRect(),sr=(sp.offsetParent||document.body).getBoundingClientRect(),st=sp.style;st.setProperty('left',(er.left+er.width/2-sr.left)+'px','important');st.setProperty('top',(er.bottom-sr.top+4)+'px','important');st.setProperty('right','auto','important');st.setProperty('bottom','auto','important');st.setProperty('transform','translateX(-50%)','important')}}catch(_){}},200);
