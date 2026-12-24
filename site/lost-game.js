/* 404 game, "Debris": the error breaks apart. Ink on orange.
   Bone only for what you clear. Nothing moves until the visitor starts it. */
(function(){
const cv=document.querySelector('canvas.debris');if(!cv)return;
const R=getComputedStyle(document.documentElement),tok=(n,f)=>R.getPropertyValue(n).trim()||f;
const INK=tok('--k','black'),RES=tok('--bone','white');
const MONO='500 11px "IBM Plex Mono",ui-monospace,monospace';
const ctx=cv.getContext('2d'),keys={};let W=0,H=0,pat,raf=0,last=0,running=false,visible=true,S={state:'idle'};

function hatch(){const c=document.createElement('canvas');c.width=c.height=7;const x=c.getContext('2d');x.strokeStyle=INK;x.lineWidth=1;x.beginPath();x.moveTo(-1,8);x.lineTo(8,-1);x.stroke();return ctx.createPattern(c,'repeat')}
function lab(t,x,y,al){ctx.font=MONO;ctx.fillStyle=INK;ctx.textAlign=al||'left';ctx.textBaseline='middle';if('letterSpacing' in ctx)ctx.letterSpacing='0.66px';ctx.fillText(t.toUpperCase(),x,y);if('letterSpacing' in ctx)ctx.letterSpacing='0px'}
const small=r=>r.r<Math.min(W*(W<700?.15:.12),H*.22)*.4;
const best=()=>+(localStorage.getItem('lost-debris')||0);
const ui=document.querySelector('.gstart'),uq=ui&&ui.querySelector('.gq'),ub=ui&&ui.querySelector('button'),uh=ui&&ui.querySelector('.ghint');
const P=()=>Math.min(64,Math.max(20,innerWidth*.04));
function showUI(){if(!ui)return;const fine=matchMedia('(pointer:fine)').matches,b=best();
  if(S.state==='won'){uq.innerHTML=`Vanquished<br>in ${Math.round(S.t/60)} seconds`;ub.textContent='Again'}else{uq.innerHTML='Vanquish<br>the 404';ub.textContent='Start'}
  uh.textContent=(fine?'Arrows to fly. Space to fire.':'Tap where you want to fire.')+(b?` Best ${b} s.`:'');ui.hidden=S.state==='play'}

/* each size has its own ink pattern, so a digit changes as it breaks: fine dots, bolder dots, then hatch.
   The outline is one outer line (the font's 4 is drawn from overlapping parts). Cached per glyph and size. */
const sprites=new Map();let DPR=1;
function sprite(g,r){const big=Math.min(W*(W<700?.15:.12),H*.22),lv=r<big*.4?2:r<big*.8?1:0,k=g+'|'+Math.round(r);if(sprites.has(k))return sprites.get(k);
  const S=Math.ceil(r*2.6),mk=()=>{const c=document.createElement('canvas');c.width=c.height=Math.ceil(S*DPR);const o=c.getContext('2d');o.scale(DPR,DPR);o.translate(S/2,S/2);
    o.font=`700 ${Math.round(r*2)}px "Inter Tight",Inter,sans-serif`;o.textAlign='center';o.textBaseline='alphabetic';o.lineJoin='miter';o.miterLimit=3;o.lineWidth=3;o.fillStyle=o.strokeStyle=INK;return [c,o]};
  const [f,a]=mk();a.fillText(g,0,r*.72);a.globalCompositeOperation='source-in';
  if(lv===2){a.fillStyle=pat;a.fillRect(-S,-S,S*2,S*2)}
  else{const gap=lv?6:3.5,d0=lv?2.1:1.05,n=Math.ceil(S*S*1.6/(gap*gap*3.1416));a.beginPath();for(let i=0;i<n;i++){const d=gap*Math.sqrt(i),t=i*2.39996,x=Math.cos(t)*d,y=Math.sin(t)*d;a.moveTo(x+d0,y);a.arc(x,y,d0,0,6.283)}a.fill()}
  const [c,o]=mk();o.strokeText(g,0,r*.72);o.globalCompositeOperation='destination-out';o.fillText(g,0,r*.72);o.globalCompositeOperation='source-over';o.drawImage(f,-S/2,-S/2,S,S);
  const v={c,S};sprites.set(k,v);return v}
function size(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0);pat=hatch();DPR=d;sprites.clear()}
function reset(state){
  const s=Math.min(W,H);S={state,ship:{x:W/2,y:H*.84,a:-Math.PI/2,vx:0,vy:0,inv:60},shots:[],rocks:[],dots:[],cleared:0,knocks:0,t:0,cool:0};
  const rr=Math.min(W*(W<700?.15:.12),H*.22);'404'.split('').forEach((g,i)=>S.rocks.push({g,x:W/2+(i-1)*Math.min(W*.27,rr*2.6),y:H*.28,vx:(i-1)*.35+.12,vy:i===1?.28:-.18,r:rr,rot:0,vr:(i-1)*.003}));
  S.total=S.rocks.length*7;
}
function fire(){const sh=S.ship;S.shots.push({x:sh.x+Math.cos(sh.a)*13,y:sh.y+Math.sin(sh.a)*13,vx:Math.cos(sh.a)*9+sh.vx,vy:Math.sin(sh.a)*9+sh.vy,l:Math.ceil(Math.max(W,H)/9)});S.cool=8}
function split(r){S.cleared++;
  if(!small(r))for(let k=0;k<2;k++){const a=Math.random()*6.283;S.rocks.push({g:r.g,x:r.x,y:r.y,vx:r.vx+Math.cos(a)*1.1,vy:r.vy+Math.sin(a)*1.1,r:r.r*.56,rot:r.rot,vr:(Math.random()-.5)*.03})}
  else for(let k=0;k<12;k++){const a=Math.random()*6.283,v=.8+Math.random()*2.2;S.dots.push({x:r.x,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:45+Math.random()*35})}
}
function step(){
  const sh=S.ship,wrap=(v,m)=>(v+m)%m;S.t++;
  if(keys.ArrowLeft||keys.a)sh.a-=.075;if(keys.ArrowRight||keys.d)sh.a+=.075;
  if(keys.ArrowUp||keys.w){sh.vx+=Math.cos(sh.a)*.13;sh.vy+=Math.sin(sh.a)*.13}
  if(S.aim){const t=Math.atan2(S.aim.y-sh.y,S.aim.x-sh.x),d=((t-sh.a)%6.283+9.425)%6.283-3.1416;sh.a+=Math.max(-.14,Math.min(.14,d));if(Math.abs(d)<.12&&S.cool<=0){fire();S.aim=null}}
  if(keys[' ']&&S.cool<=0)fire();S.cool--;
  sh.vx*=.985;sh.vy*=.985;sh.x=wrap(sh.x+sh.vx,W);sh.y=wrap(sh.y+sh.vy,H);if(sh.inv>0)sh.inv--;
  S.shots=S.shots.filter(b=>{b.x=wrap(b.x+b.vx,W);b.y=wrap(b.y+b.vy,H);return --b.l>0});
  for(const r of S.rocks){r.x=wrap(r.x+r.vx,W);r.y=wrap(r.y+r.vy,H);r.rot+=r.vr}
  for(const b of S.shots)for(const r of S.rocks)if(!r.dead&&Math.hypot(b.x-r.x,b.y-r.y)<r.r*.7){r.dead=1;b.l=0;split(r);break}
  S.shots=S.shots.filter(b=>b.l>0);S.rocks=S.rocks.filter(r=>!r.dead);
  for(const r of S.rocks)if(sh.inv<=0&&Math.hypot(sh.x-r.x,sh.y-r.y)<r.r*.6+7){S.knocks++;Object.assign(sh,{x:W/2,y:H*.84,vx:0,vy:0,inv:90})}
  S.dots=S.dots.filter(d=>{d.x+=d.vx;d.y+=d.vy;d.vx*=.965;d.vy*=.965;return --d.l>0});
  if(!S.rocks.length&&!S.dots.length){S.state='won';const sec=Math.round(S.t/60);if(!best()||sec<best())localStorage.setItem('lost-debris',sec)}
}
function draw(){
  ctx.clearRect(0,0,W,H);
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  for(const r of S.rocks){ctx.save();ctx.translate(r.x,r.y);ctx.rotate(r.rot);const sp=sprite(r.g,r.r);ctx.drawImage(sp.c,-sp.S/2,-sp.S/2,sp.S,sp.S);ctx.restore()}
  ctx.fillStyle=INK;for(const b of S.shots)ctx.fillRect(b.x-1.5,b.y-1.5,3,3);
  ctx.fillStyle=RES;for(const d of S.dots){ctx.beginPath();ctx.arc(d.x,d.y,2.5,0,6.283);ctx.fill()}
  const sh=S.ship;if(!(sh.inv>0&&(S.t>>3)&1)){ctx.save();ctx.translate(sh.x,sh.y);ctx.rotate(sh.a);ctx.strokeStyle=INK;ctx.lineWidth=1.5;ctx.lineJoin='miter';
    ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-9,-8);ctx.lineTo(-5,0);ctx.lineTo(-9,8);ctx.closePath();ctx.stroke();
    if((keys.ArrowUp||keys.w)&&S.state==='play'){ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(-16,0);ctx.stroke()}ctx.restore()}
  lab(`Cleared ${S.cleared} of ${S.total}`,W-P(),H-46,'right');lab(`Knocks ${S.knocks}`,W-P(),H-28,'right');
}
function loop(t){raf=0;if(!running||!visible)return;const n=last?Math.min(3,Math.max(1,Math.round((t-last)/16.67))):1;last=t;
  for(let i=0;i<n&&S.state==='play';i++)step();draw();if(S.state==='play')raf=requestAnimationFrame(loop);else{running=false;showUI();ub&&ub.focus({preventScroll:true})}}
function go(){if(!running){last=0;running=true;raf=requestAnimationFrame(loop)}}
function start(){if(S.state!=='play')reset('play');showUI();cv.focus({preventScroll:true,focusVisible:false});go()}
ub&&ub.addEventListener('click',start);
const KEYS=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','a','d','w'];
const nav=document.querySelector('.nav'),navh=()=>document.documentElement.style.setProperty('--navh',(nav?nav.getBoundingClientRect().bottom+scrollY:0)+'px');navh();addEventListener('resize',navh);
/* the game is the page, so keys work unless focus is on a link or button */
document.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('a,button,input,textarea,select'))return;if(!KEYS.includes(e.key))return;e.preventDefault();keys[e.key]=true;if(e.key===' '&&S.state!=='play')start()});
document.addEventListener('keyup',e=>{keys[e.key]=false});
cv.addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
cv.addEventListener('pointerdown',e=>{cv.focus({preventScroll:true,focusVisible:false});if(S.state!=='play')return;const r=cv.getBoundingClientRect();S.aim={x:e.clientX-r.left,y:e.clientY-r.top}});
const wake=()=>{if(visible&&running&&!raf){last=0;raf=requestAnimationFrame(loop)}};
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;wake()});
new IntersectionObserver(es=>{visible=es[0].isIntersecting&&!document.hidden;wake()}).observe(cv);
let w0=0,h0=0;new ResizeObserver(()=>{const b=cv.getBoundingClientRect();if(Math.abs(b.width-w0)<1&&Math.abs(b.height-h0)<1)return;w0=b.width;h0=b.height;size();if(S.state!=='play')reset(S.state==='won'?'won':'idle');draw()}).observe(cv);
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{size();reset('idle');draw();showUI()});
})();
