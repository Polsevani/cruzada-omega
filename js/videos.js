(()=>{
/* Vídeos tutoriales: un vídeo 16:9 por tutorial (datos en data/videos.json) */
window.CWOfx&&CWOfx.mount(document.getElementById("p-videos"),CWOfx.PRESETS.videos);
CWOvideo.load().then(eps=>{
  const g=document.getElementById("vgrid");
  g.innerHTML=eps.map(e=>`<a class="ep hud" href="${CWOvideo.url(e)}" target="_blank" rel="noopener" data-video="${e.n}" id="t${String(e.n).padStart(2,"0")}"><div class="scr"><b>${String(e.n).padStart(2,"0")}</b></div><p>${e.t}<small>Tutorial ${e.n}</small></p></a>`).join("");
  if(location.hash){const t=document.querySelector(location.hash);t&&t.scrollIntoView({block:"center"})}
}).catch(()=>{});
})();
