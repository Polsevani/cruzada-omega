/* Reproductor de vídeos tutoriales en ventana: lo usan Vídeos tutoriales y los botones «Vídeo» del Reglamento.
   Cada botón es un enlace a YouTube con data-video="n". En un alojamiento propio el clic abre el vídeo en una ventana de la página;
   donde no se permite incrustar YouTube (la vista previa en Claude) se abre directamente en YouTube. Identificadores en data/videos.json. */
(()=>{
if(window.CWOvideo)return;
let embed=!/(^|\.)(claude\.(ai|com|site)|claudeusercontent\.com|anthropic\.com)$/.test(location.hostname);
// si el navegador bloquea la ventana, los siguientes clics van a YouTube
addEventListener("securitypolicyviolation",e=>{if(/youtube/.test(e.blockedURI))embed=false});
let data=null,dl=null,sonaba=false;
const load=()=>data||(data=fetch("data/videos.json").then(r=>r.json()).then(d=>d.eps).catch(e=>{data=null;throw e}));
const bgm=()=>document.getElementById("bgm");
const parar=()=>{if(!dl)return;dl.querySelector(".frame").innerHTML="";const m=bgm();if(sonaba&&m)m.play().catch(()=>{});sonaba=false};
const make=()=>{if(dl&&dl.isConnected)return dl;dl=document.createElement("dialog");dl.id="vp";dl.setAttribute("aria-labelledby","vp-t");
  dl.innerHTML='<button class="x" id="vp-x" type="button" aria-label="Cerrar el vídeo">×</button><div class="player"><h3 id="vp-t" style="font-size:22px;margin-bottom:14px"></h3><div class="frame"></div><a class="btn" id="vp-yt" target="_blank" rel="noopener" style="margin-top:12px">Ver en YouTube</a></div>';
  document.body.append(dl);dl.querySelector(".x").addEventListener("click",()=>dl.close());dl.addEventListener("click",e=>{if(e.target===dl)dl.close()});dl.addEventListener("close",parar);return dl};
const open=async n=>{const e=(await load()).find(x=>x.n===+n);if(!e)return;const d=make(),id=e.h,yt=d.querySelector("#vp-yt");
  d.querySelector("#vp-t").textContent=`Tutorial ${e.n} · ${e.t}`;
  d.querySelector(".frame").innerHTML=id?`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1" title="${e.t}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`:"Este vídeo aún no está en YouTube. Cuando se publique, se reproducirá aquí.";
  yt.hidden=!id;if(id)yt.href="https://youtu.be/"+id;
  // la música de fondo se calla mientras se ve el vídeo
  const m=bgm();if(m&&!m.paused){sonaba=true;m.pause()}
  if(!d.open)d.showModal?d.showModal():d.setAttribute("open","")};
addEventListener("popstate",()=>{if(dl&&dl.open)dl.close()});
const url=e=>e&&e.h?"https://youtu.be/"+e.h:"videotutoriales.html";
// al ir a YouTube la música se para y vuelve al regresar a la página
const fuera=()=>{const m=bgm();if(!m||m.paused)return;m.pause();const v=()=>{if(document.hidden)return;document.removeEventListener("visibilitychange",v);m.play().catch(()=>{})};document.addEventListener("visibilitychange",v)};
document.addEventListener("click",e=>{const a=e.target.closest("a[data-video]");if(!a||e.button)return;if(!embed||e.metaKey||e.ctrlKey||e.shiftKey){fuera();return}e.preventDefault();open(a.dataset.video)});
window.CWOvideo={open,load,url};
})();
