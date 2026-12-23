/* FAQ con buscador y notas de las versiones: carga data/faq.json. */
(()=>{
const $=s=>document.querySelector(s),q=$("#fq-q"),list=$("#fq-list"),fil=$("#fq-fil"),cnt=$("#fq-n"),all=$("#fq-all");
const plain=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let D=null,group="";

// Resalta las coincidencias sin distinguir tildes ni mayúsculas
function mark(text,words){
  if(!words.length)return esc(text);
  let flat="",map=[];
  [...text].forEach((c,i)=>{for(const x of plain(c)){flat+=x;map.push(i)}});
  const chars=[...text],hit=new Array(chars.length).fill(false);
  words.forEach(w=>{let p=flat.indexOf(w);while(p>=0){for(let k=p;k<p+w.length;k++)hit[map[k]]=true;p=flat.indexOf(w,p+w.length)}});
  let out="",on=false;
  chars.forEach((c,i)=>{if(hit[i]!==on){out+=on?"</mark>":"<mark>";on=hit[i]}out+=esc(c)});
  return out+(on?"</mark>":"");
}
const stem=w=>w.length>4?w.replace(/(es|s)$/,""):w;

function render(){
  const words=plain(q.value).split(/\s+/).filter(w=>w.length>1).map(stem);
  let n=0,num=0,html="";
  D.faq.forEach(g=>{
    const rows=g.q.map(x=>({x,num:++num})).filter(({x})=>{const t=plain(x.p+" "+x.r);return words.every(w=>t.includes(w))});
    if(!rows.length||(group&&group!==g.id))return;
    n+=rows.length;
    html+=`<h2 class="fq-g">${esc(g.t)}</h2>`+rows.map(({x,num})=>`<details class="fq-i" id="faq-${num}"${words.length?" open":""}><summary><b>${num}</b><span>${mark(x.p,words)}</span></summary><p>${mark(x.r,words)}</p></details>`).join("");
  });
  const total=D.faq.reduce((a,g)=>a+g.q.length,0);
  list.innerHTML=html||`<p class="gl-none">No hay ninguna pregunta con esas palabras${group?" en este tema. Prueba con «Todos»":""}.</p>`;
  cnt.textContent=words.length||group?`${n} de ${total} preguntas`:`${total} preguntas`;
  label();
}
const items=()=>[...list.querySelectorAll("details")];
function label(){const i=items();all.hidden=!i.length;all.textContent=i.length&&i.every(d=>d.open)?"Plegar todas":"Desplegar todas"}
function tab(n){
  [1,2].forEach(i=>{const b=$("#fq-t"+i),on=i===n;b.setAttribute("aria-selected",on);b.setAttribute("aria-pressed",on);$("#fq-p"+i).hidden=!on});
}
$("#fq-t1").addEventListener("click",()=>tab(1));
$("#fq-t2").addEventListener("click",()=>tab(2));
q.addEventListener("input",()=>D&&render());
q.addEventListener("keydown",e=>{if(e.key==="Escape"){q.value="";D&&render()}});
all.addEventListener("click",()=>{const open=!items().every(d=>d.open);items().forEach(d=>d.open=open);label()});
list.addEventListener("toggle",label,true);
fil.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;group=b.dataset.g;
  fil.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));render()});

fetch("data/faq.json").then(r=>r.json()).then(d=>{
  D=d;
  fil.innerHTML=[["","Todos"],...d.faq.map(g=>[g.id,g.t])].map(([id,t])=>`<button type="button" data-g="${esc(id)}" aria-pressed="${!id}">${esc(t)}</button>`).join("");
  $("#fq-notes").innerHTML=d.notas.map(x=>`<details class="fq-v"${/\(0\.4\.6\)/.test(x.t)?" open":""}><summary>${esc(x.t)}</summary><div>${x.h}</div></details>`).join("");
  const p=new URLSearchParams(location.search);
  if(p.get("q"))q.value=p.get("q");
  if(p.get("v")!==null)tab(2);
  render();
}).catch(()=>{list.innerHTML='<p class="gl-none">No se han podido cargar las FAQ.</p>'});
})();
