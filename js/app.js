/* ============================================================
   PARQUES INFANTILES BOGOTÁ — Interacciones compartidas
   Se incluye en todas las páginas. Cada bloque se protege con
   comprobaciones para que funcione aunque la página no tenga
   ese elemento (header, hero, faq, wizard, etc).
   ============================================================ */

/* ---- CONFIGURACIÓN — EDITA AQUÍ TUS DATOS REALES ---- */
const CONFIG = {
  phone: "573176476027",            // WhatsApp SIN espacios, con código país (57 = Colombia)
  phoneDisplay: "+57 317 647 6027",
  phoneAlt: "573165258805",         // Teléfono/línea fija de ventas
  phoneAltDisplay: "316 525 8805",
  email: "ventas@parquesinfantilesbogota.com",
  waMessage: "Hola 👋, vengo de la página web y quiero cotizar un parque infantil."
};

/* ---- Aplica CONFIG a toda la página ---- */
(function applyConfig(){
  const waHref = "https://wa.me/" + CONFIG.phone + "?text=" + encodeURIComponent(CONFIG.waMessage);
  document.querySelectorAll(".js-wa, [data-wa]").forEach(a=>{ a.href=waHref; a.target="_blank"; a.rel="noopener"; });
  document.querySelectorAll(".js-tel").forEach(a=>a.href="tel:+"+CONFIG.phone);
  document.querySelectorAll(".js-mail").forEach(a=>{ if(!a.getAttribute("href")) a.href="mailto:"+CONFIG.email; });
  document.querySelectorAll(".js-phone-txt").forEach(el=>el.textContent=CONFIG.phoneDisplay);
  const y=document.getElementById("year"); if(y) y.textContent=new Date().getFullYear();
})();

/* ---- Menú móvil ---- */
(function mobileMenu(){
  const burger=document.getElementById("burger"), scrim=document.getElementById("scrim");
  if(!burger || !scrim) return;
  function toggleMenu(open){ document.body.classList.toggle("menu-open",open); burger.setAttribute("aria-expanded",open?"true":"false"); }
  burger.addEventListener("click",()=>toggleMenu(!document.body.classList.contains("menu-open")));
  scrim.addEventListener("click",()=>toggleMenu(false));
  document.querySelectorAll("#mobile a").forEach(a=>a.addEventListener("click",()=>toggleMenu(false)));
  document.addEventListener("keydown",e=>{if(e.key==="Escape")toggleMenu(false)});
})();

/* ---- "Cotizar gratis" del header / líneas → enfoca el formulario si existe ---- */
document.querySelectorAll(".js-cotizar").forEach(a=>{
  a.addEventListener("click",()=>{
    setTimeout(()=>{ const n=document.getElementById("q-nombre"); if(n) n.focus({preventScroll:true}); }, 600);
  });
});

/* ---- Header + back-to-top al hacer scroll ---- */
(function headerScroll(){
  const header=document.querySelector(".header"), totop=document.getElementById("totop");
  if(!header) return;
  // Al bajar, el encabezado se reduce a una sola barra delgada ("compacto"). Con margen entre 60 y 220 px
  // para que no parpadee al cambiar de alto.
  function onScroll(){
    const y=window.scrollY; header.classList.toggle("scrolled",y>20);
    if(y>220) header.classList.add("compacto"); else if(y<60) header.classList.remove("compacto","buscando");
    if(totop) totop.classList.toggle("show",y>700);
  }
  // Lupa de la barra compacta: abre el buscador debajo de la barra
  const lupa=header && header.querySelector(".header-lupa");
  if(lupa) lupa.addEventListener("click",()=>{
    header.classList.toggle("buscando");
    const inp=header.querySelector(".js-search-input"); if(header.classList.contains("buscando")&&inp) inp.focus();
  });
  window.addEventListener("scroll",onScroll,{passive:true}); onScroll();
  if(totop) totop.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
})();

/* ---- Reveal con respaldos ---- */
(function reveal(){
  const reveals=[...document.querySelectorAll(".reveal")];
  if(!reveals.length) return;
  const io=new IntersectionObserver((entries)=>{ entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); },{threshold:.12,rootMargin:"0px 0px -8% 0px"});
  reveals.forEach(el=>io.observe(el));
  function revealInView(){ const vh=window.innerHeight||800; for(const el of reveals){ if(!el.classList.contains("in") && el.getBoundingClientRect().top < vh*0.95){ el.classList.add("in"); io.unobserve(el); } } }
  window.addEventListener("load",revealInView);
  window.addEventListener("scroll",revealInView,{passive:true});
  revealInView();
})();

/* ---- Contadores ---- */
(function counters(){
  const counts=document.querySelectorAll("[data-count]");
  if(!counts.length) return;
  const cio=new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(!e.isIntersecting) return;
      const el=e.target, target=+el.dataset.count;
      if(matchMedia("(prefers-reduced-motion:reduce)").matches){ el.textContent=target; cio.unobserve(el); return; }
      const dur=1400, t0=performance.now();
      const tick=now=>{ const p=Math.min((now-t0)/dur,1); el.textContent=Math.round((1-Math.pow(1-p,3))*target); if(p<1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick); cio.unobserve(el);
    });
  },{threshold:.5});
  counts.forEach(c=>cio.observe(c));
})();

/* ---- Scrollspy (solo si hay anclas .menu a con # en esta página) ---- */
(function scrollspy(){
  const navLinks=[...document.querySelectorAll(".menu > li > a[href^='#']")];
  const sections=navLinks.map(a=>document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if(!sections.length) return;
  const spy=new IntersectionObserver((entries)=>{ entries.forEach(e=>{ if(e.isIntersecting){ const id="#"+e.target.id; navLinks.forEach(a=>a.classList.toggle("active",a.getAttribute("href")===id)); } }); },{rootMargin:"-45% 0px -50% 0px"});
  sections.forEach(s=>spy.observe(s));
})();

/* ---- Parallax del hero (solo escritorio) ---- */
(function parallax(){
  const shapes=[...document.querySelectorAll(".shape")];
  const hero=document.querySelector(".hero, .pagehero");
  if(!shapes.length || !hero || !matchMedia("(min-width:980px)").matches || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  hero.addEventListener("mousemove",(e)=>{
    const r=hero.getBoundingClientRect(), cx=(e.clientX-r.left)/r.width-.5, cy=(e.clientY-r.top)/r.height-.5;
    shapes.forEach(s=>{ const d=+s.dataset.depth||14; s.style.transform=`translate(${cx*d}px,${cy*d}px)`; });
  });
  hero.addEventListener("mouseleave",()=>shapes.forEach(s=>s.style.transform=""));
})();

/* ---- Carrusel del hero ---- */
document.querySelectorAll(".hero-carousel").forEach(car=>{
  const slides=[...car.querySelectorAll(".hc-slide")];
  if(slides.length<2) return;
  const dotsWrap=car.querySelector(".hc-dots");
  let idx=0, timer=null;
  slides.forEach((s,i)=>{
    const b=document.createElement("button");
    b.className="hc-dot"+(i===0?" is-active":""); b.type="button"; b.setAttribute("aria-label","Foto "+(i+1));
    b.addEventListener("click",()=>{ go(i); restart(); });
    dotsWrap.appendChild(b);
  });
  const dots=[...dotsWrap.children];
  function go(n){ slides[idx].classList.remove("is-active"); dots[idx].classList.remove("is-active");
    idx=(n+slides.length)%slides.length;
    slides[idx].classList.add("is-active"); dots[idx].classList.add("is-active"); }
  function start(){ if(matchMedia("(prefers-reduced-motion:reduce)").matches) return; timer=setInterval(()=>go(idx+1),3800); }
  function restart(){ clearInterval(timer); start(); }
  car.addEventListener("mouseenter",()=>clearInterval(timer));
  car.addEventListener("mouseleave",start);
  start();
});

/* ---- Hero de la portada: fotos a pantalla completa con fundido ---- */
document.querySelectorAll(".hero2").forEach(hero=>{
  const slides=[...hero.querySelectorAll(".hero2__slide")];
  const cap=hero.querySelector(".hero2__caption"), dotsWrap=hero.querySelector(".hero2__dots");
  if(!slides.length) return;
  let idx=0, timer=null;
  const pintar=()=>{ if(cap) cap.textContent=slides[idx].dataset.titulo||""; };
  pintar();
  if(slides.length<2) return;
  slides.forEach((s,i)=>{
    const b=document.createElement("button");
    b.type="button"; b.setAttribute("role","tab"); b.setAttribute("aria-label","Foto "+(i+1)); b.setAttribute("aria-selected",i===0?"true":"false");
    b.addEventListener("click",()=>{ go(i); restart(); });
    dotsWrap.appendChild(b);
  });
  const dots=[...dotsWrap.children];
  function go(n){
    slides[idx].classList.remove("is-active"); dots[idx].setAttribute("aria-selected","false");
    idx=(n+slides.length)%slides.length;
    const img=slides[idx].querySelector("img"); if(img) img.loading="eager";
    slides[idx].classList.add("is-active"); dots[idx].setAttribute("aria-selected","true"); pintar();
  }
  function start(){ if(matchMedia("(prefers-reduced-motion:reduce)").matches) return; clearInterval(timer); timer=setInterval(()=>go(idx+1),6000); }
  function restart(){ clearInterval(timer); start(); }
  hero.addEventListener("mouseenter",()=>clearInterval(timer));
  hero.addEventListener("mouseleave",start);
  document.addEventListener("visibilitychange",()=>document.hidden?clearInterval(timer):start());
  // precarga la siguiente foto cuando la página ya cargó
  addEventListener("load",()=>{ const im=slides[1]&&slides[1].querySelector("img"); if(im) im.loading="eager"; });
  start();
});

/* ---- Guías: barra de progreso de lectura ---- */
(function(){
  const barra=document.querySelector(".leer-progreso span"), art=document.querySelector(".guia-texto");
  if(!barra||!art) return;
  let pendiente=false;
  function pintar(){
    pendiente=false;
    const r=art.getBoundingClientRect(), total=r.height-innerHeight;
    const p=total>0?Math.min(1,Math.max(0,-r.top/total)):1;
    barra.style.transform="scaleX("+p+")";
  }
  addEventListener("scroll",()=>{ if(!pendiente){ pendiente=true; requestAnimationFrame(pintar); } },{passive:true});
  pintar();
})();

/* ---- FAQ acordeón ---- */
document.querySelectorAll(".faq__item").forEach(item=>{
  const q=item.querySelector(".faq__q");
  q.addEventListener("click",()=>{
    const open=item.classList.toggle("open");
    q.setAttribute("aria-expanded",open?"true":"false");
  });
});

/* ---- Formulario de contacto → correo (igual que el sitio anterior) ----
   Versión de prueba en Netlify: Netlify Forms (form-name). Hosting definitivo: /enviar.php.
   Al enviarse bien manda a Analytics el evento submit_lead_form, el mismo que registraba el sitio anterior. */
document.querySelectorAll(".quote-form").forEach(form=>{
  const cargado=form.querySelector('[name="cargado"]'); if(cargado) cargado.value=String(Date.now());
  const ok=form.querySelector(".form-ok"), err=form.querySelector(".form-error"), btn=form.querySelector('[type="submit"]');
  form.addEventListener("submit",e=>{
    e.preventDefault();
    if(!form.checkValidity()){ form.reportValidity(); return; }
    if(ok) ok.classList.remove("show"); if(err) err.classList.remove("show");
    const datos=new URLSearchParams(new FormData(form));
    if(form.getAttribute("name")) datos.set("form-name",form.getAttribute("name"));
    const txt=btn?btn.textContent:""; if(btn){ btn.disabled=true; btn.textContent="Enviando…"; }
    fetch(form.getAttribute("action")||location.pathname,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded","Accept":"application/json"},body:datos.toString()})
      .then(r=>{ if(!r.ok) throw new Error(r.status); })
      .then(()=>{
        // Botón para seguir por WhatsApp con los datos ya escritos (el correo ya se envió)
        const wa=form.querySelector(".form-ok__wa");
        if(wa){
          const g=n=>(datos.get(n)||"").trim();
          let t="Hola 👋, acabo de enviar el formulario de la página web.\n\n• Nombre: "+g("nombre")+"\n• Empresa: "+g("empresa")+"\n• Celular: "+g("celular");
          if(g("mensaje")) t+="\n• Mensaje: "+g("mensaje");
          wa.href="https://wa.me/"+CONFIG.phone+"?text="+encodeURIComponent(t);
        }
        form.querySelectorAll("input:not([type=hidden]):not([type=checkbox]),textarea").forEach(el=>el.value="");
        form.querySelectorAll("input[type=checkbox]").forEach(el=>el.checked=false);
        if(ok) ok.classList.add("show");
        const r=form.getBoundingClientRect(); confettiBurst(r.left+r.width/2, r.top+40);
        if(typeof gtag==="function") gtag("event","submit_lead_form",{form_name:"contacto"});
      })
      .catch(()=>{ if(err) err.classList.add("show"); })
      .finally(()=>{ if(btn){ btn.disabled=false; btn.textContent=txt; } });
  });
});

/* ---- Confeti ---- */
const CONFETTI_COLORS=["#7ed321","#c13fc9","#2dd4e3","#5c9e00","#8a2a91","#0e93a0"];
function confettiBurst(x,y){
  if(matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  for(let i=0;i<26;i++){
    const c=document.createElement("i"); c.className="confetti";
    c.style.background=CONFETTI_COLORS[i%CONFETTI_COLORS.length]; c.style.left=x+"px"; c.style.top=y+"px";
    document.body.appendChild(c);
    const ang=Math.random()*Math.PI*2, vel=4+Math.random()*7;
    let vx=Math.cos(ang)*vel, vy=Math.sin(ang)*vel-6, px=x, py=y, rot=Math.random()*360, life=0;
    (function anim(){ life++; vy+=.32; px+=vx; py+=vy; rot+=12;
      c.style.transform=`translate(${px-x}px,${py-y}px) rotate(${rot}deg)`; c.style.opacity=String(Math.max(0,1-life/60));
      if(life<60) requestAnimationFrame(anim); else c.remove();
    })();
  }
}
document.querySelectorAll(".js-confetti").forEach(btn=>{
  btn.addEventListener("click",()=>{ const r=btn.getBoundingClientRect(); confettiBurst(r.left+r.width/2, r.top+r.height/2); });
});

/* ---- Menú móvil: submenús plegables (details/summary ya nativos, no requiere JS) ---- */

/* ---- Visor de fotos (galerías): abre la foto completa, con flechas y teclado ---- */
(function visor(){
  const caja = document.getElementById("visor");
  const enlaces = [...document.querySelectorAll("a[data-visor]")];
  if (!caja || !enlaces.length) return;
  const img = caja.querySelector("img"), pie = caja.querySelector("figcaption");
  let actual = 0, foco = null;

  function mostrar(i){
    actual = (i + enlaces.length) % enlaces.length;
    const a = enlaces[actual], mini = a.querySelector("img");
    img.src = a.getAttribute("href");
    img.alt = mini ? mini.alt : "";
    pie.textContent = (mini ? mini.alt : "") + "  ·  " + (actual + 1) + " / " + enlaces.length;
  }
  function abrir(i){
    foco = document.activeElement;
    mostrar(i);
    caja.hidden = false;
    document.body.classList.add("visor-abierto");
    caja.querySelector(".visor__x").focus();
  }
  function cerrar(){
    caja.hidden = true;
    img.removeAttribute("src");
    document.body.classList.remove("visor-abierto");
    if (foco) foco.focus();
  }

  enlaces.forEach((a, i) => a.addEventListener("click", e => { e.preventDefault(); abrir(i); }));
  caja.querySelector(".visor__x").addEventListener("click", cerrar);
  caja.querySelector(".visor__nav--ant").addEventListener("click", () => mostrar(actual - 1));
  caja.querySelector(".visor__nav--sig").addEventListener("click", () => mostrar(actual + 1));
  caja.addEventListener("click", e => { if (e.target === caja) cerrar(); });
  document.addEventListener("keydown", e => {
    if (caja.hidden) return;
    if (e.key === "Escape") cerrar();
    else if (e.key === "ArrowLeft") mostrar(actual - 1);
    else if (e.key === "ArrowRight") mostrar(actual + 1);
  });
  let x0 = null;
  caja.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  caja.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
  });
})();

/* Clips del proceso de fabricación (video corto, sin sonido, en bucle).
   Se descargan y se reproducen solo cuando entran en pantalla y se pausan al salir.
   Con "reducir movimiento" quedan quietos con su póster y se pueden reproducir con el botón. */
(function(){
  const clips = document.querySelectorAll("video.js-clip");
  if (!clips.length) return;
  const quieto = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reproducir = v => {
    if (!v.getAttribute("src")) v.src = v.dataset.src;
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  };
  clips.forEach(v => {
    const caja = v.parentElement, b = caja.querySelector(".clip__btn");
    const estado = () => {
      caja.classList.toggle("is-pausado", v.paused);
      if (b) b.setAttribute("aria-label", v.paused ? "Reproducir video" : "Pausar video");
    };
    v.addEventListener("play", estado);
    v.addEventListener("pause", estado);
    if (!b) return;
    b.hidden = false;
    b.addEventListener("click", () => {
      if (v.paused) { v.dataset.usuario = ""; reproducir(v); }
      else { v.dataset.usuario = "pausa"; v.pause(); }
    });
  });
  if (quieto || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(entradas => entradas.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (v.dataset.usuario !== "pausa") reproducir(v); }
    else if (!v.paused) v.pause();
  }), { rootMargin: "150px 0px" });
  clips.forEach(v => io.observe(v));
})();
