const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* videos play only in view */
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&!RM&&!e.target.dataset.off?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.3});$$('video').forEach(v=>io.observe(v));
/* every looping clip can be paused (WCAG 2.2.2), and stays paused until asked. With reduced motion it starts paused. */
$$('video').forEach(v=>{const b=document.createElement('button'),n=v.getAttribute('aria-label')||'video';b.type='button';b.className='vp';
  const say=()=>{const p=v.paused&&(v.dataset.off||RM);b.setAttribute('aria-label',(p?'Play: ':'Pause: ')+n);b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="'+(p?'M8 5V19L19 12Z':'M8 5V19M16 5V19')+'"/></svg>'};
  b.onclick=()=>{if(v.paused){delete v.dataset.off;v.play().catch(()=>{})}else{v.dataset.off=1;v.pause()}say()};
  v.addEventListener('play',say);v.addEventListener('pause',say);v.parentNode.classList.add('vh');v.after(b);say()});
/* photographs */
const d=$('dialog');if(d){const di=$('img',d);$$('.wall button').forEach(b=>b.onclick=()=>{const s=$('img',b);di.src=s.src;di.alt=s.alt;d.showModal()});d.onclick=()=>d.close()}

/* music clips: silent until asked, only one with sound at a time */
$$('.snd button:not(.vp)').forEach(b=>{
  const v=b.parentNode.querySelector('video'),name=b.getAttribute('aria-label').replace('Sound on: ','');let first=true;
  const sync=()=>{const t=v.muted?'Sound on':'Mute';b.innerHTML='<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M4 9H8L13 5V19L8 15H4Z"/>'+(v.muted?'<path d="M16 9V15M19 7V17"/>':'<path d="M16 9L21 15M21 9L16 15"/>')+'</svg>'+t;b.setAttribute('aria-label',t+': '+name);b.classList.toggle('live',!v.muted)};
  b.removeAttribute('aria-pressed');
  b.addEventListener('click',()=>{
    if(!v.muted){v.muted=true;if(RM)v.pause();return}
    $$('.snd video').forEach(o=>{if(o!==v&&!o.muted){o.muted=true;if(RM)o.pause()}});
    if(first){v.currentTime=0;first=false}
    delete v.dataset.off;v.muted=false;v.play().catch(()=>{});
  });
  v.addEventListener('volumechange',sync);sync();
});

/* the menu leaves on the way down and comes back on the way up */
{const n=$('.nav'),de=document.documentElement;let last=scrollY;
  addEventListener('scroll',()=>{const y=Math.max(0,scrollY),d=y-last;if(y<120)de.classList.remove('up');else if(Math.abs(d)<6)return;else de.classList.toggle('up',d>0&&!n.contains(document.activeElement));last=y},{passive:true});
  n.addEventListener('focusin',()=>de.classList.remove('up'))}

/* section label: name the subsection in view */
const bars=$$('.part .bar');
if(bars.length){
  const nav=$('.nav'),parts=bars.map(b=>({b,n:$('.now',b),h:$$('h4',b.parentNode)}));let tick=0;
  const upd=()=>{tick=0;const gb=($('.gridbar')||{}).offsetHeight||0,line=gb+(document.documentElement.classList.contains('up')?0:nav.offsetHeight);
    parts.forEach(({b,n,h})=>{const r=b.getBoundingClientRect(),p=b.parentNode.getBoundingClientRect();
      b.classList.toggle('stuck',p.top<line-2&&p.bottom>line);
      const c=h.filter(x=>x.getBoundingClientRect().top<r.bottom+4).pop();
      if(c&&n.textContent!==c.textContent)n.textContent=c.textContent;
      n.classList.toggle('on',!!c)})};
  const size=()=>{document.documentElement.style.setProperty('--nav',nav.offsetHeight+'px');upd()};
  addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(upd)},{passive:true});
  addEventListener('resize',size);size();
}
/* reading progress on articles: a thin track that fills as you scroll */
if($('.case,.note')){const r=document.createElement('div'),de=document.documentElement;let t=0;r.className='read';r.setAttribute('aria-hidden','true');r.innerHTML='<i></i>';document.body.prepend(r);
  const u=()=>{t=0;const m=de.scrollHeight-innerHeight;const v=m>0?Math.min(1,Math.max(0,scrollY/m)):0;r.style.setProperty('--read',v.toFixed(4));};
  addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(u)},{passive:true});addEventListener('resize',u);u()}
/* diagrams arrive as a wave: every text block, box and count dot fades up in turn, timed by where it sits (left to right, then down), about 1.1s for the whole diagram */
{const fs=$$('.dgx');if(fs.length&&!RM&&'IntersectionObserver' in window){document.documentElement.classList.add('dgw');
  const items=f=>{const c=[...f.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);if(s.display==='none'||e.closest('.stub')||e.closest('svg')&&e.tagName!=='svg')return false;
      const txt=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()),leaf=!e.children.length;return (txt||leaf)&&(s.display!=='inline'||leaf)});
    return c.filter(e=>!c.some(o=>o!==e&&o.contains(e)))};
  const go=f=>{const r=f.getBoundingClientRect(),W=r.width||1,H=Math.max(r.height,1);
    items(f).forEach(e=>{const b=e.getBoundingClientRect();if(b.width*b.height<4||b.right<r.left||b.left>r.right){e.classList.remove('wq');return}e.classList.add('wq');e.style.setProperty('--d',Math.round(Math.max(0,(b.left-r.left)/W*.55+(b.top-r.top)/H*.45)*1100)+'ms')})};
  fs.forEach(f=>items(f).forEach(e=>e.classList.add('wq')));
  const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){go(e.target);e.target.classList.add('in');o.unobserve(e.target)}}),{rootMargin:'0px 0px -15% 0px'});fs.forEach(f=>o.observe(f))}}
/* everything else arrives the same way. Objects (cards, facts, frames, photographs, people, results) fade up in a short wave, left to right, then down.
   Reading text never moves. Runs once per object, and only for things still below the first screen when the page has already painted. */
{const G=[['.work .pj','.po>*'],['.sec>h2,.set>h2'],['.roles .job'],['.hello .hi','h2,p'],['.facts>div'],['.story h3,.crew h3,.imp h3'],['.ex .fr'],['figure.w:not(.ex)'],['figure.d:not(.ex)>div>*'],['figure.g .grid>*'],
    ['.q blockquote,.fq blockquote'],['.party>div>*'],['.crew li'],['.imp .main'],['.tiles>li'],['.after .next','.shot,.txt'],['.ab-row'],['.wall button']];
  if(!RM&&'IntersectionObserver' in window){const of=new Map(),painted=performance.getEntriesByName('first-contentful-paint').length>0,vh=innerHeight;
    const done=e=>{e.classList.remove('arr','in');e.style.removeProperty('--ad')};
    const o=new IntersectionObserver(es=>{const now=es.filter(e=>e.isIntersecting);if(!now.length){es.forEach(e=>{if(e.boundingClientRect.bottom<0){(of.get(e.target)||[]).forEach(done);o.unobserve(e.target)}});return}
      const top=Math.min(...now.map(e=>e.boundingClientRect.top));
      now.forEach(({target:t,boundingClientRect:r})=>{o.unobserve(t);of.get(t).forEach((e,i)=>{
        const own=e===t?0:i*70;e.style.setProperty('--ad',Math.round(Math.min(620,Math.max(0,r.left)/innerWidth*330+Math.max(0,r.top-top)*.25+own))+'ms');
        e.addEventListener('animationend',v=>{if(v.target===e)done(e)});e.classList.add('in')})})},{rootMargin:'0px 0px -7% 0px'});
    G.forEach(([q,k])=>$$(q).forEach(t=>{if(t.closest('.dgx')||of.has(t))return;const r=t.getBoundingClientRect();if(painted&&r.top<vh&&r.bottom>0)return;
      const it=k?$$(k,t):[t];if(!it.length)return;it.forEach(e=>e.classList.add('arr'));of.set(t,it);o.observe(t)}));
    /* keyboard: whatever takes focus is shown at once */
    document.addEventListener('focusin',e=>{of.forEach((it,t)=>{if(t.contains(e.target)||e.target.contains(t))it.forEach(done)})})}}
/* ---- moments ---- */
{const HOV=matchMedia('(hover:hover) and (pointer:fine)').matches;
  /* the colour change: a second face in the pop colour fades in over the first */
  const face=h=>{let f=$(':scope>.flip',h);if(f)return f;f=document.createElement('span');f.className='flip';f.setAttribute('aria-hidden','true');f.inert=true;
    f.append(...[...h.childNodes].map(n=>n.cloneNode(true)));f.querySelectorAll('img').forEach(i=>i.loading='eager');h.append(f);return f};
  const show=h=>{const f=face(h);f.getBoundingClientRect();f.classList.add('on')};
  const hide=h=>{const f=$(':scope>.flip',h);if(f)f.classList.remove('on')};
  /* the lean: the cursor pulls the nearest corner toward you. Follows the pointer with a little lag, settles flat when it leaves */
  const lean=(host,el,max)=>{let tx=0,ty=0,x=0,y=0,z=0,tz=0,id=0;
    const step=()=>{x+=(tx-x)*.055;y+=(ty-y)*.055;z+=(tz-z)*.055;const still=Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(tz-z)<.002;if(still){x=tx;y=ty;z=tz}
      const st=el.style;st.setProperty('--ry',(-x*max).toFixed(2)+'deg');st.setProperty('--rx',(y*max).toFixed(2)+'deg');st.setProperty('--px',(x*4).toFixed(1)+'px');st.setProperty('--py',(y*4).toFixed(1)+'px');st.setProperty('--z',(1+z*.03).toFixed(4));
      id=still?0:requestAnimationFrame(step)};
    const run=()=>{if(!id)id=requestAnimationFrame(step)};
    host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1));ty=Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1));tz=1;run()});
    host.addEventListener('pointerleave',()=>{tx=ty=tz=0;run()})};
  const wire=(host,el)=>{const on=()=>{host.classList.add('lit');show(el)},off=()=>{host.classList.remove('lit');hide(el)};
    if(HOV){host.addEventListener('pointerenter',on);host.addEventListener('pointerleave',off)}
    if(host.matches('a')){host.addEventListener('focus',()=>{if(host.matches(':focus-visible'))on()});host.addEventListener('blur',off)}};
  const cards=$$('.work .row');
  cards.forEach(a=>{const po=$('.po',a);wire(a,po);if(HOV&&!RM)lean(a,po,3)});
  $$('.after .next').forEach(a=>{const s=$('.shot',a);wire(a,$('.ph',s));if(HOV&&!RM)lean(a,s,1.5)});
  $$('.hello .hi').forEach(h=>wire(h,h));
  /* phones have no hover: the card in the middle of the screen takes its colour, one at a time */
  if(!HOV&&!RM&&cards.length&&innerWidth<=620&&'IntersectionObserver' in window){
    const o=new IntersectionObserver(es=>es.forEach(e=>{const a=e.target,p=$('.po',a);a.classList.toggle('lit',e.isIntersecting);e.isIntersecting?show(p):hide(p)}),{rootMargin:'-50% 0px -50% 0px'});cards.forEach(a=>o.observe(a))}
  /* a one-pixel line on the nav ruler follows the cursor */
  if(HOV&&!RM&&$('.nav')){const n=$('.nav'),i=document.createElement('i');i.className='ptr';i.setAttribute('aria-hidden','true');n.append(i);
    addEventListener('pointermove',e=>{const p=parseFloat(getComputedStyle(i).left)||0,w=n.clientWidth-2*p,x=Math.round(Math.max(p,Math.min(p+w-1,e.clientX)))-p;i.style.setProperty('--x',x+'px');i.classList.add('on')},{passive:true});
    document.documentElement.addEventListener('pointerleave',()=>i.classList.remove('on'))}
  /* before and after: the same stage stays lit in both rows */
  if(HOV)$$('.dgx').forEach(f=>{const rows=$$('.bpc',f);if(rows.length<2)return;
    rows.forEach(r=>{[...r.children].forEach((ol,k)=>ol.addEventListener('pointerenter',()=>{f.classList.add('cmp');rows.forEach(q=>[...q.children].forEach((o,m)=>o.classList.toggle('on',m===k)))}));
      r.addEventListener('pointerleave',()=>f.classList.remove('cmp'))})});
  /* impact: the gain draws in once */
  if(!RM&&'IntersectionObserver' in window)$$('.imp .main .draw').forEach(d=>{if(!$('.hb',d))return;d.classList.add('drawn');const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){d.classList.add('in');o.disconnect()}},{rootMargin:'0px 0px -20% 0px'});o.observe(d)})}
