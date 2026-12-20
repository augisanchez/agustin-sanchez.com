const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* work table: nothing is active until a row is hovered or focused. The image slides to the active row and wipes to its project, and wipes away when the pointer leaves */
const work=$('.work');
if(work){
  const pv=$('.pv'),rows=$$('.row'),im=$$('.pv img');let cur=-1,y=0,to=0,raf=0,off=-1e3;
  const step=()=>{y+=(to-y)*(RM?1:.14);pv.style.transform=`translateY(${y}px)`;raf=Math.abs(to-y)>.3?requestAnimationFrame(step):0};
  window.setRow=i=>{if(i===cur)return;im.forEach((e,j)=>{e.classList.toggle('was',i>=0&&j===cur);e.classList.toggle('on',j===i)});rows.forEach((r,j)=>r.classList.toggle('on',j===i));const none=cur<0;cur=i;
    if(i<0){off=performance.now();return}
    const r=rows[i].parentElement;to=Math.max(0,Math.min(r.offsetTop+r.offsetHeight/2-20-pv.offsetHeight/2,work.offsetHeight-pv.offsetHeight-40));if(none&&performance.now()-off>500)y=to;raf||step()};
  window.restRow=()=>setRow(rows.findIndex(r=>r.matches(':hover')&&matchMedia('(hover:hover)').matches||r.matches(':focus-visible')));
  rows.forEach((r,i)=>{r.onpointerenter=e=>e.pointerType==='mouse'&&setRow(i);r.onfocus=()=>r.matches(':focus-visible')&&setRow(i);r.onblur=restRow});
  work.onpointerleave=restRow;addEventListener('pageshow',e=>e.persisted&&!('onpagereveal' in window)&&restRow());
}
/* headline lines rise on first view */
const big=$('.big[data-rise]');
if(big&&!RM)document.fonts.ready.then(()=>{const t=big.textContent.trim();big.setAttribute('aria-label',t);big.innerHTML=t.split(' ').map(w=>`<i style="font-style:normal">${w}</i>`).join(' ');
  const L=[];let top=null;$$('i',big).forEach(e=>{if(e.offsetTop!==top){L.push([]);top=e.offsetTop}L.at(-1).push(e.textContent)});
  big.innerHTML=L.map((l,i)=>`<span class="ln" aria-hidden="true"><span style="--i:${i}">${l.join(' ')}</span></span>`).join('');addEventListener('resize',()=>big.textContent=t,{once:true})});
/* home: keep the hover picture in step after a page swap */
work&&addEventListener('pagereveal',()=>restRow());
/* videos play only in view */
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&!RM?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.3});$$('video').forEach(v=>io.observe(v));
/* photographs */
const d=$('dialog');if(d){const di=$('img',d);$$('.wall button').forEach(b=>b.onclick=()=>{const s=$('img',b);di.src=s.src;di.alt=s.alt;d.showModal()});d.onclick=()=>d.close()}

/* music clips: silent until asked, only one with sound at a time */
$$('.snd button').forEach(b=>{
  const v=b.parentNode.querySelector('video'),name=b.getAttribute('aria-label').replace('Sound on: ','');let first=true;
  const sync=()=>{const t=v.muted?'Sound on':'Mute';b.innerHTML='<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M4 9H8L13 5V19L8 15H4Z"/>'+(v.muted?'<path d="M16 9V15M19 7V17"/>':'<path d="M16 9L21 15M21 9L16 15"/>')+'</svg>'+t;b.setAttribute('aria-label',t+': '+name);b.classList.toggle('live',!v.muted)};
  b.removeAttribute('aria-pressed');
  b.addEventListener('click',()=>{
    if(!v.muted){v.muted=true;if(RM)v.pause();return}
    $$('.snd video').forEach(o=>{if(o!==v&&!o.muted){o.muted=true;if(RM)o.pause()}});
    if(first){v.currentTime=0;first=false}
    v.muted=false;v.play().catch(()=>{});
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
/* first screen arrives as one short wave: the blocks in view fade up in order, the rest of the page is already there */
if(!RM){let w=0;const vh=innerHeight;$$('main>:not(h1.big),main>article>:not(h1.big),.work li').forEach(e=>{if(e.querySelector('.work li')||w>9)return;const r=e.getBoundingClientRect();if(r.top<vh&&r.bottom>0){e.style.setProperty('--w',w++);e.classList.add('wv')}})}

/* Section divider: three registration marks centred in the gap between
   the last content of one section and the first content of the next. */
(function(){
  var SEL='.sec,.set,.case .part,.case .imp,.case .crew';
  function edge(el,first){
    var v=first?Infinity:-Infinity;
    el.querySelectorAll('*').forEach(function(c){
      if(c.children.length&&!c.matches('img,svg,video,picture,canvas'))return;
      var cs=getComputedStyle(c);
      if(cs.position==='absolute'||cs.position==='fixed'||cs.visibility==='hidden')return;
      var b=c.getBoundingClientRect(); if(!b.height)return;
      v=first?Math.min(v,b.top):Math.max(v,b.bottom);
    });
    return v;
  }
  function place(){
    document.querySelectorAll(SEL).forEach(function(s){
      var p=s.previousElementSibling;
      while(p&&!p.offsetHeight)p=p.previousElementSibling;
      if(!p)return;
      var a=edge(p,false),b=edge(s,true);
      if(!isFinite(a)||!isFinite(b))return;
      s.style.setProperty('--mid',Math.round((a+b)/2-s.getBoundingClientRect().top)+'px');
    });
  }
  var q=0;function soon(){if(!q)q=requestAnimationFrame(function(){q=0;place()})}
  place();
  addEventListener('load',soon);
  document.addEventListener('load',soon,true); /* each image as it arrives */
  if(window.ResizeObserver)new ResizeObserver(soon).observe(document.body);
  if(document.fonts)document.fonts.ready.then(soon);
})();

/* reading progress on articles: a hatched track that fills with ultramarine dots as you scroll */
if($('.case,.note')){const r=document.createElement('div'),de=document.documentElement;let t=0;r.className='read';r.setAttribute('aria-hidden','true');r.innerHTML='<i></i>';document.body.prepend(r);
  const u=()=>{t=0;const m=de.scrollHeight-innerHeight;r.style.setProperty('--read',m>0?Math.min(1,Math.max(0,scrollY/m)).toFixed(4):0)};
  addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(u)},{passive:true});addEventListener('resize',u);u()}
