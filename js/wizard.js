/* ============================================================
   Configurador "¿Qué parque necesitas?" — solo corre si existe #configurador
   ============================================================ */
(function(){
  const box = document.getElementById("configurador");
  if(!box) return;

  const RULES = {
    conjunto:{ "1-5":"casas-de-muneca", "5-12":"parques-infantiles-americanos", "1-12":"parques-linea-diamante", "adultos":"parques-biosaludables" },
    colegio: { "1-5":"parques-tipo-escolar", "5-12":"parques-infantiles-americanos", "1-12":"parques-linea-diamante", "adultos":"parques-biosaludables" },
    publico: { "1-5":"parques-idrd", "5-12":"parques-idrd", "1-12":"parques-linea-diamante", "adultos":"parques-biosaludables" },
    otro:    { "1-5":"casas-de-muneca", "5-12":"parques-infantiles-americanos", "1-12":"parques-linea-diamante", "adultos":"parques-calistenia" }
  };

  const state = { espacio:null, edad:null };
  const steps = [...box.querySelectorAll("[data-step]")];
  const dots = [...box.querySelectorAll("[data-step-dot]")];
  const backBtn = box.querySelector("#wz-back");
  const restartLink = box.querySelector("#wz-restart");

  function showStep(n){
    steps.forEach(s=>{ s.hidden = String(n) !== s.dataset.step; });
    dots.forEach(d=>{
      const dn = +d.dataset.stepDot;
      d.classList.toggle("on", dn===n);
      d.classList.toggle("done", dn<n);
    });
    restartLink.style.display = n===1 ? "none" : "inline-flex";
  }

  box.querySelectorAll('[data-step="1"] .wizard__opt').forEach(btn=>{
    btn.addEventListener("click",()=>{
      state.espacio = btn.dataset.value;
      showStep(2);
    });
  });

  box.querySelectorAll('[data-step="2"] .wizard__opt').forEach(btn=>{
    btn.addEventListener("click",()=>{
      state.edad = btn.dataset.value;
      renderResult();
      showStep(3);
    });
  });

  if(backBtn) backBtn.addEventListener("click",()=>showStep(1));
  if(restartLink) restartLink.addEventListener("click",(e)=>{ e.preventDefault(); state.espacio=null; state.edad=null; showStep(1); });

  function renderResult(){
    const slug = (RULES[state.espacio] && RULES[state.espacio][state.edad]) || "parques-infantiles-americanos";
    const data = (typeof LINEAS !== "undefined") ? LINEAS[slug] : null;
    const glyphEl = box.querySelector("#wz-glyph");
    const titleEl = box.querySelector("#wz-title");
    const descEl = box.querySelector("#wz-desc");
    const verEl = box.querySelector("#wz-cta-ver");
    if(data){
      glyphEl.innerHTML = data.g;
      titleEl.textContent = data.t;
      descEl.textContent = data.d;
      verEl.href = data.u;
    }
    if(window.confettiBurst){
      const r = box.getBoundingClientRect();
      confettiBurst(r.left + r.width/2, r.top + 120);
    }
  }

  showStep(1);
})();
