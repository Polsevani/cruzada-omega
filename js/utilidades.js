/* Cruzada Omega · Utilidades de partida: dados, baraja de Sucesos Alien y perfil de jugador Marine.
   Todo se guarda solo en este dispositivo (localStorage). Los datos de dados salen del Libro de Reglas 0.4.6 y de las fichas de consulta. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const R=n=>Math.floor(Math.random()*n);
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const root=$("#utgrid");if(!root)return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const RET=t=>`<circle cx="12" cy="12" r="6.4" fill="none" stroke-width="1.2"/><path d="M12 2.6v4M12 17.4v4M2.6 12h4M17.4 12h4" stroke-width="1.2" stroke-linecap="round"/>`;
const dIc=(t,n)=>n>0?Array.from({length:n},()=>`<svg class="di ${t}" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="2.5"/><g>${RET(t)}</g></svg>`).join(""):"0";
const stepper=(k,v)=>`<span class="st${k==="b"||k==="r"?" dic":""}" data-k="${k}"><button type="button" data-d="-1" aria-label="Menos">−</button><output aria-label="${v}">${k==="b"||k==="r"?dIc(k,v):v}</output><button type="button" data-d="1" aria-label="Más">+</button></span>`;

/* ============ Barra de configuración de pantalla ============ */
const MODS=[["dados","Dados"],["baraja","Baraja de Sucesos"],["perfil","Perfil de jugador"],["hojas","Hojas"]];
const cfg=Object.assign({on:{},cols:0},LS.get("cwo-ut-cfg",{}));cfg.on=Object.assign({dados:true,baraja:true,perfil:true,hojas:true},cfg.on);
const bar=$("#utbar");
function drawBar(){
  bar.innerHTML=`<span class="lb">En pantalla</span>`+MODS.map(([k,n])=>`<button type="button" class="chip" data-m="${k}" aria-pressed="${!!cfg.on[k]}">${n}</button>`).join("")+
  `<button type="button" class="chip alt" data-all="1">Todas</button><button type="button" class="chip alt" data-all="0">Ninguna</button>`+
  `<span class="grp"><span class="lb sp">Columnas</span>`+[[0,"Auto"],[1,"1"],[2,"2"],[3,"3"]].map(([v,n])=>`<button type="button" class="chip alt" data-c="${v}" aria-pressed="${cfg.cols===v}">${n}</button>`).join("")+"</span>";
}
function applyCfg(){
  MODS.forEach(([k])=>{const w=$("#w-"+k);if(w)w.hidden=!cfg.on[k]});
  root.dataset.cols=cfg.cols;$("#utnone").hidden=MODS.some(([k])=>cfg.on[k]);
  LS.set("cwo-ut-cfg",cfg);drawBar();
}
bar.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.m)cfg.on[b.dataset.m]=!cfg.on[b.dataset.m];
  else if(b.dataset.all)MODS.forEach(([k])=>cfg.on[k]=b.dataset.all==="1");
  else if(b.dataset.c)cfg.cols=+b.dataset.c;
  applyCfg()});

/* ============ Visor de imagen ============ */
const lb=document.createElement("div");lb.className="utlb";lb.hidden=true;lb.innerHTML=`<button type="button" aria-label="Cerrar">×</button><img alt="">`;document.body.appendChild(lb);
lb.addEventListener("click",()=>lb.hidden=true);addEventListener("keydown",e=>{if(e.key==="Escape")lb.hidden=true});
const zoom=(src,alt)=>{$("img",lb).src=src;$("img",lb).alt=alt||"";lb.hidden=false};

/* ============ 1 · DADOS ============ */
const FACES={b:[0,0,0,0,1,2],r:[0,0,0,1,2,3]};
const P=s=>({b:+((s||"").match(/(\d+)B/)||[0,0])[1],r:+((s||"").match(/(\d+)R/)||[0,0])[1]});
const U=(id,n,av,pv,sh,me,o={})=>Object.assign({id,n,av,pv,sh,me,tags:[]},o);
const GROUPS=[
 {id:"mar",n:"Marines",u:[
  U("lb","Legionario · Bolter",2,1,"2B","2B"),
  U("lp","Legionario · Cañón de Plasma",2,1,"2R","2B",{note:"Arma pesada: disparo en línea."}),
  U("la","Legionario · Cañón de Asalto",2,1,"2R","2B",{note:"Arma pesada de área."}),
  U("ll","Legionario · Lanzamisiles",2,1,"2R","2B",{area:1,note:"Casilla objetivo: total de los dados. Casillas adyacentes: el dado mayor."}),
  U("cr","Comandante · Rifle Bolter",2,6,"2R","2B"),
  U("ch","Comandante · Hacha de Energía y Pistola Bolter",2,6,"2B","2R",{tags:["penetrante"]}),
  U("ce","Comandante · Espada de Energía y Guante de Energía",2,6,"","2R+2B",{tags:["dominante","secundaria"],sec:2})]},
 {id:"ali",n:"Alien",u:[
  U("gr","Gretchin",0,1,"2B","2B",{mod:-1,tags:["pequeño"]}),
  U("or","Orko",1,1,"2B","2B",{tags:["agresivo"]}),
  U("cl","Legionario del Caos · Arma ligera",2,1,"2B","2B"),
  U("cp","Legionario del Caos · Arma pesada",2,1,"2R","2B",{area:1,note:"Lanzamisiles: casilla objetivo total, adyacentes el dado mayor."}),
  U("cc","Comandante del Caos",2,1,"2R","2B",{tags:["dureza"]}),
  U("an","Androide",2,1,"3B","2R",{tags:["resistente"]}),
  U("ro","Robagenes",2,1,"","2R",{tags:["desgarrador"]}),
  U("db","Dreadnought · cada Bolter",4,3,"2B","",{note:"Tiene 2 Bolters (todos los Dreadnoughts VII–X). No combate cuerpo a cuerpo."}),
  U("dp","Dreadnought · cada Arma Pesada o Devastadora",4,3,"2R","",{area:1,note:"Armas Pesadas o Devastadoras: 2 en el VII y el VIII, 4 en el IX y el X. No combate cuerpo a cuerpo."})]},
 {id:"eld",n:"Eldar",u:[
  U("ex","Exarca · Pistola Shuriken y Espada Halo",1,6,"2B","3B",{tags:["reflejos","centella"],note:"Furtivo al disparar; Centella al combatir."}),
  U("gc","Guerrero · Catapulta Shuriken",1,1,"2B","2B",{note:"Furtivo."}),
  U("gpa","Guerrero · Proyector Prismático · A Haz Enfocado",1,1,"1R+3B","2B",{note:"Un solo objetivo en Línea de Visión."}),
  U("gpb","Guerrero · Proyector Prismático · B Dispersión Media",1,1,"1R+2B","2B",{area:1,note:"Área de 2×2 casillas."}),
  U("gpc","Guerrero · Proyector Prismático · C Dispersión Alta",1,1,"1R+1B","2B",{area:1,note:"Área de 3×3 casillas."}),
  U("gs","Guerrero · Cañón Shuriken",1,1,"1R+1B","2B",{note:"Maniobrable ×3: tira tres veces."}),
  U("gl","Guerrero · Lanzador Blaster",1,1,"2R","2B",{area:1})]}
];
const TAGN={penetrante:"Penetrante: reduce 1 el Valor de Armadura del rival si combate con Ímpetu.",dominante:"Dominante: gana el combate si empata.",secundaria:"Secundaria: se descartan tantos dados como dados añade el arma (pulsa los dados para excluirlos).",
 pequeño:"Pequeño",agresivo:"Agresivo: con Ímpetu puede repetir un dado (pulsa un dado una vez).",dureza:"Dureza: tira 1 dado rojo cuando le impacten; recupera esos Puntos de Vida.",resistente:"Resistente: tira 1 dado blanco cuando le impacten; recupera esos Puntos de Vida.",
 desgarrador:"Desgarrador: cada 3 en un dado rojo reduce 1 el Valor de Armadura del rival si gana.",reflejos:"Reflejos: anula el Ímpetu del rival en combate.",centella:"Centella",furtivo:"Furtivo"};
const D={mode:"me",cob:0,log:[],S:{A:null,B:null}};
const newSide=()=>({g:"free",u:"",b:2,r:0,mod:0,av:2,pv:1,imp:false,dice:[],ex:[],rerolled:false});
D.S.A=newSide();D.S.B=newSide();D.S.B.b=0;D.S.B.r=2;
const unit=s=>{const g=GROUPS.find(x=>x.id===s.g);return g&&g.u.find(x=>x.id===s.u)};
const wD=$("#w-dados");
function sideHTML(k){const s=D.S[k];const g=GROUPS.find(x=>x.id===s.g);const u=unit(s);
  return `<div class="dside" data-s="${k}"><h4>${k==="A"?"Atacante":"Defensor"}${k==="A"?" <small>(tira primero)</small>":""}</h4>
  <div class="row2"><label>Bando<select data-k="g"><option value="free"${s.g==="free"?" selected":""}>Libre</option>${GROUPS.map(x=>`<option value="${x.id}"${s.g===x.id?" selected":""}>${x.n}</option>`).join("")}</select></label>
  <label>Figura<select data-k="u"${g?"":" disabled"}><option value="">—</option>${g?g.u.map(x=>`<option value="${x.id}"${s.u===x.id?" selected":""}>${esc(x.n)}</option>`).join(""):""}</select></label></div>
  <div class="dd"><label>Blancos${stepper("b",s.b)}</label><label>Rojos${stepper("r",s.r)}</label><label>Modificador${stepper("mod",s.mod)}</label><label>Armadura${stepper("av",s.av)}</label></div>
  <label class="chk"><input type="checkbox" data-k="imp"${s.imp?" checked":""}> Con Ímpetu</label>
  <div class="tg">${u?`${u.chk?`<span class="warn">Dados por confirmar</span>`:""}${u.tags.map(t=>`<span title="${esc(TAGN[t]||"")}">${t}</span>`).join("")}${u.note?`<p>${esc(u.note)}</p>`:""}`:""}</div>
  <div class="dice" data-dice></div><p class="tot" data-tot></p></div>`}
function drawDados(){
  wD.innerHTML=`<header class="uh"><h2>Simulador de dados</h2><div class="seg"><button type="button" data-mode="me" aria-pressed="${D.mode==="me"}">Cuerpo a cuerpo</button><button type="button" data-mode="sh" aria-pressed="${D.mode==="sh"}">Disparo</button></div></header>
  <p class="help">Dados blancos: 0, 0, 0, 0, 1, 2. Dados rojos: 0, 0, 0, 1, 2, 3. Elige una figura para precargar sus dados o ajusta los dados libremente.</p>
  <div class="duel">${sideHTML("A")}<div class="vs" aria-hidden="true">VS</div>${D.mode==="me"?sideHTML("B"):`<div class="dside" data-s="B"><h4>Objetivo</h4>
   <div class="row2"><label>Bando<select data-k="g"><option value="free"${D.S.B.g==="free"?" selected":""}>Libre</option>${GROUPS.map(x=>`<option value="${x.id}"${D.S.B.g===x.id?" selected":""}>${x.n}</option>`).join("")}</select></label>
   <label>Figura<select data-k="u"${GROUPS.find(x=>x.id===D.S.B.g)?"":" disabled"}><option value="">—</option>${(GROUPS.find(x=>x.id===D.S.B.g)||{u:[]}).u.map(x=>`<option value="${x.id}"${D.S.B.u===x.id?" selected":""}>${esc(x.n)}</option>`).join("")}</select></label></div>
   <div class="dd"><label>Armadura${stepper("av",D.S.B.av)}</label><label>Cobertura<select data-k="cob"><option value="0"${D.cob==0?" selected":""}>Ninguna</option><option value="1"${D.cob==1?" selected":""}>Media (+1)</option><option value="2"${D.cob==2?" selected":""}>Alta (+2)</option></select></label></div><p class="tot" data-tot></p></div>`}</div>
  <div class="act"><button type="button" class="btn" data-roll>Tirar dados</button><button type="button" class="btn alt" data-swap>Intercambiar lados</button></div>
  <div class="res" data-res aria-live="polite">Pulsa «Tirar dados».</div><ol class="hist" data-hist></ol>`;
  paintDice();paintHist()}
function dieEl(t,v,i,s,ex){return `<button type="button" class="die ${t}${ex?" ex":""}" data-i="${i}" data-s="${s}" aria-label="Dado ${t==="b"?"blanco":"rojo"}: ${v}${ex?", excluido":""}">${v}</button>`}
function paintDice(){["A","B"].forEach(k=>{const el=$(`.dside[data-s="${k}"] [data-dice]`,wD);if(!el)return;const s=D.S[k];el.innerHTML=s.dice.map((d,i)=>dieEl(d.t,d.v,i,k,s.ex.includes(i))).join("")})}
function paintHist(){const h=$("[data-hist]",wD);h.innerHTML=D.log.map(x=>`<li>${esc(x)}</li>`).join("")}
function setUnit(k,id){const s=D.S[k],u=unit({g:s.g,u:id});s.u=id;s.dice=[];s.ex=[];s.rerolled=false;if(!u)return;
  if(k==="B"&&D.mode==="sh"){s.av=u.av;s.pv=u.pv;return}
  const p=P(D.mode==="me"?u.me:u.sh);s.b=p.b;s.r=p.r;s.mod=(D.mode==="me"&&u.mod)||0;s.av=u.av;s.pv=u.pv;s.imp=false}
const roll1=t=>FACES[t][R(6)];
const tagsOf=s=>(unit(s)||{tags:[]}).tags;
function impOf(s,opp){const live=s.dice.filter((d,i)=>!s.ex.includes(i));return D.mode==="me"&&s.imp&&live.some(d=>d.v>0)&&!(opp&&tagsOf(opp).includes("reflejos"))?1:0}
function total(s,opp){const sum=s.dice.reduce((a,d,i)=>a+(s.ex.includes(i)?0:d.v),0);return Math.max(0,sum+(s.mod||0)+impOf(s,opp))}
function autoExclude(s){const u=unit(s);const n=u&&u.sec?u.sec:0;s.ex=[];if(!n)return;s.dice.map((d,i)=>[d.v,i]).sort((a,b)=>a[0]-b[0]).slice(0,n).forEach(x=>s.ex.push(x[1]))}
function rollSide(s){const ds=[];for(let i=0;i<s.r;i++)ds.push({t:"r",v:roll1("r")});for(let i=0;i<s.b;i++)ds.push({t:"b",v:roll1("b")});s.dice=ds;s.rerolled=false;autoExclude(s)}
function animate(done){if(RM){done();return}
  const els=$$(".die",wD);let n=0;const iv=setInterval(()=>{n++;els.forEach(e=>{if(e.isConnected)e.textContent=FACES[e.classList.contains("r")?"r":"b"][R(6)]});if(n>=9){clearInterval(iv);done()}},60)}
function resolve(){
  const A=D.S.A,B=D.S.B,res=$("[data-res]",wD);const uA=unit(A),uB=unit(B);const tA=total(A,B);
  $(`.dside[data-s="A"] [data-tot]`,wD).textContent=`Total: ${tA}${impOf(A,B)?" (incluye +1 de Ímpetu)":""}`;
  const out=[];
  if(D.mode==="sh"){
    const cob=+D.cob,avEff=B.av+cob;const dmg=Math.max(0,tA-avEff);
    out.push(`<b>Disparo: ${tA}</b> contra Armadura ${B.av}${cob?` + cobertura ${cob}`:""}.`);
    out.push(dmg>0?`<span class="hit">${dmg} ${dmg===1?"Punto de Vida":"Puntos de Vida"} de daño</span>${B.pv?` (de ${B.pv})`:""}.`:`<span class="miss">La armadura detiene el disparo.</span>`);
    if(uA&&uA.area){const mx=A.dice.reduce((m,d)=>Math.max(m,d.v),0);out.push(`Área: la casilla objetivo recibe ${tA}; las casillas adyacentes reciben ${mx}.`)}
    const tg=tagsOf(B);if(dmg>0&&(tg.includes("dureza")||tg.includes("resistente"))){const t=tg.includes("dureza")?"r":"b";const rv=roll1(t);out.push(`${tg.includes("dureza")?"Dureza":"Resistente"}: dado ${t==="r"?"rojo":"blanco"} = ${rv}; recupera ${rv}. Daño final: ${Math.max(0,dmg-rv)}.`)}
    res.innerHTML=out.join("<br>");pushLog(`Disparo ${uA?uA.n:"libre"} → ${B.av}${cob?"+"+cob:""}: ${tA} → daño ${dmg}`);return}
  const tB=total(B,A);$(`.dside[data-s="B"] [data-tot]`,wD).textContent=`Total: ${tB}${impOf(B,A)?" (incluye +1 de Ímpetu)":""}`;
  const dom=s=>tagsOf(s).includes("dominante"),ref=s=>tagsOf(s).includes("reflejos");
  let W=null;if(tA>tB)W="A";else if(tB>tA)W="B";else if(dom(A)&&!dom(B))W="A";else if(dom(B)&&!dom(A))W="B";
  out.push(`<b>Atacante ${tA}</b> · <b>Defensor ${tB}</b>`);
  if(!W){out.push(`<span class="miss">Empate: nadie pierde Puntos de Vida.</span>`);res.innerHTML=out.join("<br>");pushLog(`Cuerpo a cuerpo ${tA}–${tB}: empate`);return}
  if(tA===tB)out.push(`Empate resuelto por Dominante.`);
  const w=D.S[W],l=D.S[W==="A"?"B":"A"],tw=W==="A"?tA:tB;
  const impW=w.imp&&!ref(l);let av=l.av;const notes=[];
  if(tagsOf(w).includes("penetrante")&&impW){av-=1;notes.push("Penetrante −1 Armadura")}
  if(tagsOf(w).includes("desgarrador")){const k=w.dice.filter(d=>d.t==="r"&&d.v===3).length;if(k){av-=k;notes.push(`Desgarrador −${k} Armadura`)}}
  if(w.imp&&ref(l))notes.push("Reflejos anula el Ímpetu del ganador");
  av=Math.max(0,av);const dmg=Math.max(0,tw-av);
  out.push(`Gana el ${W==="A"?"atacante":"defensor"}. Armadura del perdedor: ${av}${notes.length?` (${notes.join("; ")})`:""}.`);
  out.push(dmg>0?`<span class="hit">El perdedor pierde ${dmg} ${dmg===1?"Punto de Vida":"Puntos de Vida"}</span>${l.pv?` (de ${l.pv})`:""}.`:`<span class="miss">La armadura absorbe el golpe.</span>`);
  const tg=tagsOf(l);if(dmg>0&&(tg.includes("dureza")||tg.includes("resistente"))){const t=tg.includes("dureza")?"r":"b";const rv=roll1(t);out.push(`${tg.includes("dureza")?"Dureza":"Resistente"}: dado ${t==="r"?"rojo":"blanco"} = ${rv}; recupera ${rv}. Daño final: ${Math.max(0,dmg-rv)}.`)}
  res.innerHTML=out.join("<br>");pushLog(`Cuerpo a cuerpo ${tA}–${tB}: gana ${W==="A"?"atacante":"defensor"}, daño ${dmg}`)}
function pushLog(t){D.log.unshift(t);D.log=D.log.slice(0,6);paintHist()}
function doRoll(){const A=D.S.A,B=D.S.B;rollSide(A);if(D.mode==="me")rollSide(B);else{B.dice=[];B.ex=[]}
  paintDice();wD.classList.add("rolling");$$(".dside [data-tot]",wD).forEach(e=>e.textContent="");$("[data-res]",wD).textContent="…";
  animate(()=>{wD.classList.remove("rolling");paintDice();resolve()})}
wD.addEventListener("click",e=>{
  const m=e.target.closest("[data-mode]");if(m){D.mode=m.dataset.mode;D.S.A=newSide();D.S.B=newSide();D.S.B.b=0;D.S.B.r=2;drawDados();return}
  if(e.target.closest("[data-roll]")){doRoll();return}
  if(e.target.closest("[data-swap]")){[D.S.A,D.S.B]=[D.S.B,D.S.A];drawDados();return}
  const st=e.target.closest(".st button");if(st){const box=st.closest(".st"),k=box.dataset.k,sd=D.S[st.closest(".dside").dataset.s];const lim={b:[0,10],r:[0,10],mod:[-5,5],av:[0,9]}[k];sd[k]=Math.max(lim[0],Math.min(lim[1],sd[k]+(+st.dataset.d)));{const o=$("output",box);if(k==="b"||k==="r")o.innerHTML=dIc(k,sd[k]);else o.textContent=sd[k];o.setAttribute("aria-label",sd[k])}return}
  const dd=e.target.closest(".die");if(dd){const s=D.S[dd.dataset.s],i=+dd.dataset.i,u=unit(s);
    if(u&&u.sec){const at=s.ex.indexOf(i);at>=0?s.ex.splice(at,1):s.ex.push(i);paintDice();resolve();return}
    if(tagsOf(s).includes("agresivo")&&s.imp&&!s.rerolled){s.dice[i].v=roll1(s.dice[i].t);s.rerolled=true;paintDice();resolve();return}}
});
wD.addEventListener("change",e=>{const el=e.target,sideEl=el.closest(".dside");
  if(el.dataset.k==="cob"){D.cob=+el.value;return}
  if(!sideEl)return;const s=D.S[sideEl.dataset.s],k=el.dataset.k;
  if(k==="g"){s.g=el.value;s.u="";s.dice=[];if(el.value==="free")s.mod=0;drawDados()}
  else if(k==="u"){setUnit(sideEl.dataset.s,el.value);drawDados()}
  else if(k==="imp"){s.imp=el.checked}});
drawDados();

/* ============ 2 · BARAJA DE SUCESOS ============ */
const wB=$("#w-baraja");
const K={cards:[],sel:[],n:28,deck:[],drawn:[],cur:null};
const KB=Object.assign({sel:null,n:28,deck:[],drawn:[]},LS.get("cwo-ut-deck",{}));
const saveDeck=()=>LS.set("cwo-ut-deck",{sel:K.sel,n:K.n,deck:K.deck,drawn:K.drawn});
const byImg=i=>K.cards.find(c=>c.img===i);
/* Efecto de cada Suceso original según el icono central: calavera dorada = beneficioso para los Marines; estrella del Caos = perjudicial. */
const BEN=["c/045","c/053","c/056","c/059","c/061","c/064"],COPIAS={"c/055":3};
const efecto=i=>BEN.includes(i)?"b":"p";
function prepare(){const pool=K.sel.filter(byImg).flatMap(i=>Array(COPIAS[i]||1).fill(i));const n=Math.max(1,Math.min(K.n,pool.length));K.deck=shuffle(pool).slice(0,n);K.drawn=[];K.cur=null;saveDeck();drawBaraja()}
function drawBaraja(){const left=K.deck.length,tot=left+K.drawn.length;const cur=K.cur||K.drawn[0];
  const grp=(b,l)=>{const c=K.cards.filter(x=>x.b===b);return `<label class="chk"><input type="checkbox" data-grp="${b}"${c.length&&c.every(x=>K.sel.includes(x.img))?" checked":""}> ${l} (${c.length})</label>`};
  wB.innerHTML=`<header class="uh"><h2>Baraja de Sucesos Alien</h2></header>
  <div class="deckrow"><div class="pile${left?"":" empty"}" data-draw role="button" tabindex="0" aria-label="Robar carta">${left?`<img src="img/c/043.webp" alt="Reverso de carta de Sucesos Alien" width="362" height="563">`:""}<span class="cnt"><b>${left}</b><small>de ${tot}</small></span></div>
   <div class="shown">${cur?`<img class="flipin" src="img/${cur}.webp" alt="${esc((byImg(cur)||{}).name||"Carta")}" data-zoom="${cur}">`:`<p class="ph">${tot?"Roba la primera carta.":"Prepara la baraja."}</p>`}</div></div>
  ${left===0&&tot?`<p class="alarm" role="alert">¡Se acabó la baraja! Si el jugador Alien acaba de robar su última carta, los Marines juegan un turno más y la partida termina.</p>`:""}
  <div class="act"><button type="button" class="btn" data-draw${left?"":" disabled"}>Robar carta</button><button type="button" class="btn alt" data-back${K.drawn.length?"":" disabled"}>Devolver última</button><button type="button" class="btn alt" data-prep>Barajar de nuevo</button></div>
  ${K.drawn.length?`<div class="hs" aria-label="Cartas robadas">${K.drawn.map((i,ix)=>`<img src="img/${i}.webp" alt="${esc((byImg(i)||{}).name||"")}" data-n="${esc((byImg(i)||{}).name||"")}" data-show="${i}" loading="lazy">`).join("")}</div>`:""}
  <details class="set"><summary>Preparar la baraja (${K.sel.length} cartas elegidas)</summary>
   <div class="setc">${grp("ali","Alien")}${grp("eld","Eldar")}<label>Cartas en la baraja<span class="st" data-k="n"><button type="button" data-d="-1">−</button><output>${K.n}</output><button type="button" data-d="1">+</button></span></label></div>
   <p class="help">La baraja original tiene 28 cartas: 26 distintas, con la carta Robagenes repetida 3 veces. Las marcadas con una calavera dorada son <b>beneficiosas</b> para los Marines (6) y las del símbolo del Caos, <b>perjudiciales</b> (20). Se escogen al azar entre las elegidas y se baraja. Pulsa una carta para elegirla o quitarla.</p>
   <div class="pick">${K.cards.map(c=>`<button type="button" class="pk${K.sel.includes(c.img)?" on":""}" data-pick="${c.img}" data-n="${esc(c.name)}" aria-pressed="${K.sel.includes(c.img)}"><img src="img/${c.img}.webp" alt="${esc(c.name)}" loading="lazy">${c.b==="ali"?`<i class="tb ${efecto(c.img)}" title="${efecto(c.img)==="b"?"Beneficioso para los Marines":"Perjudicial para los Marines"}"></i>`:""}</button>`).join("")}</div>
   <div class="act"><button type="button" class="btn" data-prep>Preparar baraja nueva</button></div></details>`}
function drawCard(){if(!K.deck.length)return;const c=K.deck.shift();K.drawn.unshift(c);K.cur=c;saveDeck();drawBaraja()}
wB.addEventListener("click",e=>{
  if(e.target.closest("[data-prep]")){prepare();return}
  if(e.target.closest("[data-draw]")){drawCard();return}
  if(e.target.closest("[data-back]")){if(K.drawn.length){K.deck.unshift(K.drawn.shift());K.cur=null;saveDeck();drawBaraja()}return}
  const sh=e.target.closest("[data-show]");if(sh){K.cur=sh.dataset.show;drawBaraja();return}
  const z=e.target.closest("[data-zoom]");if(z){zoom(`img/${z.dataset.zoom}.webp`,z.alt);return}
  const pk=e.target.closest("[data-pick]");if(pk){const i=pk.dataset.pick,at=K.sel.indexOf(i);at>=0?K.sel.splice(at,1):K.sel.push(i);saveDeck();keepOpen();return}
  const st=e.target.closest(".st button");if(st){K.n=Math.max(1,Math.min(60,K.n+(+st.dataset.d)));saveDeck();keepOpen();return}
});
wB.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches(".pile")){e.preventDefault();drawCard()}});
wB.addEventListener("change",e=>{const g=e.target.dataset.grp;if(!g)return;const ids=K.cards.filter(c=>c.b===g).map(c=>c.img);K.sel=K.sel.filter(i=>!ids.includes(i));if(e.target.checked)K.sel.push(...ids);saveDeck();keepOpen()});
function keepOpen(){const sc=wB.querySelector(".pick")?wB.querySelector(".pick").scrollTop:0;drawBaraja();const d=$(".set",wB);d.open=true;const p=$(".pick",wB);if(p)p.scrollTop=sc}
fetch("data/items.json").then(r=>r.json()).then(raw=>{
  K.cards=raw.filter(r=>r[3]==="suceso").map(r=>({img:r[0],name:r[1],b:r[2]}));
  K.sel=(KB.sel||K.cards.filter(c=>c.b==="ali").map(c=>c.img)).filter(byImg);K.n=KB.n||28;
  K.deck=(KB.deck||[]).filter(byImg);K.drawn=(KB.drawn||[]).filter(byImg);
  if(!K.deck.length&&!K.drawn.length)prepare();else drawBaraja();
  initPerfil(raw)}).catch(()=>{wB.innerHTML=`<p class="note">No se han podido cargar las cartas.</p>`});

/* ============ 3 · PERFIL DE JUGADOR ============ */
const wP=$("#w-perfil");
const SQ={ult:["Ultramarines","#3f7ad8"],ang:["Ángeles Sangrientos","#d24545"],pun:["Puños Imperiales","#d8b43a"]};
const GR=[["Sargento",1],["Sargento Senioris",2],["Teniente",3],["Teniente Senioris",4],["Capitán",0]];
const blank=n=>({name:"Jugador "+n,sq:"ult",gr:0,ins:0,eq:[],or:[],pv:6,neg:0,log:[]});
const PF=Object.assign({cur:0,p:[blank(1),blank(2),blank(3)]},LS.get("cwo-ut-perfil",{}));
const savePF=()=>LS.set("cwo-ut-perfil",PF);
let ITEMS=[],armSeguro=false;
const pr=()=>PF.p[PF.cur];
function initPerfil(raw){ITEMS=raw;drawPerfil()}
function drawPerfil(){const p=pr(),cl=SQ[p.sq][1];
  const eqs=ITEMS.filter(r=>r[3]==="equipo"&&r[4]===p.sq),ors=ITEMS.filter(r=>r[3]==="orden"&&r[4]===p.sq);
  const mx=GR[p.gr][1];const maxEq=Math.min(8,4+p.ins),maxOr=Math.min(4,1+p.gr);p.eq=p.eq.slice(0,maxEq);p.or=p.or.slice(0,maxOr);const heart=(i)=>`<i class="hr${i<p.pv?" on":""}"></i>`;
  const card=(r,list,max,key)=>`<button type="button" class="pk${list.includes(r[0])?" on":""}" data-sel="${key}" data-mx="${key==="eq"?maxEq:maxOr}" data-id="${r[0]}" data-n="${esc(r[1])}" aria-pressed="${list.includes(r[0])}"><img src="img/${r[0]}.webp" alt="${esc(r[1])}" loading="lazy"></button>`;
  wP.style.setProperty("--sq",cl);
  wP.innerHTML=`<header class="uh"><h2>Perfil de jugador</h2><div class="seg" role="tablist">${PF.p.map((x,i)=>`<button type="button" data-tab="${i}" aria-pressed="${i===PF.cur}">${esc(x.name)}</button>`).join("")}</div></header>
  <div class="pf1"><label>Nombre<input type="text" data-f="name" value="${esc(p.name)}" maxlength="22"></label>
   <label>Escuadra<select data-f="sq">${Object.entries(SQ).map(([k,v])=>`<option value="${k}"${p.sq===k?" selected":""}>${v[0]}</option>`).join("")}</select></label>
   <label>Grado<select data-f="gr">${GR.map((g,i)=>`<option value="${i}"${p.gr===i?" selected":""}>${g[0]}</option>`).join("")}</select></label>
   <label>Insignias de honor<span class="ins">${[0,1,2,3].map(i=>`<button type="button" class="ib${i<p.ins?" on":""}" data-ins="${i+1}" aria-label="${i+1} ${i?"insignias":"insignia"}" aria-pressed="${i<p.ins}" title="Insignias de honor: ${i+1}"></button>`).join("")}</span></label></div>
  <p class="help">Equipo de Comandante máximo por grado (regla opcional 18.6): <b>${mx?mx+(mx===1?" carta":" cartas"):"sin límite: ganas la campaña"}</b>. Cada misión eliges 4 cartas de Equipamiento más 1 por cada Insignia de Honor (máximo 8), y 1 carta de Orden más 1 por cada Grado ascendido (máximo 4).</p>
  <div class="vit"><div class="blk"><h4>Puntos de Vida del Comandante</h4><div class="hearts">${[0,1,2,3,4,5].map(heart).join("")}</div>
    <div class="act"><button type="button" class="btn" data-pv="-1">Herida −1</button><button type="button" class="btn alt" data-pv="1">Curar +1</button></div>
    ${p.pv<=0?`<p class="alarm">Comandante eliminado: −10 puntos y se pierden las cartas de Orden.</p>`:""}</div>
   <div class="blk"><h4>Puntos negativos <b class="neg">${p.neg}</b></h4>
    <div class="act"><button type="button" class="btn" data-neg="-5">Legionario −5</button><button type="button" class="btn" data-neg="-10:Legionario pesado">Pesado −10</button><button type="button" class="btn" data-neg="-10:Comandante">Comandante −10</button></div>
    <div class="act"><button type="button" class="btn alt" data-neg="1">+1</button><button type="button" class="btn alt" data-neg="-1">−1</button><button type="button" class="btn alt" data-undo${p.log.length?"":" disabled"}>Deshacer</button></div>
    ${p.log.length?`<p class="lg">${p.log.slice(-4).reverse().map(esc).join(" · ")}</p>`:""}</div></div>
  <div class="cards"><h4>Cartas de Equipamiento <b>${p.eq.length}/${maxEq}</b></h4><div class="pick">${eqs.map(r=>card(r,p.eq,4,"eq")).join("")}</div>
   <h4>${maxOr>1?"Cartas":"Carta"} de Orden <b>${p.or.length}/${maxOr}</b></h4><div class="pick">${ors.map(r=>card(r,p.or,1,"or")).join("")}</div></div>
  <div class="act"><button type="button" class="btn alt" data-mis>${armSeguro?"¿Seguro? Pulsa otra vez":"Nueva misión"}</button></div>`}
wP.addEventListener("click",e=>{const p=pr();
  const t=e.target.closest("[data-tab]");if(t){PF.cur=+t.dataset.tab;armSeguro=false;savePF();drawPerfil();return}
  const ins=e.target.closest("[data-ins]");if(ins){const n=+ins.dataset.ins;p.ins=p.ins===n?n-1:n;savePF();drawPerfil();return}
  const pv=e.target.closest("[data-pv]");if(pv){p.pv=Math.max(0,Math.min(6,p.pv+(+pv.dataset.pv)));savePF();drawPerfil();return}
  const ng=e.target.closest("[data-neg]");if(ng){const [v,l]=ng.dataset.neg.split(":");const n=+v;p.neg+=n;p.log.push((n>0?"+":"")+n+(l?" "+l:""));savePF();drawPerfil();return}
  if(e.target.closest("[data-undo]")){const x=p.log.pop();if(x){const m=x.match(/^([+-]\d+)/);if(m)p.neg-=+m[1]}savePF();drawPerfil();return}
  const sl=e.target.closest("[data-sel]");if(sl){const key=sl.dataset.sel,max=+sl.dataset.mx,l=p[key],id=sl.dataset.id,at=l.indexOf(id);
    if(at>=0)l.splice(at,1);else{if(l.length>=max){if(max===1)l.length=0;else return}l.push(id)}savePF();drawPerfil();return}
  if(e.target.closest("[data-mis]")){if(!armSeguro){armSeguro=true;drawPerfil();return}armSeguro=false;PF.p[PF.cur]=Object.assign(blank(PF.cur+1),{name:p.name,sq:p.sq,gr:p.gr,ins:p.ins});savePF();drawPerfil();return}
  const im=e.target.closest(".pk img");if(im&&e.detail===2){zoom(im.src,im.alt)}
});
wP.addEventListener("change",e=>{const f=e.target.dataset.f;if(!f)return;const p=pr();
  if(f==="name"){p.name=e.target.value||"Jugador";savePF();$$("[data-tab]",wP).forEach(b=>{if(+b.dataset.tab===PF.cur)b.textContent=p.name});return}
  if(f==="sq"){p.sq=e.target.value;p.eq=[];p.or=[]}else if(f==="gr")p.gr=+e.target.value;
  savePF();drawPerfil()});
applyCfg();
/* Rótulo flotante con el nombre de la carta */
(()=>{const tip=document.createElement("div");tip.className="ctip";tip.hidden=true;document.body.appendChild(tip);
 const at=e=>e.target.closest&&e.target.closest("[data-n]");
 document.addEventListener("mouseover",e=>{const t=at(e);if(!t||t.dataset.n===""){tip.hidden=true;return}tip.textContent=t.dataset.n;tip.hidden=false});
 document.addEventListener("mousemove",e=>{if(tip.hidden)return;const x=Math.min(e.clientX+14,innerWidth-tip.offsetWidth-8);tip.style.left=x+"px";tip.style.top=(e.clientY+18)+"px"});
 document.addEventListener("mouseout",e=>{if(at(e)&&!(e.relatedTarget&&at({target:e.relatedTarget})===at(e)))tip.hidden=true});
})();
})();
