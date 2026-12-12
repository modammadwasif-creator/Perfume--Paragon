/* Perfume Paragon effects: welcome popup, intro, lines, marquee, particles, counters, cursor.
   Add ?welcome=1 to any page URL to see the welcome popup again. */
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
const local={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const params=new URLSearchParams(location.search);

/* floating gold dust (2D canvas) */
function dust(host,n=46){
  if(reduce)return;
  const c=document.createElement('canvas');c.className='dust';host.prepend(c);
  const x=c.getContext('2d');let w=0,h=0,raf=0,run=true;
  const size=()=>{w=c.width=host.clientWidth;h=c.height=host.clientHeight};size();
  addEventListener('resize',size);
  const ps=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.8+.4,v:Math.random()*.35+.1,p:Math.random()*6.28,s:Math.random()*.02+.01}));
  function loop(){
    if(!run||!c.isConnected){raf=0;return}
    x.clearRect(0,0,w,h);
    for(const p of ps){
      p.y-=p.v;p.p+=p.s;p.x+=Math.sin(p.p)*.25;
      if(p.y<-5){p.y=h+5;p.x=Math.random()*w}
      x.fillStyle=`rgba(201,164,99,${.2+.5*Math.abs(Math.sin(p.p))})`;
      x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill();
    }
    raf=requestAnimationFrame(loop);
  }
  new IntersectionObserver(e=>{run=e[0].isIntersecting;if(run&&!raf)loop()}).observe(host);
}

/* split headings into masked words */
function split(el){
  let i=0;
  (function walk(n){
    [...n.childNodes].forEach(c=>{
      if(c.nodeType===3){
        const f=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t=>{
          if(!t)return;
          if(/^\s+$/.test(t)){f.append(' ');return}
          const w=document.createElement('span');w.className='w';
          const s=document.createElement('i');s.textContent=t;s.style.setProperty('--wi',i++);
          w.append(s);f.append(w);
        });
        c.replaceWith(f);
      }else if(c.nodeType===1)walk(c);
    });
  })(el);
  el.classList.add('sw');
}

/* zigzag helpers */
function zigPath(w,h,step=26){let d=`M0 ${h/2}`;for(let x=step,k=0;x<=w+step;x+=step,k++)d+=` L${x} ${k%2?h-4:4}`;return d}
function fitZig(svg){
  const w=Math.max(300,Math.round(svg.getBoundingClientRect().width||svg.parentElement.clientWidth||600));
  svg.setAttribute('viewBox',`0 0 ${w} 40`);
  svg.querySelector('path').setAttribute('d',zigPath(w,40));
}
const zigSvg=cls=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class',cls);s.setAttribute('aria-hidden','true');s.innerHTML='<path pathLength="1"/>';return s};

/* welcome popup */
function welcome(known,done){
  const wl=document.createElement('div');wl.className='wl';
  wl.setAttribute('role','dialog');wl.setAttribute('aria-modal','true');wl.setAttribute('aria-labelledby','wl-h');
  wl.innerHTML=`<div class="wl-card"><div class="wl-logo">Paragon<small>PERFUMES</small></div>
  <h2 id="wl-h"><span class="ty"></span><span class="caret"></span><span class="wave" aria-hidden="true">👋</span></h2>
  <p class="wl-s">Welcome to Perfume Paragon.<br>Let us help you find a scent that is truly yours.</p>
  <form class="wl-f${known?' known':''}"><label class="sr" for="wl-n">Your name</label><input id="wl-n" maxlength="24" placeholder="Your name (optional)" autocomplete="given-name"><button class="btn" type="submit">Enter the store</button></form>
  <button class="wl-skip" type="button">${known?'Not you? Change name':'Skip intro'}</button></div>`;
  document.body.append(wl);
  dust(wl,60);
  const ty=$('.ty',wl),h2=$('h2',wl),input=$('input',wl),form=$('form',wl);
  const text=known?`Welcome back, ${known}!`:'Hello, Hi buddy!';
  if(known){input.value=known;h2.style.whiteSpace='normal';$('.wl-s',wl).innerHTML='Great to see you again.<br>Let us find your next scent.'}
  let auto=0;
  if(reduce){ty.textContent=text;h2.classList.add('done')}
  else{let i=0;setTimeout(function t(){ty.textContent=text.slice(0,++i);if(i<text.length)setTimeout(t,75);else{h2.classList.add('done');if(known)auto=setTimeout(()=>form.requestSubmit(),3000)}},650)}
  if(reduce&&known)auto=setTimeout(()=>form.requestSubmit(),3500);
  if(!known)setTimeout(()=>input.focus({preventScroll:true}),2200);
  let gone=false;
  const close=()=>{if(gone)return false;gone=true;clearTimeout(auto);wl.classList.add('out');setTimeout(()=>wl.remove(),800);return true};
  $('form',wl).addEventListener('submit',e=>{
    e.preventDefault();
    const name=input.value.trim();local.set('pp-name',name);
    if(close())intro(()=>done(name));
  });
  const skip=()=>{const name=input.value.trim();if(!known&&name)local.set('pp-name',name);if(close())done(known||name)};
  $('.wl-skip',wl).addEventListener('click',()=>{
    if(!known){skip();return}
    clearTimeout(auto);form.classList.remove('known');input.value='';h2.classList.add('done');ty.textContent='Hello, Hi buddy!';
    $('.wl-s',wl).innerHTML='Welcome to Perfume Paragon.<br>What should we call you?';input.focus();$('.wl-skip',wl).remove();
  });
  addEventListener('keydown',e=>{if(e.key==='Escape')skip()});
}

/* intro: bottle draws, letters, lines, counter, then curtain opens */
function intro(cb,fast){
  if(reduce){cb();return}
  const io=document.createElement('div');io.className='io';
  io.innerHTML=`<div class="cur t"></div><div class="cur b"></div><div class="io-c">
  <div class="io-l">${[14,32,50,68,86].map((l,k)=>`<i style="left:${l}%;--k:${k}"></i>`).join('')}</div>
  <svg class="io-b" viewBox="0 0 120 220" aria-hidden="true"><rect class="lq" x="8" y="62" width="104" height="152" rx="14"/><rect class="cp" x="42" y="4" width="36" height="46" rx="4"/>
   <path pathLength="1" d="M42 4 H78 V50 H42 Z"/><path pathLength="1" d="M50 50 V62 M70 50 V62"/>
   <path pathLength="1" d="M22 62 H98 Q112 62 112 76 V200 Q112 214 98 214 H22 Q8 214 8 200 V76 Q8 62 22 62 Z"/><path pathLength="1" d="M18 106 H102 V172 H18 Z"/></svg>
  <div class="io-w" aria-label="Paragon">${[...'PARAGON'].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join('')}</div>
  <svg class="io-z" viewBox="0 0 260 20" aria-hidden="true"><path pathLength="1" d="M0 10 L20 2 L40 18 L60 2 L80 18 L100 2 L120 18 L140 2 L160 18 L180 2 L200 18 L220 2 L240 18 L260 2"/></svg>
  <div class="io-n"><b>0</b>%</div></div>`;
  document.body.append(io);
  const k=fast?.78:1,num=$('.io-n b',io),t0=performance.now(),dur=2300*k;
  (function tick(t){const p=Math.min(1,(t-t0)/dur);num.textContent=Math.round(p*100);if(p<1)requestAnimationFrame(tick)})(t0);
  setTimeout(()=>io.classList.add('fade'),2350*k);
  setTimeout(()=>io.classList.add('open'),2800*k);
  setTimeout(cb,2950*k);
  setTimeout(()=>io.remove(),3950*k);
}

/* reveal everything once the site is open */
function ready(name){
  document.body.classList.add('ready');
  document.body.classList.remove('lock');
  document.dispatchEvent(new Event('pp-ready'));
  $$('.hero .eyebrow,.hero h1').forEach(e=>e.classList.add('in','sp-in'));
  if(name){
    const e=$('.hero .eyebrow');if(e)e.textContent=`Welcome, ${name} · The Luxury Collection`;
    setTimeout(()=>{if(typeof toast==='function')toast(`Welcome, ${name}`)},1100);
  }
}

document.addEventListener('DOMContentLoaded',()=>{
  const body=document.body,page=body.dataset.page,hero=$('.hero');
  body.classList.add('fx');

  /* entrance targets */
  [['header.site','down',0],['.bar','down',0],['.hero .eyebrow','up',1],['.hero .lead','up',3],['.hero .acts','up',4],['.hero .stage','zoom',2],
   ['.crumb','up',0],['.phead','up',1],['.pd .stage','zoom',1],['.pd>div:last-child','up',2]].forEach(([s,t,i])=>{
    const el=$(s);if(el){el.dataset.in=t;el.style.setProperty('--i',i)}
  });
  $$('.hero h1,.sec-head h2,.feature h2,.news h2,.phead h1:not(#ptitle),.promo h3').forEach(split);

  /* hero extras */
  if(hero){
    hero.insertAdjacentHTML('afterbegin',`<div class="hl" aria-hidden="true">${[8,30,70,92].map((l,k)=>`<span class="vln" style="left:${l}%;--k:${k}"></span>`).join('')}<span class="dg" style="top:62%;--r:-22deg"></span><span class="dg" style="top:88%;--r:-22deg"></span></div>`);
    const z=zigSvg('zzs');$('.hl',hero).append(z);fitZig(z);
    dust(hero,40);
    const st=$('.stage',hero);
    if(st){
      st.insertAdjacentHTML('beforeend',`<div class="rb" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="rbp" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0"/></defs><text><textPath href="#rbp" textLength="283" lengthAdjust="spacing">LUXURY EXTRAIT · ROSE · OUD · AMBER · </textPath></text></svg><i></i></div>`);
      if(!reduce)hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();st.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*2);st.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*2)});
    }
  }
  const feat=$('.feature');if(feat)dust(feat,30);

  /* home-only: marquee, dividers, stats */
  if(page==='home'){
    const words=['Rose','Oud','Amber','Saffron','Sandalwood','Iris','Vetiver','Musk','Jasmine','Vanilla'];
    const row=words.map(w=>`<span>${w}</span><i>✦</i>`).join('');
    const mq=document.createElement('div');mq.className='mq';mq.setAttribute('aria-hidden','true');
    mq.innerHTML=`<div class="mq-t">${row}${row}</div>`;
    if(hero)hero.after(mq);
    [['#cols','vl'],['#best','zz'],['#fresh','vl'],['.promo','zz']].forEach(([s,k])=>{
      const sec=$(s)?.closest('section');if(!sec)return;
      const d=document.createElement('div');
      if(k==='zz'){d.className='zz';const z=zigSvg('');d.append(z)}
      else{d.className='vl';d.setAttribute('aria-hidden','true');d.innerHTML='<span class="v"></span><span class="h"></span><i></i>'}
      sec.before(d);if(k==='zz')fitZig($('svg',d));
    });
    const news=$('.news');
    if(news&&typeof PRODUCTS!=='undefined'){
      const data=[[PRODUCTS.length,'Fragrances'],[Object.keys(CATS).length,'Collections'],[PRODUCTS.filter(p=>p.tags.includes('new')).length,'New arrivals'],[PRODUCTS.filter(p=>p.cat.includes('gift-sets')).length,'Gift sets']];
      const s=document.createElement('section');s.className='stats';
      s.innerHTML=`<div class="wrap">${data.map(([n,l])=>`<div class="st"><b data-to="${n}">0</b><span>${l}</span></div>`).join('')}</div>`;
      news.before(s);
    }
  }
  addEventListener('resize',()=>$$('.zz svg,.zzs').forEach(fitZig));

  /* nt list stagger */
  $$('.nt li').forEach((li,i)=>{li.classList.add('rv');li.style.transitionDelay=(i*.12)+'s'});

  /* scroll reveal for fx elements */
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;
    const el=e.target;el.classList.add('in');
    if(el.classList.contains('sw'))el.classList.add('sp-in');
    const b=$('b[data-to]',el);
    if(b){const to=+b.dataset.to,t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/1400);b.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)}
    io.unobserve(el);
  }),{threshold:.15});
  $$('.eyebrow,.zz,.vl,.sw,.st,.nt li').forEach(el=>{
    if(el.closest('.hero')&&(el.matches('.eyebrow')||el.matches('h1')))return;
    io.observe(el);
  });

  /* scroll progress + side line */
  const bar=document.createElement('div');bar.className='sp';
  const sl=document.createElement('div');sl.className='sl';sl.innerHTML='<b></b><i></i>';
  body.append(bar,sl);
  const prog=()=>{const m=document.documentElement.scrollHeight-innerHeight,p=m>0?Math.min(1,scrollY/m):0;bar.style.transform=`scaleX(${p})`;sl.style.setProperty('--p',p)};
  addEventListener('scroll',prog,{passive:true});prog();

  /* cursor ring + magnetic buttons */
  if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduce){
    const r=document.createElement('div');r.className='cr';body.append(r);
    let tx=0,ty=0,x=0,y=0;
    addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;r.classList.add('on')});
    (function f(){x+=(tx-x)*.18;y+=(ty-y)*.18;r.style.transform=`translate(${x}px,${y}px)`;requestAnimationFrame(f)})();
    document.addEventListener('pointerover',e=>r.classList.toggle('hot',!!e.target.closest('a,button,.pcard,.col,input,select,textarea')));
    $$('.btn').forEach(b=>{
      b.addEventListener('pointermove',e=>{const q=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-q.left-q.width/2)*.12}px,${(e.clientY-q.top-q.height/2)*.2}px)`});
      b.addEventListener('pointerleave',()=>b.style.transform='');
    });
  }

  /* page leave transition */
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button||a.target||reduce)return;
    const u=new URL(a.href,location.href);
    if(!/^(https?|file):$/.test(u.protocol)||u.origin!==location.origin)return;
    if(u.pathname===location.pathname&&(u.hash||u.search===location.search))return;
    e.preventDefault();store.set('pp-nav','1');body.classList.add('leave');setTimeout(()=>{location.href=a.href},280);
  });
  addEventListener('pageshow',e=>{if(e.persisted)body.classList.remove('leave')});

  /* start: every load plays the intro. Fresh visits get the welcome popup first (with the saved name),
     pages opened from the header links and back/forward skip the popup but keep the intro. */
  const saved=local.get('pp-name')||'';
  const navType=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0]||{}).type;
  const internal=(store.get('pp-nav')==='1'||navType==='back_forward')&&!params.has('welcome');
  store.set('pp-nav','');
  body.classList.add('lock');
  if(internal)intro(()=>ready(saved),true);
  else welcome(saved,ready);
});
})();
