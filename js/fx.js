/* Cruzada Omega · partículas por sección (canvas 2D, una capa por sección).
   Solo se anima la sección visible; en "reducir movimiento" se dibuja un fotograma fijo. */
(()=>{
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
const small=matchMedia("(max-width:820px)").matches;
const R=Math.random,TAU=Math.PI*2;
const sprites={};
// Sprite de resplandor: círculo con degradado, se pinta una vez y se reutiliza
const glow=(c,s=64)=>{const k=c+s;if(sprites[k])return sprites[k];const e=document.createElement("canvas");e.width=e.height=s;const x=e.getContext("2d"),g=x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
  g.addColorStop(0,`rgba(${c},1)`);g.addColorStop(.35,`rgba(${c},.45)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(0,0,s,s);return sprites[k]=e};
const TYPES={
 // niebla y humo: manchas grandes que suben y se deshacen
 fog:{n:7,make(L,w,h){const s=(L.size||340)*(.7+R()*.8);return{x:rx(L,w),y:ry(L,h)+s*.3,s,vx:(R()-.5)*14,vy:-(6+R()*12),a:(L.alpha||.12)*(.5+R()*.5),life:0,max:14+R()*14,c:pick(L.colors)}},
  draw(c,p,L){const k=Math.sin(Math.min(1,p.life/p.max)*Math.PI);c.globalAlpha=p.a*k;const s=p.s*(1+p.life/p.max*.35);c.drawImage(glow(p.c,128),p.x-s/2,p.y-s/2,s,s)}},
 // brasas que suben con vaivén
 ember:{n:34,make(L,w,h){const s=1.2+R()*2.4;return{x:rx(L,w),y:L.y?ry(L,h):h+8,s,vx:(R()-.5)*14,vy:-(26+R()*50),ph:R()*TAU,a:.5+R()*.5,life:0,max:(h/ (30+R()*40)),c:pick(L.colors)}},
  draw(c,p){const k=Math.min(1,Math.min(p.life*3,(p.max-p.life))/1.2);c.globalAlpha=Math.max(0,p.a*k);const s=p.s*7;c.drawImage(glow(p.c,32),p.x-s/2,p.y-s/2,s,s)},
  step(p,dt){p.x+=Math.sin(p.life*2+p.ph)*10*dt}},
 // motas de polvo estelar con titileo
 mote:{n:46,make(L,w,h){return{x:rx(L,w),y:ry(L,h),s:.8+R()*2,vx:(R()-.5)*8,vy:-(2+R()*8),ph:R()*TAU,a:.25+R()*.55,life:0,max:10+R()*14,c:pick(L.colors)}},
  draw(c,p){const k=Math.sin(Math.min(1,p.life/p.max)*Math.PI)*(.55+.45*Math.sin(p.life*2.2+p.ph));c.globalAlpha=Math.max(0,p.a*k);const s=p.s*6;c.drawImage(glow(p.c,32),p.x-s/2,p.y-s/2,s,s)}},
 // fragmentos de cristal con forma de rombo que giran
 crystal:{n:22,make(L,w,h){return{x:rx(L,w),y:ry(L,h),s:5+R()*12,vx:(R()-.5)*8,vy:-(5+R()*12),ph:R()*TAU,rot:R()*TAU,vr:(R()-.5)*.8,a:.35+R()*.5,life:0,max:11+R()*10,c:pick(L.colors)}},
  draw(c,p){const k=Math.sin(Math.min(1,p.life/p.max)*Math.PI)*(.6+.4*Math.sin(p.life*1.7+p.ph));c.globalAlpha=Math.max(0,p.a*k);
   const g=p.s*5;c.drawImage(glow(p.c,48),p.x-g/2,p.y-g/2,g,g);
   c.save();c.translate(p.x,p.y);c.rotate(p.rot+p.life*p.vr);c.strokeStyle=`rgba(${p.c},.9)`;c.lineWidth=1;c.beginPath();c.moveTo(0,-p.s);c.lineTo(p.s*.55,0);c.lineTo(0,p.s);c.lineTo(-p.s*.55,0);c.closePath();c.stroke();c.restore()}},
 // chispas de soldadura: ráfagas que caen con gravedad
 spark:{n:0,burst:true,make(L,w,h,o){const a=-Math.PI/2+(R()-.5)*2.4,v=90+R()*190;return{x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:520,life:0,max:.5+R()*.7,a:1,c:pick(L.colors),s:1+R()*1.6}},
  draw(c,p,L,dt){const k=1-p.life/p.max;c.globalAlpha=Math.max(0,k);c.strokeStyle=`rgba(${p.c},1)`;c.lineWidth=p.s;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);c.stroke();
   const s=p.s*8;c.drawImage(glow(p.c,32),p.x-s/2,p.y-s/2,s,s)},
  step(p,dt){p.vy+=p.g*dt}},
};
const rx=(L,w)=>(L.x[0]+R()*(L.x[1]-L.x[0]))*w;
const ry=(L,h)=>L.y?(L.y[0]+R()*(L.y[1]-L.y[0]))*h:R()*h;
const pick=a=>a[R()*a.length|0];

function mount(sec,layers,opts={}){
  const cv=document.createElement("canvas");cv.className="pfx";cv.setAttribute("aria-hidden","true");
  const anchor=sec.querySelector(".fx");anchor?anchor.after(cv):sec.prepend(cv);
  const c=cv.getContext("2d");let w=0,h=0,dpr=Math.min(devicePixelRatio||1,small?1:1.5);
  const ps=layers.map(L=>({L,T:TYPES[L.type],list:[],next:0,n:Math.round((L.n??TYPES[L.type].n)*(small?.5:1))}));
  const size=()=>{const r=sec.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0)};
  size();new ResizeObserver(size).observe(sec);
  const seed=()=>ps.forEach(s=>{if(s.T.burst)return;s.list.length=0;for(let i=0;i<s.n;i++){const p=s.T.make(s.L,w,h);p.life=R()*p.max*.9;p.x+=p.vx*p.life;p.y+=p.vy*p.life;s.list.push(p)}});
  seed();
  const PT=opts.pointer&&!small&&!reduce?{x:-1e4,y:-1e4,sx:0,sy:0,ox:0,oy:0,a:0,ta:0,trail:[]}:null;
  if(PT){sec.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;const r=sec.getBoundingClientRect();PT.x=e.clientX-r.left;PT.y=e.clientY-r.top;if(!PT.ta){PT.sx=PT.x;PT.sy=PT.y;PT.ox=PT.x;PT.oy=PT.y}PT.ta=1},{passive:true});sec.addEventListener("pointerleave",()=>{PT.ta=0})}
  let vis=false,raf=0,last=0;
  const frame=t=>{if(!cv.isConnected){cancelAnimationFrame(raf);raf=0;return}raf=requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(document.hidden)return;
    c.clearRect(0,0,w,h);c.globalCompositeOperation="lighter";
    if(PT){const k=Math.min(1,dt*7);PT.a+=(PT.ta-PT.a)*Math.min(1,dt*5);PT.sx+=(PT.x-PT.sx)*k;PT.sy+=(PT.y-PT.sy)*k;
      const sp=Math.hypot(PT.x-PT.ox,PT.y-PT.oy);PT.ox=PT.x;PT.oy=PT.y;
      if(PT.ta&&opts.trail&&sp>2){const m=Math.min(5,1+(sp/14|0));for(let i=0;i<m&&PT.trail.length<160;i++)PT.trail.push({x:PT.x+(R()-.5)*14,y:PT.y+(R()-.5)*14,vx:(R()-.5)*50,vy:-(24+R()*70),life:0,max:.7+R()*.9,s:1+R()*2.2,c:pick(opts.trail)})}
      if(PT.a>.01&&opts.light){const Lg=opts.light,g=c.createRadialGradient(PT.sx,PT.sy,0,PT.sx,PT.sy,Lg.r);g.addColorStop(0,`rgba(${Lg.c},${Lg.a})`);g.addColorStop(.5,`rgba(${Lg.c},${Lg.a*.35})`);g.addColorStop(1,`rgba(${Lg.c},0)`);c.globalAlpha=PT.a;c.fillStyle=g;c.fillRect(PT.sx-Lg.r,PT.sy-Lg.r,Lg.r*2,Lg.r*2);c.globalAlpha=1}
      for(let i=PT.trail.length-1;i>=0;i--){const q=PT.trail[i];q.life+=dt;if(q.life>=q.max){PT.trail.splice(i,1);continue}q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.98;const f=1-q.life/q.max,z=q.s*8*(.6+f*.6);c.globalAlpha=f;c.drawImage(glow(q.c,32),q.x-z/2,q.y-z/2,z,z)}c.globalAlpha=1}
    ps.forEach(s=>{const {L,T}=s;
      if(T.burst){s.next-=dt;if(s.next<=0&&s.list.length<120){s.next=L.every[0]+R()*(L.every[1]-L.every[0]);const o={x:(L.at[0]+(R()-.5)*.01)*w,y:L.at[1]*h};const m=Math.round((L.count||26)*(small?.6:1));for(let i=0;i<m;i++)s.list.push(T.make(L,w,h,o))}}
      for(let i=s.list.length-1;i>=0;i--){const p=s.list[i];p.life+=dt;
        if(p.life>=p.max){if(T.burst){s.list.splice(i,1);continue}Object.assign(p,T.make(L,w,h));p.life=0;if(L.y===undefined&&L.type!=="ember"){}continue}
        p.x+=p.vx*dt;p.y+=p.vy*dt;T.step&&T.step(p,dt);
        if(PT&&PT.a>.05&&!T.burst){const rr=opts.repel||210,dx=p.x-PT.sx,dy=p.y-PT.sy,d2=dx*dx+dy*dy;if(d2<rr*rr&&d2>1){const d=Math.sqrt(d2),f=(1-d/rr)*(L.type==="fog"?300:140)*PT.a;p.x+=dx/d*f*dt;p.y+=dy/d*f*dt}}
        T.draw(c,p,L,dt)}});
    c.globalAlpha=1;c.globalCompositeOperation="source-over"};
  const go=()=>{if(vis&&!raf&&!reduce){last=performance.now();raf=requestAnimationFrame(frame)}};
  const stop=()=>{cancelAnimationFrame(raf);raf=0};
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;vis?go():stop()},{rootMargin:"80px"}).observe(sec);
  if(reduce){ // fotograma fijo
    c.globalCompositeOperation="lighter";ps.forEach(s=>{if(s.T.burst)return;s.list.forEach(p=>s.T.draw(c,p,s.L,0))});c.globalAlpha=1}
  return cv;
}
// Ajustes por sección, coherentes con cada libro
const PRESETS={
 reglas:[{type:"mote",x:[0,1],colors:["150,255,180","120,200,140"],n:14}],
 caos:[{type:"fog",x:[-.1,1.1],y:[.5,1.1],colors:["150,34,26","120,100,100","190,70,40"],alpha:.17,size:440,n:9},
       {type:"fog",x:[-.1,1.1],y:[.8,1.2],colors:["60,40,40"],alpha:.14,size:520,n:4}],
 expansiones:[
   {type:"crystal",x:[0,.5],y:[0,1],colors:["200,160,255","150,110,255"],n:20},
   {type:"mote",x:[0,.5],y:[0,1],colors:["216,194,255"],n:22},
   {type:"fog",x:[.5,1.05],y:[.6,1.1],colors:["150,180,165","130,150,140"],alpha:.1,size:380,n:6}],
 reglamento:[{type:"mote",x:[0,1],colors:["76,220,190","120,255,220"],n:36}],
 videos:[{type:"mote",x:[0,1],colors:["76,240,143"],n:30}]
};
window.CWOfx={mount,PRESETS};
})();
