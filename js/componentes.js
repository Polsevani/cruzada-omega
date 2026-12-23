/* Componentes: galería con tres pestañas (Cartas, Fichas de consulta, Troquel). Datos en data/items.json */
(()=>{
const DRIVE="";
const B={mar:["Marines","var(--mar)"],ali:["Alien","var(--ali)"],eld:["Eldar","var(--eld)"],dre:["Dreadnought","var(--dre)"],gen:["General","#c9d1cc"]};
const T={alien:"Alienígenas",equipo:"Equipo",escuadron:"Escuadrón",exarca:"Exarcas",orden:"Órdenes",suceso:"Sucesos",ref:"Referencia",ficha:"Fichas",blip:"Blips",refuerzo:"Refuerzos",token:"Tokens",rango:"Rangos y objetivos"};
const C={ang:["Ángeles Sangrientos","#d24545"],pun:["Puños Imperiales","#d8b43a"],ult:["Ultramarines","#3f7ad8"]};
const TABS={c:{n:"Cartas",h:"cartas",t:["alien","equipo","escuadron","exarca","orden","suceso","ref"],page:48},f:{n:"Fichas de consulta",h:"fichas",t:[],page:18},q:{n:"Piezas de troquel",h:"troquel",t:["blip","refuerzo","token","rango"],page:96}};
const PDF={alien:"Cartas ALIEN · A4",equipo:"Cartas de Equipo · A4",escuadron:"Cartas de Equipo Eldar · A4",exarca:"Cartas de Exarca · A4",orden:"Cartas de Órdenes · A4",suceso:"Cartas SUCESOS · A4",ref:"Cartas de referencia · A4",ficha:"Fichas de consulta · A4",blip:"Troquel · Blips",refuerzo:"Troquel · Refuerzos",token:"Troquel · Tokens",rango:"Troquel · Rangos y objetivos"};
fetch("data/items.json").then(r=>r.json()).then(raw=>{
const items=raw.map(([img,name,b,t,c,back,n,tab,shape,rol])=>({img,name,b,t,c,back,n,tab,shape,rol}));
const ROL={cmd:"Comandante",leg:"Legionario"};
const fromHash=Object.keys(TABS).find(k=>"#"+TABS[k].h===location.hash)||"c";
const sel={tab:fromHash,b:"all",t:"all",c:"all",r:"all"};let shown=0;
const grid=document.getElementById("grid"),count=document.getElementById("count"),more=document.getElementById("more");
const fB=document.getElementById("f-bando"),fT=document.getElementById("f-tipo"),fC=document.getElementById("f-cap"),tabs=document.getElementById("f-tab");
const drawTabs=()=>{tabs.innerHTML=Object.entries(TABS).map(([k,v])=>`<button class="tab" role="tab" data-v="${k}" aria-selected="${k===sel.tab}">${v.n}<small>${items.filter(i=>i.tab===k).length}</small></button>`).join("")};
drawTabs();
const chips=(el,label,key,map,keys)=>{
  const ks=keys||Object.keys(map);el.hidden=!ks.length;
  el.innerHTML=`<span>${label}</span>`+[["all","Todos"],...ks.map(k=>[k,Array.isArray(map[k])?map[k][0]:map[k]])].map(([k,l])=>{
    const col=(key==="b"||key==="c")&&k!=="all"?map[k][1]:"";
    return `<button class="chip" data-v="${k}" aria-pressed="${k===sel[key]}"${col?` style="--c:${col}"`:""}>${col?"<i></i>":""}${l}</button>`}).join("")};
const fR=document.getElementById("f-rol");
const buildFilters=()=>{const t=TABS[sel.tab],inTab=items.filter(i=>i.tab===sel.tab);
  chips(fB,"Bando","b",B,Object.keys(B).filter(k=>inTab.some(i=>i.b===k)));chips(fT,"Tipo","t",T,t.t);chips(fC,"Capítulo","c",C,Object.keys(C).filter(k=>inTab.some(i=>i.c===k)));chips(fR,"Equipo de","r",ROL,inTab.some(i=>i.rol)?["cmd","leg"]:[])};
const bind=(el,key)=>el.addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;sel[key]=c.dataset.v;el.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",x===c));draw()});
bind(fB,"b");bind(fT,"t");bind(fC,"c");bind(fR,"r");
tabs.addEventListener("click",e=>{const b=e.target.closest(".tab");if(!b||b.dataset.v===sel.tab)return;sel.tab=b.dataset.v;sel.b=sel.t=sel.c=sel.r="all";
  tabs.querySelectorAll(".tab").forEach(x=>x.setAttribute("aria-selected",x===b));try{history.replaceState(null,"","#"+TABS[sel.tab].h)}catch(_){}buildFilters();draw()});
CWO.hash=()=>{const k=Object.keys(TABS).find(k=>"#"+TABS[k].h===location.hash);if(k&&k!==sel.tab)tabs.querySelector(`[data-v="${k}"]`).click()};
let list=[];
const cell=i=>`<button class="item${i.tab==="q"?" q-"+i.shape:""}" data-i="${items.indexOf(i)}"><div class="ph"><img src="img/${i.img}.webp" alt="" loading="lazy" decoding="async"></div>${i.n>1?`<em>×${i.n}</em>`:""}<b>${i.name}</b><small><i style="color:${i.c?C[i.c][1]:B[i.b][1]};background:${i.c?C[i.c][1]:B[i.b][1]}"></i>${i.c?C[i.c][0]:B[i.b][0]} · ${T[i.t]}</small></button>`;
function paint(){const n=TABS[sel.tab].page;shown=Math.min(shown+n,list.length);
  grid.innerHTML=list.slice(0,shown).map(cell).join("")||`<p class="note">No hay piezas con esta combinación de filtros.</p>`;
  count.textContent=`${shown} de ${list.length} piezas`;more.hidden=shown>=list.length;more.textContent=`Ver más (${list.length-shown})`}
function draw(){list=items.filter(i=>i.tab===sel.tab&&(sel.b==="all"||i.b===sel.b)&&(sel.t==="all"||i.t===sel.t)&&(sel.c==="all"||i.c===sel.c)&&(sel.r==="all"||i.rol===sel.r));grid.className="grid g-"+sel.tab+(document.getElementById("real").getAttribute("aria-pressed")==="true"?" real":"");shown=0;paint()}
more.addEventListener("click",paint);buildFilters();draw();
/* Escala real: tamaños físicos en mm (cartas bridge 57×89; fichas de consulta 109×154; blips, refuerzos y tokens 25 mm; rangos 30×15) */
const LSg=k=>{try{return localStorage.getItem(k)}catch(_){return null}},LSs=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const K0=96/25.4;let kpx=parseFloat(LSg("cwo-pxmm"))||K0;const realB=document.getElementById("real"),calB=document.getElementById("cal"),calD=document.getElementById("calib");
const setK=v=>{kpx=v;document.documentElement.style.setProperty("--k",kpx);LSs("cwo-pxmm",kpx)};setK(kpx);
realB.addEventListener("click",()=>{const on=realB.getAttribute("aria-pressed")!=="true";realB.setAttribute("aria-pressed",on);calB.hidden=!on;grid.classList.toggle("real",on);grid.dataset.real=on?"1":"";});
const _draw=draw;
const ck=document.getElementById("cal-k"),cr=document.getElementById("cal-rect"),cn=document.getElementById("cal-n");
const paintCal=()=>{cr.style.width=85.6*kpx+"px";cr.style.height=53.98*kpx+"px";ck.value=kpx;cn.textContent=`Ahora: ${kpx.toFixed(3)} px por mm (${(kpx*25.4).toFixed(1)} px por pulgada).`};
calB.addEventListener("click",()=>{paintCal();open(calD)});
ck.addEventListener("input",()=>{setK(parseFloat(ck.value));paintCal()});
document.getElementById("cal-reset").addEventListener("click",()=>{setK(K0);paintCal()});


const open=d=>d.showModal?d.showModal():d.setAttribute("open","");
const lb=document.getElementById("lb"),li=document.getElementById("lb-img"),flip=document.getElementById("lb-flip");let cur=null,back=false;
const show=()=>{li.src=`img/${back?cur.back:cur.img}.webp`;li.alt=cur.name+(back?" (reverso)":"");flip.textContent=back?"Ver anverso":"Ver reverso"};

grid.addEventListener("click",e=>{const b=e.target.closest(".item");if(!b)return;cur=items[b.dataset.i];back=false;
  document.getElementById("lb-t").textContent=cur.name;
  document.getElementById("lb-d").innerHTML=`<dt>Bando</dt><dd>${B[cur.b][0]}${cur.c?" · "+C[cur.c][0]:""}</dd><dt>Tipo</dt><dd>${T[cur.t]}${cur.rol?" · de "+ROL[cur.rol]:""}</dd>${cur.n>1?`<dt>Cantidad</dt><dd>${cur.n}</dd>`:""}<dt>Versión</dt><dd>0.4.6</dd><dt>Archivo</dt><dd>${PDF[cur.t]}</dd>`;
  /* lleva a su bloque de la sección Descargas */
  const dl=cur.tab==="q"?(cur.t==="rango"?"rangos":"tokens"):cur.tab==="f"?"fichas-"+(cur.c||(cur.b==="eld"?"eldar":"alien")):"cartas-"+(cur.t==="ref"?"referencia":cur.t==="suceso"?"sucesos":cur.c||(cur.b==="eld"?"eldar":"alien"));
  document.getElementById("lb-dl").href="index.html#d-"+dl;
  flip.hidden=!cur.back;show();open(lb)});
document.getElementById("lb-dl").addEventListener("click",()=>lb.close());
flip.addEventListener("click",()=>{back=!back;show()});
document.getElementById("lb-x").addEventListener("click",()=>lb.close());
lb.addEventListener("click",e=>{if(e.target===lb)lb.close()});
});
})();
