/* Contador de descargas (GoatCounter): cuenta los clics en enlaces de Drive.
   Un solo escuchador para toda la página: vale también para enlaces creados después. */
(()=>{
if(window.CWOcontador)return;window.CWOcontador=true; // la web cambia de sección sin recargar: se instala una sola vez
const slug=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const nombre=a=>{
  const l=a.getAttribute("aria-label");
  if(l)return l.replace(/^Descargar /,"").replace(/,\s*\d+(?:[.,]\d+)?\s*MB.*$/,"");
  const u=a.closest(".hjdl");
  if(u){const h=[...u.parentElement.parentElement.querySelectorAll('.hjbar [data-k][aria-pressed="true"]')].filter(b=>b.dataset.k!=="type").map(b=>b.textContent.trim());
    return "Hoja "+h.join(" ")+" "+a.textContent.replace("Descargar","").trim()}
  return a.textContent.trim()||"Drive"};
const cuenta=e=>{
  if(e.type==="auxclick"&&e.button!==1)return;
  const a=e.target.closest&&e.target.closest('a[href*="drive.google.com"]');
  if(!a||!window.goatcounter||!window.goatcounter.count)return;
  const n=nombre(a);
  window.goatcounter.count({path:"descarga-"+slug(n),title:"Descarga: "+n,event:true})};
addEventListener("click",cuenta,true);addEventListener("auxclick",cuenta,true);
})();
