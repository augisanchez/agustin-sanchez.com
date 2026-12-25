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
/* the lightbox: the photograph, its caption, and one thin line that shows where you are and can be dragged. The cursor says where a click goes. */
{const d=$('dialog.lb');if(d){const th=$$('.wall button'),N=th.length,st=$('.stage',d),im=$$('img',st),strip=$('.strip',d),dot=$('i',strip),cap=$('.cap',d),set=$('.lab .y',d),tip=$('.tip',d),half=$$('.half',d);
  let cur=-1,on=0,job=0,busy=false;const pic=i=>$('img',th[i]),E='cubic-bezier(.22,1,.36,1)';
  dot.style.width=100/N+'%';strip.style.setProperty('--brk',th.findIndex(b=>b.closest('.set')!==th[0].closest('.set'))/N*100+'%');
  strip.setAttribute('aria-valuemax',N);
  const box=i=>{const p=pic(i),r=p.getAttribute('width')/p.getAttribute('height'),W=st.clientWidth,H=st.clientHeight,w=Math.min(W,H*r);return{w,h:w/r,x:(W-w)/2,y:(H-w/r)/2}};
  const size=(e,b)=>Object.assign(e.style,{width:b.w+'px',height:b.h+'px',left:b.x+'px',top:b.y+'px'});
  const near=i=>[1,N-1].forEach(k=>{new Image().src=pic((i+k)%N).src});
  const go=async(i,first)=>{i=(i+N)%N;if(i===cur&&!first)return;const me=++job,p=pic(i),b=box(i),nx=im[1-on];
    cur=i;dot.style.transform=`translateX(${i*100}%)`;strip.setAttribute('aria-valuenow',i+1);strip.setAttribute('aria-valuetext',p.alt);
    nx.src=p.src;try{await nx.decode()}catch(e){}if(me!==job)return;
    nx.alt=p.alt;size(nx,b);nx.classList.add('on');im[on].classList.remove('on');im[on].alt='';on=1-on;cap.textContent=p.alt;set.textContent=$('h2',th[i].closest('.set')).textContent;near(i)};
  const from=(e,r)=>{const q=e.getBoundingClientRect();return`translate(${r.left-q.left}px,${r.top-q.top}px) scale(${r.width/q.width})`};
  th.forEach((b,i)=>b.onclick=async()=>{d.classList.remove('out');d.classList.add('first');im.forEach(e=>e.classList.remove('on'));d.showModal();document.documentElement.classList.add('lb-on');strip.focus({preventScroll:true});await go(i,true);
    if(!RM)im[on].animate([{transform:from(im[on],b.getBoundingClientRect())},{transform:'none'}],{duration:618,easing:E});requestAnimationFrame(()=>d.classList.remove('first'))});
  /* closing puts the photograph back in its place on the page, wherever you ended up */
  const shut=()=>{if(busy)return;busy=true;job++;const t=th[cur];t.classList.remove('arr','in');t.scrollIntoView({block:'center',behavior:'instant'});
    const end=()=>{busy=false;d.close();d.classList.remove('out');document.documentElement.classList.remove('lb-on');cur=-1;t.focus({preventScroll:true})};
    if(RM)return end();d.classList.add('out');const a=im[on].animate([{transform:'none'},{transform:from(im[on],t.getBoundingClientRect())}],{duration:382,easing:E,fill:'forwards'});a.finished.then(()=>{end();a.cancel()})};
  $('.shut',d).onclick=shut;d.addEventListener('cancel',e=>{e.preventDefault();shut()});
  half.forEach((h,k)=>{h.onclick=()=>{go(cur+(k?1:-1))}});
  d.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(k){e.preventDefault();go(cur+k)}else if(e.key==='Home'){e.preventDefault();go(0)}else if(e.key==='End'){e.preventDefault();go(N-1)}});
  /* cursor label, mouse only */
  st.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=e.clientX>innerWidth/2;tip.textContent=r?'Next':'Previous';tip.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`;tip.classList.add('on')});
  st.addEventListener('pointerleave',()=>tip.classList.remove('on'));
  /* line: press or drag along it */
  const at=x=>{const r=strip.getBoundingClientRect();return Math.max(0,Math.min(N-1,Math.floor((x-r.left)/r.width*N)))};let drag=false;
  strip.addEventListener('pointerdown',e=>{drag=true;strip.setPointerCapture(e.pointerId);go(at(e.clientX))});
  strip.addEventListener('pointermove',e=>{if(drag)go(at(e.clientX))});['pointerup','pointercancel'].forEach(n=>strip.addEventListener(n,()=>drag=false));
  /* swipe */
  let sx=0,sy=0;st.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  st.addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX-sx,y=e.changedTouches[0].clientY-sy;if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)){e.preventDefault();go(cur+(x<0?1:-1))}else if(y>90){e.preventDefault();shut()}});
  addEventListener('resize',()=>{if(d.open&&cur>-1){size(im[on],box(cur))}})}}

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
if($('.case,.note')){const r=document.createElement('div'),de=document.documentElement,ft=$('.ft');let t=0;r.className='read';r.setAttribute('aria-hidden','true');r.innerHTML='<i></i>';document.body.prepend(r);
  const u=()=>{t=0;const m=de.scrollHeight-innerHeight;const v=m>0?Math.min(1,Math.max(0,scrollY/m)):0;r.style.setProperty('--read',v.toFixed(4));
    /* as the footer comes up, the track shortens and keeps the footer's own margin above it */
    if(ft){const b=ft.getBoundingClientRect();r.style.setProperty('--lift',Math.max(0,innerHeight-b.top+parseFloat(getComputedStyle(ft).marginBottom)).toFixed(1)+'px')}};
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
{const G=[['.work .pj','.po>*'],['.sec>h2'],['.set>.sb','h2,p'],['.roles .job'],['.mb','h3,p,a>*'],['.facts','dt,dd'],['.story h3,.crew h3,.imp h3'],['.ex .fr'],['figure.w:not(.ex)'],['figure.d:not(.ex)>div>*'],['figure.g .grid>*'],
    ['.q blockquote,.fq blockquote'],['.party>div>*'],['.crew li'],['.imp .main'],['.tiles>li',':scope>*'],['.after .next','.ph,.txt>*'],['.ab-row'],['.reach .rb','a>*'],['.wall button'],['.ftg','.nm>*,.ct>*,.geo>*,.lk a>*']];
  if(!RM&&'IntersectionObserver' in window){const of=new Map(),painted=performance.getEntriesByName('first-contentful-paint').length>0,vh=innerHeight;
    const done=e=>{e.classList.remove('arr','in');e.style.removeProperty('--ad')};
    const arrive=(es,o)=>{const now=es.filter(e=>e.isIntersecting);if(!now.length){es.forEach(e=>{if(e.boundingClientRect.bottom<0){(of.get(e.target)||[]).forEach(done);o.unobserve(e.target)}});return}
      const top=Math.min(...now.map(e=>e.boundingClientRect.top));
      now.forEach(({target:t,boundingClientRect:r})=>{o.unobserve(t);of.get(t).forEach((e,i)=>{
        const own=e===t?0:i*70;e.style.setProperty('--ad',Math.round(Math.min(620,Math.max(0,r.left)/innerWidth*330+Math.max(0,r.top-top)*.25+own))+'ms');
        e.addEventListener('animationend',v=>{if(v.target===e)done(e)});e.classList.add('in')})})};
    /* the footer is the last thing on the page, so it can never rise past the 7% line the rest waits for */
    const o=new IntersectionObserver(arrive,{rootMargin:'0px 0px -7% 0px'}),last=new IntersectionObserver(arrive);
    G.forEach(([q,k])=>$$(q).forEach(t=>{if(t.closest('.dgx')||of.has(t))return;const r=t.getBoundingClientRect();if(painted&&r.top<vh&&r.bottom>0)return;
      const it=k?$$(k,t):[t];if(!it.length)return;it.forEach(e=>e.classList.add('arr'));of.set(t,it);(t.matches('.ftg')?last:o).observe(t)}));
    /* keyboard: whatever takes focus is shown at once */
    document.addEventListener('focusin',e=>{of.forEach((it,t)=>{if(t.contains(e.target)||e.target.contains(t))it.forEach(done)})})}}
/* a soft blur, then the photograph, on a loop while it is on screen. Each photograph has its own turn: the second follows the first.
   A loop needs a pause button (WCAG 2.2.2). Pausing leaves both photographs sharp. */
if(!RM&&'IntersectionObserver' in window)$$('.sf').forEach(f=>{const B={filter:'blur(18px)',transform:'scale(1.16)'},S={filter:'blur(0px)',transform:'scale(1)'};
  const all=$$('.bl',f).map((e,i)=>{const k=i*.17,a=e.animate([{...B,offset:0},{...B,offset:.1+k,easing:'ease-in-out'},{...S,offset:.36+k},{...S,offset:.74+k*.5,easing:'ease-in-out'},{...B,offset:.9+k*.5},{...B,offset:1}],{duration:7000,iterations:Infinity});a.pause();return{e,a}});
  let off=false,seen=false;const b=document.createElement('button');b.type='button';b.className='vp';
  const say=()=>{b.setAttribute('aria-label',(off?'Play':'Pause')+': photographs coming into focus');b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="'+(off?'M8 5V19L19 12Z':'M8 5V19M16 5V19')+'"/></svg>'};
  b.onclick=()=>{off=!off;all.forEach(({e,a})=>{if(off){const c=getComputedStyle(e),now={filter:c.filter,transform:c.transform};a.cancel();e.animate([now,S],{duration:382,easing:'cubic-bezier(.22,1,.36,1)'})}else if(seen)a.play()});say()};
  f.classList.add('vh');f.append(b);say();
  new IntersectionObserver(es=>es.forEach(x=>{seen=x.isIntersecting;if(off)return;all.forEach(({a})=>{if(seen)a.play();else{a.pause();a.currentTime=0}})}),{threshold:.3}).observe(f)});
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
/* light and dark: two switches (nav on wide screens, footer on phones), one state. The change is one slow fade of the whole page */
{const d=document.documentElement,B=$$('.thm'),mq=matchMedia('(prefers-color-scheme:dark)'),saved=()=>{try{return localStorage.getItem('theme')}catch(e){return null}};
  const sync=()=>{const k=d.dataset.theme==='dark';B.forEach(b=>b.setAttribute('aria-pressed',k));const m=$('meta[name=theme-color]');if(m)m.content=getComputedStyle(d).getPropertyValue('--paper').trim()};
  const set=t=>{const go=()=>{d.dataset.theme=t;sync()};if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.startViewTransition(go);else go()};
  B.forEach(b=>b.onclick=()=>{const t=d.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('theme',t)}catch(e){}set(t)});
  mq.addEventListener('change',e=>{if(!saved())set(e.matches?'dark':'light')});
  addEventListener('storage',e=>{if(e.key==='theme'&&e.newValue)set(e.newValue)});sync()}
/* registration marks: every mark is a real break in the content, measured from the page. A section break is a full row: both margins plus the column lines
   of what comes next. A break between major elements is a mark in the margin, and each margin follows the column beside it. Same verticals as the nav and footer.
   Where a column edge sits right beside the margin, the margin mark stands for both.
   On case studies the reading bar covers the left margin, so the left mark moves in to the outer edge of the tabs that hang beside the diagrams and pictures
   (or to the text edge, when the tabs reach the bar). It is the partner of the mark in the right margin: same look, same height, one for one. */
{const NS='http://www.w3.org/2000/svg',L=document.createElementNS(NS,'svg'),P=document.createElementNS(NS,'path');L.setAttribute('class','rgl');L.setAttribute('aria-hidden','true');L.append(P);document.body.prepend(L);
  /* the impact section is solid ink, so its marks are bone and sit on top of it. Its tiles already have full-width lines, so they get none */
  const L2=L.cloneNode(true),P2=L2.firstChild;L2.classList.add('on');document.body.append(L2);
  /* offsets, not rects: an element that is still arriving is moved by a transform, and its place on the page is not */
  const at=e=>{let x=0,y=0,n=e;while(n){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}return{l:x,t:y,r:x+e.offsetWidth,b:y+e.offsetHeight}};
  const kids=e=>[...e.children].filter(c=>c.offsetHeight>1&&!/absolute|fixed/.test(getComputedStyle(c).position));
  /* the vertical lines of a grid: outer edges, and the middle of each gap in its first line */
  const lines=c=>{const a=c.map(at),t=Math.min(...a.map(q=>q.t)),f=a.filter(q=>Math.abs(q.t-t)<4).sort((p,q)=>p.l-q.l);return[f[0].l,...f.slice(1).map((q,i)=>(f[i].r+q.l)/2),f[f.length-1].r]};
  const cols=e=>{const g=$('.work,.mb,.wall',e),j=$('.job',e);if(g)return lines(kids(g));if(j&&e.matches('.roles'))return lines(kids(j));
    if(e.matches('.imp')){const m=$('.main',e);return m?lines([m]):[]}if(e.matches('.after'))return lines([$('.next',e)]);
    const h=$('h3',e),p=$('.t p',e);if(!h)return lines([e]);const w=at(h),q=p?at(p):w;return[w.l,q.r,w.r]};
  const mid=(a,b)=>(a+b)/2;
  const draw=()=>{const W=document.documentElement.clientWidth,m=at($('.nav>a')).l,wide=W>560,X=[m/2,W-m/2],row=[],side=[[],[]],pair=y=>{side[0].push(y);side[1].push(y)};
    const A=$('.case'),top=e=>at(kids(e)[0]||e).t,bot=e=>Math.max(at(e).t,...kids(e).map(c=>at(c).b));
    const S=A?[...$$('.story>.part,.story>.imp,.story>.crew,.after')]:[...$$('main>.hero,main>.sec,main>.set')];
    if(A){let was=null;const tk=$('.ticket'),flow=[...kids($('.story')).flatMap(e=>e.matches('.part')?kids(e).filter(c=>!c.matches('.bar')).map((c,i)=>[c,i?0:e]):[[e,e.matches('.imp,.crew')?e:0]]),...[...$$('.after .next')].map(e=>[e,e.closest('.after')])];
      if(tk)was=at(tk).b;
      flow.forEach(([c,sec])=>{const q=at(c);if(was!=null){const y=mid(was,c===flow[0][0]?top(c):q.t);sec?row.push([y,cols(sec)]):pair(y)}
        if(c.matches('.t'))$$('h4',c).forEach(h=>{const v=h.previousElementSibling;if(v&&!v.matches('h3'))pair(mid(at(v).b,at(h).t))});was=q.b;
        /* a team list is a stack of people: a mark for each gap */
        if(c.matches('.crew')){const u=$('ul',c),r=$('.rl',c),t=[...new Set(kids(u).map(v=>at(v).t))].sort((a,b)=>a-b),f=y=>Math.max(...kids(u).filter(v=>at(v).t===y).map(v=>at(v).b));if(r)pair(mid(at(r).b,t[0]));t.slice(1).forEach((y,i)=>pair(mid(f(t[i]),y)))}})}
    else S.forEach((e,i)=>{if(i)row.push([mid(bot(S[i-1]),top(e)),cols(e)])});
    /* grids of cards and photographs: a mark for each gap, read from the column that touches the margin */
    $$('.work,.wall').forEach(g=>{const a=kids(g).map(at);if(!a.length)return;const x0=Math.min(...a.map(q=>q.l)),x1=Math.max(...a.map(q=>q.r));
      [a.filter(q=>q.l<x0+4),a.filter(q=>q.r>x1-4)].forEach((c,k)=>c.sort((p,q)=>p.t-q.t).forEach((q,i)=>{if(i)side[k].push(mid(c[i-1].b,q.t))}))});
    /* About is two columns: the left margin follows the portrait and contact, the right margin follows the story */
    const o=$('.ab-open');if(o){const s=$('.ab-side'),r=$('.reach'),b=[...$$('.ab-row',o)],two=at($('.ab-text')).l>at(s).l+9;
      if(two)side[0].push(mid(at(s).b,at(r).t));else pair(mid(at($('.ab-text')).b,at(r).t));
      b.forEach((e,i)=>{const y=mid(at(i?b[i-1].lastElementChild:$('.ab-sign')).b,at(e.firstElementChild).t);!two||y>at(r).b?pair(y):side[1].push(y)})}
    const ft=$('.ftg'),fy=ft?at(ft).t-parseFloat(getComputedStyle(ft.closest('footer')||ft).marginBottom)-5.5:0,D=[],put=(x,y)=>{const Y=Math.round(y)+.5;D.push(`M${(x-5.5).toFixed(2)} ${Y}h11M${x.toFixed(2)} ${Y-5.5}v11`)};
    const tx=A&&wide?at($('.story h3')).l:0,gx=tx-Math.min(55,Math.max(20,W*.038)),G=gx-X[0]>=72?gx:tx-X[0]>=55?tx:0,end=A?at($('.story')).b:0,imp=$$('.imp').map(at),inImp=y=>imp.some(q=>y>q.t&&y<q.b);
    row.forEach(([y,c])=>c.forEach((x,i)=>{if(!c.slice(0,i).some(z=>Math.abs(z-x)<34)&&!(wide&&X.some(z=>Math.abs(z-x)<72))&&!(G&&y<end&&Math.abs(G-x)<72))put(x,y)}));
    if(wide)[0,1].forEach(k=>{const keep=row.map(r=>r[0]);if(ft)keep.push(fy);side[k].sort((p,q)=>p-q).forEach(y=>{if(!keep.some(z=>Math.abs(z-y)<55))keep.push(y)});keep.forEach(y=>put(!k&&G&&y<end&&!inImp(y)?G:X[k],y))});
    const K=[];if(wide)$$('.imp').forEach(e=>{const c=kids(e),q=at(e),ys=[];c.forEach((n,i)=>{if(i&&!n.matches('.key,.tiles,.src'))ys.push(mid(at(c[i-1]).b,at(n).t));});
      const k=D.length,ok=[];ys.sort((a,b)=>a-b).forEach(y=>{if(y>q.t+34&&y<q.b-34&&!ok.some(z=>Math.abs(z-y)<55)){ok.push(y);[G||X[0],X[1]].forEach(x=>put(x,y))}});K.push(...D.splice(k))});P2.setAttribute('d',K.join(''));
    const H=document.documentElement.scrollHeight;L.style.height=L2.style.height=document.body.offsetHeight+'px';P.setAttribute('d',$('.lost')?'':D.join(''));
    /* the reading bar's ticks sit where the sections start, not every tenth */
    const rd=$('.read');if(rd){$$('b',rd).forEach(b=>b.remove());const z=H-innerHeight;S.forEach(e=>{const v=(at(e).t-innerHeight*.35)/z;if(v>.01&&v<.995){const b=document.createElement('b');b.style.top=(v*100).toFixed(2)+'%';rd.append(b)}})}};
  let k;const ask=()=>{cancelAnimationFrame(k);k=requestAnimationFrame(draw)};new ResizeObserver(ask).observe($('main'));addEventListener('resize',ask);addEventListener('load',ask);if(document.fonts)document.fonts.ready.then(ask);ask()}
