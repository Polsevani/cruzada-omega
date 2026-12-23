/* Libro de Misiones: calor al pasar el ratón por la portada y parallax por capas con el scroll */
(()=>{const sec=document.getElementById("misiones");if(!sec)return;
  const st=sec.querySelector(".cstage"),pa=sec.querySelector(".pa"),pb=sec.querySelector(".pb"),pe=sec.querySelector(".pe"),ha=document.getElementById("heatA"),reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const SFX=()=>window.cwoSFX;
  const hot=(on,mouse)=>{sec.classList.toggle("heat",on);const S=SFX();S&&(on?S.heatOn():S.heatOff());if(mouse&&!reduce){st.classList.toggle("hot",on);try{on?ha.beginElement():ha.endElement()}catch(e){}}};
  st.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")hot(true,true)});
  st.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")hot(false,true)});
  st.addEventListener("click",e=>{if(e.pointerType!=="mouse")hot(!sec.classList.contains("heat"),false)});
  if(!reduce){let vis=false,tk=false;new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)req()},{rootMargin:"120px"}).observe(sec);
    const upd=()=>{tk=false;if(!vis)return;const r=sec.getBoundingClientRect(),q=Math.max(-1,Math.min(1,((r.top+r.height/2)-innerHeight/2)/(innerHeight/2+r.height/2)));
      pa.style.transform=`translate3d(0,${-q*30}px,0)`;pb.style.transform=`translate3d(0,${-q*18}px,0)`;pe.style.transform=`translate3d(0,${q*70}px,0)`;st.style.transform=`translate3d(0,${q*32}px,0)`};
    const req=()=>{if(!tk){tk=true;requestAnimationFrame(upd)}};addEventListener("scroll",req,{passive:true});addEventListener("resize",req)}
  // El calor leve de reposo solo se anima mientras la portada se ve
  {const svg=document.querySelector('svg filter#heat0')?.ownerSVGElement;if(svg&&svg.pauseAnimations)new IntersectionObserver(e=>e[0].isIntersecting?svg.unpauseAnimations():svg.pauseAnimations(),{rootMargin:"60px"}).observe(sec)}
  // Niebla y humo del Caos
  window.CWOfx&&CWOfx.mount(sec,CWOfx.PRESETS.caos,{pointer:true,repel:230,light:{c:"255,96,50",a:.2,r:300},trail:["255,170,70","255,110,40","255,70,40"]});
  // parallax de las capas con el ratón (suave, con inercia)
  if(!reduce){let tx=0,ty=0,cx=0,cy=0,run=false;const loop=()=>{cx+=(tx-cx)*.07;cy+=(ty-cy)*.07;sec.style.setProperty("--mx",cx.toFixed(3));sec.style.setProperty("--my",cy.toFixed(3));if(Math.abs(tx-cx)+Math.abs(ty-cy)>.002)requestAnimationFrame(loop);else run=false};
    const go=()=>{if(!run){run=true;requestAnimationFrame(loop)}};
    sec.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;const r=sec.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5;go()},{passive:true});
    sec.addEventListener("pointerleave",()=>{tx=ty=0;go()})}
})();
