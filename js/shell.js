/* Cruzada Omega · estructura común: menú lateral, transición entre páginas y utilidades.
   Un único sitio define el menú: para añadir "Mi cuenta" o "Comentarios" en el futuro, basta con tocar aquí. */
(()=>{
let PAGE=document.body.dataset.page||"inicio";
const reduce=CWOmov.menos;
const NAV=[
 ["inicio","index.html","Inicio","Portada y radar"],
 ["reglamento","reglamento.html","Reglamento","Libro de Reglas por capítulos"],
 ["componentes","componentes.html","Componentes","Cartas, fichas y troquel"],
 ["misiones","misiones.html","Misiones","Misiones de los tres libros"],
 ["videos","videotutoriales.html","Vídeos tutoriales","11 lecciones"],
 ["glosario","glosario.html","Glosario","Buscador de términos"],
 ["faq","faq.html","FAQ y versiones","Dudas y cambios"],
 ["utilidades","utilidades.html","Utilidades","Dados, Sucesos y hojas"]];
const MORE=[["expansiones","index.html#expansiones","Expansiones"],["descargas","index.html#descargas","Descargas"]];
let home=PAGE==="inicio";
const link=(id,href,t,s,extra="")=>{
  const here=id===PAGE;
  const h=home&&href.startsWith("index.html#")?href.slice(10):href;
  return `<a href="${h}"${here?' aria-current="page"':""} data-id="${id}"${home&&h[0]==="#"?"":" data-tr"}>${t}${s?`<small>${s}</small>`:""}</a>`};
const navInner=()=>`
  ${NAV.map(n=>link(...n)).join("")}
  <p class="sep">En el inicio</p>
  ${MORE.map(([id,h,t])=>link(id,h,t,"")).join("")}
`;
const html=`
<div class="bar"><a href="index.html" data-tr aria-label="Cruzada Omega, inicio"><img src="img/logo.png" alt="Cruzada Omega" width="500" height="45"></a>
 <button class="burger" id="burger" type="button" aria-label="Abrir el menú" aria-expanded="false" aria-controls="side"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button></div>
<div class="scrim" id="scrim"></div>
<aside class="side" id="side" aria-label="Menú principal">
 <a class="logo" href="index.html" data-tr aria-label="Cruzada Omega, inicio"><img src="img/logo.png" alt="Cruzada Omega" width="500" height="45"></a>
 <p class="tag">Sistema de reglas fan</p>
 <nav aria-label="Secciones">
${navInner()}
 </nav>
 <div id="auth-slot" hidden></div>
 <div class="ctl">
  <button class="snd" id="snd" type="button" aria-pressed="false" aria-label="Activar sonido" title="Efectos de sonido"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="w" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg><span>Sonido</span></button>
  <button class="snd mus" id="mus" type="button" aria-pressed="true" aria-label="Música de fondo" title="Música de fondo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path class="x" d="M3 3l18 18"/></svg><span>Música</span></button>
  <button class="snd anim" id="anim" type="button" aria-pressed="${!CWOmov.menos}" title="Activar o reducir las animaciones"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 12L12 3.5"/><path d="M12 12l6 6"/><path class="x" d="M3 3l18 18"/></svg><span>Animaciones</span></button>
  <label class="vol">Volumen<input class="mvol" id="mvol" type="range" min="0" max="100" value="70" aria-label="Volumen de la música"></label>
 </div>
 <p class="ver"><b>v0.4.6</b> · fan no oficial</p>
 <audio id="bgm" src="audio/fondo.mp3" loop preload="none"></audio>
</aside>
<div class="shutter" aria-hidden="true"><i class="t"></i><i class="b"></i><p id="shut-t">Enlazando canal…</p></div>`;
document.body.insertAdjacentHTML("afterbegin",html);

// Menú móvil
const side=document.getElementById("side"),bg=document.getElementById("burger");
const nav=o=>{document.body.classList.toggle("nav-open",o);bg.setAttribute("aria-expanded",o);bg.setAttribute("aria-label",o?"Cerrar el menú":"Abrir el menú")};
bg.addEventListener("click",()=>nav(!document.body.classList.contains("nav-open")));
document.getElementById("scrim").addEventListener("click",()=>nav(false));
addEventListener("keydown",e=>{if(e.key==="Escape")nav(false)});
side.addEventListener("click",e=>{if(e.target.closest("a"))nav(false)});

// Transición: las compuertas se cierran, se carga la otra página y se abren
const root=document.documentElement,shut=document.getElementById("shut-t");
const T={reglamento:"Reglamento",componentes:"Componentes",misiones:"Misiones","videotutoriales":"Vídeos tutoriales",utilidades:"Utilidades",faq:"FAQ y versiones",glosario:"Glosario",index:"Inicio"};
const openIn=()=>{if(!root.classList.contains("tr-in"))return;requestAnimationFrame(()=>requestAnimationFrame(()=>{root.classList.add("tr-open");setTimeout(()=>root.classList.remove("tr-in","tr-open"),600)}))};
openIn();
addEventListener("pageshow",e=>{if(e.persisted)root.classList.remove("tr-out","tr-in","tr-open")});
// Navegación suave: la página se cambia sin recargar, así la música y los sonidos no se cortan.
// Las compuertas se cierran, se descarga la otra página, se cambia su contenido y se abren.
const SOFT=new Set(["index","reglamento","componentes","misiones","videotutoriales","utilidades","faq","glosario"]);
const LIBS=/\/(shell|sfx|fx|player)\.js/;
const key=u=>u.pathname.split("/").pop().replace(".html","")||"index";
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const cache=new Map();
const fetchDoc=u=>{const k=u.pathname;if(!cache.has(k))cache.set(k,fetch(k).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>new DOMParser().parseFromString(t,"text/html")));return cache.get(k)};
const sheet=(href)=>new Promise(res=>{const l=document.createElement("link");l.rel="stylesheet";l.href=href;l.dataset.soft="1";l.onload=l.onerror=()=>res();document.head.append(l);setTimeout(res,2500)});
const runScript=sc=>new Promise(res=>{const n=document.createElement("script");n.dataset.soft="1";
  if(sc.src){n.src=sc.getAttribute("src");n.onload=n.onerror=()=>res()}else{n.textContent=sc.textContent;setTimeout(res,0)}document.body.append(n)});
let busy=false,spy=null,cur=location.pathname+location.search;
const homeSpy=()=>{spy&&spy.disconnect();spy=null;if(!home)return;
  const ids=["inicio","expansiones","descargas"],links=Object.fromEntries(ids.map(i=>[i,side.querySelector(`a[data-id="${i}"]`)]));
  spy=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;ids.forEach(i=>links[i]&&links[i].classList.toggle("on",i===e.target.id&&i!=="inicio"))}),{rootMargin:"-45% 0px -50% 0px"});
  ids.forEach(i=>{const el=document.getElementById(i);el&&spy.observe(el)})};
const decodeTitle=()=>{const d=document.getElementById("dec");if(d)window.CWO.decode(d,d.closest("h1"))};
const observeBands=()=>document.querySelectorAll(".band,.phead").forEach(x=>io.observe(x));
async function go(u,push){
  if(busy)return;busy=true;
  const k=key(u);shut.textContent=(T[k]||"Enlazando")+" · enlazando canal";
  root.classList.add("tr-out");
  try{
    const [doc]=await Promise.all([fetchDoc(u),reduce?0:wait(470)]);
    // hojas de estilo propias de cada página
    const want=[...doc.querySelectorAll('link[rel=stylesheet]')].map(l=>l.getAttribute("href")).filter(h=>h&&!/^https?:/.test(h));
    const have=[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.getAttribute("href"));
    await Promise.all(want.filter(h=>!have.includes(h)).map(sheet));
    // tipografías externas (Google Fonts) que la página nueva necesite y aún no estén cargadas
    const ext=[...doc.querySelectorAll('link[rel=stylesheet]')].map(l=>l.getAttribute("href")).filter(h=>h&&/^https?:/.test(h)&&!have.includes(h));
    await Promise.all(ext.map(sheet));
    document.querySelectorAll('link[rel=stylesheet]').forEach(l=>{const h=l.getAttribute("href");if(h&&!/^https?:/.test(h)&&!want.includes(h))l.remove()});
    // contenido
    document.querySelectorAll("[data-soft-x]").forEach(x=>x.remove());
    doc.head.querySelectorAll("style").forEach(c=>{const n=document.importNode(c,true);n.setAttribute("data-soft-x","1");document.head.append(n)});
    document.querySelectorAll("script[data-soft]").forEach(x=>x.remove());
    document.querySelector("main").replaceWith(document.importNode(doc.querySelector("main"),true));
    const last=document.querySelector("main");let after=last;
    [...doc.body.children].forEach(c=>{if(c.tagName==="MAIN"||c.tagName==="SCRIPT")return;const n=document.importNode(c,true);n.setAttribute("data-soft-x","1");after.after(n);after=n});
    document.title=doc.title;PAGE=doc.body.dataset.page||"inicio";home=PAGE==="inicio";document.body.dataset.page=PAGE;
    if(push)history.pushState(null,"",u.pathname+u.search+u.hash);cur=u.pathname+u.search;
    document.getElementById("side").querySelector("nav").innerHTML=navInner();
    window.scrollTo(0,0);window.CWO.hash=null;
    // scripts de la página (las librerías comunes ya están cargadas)
    for(const sc of doc.body.querySelectorAll("script")){
      if(sc.src&&LIBS.test(sc.getAttribute("src"))&&document.querySelector('script[src="'+sc.getAttribute("src")+'"]'))continue;
      const r=runScript(sc);if(!/^https?:/.test(sc.getAttribute("src")||""))await r} // lo externo (contador) no hace esperar
    observeBands();homeSpy();decodeTitle();window.CWO.ux&&window.CWO.ux.scan();
    if(u.hash){const t=document.getElementById(u.hash.slice(1));t&&t.scrollIntoView()}
    root.classList.remove("tr-out");root.classList.add("tr-in");
    requestAnimationFrame(()=>requestAnimationFrame(()=>{root.classList.add("tr-open");setTimeout(()=>root.classList.remove("tr-in","tr-open"),600)}));
  }catch(err){location.href=u.href;return}
  finally{busy=false}
}
document.addEventListener("click",e=>{
  const a=e.target.closest("a[data-tr]");
  if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==="_blank")return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;
  if(u.pathname===location.pathname&&u.search===location.search&&u.hash){return}
  if(u.pathname===location.pathname&&u.search===location.search&&!u.hash){e.preventDefault();scrollTo({top:0});return}
  if(SOFT.has(key(u))){e.preventDefault();go(u,true)}
});
// Atrás y adelante. Si solo cambia el ancla (#) se queda en la página: el navegador ya se desplaza solo.
const back=()=>{const u=new URL(location.href);if(u.pathname+u.search===cur)return;if(!SOFT.has(key(u))){location.reload();return}if(busy){setTimeout(back,250);return}go(u,false)};
addEventListener("popstate",back);
document.getElementById("anim").addEventListener("click",()=>CWOmov.poner(CWOmov.menos));
// cada página puede dejar en CWO.hash lo que hay que hacer cuando cambia el ancla
addEventListener("hashchange",()=>window.CWO.hash&&window.CWO.hash());

// Cajas con mira: en pantallas táctiles se activan al tocar
document.addEventListener("touchstart",e=>{const h=e.target.closest(".hud");document.querySelectorAll(".hud.tap").forEach(x=>x!==h&&x.classList.remove("tap"));h?.classList.add("tap")},{passive:true});

// Las animaciones se pausan cuando su sección no está a la vista
const io=new IntersectionObserver(es=>es.forEach(x=>x.target.classList.toggle("paused",!x.isIntersecting)),{rootMargin:"100px"});
document.querySelectorAll(".band,.phead").forEach(s=>io.observe(s));

// Inicio: el menú marca la sección visible
homeSpy();

// Utilidad: texto que se descifra al cargar (cogitador)
window.CWO={decode(el,hover){const txt=el.textContent;let id=0;
  const run=()=>{clearInterval(id);let i=0;el.textContent="";id=setInterval(()=>{i++;el.textContent=txt.slice(0,i);if(i>=txt.length){clearInterval(id);el.textContent=txt}},42)};
  if(!reduce){run();hover&&hover.addEventListener("pointerenter",run)}},reduce};
const dec=document.getElementById("dec");if(dec)window.CWO.decode(dec,dec.closest("h1"));
})();

/* ===== Efectos elegidos: mira como cursor, máquina de escribir, descifrado, holograma, contador ===== */
(function(){
  const RM=CWOmov.menos,FINE=matchMedia("(pointer:fine)").matches;
  // 1) Retícula de mira como cursor (solo ratón)
  if(FINE&&!RM&&!document.getElementById("cwo-ret")){
    const r=document.createElement("div");r.id="cwo-ret";r.setAttribute("aria-hidden","true");r.innerHTML="<i></i><i></i><i></i><i></i><u></u>";document.body.appendChild(r);
    let x=-99,y=-99,cx=-99,cy=-99,run=false;
    const loop=()=>{cx+=(x-cx)*.35;cy+=(y-cy)*.35;r.style.transform="translate("+cx+"px,"+cy+"px)";requestAnimationFrame(loop)};
    addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;x=e.clientX;y=e.clientY;if(!run){run=true;cx=x;cy=y;document.documentElement.classList.add("cwo-ret");r.classList.add("show");loop()}
      const inD=!!e.target.closest("dialog");r.classList.toggle("hide",inD);r.classList.toggle("on",!!e.target.closest("a,button,[role=button],[tabindex],summary,.item"))},{passive:true});
    addEventListener("pointerdown",()=>r.classList.add("dn"));addEventListener("pointerup",()=>r.classList.remove("dn"));
    document.addEventListener("pointerleave",()=>r.classList.remove("show"));document.addEventListener("pointerenter",()=>run&&r.classList.add("show"));
  }
  // 2) Efectos de texto al entrar en pantalla
  const CH="01#%/<>=+*▒░";
  const typeIt=el=>{const s=el.textContent.trim();el.setAttribute("aria-label",s);let i=0,last=el.textContent="";
    // si la página cambia el texto mientras se escribe, se respeta el nuevo
    const id=setInterval(()=>{if(el.textContent!==last){clearInterval(id);el.removeAttribute("aria-label");return}el.textContent=last=s.slice(0,++i)+(i<s.length?"▌":"");if(i>=s.length)clearInterval(id)},38)};
  const decrypt=el=>{const s=el.textContent;el.setAttribute("aria-label",s);let n=0;
    const id=setInterval(()=>{n++;el.textContent=[...s].map((c,i)=>c===" "||i<n/1.4?c:CH[Math.random()*CH.length|0]).join("");if(n>s.length*1.4+2){clearInterval(id);el.textContent=s}},32)};
  const count=el=>{const to=+el.textContent,t0=performance.now(),D=900;el.setAttribute("aria-label",String(to));
    const f=t=>{const k=Math.min(1,(t-t0)/D);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};el.textContent="0";requestAnimationFrame(f)};
  const io="IntersectionObserver" in window?new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const k=e.target.dataset.fx;
    if(k==="type")typeIt(e.target);else if(k==="dec")decrypt(e.target);else if(k==="cnt")count(e.target)}),{threshold:.6}):null;
  const scan=()=>{if(RM||!io)return;
    document.querySelectorAll("main .kick:not([data-fx]):not(#inicio .kick)").forEach(e=>{e.dataset.fx="type";e.classList.add("holo-k");io.observe(e)});
    document.querySelectorAll("main h2:not([data-fx])").forEach(e=>{if(e.textContent.trim().length<3)return;e.dataset.fx="type";io.observe(e)});
    document.querySelectorAll("main .facts b:not([data-fx]),main .chips-row b:not([data-fx])").forEach(e=>{if(/^\d+$/.test(e.textContent.trim())){e.dataset.fx="cnt";io.observe(e)}})};
  window.CWO=window.CWO||{};window.CWO.ux={scan};
  scan();
})();
