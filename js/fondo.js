/* Cruzada Omega · fondo sutil en canvas para el Glosario (registro de sistema).
   Fijos detrás del contenido, con líneas de escaneo y viñeta. En "reducir movimiento" se dibuja un solo fotograma. */
(()=>{
const main=document.querySelector("main[data-fondo]");if(!main)return;
const kind=main.dataset.fondo,reduce=matchMedia("(prefers-reduced-motion:reduce)").matches,R=Math.random;
const box=document.createElement("div");box.className="cbg";box.setAttribute("aria-hidden","true");box.innerHTML="<div><canvas></canvas><i></i></div>";main.prepend(box);
const cv=box.querySelector("canvas"),c=cv.getContext("2d");let w=0,h=0,S={};
const MSG=["SISTEMA ONLINE","ESCÁNER ACTIVO","BLIPS DETECTADOS","SELLANDO ESCOTILLA 04","PRESIÓN ESTABLE","CONTACTO ALIEN","ORDEN CONFIRMADA","RECARGANDO ARMA PESADA","SECTOR LIMPIO","SEÑAL PERDIDA","CÁMARA 07 SIN SEÑAL","REFUERZOS EN CAMINO"];
const F={
 // columnas de mensajes de estado que suben despacio
 registro:{ms:50,draw(dt){const lh=20,cw=330,n=Math.ceil(w/cw),m=Math.ceil(h/lh)+2;
  const mk=()=>({t:`[${(R()*9999|0).toString().padStart(4,"0")}] ${MSG[R()*MSG.length|0]}`,g:R()<.14});
  if(!S.q){S.o=0;S.q=[]}while(S.q.length<n)S.q.push([]);S.q.forEach(q=>{while(q.length<m)q.push(mk());while(q.length>m)q.shift()});
  S.o+=dt*13;while(S.o>=lh){S.o-=lh;S.q.forEach(q=>{q.shift();q.push(mk())})}
  c.clearRect(0,0,w,h);c.font="13px ui-monospace,Consolas,monospace";
  for(let k=0;k<n;k++)S.q[k].forEach((l,i)=>{const y=(i+1)*lh-S.o,f=.25+.75*Math.min(1,y/h);c.fillStyle=l.g?`rgba(76,240,143,${.34*f})`:`rgba(60,225,205,${.2*f})`;c.fillText(l.t,18+k*cw,y+(k%2)*lh/2)})}}};
const f=F[kind];if(!f)return;
const size=()=>{const b=cv.parentElement,W=b.clientWidth,H=b.clientHeight;if(!W||!H||(W===w&&H===h))return;w=W;h=H;const k=kind==="registro"?Math.min(devicePixelRatio||1,1.5):1;cv.width=w*k;cv.height=h*k;c.setTransform(k,0,0,k,0,0);f.draw(0)};
new ResizeObserver(size).observe(cv.parentElement);size();
if(reduce)return;
let last=0;const loop=t=>{if(!cv.isConnected)return;requestAnimationFrame(loop);if(document.hidden||!w||t-last<f.ms)return;const dt=Math.min(.2,(t-last)/1000);last=t;f.draw(dt)};
requestAnimationFrame(loop);
})();
