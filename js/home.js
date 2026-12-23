/* Inicio: radar, partículas por sección, pasillo y descargas */
(()=>{
const reduce=CWO.reduce;
// si el dispositivo pide menos animaciones y el visitante aún no ha elegido, se le ofrece verlas
if(CWOmov.sys&&!CWOmov.elegido){const n=document.createElement("p");n.className="avmov";n.innerHTML='Tu dispositivo tiene las animaciones reducidas (ahorro de batería o accesibilidad). <button type="button">Ver animaciones</button>';n.querySelector("button").addEventListener("click",()=>CWOmov.poner(true));document.querySelector("#inicio .ctas").after(n)}
// Radar: contactos que va detectando el barrido
{const hero=document.getElementById("inicio"),ro=document.getElementById("ro"),sw=hero.querySelector(".sweep"),
  sgs=[...hero.querySelectorAll(".sg")],ts=sgs.map(g=>parseFloat(g.querySelector(".blip").style.animationDelay)*1000);
  let raf=0,prev=null,vis=true,hits=[];
  const loop=()=>{raf=requestAnimationFrame(loop);if(document.hidden)return;const an=sw.getAnimations()[0];if(!an||an.currentTime==null)return;
    const ph=Number(an.currentTime)%6000,now=performance.now();if(prev===null){prev=ph;return}
    ts.forEach(t=>{const hit=prev<=ph?(t>prev&&t<=ph):(t>prev||t<=ph);if(hit){hits.push(now);hero.classList.contains("lock")&&window.cwoSFX&&cwoSFX.ping()}});
    prev=ph;hits=hits.filter(x=>now-x<6000);ro.textContent=hits.length};
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!raf&&!reduce){prev=null;raf=requestAnimationFrame(loop)}if(!vis){cancelAnimationFrame(raf);raf=0}}).observe(hero);
  if(reduce)ro.textContent=sgs.length;
  hero.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")hero.classList.add("lock")});
  hero.addEventListener("pointerleave",()=>hero.classList.remove("lock"));
  // Parallax del radar con el scroll y el puntero (solo transform)
  if(!reduce){const rad=hero.querySelector(".radar-bg"),tx=hero.querySelector(".wrap");let px=0,py=0,tick=false;
    const upd=()=>{tick=false;if(!vis)return;const p=Math.min(1.2,Math.max(0,scrollY/hero.offsetHeight));
      rad.style.transform=`translate(calc(-50% + ${px*-18}px),calc(-50% + ${p*-40+py*-12}px)) rotate(${p*18}deg) scale(${1+p*.1})`;
      tx.style.transform=`translate3d(0,${p*28}px,0)`;tx.style.opacity=String(1-p*.55)};
    const req=()=>{if(!tick){tick=true;requestAnimationFrame(upd)}};
    addEventListener("scroll",req,{passive:true});
    hero.addEventListener("pointermove",e=>{const r=hero.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;req()},{passive:true});upd()}}

// Terminal: se enciende al llegar y la señal se aclara con un sonido al pasar el ratón
{const t=document.querySelector(".term");if(t){t.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&window.cwoSFX)cwoSFX.signal()});t.addEventListener("focus",()=>window.cwoSFX&&cwoSFX.signal())}if(t&&!reduce){t.classList.add("pre");new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){t.classList.remove("pre");t.classList.add("on");o.disconnect()}},{threshold:.35}).observe(t)}}

// Fondos tenues: pasillo (Libro de Reglas) y circuitos (Objetivo Dreadnought); partículas solo en Eldar
const lr=document.getElementById("libro-reglas");
const ex=document.getElementById("expansiones");
if(window.CWOinicio){CWOinicio.reglas(lr);CWOinicio.caos(document.getElementById("misiones"));CWOinicio.dread(ex)}
window.CWOfx&&CWOfx.mount(ex,CWOfx.PRESETS.expansiones.slice(0,2));

// Descargas (datos en data/descargas.json). Con "id" el botón descarga el archivo de Drive; sin él queda pendiente.
const dlUrl=id=>"https://drive.google.com/uc?export=download&id="+id;
fetch("data/descargas.json").then(r=>r.json()).then(d=>{
  const mb=v=>String(v.mb).replace(".",",")+" MB";
  const btn=(t,v)=>{const inner=`<em>${v.n}</em><small>${v.u?v.u+" · ":""}${mb(v)}</small>`;
    return v.id?`<a class="dlb" href="${dlUrl(v.id)}" target="_blank" rel="noopener" aria-label="Descargar ${t}, ${v.n}, ${mb(v)}">${inner}</a>`:`<span class="dlb off" aria-disabled="true" title="Descarga pendiente">${inner}<small>Pendiente</small></span>`};
  const row=(t,v,id)=>`<li${id?` id="${id}"`:""}>${v.id?`<a href="${dlUrl(v.id)}" target="_blank" rel="noopener" aria-label="Descargar ${t}, ${v.n}, ${mb(v)}">`:`<span class="off">`}<span>${v.n}</span><small>${mb(v)} ↓</small>${v.id?"</a>":"</span>"}</li>`;
  document.getElementById("dl").innerHTML=d.grupos.map(g=>g.l
    ?`<details class="hud dlk dll" id="d-${g.k}"><summary><b>${g.t}</b><small>${g.s}</small><em class="dlb">${g.o}</em></summary><div class="dlg">${g.l.map(x=>`<div id="d-${g.k}-${x.k}"><h3>${x.g}</h3><ul>${x.i.map(v=>row(g.t+" "+x.g,v,v.k&&`d-${g.k}-${v.k}`)).join("")}</ul></div>`).join("")}</div></details>`
    :`<div class="hud dlk" id="d-${g.k}"><b>${g.t}</b><small>${g.s}</small><div class="dlbs${g.b.length===1?" one":""}">${g.b.map(v=>btn(g.t,v)).join("")}</div></div>`).join("")
    +(d.drive?`<p class="dlall"><a href="${d.drive}" target="_blank" rel="noopener">Ver todo en Drive ↗</a></p>`:"");
  // los botones de toda la web llevan a #d-…: se abre su lista, se centra y se resalta
  const to=h=>{const el=/^#d-/.test(h)&&document.getElementById(h.slice(1));if(!el)return;const l=el.closest("details");if(l)l.open=true;
    document.querySelectorAll(".dl .aim").forEach(x=>x.classList.remove("aim"));void el.offsetWidth;el.classList.add("aim");
    el.scrollIntoView({behavior:reduce?"auto":"smooth",block:"center"})};
  document.querySelector("main").addEventListener("click",e=>{const a=e.target.closest('a[href^="#d-"]');if(a){e.preventDefault();history.replaceState(null,"",a.getAttribute("href"));to(a.getAttribute("href"))}});
  if(location.hash)setTimeout(()=>to(location.hash),250)}).catch(()=>{});
})();
