/* Misiones: lista de misiones y ficha interactiva (briefing en terminal, objetivos, contadores de blips y refuerzos, tablero vectorial) */
window.CWOinicio&&CWOinicio.misiones(document.getElementById("misiones"));
Promise.all([fetch("data/misiones.json").then(r=>r.json()),fetch("data/tablero.json").then(r=>r.json())]).then(([d,T])=>{
  const g=document.getElementById("mgrid"),F=document.getElementById("mfile"),Q=document.getElementById("mq");
  const pad=n=>String(n).padStart(2,"0");let book="misiones";
  const $=id=>document.getElementById(id),BK={misiones:{t:"Libro de Misiones",k:"Libro 02 · Campaña",s:"Las misiones de la campaña adaptadas al sistema Omega. Las 12 misiones, con su objetivo, sus Blips, sus refuerzos y el plano del tablero.",r:"misiones",dl:"el Libro de Misiones"},
    eldar:{t:"Ataque Eldar",k:"Expansión · 4 misiones",s:"La campaña de los guerreros Eldar y su Exarca a bordo de los pecios espaciales.",r:"eldar",dl:"Ataque Eldar"},
    dreadnought:{t:"Objetivo Dreadnought",k:"Expansión · 3 misiones",s:"El asalto de los Marines a la fábrica de Dreadnoughts del Caos.",r:"dreadnought",dl:"Objetivo Dreadnought"}};
  const have=new Map(d.misiones.map(m=>[m.n,m]));
  const DIF=["","Fácil","Moderada","Media","Difícil","Muy difícil"];
  const IPL='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M1.5 21c0-4.4 3.4-7 7.5-7s7.5 2.6 7.5 7z"/><circle cx="17.5" cy="9" r="3"/><path d="M17.8 14c2.8.3 4.7 2.4 4.7 5.5h-4c-.1-2.2-.9-4-2.3-5.2z"/></svg>';
  const meta=m=>`<span class="mmeta"><span class="mpl">${IPL}${m.pl||"2–4"} jugadores</span><span class="mdif d${m.dif}" title="Dificultad ${m.dif} de 5"><span class="pips" aria-hidden="true">${[1,2,3,4,5].map(i=>`<i${i<=m.dif?' class="on"':""}></i>`).join("")}</span>${DIF[m.dif]}</span></span>`;
  const card=(n,m,mt)=>`<button type="button" class="hud mcard" data-n="${n}"><span class="mn">${pad(n)}</span><b>${m.t}</b><span class="note">${m.c}</span>${mt?meta(m):""}</button>`;
  const soon=new Map((d.resto||[]).map(m=>[m.n,m]));
  function list(){const q=Q.value.trim().toLowerCase();
    if(book!=="misiones"){g.innerHTML=d[book].map(m=>card(m.n,m,1)).join("");return}
    g.innerHTML=Array.from({length:d.total},(_,i)=>{const n=i+1,m=have.get(n),x=m||soon.get(n);
      const txt=[x.t,x.c,x.p,x.s,DIF[x.dif]].join(" ").toLowerCase();
      if(q&&!txt.includes(q))return"";
      return m?card(n,m,1):`<div class="hud mcard soon"><span class="mn">${pad(n)}</span><b>${x.t}</b><span class="note">${x.c}</span>${meta(x)}<span class="mpx">Ficha próximamente</span></div>`}).join("")||`<p class="note">Ninguna misión coincide.</p>`}
  Q.addEventListener("input",list);
  g.addEventListener("click",e=>{const c=e.target.closest(".mcard[data-n]");if(!c)return;const n=+c.dataset.n;(book==="misiones"||d[book].find(x=>x.n===n).board?open:openX)(n)});
  function setBook(k){book=k;const b=BK[k];$("misiones").dataset.book=k;
    $("tri").querySelectorAll("button").forEach(x=>{x.classList.toggle("on",x.dataset.k===k);x.setAttribute("aria-pressed",x.dataset.k===k)});
    $("bkick").textContent=b.k;$("btitle").textContent=b.t;$("bsub").textContent=b.s;$("bdl").textContent="Descargar "+b.dl;$("bdl").href="index.html#d-"+k;$("brules").href="reglamento.html?libro="+b.r;
    $("mtools").hidden=k!=="misiones";F.hidden=true;list()}
  $("tri").addEventListener("click",e=>{const b=e.target.closest("button[data-k]");if(!b||b.dataset.k===book)return;setBook(b.dataset.k);history.replaceState(null,"",b.dataset.k==="misiones"?location.pathname:"#"+b.dataset.k)});
  // "Objetivo Principal" y "Objetivo Secundario" en negrita dentro del texto en cursiva
  const obj=t=>t.replace(/objetivo (principal|secundario)/gi,"<b>$&</b>");
  function openX(n){const m=d[book].find(x=>x.n===n),para=a=>a.map(t=>`<p>${t}</p>`).join("");
    const cnt=(t,ic,body,cl)=>`<div class="mcnt${cl}"><h4>${ic}<span>${t}</span></h4>${body}</div>`;
    F.hidden=false;
    F.innerHTML=`<div class="mhead"><div><span class="num">Misión ${pad(n)}</span><h3>${m.t}</h3></div><button type="button" class="btn" id="mclose">Cerrar ficha</button></div>
    ${m.intro?`<p class="mintro">${m.intro}</p>`:""}
    <div class="mbody">
      <div class="mterm" aria-label="Objetivo principal"><div class="mbar"><i></i>Objetivo principal · ${m.c}</div><p class="mtx" id="mtx">${m.p}</p></div>
      <div class="mobj">
        <p class="mw">${obj(m.pw)}</p>${m.pw2?`<p class="mw">${obj(m.pw2)}</p>`:""}
        ${m.arm?`<section><h4>Armamento Eldar disponible</h4><p>${m.arm}</p></section>`:""}
        ${m.notes.length?`<section><h4>Notas de la misión</h4>${para(m.notes)}</section>`:""}
        ${cnt("Blips",ICB,`<p class="rule">${m.blips}</p>`,"")}
        ${cnt("Refuerzos",ICR,m.rft?rtable(m):m.ref.map(([a,b])=>`<p class="rule">${a?`<em>${a}:</em> `:""}${b}</p>`).join(""),"  r")}
      </div>
      <figure class="mmap"><div class="mtool"><span></span><button type="button" class="lnk" id="mzoom">Ver a pantalla completa</button></div>
        <div class="mimg"><img src="${m.map}" alt="Plano de la misión ${n}: ${m.t}"></div>
        ${legend(m)}
        <figcaption class="note">Plano tomado del libro ${BK[book].t}. Las R marcan las entradas de refuerzo.</figcaption></figure>
    </div>`;
    type(F.querySelector("#mtx"),m.p);
    F.querySelector("#mclose").addEventListener("click",()=>{F.hidden=true;g.scrollIntoView({behavior:"smooth",block:"start"})});
    F.querySelector("#mzoom").addEventListener("click",()=>lb(n,`<img src="${m.map}" alt="Plano de la misión ${n}">`));
    setTimeout(()=>F.scrollIntoView({behavior:"smooth",block:"start"}),60)}
  function type(el,txt){if(matchMedia("(prefers-reduced-motion:reduce)").matches){el.textContent=txt;return}
    let i=0;el.textContent="";const t=setInterval(()=>{i+=2;el.textContent=txt.slice(0,i);if(i>=txt.length)clearInterval(t)},14)}
  const ICB='<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".8"/><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".45"/></svg>';
  const ICR='<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 8.5l5 4 5-4M7 13l5 4 5-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // Contador visual: una fila por tipo de alienígena, con su facción en color y la cantidad que usa la misión
  function rows(items,F){return items.map(([k,name,pts,f,q])=>{const c=F[f][1];
    return`<li class="${q?"":"off"}${f==="E"?" eq":""}" style="--fc:${c}"><span class="fn"><b>${name}</b><em>${pts?pts+" pts":""}</em></span><span class="fq">${q?"×"+q:"—"}</span></li>`}).join("")}
  function counters(m){const B=d.base,F=B.f;
    const bl=B.b.map(([k,name,pts,f,q])=>[k,name,pts,f,Math.max(0,q+(m.b[k]||0))]).filter(r=>!(m.hide||[]).includes(r[0])).concat(m.extra||[]);
    const tb=bl.reduce((s,r)=>s+r[4],0);
    let h=`<div class="mcnt"><h4><span>Blips</span><b class="tot">${tb} en total</b></h4><p class="rule">${m.blips}</p><ul class="mrows">${rows(bl,F)}</ul></div>`;
    const rf=m.rf||[];
    if(m.rft)return h+`<div class="mcnt r"><h4><span>Refuerzos</span></h4>${rtable(m)}</div>`;
    let ref=`<div class="mcnt r"><h4><span>Refuerzos</span></h4>${m.ref.map(t=>Array.isArray(t)?`<p class="rule">${t[0]?`<em>${t[0]}:</em> `:""}${t[1]}</p>`:`<p class="rule">${t}</p>`).join("")}`;
    if(rf.length){const items=[];rf.forEach(k=>{const [nom,ks]=B.rf[k];ks.filter(x=>!(m.xrf||[]).includes(x)).forEach(x=>{const r=B.b.find(y=>y[0]===x);items.push([x,r[1],r[2],r[3],r[4]])})});
      ref+=`<ul class="mrows">${rows(items,F)}</ul>`}else ref+=`<p class="none">No hay refuerzos en esta misión.</p>`;
    return h+ref+`</div>`}
  // Refuerzos que cambian con el número de jugadores Marines: tabla de 3 columnas
  function rtable(m){const F=d.base.f;
    return`<table class="rft"><thead><tr><th scope="col">Jugadores Marines</th><th scope="col">1</th><th scope="col">2</th><th scope="col">3</th></tr></thead><tbody>${m.rft.map(([name,pts,f,...q])=>`<tr style="--fc:${F[f][1]}"><th scope="row"><b>${name}</b><em>${pts} pts</em></th>${q.map(x=>`<td class="${x?"":"off"}">${x?"×"+x:"—"}</td>`).join("")}</tr>`).join("")}</tbody></table>`}
  // Regla de las leyendas: habitaciones y pasillos salen del propio plano, con el mismo tamaño y orientación
  const ROOM={"Puesto de Mando":"cmd","Cuarto del Reactor":"tech","Muelle de Carga":"obj","Cuarto de Máquinas":"lab","Centro de Mando":"cmd"},POS=[[0,0],[12,0],[0,12],[12,12]];
  function area(name,key){const o=T.ov[key]||{};if(o.areas&&o.areas[name])return o.areas[name];
    const asg=T.asg[key];if(!asg||!ROOM[name])return null;
    for(let q=0;q<asg.length;q++){const [L,rot]=asg[q],rm=T.quads[L].find(r=>r.t===ROOM[name]);if(!rm)continue;
      const [x,y,w,h]=rm.r[0],p=(o.pos||POS)[q];
      const [a,b,c,e]=[[x,y,w,h],[y,12-x-w,h,w],[12-x-w,12-y-h,w,h],[12-y-h,x,h,w]][rot];return[p[0]+a,p[1]+b,c,e]}
    return null}
  function crop(name,key){const a=area(name,key);if(!a)return"";const o=T.ov[key]||{},vb=o.vb||[-5.2,-5.2,34.4,34.4];
    const clean={...o,vb:a,r:[],bulk:[],marks:[],exit:[],badge:[],plat:[],bars:[],eldar:[],arrows:[]};
    return CWOboard.render({...T,ov:{...T.ov,[key]:clean}},key).replace('class="bsvg"',`class="lgm" style="--f:${a[2]/vb[2]}"`)}
  // Misiones cuyo plano aún es una imagen: recorte de esa misma imagen
  function cut(name,m){const c=m.crops&&m.crops[name];if(!c)return"";const [x,y,w,h]=c,[W,H]=m.size;
    return`<svg class="lgm" style="--f:${w/W}" viewBox="${c.join(" ")}" aria-hidden="true"><image href="${m.map}" width="${W}" height="${H}"/></svg>`}
  const legend=(m,key)=>(m.legend||[]).length?`<ul class="mleg">${m.legend.map(t=>{const big=key?crop(t,key):cut(t,m);return`<li>${big||CWOboard.icon(t)}${t}</li>`}).join("")}</ul>`:"";
  const LET="ABCDEFGHIJKLMNOPQRSTUVWX";
  function open(n){const m=book==="misiones"?have.get(n):d[book].find(x=>x.n===n),key=m.board||n,vb=(T.ov[key]||{}).vb||[-5.2,-5.2,34.4,34.4];
    F.hidden=false;
    F.innerHTML=`<div class="mhead"><div><span class="num">Misión ${pad(n)}</span><h3>${m.t}</h3></div><button type="button" class="btn" id="mclose">Cerrar ficha</button></div>
    ${m.intro?`<p class="mintro">${m.intro}</p>`:""}
    <div class="mbody">
      <div class="mterm" aria-label="Objetivo principal"><div class="mbar"><i></i>Objetivo principal · ${m.c}</div><p class="mtx" id="mtx" data-txt="${m.p.replace(/"/g,"&quot;")}">${m.p}</p></div>
      <div class="mobj">
        <p class="mw">${obj(m.pw)}</p>
        ${m.s?`<div class="mterm mterm2" aria-label="Objetivo secundario"><div class="mbar"><i></i>Objetivo secundario</div><p class="mtx2">${m.s}</p></div>`:""}
        ${m.sw?`<p class="mw">${obj(m.sw)}</p>`:""}
        ${m.pw2?`<p class="mw">${obj(m.pw2)}</p>`:""}
        ${m.arm?`<section><h4>Armamento Eldar disponible</h4><p>${m.arm}</p></section>`:""}
        ${(m.notes||[]).length?`<section><h4>Notas de la misión</h4>${m.notes.map(t=>`<p>${t}</p>`).join("")}</section>`:""}
        ${m.montaje?`<section class="mfases"><h4>${m.montaje.t}</h4>${m.montaje.intro.map(t=>`<p>${t}</p>`).join("")}<ol>${m.montaje.fases.map(([t,x])=>`<li><b>${t}</b>${x}</li>`).join("")}</ol></section>`:""}
        ${counters(m)}
      </div>
      <figure class="mmap${vb[2]/vb[3]>1.6?" wide":""}"><div class="mtool">${(T.ov[key]||{}).pos?"<span></span>":`<label><input type="checkbox" id="mgrid-t"> Cuadrícula y coordenadas</label>`}<button type="button" class="lnk" id="mzoom">Ver a pantalla completa</button></div>
        <div class="mimg" id="mimg" style="--vbw:${vb[2]}">${CWOboard.render(T,key)}<div class="mg" id="mgo" hidden></div></div>
        ${legend(m,key)}
        <figcaption class="note">Tablero dibujado en código con las escuadras, sus accesos y las entradas de refuerzo (R), según ${BK[book].t==="Libro de Misiones"?"el Libro de Misiones":BK[book].t}.</figcaption></figure>
    </div>`;
    const tx=F.querySelector("#mtx");type(tx,tx.dataset.txt);
    const mg=F.querySelector("#mgo");Object.assign(mg.style,{left:-vb[0]/vb[2]*100+"%",top:-vb[1]/vb[3]*100+"%",width:24/vb[2]*100+"%",height:24/vb[3]*100+"%",right:"auto",bottom:"auto"});let h="";for(let i=0;i<24;i++)h+=`<b style="left:${i*100/24}%">${LET[i]}</b><u style="top:${i*100/24}%">${i+1}</u>`;mg.innerHTML=h;
    F.querySelector("#mgrid-t")?.addEventListener("change",e=>mg.hidden=!e.target.checked);
    F.querySelector("#mclose").addEventListener("click",()=>{F.hidden=true;g.scrollIntoView({behavior:"smooth",block:"start"})});
    F.querySelector("#mzoom").addEventListener("click",()=>lb(n,CWOboard.render(T,key)));
    setTimeout(()=>F.scrollIntoView({behavior:"smooth",block:"start"}),60)}
  // Plano a pantalla completa: siempre cabe entero en la ventana, con el botón Cerrar arriba
  function lb(n,html){const L=document.createElement("div"),R=document.documentElement,prev=R.style.overflow;L.className="mlb";L.setAttribute("role","dialog");L.setAttribute("aria-modal","true");L.setAttribute("aria-label","Plano de la misión a pantalla completa");
    L.innerHTML=`<button type="button" class="btn">Cerrar ✕</button><div class="mlimg">${html||CWOboard.render(T,n)}</div>`;
    const esc=e=>{if(e.key==="Escape")close()},close=()=>{L.remove();R.style.overflow=prev;removeEventListener("keydown",esc)};
    L.addEventListener("click",e=>{if(!e.target.closest(".mlimg>svg *,.mlimg>img"))close()});
    addEventListener("keydown",esc);R.style.overflow="hidden";document.body.appendChild(L);L.querySelector("button").focus()}
  setBook(BK[location.hash.slice(1)]?location.hash.slice(1):"misiones");
  CWO.hash=()=>{const k=location.hash.slice(1)||"misiones";if(BK[k]&&k!==book)setBook(k)};
  if(location.hash.match(/^#m(\d+)$/)){const n=+RegExp.$1;have.has(n)&&open(n)}
}).catch(()=>{});
