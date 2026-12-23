/* Esquemas del Libro de Reglas dibujados con SVG y animados (se montan al ver la figura) */
(function(){
const NS="http://www.w3.org/2000/svg",RM=false; /* los esquemas explican la regla con el movimiento: se animan siempre */
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
const CS=48,REFW=30+8*CS+8;
const OUT="#6f5fa8";const GR="rgba(110,230,190,.32)",GN="#6ee69a",RD="#ff6b6b",WL="#ecd9a0";
function go(e,kf,o){return e.animate(kf,Object.assign({duration:RM?0:420,fill:"both",easing:"cubic-bezier(.2,.8,.2,1)"},o))}
/* cuadrícula con etiquetas; devuelve {svg,cells,c(i,j),pos}*/
function board(cols,rows,cs,lx,ly,labC,labR,pad){
  const W=lx+cols*cs+pad,H=ly+rows*cs+pad,svg=el("svg",{viewBox:`0 0 ${W} ${H}`,class:"sv","aria-hidden":"true"});
  const g=el("g",{},svg),cells=[],P=(i,j)=>[lx+i*cs,ly+j*cs];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const [x,y]=P(i,j);cells.push(el("rect",{x,y,width:cs,height:cs,fill:"rgba(255,255,255,.04)",stroke:GR,"stroke-width":1.2},g))}
  const labs=[];
  if(labC)labC.forEach((t,i)=>{const e=el("text",{x:lx+i*cs+cs/2,y:ly-9,"text-anchor":"middle",class:"lab"},svg);e.textContent=t;labs.push(e)});
  if(labR)labR.forEach((t,j)=>{const e=el("text",{x:lx-12,y:ly+j*cs+cs/2+6,"text-anchor":"middle",class:"lab"},svg);e.textContent=t;labs.push(e)});
  return {svg,g,cells,labs,P,cs,cols,rows,lx,ly};
}
function wall(b,x1,y1,x2,y2,svg){const l=el("line",{x1,y1,x2,y2,stroke:WL,"stroke-width":5,"stroke-linecap":"round",opacity:0},b.svg);l._len=Math.hypot(x2-x1,y2-y1);return l}
function drawWall(l,delay){l.setAttribute("stroke-dasharray",l._len);go(l,[{opacity:1,strokeDashoffset:l._len},{opacity:1,strokeDashoffset:0}],{duration:RM?0:520,delay,easing:"ease-out"})}
function icon(b,name,i,j,delay,sz){sz=sz||b.cs-8;const [x,y]=b.P(i,j);const im=el("image",{href:`img/rg/${name}.webp`,x:x+(b.cs-sz)/2,y:y+(b.cs-sz)/2,width:sz,height:sz,opacity:0},b.svg);go(im,[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"scale(1)"}],{delay,duration:RM?0:420,easing:"cubic-bezier(.3,1.6,.5,1)"});im.style.transformBox="fill-box";im.style.transformOrigin="center";return im}
function glow(b,i,j,delay,col,op){const [x,y]=b.P(i,j);const r=el("rect",{x:x+1,y:y+1,width:b.cs-2,height:b.cs-2,fill:col||"#6ee69a",opacity:0},b.svg);go(r,[{opacity:0},{opacity:op||.42}],{delay,duration:RM?0:380});return r}
function stagger(b,t0){b.cells.forEach((c,k)=>{const i=k%b.cols,j=(k/b.cols)|0;go(c,[{opacity:0},{opacity:1}],{delay:t0+(i+j)*38,duration:RM?0:300})});b.labs.forEach((l,k)=>go(l,[{opacity:0,transform:"translateY(4px)"},{opacity:1,transform:"none"}],{delay:t0+k*45,duration:RM?0:300}))}
const LEG=(...h)=>`<ul class="leg">${h.map(x=>typeof x==="string"?x:`<li><i class="sw ltr" style="color:${x[2]}">${x[0]}</i><span>${x[1]}</span></li>`).join("")}</ul>`;
const li=(sw,t)=>`<li><i class="sw" style="${sw}"></i>${t}</li>`;
const imgsw=(n)=>`<li class="ic"><img src="img/rg/${n}.webp" alt="">`;

/* esquemas declarativos: cfg={cols,rows,walls:[[x1,y1,x2,y2]],fills:[[i,j,color,op]],icons:[[img,i,j,size]],bg:[[i,j,color]],txt:[[i,j,text,color,size,dx,dy]],tri:[[kind,x,y]]} (coordenadas en casillas) */
function mkS(cfg){return function(f){
  const b=board(cfg.cols,cfg.rows,CS,8,8,null,null,8);f.querySelector(".stage").appendChild(b.svg);
  const tri=(kind,x,y,col)=>{const [px,py]=b.P(x,y);const pts={up:[[-14,0],[0,-12],[14,0]],left:[[0,-14],[-12,0],[0,14]]}[kind].map(([a,c])=>`${px+a},${py+c}`).join(" ");const t=el("polygon",{points:pts,fill:col[0],stroke:"#ff3b30","stroke-width":2.4,class:"ex",opacity:0},b.svg);return t};
  return function play(){
    b.svg.querySelectorAll("g.tar,image,rect.gl,rect.bk,text.n,line.w,polygon.ex").forEach(e=>e.remove());stagger(b,0);
    let t=450;
    const Q=cfg.seq,F=cfg.fills||[],I=cfg.icons||[],T=cfg.tar||[];
    (cfg.walls||[]).forEach(([a,c,d,e],k)=>{const l=wall(b,...b.P(a,c),...b.P(d,e));l.setAttribute("class","w");drawWall(l,t+k*180)});t+=(cfg.walls||[]).length*180+200;
    /* orden: tablero, paredes, y después según seq:
       figuras -> figuras, casillas, texto · onda -> casillas desde el tirador, números 6→0
       vigia -> figuras, token, casillas de abajo arriba · filas -> figuras, casillas de abajo arriba, marcas
       arco -> casillas grises, encaramiento, casillas celestes de abajo arriba */
    const tI=t+(Q&&cfg.walls?300:0),x0=Math.min(...F.map(c=>c[0])),mj=Math.max(...F.filter(c=>c[2]!==GRY).map(c=>c[1]));
    const iD=k=>Q?tI+k*170+(Q==="vigia"&&k===I.length-1?450:0):null;
    const tFig=tI+I.length*170+(T.length?300:0)+(Q==="vigia"?450:0)+350;
    const fD=(i,j,col,k)=>Q==="onda"?t+250+(i-x0)*170:Q==="figuras"?tFig+k*80:(Q==="vigia"||Q==="filas")?tFig+(mj-j)*280:Q==="arco"?(col===GRY?tI:tI+1300+(mj-j)*380):t+k*70;
    const gl=F.map(([i,j,col,op],k)=>{const g=glow(b,i,j,fD(i,j,col,k),col,op||.7);g.setAttribute("class","gl");return g});
    const fEnd=Math.max(0,...F.map(([i,j,col],k)=>fD(i,j,col,k)))+400;
    if(!Q)t+=F.length*70+250;
    (cfg.bg||[]).forEach(([i,j,col])=>{const [x,y]=b.P(i,j);const r=el("rect",{x:x+1,y:y+1,width:CS-2,height:CS-2,fill:col,class:"bk",opacity:0},b.svg);go(r,[{opacity:0},{opacity:1}],{delay:Q==="vigia"?iD(I.length-1):t,duration:RM?0:300})});
    (cfg.tri||[]).forEach(([kind,x,y,fill],k)=>{const p=tri(kind,x,y,[fill||"#9a9a9a"]);go(p,[{opacity:0},{opacity:1}],{delay:Q==="arco"?tI+650:t+k*150,duration:RM?0:360})});
    I.forEach(([n,i,j,sz],k)=>icon(b,n,i,j,Q==="onda"?t+k*160:Q?iD(k):t+k*160,sz||40));
    if(!Q)t+=I.length*160+200;
    T.forEach(([i,j,rot],k)=>{const [x,y]=b.P(i,j),w=CS-10,h=CS*2-6,cx=x+(rot?CS:CS/2),cy=y+(rot?CS/2:CS);const g=el("g",{transform:rot?`rotate(${rot} ${cx} ${cy})`:""},b.svg);g.setAttribute("class","tar");const im=el("image",{href:"img/rg/i_tarantula.webp",x:cx-w/2,y:cy-h/2,width:w,height:h,preserveAspectRatio:"xMidYMid meet",opacity:0},g);go(im,[{opacity:0},{opacity:1}],{delay:(Q?tI:t)+k*160,duration:RM?0:420})});
    (cfg.txt||[]).forEach(([i,j,tx,c,fs,dx,dy],k)=>{const [x,y]=b.P(i,j);const e=el("text",{x:x+24+(dx||0),y:y+33+(dy||0),"text-anchor":"middle",class:"n l",fill:c||"#fff",opacity:0,"font-size":fs||28},b.svg);e.textContent=tx;
      const tT=Q==="onda"?t+250+9*170+350+(tx==="6"?0:tx==="0"?(i===2?6:7):6-tx)*320:Q?fEnd+150+k*180:t+k*180;
      go(e,[{opacity:0,transform:"scale(.5)"},{opacity:1,transform:"scale(1)"}],{delay:RM?0:tT,duration:RM?0:320});e.style.transformBox="fill-box";e.style.transformOrigin="center"});
  }}}
const CY="#7ff3ff",GRY="#9a9a9a",GRN="#2bd62b",ORG="#ff8a1f",YEL="#ffd84a",LGR="#8ff08f";
const row=(j,a,b,c,o)=>Array.from({length:b-a+1},(_,k)=>[a+k,j,c,o||.7]);
/* Dreadnought animado (12.8.3 y 12.8.6): bloque de 2x2 casillas, leyenda de cada paso bajo el tablero */
function dread(f,cols=6,rows=5,WL=[[0,1,6,1],[2,3,3,3],[5,3,6,3],[2,3,2,5]],lab){
  const b=lab?board(cols,rows,CS,30,26,lab[0],lab[1],8):board(cols,rows,CS,8,8,null,null,8),stage=f.querySelector(".stage");stage.appendChild(b.svg);
  const cap=document.createElement("p");cap.className="mvcap";cap.setAttribute("aria-live","polite");stage.appendChild(cap);
  const P=(i,j)=>b.P(i,j);let tok=0;
  const cell=(i,j,col)=>{const [x,y]=P(i,j);return el("rect",{x:x+1,y:y+1,width:CS-2,height:CS-2,fill:col,opacity:0,class:"mv"},b.svg)};
  const block=tri=>{const g=el("g",{class:"mv",opacity:0},b.svg),r=el("g",{},g);el("rect",{x:-CS+4,y:-CS+4,width:2*CS-8,height:2*CS-8,rx:12,fill:"rgba(150,170,190,.38)",stroke:"#e8f0ff","stroke-width":2.5},r);
    const p=tri&&el("polygon",{points:`-15,${-CS+19} 0,${-CS+6} 15,${-CS+19}`,fill:"#e8f0ff",stroke:"#ff3b30","stroke-width":2.4},r);
    return {g,put:(i,j,a)=>{const [x,y]=P(i,j);r.setAttribute("transform",`translate(${x+CS} ${y+CS}) rotate(${a})`)},hideTri:()=>p&&p.setAttribute("opacity",0)}};
  const num=(i,j,tx,d)=>{const [x,y]=P(i,j),e=el("text",{x:x+24,y:y+33,"text-anchor":"middle",class:"l mv",fill:"#fff","font-size":26,opacity:0},b.svg);e.textContent=tx;e.style.cssText="paint-order:stroke;stroke:#0b1a12;stroke-width:4px";go(e,[{opacity:0},{opacity:1}],{delay:d,duration:RM?0:300});return e};
  /* pasos: {cap, to(p), ms, hold, end()} */
  const run=(my,steps,wait)=>{
    if(RM){steps.forEach(s=>{s.to(1);s.end&&s.end()});cap.textContent=steps[steps.length-1].cap;return}
    let k=0,t0=null,ended=false;
    const step=now=>{if(my!==tok)return;if(t0===null)t0=now+wait;const d=now-t0;
      if(d>=0){const s=steps[k],ms=s.ms||800,p=Math.min(1,d/ms);cap.textContent=s.cap;s.to(p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2);
        if(p===1&&!ended){ended=true;s.end&&s.end()}
        if(d>=ms+(s.hold||900)){k++;t0=now;ended=false;if(k>=steps.length)return}}
      requestAnimationFrame(step)};
    requestAnimationFrame(step)};
  run.start=()=>{const my=++tok;b.svg.querySelectorAll(".mv,line.w").forEach(e=>e.remove());stagger(b,0);
    WL.forEach(([x1,y1,x2,y2],k)=>{const l=wall(b,...P(x1,y1),...P(x2,y2));l.setAttribute("class","w");drawWall(l,300+k*140)});return my};
  return {b,cap,P,cell,block,num,run};
}
/* reacción a la granada: el Orko pasa a "A" y el Gretchin a "B"; la letra queda en la esquina */
function mueve(base){return f=>{const play=base(f);return function(){f.querySelectorAll(".mvf").forEach(e=>e.remove());play();
  const im=f.querySelectorAll("svg.sv image"),tx=[...f.querySelectorAll("svg.sv text")];
  [[im[0],"A",1,-1,3400],[im[1],"B",1,0,4500]].forEach(([g,L,dx,dy,d])=>{
    /* queda una huella en la casilla de salida y una flecha hacia la de llegada */
    const h=g.cloneNode();h.style.opacity=0;g.before(h);h.animate([{opacity:0},{opacity:.4}],{delay:d,duration:400,fill:"forwards"});
    const X=+g.getAttribute("x")+g.getAttribute("width")/2,Y=+g.getAttribute("y")+g.getAttribute("height")/2,q=Math.hypot(dx,dy),A=[X+dx/q*6,Y+dy/q*6],B=[X+dx*CS-dx/q*20,Y+dy*CS-dy/q*20],an=Math.atan2(dy,dx)*180/Math.PI,fl=el("g",{class:"mvf",opacity:0},g.parentNode);
    el("line",{x1:A[0],y1:A[1],x2:B[0],y2:B[1],stroke:"#0b1a12","stroke-width":4,"stroke-dasharray":"6 4"},fl);el("polygon",{points:"8,0 -5,-7 -5,7",fill:"#0b1a12",transform:`translate(${B[0]} ${B[1]}) rotate(${an})`},fl);
    fl.animate([{opacity:0},{opacity:.85}],{delay:d+700,duration:400,fill:"forwards"});
    const o={delay:RM?0:d,duration:RM?0:800,fill:"forwards",easing:"ease-in-out"};
    g.animate([{transform:"translate(0px,0px)"},{transform:`translate(${dx*CS}px,${dy*CS}px)`}],o);
    const t=tx.find(e=>e.textContent===L);t&&t.animate([{transform:"translate(0px,0px)",fontSize:"30px"},{transform:"translate(-14px,-16px)",fontSize:"19px"}],o)})}}}
const S={
diag(f){
  const b=board(8,4,CS,30,26,"12345678".split(""),"ABCD".split(""),8);f.querySelector(".stage").appendChild(b.svg);
  const G=[(i,j)=>0];const t=[];
  return function play(){
    b.svg.querySelectorAll("image,line.w,rect.gl,text.x").forEach(e=>e.remove());
    const [cx,cy]=b.P(3,0);
    stagger(b,0);
    const W=[[0,1,3,1],[5,1,8,1],[2,3,2,4],[2,3,6,3],[6,3,6,4]].map(([a,c,d,e])=>{const l=wall(b,...b.P(a,c),...b.P(d,e));l.setAttribute("class","w");return l});
    W.forEach((l,k)=>drawWall(l,520+k*140));
    const X=el("text",{x:cx+24,y:cy+34,"text-anchor":"middle",class:"x",opacity:0},b.svg);X.textContent="X";
    const path=[[1,2],[2,2],[3,1],[3,0]];
    icon(b,"i_marine",1,3,1250,40);const m=icon(b,"i_marine",1,3,1250,40);m.setAttribute("class","ghost");let cur=[0,0];const o=b.P(1,3);
    X.style.transformBox="fill-box";X.style.transformOrigin="center";
    (play.tm||[]).forEach(clearTimeout);play.tm=[];
    path.forEach((p,k)=>play.tm.push(setTimeout(()=>{
      const [i,j]=p,[x,y]=b.P(i,j),nx=[x-o[0],y-o[1]];
      const g=glow(b,i,j,0);g.setAttribute("class","gl");
      m.animate([{transform:`translate(${cur[0]}px,${cur[1]}px)`},{transform:`translate(${nx[0]}px,${nx[1]}px)`}],{duration:RM?0:380,fill:"forwards",easing:"ease-in-out"});cur=nx;
      if(k==3){go(m,[{opacity:1},{opacity:0}],{delay:420,duration:RM?0:420});}
      if(k==3)go(X,[{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"scale(1)"}],{duration:RM?0:420,delay:300,easing:"cubic-bezier(.3,1.6,.5,1)"});
    },RM?0:1800+k*620)));
  }
},
adj(f){
  const b=board(3,3,CS,8,8,null,null,8);f.querySelector(".stage").appendChild(b.svg);
  return function play(){
    b.svg.querySelectorAll("image,rect.gl,text.x").forEach(e=>e.remove());stagger(b,0);
    const m=icon(b,"i_marine",1,1,500,40);
    [[1,0],[2,1],[1,2],[0,1]].forEach(([i,j],k)=>{const g=glow(b,i,j,900+k*220);g.setAttribute("class","gl")});
    [[0,0],[2,0],[0,2],[2,2]].forEach(([i,j],k)=>{const [x,y]=b.P(i,j);const t=el("text",{x:x+24,y:y+34,"text-anchor":"middle",class:"x dim",opacity:0},b.svg);t.textContent="×";go(t,[{opacity:0},{opacity:.55}],{delay:1900+k*120,duration:RM?0:300})});
  }
},
nodisp(f){
  const b=board(3,3,CS,8,8,null,null,8);f.querySelector(".stage").appendChild(b.svg);
  return function play(){
    b.svg.querySelectorAll("image,rect.gl,text.x").forEach(e=>e.remove());stagger(b,0);
    icon(b,"i_marine",1,1,500,40);
    [[1,0],[2,1],[1,2],[0,1]].forEach(([i,j],k)=>{const [x,y]=b.P(i,j);const t=el("text",{x:x+24,y:y+36,"text-anchor":"middle",class:"x",style:"fill:#ff3b3b","font-size":40,"font-weight":700,opacity:0},b.svg);t.textContent="\u2715";go(t,[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"scale(1)"}],{delay:900+k*220,duration:RM?0:320})});
  }
},
door(f){
  const b=board(4,4,CS,8,8,null,null,8);f.querySelector(".stage").appendChild(b.svg);
  return function play(){
    b.svg.querySelectorAll("rect.gl,text.l,line.w,rect.door").forEach(e=>e.remove());stagger(b,0);
    const L=[["C",RD,0,1],["A",GN,1,1],["A",GN,2,1],["C",RD,3,1],["C",RD,0,2],["B",GN,1,2],["B",GN,2,2],["C",RD,3,2]];
    L.forEach(([t,c,i,j],k)=>{const [x,y]=b.P(i,j);const e=el("text",{x:x+24,y:y+34,"text-anchor":"middle",class:"l",fill:c,opacity:0},b.svg);e.textContent=t;go(e,[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"scale(1)"}],{delay:700+k*110,duration:RM?0:360,easing:"cubic-bezier(.3,1.6,.5,1)"});e.style.transformBox="fill-box";e.style.transformOrigin="center"});
    const y=b.P(0,2)[1];
    [[0,1],[3,4]].forEach(([a,c],k)=>{const l=wall(b,b.P(a,2)[0]+3,y,b.P(c,2)[0]-3,y);l.setAttribute("class","w");drawWall(l,1700+k*200)});
    const [dx]=b.P(1,2);const d=el("rect",{x:dx+4,y:y-4,width:92,height:8,rx:2,fill:"#8a8f86",class:"door",opacity:0},b.svg);d.style.transformBox="fill-box";d.style.transformOrigin="center";
    go(d,[{opacity:0},{opacity:1,transform:"scaleX(1)"}],{delay:2000,duration:RM?0:300});
    go(d,[{transform:"scaleX(1)"},{transform:"scaleX(.08)"}],{delay:RM?0:3000,duration:RM?0:700,easing:"ease-in-out"});
  }
},
los(f){
  const b=board(8,6,CS,30,26,"12345678".split(""),"ABCDEF".split(""),8);f.querySelector(".stage").appendChild(b.svg);
  const PK=[[0,0],[1,0],[4,0],[0,1],[0,3],[1,3],[0,4],[7,4],[7,5]],GY=[[7,1],[0,2],[1,2],[6,2],[7,2],[1,5],[2,5],[3,5],[4,5],[5,5],[6,5]];
  return function play(){
    b.svg.querySelectorAll("image,line.w,rect.fl").forEach(e=>e.remove());stagger(b,0);
    const fl=(i,j,c,d)=>{const [x,y]=b.P(i,j);const r=el("rect",{x:x+1,y:y+1,width:CS-2,height:CS-2,fill:c,opacity:0,class:"fl"},b.svg);go(r,[{opacity:0},{opacity:.62}],{delay:d,duration:RM?0:380})};
    GY.forEach(([i,j],k)=>fl(i,j,"#8a8f90",2900+k*60));PK.forEach(([i,j],k)=>fl(i,j,"#ff7f7f",3600+k*60));
    [[0,3,3,3],[5,3,8,3],[2,5,7,5],[2,5,2,6],[7,5,7,6]].forEach(([a,c,d,e],k)=>{const l=wall(b,...b.P(a,c),...b.P(d,e));l.setAttribute("class","w");drawWall(l,500+k*140)});
    [["i_gretchin",1,0],["i_gretchin",2,0],["i_gretchin",1,1],["i_gretchin",2,3],["i_orko",4,0],["i_orko",4,1],["i_androide",6,4],["i_marine",4,3]].forEach(([n,i,j],k)=>icon(b,n,i,j,1500+k*130,40));
  }
},
ent(f){
  const b=board(8,4,CS,8,8,null,null,8);f.querySelector(".stage").appendChild(b.svg);
  return function play(){
    b.svg.querySelectorAll("image,line.w,rect.fz,text.fz").forEach(e=>e.remove());stagger(b,0);
    b.cells.forEach((c,k)=>{if(k%8>=5)c.setAttribute("fill",OUT);else c.setAttribute("fill","rgba(255,255,255,.04)")});
    const [zx,zy]=b.P(5,0);const t=el("text",{x:zx+8,y:zy+29,class:"fz",fill:"#fff","font-size":14,"font-weight":700,opacity:0},b.svg);t.textContent="Fuera del tablero";go(t,[{opacity:0},{opacity:1}],{delay:500,duration:RM?0:400});
    const ed=wall(b,zx,zy,zx,zy+4*CS);ed.setAttribute("class","w");drawWall(ed,300);
    [[0,2,3,2],[3,2,3,4]].forEach(([a,c,d,e],k)=>{const l=wall(b,...b.P(a,c),...b.P(d,e));l.setAttribute("class","w");drawWall(l,600+k*200)});
    [1,2].forEach((j,k)=>{const [x,y]=b.P(4,j);const r=el("text",{x:x+24,y:y+33,"text-anchor":"middle",class:"l fz",fill:"#6ee69a",opacity:0},b.svg);r.textContent="R";go(r,[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"scale(1)"}],{delay:1000+k*150,duration:RM?0:360,easing:"cubic-bezier(.3,1.6,.5,1)"});r.style.transformBox="fill-box";r.style.transformOrigin="center";
      const a=icon(b,"p23_5747",5,j,1200+k*200,40);const c=icon(b,"p22_5733",6,j,1600+k*200,38);go(a,[{transform:"translateX(30px)",opacity:0},{transform:"none",opacity:1}],{delay:1200+k*200,duration:RM?0:420})});
  }
},
cont(f){return S.adj(f)},
arroj:mkS({seq:"figuras",cols:8,rows:3,walls:[[0,0,8,0],[2,2,6,2],[2,2,2,3],[6,2,6,3]],fills:[[2,1,LGR,.75],[3,0,LGR,.75],[4,0,LGR,.75],[5,1,LGR,.75]],icons:[["i_marine",1,2],["i_androide",6,2]],txt:[[2,1,"1","#0b3d12",24,-6,2],[2,1,"↗","#0b3d12",16,14,-10],[3,0,"2","#0b3d12",24,-6,2],[3,0,"↗","#0b3d12",16,14,-10],[4,0,"3","#0b3d12",24,-6,2],[4,0,"↘","#0b3d12",16,14,-8],[5,1,"4","#0b3d12",24,-6,2],[5,1,"↘","#0b3d12",16,14,-8]]}),
reac:mueve(mkS({seq:"figuras",cols:4,rows:4,fills:[[0,0,YEL,.75],[1,0,YEL,.75],[2,0,YEL,.75],[0,1,YEL,.75],[2,1,YEL,.75],[0,2,YEL,.75],[1,2,YEL,.75],[2,2,YEL,.75],[1,1,ORG,.8]],icons:[["i_orko",1,1],["i_gretchin",2,2]],txt:[[2,0,"A","#3a2a00",30],[3,2,"B","#fff",30]]})),
vig:mkS({seq:"vigia",cols:7,rows:4,fills:[...row(0,0,6,CY,.8),...row(1,1,5,CY,.8),...row(2,2,2,CY,.8),...row(2,4,4,CY,.8)],bg:[[3,2,"#000"]],icons:[["i_marine",3,3],["tok_vig",3,2,44]]}),
arco:mkS({seq:"arco",cols:8,rows:5,fills:[...row(0,0,7,CY,.8),...row(1,1,6,CY,.8),...row(2,2,5,CY,.8),[3,3,GRY,1],[4,3,GRY,1],[3,4,GRY,1],[4,4,GRY,1]],tri:[["up",4,3,GRY]]}),
mov(f){
  const {b,cap,P,cell,block,num,run}=dread(f);
  return function play(){
    const tok=run.start();
    const grey=[[3,3],[4,3],[3,4],[4,4]].map(([i,j])=>cell(i,j,"#9a9a9a")),green=[[2,1],[3,1],[2,2],[3,2]].map(([i,j])=>cell(i,j,"#2bd62b"));
    const flat=(pts,col)=>el("polygon",{points:pts,fill:col,stroke:"#ff3b30","stroke-width":2.4,class:"mv",opacity:0},b.svg);
    const [ax,ay]=P(4,3),[cx,cy]=P(2,2),t0=flat(`${ax-14},${ay} ${ax},${ay-12} ${ax+14},${ay}`,"#9a9a9a"),t1=flat(`${cx},${cy-14} ${cx-12},${cy} ${cx},${cy+14}`,"#2bd62b");
    grey.forEach(r=>go(r,[{opacity:0},{opacity:.85}],{delay:900,duration:RM?0:380}));go(t0,[{opacity:0},{opacity:1}],{delay:1200,duration:RM?0:300});
    const u=block(true);
    const N=[[[3,2,"1"],[4,2,"1"]],[[3,1,"2"],[4,1,"2"]],[[2,1,"3"],[2,2,"3"]]].map(g=>g.map(([i,j,t])=>num(i,j,t,1500)));
    const lit=g=>g.forEach(t=>t.setAttribute("fill","#8dff8d"));
    u.put(3,3,0);go(u.g,[{opacity:0},{opacity:1}],{delay:1600,duration:RM?0:400});
    cap.textContent="Posición inicial · encarado hacia arriba · 4 Puntos de Movimiento";
    run(tok,[
      {cap:"Punto 1 de 4 · avanza a las casillas “1”",to:p=>u.put(3,3-p,0),end:()=>lit(N[0])},
      {cap:"Punto 2 de 4 · avanza a las casillas “2”",to:p=>u.put(3,2-p,0),end:()=>lit(N[1])},
      {cap:"Punto 3 de 4 · se desplaza lateralmente a las casillas “3”",to:p=>u.put(3-p,1,0),end:()=>lit(N[2])},
      {cap:"Punto 4 de 4 · cambia su encaramiento hacia la izquierda",to:p=>u.put(2,1,-90*p),end:()=>{green.forEach(r=>go(r,[{opacity:0},{opacity:.6}],{duration:RM?0:420}));go(t1,[{opacity:0},{opacity:1}],{duration:RM?0:420});u.hideTri()}}
    ],2800);
  }
},
ove(f){
  const {b,cap,P,cell,block,num,run}=dread(f);
  return function play(){
    const tok=run.start();
    [[4,1],[5,1],[4,2],[5,2]].forEach(([i,j])=>go(cell(i,j,"#9a9a9a"),[{opacity:0},{opacity:.85}],{delay:900,duration:RM?0:380}));
    [[0,1],[1,1],[0,2],[1,2]].forEach(([i,j])=>go(cell(i,j,"#2bd62b"),[{opacity:0},{opacity:.55}],{delay:1200,duration:RM?0:380}));
    const u=block(false);
    const fig=(n,i,j,d)=>{const [x,y]=P(i,j),g=el("g",{class:"mv"},b.svg),im=el("image",{href:`img/rg/${n}.webp`,x:x+4,y:y+4,width:40,height:40},g);go(g,[{opacity:0},{opacity:1}],{delay:d,duration:RM?0:360});return {move:(ni,nj,p)=>{const [nx,ny]=P(ni,nj);g.setAttribute("transform",`translate(${(nx-x)*p} ${(ny-y)*p})`)}}};
    const blue=fig("i_marine",0,1,1500),andr=fig("i_androide",0,2,1650);fig("i_marine_r",2,2,1800);
    const A=num(2,1,"A",1900),B=num(1,3,"B",1900);
    /* al llegar la figura, la letra pasa a la esquina para no taparla */
    const corner=(e,i,j,p)=>{const [x,y]=P(i,j);e.setAttribute("x",x+24-14*p);e.setAttribute("y",y+33-16*p);e.setAttribute("font-size",26-10*p)};
    corner(A,2,1,0);corner(B,1,3,0);
    const die=(i,j,v)=>{const [x,y]=P(i,j),g=el("g",{class:"mv",opacity:0},b.svg);el("image",{href:"img/rg/ic_dr.webp",x:x+24,y:y-6,width:28,height:28},g);if(v){const t=el("text",{x:x+38,y:y-9,"text-anchor":"middle",class:"l",fill:"#ffd84a","font-size":17},g);t.textContent="saca "+v}const show=()=>go(g,[{opacity:0},{opacity:1}],{duration:RM?0:320});show.txt=g.querySelector("text");return show};
    const d1=die(2,2,"2"),d2=die(2,1),d3=die(1,3);
    u.put(4,1,0);go(u.g,[{opacity:0},{opacity:1}],{delay:2000,duration:RM?0:400});
    cap.textContent="El Dreadnought parte de las casillas grises y quiere terminar en las verdes";
    run(tok,[
      {cap:"Avanza y pasa por encima del Marine rojo…",to:p=>u.put(4-2*p,1,0),ms:1300},
      {cap:"El Marine rojo tira un Dado Rojo: saca 2. Con Armadura 2 no pierde Puntos de Vida",to:()=>{},ms:200,end:d1,hold:2600},
      {cap:"Termina en las casillas verdes, sobre el Marine azul y el Androide",to:p=>{u.put(2-2*p,1,0);d1.txt.setAttribute("opacity",1-p)},ms:1300},
      {cap:"El jugador Alien coloca el Androide en la casilla “A”",to:p=>{andr.move(2,1,p);corner(A,2,1,p)}},
      {cap:"…y el Marine azul en la casilla “B”",to:p=>{blue.move(1,3,p);corner(B,1,3,p)}},
      {cap:"El Marine azul y el Androide sufren el ataque de un Dado Rojo",to:()=>{},ms:200,end:()=>{d2();d3()}}
    ],3000);
  }
},
lanza(f){
  const b=board(5,4,CS,8,8,null,null,8);f.querySelector(".stage").appendChild(b.svg);
  return function play(){
    b.svg.querySelectorAll("rect.gl,text.n,text.xx,line.w").forEach(e=>e.remove());stagger(b,0);
    const l=wall(b,...b.P(0,1),...b.P(3,1));l.setAttribute("class","w");drawWall(l,500);
    const Y=[[3,0],[1,1],[3,1],[1,2],[2,2],[3,2]];
    const t=glow(b,2,1,900,"#ff8a1f",.8);t.setAttribute("class","gl");
    Y.forEach(([i,j],k)=>{const g=glow(b,i,j,1100+k*120,"#ffd84a",.75);g.setAttribute("class","gl")});
    [[2,1,"5","#fff",900],...Y.map(([i,j],k)=>[i,j,"3","#3a2a00",1100+k*120])].forEach(([i,j,tx,c,d])=>{const [x,y]=b.P(i,j);const e=el("text",{x:x+24,y:y+33,"text-anchor":"middle",class:"n l",fill:c,opacity:0,"font-size":26},b.svg);e.textContent=tx;go(e,[{opacity:0},{opacity:1}],{delay:d+300,duration:RM?0:300})});
    [[1,0],[2,0]].forEach(([i,j],k)=>{const [x,y]=b.P(i,j);const e=el("text",{x:x+24,y:y+35,"text-anchor":"middle",class:"x xx",fill:"#ff6b6b",opacity:0,"font-size":34},b.svg);e.textContent="✕";go(e,[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"scale(1)"}],{delay:1000+k*150,duration:RM?0:360});e.style.transformBox="fill-box";e.style.transformOrigin="center"});
  }
},
cac(f){return S.adj(f)}
};
/* Libro de Ataque Eldar, cap. 3 */
S.el_canon=function(f){
  const {b,cap,P,run}=dread(f,5,4,[[2,1,5,1],[2,1,2,4]]);
  return function play(){
    const tok=run.start();
    const G=()=>el("g",{class:"mv",opacity:0},b.svg),op=(g,v)=>g.setAttribute("opacity",v);
    const pink=(i,j)=>{const [x,y]=P(i,j),g=G();el("rect",{x:x+1,y:y+1,width:CS-2,height:CS-2,fill:"#ff5cf0",opacity:.85},g);return g};
    const K1=pink(0,1),K2=pink(3,0),K3=pink(1,1);
    const fig=(n,i,j,d)=>{const [x,y]=P(i,j),g=el("g",{class:"mv"},b.svg),h=el("g",{},g);el("image",{href:`img/rg/${n}.webp`,x:x+4,y:y+4,width:40,height:40},h);go(g,[{opacity:0},{opacity:1}],{delay:d,duration:RM?0:360});
      const cx=x+24,cy=y+24;
      return {move:(ni,nj)=>{const [nx,ny]=P(ni,nj);h.setAttribute("transform",`translate(${nx-x} ${ny-y})`)},
        at:(px,py)=>h.setAttribute("transform",`translate(${px*CS} ${py*CS})`),
        kill:p=>{const k=1-.8*p;h.setAttribute("transform",`translate(${cx} ${cy}) rotate(${40*p}) scale(${k}) translate(${-cx} ${-cy})`);op(h,1-p)}}};
    const andr=fig("i_androide",3,0,1100),g1=fig("i_gretchin",0,1,1240),g2=fig("i_gretchin",1,1,1380),eld=fig("i_eldar",0,3,1520);
    const boom=(i,j)=>{const [x,y]=P(i,j),g=G(),t=el("text",{x:x+24,y:y+37,"text-anchor":"middle",class:"x",fill:"#ff2b2b"},g);t.textContent="✕";return g};
    const X1=boom(0,1),X2=boom(3,0);
    const dice=(i,j,v)=>{const [x,y]=P(i,j),g=G();["ic_dr","ic_db"].forEach((n,k)=>{el("image",{href:`img/rg/${n}.webp`,x:x+1+k*24,y:y+3,width:22,height:22},g);const t=el("text",{x:x+12+k*24,y:y+43,"text-anchor":"middle",class:"l",fill:"#ffd84a","font-size":19},g);t.textContent=v[k];t.style.cssText="paint-order:stroke;stroke:#0b1a12;stroke-width:4px"});return g};
    const D1=dice(0,2,[1,1]),D2=dice(3,1,[3,1]),D3=dice(1,2,[0,0]);
    const shot=(K,D)=>p=>{op(K,p);op(D,p)};
    cap.textContent="Situación inicial";
    run(tok,[
      {cap:"Primer disparo: el Guerrero Eldar dispara a un Gretchin",to:shot(K1,D1),ms:500,hold:1500},
      {cap:"Saca dos “1” y lo elimina",to:p=>{g1.kill(p);op(X1,Math.sin(Math.PI*p))},ms:1100},
      {cap:"Se desplaza, pasando adyacente al otro Gretchin gracias a su Soltura, hasta tener al Androide en Línea de Visión",to:p=>{shot(K1,D1)(1-Math.min(1,p*4));eld.at(0,-3*p)},ms:2000},
      {cap:"Segundo disparo: sobre el Androide",to:shot(K2,D2),ms:500,hold:1500},
      {cap:"Saca un “3” y un “1” y lo elimina",to:p=>{andr.kill(p);op(X2,Math.sin(Math.PI*p))},ms:1100},
      {cap:"Tercer disparo: contra el Gretchin restante",to:p=>{shot(K2,D2)(1-Math.min(1,p*2));shot(K3,D3)(Math.max(0,p*2-1))},ms:1000,hold:1500},
      {cap:"Saca dos “0” y no logra derrotarlo",to:()=>{},ms:200}
    ],2600);
  }
};
/* 8.8.1 Cañón de Asalto: las cuatro formas de repartir los 4 puntos, en secuencia */
S.asalto=function(f){
  const {b,cap,P,run}=dread(f,8,6,[[0,3,3,3],[5,3,8,3],[2,5,7,5],[2,5,2,6],[7,5,7,6]],["12345678".split(""),"ABCDEF".split("")]);
  const nav=document.createElement("div");nav.className="opts";nav.setAttribute("role","group");nav.setAttribute("aria-label","Elegir opción");
  nav.innerHTML=[1,2,3,4].map(n=>`<button type="button" data-o="${n}">Opción ${n}</button>`).join("");f.querySelector(".stage").appendChild(nav);
  const mark=n=>nav.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.o==n));
  function play(only){
    const tok=run.start();mark(only||0);
    const G=()=>el("g",{class:"mv",opacity:0},b.svg),op=(g,v)=>g.setAttribute("opacity",v);
    const tile=(i,j,col,d)=>{const [x,y]=P(i,j),g=el("g",{class:"mv"},b.svg),r=el("rect",{x:x+1,y:y+1,width:CS-2,height:CS-2,fill:col},g);go(g,[{opacity:0},{opacity:.62}],{delay:d,duration:RM?0:380});return r};
    [[7,1],[0,2],[1,2],[6,2],[7,2],[1,5],[2,5],[3,5],[4,5],[5,5],[6,5]].forEach(([i,j],k)=>tile(i,j,"#8a8f90",1300+k*40));
    const PK={};[[0,0],[1,0],[4,0],[0,1],[0,3],[1,3],[0,4],[7,4],[7,5]].forEach(([i,j],k)=>PK[i+","+j]=tile(i,j,"#ff7f7f",1900+k*40));
    const F={};[["A2","i_gretchin",1,0],["A3","i_gretchin",2,0],["B2","i_gretchin",1,1],["D3","i_gretchin",2,3],["A5","i_orko",4,0],["B5","i_orko",4,1],["E7","i_androide",6,4],["D5","i_marine",4,3]].forEach(([id,n,i,j],k)=>{
      const [x,y]=P(i,j),g=el("g",{class:"mv"},b.svg),h=el("g",{},g),cx=x+24,cy=y+24;el("image",{href:`img/rg/${n}.webp`,x:x+4,y:y+4,width:40,height:40},h);go(g,[{opacity:0},{opacity:1}],{delay:700+k*90,duration:RM?0:360});
      F[id]={i,j,kill:p=>{const z=1-.8*p;h.setAttribute("transform",`translate(${cx} ${cy}) rotate(${40*p}) scale(${z}) translate(${-cx} ${-cy})`);op(h,1-p)}}});
    /* casillas que se vuelven visibles al caer cada figura */
    const open=(dead,p)=>{const show=(cells,v)=>cells.forEach(c=>PK[c].setAttribute("opacity",1-v));
      const k=id=>dead[id]===2?1:dead[id]===1?p:0;
      show(["4,0"],k("B5"));show(["0,1"],k("B2"));show(["0,3","1,3","0,4"],k("D3"));show(["7,4","7,5"],k("E7"));
      show(["0,0"],k("B2"));show(["1,0"],Math.max(k("A3"),k("B2")))};
    const marks=[];
    const aim=(id,pts)=>{const {i,j}=F[id],[x,y]=P(i,j),g=G();el("rect",{x:x+2,y:y+2,width:CS-4,height:CS-4,rx:6,fill:"none",stroke:"#ffd84a","stroke-width":3.5},g);const t=el("text",{x:x+36,y:y+17,"text-anchor":"middle",class:"l",fill:"#ffd84a","font-size":19},g);t.textContent=pts;t.style.cssText="paint-order:stroke;stroke:#0b1a12;stroke-width:4px";marks.push(g);return g};
    const reset=()=>{Object.values(F).forEach(o=>o.kill(0));marks.forEach(g=>op(g,0));open({},0)};
    const OPT=[
      ["Orko B5 y después Orko A5",[["B5",2,"2 puntos al Orko de B5 (Armadura 1)"],["A5",2,"2 puntos al Orko de A5, que ahora está en Línea de Visión"]]],
      ["Orko B5 y dos Gretchin",[["B5",2,"2 puntos al Orko de B5"],["A3",1,"1 punto al Gretchin de A3 (Armadura 0)"],["D3",1,"1 punto al Gretchin de D3"]]],
      ["cuatro Gretchin",[["B2",1,"1 punto al Gretchin de B2"],["A3",1,"1 punto al Gretchin de A3"],["D3",1,"1 punto al Gretchin de D3"],["A2",1,"El último punto, al Gretchin de A2, que ahora está en Línea de Visión"]]],
      ["el Androide y un Gretchin",[["E7",3,"3 puntos al Androide (Armadura 2)"],["D3",1,"1 punto a un Gretchin"]]]];
    const steps=[];
    OPT.forEach(([title,shots],n)=>{
      if(only&&only!==n+1)return;
      const dead={};let left=4;
      steps.push({cap:`Opción ${n+1} de 4: ${title} · 4 puntos`,to:()=>{reset();mark(n+1)},ms:250,hold:1500});
      shots.forEach(([id,pts,txt])=>{
        left-=pts;const g=aim(id,pts),before=Object.assign({},dead),cap=`Opción ${n+1} · ${txt} · quedan ${left}`;
        steps.push({cap,to:p=>{Object.keys(before).forEach(k=>before[k]=2);op(g,p)},ms:400,hold:800});
        steps.push({cap,to:p=>{F[id].kill(p);op(g,1-p*p);open(Object.assign({},before,{[id]:1}),p)},ms:900,hold:900});
        dead[id]=2;
      });
      steps[steps.length-1].hold=2400;
    });
    cap.textContent="El Marine tira dos dados de Armas Pesadas y suma 4 puntos";
    run(tok,steps,only?(RM?0:2400):3200);
  }
  nav.onclick=e=>{const x=e.target.closest("button");x&&play(+x.dataset.o)};
  return ()=>play(0);
};
/* 11.1 y 11.2: ejemplos de Acciones Tácticas contados paso a paso (coordenadas en casillas) */
function escena(f,cols=8,rows=6,WL=[[0,3,3,3],[5,3,8,3],[2,5,6,5],[2,5,2,6],[6,5,6,6]]){
  const d=dread(f,cols,rows,WL),{b,P}=d;
  const G=()=>el("g",{class:"mv",opacity:0},b.svg),op=(g,v)=>g.setAttribute("opacity",v);
  const actor=(n,i,j,delay,sz=40)=>{const [x,y]=P(i,j),g=el("g",{class:"mv"},b.svg),h=el("g",{},g),cx=x+24,cy=y+24;el("image",{href:`img/rg/${n}.webp`,x:x+(CS-sz)/2,y:y+(CS-sz)/2,width:sz,height:sz},h);go(g,[{opacity:0},{opacity:1}],{delay,duration:RM?0:360});
    const move=(dx,dy)=>h.setAttribute("transform",`translate(${dx*CS} ${dy*CS})`);
    return {g,
      walk:(path,p)=>{const t=p*(path.length-1),k=Math.min(path.length-2,t|0),q=t-k,[a,c]=path[k],[e,g2]=path[k+1];move(a+(e-a)*q-i,c+(g2-c)*q-j)},
      lunge:(at,to,p)=>{const q=Math.sin(Math.PI*p)*.35;move(at[0]-i+(to[0]-at[0])*q,at[1]-j+(to[1]-at[1])*q)},
      kill:(at,p)=>{const z=1-.8*p,ox=(at[0]-i)*CS,oy=(at[1]-j)*CS;h.setAttribute("transform",`translate(${cx+ox} ${cy+oy}) rotate(${40*p}) scale(${z}) translate(${-cx} ${-cy})`);op(h,1-p)}}};
  const label=(i,j,tx,col="#ffd84a",dy=17,size=18)=>{const [x,y]=P(i,j),g=G(),t=el("text",{x:x+24,y:y+dy,"text-anchor":"middle",class:"l",fill:col,"font-size":size},g);t.textContent=tx;t.style.cssText="paint-order:stroke;stroke:#0b1a12;stroke-width:4px";return g};
  const token=(n,i,j)=>{const [x,y]=P(i,j),g=G();el("rect",{x:x+1,y:y+1,width:CS-2,height:CS-2,fill:"#000"},g);el("image",{href:`img/rg/${n}.webp`,x:x+2,y:y+2,width:44,height:44},g);return g};
  return Object.assign(d,{G,op,actor,label,token});
}
S.vigx=function(f){
  const {b,cap,P,run,G,op,actor,label,token}=escena(f);
  return function play(){
    const tok=run.start();
    const ARC=[[4,3,7],[3,2,7],[2,3,4],[1,4,6],[0,5,7]].map(([j,a,c])=>{const g=G();for(let i=a;i<=c;i++){const [x,y]=P(i,j);el("rect",{x:x+1,y:y+1,width:CS-2,height:CS-2,fill:CY,opacity:.8},g)}return g});
    const T=token("tok_vig_d",2,4);
    const marine=actor("i_marine",1,4,900),orko=actor("i_orko",2,2,1040),andr=actor("i_androide",6,5,1180);
    const die=G();{const [x,y]=P(3,1);[1,25].forEach(dx=>el("image",{href:"img/rg/ic_db.webp",x:x+dx,y:y+16,width:22,height:22},die))}
    const two=label(3,1,"2","#ffd84a",12,22),shot=G();{const [x1,y1]=P(1,4),[x2,y2]=P(3,2);el("line",{x1:x1+24,y1:y1+24,x2:x2+24,y2:y2+24,stroke:"#ff5b3b","stroke-width":4,"stroke-dasharray":"9 7","stroke-linecap":"round"},shot)}
    const AP=[[6,5],[6,4],[5,4],[4,4],[3,4]];
    cap.textContent="El Orko y el Androide no están en Línea de Visión: el Marine no puede dispararles";
    run(tok,[
      {cap:cap.textContent,to:()=>{},ms:100,hold:1200},
      {cap:"Se pone en Vigilancia: coloca el token a su lado, apuntando hacia la derecha",to:p=>op(T,p),ms:600},
      {cap:"Este es su Arco de Disparo. El Marine termina su turno",to:p=>ARC.forEach((g,k)=>op(g,Math.max(0,Math.min(1,p*5-k)))),ms:1500,hold:1400},
      {cap:"Turno Alien: el Orko se mueve y entra en el Arco de Disparo",to:p=>orko.walk([[2,2],[3,2]],p),ms:900,hold:1100},
      {cap:"El Marine decide disparar: el Orko se detiene en esa primera casilla. Obtiene un 2",to:p=>{op(shot,p);op(die,p);op(two,p)},ms:500,hold:1600},
      {cap:"El Orko muere y se retira del tablero",to:p=>{orko.kill([3,2],p);op(shot,1-p);op(die,1-p);op(two,1-p)},ms:1000},
      {cap:"Como ha disparado, se retira el token de Vigilancia",to:p=>{op(T,1-p);ARC.forEach(g=>op(g,1-.65*p))},ms:800,hold:1300},
      {cap:"El Androide se mueve hacia el Marine e invade el Arco de Disparo…",to:p=>andr.walk(AP,p),ms:2000,hold:700},
      {cap:"…pero sin el token el Marine no puede volver a disparar en este turno Alien",to:()=>{},ms:100}
    ],2200);
  }
};
S.guar=function(f){
  const {cap,run,G,op,actor,label,token}=escena(f);
  return function play(){
    const tok=run.start();
    const T=token("tok_gua",4,4);
    const marine=actor("i_marine",4,3,900),o1=actor("i_orko",1,0,1040),o2=actor("i_orko",7,2,1180),o3=actor("i_orko",1,5,1320);
    const W1=[[1,0],[2,0],[3,0],[3,1],[3,2],[3,3]],W2=[[7,2],[6,2],[5,2],[4,2]],W3=[[1,5],[1,4],[2,4],[2,3],[3,3]];
    const a1=label(3,3,"1+1"),m1=label(4,3,"3+1","#8dff8d",46);
    const a2=label(4,2,"1+1"),m2=label(4,3,"0","#ff6b6b",46);
    const a3=label(3,3,"+1"),m3=label(4,3,"+0","#ff6b6b",46);
    const M=[4,3];
    cap.textContent="El Marine tiene tres Orkos cercanos y podría disparar a uno de ellos";
    run(tok,[
      {cap:cap.textContent,to:()=>{},ms:100,hold:1200},
      {cap:"Prefiere ponerse en Guardia: coloca el token a su lado y termina su turno",to:p=>op(T,p),ms:600,hold:1400},
      {cap:"Turno Alien: el primer Orko se mueve adyacente al Marine y le ataca",to:p=>o1.walk(W1,p),ms:2000,hold:500},
      {cap:"Los dos tienen Ímpetu. Orko: 1 + 1. Marine: 3 + 1",to:p=>{o1.lunge([3,3],M,p);op(a1,Math.min(1,p*2));op(m1,Math.min(1,p*2))},ms:900,hold:2200},
      {cap:"El Marine gana, elimina al Orko y mantiene el token de Guardia",to:p=>{o1.kill([3,3],p);op(a1,1-p);op(m1,1-p)},ms:1000,hold:1100},
      {cap:"El segundo Orko se coloca adyacente y ataca",to:p=>o2.walk(W2,p),ms:1500,hold:500},
      {cap:"Orko: 1 + 1. El Marine saca un 0, que anula también su Ímpetu",to:p=>{o2.lunge([4,2],M,p);op(a2,Math.min(1,p*2));op(m2,Math.min(1,p*2))},ms:900,hold:2400},
      {cap:"Pierde el Combate, pero su Armadura (2) evita perder Puntos de Vida. Se retira el token",to:p=>{op(T,1-p);op(a2,1-p);op(m2,1-p)},ms:900,hold:2000},
      {cap:"El tercer Orko se coloca adyacente para atacarle",to:p=>o3.walk(W3,p),ms:1700,hold:500},
      {cap:"El Orko ataca con Ímpetu (+1), pero el Marine ya no tiene Ímpetu",to:p=>{o3.lunge([3,3],M,p);op(a3,Math.min(1,p*2));op(m3,Math.min(1,p*2))},ms:900}
    ],2200);
  }
};
/* 8.9.1, 9.7 y 9.8 */
const tile=(G,P,i,j,col,o=.62)=>{const [x,y]=P(i,j),g=G();el("rect",{x:x+1,y:y+1,width:CS-2,height:CS-2,fill:col,opacity:o},g);return g};
const ring=(G,P,i,j,col="#ffd84a",dash)=>{const [x,y]=P(i,j),g=G(),r=el("rect",{x:x+3,y:y+3,width:CS-6,height:CS-6,rx:6,fill:"none",stroke:col,"stroke-width":3.2},g);dash&&r.setAttribute("stroke-dasharray","7 5");return g};
const ray=(G,P,a,c,col,dash="9 7")=>{const [x1,y1]=P(...a),[x2,y2]=P(...c),g=G();el("line",{x1:x1+24,y1:y1+24,x2:x2+24,y2:y2+24,stroke:col,"stroke-width":4,"stroke-dasharray":dash,"stroke-linecap":"round"},g);return g};
const cl=v=>Math.max(0,Math.min(1,v));
S.plasma=function(f){
  const {b,cap,P,run,G,op,actor,label}=escena(f,7,4,[]);
  return function play(){
    const tok=run.start();
    const line=[1,2,3,4,5,6].map(i=>tile(G,P,i,3,"#ff8a1f"));
    const dirs=[ray(G,P,[0,3],[2,3],"#ff8a1f"),ray(G,P,[0,3],[0,1],"#ff8a1f"),ray(G,P,[0,3],[2,1],"#ff8a1f")];
    actor("i_marine",0,3,700);actor("i_gretchin",4,1,840);actor("i_gretchin",2,2,980);actor("i_androide",3,3,1120);actor("i_orko",5,3,1260);
    const dice=G();{const [x,y]=P(0,2);[1,25].forEach(dx=>el("image",{href:"img/rg/ic_dr.webp",x:x+dx,y:y+22,width:22,height:22},dice))}
    const four=label(0,2,"4","#ffd84a",17,22),a=label(3,3,"4"),o=label(5,3,"4"),n=label(2,2,"4");
    const aim=ray(G,P,[0,3],[2,2],"#ff5b3b"),beyond=ray(G,P,[2,2],[4,1],"#9fb3aa","3 8"),t=ring(G,P,2,2),safe=ring(G,P,4,1,"#8dff8d",1);
    cap.textContent="El Cañón de Plasma puede disparar en horizontal, vertical o diagonal";
    run(tok,[
      {cap:cap.textContent,to:p=>dirs.forEach(g=>op(g,p)),ms:500,hold:1600},
      {cap:"El Legionario dispara hacia la derecha y saca 4 puntos",to:p=>{dirs.slice(1).forEach(g=>op(g,1-p));op(dirs[0],1-p);op(dice,p);op(four,p)},ms:700,hold:1400},
      {cap:"La línea de fuego recorre toda la fila",to:p=>line.forEach((g,k)=>op(g,cl(p*6-k))),ms:1200,hold:700},
      {cap:"El Androide es impactado con 4 puntos",to:p=>op(a,p),ms:400,hold:1400},
      {cap:"El Orko también recibe 4 puntos, sea o no eliminado el Androide",to:p=>op(o,p),ms:400,hold:2400},
      {cap:"Otra opción: disparar al Gretchin más cercano, aunque no esté en línea recta",to:p=>{line.forEach(g=>op(g,1-p));op(a,1-p);op(o,1-p);op(aim,p);op(t,p);op(n,p)},ms:900,hold:2000},
      {cap:"Solo le afecta a él: no hay línea de fuego y el Gretchin más alejado no sufre daño",to:p=>{op(beyond,p);op(safe,p)},ms:600}
    ],2200);
  }
};
S.mult=function(f){
  const {b,cap,P,run,G,op,actor,label}=escena(f,3,3,[]);
  return function play(){
    const tok=run.start();
    const Y=[[0,1],[2,1],[1,2]],cells=Y.map(([i,j])=>tile(G,P,i,j,"#f3e3a0",.85));
    const marine=actor("i_marine",1,1,700);Y.forEach(([i,j],k)=>actor("i_orko",i,j,850+k*150));
    cells.forEach(g=>go(g,[{opacity:0},{opacity:1}],{delay:1500,duration:RM?0:380,fill:"backwards"}));cells.forEach(g=>op(g,1));
    const plus=Y.map(([i,j])=>label(i,j,"+1")),t=ring(G,P,2,1,"#ff3b30"),m1=label(1,1,"1","#8dff8d",46,22),o0=label(2,1,"0","#ff6b6b",17,22);
    cap.textContent="El Marine está rodeado por tres Orkos";
    run(tok,[
      {cap:cap.textContent,to:()=>{},ms:100,hold:1400},
      {cap:"Con más de un enemigo adyacente, los Orkos tienen Ímpetu (+1)",to:p=>plus.forEach(g=>op(g,p)),ms:500,hold:1800},
      {cap:"Turno del Marine: ataca a un Orko. Como no se ha movido, no tiene Ímpetu",to:p=>{op(t,p);marine.lunge([1,1],[2,1],p)},ms:900,hold:1400},
      {cap:"El Marine saca un 1",to:p=>op(m1,p),ms:400,hold:1400},
      {cap:"El Orko saca un 0: su +1 del Ímpetu se anula",to:p=>{op(plus[1],1-p);op(o0,p)},ms:500,hold:1800},
      {cap:"El Marine gana el Combate, pero no supera la Armadura del Orko",to:()=>{},ms:100,hold:2200},
      {cap:"Después puede moverse para no seguir rodeado",to:p=>{[t,m1,o0,plus[0],plus[2]].forEach(g=>op(g,1-cl(p*3)));cells.forEach(g=>op(g,1-p));marine.walk([[1,1],[1,0]],p)},ms:1100}
    ],2000);
  }
};
S.diag2=function(f){
  const {b,cap,P,run,G,op,actor,label}=escena(f,3,3,[]);
  return function play(){
    const tok=run.start();
    const reach=[[0,0],[2,0],[0,2],[2,2]].map(([i,j])=>tile(G,P,i,j,"#f3e3a0",.85));
    const orto=[[1,0],[0,1]].map(([i,j])=>ring(G,P,i,j,"#cfd6d4",1));
    const andr=actor("i_androide",0,0,840),marine=actor("i_marine",2,1,700);
    const m=label(1,1,"1+1","#8dff8d",46),a=label(0,0,"5","#ff6b6b",17,22),hp=label(1,1,"−3","#ff6b6b",15),ok=label(1,1,"−0","#8dff8d",15,20);
    cap.textContent="Un Comandante con un arma con Alcance y un Androide sin Alcance";
    run(tok,[
      {cap:cap.textContent,to:()=>{},ms:100,hold:1400},
      {cap:"1. El Comandante se mueve a una casilla en diagonal con el Androide",to:p=>marine.walk([[2,1],[1,1]],p),ms:900,hold:600},
      {cap:"Gracias a su Alcance puede atacarle desde ahí",to:p=>{reach.forEach(g=>op(g,p));marine.lunge([1,1],[0,0],p)},ms:900,hold:1000},
      {cap:"2. Saca un 1 y suma 1 por Ímpetu, porque se ha movido",to:p=>op(m,p),ms:400,hold:1800},
      {cap:"3. El Androide saca un 5: el Comandante pierde el Combate",to:p=>{op(a,p);andr.lunge([0,0],[1,1],p)},ms:900,hold:1400},
      {cap:"4. Con 5 menos su Armadura (2), debería perder 3 Puntos de Vida",to:p=>op(hp,p),ms:400,hold:2000},
      {cap:"Pero el Androide no tiene Alcance y el Comandante no está en sus casillas ortogonales",to:p=>orto.forEach(g=>op(g,p)),ms:500,hold:2400},
      {cap:"5. El Comandante, aun perdiendo, no pierde ningún Punto de Vida",to:p=>{op(hp,1-p);op(ok,p)},ms:500}
    ],2000);
  }
};
/* 3.3.1: los tres disparos del Proyector Prismático, uno tras otro */
S.el_prisma=function(f){
  const {b,cap,P,run,G,op,actor}=escena(f,5,4,[[3,1,5,1],[3,2,3,4]]);
  return function play(){
    const tok=run.start(),ELD=[0,3];
    const pink=tile(G,P,1,0,"#ff9ecb",.9);
    const yel=[[2,1],[3,1],[2,2],[3,2]].map(([i,j])=>tile(G,P,i,j,"#ffd21f",.85));
    const cyan=[[2,0],[3,0],[1,1],[1,2]].map(([i,j])=>tile(G,P,i,j,"#8ff0ff",.8));
    actor("i_androide",1,0,700);actor("i_orko",3,1,820);actor("i_orko",2,2,940);actor("i_gretchin",3,2,1060);actor("i_eldar",0,3,1180);
    const dice=n=>{const g=G();for(let k=0;k<n;k++){const [x,y]=P(1+k,3);el("image",{href:`img/rg/${k?"ic_db":"ic_dr"}.webp`,x:x+8,y:y+9,width:32,height:32},g)}return g};
    const DA=dice(4),DB=dice(3),DC=dice(2);
    const RA=ray(G,P,ELD,[1,0],"#ff3b30"),RB=[ray(G,P,ELD,[2,2],"#ff3b30"),ray(G,P,ELD,[3,1],"#ff3b30")],tA=ring(G,P,1,0,"#ff3b30");
    /* la línea hacia el Gretchin se corta en la pared */
    const cut=G();{const [x1,y1]=P(0,3),[wx,wy]=P(3,2),ex=wx,ey=wy+32;el("line",{x1:x1+24,y1:y1+24,x2:ex,y2:ey,stroke:"#fff","stroke-width":4,"stroke-dasharray":"7 6","stroke-linecap":"round"},cut);el("circle",{cx:ex,cy:ey,r:7,fill:"#ff3b30",stroke:"#fff","stroke-width":2},cut)}
    const gr=ring(G,P,3,2,"#fff",1);
    const all=(a,v)=>a.forEach(g=>op(g,v));
    cap.textContent="El Eldar puede elegir entre tres tipos de disparo";
    run(tok,[
      {cap:cap.textContent,to:()=>{},ms:100,hold:1200},
      {cap:"Disparo A: el más potente, contra el Androide, la amenaza más peligrosa (1 dado Rojo y 3 Blancos)",to:p=>{op(pink,p);op(RA,p);op(tA,p);op(DA,p)},ms:700,hold:3200},
      {cap:"Disparo B: un área de 2x2 que afecta a los dos Orkos a la vez (1 dado Rojo y 2 Blancos)",to:p=>{op(pink,1-p);op(RA,1-p);op(tA,1-p);op(DA,1-p);all(yel,p);all(RB,p);op(DB,p)},ms:900,hold:3400},
      {cap:"Disparo C: un área de 3x3 para atacar al máximo de enemigos, pero más débil (1 dado Rojo y 1 Blanco)",to:p=>{op(pink,p);op(tA,p);op(RA,p);all(cyan,p);op(DB,1-p);op(DC,p)},ms:900,hold:3600},
      {cap:"El Gretchin está dentro del área, pero la pared corta la Línea de Visión: ningún disparo le alcanza",to:p=>{op(RA,1-p);all(RB,1-p);op(tA,1-p);op(DC,1-p);op(cut,p);op(gr,p)},ms:700}
    ],2200);
  }
};
S.el_blaster=mkS({seq:"figuras",cols:5,rows:4,walls:[[0,1,3,1]],fills:[[2,1,"#ff8a1f",.85],[3,0,"#ffd84a",.75],[1,1,"#ffd84a",.75],[3,1,"#ffd84a",.75],[1,2,"#ffd84a",.75],[2,2,"#ffd84a",.75],[3,2,"#ffd84a",.75]],txt:[[2,1,"3","#fff",26],...[[3,0],[1,1],[3,1],[1,2],[2,2],[3,2]].map(([i,j])=>[i,j,"2","#3a2a00",26]),[1,0,"✕","#ff5b5b",34],[2,0,"✕","#ff5b5b",34]]});
/* Libro Objetivo Dreadnought */
const DK="#14200f",XX=(i,j)=>[i,j,"✕","#ff2b2b",34];
/* 2.1.1 y 2.2.1: ejemplos contados paso a paso */
const die=(G,P,i,j)=>{const [x,y]=P(i,j),g=G();el("image",{href:"img/rg/ic_dr.webp",x:x+8,y:y+9,width:32,height:32},g);return g};
S.dn_laser=function(f){
  const {cap,P,run,G,op,actor,label}=escena(f,7,4,[[2,0,2,2],[2,2,4,2],[6,2,7,2]]);
  return function play(){
    const tok=run.start();
    const pink=[[5,0],[6,0],[5,1]].map(([i,j])=>tile(G,P,i,j,"#ff5cf0",.85)),cyan=tile(G,P,6,1,"#6fffe0",.85);
    const orange=[[0,2],[1,2],[0,3],[1,3]].map(([i,j])=>tile(G,P,i,j,"#ff7a00",.9));
    const O=[[5,0],[6,0],[5,1],[6,1]].map(([i,j],k)=>actor("i_orko",i,j,700+k*100));
    const A=[[1,2],[0,3]].map(([i,j],k)=>actor("i_androide",i,j,1100+k*100));actor("i_marine",5,3,1300);
    const D=[2,3,4].map(i=>die(G,P,i,3));
    const two=label(2,3,"2","#ffd84a",2,22),three=label(3,3,"3","#ffd84a",2,22);{const t=three.querySelector("text");t.setAttribute("x",+t.getAttribute("x")+24)}
    const hit2=[[5,0],[6,0],[5,1]].map(([i,j])=>label(i,j,"2")),hit3=[[1,2],[0,3]].map(([i,j])=>label(i,j,"3"));
    /* la línea hacia la casilla cian se corta en el muro */
    const cut=G();{const [x1,y1]=P(5,3),[wx,wy]=P(6,2),ex=wx+12,ey=wy;el("line",{x1:x1+24,y1:y1+24,x2:ex,y2:ey,stroke:"#fff","stroke-width":4,"stroke-dasharray":"7 6","stroke-linecap":"round"},cut);el("circle",{cx:ex,cy:ey,r:7,fill:"#ff3b30",stroke:"#fff","stroke-width":2},cut)}
    const safe=ring(G,P,6,1,"#fff",1),all=(a,v)=>a.forEach(g=>op(g,v));
    cap.textContent="El Marine decide usar los 3 dados Rojos en este turno";
    run(tok,[
      {cap:"El Marine decide usar los 3 dados Rojos: no podrá disparar en su siguiente turno",to:p=>all(D,p),ms:600,hold:2000},
      {cap:"Primer disparo, con un dado, al área rosa y cian",to:p=>{all(pink,p);op(cyan,p);op(D[1],1-.75*p);op(D[2],1-.75*p)},ms:800,hold:1200},
      {cap:"Saca un 2 y lo aplica contra cada Orko del área",to:p=>{op(two,p);all(hit2,p)},ms:500,hold:1800},
      {cap:"Un muro corta la Línea de Visión a la casilla cian: ese Orko no sufre daño",to:p=>{op(cut,p);op(safe,p)},ms:600,hold:2400},
      {cap:"Elimina a los tres Orkos de las casillas rosas",to:p=>{O[0].kill([5,0],p);O[1].kill([6,0],p);O[2].kill([5,1],p);all(hit2,1-p);op(cut,1-p)},ms:1100,hold:1400},
      {cap:"Combina los otros dos dados en un solo disparo al área naranja",to:p=>{all(orange,p);op(two,1-p);op(D[0],1-.75*p);op(D[1],.25+.75*p);op(D[2],.25+.75*p)},ms:800,hold:1200},
      {cap:"Obtiene un total de 3 puntos",to:p=>{op(three,p);all(hit3,p)},ms:500,hold:1800},
      {cap:"Elimina a los dos Androides",to:p=>{A[0].kill([1,2],p);A[1].kill([0,3],p);all(hit3,1-p)},ms:1100}
    ],2200);
  }
};
S.dn_fus=function(f){
  const {cap,P,run,G,op,actor,label}=escena(f,7,3,[[2,0,2,1],[2,1,4,1],[6,1,7,1]]);
  return function play(){
    const tok=run.start();
    const line=[1,2,3,4,5,6].map(i=>tile(G,P,i,2,"#ff7a00",.85));
    actor("i_marine",0,2,700);const gre=actor("i_gretchin",2,2,850),and=actor("i_androide",4,2,1000);actor("i_orko",5,2,1150);
    const D=[2,3,4].map(i=>die(G,P,i,1));
    const total=[5,4,1,0].map(n=>label(5,1,"= "+n,"#ffd84a",33,24));
    const h1=label(2,2,"−1"),h3=label(4,2,"−3"),h0=label(5,2,"1");
    const swap=(a,c,p)=>{op(total[a],p<.5?1-2*p:0);op(total[c],p<.5?0:2*p-1)},all=(a,v)=>a.forEach(g=>op(g,v));
    cap.textContent="El Marine dispara a lo largo de un pasillo con tres miniaturas en la línea de fuego";
    run(tok,[
      {cap:cap.textContent,to:p=>line.forEach((g,k)=>op(g,cl(p*6-k))),ms:1100,hold:1400},
      {cap:"Tira tres dados Rojos y obtiene un total de 5",to:p=>{all(D,p);op(total[0],p)},ms:600,hold:1800},
      {cap:"El Gretchin es el primero: para matarlo se gasta 1 punto (Armadura 0, 1 Punto de Vida)",to:p=>{op(h1,p);swap(0,1,p)},ms:800,hold:1800},
      {cap:"El Gretchin cae y quedan 4 puntos",to:p=>{gre.kill([2,2],p);op(h1,1-p)},ms:900,hold:900},
      {cap:"El Androide se elimina gastando 3 puntos (Armadura 2, 1 Punto de Vida)",to:p=>{op(h3,p);swap(1,2,p)},ms:800,hold:1800},
      {cap:"El Androide cae y queda 1 punto",to:p=>{and.kill([4,2],p);op(h3,1-p)},ms:900,hold:900},
      {cap:"El Orko, con Armadura 1, sobrevive a ese punto y no quedan sobrantes",to:p=>{op(h0,p);swap(2,3,p)},ms:800}
    ],2200);
  }
};
S.dn_conv=mkS({seq:"onda",cols:10,rows:5,walls:[[4,0,4,1],[4,1,9,1],[9,0,9,3],[4,3,7,3],[4,3,4,5],[7,3,7,5]],fills:[...[1,2,3,4,5,6].map(i=>[i,2,"#ffe51a",.85]),[8,2,"#b56cff",.95],...[[7,1],[8,1],[7,2],[7,3],[8,3],[9,3]].map(([i,j])=>[i,j,"#ff6b6b",.9])],icons:[["i_marine",0,2]],txt:[...["0","0","1","2","3","4"].map((v,k)=>[k+1,2,v,DK,26]),[8,2,"6","#fff",26],...[[7,1],[8,1],[7,2],[7,3],[8,3],[9,3]].map(([i,j])=>[i,j,"5",DK,26])]});
S.dn_tar=mkS({cols:3,rows:5,fills:[[1,2,"#8dff8d",.85]],tar:[[1,1,0]],icons:[["i_marine",1,3]],tri:[["up",1.5,1,"#4a78d8"]]});
/* 3.2.1: la Tarántula con su Artillero recorre el ejemplo del libro, punto a punto */
S.dn_mov=function(f){
  const b=board(9,6,CS,8,8,null,null,8),stage=f.querySelector(".stage");stage.appendChild(b.svg);
  const cap=document.createElement("p");cap.className="mvcap";cap.setAttribute("aria-live","polite");stage.appendChild(cap);
  /* mid = casilla central (eje); ang = encaramiento; num = casilla que alcanza la parte frontal */
  const K=[{mid:[5,2],ang:-90,t:"Posición inicial · 6 Puntos de Movimiento"},
    {mid:[4,2],ang:-90,num:1,t:"Punto 1 de 6 · hacia la izquierda, a la casilla 1"},
    {mid:[3,3],ang:-90,num:2,t:"Punto 2 de 6 · en diagonal, a la casilla 2"},
    {mid:[2,3],ang:-90,num:3,t:"Punto 3 de 6 · hacia la izquierda, a la casilla 3"},
    {mid:[1,3],ang:-90,num:4,t:"Punto 4 de 6 · hacia la izquierda, a la casilla 4"},
    {mid:[1,3],ang:-180,num:5,t:"Punto 5 de 6 · rota sobre su eje: la parte frontal queda en la 5"},
    {mid:[1,4],ang:-180,num:6,t:"Punto 6 de 6 · baja a la casilla 6 y el Artillero queda en la 3"}];
  const NUM=[[3,2],[2,3],[1,3],[0,3],[1,4],[1,5]],C=([i,j])=>{const [x,y]=b.P(i,j);return [x+CS/2,y+CS/2]};
  let tok=0;
  return function play(){
    const my=++tok;
    b.svg.querySelectorAll("g.tar,g.ghost,g.bd,rect.gl,line.w").forEach(e=>e.remove());stagger(b,0);
    const walls=[[0,0,0,6],[9,0,9,6],[2,0,2,2],[2,2,9,2],[2,4,9,4],[2,4,2,6]];
    walls.forEach(([x1,y1,x2,y2],k)=>{const l=wall(b,...b.P(x1,y1),...b.P(x2,y2));l.setAttribute("class","w");drawWall(l,300+k*100)});
    const cell=(i,j,col)=>{const [x,y]=b.P(i,j);return el("rect",{x:x+1,y:y+1,width:CS-2,height:CS-2,fill:col,opacity:0,class:"gl"},b.svg)};
    const axis=cell(1,3,"#8dff8d"),end=[cell(1,4,"#b9b9b9"),cell(1,5,"#b9b9b9")];
    /* silueta de la posición inicial */
    const gh=el("g",{class:"ghost",opacity:0},b.svg),[gx,gy]=b.P(4,2);
    el("rect",{x:gx+3,y:gy+3,width:CS*3-6,height:CS-6,rx:7,fill:"none",stroke:"#8fb8ff","stroke-width":2,"stroke-dasharray":"6 5"},gh);
    const unit=el("g",{class:"tar"},b.svg),w=CS-10,h=CS*2-6;
    el("image",{href:"img/rg/i_tarantula.webp",x:-w/2,y:-CS/2-h/2,width:w,height:h,preserveAspectRatio:"xMidYMid meet"},unit);
    const art=el("image",{href:"img/rg/i_marine.webp",x:-20,y:CS-20,width:40,height:40},unit);
    const put=(x,y,a)=>{unit.setAttribute("transform",`translate(${x} ${y}) rotate(${a})`);art.setAttribute("transform",`rotate(${-a} 0 ${CS})`)};
    const badges=NUM.map(([i,j],k)=>{const [x,y]=b.P(i,j),g=el("g",{class:"bd"},b.svg);const c=el("circle",{cx:x+12,cy:y+12,r:10,fill:"#0b1a12",stroke:"#ecd9a0","stroke-width":1.5},g);const t=el("text",{x:x+12,y:y+17,"text-anchor":"middle","font-size":14,"font-weight":700,fill:"#fff"},g);t.textContent=k+1;return {c,t}});
    const mark=n=>{const d=badges[n-1];d.c.setAttribute("fill","#8dff8d");d.t.setAttribute("fill","#0b1a12")};
    const arrive=k=>{const s=K[k];cap.textContent=s.t;if(s.num)mark(s.num);if(k===4)go(axis,[{opacity:0},{opacity:.6}],{duration:RM?0:360});if(k===6)end.forEach(r=>go(r,[{opacity:0},{opacity:.55}],{duration:RM?0:400}))};
    const last=K[K.length-1];
    if(RM){put(...C(last.mid),last.ang);gh.setAttribute("opacity",1);K.forEach((_,k)=>arrive(k));return}
    put(...C(K[0].mid),K[0].ang);go(unit,[{opacity:0},{opacity:1}],{delay:900,duration:400});arrive(0);
    const WAIT=2300,MOVE=750,HOLD=650;let k=1,t0=null;
    const step=now=>{
      if(my!==tok)return;
      if(t0===null)t0=now+WAIT;
      const d=now-t0;
      if(d>=0){
        if(k===1)gh.setAttribute("opacity",1);
        const A=K[k-1],Z=K[k],p=Math.min(1,d/MOVE),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,a=C(A.mid),z=C(Z.mid);
        cap.textContent=Z.t;put(a[0]+(z[0]-a[0])*e,a[1]+(z[1]-a[1])*e,A.ang+(Z.ang-A.ang)*e);
        if(d>=MOVE+HOLD){arrive(k);k++;t0=now;if(k>=K.length)return}else if(p===1)arrive(k);
      }
      requestAnimationFrame(step)};
    requestAnimationFrame(step);
  }};
S.dn_arc=mkS({seq:"filas",cols:8,rows:6,walls:[[0,2,1,2],[4,0,4,2],[3,2,4,2],[6,0,6,2],[6,2,8,2],[0,4,3,4],[5,4,8,4]],fills:[...row(0,0,7,CY,.75),...row(1,1,7,CY,.75),...row(2,2,6,CY,.75),...row(3,3,5,CY,.75)],tar:[[4,3,0]],icons:[["i_marine",4,5]],txt:[XX(3,0),XX(3,1),XX(6,0),XX(7,0),XX(6,1),XX(7,1),XX(6,2),XX(5,3)]});
const LEGS={
cont:LEG(imgsw("i_marine")+`<span>Marine</span></li>`,li("background:rgba(110,230,154,.45)","Casillas donde el Marine puede usar una Granada de Contacto.")),
arroj:LEG(imgsw("i_marine")+`<span>Marine</span></li>`,imgsw("i_androide")+`<span>Androide</span></li>`,li("background:#8ff08f","Trayectoria de la Granada Arrojadiza.")),
reac:LEG(imgsw("i_orko")+`<span>Orko</span></li>`,imgsw("i_gretchin")+`<span>Gretchin</span></li>`,li("background:#ff8a1f","Casilla objetivo de la granada."),li("background:#ffd84a","Casilla en el Área de Efecto de la granada.")),
vig:LEG(imgsw("i_marine")+`<span>Marine</span></li>`,imgsw("tok_vig")+`<span>Token de Vigilancia.</span></li>`,li("background:#7ff3ff","Casillas dentro del Arco de Disparo.")),
vigx:LEG(imgsw("i_marine")+`<span>Marine</span></li>`,imgsw("i_orko")+`<span>Orko</span></li>`,imgsw("i_androide")+`<span>Androide</span></li>`,imgsw("tok_vig")+`<span>Token de Vigilancia.</span></li>`,li("background:none;border-top:4px solid #ecd9a0;height:0;margin-top:9px","Pared"),li("background:#7ff3ff","Casillas dentro del Arco de Disparo del Marine.")),
guar:LEG(imgsw("i_marine")+`<span>Marine</span></li>`,imgsw("i_orko")+`<span>Orko</span></li>`,li("background:none;border-top:4px solid #ecd9a0;height:0;margin-top:9px","Pared"),imgsw("tok_gua")+`<span>Token Guardia.</span></li>`),
arco:LEG(li("background:#9a9a9a","Posición del Dreadnought."),li("background:#9a9a9a;clip-path:polygon(50% 18%,92% 82%,8% 82%);outline:0","Encaramiento del Dreadnought."),li("background:#7ff3ff","Casillas dentro del Arco de Disparo del Dreadnought.")),
mov:LEG(li("background:#9a9a9a","Posición inicial del Dreadnought."),li("background:#9a9a9a;clip-path:polygon(50% 18%,92% 82%,8% 82%)","Encaramiento inicial del Dreadnought."),li("background:#2bd62b","Posición final del Dreadnought."),li("background:#2bd62b;clip-path:polygon(18% 50%,82% 8%,82% 92%)","Encaramiento final del Dreadnought.")),
ove:LEG(li("background:#9a9a9a","Posición inicial del Dreadnought."),li("background:#2bd62b","Posición final del Dreadnought."),imgsw("i_marine")+`<span>Marine</span></li>`,imgsw("i_marine_r")+`<span>Marine</span></li>`,imgsw("i_androide")+`<span>Androide</span></li>`),

plasma:LEG(imgsw("i_marine")+`<span>Marine</span></li>`,imgsw("i_orko")+`<span>Orko</span></li>`,imgsw("i_gretchin")+`<span>Gretchin</span></li>`,imgsw("i_androide")+`<span>Androide</span></li>`,li("background:rgba(255,138,31,.7)","Casillas afectadas por el disparo de plasma.")),
lanza:LEG(li("background:none;border-top:4px solid #ecd9a0;height:0;margin-top:9px","Pared"),li("background:rgba(255,138,31,.8)","Casilla objetivo del disparo."),li("background:rgba(255,216,74,.75)","Casilla en el Área de Efecto del Disparo."),["✕","Casilla fuera del Área de Efecto del Disparo debido a la pared.","#ff6b6b"]),
los:LEG(imgsw("i_gretchin")+`<span>Gretchin</span></li>`,imgsw("i_orko")+`<span>Orko</span></li>`,imgsw("i_androide")+`<span>Androide</span></li>`,imgsw("i_marine")+`<span>Marine</span></li>`,li("background:none;border-top:4px solid #ecd9a0;height:0;margin-top:9px","Pared"),li("background:#8a8f90","Casillas que el Marine NO puede ver debido a los muros."),li("background:rgba(255,255,255,.06);border:1px solid rgba(110,230,190,.55)","Casillas a las que el Marine podría trazar Línea de Visión."),li("background:#ff7f7f","Casillas a las que el Marine NO puede trazar Línea de Visión debido a figuras.")),
ent:LEG(imgsw("p23_5747")+`<span>Ficha Entrada de Refuerzos</span></li>`,imgsw("p22_5733")+`<span>Blip de Refuerzo boca abajo</span></li>`,["R","Casilla «R» de entrada de Refuerzos. Los Marines no pueden terminar su movimiento aquí","#6ee69a"],li("background:none;border-top:4px solid #ecd9a0;height:0;margin-top:9px","Pared o borde del tablero"),li("background:#6f5fa8","Zona fuera del tablero")),
nodisp:LEG(imgsw("i_marine")+`<span>Marine</span></li>`,li("background:transparent;border:0;width:0;min-width:0;margin:0","<b style=\"color:#ff3b3b\">\u2715</b>&nbsp; Casillas NO permitidas para disparar.")),
cac:LEG(imgsw("i_marine")+`<span>Marine</span></li>`,li("background:rgba(110,230,154,.45)","Casillas donde el Marine puede atacar cuerpo a cuerpo.")),
mult:LEG(imgsw("i_marine")+`<span>Marine</span></li>`,imgsw("i_orko")+`<span>Orko</span></li>`,li("background:rgba(243,227,160,.85)","Casillas ocupadas por Orkos adyacentes al Marine.")),
diag2:LEG(imgsw("i_marine")+`<span>Marine</span></li>`,imgsw("i_androide")+`<span>Androide</span></li>`,li("background:rgba(243,227,160,.85)","Casillas donde el Marine tiene alcance.")),
diag:LEG(imgsw("i_marine")+`<span>Marine</span></li>`+li("background:none;border-top:4px solid #ecd9a0;height:0;margin-top:9px","Pared")+li("background:rgba(110,230,154,.45)","Camino más corto del Marine a X")),
adj:LEG(imgsw("i_marine")+`<span>Marine</span></li>`+li("background:rgba(110,230,154,.45)","Casillas adyacentes ortogonales del Marine.")),
door:LEG(["A","Casillas frontales de la puerta","#6ee69a"],["B","Casillas traseras de la puerta","#6ee69a"],["C","Casillas junto a las paredes: no se atraviesa desde ellas","#ff6b6b"])};
const ALT={nodisp:"Esquema animado: el Marine no puede disparar a las cuatro casillas ortogonales adyacentes, marcadas con una X.",cont:"Esquema animado: casillas ortogonales donde el Marine puede usar una Granada de Contacto.",arroj:"Esquema animado de la trayectoria de una Granada Arrojadiza con rebote.",reac:"Esquema animado de la reacción a una Granada Arrojadiza: el Orko se mueve a la casilla A, dentro del Área de Efecto, y el Gretchin a la casilla B, fuera de ella.",vig:"Esquema animado del Arco de Disparo de un Marine en Vigilancia.",vigx:"Animación del ejemplo de Vigilancia: el Marine dispara al Orko que entra en su Arco de Disparo, retira el token y ya no puede disparar al Androide.",guar:"Animación del ejemplo de Guardia: el Marine gana al primer Orko, pierde el token ante el segundo y el tercero le ataca sin que el Marine tenga Ímpetu.",arco:"Esquema animado del Arco de Disparo del Dreadnought.",mov:"Esquema animado del movimiento del Dreadnought.",ove:"Esquema animado del Dreadnought pasando por encima de otras figuras.",plasma:"Animación del ejemplo del Cañón de Plasma: la línea de fuego hacia la derecha afecta al Androide y al Orko; disparando al Gretchin cercano solo le afecta a él.",lanza:"Esquema animado del Lanzamisiles: casilla objetivo con 5 puntos, casillas adyacentes con 3 y casillas protegidas por una pared.",los:"Esquema animado de Línea de Visión de un Marine: casillas visibles, ocultas por muros y bloqueadas por figuras.",ent:"Esquema animado de las casillas de entrada de Refuerzos junto al borde del tablero.",cac:"Esquema animado: casillas ortogonales donde el Marine puede atacar cuerpo a cuerpo.",mult:"Animación del ejemplo: un Marine rodeado por tres Orkos ataca a uno, gana el Combate sin superar su Armadura y después se aparta.",diag2:"Animación del ejemplo: un Comandante con Alcance ataca en diagonal a un Androide, pierde el Combate y no pierde Puntos de Vida.",diag:"Esquema animado del movimiento en diagonal: el Marine rodea las paredes por C2, C3 y B4 hasta la casilla X.",adj:"Esquema animado: casillas adyacentes ortogonales del Marine; las diagonales no cuentan.",door:"Esquema animado de una puerta: se atraviesa de las casillas A a las B; no desde las C."};
const PARED=li("background:none;border-top:4px solid #ecd9a0;height:0;margin-top:9px","Pared");
const fig=(n,t)=>imgsw(n)+`<span>${t}</span></li>`;
LEGS.el_canon=LEG(fig("i_eldar","Eldar"),fig("i_gretchin","Gretchin"),fig("i_androide","Androide"),li("background:#ff5cf0","Objetivo de disparo de la figura Eldar."),PARED);
LEGS.el_prisma=LEG(fig("i_eldar","Eldar"),fig("i_gretchin","Gretchin"),fig("i_orko","Orko"),fig("i_androide","Androide"),li("background:#ff9ecb","Área de Efecto del Disparo A"),li("background:#ffd21f","Área de Efecto del Disparo B"),li("background:linear-gradient(90deg,#8ff0ff 34%,#ffd21f 34% 67%,#ff9ecb 67%)","Área de Efecto del Disparo C"),PARED);
LEGS.el_blaster=LEG(PARED,li("background:#ff8a1f","Casilla objetivo del disparo."),li("background:#ffd84a","Casilla en el Área de Efecto del Disparo."),["✕","Casilla fuera del Área de Efecto del Disparo debido a la pared","#ff6b6b"]);
LEGS.asalto=LEGS.los;ALT.asalto="Animación del ejemplo del Cañón de Asalto: cuatro formas de repartir los 4 puntos entre los enemigos en Línea de Visión.";
Object.assign(ALT,{el_canon:"Animación del ejemplo del Cañón Shuriken: el Eldar elimina un Gretchin, se desplaza, elimina al Androide y falla su tercer disparo contra el otro Gretchin.",el_prisma:"Animación del ejemplo del Proyector Prismático: disparo A contra el Androide, disparo B contra los dos Orkos y disparo C en un área de 3x3; la pared impide alcanzar al Gretchin.",el_blaster:"Esquema animado del Área de Efecto del Lanzador Blaster: 3 puntos en el objetivo y 2 alrededor; la pared protege dos casillas."});
const TAR=fig("i_tarantula","Tarántula"),ART=fig("i_marine","Artillero"),EJE=li("background:#8dff8d","Eje de rotación de la Tarántula.");
LEGS.dn_laser=LEG(fig("i_marine","Marine"),fig("i_orko","Orko"),fig("i_androide","Androide"),PARED,li("background:#ff5cf0","Casillas dentro del Área del disparo 1"),li("background:#6fffe0","Casilla dentro del Área del disparo 1 pero fuera de alcance"),li("background:#ff7a00","Casillas dentro del Área del disparo 2"));
LEGS.dn_fus=LEG(fig("i_gretchin","Gretchin"),fig("i_orko","Orko"),fig("i_androide","Androide"),fig("i_marine","Marine"),li("background:#ff7a00","Casillas dentro del Área del disparo"));
LEGS.dn_conv=LEG(fig("i_marine","Marine"),li("background:#b56cff","Casilla del impacto del disparo."),li("background:#ff6b6b","Casillas adyacentes al impacto."),li("background:#ffe51a","Casillas de la línea de disparo."),PARED);
LEGS.dn_tar=LEG(TAR,ART,EJE,li(`background:url(&quot;data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 30 30%27%3E%3Cpolygon points=%2715,7 28,23 2,23%27 fill=%27%234a78d8%27 stroke=%27%23ff3b30%27 stroke-width=%272.5%27/%3E%3C/svg%3E&quot;) center/contain no-repeat`,"Encaramiento de la Tarántula."));
LEGS.dn_mov=LEG(TAR,ART,li("background:transparent;border:2px dashed #8fb8ff","Posición inicial."),EJE,li("background:#b9b9b9","Posición final de la Tarántula."),PARED);
LEGS.dn_arc=LEG(TAR,ART,li("background:#7ff3ff","Arco de Disparo de la Tarántula."),["✕","El Artillero no puede trazar Línea de Visión a esta casilla.","#ff6b6b"],PARED);
Object.assign(ALT,{dn_laser:"Animación del ejemplo del Cañón Láser: el primer disparo elimina a tres Orkos y un muro protege al cuarto; el segundo elimina a los dos Androides.",dn_fus:"Animación del ejemplo del Cañón de Fusión: los 5 puntos eliminan al Gretchin y al Androide, y el Orko sobrevive.",dn_conv:"Esquema animado del ejemplo del Cañón de Conversión con los valores de ataque por casilla.",dn_tar:"Esquema animado de la Tarántula con su Artillero, eje de rotación y encaramiento.",dn_mov:"Animación del ejemplo: la Tarántula y su Artillero parten de la posición inicial, avanzan por las casillas 1 a 4, rotan sobre su eje (casilla 5) y terminan en la casilla 6, con el Artillero en la 3.",dn_arc:"Esquema animado del Arco de Disparo de la Tarántula y las casillas sin Línea de Visión."});
function mount(root){
  root.querySelectorAll("figure.sch:not([data-ok])").forEach(f=>{
    const id=f.dataset.sch;f.dataset.ok=1;f.setAttribute("role","group");f.setAttribute("aria-label",ALT[id]);
    f.innerHTML=`<div class="stage"></div>${LEGS[id]||""}<button type="button" class="rep" title="Ver de nuevo">↻ Repetir animación</button>`;
    const play=S[id](f);let visto=false;
    /* regla general: la leyenda va a la derecha del esquema si hay sitio; todos los esquemas usan la misma escala */
    const rg=f.closest(".rg")||f,W=rg.clientWidth,side=W>=440;rg.classList.toggle("lr",side);rg.classList.toggle("lrw",W>=680);
    const sv=f.querySelector("svg.sv"),vb=sv.viewBox.baseVal,u=Math.min(1,((W-(side?196:70))||REFW)/REFW);const uu=side&&/^(dn_|arco$|los$|asalto$)/.test(id)?Math.min(u,(f.clientWidth-184)/vb.width):u;sv.style.width=(vb.width*uu)+"px";sv.style.height=(vb.height*uu)+"px";
    const run=()=>{visto=true;play()};
    f.querySelector(".rep").onclick=run;
    /* empieza cuando el dibujo entero está a la vista y vuelve a empezar si se sale de la pantalla y se regresa */
    const st=f.querySelector(".stage"),io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)visto=false;else if(e.intersectionRatio>=.9&&!visto)run()}),{threshold:[0,.9]});io.observe(st);
  });
}
window.CWOsch={mount};
})();
