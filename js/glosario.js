/* Buscador del glosario: carga data/glosario.json y autocompleta mientras se escribe. */
(()=>{
const $=s=>document.querySelector(s),q=$("#gl-q"),sug=$("#gl-sug"),res=$("#gl-res");
const norm=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[«»"“”]/g,"").replace(/\s+/g," ").trim();
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let G=[],T=[],cur=null;
fetch("data/glosario.json").then(r=>r.json()).then(d=>{
  G=d;const m=new Map();
  d.forEach(e=>{const k=norm(e.t);if(!m.has(k))m.set(k,{k,t:e.t,e:[]});m.get(k).e.push(e)});
  T=[...m.values()].sort((a,b)=>a.k.localeCompare(b.k,"es"));
  $("#gl-cnt").textContent=T.length;
  const u=new URLSearchParams(location.search).get("q");if(u){q.value=u;run(false)}
}).catch(()=>{res.innerHTML='<p class="gl-none">No se ha podido cargar el glosario.</p>'});
function match(v){
  const n=norm(v);if(!n)return[];
  const a=T.filter(t=>t.k.startsWith(n));
  if(a.length)return a;
  return T.filter(t=>t.k.split(/[\s()\/,–-]+/).some(w=>w&&w.startsWith(n)));
}
function refs(e){
  const g=new Map();
  e.r.forEach(r=>{const k=r.c||"";if(!g.has(k))g.set(k,{ch:r.ch,s:new Map()});r.s.forEach((s,i)=>g.get(k).s.set(s,(r.sh||[])[i]))});
  const a=(h,t)=>h?`<a href="${h}" data-tr>${esc(t)}</a>`:esc(t);
  return [...g].map(([c,o])=>{const s=[...o.s];return `<li>${c?`<b>Capítulo ${a(o.ch,c)}</b>`:""}${s.length&&s.length<=3?` <span>· ${s.map(([t,h])=>a(h,t)).join("; ")}</span>`:""}</li>`}).join("");
}
function show(t){
  cur=t;
  res.innerHTML=t.e.map(e=>`<article class="gl-card"><h2>${esc(e.t)}</h2><p class="gl-d">${esc(e.d)}</p>
    <dl><div><dt>Libro</dt><dd>${esc(e.b)}</dd></div><div><dt>Página</dt><dd>${e.r.length>1||/[–,]/.test(e.p)?"pp. ":"p. "}${esc(e.p)}</dd></div></dl>
    <ul class="gl-ch">${refs(e)}</ul></article>`).join("");
}
function run(complete){
  const v=q.value,m=match(v);
  sug.innerHTML="";q.parentElement.classList.remove("has");
  if(!v.trim()){res.innerHTML="";cur=null;return}
  if(!m.length){res.innerHTML='<p class="gl-none">Esa palabra no está en el glosario.</p>';cur=null;return}
  const n=norm(v),first=m[0];
  if(complete&&first.k.startsWith(n)&&first.t.length>v.length&&norm(first.t.slice(0,v.length))===n){
    q.value=v+first.t.slice(v.length);q.setSelectionRange(v.length,q.value.length);
  }
  show(first);
  if(m.length>1){sug.innerHTML=m.slice(0,12).map((t,i)=>`<li role="option" tabindex="0" data-i="${i}"${t===first?' aria-selected="true"':""}>${esc(t.t)}<small>${[...new Set(t.e.map(e=>e.b))].map(esc).join(" · ")}</small></li>`).join("");
    sug._m=m}
}
q.addEventListener("input",e=>run(!/deleteContent|historyUndo/.test(e.inputType||"")));
function pick(li){const t=sug._m[+li.dataset.i];q.value=t.t;show(t);sug.querySelectorAll("li").forEach(x=>x.removeAttribute("aria-selected"));li.setAttribute("aria-selected","true")}
sug.addEventListener("click",e=>{const li=e.target.closest("li");if(li)pick(li)});
sug.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){const li=e.target.closest("li");if(li){e.preventDefault();pick(li)}}});
q.addEventListener("keydown",e=>{if(e.key==="Escape"){q.value="";run(false)}});
})();
