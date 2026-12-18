/* ============================================================
   Buscador del sitio — funciona sobre cualquier .searchbar.
   Busca en BUSCADOR (js/buscador.js, que se descarga
   solo la primera vez que alguien toca el buscador): categorías, guías y páginas.
   Ignora tildes y mayúsculas, y entiende sinónimos (las palabras
   clave de cada categoría están en fuente/datos/extras.js).
   ============================================================ */
(function(){
  const RUTA_INDICE = (document.currentScript && document.currentScript.dataset.indice) || "/js/buscador.js";
  let indice = [], pedido = null;
  // Descarga el índice una sola vez; si falla, el buscador ofrece WhatsApp en vez de resultados
  function cargar(){
    if (pedido) return pedido;
    pedido = new Promise(listo => {
      const s = document.createElement("script");
      s.src = RUTA_INDICE; s.async = true;
      s.onload = s.onerror = () => {
        if (typeof BUSCADOR !== "undefined") indice = BUSCADOR.map(x => ({ x, titulo: palabrasDe(norm(x.t)), texto: palabrasDe(x.k) }));
        listo();
      };
      document.head.appendChild(s);
    });
    return pedido;
  }

  const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const escapar = s => String(s).replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  const VACIAS = new Set(["de","del","la","el","los","las","un","una","para","en","con","y","o","mi","que"]);
  const palabrasDe = t => t.split(/[^a-z0-9]+/).filter(Boolean);
  // raíces cortas ("red") exigen palabra exacta; las largas aceptan prefijo ("perr" → perro, perros)
  const coincide = (lista, palabra, raiz) => lista.some(t => raiz.length >= 4 ? t.startsWith(raiz) : (t === raiz || t === palabra));

  function buscar(consulta){
    const palabras = norm(consulta).split(/[^a-z0-9]+/).filter(p => p.length > 1 && !VACIAS.has(p));
    if (!palabras.length) return [];
    const resultados = indice
      .map(({ x, titulo, texto }) => {
        let puntos = 0, halladas = 0;
        for (const p of palabras){
          const raiz = p.length > 4 ? p.replace(/(es|s)$/, "") : p;   // "parques" también encuentra "parque"
          if (coincide(titulo, p, raiz)) { puntos += 3; halladas++; }  // compara por palabra, no por trozos
          else if (coincide(texto, p, raiz)) { puntos += 1; halladas++; }
        }
        return { x, puntos, halladas };
      });
    const mejor = Math.max(0, ...resultados.map(r => r.halladas));    // solo lo que cumple más palabras de la búsqueda
    return resultados
      .filter(r => r.halladas > 0 && r.halladas === mejor)
      .sort((a, b) => b.puntos - a.puntos)
      .slice(0, 7)
      .map(r => r.x);
  }

  document.querySelectorAll(".searchbar").forEach(caja => {
    const entrada = caja.querySelector(".js-search-input");
    const lista = caja.querySelector(".searchbar__results");
    if (!entrada || !lista) return;
    let espera = null;

    function enlaceWhatsApp(consulta){
      if (typeof CONFIG === "undefined") return "/contacto/";
      return "https://wa.me/" + CONFIG.phone + "?text=" + encodeURIComponent("Hola 👋, en la página busqué: " + consulta);
    }

    function pintar(resultados, consulta){
      if (!consulta.trim()){ lista.hidden = true; lista.innerHTML = ""; return; }
      if (!resultados.length){
        lista.innerHTML = '<div class="searchbar__empty">No encontramos «' + escapar(consulta) + '». ' +
          '<a class="searchbar__wa" href="' + enlaceWhatsApp(consulta) + '" target="_blank" rel="noopener">Pregúntanos por WhatsApp →</a></div>';
      } else {
        lista.innerHTML = resultados.map(r =>
          '<a href="' + r.u + '"><span class="thumb">' + (r.i ? '<img src="' + r.i + '" alt="" loading="lazy">' : r.g) + '</span>' +
          '<span><b>' + escapar(r.t) + '</b><small>' + escapar(r.s) + '</small></span></a>').join("");
      }
      lista.hidden = false;
    }

    ["pointerenter", "touchstart"].forEach(ev => caja.addEventListener(ev, cargar, { once: true, passive: true }));
    entrada.addEventListener("input", () => {
      clearTimeout(espera);
      espera = setTimeout(() => cargar().then(() => pintar(buscar(entrada.value), entrada.value)), 110);
    });
    entrada.addEventListener("focus", () => cargar().then(() => { if (entrada.value.trim()) pintar(buscar(entrada.value), entrada.value); }));

    entrada.addEventListener("keydown", e => {
      const enlaces = [...lista.querySelectorAll("a:not(.searchbar__wa)")];
      let i = enlaces.findIndex(a => a.classList.contains("is-active"));
      if (e.key === "ArrowDown" || e.key === "ArrowUp"){
        if (!enlaces.length) return;
        e.preventDefault();
        if (i >= 0) enlaces[i].classList.remove("is-active");
        i = e.key === "ArrowDown" ? (i + 1) % enlaces.length : (i - 1 + enlaces.length) % enlaces.length;
        enlaces[i].classList.add("is-active");
      } else if (e.key === "Escape"){
        lista.hidden = true; entrada.blur();
      }
    });

    caja.querySelector("form").addEventListener("submit", e => {
      e.preventDefault();
      cargar().then(() => {
        const activo = lista.querySelector("a.is-active") || lista.querySelector("a:not(.searchbar__wa)");
        const primero = activo ? activo.getAttribute("href") : (buscar(entrada.value)[0] || {}).u;
        if (primero) location.href = primero; else pintar([], entrada.value);
      });
    });

    document.addEventListener("click", e => { if (!caja.contains(e.target)) lista.hidden = true; });
  });
})();
