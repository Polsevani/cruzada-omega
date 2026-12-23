/* Tablero de Cruzada Omega dibujado en código (SVG). Cuatro cuadrantes de 12×12 casillas (A–D) que cada misión coloca y gira. */
window.CWOboard=(()=>{
const NS="http://www.w3.org/2000/svg";
const PAL={blood:"#8b7690",green:"#48663f",steel:"#aeb1b3",smooth:"#c7c6c1",ice:"#b6cde6",lab:"#b58aa7",tech:"#dcdedd",cmd:"#ead8b4",obj:"#8c8a8b",slate:"#9896ab",rust:"#b6a795"};
const SQ={blue:{c:"#1d4a9a",n:"Ultramarines"},red:{c:"#a3151f",n:"Blood Angels"},gold:{c:"#c99a1c",n:"Imperial Fists"}};
function rng(s){return()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296}}
function defs(){
 return `<defs>
 <pattern id="p-cor" width="1" height="1" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#3a3733"/><path d="M.2 .35H.8M.2 .5H.8M.2 .65H.8" stroke="#2b2824" stroke-width=".06"/><path d="M0 0H1V1H0Z" fill="none" stroke="#8a847a" stroke-width=".09"/></pattern>
 <pattern id="p-green" width=".34" height=".34" patternUnits="userSpaceOnUse"><rect width=".34" height=".34" fill="#48663f"/><circle cx=".17" cy=".17" r=".12" fill="#3b5634" stroke="#6a8a5f" stroke-width=".02"/></pattern>
 <pattern id="p-steel" width=".3" height=".3" patternUnits="userSpaceOnUse"><rect width=".3" height=".3" fill="#aeb1b3"/><path d="M.04 .26L.14 .06M.18 .24L.28 .04" stroke="#8f9395" stroke-width=".035" stroke-linecap="round"/></pattern>
 <pattern id="p-smooth" width="1" height="1" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#c7c6c1"/><circle cx=".07" cy=".07" r=".022" fill="#8d8c88"/><circle cx=".93" cy=".07" r=".022" fill="#8d8c88"/><circle cx=".07" cy=".93" r=".022" fill="#8d8c88"/><circle cx=".93" cy=".93" r=".022" fill="#8d8c88"/></pattern>
 <pattern id="p-ice" width=".25" height=".25" patternUnits="userSpaceOnUse"><rect width=".25" height=".25" fill="#b8cfe8"/><circle cx=".125" cy=".125" r=".07" fill="#dce9f6"/><path d="M0 .125H.25M.125 0V.25" stroke="#7d93ac" stroke-width=".03"/></pattern>
 <linearGradient id="g-ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#2a4c7a" stop-opacity=".2"/></linearGradient>
 <pattern id="p-haz" width=".6" height=".6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width=".6" height=".6" fill="#16130f"/><rect width=".3" height=".6" fill="#e0b21c"/></pattern>
 <radialGradient id="g-obj"><stop offset="0" stop-color="#ff9a4a" stop-opacity=".6"/><stop offset="1" stop-color="#ff7a45" stop-opacity="0"/></radialGradient>
 </defs>`}
// Decoración de cada tipo de sala dentro de un rectángulo (x,y,w,h) en casillas
function fill(t,x,y,w,h,seed){
 const r=rng(seed);let s="";
 if(t==="blood"){s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PAL.blood}"/>`;
  for(let i=0;i<Math.round(w*h*.9);i++){const cx=x+r()*w,cy=y+r()*h,rr=.06+r()*.22;s+=`<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${rr.toFixed(2)}" fill="#a4324e" opacity="${(.22+r()*.35).toFixed(2)}"/>`}}
 else if(t==="green")s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#p-green)"/>`;
 else if(t==="steel")s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#p-steel)"/>`;
 else if(t==="smooth")s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#p-smooth)"/>`;
 else if(t==="ice")s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#p-ice)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#g-ice)"/>`;
 else s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PAL[t]||"#888"}"/>`;
 return s}
function deco(t,x,y,w,h){ // adornos de salas especiales (la sala completa 5×5 o similar)
 const cx=x+w/2,cy=y+h/2;
 if(t==="cmd"){let s=`<circle cx="${cx}" cy="${cy}" r="1.45" fill="none" stroke="#5f9a3e" stroke-width=".34" stroke-dasharray=".42 .12"/><circle cx="${cx}" cy="${cy}" r=".55" fill="#d8d6cf" stroke="#8c8a84" stroke-width=".06"/><circle cx="${cx}" cy="${cy}" r=".22" fill="#d7442e"/>`;
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2-Math.PI/2,px=cx+Math.cos(a)*2.05,py=cy+Math.sin(a)*2.05;s+=`<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r=".3" fill="none" stroke="#2a5ba8" stroke-width=".07"/><circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r=".1" fill="#2a5ba8"/>`}return s}
 if(t==="obj")return `<rect x="${x}" y="${y}" width="${w}" height=".4" fill="url(#p-haz)"/><rect x="${x}" y="${y+h-.4}" width="${w}" height=".4" fill="url(#p-haz)"/><circle cx="${cx}" cy="${cy}" r="2.3" fill="url(#g-obj)"/><circle cx="${cx}" cy="${cy}" r="1.55" fill="none" stroke="#f0d23a" stroke-width=".22"/><path d="M${cx-2.3} ${cy}H${cx-.45}M${cx+.45} ${cy}H${cx+2.3}M${cx} ${cy-2.3}V${cy-.45}M${cx} ${cy+.45}V${cy+2.3}" stroke="#f0d23a" stroke-width=".22"/><circle cx="${cx}" cy="${cy}" r=".36" fill="#f4f0e8" stroke="#d7442e" stroke-width=".1"/>`;
 if(t==="tech")return `<path d="M${x} ${y+1.7}H${x+2.7}L${x+3.4} ${y+1}H${x+w}" fill="none" stroke="#2f6db5" stroke-width=".1"/><path d="M${x} ${y+3.5}H${x+2.2}L${x+2.6} ${y+4}H${x+w}" fill="none" stroke="#d7442e" stroke-width=".1"/><path d="M${x+.5} ${y+.5}L${x+1.1} ${y+1.5}H${x-.1}Z" fill="none" stroke="#d7442e" stroke-width=".1"/>`;
 if(t==="lab")return `<path d="M${x+1.7} ${y+1.4}h1.6l.7 .7v1.6l-.7 .7h-1.6l-.7 -.7v-1.6z" fill="none" stroke="#8a6280" stroke-width=".1"/><text x="${x+2.5}" y="${y+3.3}" font-size="1.5" font-family="Aldrich,sans-serif" fill="#d8261c" font-weight="700" text-anchor="middle">2</text>`;
 return ""}
function door(cx,cy,side){ // puerta de 1 casilla (se dibujan en parejas) sobre el muro
 let x,y,w,h;const L=1,T=.26;
 if(side==="N"){x=cx;y=cy-T/2;w=L;h=T}else if(side==="S"){x=cx;y=cy+1-T/2;w=L;h=T}else if(side==="W"){x=cx-T/2;y=cy;w=T;h=L}else{x=cx+1-T/2;y=cy;w=T;h=L}
 return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#7b8084" stroke="#14110e" stroke-width=".05"/>`}
function quad(rooms,ox,oy,rot,seed,W=12,H=12){
 const cx=ox+W/2,cy=oy+H/2;let s=`<g transform="rotate(${-90*rot} ${cx} ${cy}) translate(${ox} ${oy})">`;
 s+=`<rect width="${W}" height="${H}" fill="url(#p-cor)"/>`;
 rooms.forEach((rm,ri)=>{
  const cells=new Set();rm.r.forEach(([x,y,w,h])=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)cells.add(x+i+","+(y+j))});
  rm.r.forEach(([x,y,w,h])=>{s+=fill(rm.t,x,y,w,h,seed*31+ri*7+x*3+y)});
  const R0=rm.r[0];s+=deco(rm.t,R0[0],R0[1],R0[2],R0[3]);
  // cuadrícula de casillas dentro de la sala
  rm.r.forEach(([x,y,w,h])=>{let g="";for(let i=1;i<w;i++)g+=`M${x+i} ${y}v${h}`;for(let j=1;j<h;j++)g+=`M${x} ${y+j}h${w}`;
   s+=`<path d="${g}" stroke="#101010" stroke-opacity=".28" stroke-width=".035" fill="none"/>`});
  // muro blanco: solo aristas del perímetro
  let wall="";cells.forEach(k=>{const [x,y]=k.split(",").map(Number);
   if(!cells.has(x+","+(y-1)))wall+=`M${x} ${y}h1`;if(!cells.has(x+","+(y+1)))wall+=`M${x} ${y+1}h1`;
   if(!cells.has((x-1)+","+y))wall+=`M${x} ${y}v1`;if(!cells.has((x+1)+","+y))wall+=`M${x+1} ${y}v1`});
  s+=`<path d="${wall}" stroke="#f1efe6" stroke-width=".13" fill="none" stroke-linecap="square"/>`;
  rm.d.forEach(([x,y,sd])=>s+=door(x,y,sd))});
 return s+"</g>"}
function badge(x,y,k){const c=SQ[k].c;const L={blue:"U",red:"A",gold:"P"}[k]||"";
 return `<g transform="translate(${x+1.75} ${y+1.75})"><title>${SQ[k].n}</title><circle r="1.6" fill="#15110d"/><circle r="1.4" fill="${c}" stroke="#d9d3c4" stroke-width=".12"/><text y=".55" font-size="1.6" font-weight="700" font-family="Chakra Petch,Aldrich,sans-serif" fill="#fff" text-anchor="middle">${L}</text></g>`}
function platform(x,y,w,h,side){
 const hor=side==="N"||side==="S";let s=`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".15" fill="#2a2622" stroke="#0b0907" stroke-width=".08"/>`;
 // zonas de peligro en los extremos y puerta central
 if(hor){s+=`<rect x="${x+.3}" y="${y+.3}" width="1.3" height="${h-.6}" fill="url(#p-haz)"/><rect x="${x+w-1.6}" y="${y+.3}" width="1.3" height="${h-.6}" fill="url(#p-haz)"/><rect x="${x+1.9}" y="${y+.5}" width="${w-3.8}" height="${h-1}" fill="#4a453f"/>`;
  const gy=side==="N"?y+h-.7:y+.2;s+=`<rect x="${x+2.2}" y="${gy}" width="${w-4.4}" height=".5" fill="#8d9296"/>`}
 else{s+=`<rect x="${x+.3}" y="${y+.3}" width="${w-.6}" height="1.3" fill="url(#p-haz)"/><rect x="${x+.3}" y="${y+h-1.6}" width="${w-.6}" height="1.3" fill="url(#p-haz)"/><rect x="${x+.5}" y="${y+1.9}" width="${w-1}" height="${h-3.8}" fill="#4a453f"/>`;
  const gx=side==="W"?x+w-.7:x+.2;s+=`<rect x="${gx}" y="${y+2.2}" width=".5" height="${h-4.4}" fill="#8d9296"/>`}
 return s+"</g>"}
// Entradas de refuerzo: n flechas en el borde "edge" (por defecto, el borde del tablero 2×2)
function rmark(x,y,side,n,edge){let s="";const E=edge??(side==="N"||side==="W"?0:24),f='font-size=".95" font-weight="700" font-family="Chakra Petch,sans-serif" fill="#ff5a3c" text-anchor="middle"';
 for(let i=0;i<n;i++){
  if(side==="N"||side==="S"){const px=Math.round(x)+i+.5;
   if(side==="N")s+=`<text x="${px}" y="${E-.62}" ${f}>R</text><path d="M${px-.3} ${E-.5}h.6l-.3 .5z" fill="#ff5a3c"/>`;
   else s+=`<text x="${px}" y="${E+1.45}" ${f}>R</text><path d="M${px-.3} ${E+.5}h.6l-.3 -.5z" fill="#ff5a3c"/>`}
  else{const py=Math.round(y)+i+.5;
   if(side==="E")s+=`<path d="M${E} ${py}l.5 -.3v.6z" fill="#ff5a3c"/><text x="${E+1.1}" y="${py+.33}" ${f}>R</text>`;
   else s+=`<path d="M${E} ${py}l-.5 -.3v.6z" fill="#ff5a3c"/><text x="${E-1.1}" y="${py+.33}" ${f}>R</text>`}}
 return s}
// Símbolos de las leyendas de los libros, dibujados en código (se usan en la leyenda y en los tableros)
function bar(x,y,w,h,base,band,n){let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${base}"/>`;
 for(let i=0;i<n;i++){const cy=y+h*(i+.5)/n,k=Math.min(w*.7,h/n*.45);s+=`<path d="M${x} ${cy+k}L${x+w} ${cy-k}v${k*.8}L${x} ${cy+k*1.8}z" fill="${band}"/>`}
 return s+`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#0b0907" stroke-width="${w*.16}"/>`}
const BARS={"Portal Psíquico":["#ff7a12","#ffe83a",1],"Puerta que conecta dos tableros":["#0b0b0d","#f4f4f4",1],"Puerta de Mamparo":["#17139c","#f2e23a",2]};
function exitSign(r){return `<rect x="-.95" y="-.95" width="1.9" height="1.9" rx=".3" fill="#e9e2d6" stroke="#8a3a3a" stroke-width=".2"/><rect x="-.95" y="-.95" width="1.9" height="1.9" rx=".3" fill="none" stroke="#e8802a" stroke-width=".07"/><path transform="rotate(${r})" d="M-.35 -.55L.6 0L-.35 .55Z" fill="#8a3330" stroke="#14110e" stroke-width=".12" stroke-linejoin="round"/>`}
// barra de leyenda colocada en el tablero, en vertical u horizontal
function placed(x,y,w,h,name){return`<g><title>${name}</title>${w>h?`<g transform="translate(${x} ${y+h}) rotate(-90)">${bar(0,0,h,w,...BARS[name])}</g>`:bar(x,y,w,h,...BARS[name])}</g>`}
// Símbolo Eldar (punto de entrada del escuadrón)
function eldarSign(x,y){return`<g transform="translate(${x} ${y})"><title>Entrada de los Eldar</title><path d="M0 -2.3L1.15 -.35H-1.15Z" fill="none" stroke="#e8a31c" stroke-width=".28" stroke-linejoin="round"/><path d="M-1.55 .45Q0 -.75 1.55 .45Q0 1.45 -1.55 .45Z" fill="#14110e" stroke="#e8a31c" stroke-width=".24"/><circle cy=".45" r=".4" fill="#4fd6d0"/><path d="M0 1.1V2.5M-.65 1V1.8M.65 1V1.8" stroke="#e8a31c" stroke-width=".26" stroke-linecap="round"/></g>`}
// Flecha que indica hacia dónde va la parte alta de las paredes
function wallArrow(x,y,d){return`<path transform="translate(${x} ${y}) rotate(${{D:0,U:180,L:90,R:-90}[d]})" d="M-.22 -1.2H.22V.25H.75L0 1.2L-.75 .25H-.22Z" fill="#ece6da" stroke="#14110e" stroke-width=".12"/>`}
// Fábrica Dreadnought: sección de 8×6 casillas con cuatro cadenas de montaje y la escotilla central
function factory(x,y){let s=`<g transform="translate(${x} ${y})"><title>Fábrica Dreadnought</title><rect width="8" height="6" fill="#4a3350"/><rect x="0" y="4" width="4" height="2" fill="#8d6a4a"/>`;
 let g="";for(let i=1;i<8;i++)g+=`M${i} 0V6`;for(let j=1;j<6;j++)g+=`M0 ${j}H8`;s+=`<path d="${g}" stroke="#17101a" stroke-width=".06" fill="none"/>`;
 s+=`<rect x=".15" y="4.15" width="1.7" height=".85" fill="#2b2530" stroke="#14110e" stroke-width=".06"/><rect x=".2" y="1" width="1.4" height=".55" fill="#241a27"/><rect x="4.15" y="1.3" width="1.2" height="2.1" fill="#241a27"/>`;
 for(let k=0;k<7;k++)s+=`<path d="M4.25 ${1.5+k*.28}h1" stroke="#8a7a90" stroke-width=".08"/>`;
 [[3,1,4],[7,1,1],[3,5,3],[5,5,2]].forEach(([cx,cy,n])=>s+=`<rect x="${cx-1}" y="${cy-1}" width=".25" height="2" fill="url(#p-haz)"/><circle cx="${cx}" cy="${cy}" r=".8" fill="none" stroke="#e8b72c" stroke-width=".16"/><path d="M${cx-.9} ${cy-.9}l.4 .4M${cx+.9} ${cy-.9}l-.4 .4M${cx-.9} ${cy+.9}l.4 -.4M${cx+.9} ${cy+.9}l-.4 -.4" stroke="#e8b72c" stroke-width=".14"/><text transform="translate(${cx} ${cy}) rotate(180)" y=".45" font-size="1.3" font-weight="700" font-family="Aldrich,sans-serif" fill="#e0412c" text-anchor="middle">${n}</text>`);
 return s+`<rect width="8" height="6" fill="none" stroke="#0b0907" stroke-width=".2"/></g>`}
function icon(name){const S=(vb,b)=>`<svg viewBox="${vb}" class="lgi" aria-hidden="true">${b}</svg>`;
 if(BARS[name])return S("-.3 -.3 2.6 8.6",bar(0,0,2,8,...BARS[name]));
 if(name==="Salida de la Misión")return S("-1.15 -1.15 2.3 2.3",exitSign(0));
 let b="";
 if(name==="Túnel de Acceso"){for(let i=0;i<6;i++)for(let j=0;j<2;j++)b+=`<rect x="${i}" y="${j}" width="1" height="1" fill="${(i+j)%3?"#6f8a82":"#57716a"}" stroke="#141c19" stroke-width=".1"/>`;return S("-.15 -.15 6.3 2.3",b+`<rect width="6" height="2" fill="none" stroke="#e6e2d6" stroke-width=".14"/>`)}
 if(name==="Fábrica Dreadnought"){b=`<rect width="7" height="5" fill="#4a3350"/>`;for(let i=1;i<7;i++)b+=`<path d="M${i} 0V5" stroke="#17101a" stroke-width=".07"/>`;for(let j=1;j<5;j++)b+=`<path d="M0 ${j}H7" stroke="#17101a" stroke-width=".07"/>`;
  [[1.7,1,1],[5.8,1,2],[2.8,4,3],[4.6,4,4]].forEach(([x,y,n])=>b+=`<circle cx="${x}" cy="${y}" r=".8" fill="#b02a22" stroke="#e8b72c" stroke-width=".18" stroke-dasharray=".5 .25"/><text x="${x}" y="${y+.36}" font-size="1.05" font-weight="700" font-family="Aldrich,sans-serif" fill="#f4e8d0" text-anchor="middle">${n}</text>`);
  return S("-.15 -.15 7.3 5.3",b+`<rect width="7" height="5" fill="none" stroke="#0b0907" stroke-width=".18"/>`)}
 if(name==="Cuarto de Máquinas"){b=`<rect width="5" height="5" fill="${PAL.lab}"/>`;for(let i=1;i<5;i++)b+=`<path d="M${i} 0V5M0 ${i}H5" stroke="#3b2536" stroke-width=".05"/>`;return S("-.15 -.15 5.3 5.3",b+deco("lab",0,0,5,5)+`<rect width="5" height="5" fill="none" stroke="#0b0907" stroke-width=".18"/>`)}
 if(name==="Centro de Mando"){b=`<rect width="5" height="5" fill="#ead8b4"/>`;for(let i=1;i<5;i++)b+=`<path d="M${i} 0V5M0 ${i}H5" stroke="#6d6250" stroke-width=".04"/>`;return S("-.15 -.15 5.3 5.3",b+deco("cmd",0,0,5,5)+`<rect width="5" height="5" fill="none" stroke="#0b0907" stroke-width=".18"/>`)}
 return ""}
function extra(o){let s="";
 (o.ext||[]).forEach(([x,y,w,h])=>{s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#p-cor)" stroke="#f1efe6" stroke-width=".13"/>`});
 if(o.ext)o.ext.forEach(([x,y,w,h])=>{s+=`<rect x="${x+.07}" y="${y+.07}" width="${w-.14}" height="${h-.14}" fill="url(#p-cor)"/>`});
 (o.factory||[]).forEach(f=>{s+=factory(...f)});
 (o.bulk||[]).forEach(([x,y,w,h])=>{s+=placed(x,y,w,h,"Puerta de Mamparo")});
 (o.bars||[]).forEach(b=>{s+=placed(...b)});
 (o.eldar||[]).forEach(e=>{s+=eldarSign(...e)});
 (o.arrows||[]).forEach(a=>{s+=wallArrow(...a)});
 (o.marks||[]).forEach(([x,y])=>{s+=`<text x="${x}" y="${y+.33}" font-size=".95" font-weight="700" font-family="Chakra Petch,sans-serif" fill="#ff5a3c" text-anchor="middle">R</text><path d="M${x+1.5} ${y}l-.6 -.3v.6z" fill="#ff5a3c"/>`});
 (o.exit||[]).forEach(([x,y,d])=>{s+=`<g transform="translate(${x} ${y})"><title>Salida de la Misión</title>${exitSign({U:-90,D:90,L:180,R:0}[d])}</g>`});
 if(o.portal){const [x,y,h]=o.portal;s+=placed(x-.25,y,.5,h,"Portal Psíquico")+eldarSign(x+2.4,y+h/2)}
 return s}
function render(data,n){
 const asg=data.asg[n];if(!asg)return"";
 const ov=data.ov[n]||{plat:[],badge:[],r:[]},vb=ov.vb||[-5.2,-5.2,34.4,34.4];let s=`<svg xmlns="${NS}" viewBox="${vb.join(" ")}" role="img" aria-label="Plano del tablero de la misión" class="bsvg">${defs()}<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#120a0a"/>`;
 const sn=typeof n==="number"||/^\d+$/.test(n)?+n:n.charCodeAt(0);
 (ov.plat||[]).forEach(p=>s+=platform(...p));
 // posición de cada cuadrante: la habitual 2×2 o la que fije la misión (tableros separados)
 const pos=ov.pos||[[0,0],[12,0],[0,12],[12,12]];
 asg.forEach(([L,rot],qi)=>s+=quad(data.quads[L],...pos[qi],rot,qi*13+sn));
 if(ov.pos)pos.forEach(([x,y])=>s+=`<rect x="${x}" y="${y}" width="12" height="12" fill="none" stroke="#050403" stroke-width=".3"/>`);
 else s+=`<path d="M12 0V24M0 12H24" stroke="#050403" stroke-width=".22"/><rect width="24" height="24" fill="none" stroke="#050403" stroke-width=".35"/>`;
 (ov.mini||[]).forEach((m,i)=>s+=quad(m.rooms,m.x,m.y,0,sn+i*7,m.w,m.h)+`<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" fill="none" stroke="#050403" stroke-width=".3"/>`);
 (ov.badge||[]).forEach(b=>s+=badge(...b));(ov.r||[]).forEach(r=>s+=rmark(...r));
 s+=extra(ov);return s+"</svg>"}
return{render,icon}})();
