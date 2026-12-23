/* Cruzada Omega · efectos de sonido sintetizados y música. Desactivados de entrada: el visitante los activa. */
const SFX=(()=>{
  let ctx,master,revIn,nb,on=false,hot=false,rum=null,drn=null,want=false;
  const KEY="cwo-snd",SEL=".hud,.btn,nav a,.chip,.item,.ep",R=Math.random;
  try{want=localStorage.getItem(KEY)==="1"}catch(e){}
  const init=()=>{
    if(ctx){ctx.state==="suspended"&&ctx.resume();return true}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    ctx=new AC();master=ctx.createGain();master.gain.value=.36;
    const mf=ctx.createBiquadFilter();mf.type="lowpass";mf.frequency.value=2300;mf.Q.value=.4;
    const cp=ctx.createDynamicsCompressor();master.connect(mf);mf.connect(cp);cp.connect(ctx.destination);
    // eco de nave vacía: respuesta de ruido que decae y se oscurece
    const len=ctx.sampleRate*3,ir=ctx.createBuffer(2,len,ctx.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<len;i++){y+=((R()*2-1)*Math.pow(1-i/len,2.6)-y)*.1;d[i]=y*2.2}}
    const cv=ctx.createConvolver();cv.buffer=ir;revIn=ctx.createGain();const ro=ctx.createGain();ro.gain.value=.9;
    revIn.connect(cv);cv.connect(ro);ro.connect(master);
    nb=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const n=nb.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=R()*2-1;
    return true};
  const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
  const route=(n,wet)=>{n.connect(master);if(wet){const w=ctx.createGain();w.gain.value=wet;n.connect(w);w.connect(revIn)}};
  const tone=(f,f2,d,v,type="sine",wet=0,a=.004,lp=0)=>{const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();let n=g;
    o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,a,d,v);o.connect(g);
    if(lp){const fl=ctx.createBiquadFilter();fl.type="lowpass";fl.frequency.value=lp;g.connect(fl);n=fl}
    route(n,wet);o.start(t);o.stop(t+a+d+.1)};
  const noise=(d,v,f,q,type="lowpass",wet=0)=>{const t=ctx.currentTime,s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();
    s.buffer=nb;fl.type=type;fl.frequency.value=f;fl.Q.value=q;env(g,t,.006,d,v);s.connect(fl);fl.connect(g);route(g,wet);s.start(t,R());s.stop(t+d+.1)};
  // La música está en sol sostenido (≈52 Hz de base): los efectos se afinan sobre esa nota para que no choquen
  const G1=51.9,G2=103.8,G4=415.3,D2=77.8;
  const thud=(f,d,v)=>tone(f*1.6,f,d,v,"sine",.08,.003);
  const ring=(f,d,v,wet)=>{[[1,1],[2.76,.5]].forEach(([m,k])=>tone(f*m,f*m*.997,d*k,v/m,"sine",wet,.003,500))};
  const ok=f=>on&&ctx&&ctx.state==="running"&&f();
  let lastT=0;const thr=ms=>{const n=performance.now();if(n-lastT<ms)return false;lastT=n;return true};
  const fade=(o,t)=>{if(!o)return;const n=ctx.currentTime;o.g.gain.cancelScheduledValues(n);o.g.gain.setValueAtTime(Math.max(o.g.gain.value,.0001),n);o.g.gain.exponentialRampToValueAtTime(.0001,n+t);o.src.forEach(x=>{try{x.stop(n+t+.05)}catch(e){}})};
  const loop=(freqLp,vol,rise)=>{const t=ctx.currentTime,g=ctx.createGain(),fl=ctx.createBiquadFilter(),s=ctx.createBufferSource();
    s.buffer=nb;s.loop=true;fl.type="lowpass";fl.frequency.value=freqLp;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+rise);
    s.connect(fl);fl.connect(g);route(g,.15);s.start();return{g,src:[s]}};
  // Música de fondo: <audio> en bucle pasado por Web Audio para poder entrar y salir despacio (también en iOS)
  const bgm=document.getElementById("bgm");let msrc=null,mg=null,mwant=true;const MK="cwo-mus",VK="cwo-mv";let vol=70;try{vol=+localStorage.getItem(VK)||70}catch(e){}const mv=()=>.2*Math.pow(vol/100,2);
  try{mwant=localStorage.getItem(MK)!=="0"}catch(e){}
  const TK="cwo-mt";let t0=0;try{t0=+sessionStorage.getItem(TK)||0}catch(e){}
  if(bgm&&t0)bgm.addEventListener("loadedmetadata",()=>{try{bgm.currentTime=t0%(bgm.duration||1e9)}catch(e){}},{once:true});
  const saveT=()=>{try{if(bgm&&!bgm.paused)sessionStorage.setItem(TK,String(bgm.currentTime))}catch(e){}};
  addEventListener("pagehide",saveT);setInterval(saveT,2000);
  const music=(v,quick)=>{if(!ctx||!bgm)return;
    if(!msrc){msrc=ctx.createMediaElementSource(bgm);mg=ctx.createGain();mg.gain.value=.0001;msrc.connect(mg);mg.connect(ctx.destination)}
    const t=ctx.currentTime;mg.gain.cancelScheduledValues(t);mg.gain.setValueAtTime(Math.max(mg.gain.value,.0001),t);
    if(v){bgm.play().catch(()=>{});mg.gain.exponentialRampToValueAtTime(Math.max(mv(),.0002),t+(quick?1:3.5))}
    else{mg.gain.exponentialRampToValueAtTime(.0001,t+1.2);setTimeout(()=>{if(mg.gain.value<.001)bgm.pause()},1400)}};
  const api={
    get on(){return on},
    // blips secos y graves, como el rastreador de movimiento de Aliens: muy cortos, sin música
    tick:()=>ok(()=>{if(!thr(90))return;thud(G2*(.95+R()*.1),.07,.2);noise(.05,.07,320,1)}),
    tickLow:()=>ok(()=>{if(!thr(90))return;thud(G1,.08,.22);noise(.04,.04,240,1)}),
    click:()=>ok(()=>{thud(G1,.2,.34);noise(.08,.12,480,1);ring(G2*2,.5,.07,.2)}),
    // ping del radar: un golpe muy grave y apagado, casi imperceptible
    ping:()=>ok(()=>{tone(G2*1.25,G2*1.1,.28,.045,"sine",.3,.02,200)}),
    // señal de vídeo que se estabiliza (pantalla de terminal). A es la usada; B-E son alternativas para probar
    signal:()=>api.signalA(),
    signalA:()=>ok(()=>{const t=ctx.currentTime,s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();
      // enganche de sincronismo: ruido suave que "rueda" en pulsos cada vez más lentos y débiles, y un golpe sordo al asentarse
      s.buffer=nb;s.loop=true;fl.type="lowpass";fl.frequency.setValueAtTime(3200,t);fl.frequency.exponentialRampToValueAtTime(900,t+.5);
      g.gain.setValueAtTime(.0001,t);
      [[0,.035,.045],[.05,.035,.04],[.11,.04,.034],[.18,.045,.026],[.27,.05,.018],[.38,.06,.01]].forEach(([o,d,v])=>{g.gain.setValueAtTime(.0001,t+o);g.gain.linearRampToValueAtTime(v,t+o+.01);g.gain.linearRampToValueAtTime(.0001,t+o+d)});
      s.connect(fl);fl.connect(g);route(g,.05);s.start(t,R());s.stop(t+.55);
      setTimeout(()=>ok(()=>tone(78,52,.22,.05,"sine",.1,.012,200)),470)}),
    signalB:()=>ok(()=>{[[0,.05],[.14,.035],[.3,.02]].forEach(([o,v])=>setTimeout(()=>ok(()=>tone(95,62,.12,v,"sine",.05,.006,220)),o*1000));noise(.35,.02,1500,.6,"lowpass",.05)}),
    signalC:()=>ok(()=>{for(let i=0;i<7;i++)setTimeout(()=>ok(()=>tone(62,52,.12,.075*(1-i/7.5),"sine",.08,.006,160)),i*75)}),
    signalD:()=>ok(()=>{noise(.025,.09,2200,3,"bandpass",.02);setTimeout(()=>ok(()=>{tone(7800,7800,.2,.012,"sine",0,.04);noise(.18,.015,3000,.7,"lowpass",.03)}),60)}),
    signalE:()=>ok(()=>{noise(.4,.04,1800,.5,"lowpass",.04)}),
    lockOn:()=>ok(()=>{thud(G1,.25,.09)}),
    lost:()=>ok(()=>{noise(.12,.03,500,.8,"bandpass",.1)}),
    heatOn:()=>ok(()=>{if(hot)return;hot=true;
      const a=loop(110,.35,.6),t=ctx.currentTime,g=ctx.createGain(),fl=ctx.createBiquadFilter(),lf=ctx.createOscillator(),lg=ctx.createGain(),
        os=[G1,G1*1.008].map(f=>{const o=ctx.createOscillator();o.type="sawtooth";o.frequency.value=f;o.connect(fl);o.start();return o});
      fl.type="lowpass";fl.frequency.value=140;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.07,t+.8);
      lf.frequency.value=.3;lg.gain.value=.04;lf.connect(lg);lg.connect(g.gain);lf.start();fl.connect(g);route(g,.15);
      rum={g:a.g,src:a.src,sub:{g,src:[...os,lf]}};
      const pop=()=>{if(!hot)return;noise(.05,.09,700+R()*500,2,"bandpass",.15);if(R()<.1)tone(D2,G1,1.3,.07,"sine",.6,.2,300);setTimeout(pop,90+R()*300)};pop()}),
    heatOff:()=>{hot=false;if(rum&&ctx){fade(rum,.5);fade(rum.sub,.5);rum=null}},
    setVol(v){vol=v;try{localStorage.setItem(VK,String(v))}catch(e){}if(mg&&mwant&&on)mg.gain.setTargetAtTime(Math.max(mv(),.0002),ctx.currentTime,.15)},
    music:{get want(){return mwant},set(v){mwant=v;try{localStorage.setItem(MK,v?"1":"0")}catch(e){}if(on)music(v);mbtn.setAttribute("aria-pressed",v)}},
    set(v){want=v;try{localStorage.setItem(KEY,v?"1":"0")}catch(e){}
      if(v){if(!init())return;on=true;thud(G2,.3,.3);setTimeout(()=>ok(()=>tone(G4,G4*.985,.13,.15,"sine",.1,.004,900)),160);if(mwant)music(true)}
      else{if(on&&ctx)thud(G1,.25,.22);api.heatOff();if(drn){fade(drn,.5);fade(drn.extra,.5);drn=null}if(msrc)music(false);on=false}
      btn.setAttribute("aria-pressed",v);btn.setAttribute("aria-label",v?"Desactivar sonido":"Activar sonido")}
  };
  const btn=document.getElementById("snd"),mbtn=document.getElementById("mus");
  btn.addEventListener("click",()=>api.set(!(btn.getAttribute("aria-pressed")==="true")));
  const vs=document.getElementById("mvol");vs.value=vol;vs.addEventListener("input",()=>api.setVol(+vs.value));mbtn.setAttribute("aria-pressed",mwant);mbtn.addEventListener("click",()=>{if(!on&&!(btn.getAttribute("aria-pressed")==="true"))api.set(true);api.music.set(!mwant)});
  if(want){btn.setAttribute("aria-pressed","true");btn.setAttribute("aria-label","Desactivar sonido");
    // Al cambiar de página se reanuda solo (el navegador ya conoce al visitante); si lo bloquea, espera al primer gesto
    const go=()=>{if(!want)return;if(init()){on=true;if(mwant){bgm.preload="auto";if(!msrc||bgm.paused)music(true,true)}}};
    const arm=()=>{go();if(ctx&&ctx.state==="running"&&(!mwant||!bgm.paused)){removeEventListener("pointerdown",arm,true);removeEventListener("keydown",arm,true);removeEventListener("touchstart",arm,true)}};
    go();addEventListener("pointerdown",arm,true);addEventListener("keydown",arm,true);addEventListener("touchstart",arm,true)}
  // sonidos de la interfaz: ratón sobre cajas, botones, chips y piezas; en pantallas táctiles, al tocar
  let last=null;
  document.addEventListener("pointerover",e=>{if(!on||e.pointerType!=="mouse")return;const t=e.target.closest(SEL);if(!t||t===last||t.closest(".stage"))return;last=t;t.matches("nav a,.chip")?api.tickLow():api.tick()});
  document.addEventListener("pointerout",e=>{if(last&&!last.contains(e.relatedTarget))last=null});
  document.addEventListener("pointerdown",e=>{if(!on)return;const t=e.target.closest(SEL);if(!t||t.closest(".stage"))return;if(e.pointerType!=="mouse")api.tick();else if(t.matches(".btn"))api.click()},true);
  document.addEventListener("visibilitychange",()=>{if(!ctx)return;document.hidden?ctx.suspend():on&&ctx.resume()});
  return api})();
window.cwoSFX=SFX;
