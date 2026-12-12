/* Perfume Paragon: shared data, layout, cart and page logic.
   Edit PRODUCTS below to change names, prices and notes. */
const CURRENCY = 'Rs.';
const FREE_OVER = 15000;
const CONTACT_EMAIL = 'mw159214@gmail.com'; // change this to the store's real email

const PRODUCTS = [
  {id:'paragon-royale',name:'Paragon Royale Extrait',cat:['luxury','unisex'],tags:['bestseller'],price:24500,size:'50 ml',color:'#7a1f2b',
   sub:'Extrait de parfum',desc:'Saffron-touched Bulgarian rose and aged oud over a deep amber and sandalwood base. Our most concentrated fragrance, composed to last.',
   notes:{Top:'Saffron, bergamot',Heart:'Bulgarian rose, aged oud',Base:'Amber, sandalwood'},stock:true},
  {id:'oud-horizon',name:'Oud Horizon',cat:['unisex','luxury'],tags:['new','bestseller'],price:19500,size:'50 ml',color:'#4a2a17',
   sub:'Eau de parfum',desc:'A warm, resinous oud opened by cardamom and softened with smoked vanilla.',
   notes:{Top:'Cardamom, pink pepper',Heart:'Oud, incense',Base:'Smoked vanilla, musk'},stock:true},
  {id:'azure-voyager',name:'Azure Voyager',cat:['men'],tags:['new'],price:12500,size:'100 ml',color:'#13506e',
   sub:'Eau de parfum',desc:'A clean aquatic freshness with citrus, sea salt and a cedar finish for everyday wear.',
   notes:{Top:'Bergamot, sea salt',Heart:'Lavender, geranium',Base:'Cedar, ambergris'},stock:true},
  {id:'amber-blossom',name:'Amber Blossom',cat:['women'],tags:['new'],price:13800,size:'75 ml',color:'#b2641f',
   sub:'Eau de parfum',desc:'Golden amber wrapped in orange blossom and jasmine, soft and glowing.',
   notes:{Top:'Mandarin, neroli',Heart:'Orange blossom, jasmine',Base:'Amber, tonka bean'},stock:true},
  {id:'golden-iris',name:'Golden Iris',cat:['women','unisex'],tags:['new'],price:14500,size:'75 ml',color:'#8c7324',
   sub:'Eau de parfum',desc:'Powdery iris butter with a quiet glow of honeyed woods.',
   notes:{Top:'Pear, white pepper',Heart:'Iris, honey',Base:'Sandalwood, white musk'},stock:true},
  {id:'midnight-vetiver',name:'Midnight Vetiver',cat:['men'],tags:['bestseller'],price:11800,size:'100 ml',color:'#1f2f2a',
   sub:'Eau de parfum',desc:'Dark green vetiver with black pepper and leather, made for evenings.',
   notes:{Top:'Black pepper, grapefruit',Heart:'Vetiver, leather',Base:'Patchouli, oakmoss'},stock:true},
  {id:'rose-aurelle',name:'Rose Aurelle',cat:['women'],tags:['bestseller'],price:12900,size:'75 ml',color:'#a64261',
   sub:'Eau de parfum',desc:'Dewy Damask rose, raspberry and a creamy musk trail.',
   notes:{Top:'Raspberry, lychee',Heart:'Damask rose, peony',Base:'Cream musk, cedar'},stock:true},
  {id:'santal-noir',name:'Santal Noir',cat:['unisex'],tags:['bestseller'],price:15200,size:'75 ml',color:'#3b2a22',
   sub:'Eau de parfum',desc:'Creamy sandalwood, cocoa and a thread of dark smoke.',
   notes:{Top:'Cocoa, cardamom',Heart:'Sandalwood, iris',Base:'Smoke, vanilla'},stock:false},
  {id:'discovery-set',name:'The Discovery Set',cat:['gift-sets'],tags:['bestseller'],price:9800,size:'4 x 10 ml',color:'#6b5a3a',
   sub:'Gift box of four',desc:'Four of our most loved scents in travel sprays, in a gift box. The easiest place to start.',
   notes:{Includes:'Oud Horizon, Azure Voyager, Amber Blossom, Rose Aurelle'},stock:true},
  {id:'signature-trio',name:'The Signature Trio',cat:['gift-sets'],tags:[],price:34900,size:'3 x 50 ml',color:'#2c2a3d',
   sub:'Full-size gift trio',desc:'Three full-size signatures presented in a keepsake box.',
   notes:{Includes:'Paragon Royale, Oud Horizon, Golden Iris'},stock:true}
];
const CATS = {men:'Men',women:'Women',unisex:'Unisex',luxury:'Luxury','gift-sets':'Gift Sets'};
const money = n => CURRENCY + ' ' + n.toLocaleString('en-US');
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const find = id => PRODUCTS.find(p=>p.id===id);

let _g=0;
function bottle(color,label='PARAGON'){
  const i=++_g;
  return `<svg viewBox="0 0 120 220" role="img" aria-label="Perfume bottle"><defs>
  <linearGradient id="b${i}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".22" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
  <linearGradient id="g${i}" x1="0" x2="1"><stop offset="0" stop-color="#8a6a22"/><stop offset=".35" stop-color="#f1d58f"/><stop offset=".7" stop-color="#b8903a"/><stop offset="1" stop-color="#7a5c1c"/></linearGradient></defs>
  <rect x="42" y="4" width="36" height="46" rx="4" fill="url(#g${i})"/>
  <rect x="50" y="50" width="20" height="12" fill="url(#g${i})"/>
  <rect x="8" y="62" width="104" height="152" rx="14" fill="${color}"/>
  <rect x="8" y="62" width="104" height="152" rx="14" fill="url(#b${i})"/>
  <rect x="18" y="106" width="84" height="66" fill="none" stroke="#e8cf92" stroke-width=".8" opacity=".85"/>
  <text x="60" y="135" text-anchor="middle" font-family="Cormorant Garamond,Georgia,serif" font-weight="600" font-size="11" letter-spacing="1.6" fill="#f6e7c4">${label}</text>
  <line x1="46" y1="143" x2="74" y2="143" stroke="#e8cf92" stroke-width=".6"/>
  <text x="60" y="156" text-anchor="middle" font-family="Jost,sans-serif" font-size="4.6" letter-spacing="1" fill="#e8cf92">LUXURY PERFUME</text></svg>`;
}

/* cart */
let cart=[];
try{cart=JSON.parse(localStorage.getItem('pp-cart')||'[]')}catch(e){}
const saveCart=()=>{try{localStorage.setItem('pp-cart',JSON.stringify(cart))}catch(e){}};
function toast(t){const el=$('.toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2200)}
function addToCart(id,q=1){
  const l=cart.find(x=>x.id===id);l?l.q+=q:cart.push({id,q});
  saveCart();renderCart();toast('Added to your bag');
}
function renderCart(){
  const n=cart.reduce((a,l)=>a+l.q,0);
  $$('.cartbtn b').forEach(b=>b.textContent=n);
  const total=cart.reduce((a,l)=>a+find(l.id).price*l.q,0);
  $('.dl').innerHTML=cart.length?cart.map(l=>{const p=find(l.id);return `<div class="li"><div class="t">${bottle(p.color)}</div><div><h4>${p.name}</h4><small>${p.size} · Qty ${l.q}</small><button data-rm="${p.id}">Remove</button></div><div class="price">${money(p.price*l.q)}</div></div>`}).join(''):'<p class="cempty">Your bag is empty.</p>';
  $('.tot b:last-child').textContent=money(total);
  $('.df small').textContent=total>=FREE_OVER?'Your order qualifies for free delivery.':`Free delivery on orders over ${money(FREE_OVER)}.`;
  $('.df .btn').style.display=cart.length?'block':'none';
}
const setCart=o=>document.body.classList.toggle('cart-open',o);

/* shared layout */
function layout(active){
  document.body.insertAdjacentHTML('afterbegin',`
  <a class="skip" href="#main">Skip to content</a>
  <div class="bar">FREE DELIVERY ON ORDERS OVER ${money(FREE_OVER).toUpperCase()}</div>
  <header class="site"><div class="wrap hrow">
    <div style="display:flex;align-items:center;gap:20px">
      <button class="burger" aria-label="Open menu"><span></span></button>
      <nav class="nav" aria-label="Main">
        <a href="shop.html" class="${active==='shop'?'on':''}">Shop</a>
        <a href="shop.html?cat=luxury">Luxury</a>
        <a href="shop.html?cat=gift-sets">Gift sets</a>
        <a href="contact.html" class="${active==='contact'?'on':''}">Contact</a>
      </nav></div>
    <a class="logo" href="index.html">Paragon<small>PERFUMES</small></a>
    <div class="hright"><button class="cartbtn" aria-label="Open bag">Bag <b>0</b></button></div>
  </div></header>
  <div class="veil"></div>
  <aside class="drawer" aria-label="Shopping bag"><div class="dh"><h3>Your bag</h3><button data-close aria-label="Close bag">×</button></div>
    <div class="dl"></div>
    <div class="df"><div class="tot"><span>Subtotal</span><b></b></div><small></small><a class="btn full" href="contact.html?subject=order">Place order</a></div></aside>
  <div class="toast" role="status"></div>`);
  document.body.insertAdjacentHTML('beforeend',`
  <footer class="site"><div class="wrap">
    <div class="fgrid">
      <div><a class="logo" href="index.html">Paragon</a><p>Luxury perfumes for men, women and unisex, plus rare extraits and gift sets.</p></div>
      <div><h4>Shop</h4><ul><li><a href="shop.html?cat=men">Men</a></li><li><a href="shop.html?cat=women">Women</a></li><li><a href="shop.html?cat=unisex">Unisex</a></li><li><a href="shop.html?cat=luxury">Luxury</a></li></ul></div>
      <div><h4>Gifting</h4><ul><li><a href="shop.html?cat=gift-sets">Gift sets</a></li><li><a href="shop.html?tag=new">New arrivals</a></li><li><a href="shop.html?tag=bestseller">Best sellers</a></li></ul></div>
      <div><h4>Help</h4><ul><li><a href="contact.html">Contact us</a></li><li><a href="contact.html">Helping you choose</a></li><li><a href="contact.html?subject=order">Orders</a></li></ul></div>
    </div>
    <div class="copy"><span>© ${new Date().getFullYear()} Perfume Paragon. All rights reserved.</span><span>Crafted with care</span></div>
  </div></footer>`);
  document.addEventListener('click',e=>{
    if(e.target.closest('.cartbtn'))setCart(true);
    if(e.target.closest('[data-close]')||e.target.matches('.veil')){setCart(false);document.body.classList.remove('menu-open')}
    if(e.target.closest('.burger'))document.body.classList.add('menu-open');
    const rm=e.target.closest('[data-rm]');
    if(rm){cart=cart.filter(l=>l.id!==rm.dataset.rm);saveCart();renderCart()}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){setCart(false);document.body.classList.remove('menu-open')}});
  renderCart();
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});
  $$('.rv').forEach(el=>io.observe(el));
}

function card(p){
  const badge=!p.stock?'<span class="badge out">Sold out</span>':p.tags.includes('new')?'<span class="badge">New</span>':'';
  return `<a class="pcard rv" href="product.html?id=${p.id}"><div class="pimg">${badge}${bottle(p.color)}<span class="quick">View fragrance</span></div>
  <div class="pmeta"><div><h3>${p.name}</h3><small>${p.sub} · ${p.size}</small></div><span class="price">${money(p.price)}</span></div></a>`;
}
const params=new URLSearchParams(location.search);

/* page: home */
function home(){
  $('#best').innerHTML=PRODUCTS.filter(p=>p.tags.includes('bestseller')&&!p.cat.includes('gift-sets')).slice(0,4).map(card).join('');
  $('#fresh').innerHTML=PRODUCTS.filter(p=>p.tags.includes('new')).slice(0,4).map(card).join('');
  const cc={men:'#13506e',women:'#a64261',unisex:'#4a2a17',luxury:'#7a1f2b','gift-sets':'#2c2a3d'};
  $('#cols').innerHTML=Object.entries(CATS).map(([k,v])=>`<a class="col rv" href="shop.html?cat=${k}" style="--c1:${cc[k]}">${bottle('#ffffff22')}<div><span>${v}</span><small>Shop now</small></div></a>`).join('');
  $('#heroBottle').innerHTML=bottle('#7a1f2b','PARAGON');
  $('#featBottle').innerHTML=bottle('#7a1f2b','ROYALE');
}

/* page: shop */
function shop(){
  const state={cats:new Set(params.get('cat')?[params.get('cat')]:[]),tag:params.get('tag')||'',stock:false,max:'all',sort:'featured'};
  $('#catOpts').innerHTML=Object.entries(CATS).map(([k,v])=>`<label class="opt"><input type="checkbox" value="${k}" ${state.cats.has(k)?'checked':''}> ${v}<em>${PRODUCTS.filter(p=>p.cat.includes(k)).length}</em></label>`).join('');
  const sorts={featured:()=>0,best:(a,b)=>b.tags.includes('bestseller')-a.tags.includes('bestseller'),new:(a,b)=>b.tags.includes('new')-a.tags.includes('new'),az:(a,b)=>a.name.localeCompare(b.name),za:(a,b)=>b.name.localeCompare(a.name),lo:(a,b)=>a.price-b.price,hi:(a,b)=>b.price-a.price};
  function draw(){
    let list=PRODUCTS.filter(p=>(!state.cats.size||p.cat.some(c=>state.cats.has(c)))&&(!state.tag||p.tags.includes(state.tag))&&(!state.stock||p.stock)&&(state.max==='all'||p.price<=+state.max));
    list=list.sort(sorts[state.sort]);
    $('#grid').innerHTML=list.length?list.map(card).join(''):'<p class="empty">No fragrances match these filters.</p>';
    $('#count').textContent=list.length+(list.length===1?' fragrance':' fragrances');
    const t=state.cats.size===1?CATS[[...state.cats][0]]:state.tag==='new'?'New arrivals':state.tag==='bestseller'?'Best sellers':'All Fragrances';
    $('#ptitle').textContent=t;document.title=t+' | Perfume Paragon';
    $$('#grid .rv').forEach(el=>el.classList.add('in'));
  }
  $('#catOpts').addEventListener('change',e=>{e.target.checked?state.cats.add(e.target.value):state.cats.delete(e.target.value);state.tag='';draw()});
  $('#price').addEventListener('change',e=>{state.max=e.target.value;draw()});
  $('#stock').addEventListener('change',e=>{state.stock=e.target.checked;draw()});
  $('#sort').addEventListener('change',e=>{state.sort=e.target.value;draw()});
  $('.fbtn').addEventListener('click',()=>$('.filters').classList.toggle('open'));
  draw();
}

/* page: product */
function product(){
  const p=find(params.get('id'))||PRODUCTS[0];
  document.title=p.name+' | Perfume Paragon';
  $('#pimg').innerHTML=bottle(p.color);
  $('#pname').textContent=p.name;
  $('#psub').textContent=`${p.sub} · ${p.size}`;
  $('#pprice').textContent=money(p.price);
  $('#pdesc').textContent=p.desc;
  $('#pnotes').innerHTML=Object.entries(p.notes).map(([k,v])=>`<li><span>${k}</span>${v}</li>`).join('');
  $('#cname').textContent=CATS[p.cat[0]];$('#cname').href='shop.html?cat='+p.cat[0];$('#cur').textContent=p.name;
  const st=$('#pstock');st.textContent=p.stock?'In stock':'Currently sold out';st.classList.toggle('out',!p.stock);
  let q=1;const qs=$('#q');
  $('#minus').onclick=()=>{q=Math.max(1,q-1);qs.textContent=q};
  $('#plus').onclick=()=>{q=Math.min(10,q+1);qs.textContent=q};
  const add=$('#add');
  if(!p.stock){add.textContent='Sold out';add.disabled=true;add.style.opacity='.5'}
  add.onclick=()=>{addToCart(p.id,q);setCart(true)};
  $('#related').innerHTML=PRODUCTS.filter(x=>x.id!==p.id&&x.cat.some(c=>p.cat.includes(c))).concat(PRODUCTS).filter((x,i,a)=>x.id!==p.id&&a.indexOf(x)===i).slice(0,4).map(card).join('');
}

/* page: contact */
function contact(){
  if(params.get('subject')==='order'){
    const lines=cart.map(l=>{const p=find(l.id);return p?`- ${p.name} (${p.size}) x ${l.q} = ${money(p.price*l.q)}`:''}).filter(Boolean);
    const total=cart.reduce((a,l)=>a+(find(l.id)?find(l.id).price*l.q:0),0);
    $('#msg').value=lines.length?`I would like to order:\n${lines.join('\n')}\n\nTotal: ${money(total)}\n\nDelivery address:\n`:'Order reference (if any): \n\nItems and quantity: ';
  }
  $('#cf').addEventListener('submit',e=>{
    e.preventDefault();
    const f=new FormData(e.target);
    const body=`Name: ${f.get('name')}\nEmail: ${f.get('email')}\nPhone: ${f.get('phone')||'-'}\n\n${f.get('message')}`;
    location.href=`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Message from '+f.get('name'))}&body=${encodeURIComponent(body)}`;
    $('#ok').textContent='Thank you. Your email app should open with your message ready to send.';
  });
  $('#mail').textContent=CONTACT_EMAIL;$('#mail').href='mailto:'+CONTACT_EMAIL;
}

/* shared: newsletter */
function newsletter(){
  const f=$('#nf');if(!f)return;
  f.addEventListener('submit',e=>{e.preventDefault();$('#nmsg').textContent='Thank you for subscribing.';f.reset()});
}

document.addEventListener('DOMContentLoaded',()=>{
  const page=document.body.dataset.page;
  layout(page);
  ({home,shop,product,contact}[page]||(()=>{}))();
  newsletter();
  $$('.rv').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight)el.classList.add('in')});
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.1});
  $$('.rv:not(.in)').forEach(el=>io.observe(el));
});
