/* Cruzada Omega · Hojas resumen y hojas de jugador dibujadas en código (temática, fondo oscuro). */
(()=>{
const host=document.getElementById("w-hojas");if(!host)return;
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- piezas básicas ---------- */
const IC={t:'<circle cx="12" cy="12" r="7.5"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/>',
 k:'<path class="fill" d="M22 2l-2 7-9 9-5-5 9-9z"/><path d="M4 13l7 7M6.5 17.5L2 22"/>',
 m:'<path d="M5 3.5L20 12 5 20.5z"/>',s:'<path d="M3.5 4h17v8c0 5-4 8-8.500 10-4.500-2-8.500-5-8.500-10z"/>',
 h:'<path d="M12 21C5 16 2 12.500 2 8.500 2 5.500 4.500 3 7.500 3c2 0 3.500 1 4.500 2.500C13 4 14.500 3 16.500 3 19.500 3 22 5.500 22 8.500c0 4-3 7.500-10 12.500z"/><path d="M3 11h5l2-3 3 7 2-4h6"/>',
 T:'<path class="fill" d="M3 3h18v5h-6v13H9V8H3z"/>'};
const ic=c=>[...c].map(x=>`<svg class="ic" viewBox="0 0 24 24">${IC[x]}</svg>`).join("");
const BG={L:"L",C:"C",G:"G",X:"X",U:"U",P:"P",A:"A",R:"↺",O:"✕",M:"M"};
const bd=c=>[...c].map(x=>`<i class="bd bd-${x}">${BG[x]}</i>`).join("");
const die=c=>`<i class="d d-${c}"></i>`;
/* texto: **negrita**, {w} dado blanco, {r} dado rojo */
const f=s=>String(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\{([wr])\}/g,(m,c)=>die(c));
const box='<i class="bx"></i>';
const img=(i,w,h)=>{const sx=(i%10)*208,sy=Math.floor(i/10)*152,sw=Math.round(w*1.92)-3,sh=Math.round(h*1.92)-4;
 return `<svg class="th" width="${w}" height="${h}" viewBox="${sx+1} ${sy+1} ${sw} ${sh}" preserveAspectRatio="xMidYMid slice"><image href="img/hojas.webp" width="2080" height="1064"/></svg>`};
const sec=(t,p,body,cls="")=>`<section class="sec ${cls}"><h3><span>${t}</span>${p?`<small>${p}</small>`:""}</h3>${body}</section>`;
const panel=(c,t,p,body)=>`<div class="pan ${c}"><h4><span>${t}</span>${p?`<small>${p}</small>`:""}</h4>${body}</div>`;
const ul=a=>`<ul>${a.map(x=>`<li>${f(x)}</li>`).join("")}</ul>`,ol=a=>`<ol>${a.map(x=>`<li>${f(x)}</li>`).join("")}</ol>`;
const p=(t,c="")=>`<p class="${c}">${f(t)}</p>`;
/* tabla: cols = "l c c r" alineaciones; widths en % */
const tb=(head,rows,al,w,cls="")=>`<table class="tb ${cls}">${w?`<colgroup>${w.map(x=>`<col style="width:${x}px">`).join("")}</colgroup>`:""}${head?`<thead><tr>${head.map((h,i)=>`<th class="${al[i]}">${h}</th>`).join("")}</tr></thead>`:""}<tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td class="${al[i]}">${f(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const dl=(a,w)=>`<dl style="--dt:${w}px">${a.map(([t,d])=>`<dt>${t}</dt><dd>${f(d)}</dd>`).join("")}</dl>`;
const cols=(a,b,c="")=>`<div class="two ${c}"><div>${a}</div><div>${b}</div></div>`;
/* rejillas de áreas de efecto */
const grid=(n,m,c,cells,dot,extra="")=>`<svg class="gr" width="${n*c}" height="${m*c}" viewBox="0 0 ${n*c} ${m*c}"><rect width="${n*c}" height="${m*c}" fill="#16251d"/>${cells.map(([x,y,col])=>`<rect x="${x*c}" y="${y*c}" width="${c}" height="${c}" fill="${col}"/>`).join("")}<path d="${Array.from({length:n+1},(_,i)=>`M${i*c} 0V${m*c}`).join("")}${Array.from({length:m+1},(_,i)=>`M0 ${i*c}H${n*c}`).join("")}" stroke="#41604f" fill="none"/>${dot.map(([x,y,col="#eef4ef",r=.36])=>`<circle cx="${(x+.5)*c}" cy="${(y+.5)*c}" r="${r*c}" fill="${col}"/>`).join("")}${extra}</svg>`;
const RD="#c4261d",OR="#ef8a5e",PK="#f6c7a4";
const block=(x0,y0,w,h,col)=>{const a=[];for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)a.push([x,y,col]);return a};
const area=(g,t)=>`<div class="ar">${g}<p>${f(t)}</p></div>`;

/* ---------- cartas (se usan en las hojas resumen y en las de jugador) ---------- */
const C=(i,n,ico,b,t)=>({i,n,ico,b,t});
const COMMON=[
 C(0,"Visor Asistido","t","LR","Una por arma (Bolter, Cañón de Asalto, Cañón de Plasma, Lanzamisiles): tras disparar, repite un dado."),
 C(1,"Bayoneta de Combate","k","LR","Legionarios con Bolter (Ángeles, también con Escopeta): +1 dado blanco cuerpo a cuerpo."),
 C(2,"Pistola Bolt","t","LR","2 blancos a casillas adyacentes; dispara tras ganar un cuerpo a cuerpo sin eliminar."),
 C(3,"Granada de Fusión","t","LO","De Contacto a una figura adyacente: 2 rojos + 2 blancos (o 3 rojos); solo defiende su VA."),
 C(4,"Granada de Humo","T","LO","Arrojadiza, área 3×3: nadie dentro es atacable ni hay LdV a través hasta tu turno."),
 C(5,"Granada de Plasma","t","LO","Arrojadiza, área 3×3: 2 dados rojos contra cada figura, menos su VA.")];
const CH={
 ult:{n:"Ultramarines",y:"hoja de mando",eq:[C(6,"Controlador de Puertas","T","LR","Junto a una puerta, ábrela o ciérrala por 1 PMov."),C(7,"Escáner Bio","T","LR","Al inicio de cada turno, inspecciona 3 Blips."),C(8,"Granada de Choque","T","LO","Arrojadiza, área 3×3: las figuras pierden su siguiente turno."),C(9,"Interfaz de Mando","T","CR","En vez de atacar, cambia una Orden por otra no elegida o descartada; ese turno no usas Órdenes."),C(10,"Armas Digitales","tk","CR","Al atacar, repite 1 o 2 blancos; un rojo repetido pasa a blanco."),C(11,"Kit Médico","h","CO","El Comandante recupera todos sus PdV si aún no ha llegado a 0."),C(12,"Imagen Holográfica","s","CR","El primer ataque Alien de cada turno al Comandante se repite si lo pides.")],or:[0,1,2,3,4,5,6]},
 pun:{n:"Puños Imperiales",eq:[C(13,"Suspensores","m","LR","Las Armas Pesadas mueven lo mismo que un Bolter."),C(14,"Misiles Anti-Tanque","t","LR","Lanzamisiles: +2 blancos contra Gigantes o Vehículos; sin Área."),C(15,"Plasma Ultra-calentado","t","LR","Cañón de Plasma: +2 blancos y no dispara el turno siguiente. No con Órdenes."),C(16,"Teleportador de Emergencia","m","CO","Vuelve a la plataforma si no mueve, ataca ni tiene enemigos en LdV."),C(17,"Arma Combi Plasma","t","CR","Con Rifle Bolter, dispara como Cañón de Plasma; nunca dos turnos seguidos."),C(18,"Super Cadencia","t","CR","Sin mover: repite el disparo y anula el primero. Un solo objetivo."),C(19,"Ojo Biónico","t","CR","Repite un dado cada vez que dispara.")],or:[0,1,2,3,7,8]},
 ang:{n:"Ángeles Sangrientos",eq:[C(20,"Escopeta de Asalto","t","LR","Armas Ligeras, en vez del Bolter: 3 blancos a un objetivo, alcance 6."),C(21,"Brazaletes Defensivos","s","LR","Armas Ligeras en cuerpo a cuerpo: suma tu mejor dado a tu VA cuando pierdes el combate."),C(22,"Granada Lapa Focalizada","k","LO","En un cuerpo a cuerpo, ataques o defiendas: +2 dados rojos."),C(23,"Campo de Fuerza","s","CR","+1 VA contra disparos, salvo desde casillas adyacentes."),C(24,"Potenciador Injectable","mk","CO","Este turno mueve y ataca cuerpo a cuerpo dos veces, en cualquier orden."),C(25,"Brazo Biónico","k","CR","Repite un dado en cualquier cuerpo a cuerpo."),C(26,"Empuñadura Extensible","k","CR","Ataca en diagonal; si el rival no alcanza en diagonal, no recibe daño.")],or:[0,1,4,5,9,10]}};
const ORD=[
 C(27,"¡Fuego a Discreción!","","UPA","Cada Legionario dispara dos veces, antes, después o a ambos lados de su movimiento."),
 C(28,"¡Redespliegue Rápido!","","UPA","Cada Legionario mueve dos veces, antes, después o a ambos lados de su disparo."),
 C(29,"¡Fuego y Maniobra!","","UP","Cada Legionario mueve dos veces o dispara dos veces, pero no mueve y dispara."),
 C(30,"¡Vigilad Zona!","","UP","Al final de tu turno: Vigilancia a los Legionarios sin enemigos adyacentes, aunque hayan atacado."),
 C(31,"¡Asalto Ligero!","","UA","Armas Ligeras: atacan dos veces (disparo o cuerpo a cuerpo) y mueven dos veces."),
 C(32,"¡En Guardia!","","UA","Al final de tu turno: Guardia a los Legionarios sin enemigos adyacentes, aunque hayan atacado."),
 C(33,"¡Granadas Cegadoras!","","U","Al final de tu turno: el Alien no puede atacar a tus Legionarios en su turno."),
 C(34,"¡Fuego Pesado y Repliegue!","","P","Un Legionario con Arma Pesada mueve y dispara dos veces, en cualquier orden."),
 C(35,"¡Objetivo Marcado!","","P","Elige un alienígena: tus Legionarios que le disparen repiten un dado (o dos si ya repetían) hasta que muera."),
 C(36,"¡Granadas de Fragmentación!","","A","Armas Ligeras: Arrojadiza en vez de disparar, con potencia y área del Lanzamisiles."),
 C(37,"¡Granadas de Fotones!","","A","Este turno, los alienígenas que tus Legionarios ataquen cuerpo a cuerpo tiran 1 dado menos.")];
const EEQ=[
 C(38,"Runas Guía","t","GR","Una por arma (Cañón, Catapulta, Proyector, Blaster): tras disparar, repite un dado."),
 C(39,"Misiles Antielectrónica","t","GR","Blaster contra Androide o Dreadnought con 1 dado rojo: la tirada son PdV perdidos, sin VA ni Área."),
 C(40,"Misiles Guiados","t","GR","Blaster contra una figura fuera de LdV (no Androide ni Dreadnought); el disparo gira una vez hasta 90°."),
 C(41,"Granada Vórtex","T","GO","De Contacto: traslada una figura adyacente a cualquier casilla ya escaneada."),
 C(42,"Granada de Distorsión","t","GO","De Contacto contra una figura adyacente: 2 blancos; la tirada son PdV perdidos, sin VA."),
 C(43,"Enlace Psíquico","T","GR","Renuncia a atacar o a la Acción Táctica para inspeccionar un Blip."),
 C(44,"Red de Calaveras","T","GR","1 vez por turno, a una figura adyacente (no Dreadnought): no mueve ni ataca su próximo turno."),
 C(45,"Shurikens Inmateriales","t","GR","Los objetivos de las Catapultas Shuriken tienen −1 VA."),
 C(46,"Alerta del Brujo","s","GO","Al ser impactado, mueve hasta 2 casillas; si sale de la LdV o del alcance, evita el daño."),
 C(47,"Muralla de Fuerza","s","GR","En vez de atacar, colócala adyacente: bloquea disparos, no el paso. Indestructible y recolocable."),
 C(48,"Runas Defensivas","s","GR","Armas Ligeras en cuerpo a cuerpo: suma tu tirada a tu VA cuando pierdes el Combate."),
 C(49,"Sable Halo","k","GR","Todos los Guerreros: +1 dado blanco cuerpo a cuerpo."),
 C(50,"Armas Auto Desmontables","m","GR","Las Armas Pesadas mueven como Ligeras si renuncian a disparar.")];
const EOR=[
 C(51,"Disparo Combinado","","","Hasta 3 Guerreros adyacentes entre sí unen sus dados en un solo disparo a un objetivo."),
 C(52,"Posesión del Brujo","","","Un Guerrero mueve y ataca dos veces en cualquier orden, con +1 dado blanco al disparar o combatir."),
 C(53,"Velocidad Relámpago","","","Cada Guerrero mueve dos veces: antes y después de disparar, o ambas antes o después."),
 C(54,"Ataque Psíquico","","","Con 2 Guerreros o más: Gretchin, Orkos y Marines del Caos no mueven ni atacan el próximo turno Alien."),
 C(55,"Precisión del Brujo","","","Todos los Guerreros: +1 dado blanco en sus disparos este turno."),
 C(56,"Ocultación","","","Al final de tu turno: Ocultación a todo Guerrero junto a pared o puerta, aunque haya atacado.")];
const EXA=[
 C(57,"Espada Espectral","k","XR","Resta 1 al VA del rival cada vez que gana un cuerpo a cuerpo."),
 C(58,"Fuerza Marcial","k","XR","+1 dado blanco en cuerpo a cuerpo."),
 C(59,"Fusión Psíquica","k","XR","En su turno, +1 dado rojo cuerpo a cuerpo contra Gretchin, Orko, Marine del Caos o Robagenes."),
 C(60,"Alcance Supremo","k","XR","Ataca en diagonal. Si el rival no alcanza en diagonal, no recibe daño."),
 C(61,"Pistolero","t","XR","Un disparo extra por turno, junto al normal o antes o después de mover."),
 C(62,"Francotirador","t","XR","+1 dado blanco en sus disparos."),
 C(63,"Asalto Sostenido","tk","XR","Al eliminar a un enemigo, mueve y ataca otra vez; 1 vez por turno."),
 C(64,"Barrera Psíquica","s","XR","+1 VA si no tiene enemigos adyacentes en ortogonal."),
 C(65,"Distracción Psíquica","s","XR","1 vez por turno: un Orko, Gretchin, Marine del Caos o Robagenes que le ataque tira un dado menos."),
 C(66,"Proyección Mental","s","XR","1 vez por turno, al recibir un disparo mueve hasta 2; fuera de LdV, el ataque falla."),
 C(67,"Telekinesis","T","XR","Abre o cierra puertas en su LdV mientras mueve, 1 PMov cada una."),
 C(68,"Salto Acrobático","m","XR","Mueve por encima de figuras y objetos, incluso el Dreadnought, si acaba en casilla libre.")];
const card=(c,w,h,name)=>`<div class="cd">${img(c.i,w,h)}<div><div class="hd"><b>${name||c.n}</b><span>${ic(c.ico)}${bd(c.b)}</span></div><p>${c.t}</p></div></div>`;
const cards=(a,w,h)=>a.map(c=>card(c,w,h,c.i===0?"Visor Asistido ×4":c.i===38?"Runas Guía ×4":"")).join("");
const KEY=ic("t")+"Disparo "+ic("k")+"Cuerpo a cuerpo "+ic("m")+"Movimiento "+ic("s")+"Armadura "+ic("h")+"Puntos de Vida "+ic("T")+"Táctica";

/* ---------- hojas resumen ---------- */
const R={};
R.turno=()=>cols(
 panel("mar","Turno del jugador Marine","",ol(["Retira tus tokens de Vigilancia y Guardia.","Puedes jugar **1 Carta de Orden** (solo Legionarios; sin Comandante, se pierden).","Activa cada figura: **Movimiento + 1 Ataque o 1 Acción Táctica**, en cualquier orden y sin partir el movimiento.","Usa todas las Cartas de Equipo que quieras."])+p("Empieza el jugador a la izquierda del Alien; luego, en sentido horario.","mu")),
 panel("ali","Turno del jugador Alien","",ol(["Roba y aplica **1 Carta de Sucesos**.","Mueve y ataca con todas sus figuras y Blips.","Despliega hasta **6 Blips de Refuerzo** junto a casillas R de tableros escaneados, uno por casilla. Entran en el turno siguiente (1 PMov)."])+p("Sin nada en el tablero, debe desplegar 6 (o los que pueda). Sin Sucesos en el mazo, los Marines juegan un último turno y acaba la partida.","mu")),"pans")
+cols(
 sec("Movimiento","p. 16–20",ul(["1 casilla en cualquier dirección = **1 PMov**. Abrir una puerta = **1 PMov**; queda abierta.","**Diagonal** solo si las dos casillas junto al paso están libres; nunca por esquinas ni cruzando puertas.","No se atraviesa **ninguna figura**, tampoco las propias.","No puedes entrar en una casilla **adyacente ortogonal a un enemigo** salvo para atacarlo cuerpo a cuerpo.","¿Empiezas adyacente? Combate y luego muévete, o **retírate**: ese turno no atacas de ninguna forma (cuerpo a cuerpo, disparo o granada) ni haces Acción Táctica.","Primera entrada en un tablero: detente; el Alien coloca Blips; luego sigues.","Los Marines pueden cruzar una **casilla R** revelada, pero no acabar en ella.","**Blips:** 5 PMov; se revelan en cuanto un Marine puede verlos."]))
 +sec("Disparo","p. 21–24",ul(["Necesita **Línea de Visión**: centro a centro, sin muros, puertas cerradas ni figuras, ni entre dos figuras adyacentes en diagonal. Las figuras no impiden ver los Blips.","Sin alcance máximo. No disparas si tienes un enemigo adyacente ortogonal; a uno en diagonal, sí puedes."])+p("**Tira los dados del arma → resta la VA del objetivo → el resultado son los PdV que pierde.**","note"))
 +sec("Cuerpo a cuerpo","p. 28–31",p("**Atacante tira (+1 Ímpetu) → defensor tira → gana la tirada mayor → el perdedor resta su VA a la tirada del ganador → resultado = PdV perdidos.**","note")+ul(["Solo contra casillas ortogonales (en diagonal, con Alcance).","**Ímpetu +1:** empezaste sin enemigos adyacentes y te moviste para atacar; también quien ataca a una figura rodeada por 2 o más enemigos. Se anula si los dados suman 0. Máximo 1.","Los dos sacan 0: sin efecto. Empate: nadie gana, salvo con Dominante."]))
 +sec("Dados","p. 22, 24",`<div class="dice"><div>${die("w")}<b>Blanco (ligeras)</b>${[0,0,0,0,1,2].map(v=>`<em class="w">${v}</em>`).join("")}</div><div>${die("r")}<b>Rojo (pesadas)</b>${[0,0,0,1,2,3].map(v=>`<em class="r">${v}</em>`).join("")}</div></div>`+p("Repetir un dado: aceptas el nuevo resultado. Cada carta, una vez por turno. Si puedes repetir dos dados, los repites a la vez.")),
 sec("Acciones Tácticas","p. 34–36",p("En lugar de atacar. No si tienes enemigos adyacentes, tampoco con una Orden. Nunca las dos a la vez.")
  +p("**Vigilancia:** Token en una casilla ortogonal, apuntando hacia fuera: Arco de Disparo de 90° hasta muros y puertas cerradas. En el turno Alien, quien entre en tu arco y en tu Línea de Visión se detiene en la primera casilla y **debes dispararle** una vez; si es un Blip, se revela antes y disparas aunque esté vacío. Si sobrevive, sigue moviendo, y otra figura en Vigilancia que lo vea también debe dispararle. No vale contra quien ya estaba en el arco ni contra adyacentes. La pierdes si te atacan antes.","ld")
  +p("**Guardia:** Tienes Ímpetu cuando te atacan cuerpo a cuerpo, hasta que pierdas un combate. Los disparos no lo quitan.","ld"))
 +sec("Granadas","p. 32–33",p("En lugar de atacar, con una Carta de Equipo de un solo uso.")
  +p("**Contacto:** Contra un enemigo adyacente ortogonal. Puedes moverte junto a él para usarla.","ld")
  +p("**Arrojadiza:** A una casilla a 6 o menos en línea recta, por encima de figuras; no hace falta verla. En diagonal puede rebotar **una sola vez** en muro o puerta: gira 90° y pierde 1 de alcance. Su área no atraviesa muros ni puertas cerradas.","ld")
  +p("**Reacción (a la Arrojadiza):** Las figuras del área que vean al lanzador y no tengan enemigos adyacentes pueden moverse 1 casilla antes de la tirada (el Dreadnought no).","ld"))
 +sec("Áreas de efecto","p. 25–27",area(grid(3,3,15,[],[[0,0,RD,.28],[2,1,RD,.28],[1,2,RD,.28]]),"**Puntos distribuidos** (Cañón de Asalto): reparte el total entre los objetivos visibles, incluidos los que quedan a la vista al eliminar a otros.")
  +area(grid(3,3,15,[],[],`<path d="M4 22H33" stroke="${RD}" stroke-width="5"/><path d="M28 14l13 8-13 8z" fill="${RD}"/>`),"**Lineal uniforme** (Cañón de Plasma): cada figura en la línea horizontal, vertical o diagonal recibe el total, Marines incluidos. La cortan muros y puertas cerradas. Si el objetivo no está en línea, solo le afecta a él.")
  +area(grid(3,3,15,block(0,0,3,3,"#f2c84b"),[[1,1,RD,.44]]),"**Radial decreciente** (Lanzamisiles): eliges una casilla en Línea de Visión, que recibe el total; las 8 de alrededor, el dado mayor. Muros y puertas cerradas protegen.")
  +p("Una figura de varias casillas recibe un solo impacto por disparo.","mu"))
 +sec("Atributos de armas","p. 30–31",dl([["Penetrante","Con Ímpetu, si ganas, −1 a la VA del rival."],["Dominante","Ganas los empates en cuerpo a cuerpo."],["Secundaria","Sumas sus dados y descartas los mismos que añade."],["Alcance","Atacas en diagonal; un rival sin Alcance no te hiere."]],128)),"main");

R.figuras=()=>{const m=(n,arm,pv,mv,d,c,a,pt)=>[`**${n}**`,arm,pv,mv,d,c,a,pt],ww="{w}{w}",rr="{r}{r}";
 return sec("Marines","VA 2 · un Legionario lleva Bolter y otro un Arma Pesada como mínimo · p. 15",tb(["Figura","Armas","PdV","Mov","Disparo","Cuerpo a cuerpo","Área o atributo","Puntos"],[
  m("Legionario","Bolter",1,6,ww,ww,"Disparo Sostenido (opcional)","−5"),m("Legionario","Cañón de Asalto",1,4,rr,ww,"Puntos distribuidos","−10"),m("Legionario","Cañón de Plasma",1,4,rr,ww,"Lineal uniforme","−10"),m("Legionario","Lanzamisiles",1,4,rr,ww,"Radial decreciente","−10"),m("Comandante","Rifle Bolter",6,6,rr,ww,"—","−10"),m("Comandante","Hacha + Pistola Bolter",6,6,ww,rr,"Penetrante","−10"),m("Comandante","Espada + Guante",6,6,"—",rr+" +"+ww,"Dominante, Secundaria","−10")],
  ["l","l","c","c","l","l","l","c"],[141,226,57,52,92,177,289,88]),"mar flat")
 +sec("Alienígenas","1 PdV salvo el Dreadnought · p. 37",tb(["Figura","PdV","Mov","VA","Disparo","Cuerpo a cuerpo","Rasgos","Puntos"],[
  ["**Gretchin**",1,8,0,ww,ww+" −1","Pequeño",2],["**Orko**",1,6,1,ww,ww,"Agresivo",3],["**Legionario del Caos**",1,6,2,ww,ww,"Táctico",5],["**Legionario del Caos** con Lanzamisiles",1,4,2,rr+" Radial decreciente",ww,"Táctico",10],["**Comandante del Caos** (Rifle Bolter)",1,6,2,rr,ww,"Táctico, Líder, Dureza",10],["**Androide**",1,4,2,"{w}{w}{w}",rr,"Resistente",10],["**Robagenes**",1,8,2,"—",rr,"Ágil, Desgarrador",0],["**Dreadnought**",3,4,4,ww+" ×2 y "+rr+" ×2 con área","—","Gigante, Vehículo",25]],
  ["l","c","c","c","l","l","l","c"],[315,56,50,40,239,152,190,80])+p("Puntos: los gana el Marine que lo elimina, si queda un Blip revelado de ese tipo. El Alien gana 5 por Legionario y 10 por Comandante; el Marine pierde lo que indica su tabla. Cada PdV perdido quita al Dreadnought un Arma Pesada.","mu"),"ali flat")
 +sec("Rasgos alienígenas","pasivos, siempre activos · p. 37–45",cols(dl([["Pequeño","Atraviesa figuras alienígenas y ellas a él."],["Agresivo","Con Ímpetu, repite un dado en cuerpo a cuerpo."],["Táctico","Puede usar Vigilancia y Guardia."],["Líder","Roba al azar una Orden no elegida; la usa con los Marines del Caos mientras viva."],["Dureza","Al ser herido, tira 1 rojo y recupera esos PdV."]],122),
  dl([["Resistente","Al ser herido, tira 1 blanco y recupera esos PdV."],["Ágil","Diagonal sin restricciones, incluso por esquinas y puertas; terreno difícil a 1 PMov."],["Desgarrador","Si gana el Combate, cada 3 en sus dados rojos resta 1 a la VA del rival."],["Gigante","Ignora la adyacencia, ve y es visto por encima de figuras, pisa figuras: 1 rojo − VA."],["Vehículo","Dispara solo en su Arco; girar cuesta 1 PMov; sin cuerpo a cuerpo. Si le atacan así por sus casillas frontales, antes dispara sus 2 Bolters. Armas Pesadas: nunca a adyacentes."]],122),"tight"))
 +cols(sec("Misión y final","p. 46–47",ul(["**Objetivo Principal: 30 puntos.** Objetivo Secundario: 15, solo si una Carta de Sucesos lo revela; si ya estaba hecho, se anula.","El Alien se lleva el Principal si los Marines fallan, y el Secundario si se leyó y ningún jugador Marine lo cumple.","Cumplida o no, los Marines vuelven a su plataforma, donde están a salvo; quien no vuelve es baja. Gana quien más puntos tenga; en empate, todos."])),
  sec("Efectividad en Combate (TEC)","",tb(["Marine","Alien","Resultado"],[["10 o menos","29 o menos","Vuelves a Sargento o Renegado"],["11 a 30","30 a 60","1 Insignia o Marca de Caos"],["31 a 50","61 a 80","2 Insignias o Marcas"],["51 o más","81 o más","3 Insignias o Marcas"]],["l","l","l"],[118,121,299])+p("Ganar la partida: +1 Grado o Rango. 4 Insignias o Marcas = +1 Grado o Rango (nunca el último).")))
 +`<div class="quad"><div class="mar">${tb(["Grado Marine","Órdenes"],[["Sargento",1],["Sargento Senioris",2],["Teniente",3],["Teniente Senioris",4],["**Capitán**","**gana**"]],["l","c"])}</div><div class="mar">${tb(["Insignias","Equipo"],[["Ninguna",4],[1,5],[2,6],[3,7],["4 o más",8]],["l","c"])}</div><div class="ali">${tb(["Rango del Caos","Sucesos"],[["Renegado",0],["Guerrero",1],["Campeón",2],["Comandante",3],["**Lord**","**gana**"]],["l","c"])}</div><div class="ali">${tb(["Marcas de Caos","Refuerzos"],[["Ninguna",0],[1,1],[2,2],[3,3],["4 o más",4]],["l","c"])}</div></div>`};

R.eldar=()=>{const w="{w}{w}",g=cells=>grid(5,5,11,cells,[[0,4]]);
 return cols(panel("eld","Turno del jugador Eldar","p. 4, 12",ol(["Retira todos tus tokens de Ocultación.","Puedes jugar **1 Carta de Orden** al inicio del turno. Solo afecta a los Guerreros y se pierden si muere el Exarca.","Activa cada figura: **Movimiento + 1 ataque u Ocultación** (sin Vigilancia ni Guardia). Furtivo, Centella y Maniobrable permiten partir el movimiento.","Usa todas las Cartas de Equipo que quieras."])),
  panel("ali","Portal Psíquico y jugador Alien","p. 13, 15",ul(["El Portal se coloca en el símbolo Eldar del mapa. Los Guerreros salen por él y empiezan a mover en la casilla de delante.","Cuando sale el primer Eldar, el Alien puede colocar los Blips que quiera en ese tablero.","Para terminar, todos los Eldar vuelven a cruzar el Portal. Ninguna otra figura puede usarlo.","En partidas 1 contra 1 el Alien roba del mazo de **Sucesos Eldar** (22 cartas)."])),"pans")
 +sec("Escuadrón Eldar: Exarca + 9 Guerreros","p. 4–10",tb(["Figura","Arma","PdV","Mov","VA","Disparo","Cuerpo a cuerpo","Habilidad o área","Puntos"],[
  ["**Guerrero**","Catapulta Shuriken",1,8,1,w,w,"Furtivo","5 / −5"],["**Guerrero**","Cañón Shuriken",1,4,1,"({r}{w}) ×3",w,"Maniobrable","5 / −10"],["**Guerrero**","Proyector Prismático",1,4,1,"**A** {r}{w}{w}{w}<br>**B** {r}{w}{w}<br>**C** {r}{w}",w,"Variable uniforme: A 1 objetivo · B 2×2 · C 3×3","5 / −10"],["**Guerrero**","Lanzador Blaster",1,4,1,"{r}{r}",w,"Radial descendente","5 / −10"],["**Exarca**","Espada Halo + Pistola Shuriken","6*",8,1,w,"{w}{w}{w}","Centella, Furtivo","10 / −10"]],
  ["l","l","c","c","c","l","l","l","c"],[84,242,46,46,36,113,142,339,74])+p("Todos: Soltura, Reflejos y Ocultación. Hasta 6 armas pesadas según la Misión. Puntos: gana el Alien / pierde el Eldar. *PdV = Cartas de Exarca.","mu"),"flat")
 +cols(sec("Rasgos Eldar","p. 4–10",dl([["Soltura","Mueves junto a enemigos sin restricciones; solo acabas adyacente para atacar. Si empiezas adyacente, puedes mover y luego disparar."],["Reflejos","Anulas siempre el Ímpetu del rival en cuerpo a cuerpo; tú sí lo ganas."],["Furtivo","Mueve 4, dispara y mueve 4. Catapulta y Pistola."],["Centella","Mueve 4, ataca cuerpo a cuerpo y mueve 4. Espada Halo."],["Maniobrable","Reparte los 3 disparos antes y después de mover."]],116).replace("<dl ",'<dl class="rule" '))
   +sec("Exarca y cartas","p. 10–12",ul(["Elige **6 de las 12** Cartas de Exarca. Cada punto de daño descarta la que elijas; sin cartas, muere. Las recupera entre Misiones.","Al empezar: **4 Equipo, 6 Exarca y 1 Orden**. Cada Reconocimiento añade opciones."])),
  sec("Ocultación · Acción Táctica","p. 4",ul(["En lugar de atacar, después de mover, si la figura está junto a un muro o una puerta cerrada y **fuera de la vista** de todo alienígena. Coloca el token.","En el turno Alien no puede ser objetivo de disparos, cuerpo a cuerpo ni granadas.","Los alienígenas trazan LdV a través de ella y pueden pasar por su lado o atravesarla, pero no acabar en su casilla ni adyacentes."]))
   +sec("Reconocimiento","p. 14",tb(["Nivel","Op. 1","Op. 2","Op. 3","Op. 4","Op. 5"],[["**VENGADOR**","4·6·1","—","—","—","—"],["**CASTIGADOR**","4·7·1","5·6·2","—","—","—"],["**EJECUTOR**","4·8·1","5·7·2","6·6·3","—","—"],["**NÉMESIS**","4·9·1","5·8·2","6·7·3","7·6·4","—"],["**AVATAR**","4·10·1","5·9·2","6·8·3","7·7·4","8·6·5"]],["l","c","c","c","c","c"])+p("Equipo · Exarca · Órdenes. Eliges la opción antes de cada Misión. Un AVATAR no progresa más: empiezas con un nuevo Exarca VENGADOR.","mu")))
 +cols(sec("Áreas de Efecto","p. 7–9",area(g([[2,2,RD]]),"**Haz Enfocado** (Proyector, disparo A): un solo objetivo en LdV. **p. 7**")+area(g(block(2,1,2,2,RD)),"**Haz de Dispersión Media** (Proyector, disparo B): eliges un área 2×2; cada casilla a la que trazas LdV sufre el total. **p. 8**")+area(g(block(1,0,3,3,RD)),"**Haz de Dispersión Alta** (Proyector, disparo C): igual, con un área 3×3. **p. 8**")+area(grid(5,5,11,[...block(1,1,3,3,OR),[2,2,RD]],[]),"**Radial descendente** (Lanzador Blaster): la casilla objetivo sufre el total; las 8 de alrededor, el total −1. **p. 9**")),
  sec("TEC Eldar","p. 20",tb(["10 Eldar","5 Eldar","Honores"],[["25 o menos","15 o menos","Deshonra: nuevo Exarca VENGADOR"],["26 a 40","16 a 30","Sin cambios"],["41 a 60","31 a 50","+1 nivel de Reconocimiento"],["61 o más","51 o más","+2 niveles de Reconocimiento"]],["l","l","l"],[115,110,313])+p("El Eldar puntúa igual que un Marine.","mu")+p("**Blip de Equipo p. 15**: mueve 5 hasta revelarse y luego queda fijo. Lo lleva quien se pone encima; si muere, se queda en la casilla.","mu")))};

R.dread=()=>cols(
 panel("mar","Escuadra Marine ampliada","p. 3",ul(["**1 Comandante** y **6 Legionarios** (dos más que en el juego básico).","1 Legionario con Bolter y 1 con Arma Pesada o Devastadora.","Los otros 4 llevan Bolter, Arma Pesada, Arma Devastadora o la Consola de Control de la Tarántula.","La Tarántula es opcional."])),
 panel("ali","Jugador Alien","p. 12–13, 15",ul(["**Mamparos:** los Marines no pueden abrirlos; los destruyen superando VA 4 con un disparo o cuerpo a cuerpo (+1 Ímpetu si te mueves antes; sin él si ya estabas adyacente). Destruidos, salen del juego. El Alien los abre con una figura adyacente y puede cerrarlos al acabar su turno.","Al colocar un Dreadnought, elige cualquier arma disponible, también Devastadoras.","Retira «Comunicado de la Nave Nodriza» de los Sucesos."])),"pans")
 +sec("Armas Devastadoras y Tarántula","p. 3–12",tb(["Arma","Disparo","Área de Efecto","Rasgo","Puntos"],[["**Cañón Láser**","{r} ×3","Amplia uniforme 2×2","Sobrecarga: con 3 dados, no disparas el turno siguiente","10"],["**Cañón de Fusión**","{r}{r}{r}","Lineal menguante","—","10"],["**Cañón de Conversión**","{r}{r}{r}","Colisión reversiva","Impredecible: si sacas 0, no disparas el turno siguiente","10"],["**Tarántula**","({r}{r}) ×3","Amplia uniforme 2×2","Sobrecarga con 6 dados","10"]],["l","l","l","l","c"],[214,105,201,505,90])
  +p("**Devastadora: 3 dados rojos y 1 sola vez por turno. No usa Cartas de Equipo de Armas Pesadas ni Órdenes de disparo extra; las de movimiento sí.<br>Disparo concentrado:** junta 2 o 3 disparos en la misma área y suma todos los dados. Todos los disparos se hacen antes o después de mover, no repartidos.","note"),"mar flat")
 +sec("Áreas de Efecto","p. 4–6",`<div class="three">${area(grid(5,5,16,block(2,1,2,2,RD),[[0,4]]),"**Amplia uniforme** (Cañón Láser y Tarántula): eliges un área 2×2: cada casilla a la que el tirador traza LdV sufre el total. **p. 4**")
  +area(grid(5,5,16,[[1,2,RD],[2,2,OR],[3,2,PK]],[[0,2]],`<path d="M67 34l11 6-11 6z" fill="${RD}"/>`),"**Lineal menguante** (Cañón de Fusión): línea recta, también diagonal. El primer objetivo sufre el total; lo que sobra tras gastar su VA + PdV pasa al siguiente. **p. 5**")
  +area(grid(5,5,16,[...block(4,0,1,5,"#8b968f"),...block(2,1,2,3,OR),[3,2,RD],[1,2,PK]],[[0,2]]),"**Colisión reversiva** (Cañón de Conversión): avanza hasta chocar con un muro: el impacto sufre el total, las de alrededor −1 y la línea de vuelta pierde 1 más por casilla. No pasa muros ni puertas cerradas. Puede herir al tirador. **p. 6**")}</div>`)
 +cols(sec("Tarántula y Artillero","p. 7–12",p("**Mov 6 · VA 4 · PdV 1 · sin cuerpo a cuerpo · Artillero, Estacionario, Vehículo, Sobrecarga**","note")+ul(["Solo actúa si el **Artillero** (Legionario con **Consola de Control**) empieza su turno en la casilla de detrás.","Cada turno **mueve o dispara**. Si el Artillero mueve o lucha, la Tarántula no actúa.","Ocupa 3 casillas en línea con el Artillero. Mueve contando desde la casilla frontal; rotar cuesta 1 PMov con eje en la casilla central.","Arco de Disparo de 90° desde el eje; LdV desde el Artillero. Nunca a figuras adyacentes.","Tripulada, todo ataque va al Artillero: **VA 4** contra disparos desde dentro del Arco. Las áreas no dañan la Tarántula.","Nuevo Artillero: cambia su arma por la Consola como Acción Táctica, sin atacar antes, y ese turno no usa la Tarántula.","Si la Tarántula se destruye, el Artillero toma un Bolter y puede atacar. Si la **abandona**, toma un Bolter si queda alguno y ya nadie puede usarla.","Tapa la Línea de Visión de los disparos, pero no impide ver los Blips. El Alien no puede usarla.","Órdenes y Equipo no afectan a la Tarántula. Artillero: sin disparo, cuerpo a cuerpo {w}{w}. Vale 5 puntos."])),
  sec("Dreadnoughts","p. 12–14",tb(["Clase","Mov","PdV","Armas","TEC"],[["**VII** Malévola",4,3,"2 Bolters + 2",25],["**VIII** Merodeador Indeseable",6,3,"2 Bolters + 2",30],["**IX** Dominante",4,5,"2 Bolters + 4",40],["**X** Abominación",6,5,"2 Bolters + 4",50]],["l","c","c","l","c"],[252,56,54,120,56])+p("+2 o +4: Armas Pesadas {r}{r} o Devastadoras {r}{r}{r}. Bolter {w}{w}.<br>Todos VA 4, Gigante y Vehículo. Patas largas: 6 PMov. Cuatro brazos: 4 armas y 5 impactos. Las Pesadas no disparan a adyacentes; los Bolters sí, de frente.","mu"),"ali")
  +panel("mar","Reglas de Misión","p. 15",ul(["Se sale por cualquier **Símbolo de Salida**; no hace falta volver a la entrada.","Si los Marines empiezan dentro de un tablero, el Alien coloca Blips en cada tablero con Marines antes de mover.","Pasillos y tablero nuevos unidos por Mamparos se escanean como una sola sección."])));

R.cmar=()=>`<p class="key">${bd("L")}Legionarios &nbsp; ${bd("C")}Comandante &nbsp; ${bd("R")}Toda la misión &nbsp; ${bd("O")}Un uso &nbsp; Órdenes: ${bd("UPA")}Capítulos que la tienen</p><p class="key">${KEY}</p>`
 +sec("Equipo común a los tres Capítulos · 9 cartas","",`<div class="cg">${cards(COMMON,87,61)}</div>`)
 +sec("Equipo propio de cada Capítulo · 7 cartas por Capítulo","",`<div class="cg chs">${["ult","pun","ang"].map(k=>`<div><h5 class="${k}">${CH[k].n}</h5>${cards(CH[k].eq,87,62)}</div>`).join("")}</div>`)
 +sec("Órdenes · para Legionarios, descartar después de usar · 6 o 7 por Capítulo","",`<div class="cg">${cards(ORD,88,62)}</div>`);
R.celd=()=>`<p class="key">${bd("G")}Guerreros Eldar &nbsp; ${bd("X")}Exarca &nbsp; ${bd("R")}Toda la misión &nbsp; ${bd("O")}Un uso &nbsp; Órdenes: 1 por turno, al inicio, solo para Guerreros</p><p class="key">${KEY}</p>`
 +sec("Cartas de Equipo · 16 cartas","p. 12",`<div class="cg">${cards(EEQ,106,59)}<p class="beg">${f("Empiezas con **4 Cartas de Equipo, 6 de Exarca y 1 Orden**; el nivel de Reconocimiento da más (p. 14).")}</p></div>`)
 +sec("Cartas de Orden · para Guerreros, descartar después de usar","p. 12",`<div class="cg">${cards(EOR,88,62)}</div>`)
 +sec("Cartas de Exarca · elige 6 de 12; cada una es 1 PdV","p. 11",`<div class="cg ex">${cards(EXA,86,78)}</div>`);

/* ---------- hojas de jugador ---------- */
const fields=a=>`<div class="fields">${a.map(([n,w])=>`<span><b>${n}:</b><i style="width:${w}px"></i></span>`).join("")}</div>`;
const chk=(head,rows,al,w)=>tb(["",...head],rows.map(r=>[box,...r]),["c",...al],w&&[32,...w],"chk");
const nums=n=>Array.from({length:n},(_,i)=>`<em class="num">${i+1}</em>`).join("");
const reg=(h,n)=>`<table class="reg"><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${`<tr>${h.map(()=>"<td></td>").join("")}</tr>`.repeat(n)}</tbody></table>`;
const line=(c,lead="")=>`<div class="ln">${box}${lead}<p>${c.ico?ic(c.ico):""}<b>${c.n}</b> ${c.t}</p><span>${c.b?bd(c.b.replace(/[UPA]/g,"")):""}</span></div>`;
const list=(a,split)=>cols(a.slice(0,split).join(""),a.slice(split).join(""),"lines");

function marine(k,dr){const ch=CH[k];
 const leg=`<div class="leg">${`<span>${box}<i class="rl"></i>${box}<small>V</small>${box}<small>G</small></span>`.repeat(dr?6:4)}</div>`;
 const com=panel(k,"Comandante y escuadra","p. 15, 29",`<p class="pdv hp"><b>PdV</b> ${nums(6)} ${box}<small>V</small>${box}<small>G</small></p><p class="opt">${box}Rifle Bolter ${box}Hacha+Pistola<br>${box}Espada+Guante</p>`+p("6 PdV por misión. Si muere: Sargento sin Insignias.","mu")+`<p><b>Legionarios</b></p>${leg}`+(dr?`<p class="mu">Tarántula ${box} VA 4 · 1 PdV. 1 Bolter y 1 Pesada o Devastadora obligatorios. V Vigilancia / G Guardia.</p>`:p("Arma de cada Legionario, bajas (casilla) y tokens V Vigilancia / G Guardia.","mu")));
 const grado=sec("Grado","Misiones p. 8",chk(["Grado","Órdenes","Equipo de Comandante"],[["Sargento",1,1],["Sargento Senioris",2,2],["Teniente",3,3],["Teniente Senioris",4,4],["**Capitán** · gana","—","—"]],["l","c","c"],[76,70,184])+p("Ganar: +1 Grado. 4 Insignias = +1 Grado (no a Capitán). Máx. 4 Órdenes.","mu"));
 const ins=sec("Insignias de honor","Misiones p. 8",chk(["Insignias","Cartas de Equipo"],[["Ninguna",4],[1,5],[2,6],[3,7],["4 o más",8]],["l","c"],[110,221])+`<p class="acc"><b>Acumuladas</b> ${nums(8)}</p>`+p("Máximo 8 Cartas de Equipo. Las de Comandante, según el Grado.","mu"));
 const turn=dr?p("**Devastadoras** (3 rojos, 1 vez por turno, sin Equipo de Armas Pesadas ni Órdenes de disparo doble): **Cañón Láser** {r} ×3 área 2×2, Sobrecarga con 3 dados · **Cañón de Fusión** {r}{r}{r} Lineal menguante · **Cañón de Conversión** {r}{r}{r} Colisión reversiva, Impredecible con 0 · **Tarántula** ({r}{r})×3 área 2×2, mueve o dispara, Sobrecarga con 6. **Mamparos** VA 4: destrúyelos a disparos o cuerpo a cuerpo. Sal por cualquier Símbolo de Salida.","turn")
  :p("**Tu turno:** retira Vigilancia y Guardia → 1 Orden (solo Legionarios) → cada figura: Movimiento + 1 ataque o Acción Táctica → Equipo cuando quieras. **Disparo:** dados − VA = PdV perdidos. **Cuerpo a cuerpo:** gana la tirada mayor (+1 Ímpetu si mueves antes); el perdedor resta su VA. **Vigilancia**: disparas obligatoriamente al primero que entre en el arco. Si te retiras de un enemigo, no atacas. No acabes en una casilla R revelada.","turn");
 const pts=(a)=>`<div class="pts">${a.map(([n,v])=>`<span>${n}<b>${v}</b></span>`).join("")}</div>`;
 const P=[["Gretchin",2],["Orko",3],["Leg. del Caos",5],["... Lanzamisiles",10],["Com. del Caos",10],["Androide",10]];
 const score=sec("Puntuación","p. 46–47",pts(dr?P:[...P,["Dreadnought",25],["Robagenes",0]])+p(dr?"**Objetivo Principal** 30 · Secundario 15.<br>Dreadnought VII 25 · VIII 30 · IX 40 · X 50. Bajas: Bolter −5 · Pesada o Devastadora −10 · Artillero −5 · Tarántula −10 · Comandante −10.":"**Objetivo Principal** 30 · Secundario 15. Bajas: Legionario con Bolter −5 · con Arma Pesada −10 · Comandante −10.","mu"));
 const tec=sec("TEC Marines","Misiones p. 11",chk(["Puntos","Resultado"],[["10 o menos","Sargento sin Insignias"],["11 a 30","+1 Insignia"],["31 a 50","+2 Insignias"],["51 o más","+3 Insignias"]],["l","l"],[112,219])+p("Si ganas la misión, además +1 Grado.","mu"));
 const visor=`<div class="ln">${"<i class='nobx'></i>"}<p>${ic("t")}<b>Visor Asistido</b> ${["B","CA","CP","LM"].map(x=>box+`<small>${x}</small>`).join(" ")} Tras disparar con esa arma, repite un dado.</p><span>${bd("LR")}</span></div>`;
 /* la Bayoneta solo menciona la Escopeta en la hoja de los Ángeles */
 const bay=c=>c.i===1?{...c,t:`Legionarios con Bolter${k==="ang"?" (o Escopeta de Asalto)":""}: +1 dado blanco cuerpo a cuerpo.`}:c;
 const eq=[visor,...COMMON.slice(1).map(c=>line(bay(c))),...ch.eq.map(c=>line(c))];
 const ors=ch.or.map(i=>line({...ORD[i],b:""}));
 const split=Math.ceil(ors.length/2);
 return (k&&`<div class="band-ch"><span>Capítulo · ${ch.n}</span><span>${dr?"Objetivo Dreadnought":"Hoja de mando"}</span></div>`)
  +fields([["Comandante",251],["Jugador",283],["Campaña",276]])+`<div class="hj3">${com}${grado}${ins}</div>`+turn
  +`<div class="hj3">${sec("Registro de campaña","",reg(["Misión","Puntos","Grado","Insig."],dr?3:4))}${score}${tec}</div>`
  +sec("Cartas de Equipo del Capítulo · marca las que llevas","16 cartas",`<p class="key">${ic("t")}Disparo ${ic("k")}Cuerpo a cuerpo ${ic("m")}Movimiento ${ic("s")}Armadura ${ic("h")}PdV ${ic("T")}Táctica ${bd("R")}Toda la misión ${bd("O")}Un uso</p>${list(eq,6)}<p class="mu">Visor Asistido: B Bolter · CA Cañón de Asalto · CP Cañón de Plasma · LM Lanzamisiles. ${bd("L")}Legionarios · ${bd("C")}Comandante (máximo según Grado).</p>`)
  +sec(`Órdenes del Capítulo · ${ors.length} cartas, una por turno, se descartan al usarlas`,"",list(ors,split))}

const J={};
J.alien=()=>fields([["Señor de la Guerra",210],["Jugador",283],["Misión nº",52]])
 +`<div class="hj3">${sec("Rango","Misiones p. 9",chk(["Rango","Sucesos en mano"],[["Renegado del Caos",0],["Guerrero del Caos",1],["Campeón del Caos",2],["Comandante del Caos",3],["**Lord del Caos** · gana","—"]],["l","c"],[180,151])+p("Ganar la misión: +1 Rango. 4 Marcas = +1 Rango (nunca hasta Lord).","mu"))
 +sec("Marcas de Caos","Misiones p. 9",chk(["Marcas de Caos","Refuerzos extra"],[["Ninguna",0],[1,1],[2,2],[3,3],["4 o más",4]],["l","c"],[170,161])+`<p class="acc"><b>Acumuladas</b> ${nums(8)}</p>`+p("Refuerzo extra: símbolo al azar de los que no usa la Misión.","mu"))
 +sec("TEC Alien","Misiones p. 11",chk(["Puntos","Resultado"],[["29 o menos","Vuelves a Renegado sin Marcas"],["30 a 60","+1 Marca"],["61 a 80","+2 Marcas"],["81 o más","+3 Marcas"]],["l","l"],[96,235])+`<p class="pm"><b>Puntos esta misión</b><i></i></p>`+p("Ganas 5 por Legionario (con cualquier arma) y 10 por Comandante; el Principal si fallan, y el Secundario si se leyó y nadie lo cumplió.","mu"))}</div>`
 +p("**Tu turno:** roba y aplica 1 Carta de Sucesos (o juega una de tu mano) → mueve y ataca con todas tus figuras y Blips (5 PMov) → despliega hasta 6 Blips de Refuerzo junto a casillas R de tableros escaneados, uno por casilla (ningún Marine puede acabar en ellas). Al entrar en un arco de **Vigilancia**, te detienes y te disparan.","turn")
 +`<div class="two regr"><div>${sec("Registro de campaña","",reg(["Misión","Puntos","Rango","Marcas"],3))}</div><div>${sec("Rasgos alienígenas","p. 37–45",p("**Pequeño** atraviesa aliens. **Agresivo** con Ímpetu repite un dado. **Táctico** Vigilancia y Guardia. **Líder** roba una Orden. **Dureza** / **Resistente** al ser herido recupera 1 rojo / 1 blanco. **Ágil** diagonal libre. **Desgarrador** si gana, −1 VA por cada 3 rojo. **Gigante** pisa figuras y ve sobre ellas. **Vehículo** dispara en su Arco (Pesadas, nunca a adyacentes); si le atacan cuerpo a cuerpo por sus casillas frontales, antes dispara sus Bolters."))}</div></div>`
 +sec("Fuerzas del Caos","p. 37–45",tb(["Figura","PdV","Mov","VA","Disparo","Cuerpo a cuerpo","Rasgos","Puntos"],[["**Gretchin**",1,8,0,"{w}{w}","{w}{w} −1","Pequeño",2],["**Orko**",1,6,1,"{w}{w}","{w}{w}","Agresivo",3],["**Legionario del Caos**",1,6,2,"{w}{w}","{w}{w}","Táctico",5],["**… con Lanzamisiles**",1,4,2,"{r}{r}","{w}{w}","Táctico",10],["**Comandante del Caos**",1,6,2,"{r}{r}","{w}{w}","Táctico, Líder, Dureza",10],["**Androide**",1,4,2,"{w}{w}{w}","{r}{r}","Resistente",10],["**Robagenes**",1,8,2,"—","{r}{r}","Ágil, Desgarrador",0],["**Dreadnought**",3,4,4,"{w}{w}×2 {r}{r}×2","—","Gigante, Vehículo",25]],["l","c","c","c","l","l","l","c"],[252,62,58,48,185,195,240,88]),"ali flat")
 +sec("Cartas de Sucesos · marca las que tienes en la mano","p. 13, 49",(()=>{const s=(n,t,m,n3)=>`<div class="ln">${box.repeat(n3||1)}<p><b>${n}</b> ${t}</p><span>${m?bd("M"):""}</span></div>`;
  return list([s("Auto Defensa (pasillo)","1 dado rojo a un Marine al azar en un pasillo."),s("Auto Defensa (habitación)","1 dado rojo a un Marine al azar en una habitación."),s("Atracción de Caos","Legionario al azar: con un 3 en 1 rojo pasa a Legionario del Caos y actúa ya. Cuenta como baja."),s("Ataque Sónico","Gretchins y Orkos no mueven ni atacan este turno.",1),s("Llamada a Comandante","Un Marine al azar no usa su Comandante ni Órdenes su próximo turno."),s("Mal funcionamiento de equipo","Un Marine al azar pierde una Carta de Equipo al azar."),s("Fallo de comunicaciones","Un Marine al azar no usa Órdenes su próximo turno."),s("Municiones agotadas","Un Legionario al azar cambia su Arma Pesada por un Bolter; si no quedan, solo cuerpo a cuerpo."),s("Reactor inestable","Un jugador al azar no dispara Armas Pesadas su próximo turno."),s("Robagenes ×3","Coloca un Robagenes no adyacente a Marines; mueve y ataca ya.",0,3),s("Nuevas instrucciones","Un Marine al azar coge 1 Orden más.",1),
   s("Escáner de la Nave Nodriza","Un Marine al azar revela un tablero.",1),s("Trampa explosiva","Un Legionario al azar sufre un disparo de Lanzamisiles."),s("Asalto mecanizado","Androides y Dreadnought mueven el doble y atacan."),s("Control de puertas","Abre o cierra las puertas que quieras."),s("Comunicado de la Nave Nodriza","Se lee el Objetivo Secundario.",1),s("Androide suicida","Tras mover, estalla: 2 rojos a las 8 casillas de alrededor."),s("Élite alienígena","Una figura alienígena actúa dos veces."),s("Gretchin granadero","Un Gretchin lanza una granada como un Lanzamisiles."),s("Plan de combate","Cada Marine coge 1 Orden más.",1),s("Fallo de mecanizados","Androides y Dreadnought no mueven ni disparan; el Dreadnought tampoco responde a ataques.",1),s("Orko mekánico","Un Orko dispara como Cañón de Plasma y se retira."),s("Re-despliegue","Coloca hasta 3 Blips en un tablero escaneado."),s("Frenesí Orko","Los Orkos atacan dos veces cuerpo a cuerpo."),s("Teletransportador alienígena","Intercambia dos figuras alienígenas."),s("Refuerzos alienígenas","Añade 2 símbolos de Refuerzo al azar a tu reserva.")],11)+`<p class="mu">${bd("M")} Suceso favorable a los Marines. Robagenes: hay 3 cartas, marca una casilla por carta.</p>`})(),"suc");
J.eldar=()=>fields([["Exarca",293],["Jugador",283],["Misión nº",52]])
 +`<div class="hj3 eldt">${panel("eld","Exarca","p. 10",`<p><b>PdV</b></p><p class="hp">${nums(10)}</p>`+p("PdV = Cartas de Exarca (6–10).","mu")+`<p><b>Guerreros</b></p><div class="war">${`<span>${box}<i class="rl"></i>${box}<small>O</small></span>`.repeat(9)}</div>`+p("Arma, bajas y O = Ocultación.","mu"))}
 ${sec("Reconocimiento","p. 14",chk(["Nivel","Op. 1","Op. 2","Op. 3","Op. 4","Op. 5"],[["**VENGADOR**","4·6·1","—","—","—","—"],["**CASTIGADOR**","4·7·1","5·6·2","—","—","—"],["**EJECUTOR**","4·8·1","5·7·2","6·6·3","—","—"],["**NÉMESIS**","4·9·1","5·8·2","6·7·3","7·6·4","—"],["**AVATAR**","4·10·1","5·9·2","6·8·3","7·7·4","8·6·5"]],["l","c","c","c","c","c"],[128,57,57,57,57,57])+p("Equipo·Exarca·Órdenes. Eliges opción antes de cada Misión.","mu"))}
 ${sec("TEC Eldar","p. 20",chk(["10 / 5 Eldar","Honores"],[["≤25 / ≤15","Nuevo VENGADOR"],["26–40 / 16–30","Sin cambios"],["41–60 / 31–50","+1 Reconoc."],["61+ / 51+","+2 Reconoc."]],["l","l"],[145,164])+reg(["Misión","Puntos","Reconoc."],3))}</div>`
 +p("**Turno:** retira tus tokens de Ocultación → juega 1 Orden (solo Guerreros; se pierden si muere el Exarca) → cada figura: Movimiento + 1 ataque u Ocultación.<br>**Soltura**, **Reflejos** (anula el Ímpetu rival), **Ocultación** (junto a muro o puerta cerrada y sin ser visto). Bajas: −5 Ligera, −10 Pesada o Exarca.","turn")
 +sec("Cartas de Equipo · 16 cartas","p. 12",`<p class="key">${bd("G")}Guerreros ${bd("X")}Exarca ${ic("t")}Disparo ${ic("k")}Cuerpo a cuerpo ${ic("m")}Movimiento ${ic("s")}Armadura ${ic("h")}PdV ${ic("T")}Táctica ${bd("R")}Toda la misión ${bd("O")}Un uso</p>`
  +list([`<div class="ln"><i class="nobx"></i><p>${ic("t")}<b>Runas Guía</b> ${["CñS","CtS","PP","LB"].map(x=>box+`<small>${x}</small>`).join(" ")} Tras disparar con esa arma, repite un dado.</p><span>${bd("GR")}</span></div>`,...EEQ.slice(1).map(c=>line(c))],6)+`<p class="mu">Runas Guía: CñS Cañón Shuriken · CtS Catapulta Shuriken · PP Proyector Prismático · LB Lanzador Blaster.</p>`)
 +sec("Órdenes · 6 cartas, una por turno, se descartan","p. 12",list(EOR.map(c=>line(c)),3))
 +sec("Cartas de Exarca · elige según tu Reconocimiento","p. 11",list(EXA.map(c=>line(c)),6));

/* ---------- catálogo ---------- */
const FT="Fan-made, uso personal · A una cara; plastificada, con rotulador borrable",FP="Proyecto fan-made para uso personal",VA="VA: Valor de Armadura · PdV: Puntos de Vida · ";
const O="CRUZADA OMEGA 0.4";
/* tk: antetítulo · tt: título · ttag: marca · th: color · cl: acento · fl, fr: pie */
const res=(id,label,tk,tt,ttag,th,cl,fl,fr,body)=>({id,label,tk,tt,ttag,th,cl,fl,fr,body});
const RES=[
 res("turno","Turno y combate","Terminal de mando","Hoja resumen · Turno y combate","1/2","mar","green",VA+"PMov: Puntos de Movimiento · p.: página del Libro de Reglas 0.4",FP,R.turno),
 res("figuras","Figuras, rasgos y puntos","Terminal de mando","Hoja resumen · Figuras, rasgos y puntos","2/2","mar","green","Si muere tu Comandante, la siguiente Misión empiezas con un Sargento y sin Insignias","p.: Libro de Reglas 0.4",R.figuras),
 res("cmar","Cartas Marines","Arsenal del Capítulo","Cartas · Equipo y Órdenes","ARSENAL","mar","mar","PMov: Puntos de Movimiento · VA: Valor de Armadura · LdV: Línea de Visión · PdV: Puntos de Vida",FP,R.cmar),
 res("eldar","Escuadrón Eldar","Ataque Eldar · Archivo del Mundo Astronave","Hoja resumen · Escuadrón Eldar","SENDA DEL<br>GUERRERO","eld","eld",VA+"LdV: Línea de Visión · p.: página del libro Ataque Eldar 0.4",FP,R.eldar),
 res("celd","Cartas Eldar","Ataque Eldar · Relicario del Mundo Astronave","Cartas · Equipo, Órdenes y Exarca","RELICARIO","eld","eld",VA+"LdV: Línea de Visión · p.: página del libro Ataque Eldar 0.4",FP,R.celd),
 res("dread","Armas y Dreadnoughts","Objetivo Dreadnought · Sector 978","Hoja resumen · Armas y Dreadnoughts","FÁBRICA<br>DREADNOUGHT","drd","mar",VA+"LdV: Línea de Visión · p.: página del libro Objetivo Dreadnought 0.4",FP,R.dread)];
const PJ=[["ult","Ultramarines"],["pun","Puños Imperiales"],["ang","Ángeles Sangrientos"],["alien","Alien"],["eldarj","Eldar"]];
function meta(){
 if(S.type==="res")return RES.find(x=>x.id===S.res)||RES[0];
 const id=S.pj;
 if(id==="alien")return{id,tk:"Culto del Caos",tt:"Hoja de jugador · Alien",ttag:"CAOS",th:"cao",cl:"ali",fl:VA+"p.: Libro de Reglas 0.4",fr:FT,body:J.alien};
 if(id==="eldarj")return{id,tk:"Ataque Eldar · Senda del Guerrero",tt:"Hoja de jugador · Eldar",ttag:"HOJA DE<br>EXARCA",th:"eld",cl:"eld",fl:VA+"LdV: Línea de Visión · p.: página del libro Ataque Eldar 0.4",fr:FT,body:J.eldar};
 const n=CH[id].n,d=S.dr;
 return{id,tk:d?"Objetivo Dreadnought · Sector 978":"Terminal de mando",tt:"Hoja de jugador · "+n,ttag:"MARINES",th:id,cl:id,fl:VA+"p.: Libro de Reglas 0.4"+(d?" y Objetivo Dreadnought 0.4":""),fr:FT,body:()=>marine(id,d)}}

const EMB={mar:'<circle cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="18"/><circle cx="32" cy="32" r="8"/><path d="M32 3v58M3 32h58"/><path class="f" d="M32 32L52 11A29 29 0 0 1 61 32z" opacity=".35"/><circle class="f" cx="45" cy="21" r="3.5"/><circle class="f" cx="17" cy="42" r="3"/>',
 eld:'<circle cx="32" cy="32" r="29"/><circle class="f" cx="32" cy="32" r="22"/><path class="h" d="M32 15c11 0 17 8 17 16 0 9-7 14-14 14-6 0-11-4-11-10 0-5 4-9 9-9 4 0 7 3 7 6"/>',
 drd:'<rect x="5" y="5" width="54" height="54" rx="6"/><path class="f" d="M16 14l10 0 22 36H38zM30 14h9l11 18v18zM14 26l15 24H14z"/>'};
const emb=th=>`<svg class="emb" viewBox="0 0 64 64">${EMB[th==="eld"?"eld":th==="drd"?"drd":"mar"]}</svg>`;

/* ---------- hojas de jugador interactivas: casillas, números y campos que se guardan ---------- */
const skey=()=>"cwo-hoja-"+S.pj+(CH[S.pj]&&S.dr?"-dr":"");
function hydrate(sh){
 if(S.type!=="pj")return;
 const key=skey(),d=Object.assign({c:[],t:{}},LS.get(key,{})),on=new Set(d.c);
 const save=()=>LS.set(key,{c:[...on],t:d.t});
 sh.classList.add("live");
 const marks=[...sh.querySelectorAll(".body .bx:not(.key .bx),.body .num")];
 /* grupos en los que solo vale una casilla: grado, insignias, rango, TEC, reconocimiento y arma del comandante */
 const groups=[...sh.querySelectorAll("table.chk,p.opt")].map(g=>[...g.querySelectorAll(".bx")]);
 const paint=(m,i)=>{const v=on.has(i);m.classList.toggle("on",v);m.setAttribute("aria-checked",v);
  const row=m.closest("tr,.ln");if(row)row.classList.toggle("sel",!!row.querySelector(".bx.on"))};
 const toggle=m=>{const i=marks.indexOf(m);
  if(on.has(i))on.delete(i);else{const g=groups.find(x=>x.includes(m));if(g)g.forEach(o=>{const j=marks.indexOf(o);on.delete(j);paint(o,j)});on.add(i)}
  paint(m,i);save()};
 marks.forEach((m,i)=>{m.setAttribute("role","checkbox");m.tabIndex=0;
  const near=m.closest(".ln,tr,label,span,p");
  m.setAttribute("aria-label",m.classList.contains("num")?"Marcar "+m.textContent:((near&&near.textContent.trim().slice(0,60))||"Casilla "+(i+1)));paint(m,i)});
 /* campos de texto en las líneas y en el registro */
 const slots=[...sh.querySelectorAll(".fields i,.rl,.pm i,table.reg td")];
 slots.forEach((el,i)=>{const inp=document.createElement("input");inp.type="text";inp.className="hjin";inp.autocomplete="off";inp.spellcheck=false;
  const lab=el.tagName==="TD"?el.closest("table").querySelectorAll("th")[el.cellIndex].textContent:el.matches(".rl")?"Arma":el.parentElement.textContent.trim().replace(":","");
  inp.setAttribute("aria-label",lab);inp.value=d.t[i]||"";
  inp.addEventListener("input",()=>{if(inp.value)d.t[i]=inp.value;else delete d.t[i];save()});
  if(el.tagName==="TD")el.append(inp);else{inp.style.cssText=el.style.cssText;if(el.matches(".rl"))inp.classList.add("rl");el.replaceWith(inp)}});
 sh.addEventListener("click",e=>{let m=e.target.closest(".bx,.num");
  if(!m){const row=e.target.closest("tr,.ln");if(row){const b=row.querySelectorAll(".bx");if(b.length===1)m=b[0]}}
  if(m&&marks.includes(m))toggle(m)});
 sh.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&marks.includes(e.target)){e.preventDefault();toggle(e.target)}})}
/* borrar pide una segunda pulsación */
function reset(b,after){
 if(!b.classList.contains("sure")){b.classList.add("sure");b.textContent="¿Seguro? Pulsa otra vez";b._t=setTimeout(()=>{b.classList.remove("sure");b.textContent="Reiniciar hoja"},3500);return}
 clearTimeout(b._t);b.classList.remove("sure");b.textContent="Reiniciar hoja";
 try{localStorage.removeItem(skey())}catch(e){}after()}
const rbtn=()=>`<button type="button" class="btn" data-reset>Reiniciar hoja</button>`;

/* ---------- visor ---------- */
const S=Object.assign({type:"res",res:"turno",pj:"ult",dr:false},LS.get("cwo-hojas",{}));
function sheet(){const m=meta();
 return `<div class="sheet tem th-${m.th} c-${m.cl} s-${S.type==="pj"?"pj":m.id}"><i class="frame"></i><i class="haz"></i>
 <header class="sh"><div><p class="kk">${O} · ${m.tk}</p><div class="ttl">${m.tt}</div></div>${emb(m.th)}<span class="tag">${m.ttag}</span></header>
 <div class="body">${m.body()}</div><footer><span>${m.fl}</span><span>${m.fr}</span></footer></div>`}
const chips=(k,list,cur)=>list.map(([v,n])=>`<button type="button" class="chip" data-k="${k}" data-v="${v}" aria-pressed="${cur===v}">${n}</button>`).join("");
/* descarga de la hoja que se ve: [clásica, temática] por hoja, en data/descargas.json */
let DL=null;
const dlb=()=>{const l=DL&&(S.type==="res"?DL.res[S.res]:DL.pj[S.pj+(CH[S.pj]&&S.dr?"-dr":"")]);
 return ["clásica","temática"].map((n,i)=>l&&l[i]?`<a class="btn solid" href="https://drive.google.com/uc?export=download&id=${l[i]}" target="_blank" rel="noopener">Descargar ${n}</a>`:`<span class="btn solid off" aria-disabled="true" title="Descarga pendiente">Descargar ${n}</span>`).join("")};
fetch("data/descargas.json").then(r=>r.json()).then(d=>{DL=d.hojas;const e=host.querySelector(".hjdl");if(e)e.innerHTML=dlb()}).catch(()=>{});
function draw(){
 const res=S.type==="res",ch=!!CH[S.pj];
 host.innerHTML=`<header class="uh"><h2>Hojas resumen y de jugador</h2></header>
 <p class="help">${res?"Las hojas de consulta del juego. Elige una; a pantalla completa se leen mejor.":"Pulsa las casillas y los números para marcarlos y escribe en las líneas: se guarda en este navegador, una hoja por bando. A pantalla completa, «Ampliar» facilita marcar."}</p>
 <div class="hjbar"><span class="lb">Tipo</span>${chips("type",[["res","Hojas resumen"],["pj","Hojas de jugador"]],S.type)}</div>
 <div class="hjbar"><span class="lb">Hoja</span>${res?chips("res",RES.map(x=>[x.id,x.label]),S.res):chips("pj",PJ,S.pj)+(ch?`<button type="button" class="chip alt" data-k="dr" aria-pressed="${S.dr}">Objetivo Dreadnought</button>`:"")}</div>
 <div class="hjact"><button type="button" class="btn" data-full>Ver a pantalla completa</button><span class="hjdl">${dlb()}</span>${res?"":rbtn()}</div>
 <div class="hjfit">${sheet()}</div>`;
 hydrate(host.querySelector(".hjfit>.sheet"));fit()}
function fit(){const w=host.querySelector(".hjfit");if(!w||!w.clientWidth)return;const s=w.firstElementChild,z=Math.min(1,w.clientWidth/1240);
 s.style.transform=`scale(${z})`;s.style.left=Math.max(0,(w.clientWidth-1240*z)/2)+"px";w.style.height=1754*z+"px"}
document.querySelectorAll(".hjlb").forEach(x=>x.remove());
const lb=document.createElement("div");lb.className="hjlb";lb.hidden=true;lb.setAttribute("role","dialog");lb.setAttribute("aria-label","Hoja a pantalla completa");
lb.innerHTML=`<div class="hjtools"><button type="button" class="btn" data-reset>Reiniciar hoja</button><button type="button" class="btn" data-z>Ampliar</button><button type="button" class="btn" data-x>Cerrar ✕</button></div><div class="hjscroll"><div class="hjfit"></div></div>`;
document.body.appendChild(lb);
let big=false;
function fitFull(){if(lb.hidden)return;const sc=lb.querySelector(".hjscroll"),w=sc.firstElementChild,s=w.firstElementChild;
 const z=big?Math.max(1,(sc.clientWidth-4)/1240):Math.min((sc.clientWidth-4)/1240,(sc.clientHeight-4)/1754);
 w.style.width=1240*z+"px";w.style.height=1754*z+"px";s.style.transform=`scale(${z})`;s.style.left="0";
 lb.querySelector("[data-z]").textContent=big?"Ajustar a la pantalla":"Ampliar"}
const full=()=>{lb.querySelector(".hjfit").innerHTML=sheet();hydrate(lb.querySelector(".sheet"));lb.querySelector("[data-reset]").hidden=S.type!=="pj";fitFull()};
const close=()=>{lb.hidden=true;lb.querySelector(".hjfit").innerHTML="";document.documentElement.style.overflow="";draw()};
lb.addEventListener("click",e=>{const r=e.target.closest("[data-reset]");if(r){reset(r,full);return}
 if(e.target.closest("[data-x]")||e.target.classList.contains("hjscroll"))close();else if(e.target.closest("[data-z]")){big=!big;fitFull()}});
addEventListener("keydown",e=>{if(e.key==="Escape"&&!lb.hidden&&lb.isConnected)close()});
host.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.hasAttribute("data-full")){big=false;lb.hidden=false;document.documentElement.style.overflow="hidden";full();return}
 if(b.hasAttribute("data-reset")){reset(b,draw);return}
 const k=b.dataset.k;if(!k)return;if(k==="dr")S.dr=!S.dr;else S[k]=b.dataset.v;LS.set("cwo-hojas",S);draw()});
let lw=0;new ResizeObserver(()=>{if(host.clientWidth!==lw){lw=host.clientWidth;fit()}}).observe(host);
addEventListener("resize",()=>{fit();fitFull()});
draw();
})();
