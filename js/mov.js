/* Animaciones: por defecto se sigue la preferencia del dispositivo (ahorro de batería o «quitar animaciones»),
   y el visitante puede cambiarlo con el botón «Animaciones» del menú o el aviso de la portada. Se carga en el <head>. */
(()=>{
let v=null;try{v=localStorage.getItem("cwo-mov")}catch(e){}
const sys=matchMedia("(prefers-reduced-motion:reduce)").matches,menos=v?v==="0":sys;
window.CWOmov={sys,menos,elegido:!!v,poner(on){try{localStorage.setItem("cwo-mov",on?"1":"0")}catch(e){}location.reload()}};
document.documentElement.classList.toggle("rm",menos);
})();
