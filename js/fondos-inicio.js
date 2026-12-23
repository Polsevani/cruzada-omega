/* Cruzada Omega · fondos tenues del Inicio: mesa táctica holográfica (Libro de Reglas) y circuitos con pulsos (Objetivo Dreadnought).
   El plano oscila despacio y sigue un poco al ratón; en los circuitos solo se mueven los pulsos.
   Todo se detiene cuando la sección no está a la vista. */
(()=>{
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches,TAU=Math.PI*2;
// azar con semilla: el dibujo es siempre el mismo
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function mount(box,paint,anim,live){
  if(!box)return;const mk=()=>{const e=document.createElement("canvas");e.className="fi";e.setAttribute("aria-hidden","true");box.append(e);return e};
  const A=mk(),B=mk(),a=A.getContext("2d"),b=B.getContext("2d");const bk=box.dataset.b&&box.closest("[data-book]");let w=0,h=0,S=null,vis=false,raf=0,last=0;
  const size=()=>{if(!A.isConnected)return;const W=box.clientWidth,H=box.clientHeight;if(!W||!H||(W===w&&H===h))return;w=W;h=H;const k=Math.min(devicePixelRatio||1,live?1.25:1.5);
    for(const [e,c] of [[A,a],[B,b]]){e.width=w*k;e.height=h*k;c.setTransform(k,0,0,k,0,0)}const t=reduce?3:performance.now()/1000;S=paint(a,w,h,live&&live(t));anim(b,w,h,t,S)};
  new ResizeObserver(size).observe(box);size();if(reduce)return;
  const loop=t=>{raf=0;if(!vis||!A.isConnected)return;raf=requestAnimationFrame(loop);if(document.hidden||!S||(bk&&bk.dataset.book!==box.dataset.b)||t-last<(live?30:40))return;last=t;if(live)S=paint(a,w,h,live(t/1000));b.clearRect(0,0,w,h);anim(b,w,h,t/1000,S)};
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(loop)}).observe(box);
}
const glow=(c,x,y,r,col,al)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${al})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};

// cámara: vaivén muy suave y un poco de paralaje con el ratón
const M={x:0,y:0,tx:0,ty:0};
const camara=t=>{M.x+=(M.tx-M.x)*.05;M.y+=(M.ty-M.y)*.05;return reduce?{x:0,y:0,z:0}:{x:Math.sin(t*.3)*.11+M.x*.1,y:Math.sin(t*.21+1)*.05+M.y*.06,z:.2*(.5-.5*Math.cos(t*.24))}};
/* ---------- Libro de Reglas: mesa táctica holográfica (capas dibujadas una vez que se desplazan a distinta velocidad) ---------- */
const lienzo=(w,h,k,f)=>{const e=document.createElement("canvas");e.width=Math.ceil(w*k);e.height=Math.ceil(h*k);const c=e.getContext("2d");c.scale(k,k);f(c,w,h);return{e,w,h}};
const capas=make=>{let K=null,key="";return(c,w,h,cam)=>{const q=w+"x"+h;if(q!==key){key=q;K=make(w,h,Math.min(devicePixelRatio||1,1.25))}
  K.fondo(c,w,h,cam);K.L.forEach(l=>c.drawImage(l.e,(w-l.w)/2-cam.x*l.p*w*.5,(h-l.h)/2-cam.y*l.p*h*.5+(l.dy||0),l.w,l.h));K.tras&&K.tras(c,w,h,cam);return Object.assign({cam},K)}};
const deriva=t=>{const m=camara(t);return{x:reduce?0:Math.sin(t*.13)*.12+m.x*.6,y:reduce?0:Math.sin(t*.1+1)*.1+m.y*.6,t}};

// plano del pecio: salas, pasillos y puertas
function cubierta(W,H,g,seed,o){const R=rng(seed),nx=Math.ceil(W/g),ny=Math.ceil(H/g),U=new Map(),rooms=[],k=(x,y)=>x+y*1000;
  for(let n=0;n<400&&rooms.length<nx*ny/62;n++){const a=4+(R()*4|0),b=3+(R()*4|0),x=1+(R()*(nx-a-2)|0),y=1+(R()*(ny-b-2)|0);if(rooms.some(r=>x<r.x+r.a+2&&x+a+2>r.x&&y<r.y+r.b+2&&y+b+2>r.y))continue;rooms.push({x,y,a,b,cx:x+(a>>1),cy:y+(b>>1)})}
  rooms.forEach((r,i)=>{for(let x=0;x<r.a;x++)for(let y=0;y<r.b;y++)U.set(k(r.x+x,r.y+y),i+1)});
  const paths=[],done=new Set();
  rooms.forEach((r,i)=>{rooms.map((q,j)=>({q,j,d:Math.abs(q.cx-r.cx)+Math.abs(q.cy-r.cy)})).filter(e=>e.j!==i).sort((a,b)=>a.d-b.d).slice(0,2).forEach(({q,j})=>{const id=Math.min(i,j)+"-"+Math.max(i,j);if(done.has(id))return;done.add(id);const p=[];let x=r.cx,y=r.cy;const st=(dx,dy)=>{p.push([x,y]);for(const [u,v] of dx?[[0,0],[0,1]]:[[0,0],[1,0]])if(!U.has(k(x+u,y+v)))U.set(k(x+u,y+v),-1);x+=dx;y+=dy};
    while(x!==q.cx)st(Math.sign(q.cx-x),0);while(y!==q.cy)st(0,Math.sign(q.cy-y));p.push([x,y]);paths.push(p)})});
  return{paths,rooms,g,U,k,draw(c){U.forEach((v,q)=>{const y=Math.floor(q/1000),x=q-y*1000;c.fillStyle=v>0?`rgba(${o.c},${o.f*(v%3?1:1.7)})`:`rgba(${o.c},${o.f*.6})`;c.fillRect(x*g,y*g,g,g);if(o.t){c.strokeStyle=`rgba(${o.c},${o.t})`;c.lineWidth=1;c.strokeRect(x*g+.5,y*g+.5,g,g)}});
    c.strokeStyle=`rgba(${o.c},${o.l})`;c.lineWidth=o.w;c.lineCap="square";c.beginPath();U.forEach((v,q)=>{const y=Math.floor(q/1000),x=q-y*1000,X=x*g,Y=y*g;if(!U.has(k(x-1,y))){c.moveTo(X,Y);c.lineTo(X,Y+g)}if(!U.has(k(x+1,y))){c.moveTo(X+g,Y);c.lineTo(X+g,Y+g)}if(!U.has(k(x,y-1))){c.moveTo(X,Y);c.lineTo(X+g,Y)}if(!U.has(k(x,y+1))){c.moveTo(X,Y+g);c.lineTo(X+g,Y+g)}});c.stroke();
    // puertas doradas entre sala y pasillo
    if(o.d){c.strokeStyle=`rgba(225,185,95,${o.d})`;c.lineWidth=3;c.beginPath();U.forEach((v,q)=>{if(v>0)return;const y=Math.floor(q/1000),x=q-y*1000,X=x*g,Y=y*g;for(const [u,w,a] of [[-1,0,[X,Y+2,X,Y+g-2]],[1,0,[X+g,Y+2,X+g,Y+g-2]],[0,-1,[X+2,Y,X+g-2,Y]],[0,1,[X+2,Y+g,X+g-2,Y+g]]])if(U.get(k(x+u,y+w))>0){c.moveTo(a[0],a[1]);c.lineTo(a[2],a[3])}});c.stroke()}}}}
function escuadras(c,w,h,t,S){const l=S.L[1],ox=(w-l.w)/2-S.cam.x*l.p*w*.5,oy=(h-l.h)/2-S.cam.y*l.p*h*.5,g=S.C2.g,P=S.C2.paths.filter(p=>p.length>9),z0=S.tk||1,
    pos=S.iso?(x,y)=>{const q=S.iso(x,y);return[ox+q[0],oy+q[1]]}:(x,y)=>[ox+x*g,oy+y*g];
  // escuadras de cinco que recorren los pasillos en fila
  const N=Math.max(3,Math.min(S.n||7,P.length/4|0));for(let i=0;i<N;i++){const p=P[(i*5)%P.length],T=p.length*1.15+7,u=((t+i*9.3)%(T*2))/T,q=u<1?u:2-u,f=q*(p.length+4);for(let n=0;n<5;n++){const z=Math.max(0,Math.min(p.length-1.001,f-n*.85)),a=p[z|0],b=p[(z|0)+1],e=z%1,[x,y]=pos(a[0]+(b[0]-a[0])*e+.5,a[1]+(b[1]-a[1])*e+.5);if(x<-40||y<-40||x>w+40||y>h+40)continue;if(n===0)glow(c,x,y,g*1.5,"110,180,255",.3);c.fillStyle=n?"rgba(150,200,255,.8)":"rgba(255,215,120,.95)";c.beginPath();c.arc(x,y,(n?3:4)*z0,0,TAU);c.fill()}}
  // contactos alienígenas en las salas
  S.C2.rooms.forEach((r,i)=>{if(i%3)return;const u=(t*.16+i*.37)%1;if(u>.55)return;const [x,y]=pos(r.x+r.a*.7,r.y+r.b*.35),a=1-u/.55,v=S.iso?.55:1;c.strokeStyle=`rgba(255,95,75,${a*.6})`;c.lineWidth=1.4;c.beginPath();c.ellipse(x,y,4+u*38,(4+u*38)*v,0,0,TAU);c.stroke();c.fillStyle=`rgba(255,110,90,${a*.9})`;c.beginPath();c.arc(x,y,3*z0,0,TAU);c.fill()});
  if(S.barrido===0)return;
  const b=((t*.055)%1.3-.15)*w,G=c.createLinearGradient(b-150,0,b,0);G.addColorStop(0,"rgba(110,175,255,0)");G.addColorStop(1,"rgba(110,175,255,.10)");c.fillStyle=G;c.fillRect(b-150,0,150,h);c.fillStyle="rgba(150,205,255,.22)";c.fillRect(b,0,1,h)}

const base=(c,w,h,cam,al)=>{c.fillStyle="#040814";c.fillRect(0,0,w,h);const t=cam.t;for(let i=0;i<5;i++)glow(c,w*(.5+.5*Math.sin(t*.14+i*2.1)),h*(.5+.45*Math.cos(t*.11+i*2.9)),Math.max(w,h)*.34,"62,130,235",al)};
const vin=(c,w,h,a)=>{const v=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.72);v.addColorStop(0,"rgba(3,7,15,.08)");v.addColorStop(1,`rgba(3,7,15,${a})`);c.fillStyle=v;c.fillRect(0,0,w,h)};
// Holograma de mesa táctica: tres cubiertas translúcidas unidas por haces
function malla(W,H,g,seed,al){const N=Math.ceil((W/.87+H/.5)/2/g)+2,C=cubierta(N*g,N*g,g,seed,{}),iso=(x,y,z=0)=>[W/2+(x-y)*g*.87,H/2+(x+y-N)*g*.5-z];C.iso=iso;C.g=g;C.draw=c=>{const U=C.U,k=C.k,z=g*.75;c.globalCompositeOperation="lighter";const quad=(p,f)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fillStyle=f;c.fill()},ln=(a,b,s,l)=>{c.strokeStyle=s;c.lineWidth=l;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
    U.forEach((v,q)=>{const y=Math.floor(q/1000),x=q-y*1000,A=iso(x,y),B=iso(x+1,y),D=iso(x+1,y+1),E=iso(x,y+1);if(A[0]<-g*2||A[0]>W+g*2||A[1]<-g*2||A[1]>H+g*2)return;quad([A,B,D,E],`rgba(70,140,255,${(v>0?.13:.07)*al})`);ln(A,B,`rgba(120,180,255,${.13*al})`,1);ln(A,E,`rgba(120,180,255,${.13*al})`,1);
      [[A,B,k(x,y-1)],[A,E,k(x-1,y)],[B,D,k(x+1,y)],[E,D,k(x,y+1)]].forEach(([p,q,w],i)=>{const u=U.get(w);if(u===undefined){const t=[p[0],p[1]-z],n=[q[0],q[1]-z],gr=c.createLinearGradient(0,Math.min(t[1],n[1]),0,Math.max(p[1],q[1]));gr.addColorStop(0,`rgba(110,180,255,${.02*al})`);gr.addColorStop(1,`rgba(110,180,255,${.2*al})`);quad([p,q,n,t],gr);ln(p,q,`rgba(150,205,255,${.85*al})`,1.7);ln(t,n,`rgba(150,205,255,${.38*al})`,1)}else if(i<2&&(u>0)!==(v>0)){ln(p,q,`rgba(255,205,105,${.9*al})`,2.4)}})})};return C}
const holograma=capas((w,h,k)=>{const Wm=w*1.22,Hm=h*1.3,m=w<700?.8:1,C1=malla(Wm,Hm,24*m,5,.4),C2=malla(Wm*1.05,Hm*1.05,40*m,21,.9);return{C2,iso:C2.iso,barrido:0,n:9,L:[Object.assign(lienzo(Wm,Hm,k,C1.draw),{p:.1}),Object.assign(lienzo(Wm*1.05,Hm*1.05,k,C2.draw),{p:.42})],fondo:(c,w,h,cam)=>{base(c,w,h,cam,.3);c.globalAlpha=.86+.14*Math.sin(cam.t*2.1)*Math.sin(cam.t*.7)},tras(c){c.globalAlpha=1;c.fillStyle="rgba(3,8,20,.2)";for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1);vin(c,w,h,.58)}}});
function haces(c,w,h,t,S){const l=S.L[1],ox=(w-l.w)/2-S.cam.x*l.p*w*.5,oy=(h-l.h)/2-S.cam.y*l.p*h*.5;c.save();c.globalCompositeOperation="lighter";S.C2.rooms.forEach((r,i)=>{if(i%4)return;const q=S.iso(r.x+r.a/2,r.y+r.b/2),x=ox+q[0],y=oy+q[1],a=.1+.08*Math.sin(t*.9+i),g=c.createLinearGradient(0,y-260,0,y);g.addColorStop(0,"rgba(110,180,255,0)");g.addColorStop(1,`rgba(130,195,255,${a*1.6})`);c.fillStyle=g;c.fillRect(x-9,y-260,18,260);const u=(t*.25+i*.13)%1;c.strokeStyle=`rgba(150,210,255,${.5*(1-u)})`;c.lineWidth=1.3;c.beginPath();c.ellipse(x,y-u*150,34,19,0,0,TAU);c.stroke()});const y=((t*.09)%1.2-.1)*h;c.fillStyle="rgba(140,200,255,.07)";c.fillRect(0,y,w,26);c.fillStyle="rgba(170,220,255,.3)";c.fillRect(0,y+26,w,1);c.restore();escuadras(c,w,h,t,S)}
/* ---------- Circuitos ---------- */
const DR=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
function circuitos(c,w,h){
  const g=22,nx=Math.ceil(w/g)+1,ny=Math.ceil(h/g)+1,R=rng(77),U=new Set(),T=[],k=(x,y)=>x+y*1000;
  c.fillStyle="#060d08";c.fillRect(0,0,w,h);const bg=c.createRadialGradient(w*.5,h*.45,0,w*.5,h*.45,Math.max(w,h)*.7);bg.addColorStop(0,"rgba(58,132,66,.5)");bg.addColorStop(1,"rgba(6,13,8,0)");c.fillStyle=bg;c.fillRect(0,0,w,h);
  const walk=(x,y,d)=>{const p=[[x,y]];U.add(k(x,y));const n=5+R()*16|0;for(let i=0;i<n;i++){const o=R()<.8?[d,d+1,d+7]:[d+(R()<.5?1:7),d];let ok=0;for(const e of o){const v=DR[e%8],X=x+v[0],Y=y+v[1];if(X<-1||Y<-1||X>nx||Y>ny||U.has(k(X,Y)))continue;if(v[0]&&v[1]&&U.has(k(x+v[0],y))&&U.has(k(x,y+v[1])))continue;x=X;y=Y;d=e%8;p.push([x,y]);U.add(k(x,y));ok=1;break}if(!ok)break}if(p.length>3)T.push(p.map(q=>[q[0]*g,q[1]*g]))};
  // buses de pistas paralelas y, en los huecos, pistas sueltas
  for(let n=0;n<nx*ny/42;n++){const v=R()<.5,x=R()*nx|0,y=R()*ny|0,d=(v?2:0)+(R()<.5?4:0),m=3+(R()*3|0);for(let i=0;i<m;i++){const X=x+(v?i:0),Y=y+(v?0:i);if(!U.has(k(X,Y)))walk(X,Y,d)}}
  for(let n=0;n<nx*ny/7;n++){const x=R()*nx|0,y=R()*ny|0;if(!U.has(k(x,y)))walk(x,y,(R()*4|0)*2)}
  c.lineJoin="round";T.forEach((p,i)=>{c.beginPath();p.forEach((q,n)=>n?c.lineTo(...q):c.moveTo(...q));c.strokeStyle=`rgba(128,190,112,${i%5?.27:.4})`;c.lineWidth=i%7?1.1:2;c.stroke();const e=p[p.length-1];c.beginPath();c.arc(e[0],e[1],3,0,TAU);c.fillStyle="#0a160c";c.fill();c.strokeStyle="rgba(158,215,130,.36)";c.lineWidth=1.2;c.stroke()});
  const vg=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.72);vg.addColorStop(0,"rgba(5,10,6,0)");vg.addColorStop(1,"rgba(5,10,6,.72)");c.fillStyle=vg;c.fillRect(0,0,w,h);
  const Q=T.filter(p=>p.length>7).map(p=>{let l=0;const d=p.map((q,i)=>i?(l+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1])):0);return{p,d,l,o:R(),v:9+R()*7}});
  return{Q:Q.slice(0,Math.max(8,Math.min(26,w*h/16000|0)))}}
// pulsos de luz lentos con estela corta
function pulsos(c,w,h,t,S){const at=(q,f)=>{for(let i=1;i<q.p.length;i++)if(f<=q.d[i]){const a=q.p[i-1],b=q.p[i],k=(f-q.d[i-1])/(q.d[i]-q.d[i-1]);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}return q.p[q.p.length-1]};
  S.Q.forEach(q=>{const u=(t/q.v+q.o)%1;if(u>.5)return;const f=u*2*q.l,al=Math.sin(u*TAU);for(let n=0;n<9;n++){const x=f-n*5;if(x<0)break;const p=at(q,x);c.fillStyle=`rgba(205,255,160,${al*.6*(1-n/9)})`;c.fillRect(p[0]-1.1,p[1]-1.1,2.2,2.2)}const p=at(q,f);glow(c,p[0],p[1],11,"150,240,90",al*.4)})}

/* ---------- Grieta del Caos: ascuas que salen de la portada hacia el espectador ---------- */
const BR=(()=>{const R=rng(23);return Array.from({length:44},()=>({a:R()*TAU,r:.25+R()*.9,T:13+R()*15,o:R(),s:.7+R()*.9,g:R()<.3}))})();
function ascuas(c,w,h,t,S){const m=w<820,cx=w*(S.x||(m?.5:.77)),cy=h*(S.y||(m?.72:.47)),D=Math.min(m?w*.8:w*.36,460);
  BR.forEach(b=>{const u=(t/b.T+b.o)%1,z=3.2-2.75*u,a=b.a+.25*u,x=cx+Math.cos(a)*b.r*D/z,y=cy+Math.sin(a)*b.r*D*.8/z-u*26;if(x<-20||y<-20||x>w+20||y>h+20)return;
    const al=Math.min(1,u*5)*Math.min(1,(1-u)*4)*(.45+.25*Math.sin(t*1.7+b.o*40)),r=b.s*1.5/z;glow(c,x,y,r*6,"255,100,40",al*.5);c.fillStyle=`rgba(255,${b.g?200:140},${b.g?120:70},${al})`;c.beginPath();c.arc(x,y,Math.max(.6,r),0,TAU);c.fill()})}

// pestaña Misiones: los mismos tres fondos de Inicio; solo se anima el del libro elegido
const misiones=s=>{const q=b=>s.querySelector(`.bgs i[data-b=${b}]`);mount(q("misiones"),()=>({x:.5,y:.36}),ascuas);mount(q("dreadnought"),circuitos,pulsos);
  window.CWOfx&&CWOfx.mount(q("eldar"),CWOfx.PRESETS.expansiones.slice(0,2).map(l=>({...l,x:[0,1],n:l.n*1.5})))};
window.CWOinicio={misiones,caos:s=>s&&mount(s.querySelector(".fx"),()=>({}),ascuas),reglas:s=>{s.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;const q=s.getBoundingClientRect();M.tx=((e.clientX-q.left)/q.width-.5)*2;M.ty=((e.clientY-q.top)/q.height-.5)*2},{passive:true});s.addEventListener("pointerleave",()=>{M.tx=M.ty=0});mount(s.querySelector(".fx"),holograma,haces,deriva)},dread:s=>{const d=s.querySelector(".half.dr");if(d){d.classList.add("cir");mount(d,circuitos,pulsos)}}};
})();
