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
/* carry the picture and title between table and case */
const idOf=u=>{try{return new URL(u).pathname.split('/').pop().replace('.html','')}catch{return''}};
const tag=id=>{const r=work&&$(`.row[data-id="${id}"]`);if(!r)return;const i=$$('.row').indexOf(r);setRow(i);const th=$('.th',r);(th.offsetWidth?th:$('.pv')).style.viewTransitionName='cover';$('strong',r).style.viewTransitionName='title'};
const untag=()=>$$('.th,.pv,.row strong').forEach(e=>e.style.viewTransitionName='');
addEventListener('pageswap',e=>{if(e.viewTransition&&e.activation){tag(idOf(e.activation.entry.url));e.viewTransition.finished.finally(untag)}});
addEventListener('pagereveal',e=>{if(e.viewTransition&&window.navigation?.activation?.from){tag(idOf(navigation.activation.from.url));e.viewTransition.finished.finally(()=>{untag();work&&restRow()})}else work&&restRow()});
/* videos play only in view */
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&!RM?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.3});$$('video').forEach(v=>io.observe(v));
/* photographs */
const d=$('dialog');if(d){const di=$('img',d);$$('.wall button').forEach(b=>b.onclick=()=>{const s=$('img',b),open=()=>{s.style.viewTransitionName='';di.src=s.src;di.alt=s.alt;di.style.viewTransitionName='photo';d.showModal()};if(RM||!document.startViewTransition)return open();s.style.viewTransitionName='photo';document.startViewTransition(open)});d.onclick=()=>d.close()}

/* music clips: silent until asked, only one with sound at a time */
$$('.snd button').forEach(b=>{
  const v=b.parentNode.querySelector('video'),name=b.getAttribute('aria-label').replace('Sound on: ','');let first=true;
  const sync=()=>{const t=v.muted?'Sound on':'Mute';b.textContent=t;b.setAttribute('aria-label',t+': '+name);b.classList.toggle('live',!v.muted)};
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
  const upd=()=>{tick=0;const line=document.documentElement.classList.contains('up')?0:nav.offsetHeight;
    parts.forEach(({b,n,h})=>{const r=b.getBoundingClientRect(),p=b.parentNode.getBoundingClientRect();
      b.classList.toggle('stuck',p.top<line-2&&p.bottom>line);
      const c=h.filter(x=>x.getBoundingClientRect().top<r.bottom+4).pop();
      if(c&&n.textContent!==c.textContent)n.textContent=c.textContent;
      n.classList.toggle('on',!!c)})};
  const size=()=>{document.documentElement.style.setProperty('--nav',nav.offsetHeight+'px');upd()};
  addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(upd)},{passive:true});
  addEventListener('resize',size);size();
}
