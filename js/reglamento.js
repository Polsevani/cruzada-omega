/* Reglamento: capítulos del Libro de Reglas 0.4.6 (data/reglamento_libro.json) con apartados desplegables, índice, buscador y vídeos */
(function(){
window.CWOfx&&CWOfx.mount(document.getElementById("p-reglamento"),CWOfx.PRESETS.reglamento);
const VT=["¿Qué es Cruzada Omega?","Preparación","Turno y movimiento","Explorar la nave","El disparo","Armas pesadas","Cuerpo a cuerpo","Granadas y Acciones Tácticas","Los alienígenas","El Dreadnought","Fin de la partida"];
const pad=n=>String(n).padStart(2,"0");
function det(cls,id,sum,body){const d=document.createElement("details");d.className=cls;if(id)d.id=id;
  const s=document.createElement("summary");s.innerHTML=sum;const b=document.createElement("div");b.className="sb";body.forEach(n=>b.appendChild(n));d.append(s,b);return d}
/* agrupa el contenido de un capítulo: introducción, apartados (h3) y subapartados (h4) */
function fold(rg){
  const split=(nodes,tag)=>{const intro=[],parts=[];let cur=null;nodes.forEach(n=>{if(n.tagName===tag){cur={h:n,body:[]};parts.push(cur)}else(cur?cur.body:intro).push(n)});return{intro,parts}};
  const {intro,parts}=split([...rg.childNodes],"H3");rg.innerHTML="";
  const mk=(h,body,cls)=>{const sn=h.querySelector(".sn");const num=sn?sn.textContent:"";const t=h.textContent.replace(num,"").trim();
    return det(cls,h.id,`<span class="sn">${num}</span><span class="st2">${t}</span>`,body)};
  if(intro.length)rg.appendChild(det("sec intro","", '<span class="st2">Presentación del capítulo</span>',intro));
  parts.forEach(p=>{const s2=split(p.body,"H4");const body=[...s2.intro];
    s2.parts.forEach(q=>body.push(mk(q.h,q.body,"ssub")));rg.appendChild(mk(p.h,body,"sec"))});
}
let VD=[]; /* tutoriales con su enlace de YouTube */
function openTo(el){let d=el;while(d){if(d.tagName==="DETAILS")d.open=true;d=d.parentElement}}
function goTo(id){const t=document.getElementById(id);if(!t)return;openTo(t);window.CWOsch&&CWOsch.mount(t);setTimeout(()=>t.scrollIntoView({behavior:"smooth",block:"start"}),60)}
const BKN={reglas:"Libro de Reglas",misiones:"Libro de Misiones",eldar:"Ataque Eldar",dreadnought:"Objetivo Dreadnought"};const BK=(x=>BKN[x]?x:"reglas")(new URLSearchParams(location.search).get("libro"));
const BKI={reglas:{f:"data/reglamento_libro.json",k:"Libro de Reglas 0.4.6",h:"Reglamento",lead:"El Libro de Reglas 0.4.6 capítulo a capítulo, con los apartados desplegables, esquemas animados y enlaces a sus vídeos tutoriales."},
 misiones:{f:"data/reglamento_misiones.json",k:"Libro de Misiones 0.4.6",h:"Reglamento",lead:"Trasfondo y reglas de campaña del Libro de Misiones: grados, rangos, insignias, marcas de Caos y la Tabla de Efectividad en Combate. Las misiones están en la pestaña Misiones."},
 eldar:{f:"data/reglamento_eldar.json",k:"Ataque Eldar 0.4.6",h:"Reglamento",lead:"Reglas de la expansión Ataque Eldar: los Eldar, sus armas, el Exarca, el abordaje de un Pecio Espacial y la campaña Eldar."},
 dreadnought:{f:"data/reglamento_dreadnought.json",k:"Objetivo Dreadnought 0.4.6",h:"Reglamento",lead:"Reglas de la expansión Objetivo Dreadnought: armas devastadoras, la Tarántula y el jugador Alien."}}[BK];
/* el botón de descarga nombra el libro que se está leyendo */
{const b=document.getElementById("rdl");if(b){b.textContent=`Descargar ${BK==="reglas"||BK==="misiones"?"el "+BKN[BK]:BKN[BK]}`;b.href="index.html#d-"+BK}}
document.querySelectorAll("#bk a").forEach(a=>a.classList.toggle("on",a.dataset.b===BK));
if(BK!=="reglas"){const k=document.querySelector(".phead .kick"),l=document.querySelector(".phead .lead");k&&(k.textContent=BKI.k);l&&(l.innerHTML=BKI.lead+' ¿Alguna duda? Mira las <a href="faq.html" data-tr>FAQ</a>.')}
fetch(BKI.f).then(r=>r.json()).then(cs=>CWOvideo.load().catch(()=>[]).then(v=>{VD=v;return cs})).then(cs=>{
  const toc=document.getElementById("toc"),box=document.getElementById("chapters");
  toc.insertAdjacentHTML("afterbegin",`<span class="tocbook">${BKN[BK]}</span>`);toc.insertAdjacentHTML("beforeend",cs.map(c=>`<a href="#${c.id}" data-id="${c.id}"${c.done?"":' class="soon"'}>${c.n===""?"":c.n+". "}${c.t}</a>`).join(""));
  box.innerHTML=cs.map(c=>`<article class="hud chapter${c.done?" full":""}" id="${c.id}" tabindex="-1" aria-labelledby="h-${c.id}">
    <div class="chead"><div><span class="num">${c.n===""?"Antes de empezar":"Capítulo "+c.n}</span><h2 id="h-${c.id}">${c.t}</h2></div>${c.done&&!c.noctl?`<div class="ctl"><button type="button" data-a="open">Desplegar todo</button><button type="button" data-a="close">Plegar todo</button></div>`:""}</div>
    ${c.done?`<div class="rg">${c.html}</div>`:`<span class="st">Texto completo del capítulo en preparación</span>`}
    ${c.v.length||(c.done&&!c.noctl)?`<div class="acts cfoot"><div class="vids">${c.v.map(v=>`<a class="btn" href="${CWOvideo.url(VD.find(x=>x.n===v))}" target="_blank" rel="noopener" data-video="${v}">▶ Vídeo: ${VT[v]}</a>`).join("")}</div>${c.done?`<div class="ctl"><button type="button" data-a="open">Desplegar todo</button><button type="button" data-a="close">Plegar todo</button></div>`:""}</div>`:""}
    <div class="slot" data-slot="comments" hidden></div></article>`).join("");
  box.querySelectorAll(".rg").forEach(fold);
  /* Contenido: pulsar una pieza la muestra grande */
  box.addEventListener("click",e=>{const t=e.target.closest(".ctile");if(!t)return;let z=box.querySelector("dialog.czoom");
    if(!z){z=document.createElement("dialog");z.className="czoom";z.innerHTML='<img alt=""><p></p><form method="dialog"><button class="btn">Cerrar</button></form>';box.appendChild(z);z.addEventListener("click",ev=>{if(ev.target===z)z.close()})}
    const im=z.querySelector("img");im.src=t.querySelector("img").src;im.alt=t.dataset.t;z.querySelector("p").textContent=t.dataset.t;z.showModal()});
  box.querySelectorAll(".rg .fig:not(.alpha):not(.obj):not(.pair) img").forEach(im=>{const o=document.createElement("div"),w=document.createElement("div");o.className="fwo";w.className="fw";im.replaceWith(o);o.appendChild(w);w.appendChild(im)});
  /* imágenes sueltas: como máximo la mitad del ancho, con el texto al lado */
  box.querySelectorAll(".rg figure.fig.full:not(.pair):not(.tabimg)").forEach(f=>{if(f.closest("#c17")){f.classList.add("mid");return}f.classList.add("half");const p=f.previousElementSibling;if(p&&p.tagName==="P")p.before(f)});
  box.querySelectorAll("#c16 .stab.fr").forEach(t=>t.classList.remove("fr"));
  /* alienígenas: tabla de atributos e imagen en una fila; las imágenes con la escala relativa de las miniaturas del libro (p. 9) */
  const PH={p40_5862:190,p40_5864:237,p41_5868:205,p42_5872:200,p43_5877:219,p44_5882:286};
  box.querySelectorAll("#c12 figure.fig.alpha").forEach(f=>{const m=(f.querySelector("img").getAttribute("src").match(/(p\d+_\d+)/)||[])[1];if(PH[m]){f.style.setProperty("--ph",PH[m]);f.classList.add("sz")}});
  box.querySelectorAll("#c12 .stab:not(.w)").forEach(t=>{
    let fg=null,n=t.previousElementSibling,k=0;while(n&&k<3&&!fg){if(n.matches&&n.matches("figure.fig.alpha.sz"))fg=n;if(n.matches&&n.matches("h3,h4,.stab"))break;n=n.previousElementSibling;k++}
    if(!fg){n=t.nextElementSibling;k=0;while(n&&k<2&&!fg){if(n.matches("figure.fig.alpha.sz"))fg=n;if(n.matches("h3,h4,.stab"))break;n=n.nextElementSibling;k++}}
    if(!fg)return;const row=document.createElement("div");row.className="arow";t.before(row);row.appendChild(t);fg.classList.remove("fr","fl");row.appendChild(fg)});
  /* regla general: un esquema, tabla o imagen flotante no deja un hueco vacío; sube junto al texto que pueda rodearlo */
  const need=f=>f.matches("figure.sch")?750:f.matches(".stab,.wtab")?380:f.matches(".fig.half")?300:f.matches(".fig.alpha")?160:260;
  const isP=e=>e&&e.tagName==="P";
  const FL="figure.sch.fr,.stab.fr,.wtab.t92,figure.fig.fr,figure.fig.fl,figure.fig.half";
  box.querySelectorAll(".rg").forEach(rg=>{const seen=new Set();rg.querySelectorAll(FL).forEach(f=>{
    if(seen.has(f))return;const run=[f];let n=f.nextElementSibling;while(n&&n.matches(FL)){run.push(n);n=n.nextElementSibling}run.forEach(x=>seen.add(x));
    const nd=run.reduce((s,x)=>s+need(x),0);let after=0;while(isP(n)){after+=n.textContent.length;n=n.nextElementSibling}
    let pv=f.previousElementSibling,anchor=null;
    while(after<nd&&isP(pv)){after+=pv.textContent.length;anchor=pv;pv=pv.previousElementSibling}
    if(anchor)run.forEach(x=>anchor.before(x))})});
  box.querySelectorAll(".rg .claves").forEach(k=>{const t=(k.querySelector("b")||{}).textContent||"";k.classList.add(/disparo/i.test(t)?"r":/cuerpo/i.test(t)?"o":"g");const s=document.createElement("span");s.className="sweep";k.appendChild(s)});
  /* regla general de fichas de arma: el texto especial va siempre a la derecha de la tabla */
  box.querySelectorAll(".rg .wcard").forEach(c=>{let wr=c.querySelector(":scope>.wr");const ws=[...c.querySelectorAll(".ws")];if(!ws.length)return;
    if(!wr){const wt=c.querySelector(":scope>.wt");wr=document.createElement("div");wr.className="wr";wt.before(wr);wr.appendChild(wt)}
    const col=document.createElement("div");col.className="wsc";ws.forEach(x=>col.appendChild(x));wr.appendChild(col)});
  /* regla general de áreas de efecto: bordes de casilla con contraste, por encima de los círculos (las letras quedan encima) */
  box.querySelectorAll(".rg svg.ar-c").forEach(s=>{const cells=[...s.querySelectorAll(":scope>rect")];if(!cells.length)return;const over=document.createElementNS(s.namespaceURI,"g");
    [["#04140d",3.6],["#ffffff",1.4]].forEach(([c,w])=>cells.forEach(r=>{const x=r.cloneNode();x.setAttribute("fill","none");x.setAttribute("stroke",c);x.setAttribute("stroke-width",w);over.appendChild(x)}));
    s.appendChild(over);s.querySelectorAll("text").forEach(t=>{const g=t.parentNode===s?t:t.parentNode;if(g!==over)s.appendChild(g)})});
  /* áreas de efecto: código o imagen del libro (se recuerda la elección) */
  const AR=()=>{let v="cod";try{v=localStorage.getItem("cwo-ar")||"cod"}catch(e){}return v};
  const applyAr=()=>box.querySelectorAll(".rg").forEach(r=>r.dataset.ar=AR());applyAr();
  box.addEventListener("click",e=>{if(!e.target.closest(".artg"))return;const v=AR()==="img"?"cod":"img";try{localStorage.setItem("cwo-ar",v)}catch(x){}applyAr()});
  /* botón flotante para volver arriba (los cuatro libros) */
  const up=document.createElement("button");up.type="button";up.className="toup";up.title="Volver arriba";up.setAttribute("aria-label","Volver arriba");up.innerHTML='<b aria-hidden="true">▲</b><span aria-hidden="true">Arriba</span>';
  up.addEventListener("click",()=>scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"}));
  document.body.appendChild(up);
  const showUp=()=>up.classList.toggle("on",scrollY>innerHeight*.8);addEventListener("scroll",showUp,{passive:true});showUp();
  /* Dreadnoughts (4.4): escáner táctico al verlos y vista ampliada al pulsar */
  const dn=[...box.querySelectorAll(".rg .stab.dnt td.ei img")];
  if(dn.length){
    let dlg,hd;
    const wrap=(im,tag,cls)=>{const w=document.createElement(tag);w.className="dfx "+cls;const fig=document.createElement("span");fig.className="fg";
      const ln=document.createElement("i");ln.className="ln";ln.setAttribute("aria-hidden","true");const rt=document.createElement("i");rt.className="rt";rt.setAttribute("aria-hidden","true");
      im.before(w);fig.append(im,ln);w.append(fig,rt);return w};
    const mask=w=>{const u=`url("${w.querySelector("img").src}")`,l=w.querySelector(".ln");l.style.webkitMaskImage=u;l.style.maskImage=u};
    const scan=w=>{mask(w);w.classList.remove("go");void w.offsetWidth;w.classList.add("go")};
    const open=(src,name,cls)=>{
      if(!dlg){dlg=document.createElement("dialog");dlg.className="dfx-d";dlg.innerHTML='<button type="button" class="x" aria-label="Cerrar">×</button><div class="pic"><img alt=""></div><h3></h3><p></p>';document.body.appendChild(dlg);
        wrap(dlg.querySelector("img"),"div","big");dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest(".x"))dlg.close()})}
      const im=dlg.querySelector("img"),w=dlg.querySelector(".dfx");im.src=src;im.alt=name;dlg.querySelector("h3").textContent=name;dlg.querySelector("p").textContent=cls;dlg.setAttribute("aria-label",name);
      dlg.showModal?dlg.showModal():dlg.setAttribute("open","");scan(w);
      hd=hd||fetch("data/dread_hd.json").then(r=>r.json()).catch(()=>({}));
      hd.then(d=>{if(d[name]&&im.alt===name){im.src=d[name];mask(w)}})};
    const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seen.unobserve(e.target);scan(e.target)}}),{threshold:.6});
    dn.forEach(im=>{const name=im.alt,head=im.closest("table").querySelectorAll("th.h"),cls=head.length>1?head[head.length-1].textContent:"";
      const w=wrap(im,"button","thumb");w.type="button";w.title="Ampliar";w.setAttribute("aria-label","Ampliar "+name);
      w.addEventListener("click",()=>{scan(w);open(im.src,name,cls)});seen.observe(w)});
  }
  /* esquemas animados: se montan al abrir el apartado que los contiene */
  box.addEventListener("toggle",e=>{if(e.target.open&&window.CWOsch)CWOsch.mount(e.target)},true);
  box.addEventListener("click",e=>{const b=e.target.closest(".ctl button");if(!b)return;const ch=b.closest(".chapter");const op=b.dataset.a==="open";
    ch.querySelectorAll("details").forEach(d=>d.open=op);if(!op&&b.closest(".cfoot"))ch.scrollIntoView({behavior:"smooth",block:"start"});if(op&&window.CWOsch)CWOsch.mount(ch)});
  const links=Object.fromEntries([...toc.querySelectorAll("a")].map(a=>[a.dataset.id,a]));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)Object.entries(links).forEach(([k,a])=>a.classList.toggle("on",k===e.target.id))}),{rootMargin:"-30% 0px -60% 0px"});
  box.querySelectorAll(".chapter").forEach(c=>io.observe(c));
  /* buscador: indexa cada apartado y subapartado con su texto */
  const idx=[];
  box.querySelectorAll(".chapter.full").forEach(ch=>{ch.querySelectorAll("details.sec,details.ssub").forEach(d=>{
    const own=[...d.querySelector(".sb").childNodes].filter(n=>n.tagName!=="DETAILS").map(n=>n.textContent).join(" ");
    idx.push({id:d.id||"",h:d.querySelector("summary").textContent.trim().replace(/^(\d+(?:\.\d+)*)(?=[^\d.\s])/,"$1 "),c:(ch.querySelector(".num")?ch.querySelector(".num").textContent.trim()+" · ":"")+ch.querySelector("h2").textContent.trim(),t:own})})});
  const q=document.getElementById("rq"),res=document.getElementById("rres");
  const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const hl=(t,v)=>{const n=norm(t);let o="",i=0,j;while((j=n.indexOf(v,i))>=0){o+=esc(t.slice(i,j))+"<mark>"+esc(t.slice(j,j+v.length))+"</mark>";i=j+v.length}return o+esc(t.slice(i))};
  const esc=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;");
  q&&q.addEventListener("input",()=>{const v=norm(q.value.trim());if(v.length<3){res.hidden=true;res.innerHTML="";return}
    const hit=idx.filter(s=>s.id).map(s=>{const t=norm(s.h+" "+s.t);return t.includes(v)?{s,n:t.split(v).length-1}:null}).filter(Boolean).sort((a,b)=>b.n-a.n).slice(0,12);
    res.hidden=false;res.innerHTML=hit.length?hit.map(({s})=>{const raw=(s.h+" "+s.t).replace(/\s+/g," "),k=Math.max(0,norm(raw).indexOf(v)-40);
      return `<a href="#${s.id}" data-go="${s.id}"><b>${hl(s.h,v)}</b><span>${hl(s.c,v)} · …${hl(raw.slice(k,k+140),v)}…</span></a>`}).join(""):'<p class="none">Sin resultados en los capítulos ya publicados.</p>'});
  res&&res.addEventListener("click",e=>{const a=e.target.closest("a");if(a){e.preventDefault();res.hidden=true;history.replaceState(null,"","#"+a.dataset.go);goTo(a.dataset.go)}});
  CWO.hash=()=>goTo(location.hash.slice(1));
  if(location.hash)goTo(location.hash.slice(1));
});
})();
