/* Perfume Paragon 3D layer (three.js).
   One fixed WebGL canvas draws real 3D glass perfume bottles into the page:
   hero, feature, every product card, collection tiles, and a drag-to-rotate viewer on product pages.
   If WebGL is not available, the flat SVG bottles stay visible. */
(()=>{
if(!window.THREE)return;
const T=THREE,TAU=Math.PI*2;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

document.addEventListener('DOMContentLoaded',()=>{
  const canvas=document.createElement('canvas');canvas.id='gl';canvas.setAttribute('aria-hidden','true');
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});if(!renderer.getContext())throw 0}catch(e){return}
  document.body.append(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<720?1.5:2));
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.85;
  renderer.autoClear=false;renderer.setClearColor(0x000000,0);
  let W=innerWidth,H=innerHeight;
  const fit=()=>{W=innerWidth;H=innerHeight;renderer.setSize(W,H,false)};fit();addEventListener('resize',fit);

  /* ---------- studio environment for reflections ---------- */
  function makeEnv(){
    const s=new T.Scene();
    const geo=new T.SphereGeometry(50,32,16),pos=geo.attributes.position,cols=[];
    const top=new T.Color('#d9c9ad'),bot=new T.Color('#1a120a');
    for(let i=0;i<pos.count;i++){const c=bot.clone().lerp(top,pos.getY(i)/50*.5+.5);cols.push(c.r,c.g,c.b)}
    geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    s.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true})));
    [[-22,10,12,8,26,5],[22,4,-6,6,22,4],[0,34,0,30,6,7],[0,2,-32,34,10,3],[14,-6,26,4,18,3]].forEach(([x,y,z,w,h,k])=>{
      const m=new T.MeshBasicMaterial({side:T.DoubleSide});m.color.setScalar(k*.45);
      const p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.lookAt(0,0,0);s.add(p);
    });
    const pm=new T.PMREMGenerator(renderer);const rt=pm.fromScene(s,.02);pm.dispose();return rt.texture;
  }
  const env=makeEnv();

  /* ---------- the bottle ---------- */
  function rrect(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);
    s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);
    s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);
    s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s}
  function rbox(w,h,d,r,b){
    const g=new T.ExtrudeGeometry(rrect(w-2*b,h-2*b,r),{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:6,curveSegments:14});
    g.translate(0,0,-(d-2*b)/2);return g}

  const glassMat=new T.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:.04,transparent:true,opacity:.2,clearcoat:1,clearcoatRoughness:.03,envMap:env,envMapIntensity:1.2,depthWrite:false});
  const baseMat=new T.MeshPhysicalMaterial({color:0xfff6e6,metalness:0,roughness:.05,transparent:true,opacity:.35,clearcoat:1,envMap:env,envMapIntensity:1.1,depthWrite:false});
  const liqMat=new T.MeshPhysicalMaterial({color:0x7a1f2b,roughness:.18,metalness:.05,clearcoat:.7,envMap:env,envMapIntensity:.55,emissive:0x7a1f2b,emissiveIntensity:.12});
  const goldMat=new T.MeshStandardMaterial({color:new T.Color('#c99a3a').convertSRGBToLinear(),metalness:1,roughness:.28,envMap:env,envMapIntensity:1.0});
  const darkMat=new T.MeshStandardMaterial({color:new T.Color('#1d1710').convertSRGBToLinear(),metalness:.85,roughness:.35,envMap:env,envMapIntensity:.8});

  const bot=new T.Group(),rig=new T.Group();bot.add(rig);
  const liquid=new T.Mesh(rbox(2.3,2.5,1.1,.26,.08),liqMat);liquid.position.y=-.2;
  const glass=new T.Mesh(rbox(2.7,3.3,1.5,.36,.12),glassMat);glass.renderOrder=2;
  const slab=new T.Mesh(rbox(2.5,.36,1.3,.1,.05),baseMat);slab.position.y=-1.42;slab.renderOrder=2;
  const neck=new T.Mesh(new T.CylinderGeometry(.34,.4,.5,40),goldMat);neck.position.y=1.9;
  const collar=new T.Mesh(new T.CylinderGeometry(.5,.5,.14,48),goldMat);collar.position.y=1.7;
  const cap=new T.Mesh(new T.CylinderGeometry(.78,.78,1.05,6),goldMat);cap.position.y=2.55;cap.rotation.y=Math.PI/6;
  const capTop=new T.Mesh(new T.CylinderGeometry(.82,.82,.08,6),goldMat);capTop.position.y=3.1;capTop.rotation.y=Math.PI/6;
  const capRing=new T.Mesh(new T.TorusGeometry(.8,.025,12,6),goldMat);capRing.rotation.x=Math.PI/2;capRing.rotation.z=Math.PI/6;capRing.position.y=2.1;
  const labelMat=new T.MeshBasicMaterial({transparent:true,toneMapped:false});
  const label=new T.Mesh(new T.PlaneGeometry(1.9,1.425),labelMat);label.position.set(0,-.25,.79);
  rig.add(liquid,glass,slab,neck,collar,cap,capTop,capRing,label);
  rig.position.y=-.82;

  /* soft shadow */
  const sc=document.createElement('canvas');sc.width=sc.height=128;
  const sx=sc.getContext('2d'),sg=sx.createRadialGradient(64,64,4,64,64,62);sg.addColorStop(0,'rgba(20,10,0,.55)');sg.addColorStop(1,'rgba(20,10,0,0)');sx.fillStyle=sg;sx.fillRect(0,0,128,128);
  const shadow=new T.Mesh(new T.PlaneGeometry(4.2,4.2),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-2.47;bot.add(shadow);

  /* podium + orbiting rings (large slots only) */
  const podium=new T.Group();
  const disc=new T.Mesh(new T.CylinderGeometry(2.3,2.45,.28,72),darkMat);disc.position.y=-2.62;
  const edge=new T.Mesh(new T.TorusGeometry(2.31,.03,12,96),goldMat);edge.rotation.x=Math.PI/2;edge.position.y=-2.48;
  podium.add(disc,edge);bot.add(podium);
  const orbit=new T.Group();
  const r1=new T.Mesh(new T.TorusGeometry(3.05,.014,8,160),goldMat),r2=new T.Mesh(new T.TorusGeometry(3.3,.01,8,160),goldMat);
  r1.rotation.set(1.25,0,.35);r2.rotation.set(1.9,.3,-.4);
  const orbs=[];for(let i=0;i<7;i++){const m=new T.Mesh(new T.SphereGeometry(.07+.03*(i%3),16,12),goldMat);orbs.push(m);orbit.add(m)}
  orbit.add(r1,r2);bot.add(orbit);

  const bScene=new T.Scene();bScene.add(bot);
  bScene.add(new T.AmbientLight(0xfff0d8,.35));
  const key=new T.DirectionalLight(0xfff0d0,1.3);key.position.set(4,6,7);bScene.add(key);
  const rim=new T.DirectionalLight(0xc9a463,1.0);rim.position.set(-6,3,-5);bScene.add(rim);
  const front=new T.PointLight(0xffe0b0,.6,30);front.position.set(0,1,9);bScene.add(front);
  const cam=new T.PerspectiveCamera(28,1,.1,100);

  /* label textures */
  const labels=new Map();
  function labelTex(title,sub){
    const k=title+'|'+sub;if(labels.has(k))return labels.get(k);
    const c=document.createElement('canvas');c.width=512;c.height=384;const x=c.getContext('2d');
    x.strokeStyle='#e8cf92';x.lineWidth=3;x.strokeRect(12,12,488,360);x.lineWidth=1;x.strokeRect(24,24,464,336);
    x.fillStyle='#f6e7c4';x.textAlign='center';
    x.font='600 78px "Cormorant Garamond",Georgia,serif';x.fillText(title.split('').join(' '),256,170);
    x.fillRect(196,196,120,2);
    let fs=44;x.font=`italic 500 ${fs}px "Cormorant Garamond",Georgia,serif`;
    while(x.measureText(sub).width>420&&fs>20){fs-=2;x.font=`italic 500 ${fs}px "Cormorant Garamond",Georgia,serif`}
    x.fillText(sub,256,262);
    x.font='400 20px Jost,sans-serif';x.fillStyle='#e8cf92';x.fillText('L U X U R Y   P E R F U M E',256,322);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;labels.set(k,t);return t;
  }
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{labels.forEach(t=>t.dispose());labels.clear()});

  /* ---------- background dust (3D particles with depth) ---------- */
  const dScene=new T.Scene(),dCam=new T.PerspectiveCamera(50,1,.1,100);dCam.position.z=14;
  const N=innerWidth<720?110:240,dp=new Float32Array(N*3),dv=new Float32Array(N);
  for(let i=0;i<N;i++){dp[i*3]=(Math.random()-.5)*30;dp[i*3+1]=(Math.random()-.5)*18;dp[i*3+2]=(Math.random()-.5)*14;dv[i]=Math.random()*.5+.15}
  const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
  const pc=document.createElement('canvas');pc.width=pc.height=64;const px=pc.getContext('2d'),pg=px.createRadialGradient(32,32,0,32,32,32);
  pg.addColorStop(0,'rgba(190,140,50,1)');pg.addColorStop(.45,'rgba(190,140,50,.45)');pg.addColorStop(1,'rgba(190,140,50,0)');px.fillStyle=pg;px.fillRect(0,0,64,64);
  const dust=new T.Points(dg,new T.PointsMaterial({map:new T.CanvasTexture(pc),size:.17,transparent:true,opacity:.6,depthWrite:false,sizeAttenuation:true}));
  dScene.add(dust);

  /* ---------- slots: page elements that get a 3D bottle ---------- */
  const states=new WeakMap();let slots=[],dirty=true,hoverCard=null,readyFlag=document.body.classList.contains('ready');
  document.addEventListener('pp-ready',()=>readyFlag=true);
  const params=new URLSearchParams(location.search);
  const prod=id=>typeof find==='function'?find(id):null;
  function st(el,init){let s=states.get(el);if(!s){s=Object.assign({yaw:0,vel:0,born:-1,drag:false},init);states.set(el,s)}return s}

  function scan(){
    slots=[];
    const add=(el,o)=>slots.push(Object.assign({el,st:st(el,{})},o));
    const hero=$('.hero .stage');
    if(hero)add(hero,{kind:'hero',color:'#7a1f2b',title:'PARAGON',sub:'Royale Extrait',cw:6.7,ch:6,fill:.92,pod:true,orbit:true,pad:.1,wait:true});
    const feat=$('.feature .stage');
    if(feat)add(feat,{kind:'feat',color:'#7a1f2b',title:'PARAGON',sub:'Royale Extrait',cw:6.7,ch:6,fill:.92,pod:true,orbit:true,pad:.08});
    const pd=$('.pd .stage');
    if(pd){const p=prod(params.get('id'))||(typeof PRODUCTS!=='undefined'?PRODUCTS[0]:null);
      add(pd,{kind:'view',color:p?p.color:'#7a1f2b',title:'PARAGON',sub:p?p.name:'Royale',cw:6.7,ch:6,fill:.92,pod:true,orbit:true,pad:.08,drag:true})}
    $$('.pimg').forEach(el=>{
      const a=el.closest('a'),id=a?new URL(a.href,location.href).searchParams.get('id'):null,p=prod(id);
      add(el,{kind:'card',card:a,color:p?p.color:'#7a1f2b',title:'PARAGON',sub:p?p.name:'Royale',cw:3,ch:4.9,fill:.7})});
    $$('.col').forEach(el=>{
      const c=new T.Color(getComputedStyle(el).getPropertyValue('--c1').trim()||'#7a1f2b').lerp(new T.Color('#ffffff'),.18);
      add(el,{kind:'col',card:el,color:'#'+c.getHexString(),title:'PARAGON',sub:(el.querySelector('span')||{}).textContent||'Collection',cw:3,ch:4.9,fill:.5,shift:.17})});
    /* drag handlers */
    slots.forEach(s=>{
      if(!s.drag||s.el._dragBound)return;s.el._dragBound=true;
      s.el.style.touchAction='pan-y';let lx=0;
      s.el.addEventListener('pointerdown',e=>{s.st.drag=true;lx=e.clientX;s.el.setPointerCapture(e.pointerId)});
      s.el.addEventListener('pointermove',e=>{if(!s.st.drag)return;const dx=e.clientX-lx;lx=e.clientX;s.st.yaw+=dx*.012;s.st.vel=dx*.012});
      const up=()=>{s.st.drag=false};s.el.addEventListener('pointerup',up);s.el.addEventListener('pointercancel',up);
    });
    if(pd&&!$('.hint',pd))pd.insertAdjacentHTML('beforeend','<span class="hint">Drag to rotate</span>');
  }
  new MutationObserver(()=>{dirty=true}).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('pointerover',e=>{hoverCard=e.target.closest?e.target.closest('.pcard,.col'):null});

  let mx=0,my=0,tmx=0,tmy=0;
  addEventListener('pointermove',e=>{tmx=e.clientX/W*2-1;tmy=e.clientY/H*2-1});
  let lastScroll=scrollY;

  const eo=t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};

  document.body.classList.add('has3d');
  let last=performance.now()/1000;
  function frame(now){
    requestAnimationFrame(frame);
    const t=now/1000,dt=Math.min(.05,t-last);last=t;
    if(dirty){scan();dirty=false}
    mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;
    const dScroll=scrollY-lastScroll;lastScroll=scrollY;

    renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);renderer.clear(true,true,true);
    /* dust pass */
    dCam.aspect=W/H;dCam.updateProjectionMatrix();
    for(let i=0;i<N;i++){
      dp[i*3+1]+=dv[i]*dt*(reduce?0:1)+dScroll*.012;
      if(dp[i*3+1]>9)dp[i*3+1]-=18;else if(dp[i*3+1]<-9)dp[i*3+1]+=18;
    }
    dg.attributes.position.needsUpdate=true;
    dust.rotation.y=Math.sin(t*.1)*.25+mx*.15;dust.rotation.x=my*.06;
    renderer.render(dScene,dCam);

    renderer.setScissorTest(true);
    for(const s of slots){
      if(s.wait&&!readyFlag)continue;
      const r=s.el.getBoundingClientRect();
      if(r.bottom<0||r.top>H||r.right<0||r.left>W||r.width<24||r.height<24)continue;
      const px=r.width*(s.pad||0),py=r.height*(s.pad||0);
      const x=r.left-px,y=r.top-py,w=r.width+2*px,h=r.height+2*py;
      const sx0=Math.max(0,x),sx1=Math.min(W,x+w),sy0=Math.max(0,H-(y+h)),sy1=Math.min(H,H-y);
      if(sx1-sx0<=0||sy1-sy0<=0)continue;
      const S=s.st;
      if(S.born<0)S.born=t;
      const age=t-S.born,ent=reduce?1:Math.max(.001,eo(Math.min(1,age/(s.kind==='hero'?1.8:1.1))));
      const entering=reduce?0:Math.max(0,1-Math.min(1,age/(s.kind==='hero'?1.8:1.1)));
      const hov=!!s.card&&hoverCard===s.card;

      /* motion per kind */
      let yaw;
      if(s.kind==='hero'){yaw=Math.sin(t*.5)*.85+scrollY*.0035+mx*.5}
      else if(s.kind==='feat'){S.yaw+=dt*(reduce?0:.5);yaw=S.yaw+mx*.25}
      else if(s.kind==='view'){if(!S.drag){S.vel*=.94;S.yaw+=S.vel+dt*(reduce?0:.28)}yaw=S.yaw}
      else{
        if(hov&&!reduce)S.yaw+=dt*2.2;
        else{const base=Math.round(S.yaw/TAU)*TAU,target=base+(reduce?0:Math.sin(t*.6+s.el.offsetLeft*.01)*.38);S.yaw+=(target-S.yaw)*Math.min(1,dt*5)}
        yaw=S.yaw;
      }
      bot.rotation.y=yaw+entering*TAU*1.25;
      bot.rotation.x=(s.kind==='hero'||s.kind==='view'?-my*.12:0);
      bot.rotation.z=0;
      bot.scale.setScalar(ent);
      liqMat.color.set(s.color).convertSRGBToLinear();liqMat.emissive.copy(liqMat.color);
      labelMat.map=labelTex(s.title,s.sub);labelMat.needsUpdate=true;
      podium.visible=!!s.pod;orbit.visible=!!s.orbit;
      if(s.orbit){orbit.rotation.y=t*.35;r1.rotation.z=.35+t*.25;r2.rotation.z=-.4-t*.18;
        orbs.forEach((m,i)=>{const a=t*(.5+i*.07)+i*.9,rad=3.05+(i%2)*.25;m.position.set(Math.cos(a)*rad,Math.sin(a*1.3+i)*1.4,Math.sin(a)*rad)})}
      /* framing */
      const aspect=w/h,visH=Math.max(s.ch/s.fill,s.cw/(s.fill*aspect));
      const d=visH/2/Math.tan(cam.fov*Math.PI/360);
      cam.aspect=aspect;cam.position.set(0,d*.1,d);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
      bot.position.y=(s.shift||0)*visH+(s.pod?0.35:0)*0;
      renderer.setViewport(x,H-(y+h),w,h);
      renderer.setScissor(sx0,sy0,sx1-sx0,sy1-sy0);
      renderer.clearDepth();
      renderer.render(bScene,cam);
    }
  }
  requestAnimationFrame(frame);

  /* gentle 3D tilt on a few panels */
  if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduce)
    $$('.promo,.hero .tag').forEach(el=>{
      el.addEventListener('pointermove',e=>{const q=el.getBoundingClientRect(),x=(e.clientX-q.left)/q.width-.5,y=(e.clientY-q.top)/q.height-.5;el.style.transform=`perspective(800px) rotateY(${x*12}deg) rotateX(${-y*12}deg)`});
      el.addEventListener('pointerleave',()=>el.style.transform='');
    });
});
})();
