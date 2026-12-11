/* Página de Sonia: cuenta regresiva, frases, revelación, historias, mosaico y canción */
(function () {
  const C = window.CUMPLE, U = window.Cumple;
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const simular = params.get("simular"); // "revelado" | "pronto" | "vacio"  (solo pruebas, ver README)
  const DEMO = !!simular;

  /* ---------------- Frases rotativas (sin repetir hasta agotar) ---------------- */
  const FRASES = [
    "Estamos preparando una sorpresa por ser la mejor mamá.",
    "Estamos preparando una sorpresa por ser la mejor hermana.",
    "Estamos preparando una sorpresa por ser la mejor esposa.",
    "Estamos preparando una sorpresa por ser la mejor amiga.",
    "Estamos preparando una sorpresa por ser la mejor tía.",
    "Estamos preparando una sorpresa por ser la mejor abuela.",
    "Estamos preparando una sorpresa por ser la que nunca se olvida de nadie.",
    "Estamos preparando una sorpresa por todas las veces que nos esperó despierta.",
    "Estamos preparando una sorpresa por ese abrazo que lo arregla todo.",
    "Estamos preparando una sorpresa por tu risa, que se escucha desde lejos.",
    "Estamos preparando una sorpresa por tu cumpleaños.",
    "Feliz cumpleaños, mamá. Lo mejor llega esta noche.",
    "Algo especial llega para ti hoy.",
    "Hoy es tu día, y alguien está guardando un secreto.",
    "Tu familia te está preparando algo por tu cumpleaños. Paciencia…",
    "Un regalo de cumpleaños se está armando con mucho cariño."
  ];
  function siguienteFrase() {
    const K = "cumple_frases_cola", KU = "cumple_frase_ultima";
    let cola = [], ultima = -1;
    try { cola = JSON.parse(localStorage.getItem(K) || "[]"); ultima = +localStorage.getItem(KU); } catch (e) {}
    cola = Array.isArray(cola) ? cola.filter(i => Number.isInteger(i) && i >= 0 && i < FRASES.length) : [];
    if (!cola.length) {
      cola = FRASES.map((_, i) => i);
      for (let i = cola.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cola[i], cola[j]] = [cola[j], cola[i]]; }
      if (cola[0] === ultima && cola.length > 1) [cola[0], cola[1]] = [cola[1], cola[0]];
    }
    const i = cola.shift();
    try { localStorage.setItem(K, JSON.stringify(cola)); localStorage.setItem(KU, String(i)); } catch (e) {}
    return FRASES[i];
  }
  const fraseEl = $("frase");
  fraseEl.textContent = siguienteFrase();
  fraseEl.classList.add("frase-entra");

  /* ---------------- Cuenta regresiva ---------------- */
  let objetivo = new Date(C.REVELACION).getTime();
  let desfase = 0;
  const ahora = () => Date.now() + desfase;
  if (simular === "revelado" || simular === "vacio") objetivo = Date.now() - 1000;
  if (simular === "pronto") objetivo = Date.now() + 8000;
  const dos = n => String(n).padStart(2, "0");
  let timer = null, revelado = false;

  function pinta() {
    const falta = objetivo - ahora();
    if (falta <= 0) { revelar(true); return; }
    const s = Math.floor(falta / 1000);
    $("hh").textContent = dos(Math.floor(s / 3600));
    $("mm").textContent = dos(Math.floor((s % 3600) / 60));
    $("ss").textContent = dos(s % 60);
  }
  function revelar(animado) {
    if (revelado) return;
    revelado = true;
    clearInterval(timer);
    $("hh").textContent = $("mm").textContent = $("ss").textContent = "00";
    const esp = $("espera");
    if (animado) {
      esp.classList.add("llego");
      setTimeout(() => { $("cuenta").hidden = true; $("listo").hidden = false; }, 1300);
    } else { $("cuenta").hidden = true; $("listo").hidden = false; }
  }

  (async function iniciar() {
    if (!DEMO) {
      desfase = await U.desfaseServidor();
      if (Math.abs(desfase) > 2000) console.info("Reloj del celular corregido en", Math.round(desfase / 1000), "s");
    }
    if (objetivo - ahora() <= 0) { revelar(false); return; }
    pinta();
    timer = setInterval(pinta, 250);
  })();
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !revelado) pinta(); });

  /* ---------------- Canción ---------------- */
  const Audio_ = {
    el: $("cancion"), ctx: null, gain: null, listo: false, vol: 0.25, mudo: false,
    cargarPreferencias() {
      try { const v = parseFloat(localStorage.getItem("cumple_volumen")); if (!isNaN(v)) this.vol = v; } catch (e) {}
      try { this.mudo = localStorage.getItem("cumple_mudo") === "1"; } catch (e) {}
    },
    // Debe llamarse dentro del toque de "Abrir mi regalo"
    arrancar() {
      if (!C.CANCION) return;
      const el = this.el;
      if (this.listo) {
        if (this.fallo) return;
        if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
        el.addEventListener("playing", () => { if (!this.fallo) $("sonido").hidden = false; }, { once: true });
        const p = el.play(); if (p && p.catch) p.catch(() => {}); this.aplicar(2); return;
      }
      this.cargarPreferencias();
      this.fallo = false;
      el.addEventListener("error", () => { this.fallo = true; $("sonido").hidden = true; console.info("Sin canción de fondo (falta " + C.CANCION + ")"); }, { once: true });
      el.src = C.CANCION;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          this.ctx = new AC();
          const src = this.ctx.createMediaElementSource(el);
          this.gain = this.ctx.createGain();
          this.gain.gain.value = 0;
          src.connect(this.gain).connect(this.ctx.destination);
          if (this.ctx.state === "suspended") this.ctx.resume();
        } else el.volume = 0;
      } catch (e) { console.warn("Sin Web Audio", e); this.gain = null; el.volume = 0; }
      const p = el.play();
      if (p && p.catch) p.catch(e => { this.fallo = true; console.info("La canción no suena", e && e.name); $("sonido").hidden = true; });
      this.listo = true;
      // si sonaba la música de la espera, Las Mañanitas espera ~0.9 s en silencio a que aquella se apague
      const esperaSonaba = Espera.sonando();
      if (esperaSonaba) setTimeout(() => { if (!this.fallo) this.aplicar(2); }, 900);
      else this.aplicar(2);
      this.pintaBoton();
      // el control aparece solo cuando la canción de verdad empezó a sonar
      el.addEventListener("playing", () => { if (!this.fallo) $("sonido").hidden = false; }, { once: true });
    },
    detener() { try { this.el.pause(); } catch (e) {} $("sonido").hidden = true;
    },
    destino() { return this.mudo ? 0 : this.vol; },
    aplicar(segundos) {
      const v = this.destino();
      if (this.gain && this.ctx) {
        const g = this.gain.gain, t = this.ctx.currentTime;
        g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
        g.linearRampToValueAtTime(v, t + (segundos || 0.2));
      } else {
        const el = this.el, inicio = el.volume, pasos = Math.max(1, Math.round((segundos || 0.2) * 20));
        let k = 0; clearInterval(this._iv);
        this._iv = setInterval(() => { k++; el.volume = Math.min(1, inicio + (v - inicio) * k / pasos); if (k >= pasos) clearInterval(this._iv); }, 50);
      }
    },
    pintaBoton() { $("btn-sonido").textContent = this.mudo ? "Activar sonido" : "Silenciar"; $("volumen").value = this.vol; }
  };
  $("btn-sonido").addEventListener("click", e => {
    e.stopPropagation();
    Audio_.mudo = !Audio_.mudo;
    try { localStorage.setItem("cumple_mudo", Audio_.mudo ? "1" : "0"); } catch (er) {}
    if (Audio_.ctx && Audio_.ctx.state === "suspended") Audio_.ctx.resume();
    Audio_.aplicar(0.4); Audio_.pintaBoton();
  });
  $("volumen").addEventListener("input", e => {
    Audio_.vol = parseFloat(e.target.value);
    if (Audio_.vol > 0 && Audio_.mudo) Audio_.mudo = false;
    try { localStorage.setItem("cumple_volumen", String(Audio_.vol)); localStorage.setItem("cumple_mudo", Audio_.mudo ? "1" : "0"); } catch (er) {}
    Audio_.aplicar(0.2); Audio_.pintaBoton();
  });
  ["pointerdown", "pointerup", "click"].forEach(ev => $("sonido").addEventListener(ev, e => e.stopPropagation()));

  /* ---------------- Música suave de la espera (solo antes de las 8, solo si se toca) ---------------- */
  const Espera = {
    el: $("musica-espera"), btn: $("escuchar"), vol: 0.2, ctx: null, gain: null, preparado: false, cerrado: false, iv: null, finT: null,
    preparar() {
      if (!C.CANCION_ESPERA || !this.el || !this.btn || revelado) return;
      const b = this.btn;
      // se comprueba que el archivo exista sin descargarlo (preload="none")
      fetch(C.CANCION_ESPERA, { method: "HEAD" }).then(r => {
        if (r.ok && !revelado && !this.cerrado) b.hidden = false;
      }).catch(() => {});
      this.el.addEventListener("error", () => this.quitar());
    },
    quitar() { this.pararFundido(); try { this.el.pause(); } catch (e) {} if (this.btn) this.btn.hidden = true; this.pinta(false); },
    pinta(sonando) {
      if (!this.btn) return;
      this.btn.textContent = sonando ? "Silenciar" : "♪ Escuchar";
      this.btn.setAttribute("aria-pressed", sonando ? "true" : "false");
    },
    // Volumen por Web Audio (en iPhone el volumen del <audio> no se puede cambiar); si no hay, usa el del elemento
    conectar() {
      if (this.preparado) { if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); return; }
      this.preparado = true;
      this.el.src = C.CANCION_ESPERA;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          this.ctx = new AC();
          const src = this.ctx.createMediaElementSource(this.el);
          this.gain = this.ctx.createGain();
          this.gain.gain.value = 0;
          src.connect(this.gain).connect(this.ctx.destination);
          if (this.ctx.state === "suspended") this.ctx.resume();
        } else this.el.volume = 0;
      } catch (e) { this.gain = null; try { this.el.volume = 0; } catch (er) {} }
    },
    nivel() { return this.gain ? this.gain.gain.value : this.el.volume; },
    pararFundido() {
      clearInterval(this.iv); this.iv = null;
      if (this.gain && this.ctx) { const g = this.gain.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); }
    },
    fundir(destino, segundos, alTerminar) {
      this.pararFundido();
      if (this.gain && this.ctx) {
        const g = this.gain.gain, t = this.ctx.currentTime;
        g.linearRampToValueAtTime(destino, t + segundos);
        this.finT = setTimeout(() => { if (alTerminar) alTerminar(); }, segundos * 1000);
        return;
      }
      const el = this.el, inicio = el.volume, pasos = Math.max(1, Math.round(segundos * 20));
      let k = 0;
      this.iv = setInterval(() => {
        k++;
        try { el.volume = Math.max(0, Math.min(1, inicio + (destino - inicio) * k / pasos)); } catch (e) {}
        if (k >= pasos) { this.pararFundido(); if (alTerminar) alTerminar(); }
      }, 50);
    },
    alternar() {
      if (this.cerrado) return;
      const el = this.el;
      if (!el.paused) { // segundo toque: pausa
        this.pararFundido(); clearTimeout(this.finT);
        try { el.pause(); } catch (e) {}
        this.pinta(false);
        return;
      }
      this.conectar(); // dentro del toque: los celulares lo permiten
      const p = el.play();
      if (p && p.catch) p.catch(() => { this.pinta(false); });
      this.pinta(true);
      this.fundir(this.vol, 1.5);
    },
    sonando() { return !!(this.el && this.preparado && !this.el.paused); },
    // Al tocar "Abrir mi regalo": baja en ~0.8 s y se detiene, para no pisar Las Mañanitas
    cerrar() {
      this.cerrado = true;
      if (this.btn) this.btn.hidden = true;
      const el = this.el;
      if (!this.sonando()) { this.pararFundido(); return; }
      clearTimeout(this.finT);
      this.fundir(0, 0.8, () => { try { el.pause(); } catch (e) {} });
      setTimeout(() => { try { el.pause(); } catch (e) {} }, 1000); // por si el fundido no corre
    }
  };
  if (Espera.btn) Espera.btn.addEventListener("click", () => Espera.alternar());
  Espera.preparar();

  /* ---------------- Datos ---------------- */
  function svgDemo(fondo, cielo, texto) {
    const s = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000' viewBox='0 0 800 1000'>
<rect width='800' height='1000' fill='${cielo}'/><circle cx='600' cy='250' r='90' fill='#E9C46A' opacity='.85'/>
<path d='M0 760 L230 420 L330 540 L470 330 L800 760 Z' fill='${fondo}'/><path d='M410 400 L470 330 L530 400 L500 390 L470 410 L440 392 Z' fill='#FFFDF8'/>
<rect y='760' width='800' height='240' fill='#6B7445'/>
<text x='400' y='900' font-family='Georgia,serif' font-size='44' fill='#FFFDF8' text-anchor='middle'>${texto}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }
  const DEMO_MENSAJES = [
    { nombre: "Rosa Zúñiga", mensaje: "Ñañita querida, feliz cumpleaños. Gracias por cuidarnos a todos desde que éramos guaguas. Te quiero muchísimo, nos vemos el domingo para el almuerzo.", foto_url: svgDemo("#8C6A4F", "#CFE0E8", "FOTO DE MUESTRA") },
    { nombre: "Mateo Puma", mensaje: "Abuelita, feliz cumple. Eres la que mejor cocina en todo Ambato y la que siempre me guarda pan de la tarde. Te quiero mucho.", foto_url: svgDemo("#A0522D", "#F2DCC2", "FOTO DE MUESTRA") },
    { nombre: "Carmen Revelo", mensaje: "Querida Sonia: treinta años de amistad y todavía me haces reír como el primer día en el colegio. Que este año te traiga salud, viajes y muchas tardes de café juntas. Un abrazo enorme de parte de toda mi familia.", foto_url: null }
  ];
  async function traerMensajes() {
    if (simular === "vacio") return [];
    if (DEMO) return DEMO_MENSAJES;
    for (let intento = 0; intento < 3; intento++) {
      try {
        const { data, error } = await U.db().from("mensajes_familia")
          .select("id,nombre,mensaje,fecha,foto_url").order("fecha", { ascending: true });
        if (error) throw error;
        if (data && data.length) return data;
      } catch (e) { console.error("No se pudieron leer los mensajes", e); }
      // si el reloj del celular va un poco adelantado, la base aún no deja leer: se reintenta
      await new Promise(r => setTimeout(r, 2500));
    }
    return [];
  }
  function precargar(lista) {
    return Promise.all(lista.filter(m => m.foto_url).map(m => new Promise(res => {
      const im = new Image(); im.onload = im.onerror = () => res(); im.src = m.foto_url;
      setTimeout(res, 4000);
    })));
  }

  /* ---------------- Pétalos ---------------- */
  function petalos() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cont = document.createElement("div"); cont.className = "petalos";
    const colores = ["var(--dorado)", "var(--tierra)", "#D9B96E", "#B8693F"];
    for (let i = 0; i < 26; i++) {
      const p = document.createElement("span"); p.className = "petalo";
      const ang = Math.random() * Math.PI * 2, dist = 120 + Math.random() * 220;
      p.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      p.style.setProperty("--dy", (Math.sin(ang) * dist + 160) + "px");
      p.style.setProperty("--rot", (Math.random() * 540 - 270) + "deg");
      p.style.background = colores[i % colores.length];
      p.style.animationDelay = (Math.random() * 0.25) + "s";
      cont.appendChild(p);
    }
    document.body.appendChild(cont);
    setTimeout(() => cont.remove(), 3400);
  }

  /* ---------------- Historias ---------------- */
  const Historias = {
    items: [], idx: 0, inicio: 0, transcurrido: 0, pausado: false, raf: 0, alTerminar: null,
    montar(mensajes) {
      const pila = $("pila"), barras = $("barras");
      pila.innerHTML = ""; barras.innerHTML = "";
      this.items = [{ intro: true, dur: 5000 }].concat(mensajes.map((m, i) => ({
        m, dur: 8000 + Math.round((m.mensaje || "").length / 120) * 1000, giro: [-1.6, 1.2, -0.8, 1.7, -1.2][i % 5]
      })));
      this.items.forEach((it, i) => {
        const d = document.createElement("article"); d.className = "historia";
        if (it.intro) {
          d.classList.add("intro");
          d.innerHTML = `<div class="portada-foto"><img src="/portada.webp" alt="Sonia soplando la vela de su pastelito" onerror="this.parentNode.remove()"></div><h2 class="feliz">Feliz cumpleaños,<br>${U.esc(C.CUMPLEANERA)}</h2>
            <p class="sub">Tu familia te escribió esto.</p>${document.querySelector(".rama").outerHTML}`;
        } else {
          const m = it.m, largo = (m.mensaje || "").length > 150;
          if (largo) d.classList.add("largo");
          d.style.setProperty("--dur", (it.dur / 1000) + "s");
          const foto = m.foto_url
            ? `<div class="marco"><img src="${U.esc(m.foto_url)}" alt="Foto de ${U.esc(m.nombre)}"></div>`
            : `<div class="sin-foto" aria-hidden="true">${U.esc(U.inicial(m.nombre))}</div>`;
          d.innerHTML = `<div class="foto-impresa" style="--giro:${it.giro}deg">${foto}</div>
            <div class="texto"><p class="mensaje">${U.esc(m.mensaje)}</p><p class="firma">— ${U.esc(m.nombre)}</p></div>`;
        }
        pila.appendChild(d); it.el = d;
        const b = document.createElement("div"); b.className = "barra"; b.innerHTML = "<i></i>";
        barras.appendChild(b); it.barra = b.firstChild;
      });
    },
    mostrar(i) {
      if (i < 0) i = 0;
      if (i >= this.items.length) { this.terminar(); return; }
      this.items.forEach((it, k) => {
        it.barra.style.width = k < i ? "100%" : "0";
        it.el.classList.remove("activa");
      });
      this.idx = i;
      const el = this.items[i].el;
      void el.offsetWidth; // reinicia el acercamiento lento de la foto
      el.classList.add("activa");
      ajustarFoto(el);
      const tx = el.querySelector(".texto"); if (tx) { tx.scrollTop = 0; revisarDesborde(tx, true); }
      this.transcurrido = 0; this.inicio = performance.now();
    },
    bucle(t) {
      const it = this.items[this.idx];
      if (it && !this.pausado) {
        const e = this.transcurrido + (t - this.inicio);
        it.barra.style.width = Math.min(100, e / it.dur * 100) + "%";
        if (e >= it.dur) this.mostrar(this.idx + 1);
      }
      this.raf = requestAnimationFrame(x => this.bucle(x));
    },
    pausar() { if (this.pausado) return; this.transcurrido += performance.now() - this.inicio; this.pausado = true; $("historias").classList.add("pausa"); },
    seguir() { if (!this.pausado) return; this.inicio = performance.now(); this.pausado = false; $("historias").classList.remove("pausa"); },
    abrir(desde) {
      $("mosaico").hidden = true;
      $("historias").hidden = false;
      this.pausado = false; $("historias").classList.remove("pausa");
      cancelAnimationFrame(this.raf);
      this.mostrar(desde || 0);
      this.raf = requestAnimationFrame(x => this.bucle(x));
    },
    terminar() {
      cancelAnimationFrame(this.raf);
      $("historias").hidden = true;
      if (this.alTerminar) this.alTerminar();
    }
  };
  // mensajes largos: la foto crece hasta el tamaño normal si sobra espacio, y solo se achica (hasta el mínimo) si el texto no entra
  function ajustarFoto(h) {
    if (!h || !h.classList.contains("largo")) return;
    const foto = h.querySelector(".foto-impresa"), tx = h.querySelector(".texto");
    if (!foto || !tx || !h.clientHeight) return;
    foto.style.height = ""; foto.style.width = "";
    const cs = getComputedStyle(foto), maxH = parseFloat(cs.maxHeight), minH = parseFloat(cs.minHeight);
    if (!(maxH > minH)) return;
    const hs = getComputedStyle(h);
    const libre = h.clientHeight - parseFloat(hs.paddingTop) - parseFloat(hs.paddingBottom)
      - parseFloat(getComputedStyle(tx).marginTop) - 6; // 6 px: el giro de la foto impresa sobresale un poco
    const alto = Math.max(minH, Math.min(maxH, libre - tx.scrollHeight));
    const vw = window.innerWidth;
    const anchoMax = Math.min(vw * 0.86, 420), anchoMin = Math.min(vw * 0.64, 300);
    foto.style.height = alto + "px";
    foto.style.width = Math.round(anchoMin + (anchoMax - anchoMin) * (alto - minH) / (maxH - minH)) + "px";
  }
  function ajustarFotos() { document.querySelectorAll("#pila .historia.largo").forEach(ajustarFoto); }
  // mensajes que no caben: el bloque de texto y firma se desliza hacia abajo dentro de la historia
  function revisarDesborde(tx, programar) {
    if (!tx) return;
    const falta = tx.scrollHeight - tx.clientHeight - tx.scrollTop > 4;
    tx.classList.toggle("hay-mas", falta);
    if (programar) { setTimeout(() => revisarDesborde(tx), 400); setTimeout(() => revisarDesborde(tx), 1100); }
  }
  (function scrollTexto() {
    const pila = $("pila");
    const activaTx = () => document.querySelector("#pila .historia.activa .texto");
    pila.addEventListener("scroll", e => { if (e.target.classList && e.target.classList.contains("texto")) revisarDesborde(e.target); }, true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { ajustarFotos(); revisarDesborde(activaTx()); });
    window.addEventListener("resize", () => { ajustarFotos(); revisarDesborde(activaTx()); });
    let x0 = 0, y0 = 0, movido = false, tocando = false, st0 = 0, tAbajo = 0, holdT = null, sostenido = false, enTexto = false, finT = null;
    pila.addEventListener("pointerdown", e => {
      if (tocando) return;
      tocando = true; enTexto = !!(e.target.closest && e.target.closest(".texto"));
      x0 = e.clientX; y0 = e.clientY; movido = false; sostenido = false; tAbajo = Date.now();
      const tx = activaTx(); st0 = tx ? tx.scrollTop : 0;
      clearTimeout(finT);
      clearTimeout(holdT); holdT = setTimeout(() => { sostenido = true; Historias.pausar(); }, 260); // mantener pausa, como en los lados
    });
    pila.addEventListener("pointermove", e => {
      if (!tocando) return;
      if (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10) { movido = true; clearTimeout(holdT); }
    });
    const terminarToque = () => {
      clearTimeout(holdT);
      if (sostenido) { sostenido = false; Historias.seguir(); }
    };
    pila.addEventListener("pointerup", e => {
      if (!tocando) return; tocando = false;
      terminarToque();
      const tx = activaTx();
      const deslizo = movido || (tx && Math.abs(tx.scrollTop - st0) > 2);
      if (deslizo) return; // deslizar no cuenta como toque
      if (Date.now() - tAbajo > 900) return; // mantener presionado solo pausa
      Historias.mostrar(Historias.idx + (e.clientX < window.innerWidth * 0.33 ? -1 : 1));
    });
    // el celular toma el gesto para desplazar el texto: no es un toque; se reanuda al levantar el dedo
    pila.addEventListener("pointercancel", () => {
      if (!tocando) return; tocando = false;
      clearTimeout(holdT); sostenido = false;
      Historias.pausar();
    });
    const dedoArriba = () => {
      if (tocando) return;
      clearTimeout(finT);
      // deja terminar el desplazamiento con inercia antes de seguir contando
      finT = setTimeout(() => { if (!tocando) Historias.seguir(); revisarDesborde(activaTx()); }, 900);
    };
    ["touchend", "touchcancel"].forEach(t => pila.addEventListener(t, dedoArriba, { passive: true }));
    pila.addEventListener("wheel", () => { Historias.pausar(); dedoArriba(); }, { passive: true });
  })();

  // toques: derecha avanza, izquierda retrocede, mantener pausa
  (function gestos() {
    let t0 = 0, holdT = null, sostenido = false;
    const abajo = e => { t0 = Date.now(); sostenido = false; holdT = setTimeout(() => { sostenido = true; Historias.pausar(); }, 260); };
    const arriba = (dir) => e => {
      clearTimeout(holdT);
      if (sostenido) { Historias.seguir(); return; }
      if (Date.now() - t0 > 900) return;
      Historias.mostrar(Historias.idx + dir);
    };
    [["zona-izq", -1], ["zona-der", 1]].forEach(([id, dir]) => {
      const z = $(id);
      z.addEventListener("pointerdown", abajo);
      z.addEventListener("pointerup", arriba(dir));
      z.addEventListener("pointercancel", () => { clearTimeout(holdT); Historias.seguir(); });
      z.addEventListener("contextmenu", e => e.preventDefault());
    });
    document.addEventListener("keydown", e => {
      if ($("historias").hidden) return;
      if (e.key === "ArrowRight") Historias.mostrar(Historias.idx + 1);
      if (e.key === "ArrowLeft") Historias.mostrar(Historias.idx - 1);
      if (e.key === " ") { e.preventDefault(); Historias.pausado ? Historias.seguir() : Historias.pausar(); }
    });
  })();

  /* ---------------- Mosaico ---------------- */
  function montarMosaico(mensajes) {
    const mo = $("mosaico");
    const copias = mensajes.map((m, i) => {
      const giro = [-2, 1.5, 1, -1.5, 2, -1][i % 6];
      const foto = m.foto_url
        ? `<div class="marco"><img src="${U.esc(m.foto_url)}" alt="" loading="lazy"></div>`
        : `<div class="sin-foto" aria-hidden="true">${U.esc(U.inicial(m.nombre))}</div>`;
      return `<button class="copia" type="button" data-i="${i}" aria-label="Ver otra vez el mensaje de ${U.esc(m.nombre)}">
        <div class="foto-impresa" style="--giro:${giro}deg">${foto}</div><span class="quien">${U.esc(m.nombre)}</span></button>`;
    }).join("");
    mo.innerHTML = `<header class="mosaico-cab"><h2>Tu familia</h2><p>Toca una foto para volver a leer su mensaje.</p></header>
      <div class="album"><svg class="linea-rama" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".35" vector-effect="non-scaling-stroke">
        <path d="M50 0 C40 12, 60 22, 50 34 S38 56, 52 68 S60 88, 50 100" vector-effect="non-scaling-stroke" stroke-opacity=".55"/>
        <path d="M50 34 C56 30, 66 31, 74 27" vector-effect="non-scaling-stroke" stroke-opacity=".45"/>
        <path d="M52 68 C44 64, 34 66, 26 61" vector-effect="non-scaling-stroke" stroke-opacity=".45"/></svg>${copias}</div>
      <div class="cierre"><div class="filete" aria-hidden="true"></div><p>${U.esc(C.FRASE_FINAL)}</p>
      <div class="acciones">
        <button id="ir-regalo" class="boton" type="button">Falta algo más…</button>
        <button id="otra-vez" class="boton boton-sec" type="button">Ver de nuevo</button>
        <button id="compartir-mo" class="boton boton-sec" type="button">Compartir</button>
      </div></div>`;
    mo.querySelectorAll(".copia").forEach(b => b.addEventListener("click", () => Historias.abrir(+b.dataset.i + 1)));
    $("otra-vez").addEventListener("click", verDeNuevo);
    $("ir-regalo").addEventListener("click", () => Regalo.mostrar());
    $("compartir-mo").addEventListener("click", () => Compartir.abrir());
  }
  function verDeNuevo() {
    Regalo.reiniciar();
    $("regalo").hidden = true; $("mosaico").hidden = true;
    Historias.abrir(0);
    petalos();
  }
  function verMosaico() { $("mosaico").hidden = false; $("mosaico").scrollTop = 0; }

  /* ---------------- Regalo final: 10 toques ---------------- */
  const Regalo = {
    n: 0, total: (C.REGALO && C.REGALO.toques) || 10, abierto: false,
    iniciar() {
      $("vale-texto").textContent = (C.REGALO && C.REGALO.texto) || "";
      $("vale-firma").textContent = (C.REGALO && C.REGALO.firma) || "";
      const pu = $("puntos"); pu.innerHTML = "";
      for (let i = 0; i < this.total; i++) pu.appendChild(document.createElement("i"));
      $("caja-btn").addEventListener("click", () => this.toque());
      $("volver-album").addEventListener("click", () => { $("regalo").hidden = true; verMosaico(); });
      $("ver-de-nuevo-regalo").addEventListener("click", verDeNuevo);
      $("compartir-regalo").addEventListener("click", () => Compartir.abrir());
    },
    reiniciar() {
      this.n = 0; this.abierto = false;
      const caja = $("caja"); caja.setAttribute("class", "caja etapa-0");
      $("regalo").classList.remove("abierto");
      $("vale").hidden = true; $("caja-btn").disabled = false;
      $("puntos").querySelectorAll("i").forEach(i => i.classList.remove("lleno"));
      $("regalo-estado").textContent = "";
    },
    mostrar() {
      $("mosaico").hidden = true; $("regalo").hidden = false; $("regalo").scrollTop = 0;
    },
    toque() {
      if (this.abierto) return;
      this.n++;
      try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) {}
      const caja = $("caja");
      // etapas acumuladas: e1..eN (cada una deshace un poco más el regalo)
      const map = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const etapa = Math.min(10, Math.round(this.n * 10 / this.total));
      let cls = "caja";
      for (let k = 1; k <= etapa; k++) cls += " e" + map[k];
      caja.setAttribute("class", cls);
      void caja.getBoundingClientRect();
      caja.setAttribute("class", cls + " sacude");
      $("puntos").querySelectorAll("i").forEach((d, i) => d.classList.toggle("lleno", i < this.n));
      $("regalo-estado").textContent = this.n < this.total ? `Faltan ${this.total - this.n} toques` : "¡Se abrió!";
      if (this.n >= this.total) this.abrir();
    },
    abrir() {
      this.abierto = true;
      $("caja-btn").disabled = true;
      // la tapa se levanta (etapa 10) y luego aparece el vale
      setTimeout(() => {
        $("regalo").classList.add("abierto");
        petalos();
        $("vale").hidden = false;
      }, 1300);
    }
  };
  Regalo.iniciar();

  /* ---------------- Compartir: collage PNG 1080x1920 (+ video opcional) ---------------- */
  let mensajesActuales = [];
  const Compartir = {
    cargarImg(src) {
      return new Promise(res => {
        if (!src) return res(null);
        const im = new Image();
        if (!src.startsWith("data:")) im.crossOrigin = "anonymous";
        im.onload = () => res(im); im.onerror = () => res(null);
        im.src = src;
        setTimeout(() => res(null), 8000);
      });
    },
    async dibujar(conFotos) {
      const W = 1080, H = 1920, cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      const g = cv.getContext("2d");
      const css = getComputedStyle(document.documentElement);
      const col = v => css.getPropertyValue(v).trim();
      try { await Promise.all([document.fonts.load("700 120px Caveat"), document.fonts.load("400 40px Lora"), document.fonts.load("500 52px Caveat")]); } catch (e) {}
      // papel
      g.fillStyle = col("--papel"); g.fillRect(0, 0, W, H);
      g.strokeStyle = col("--dorado"); g.lineWidth = 3; g.strokeRect(40, 40, W - 80, H - 80);
      g.lineWidth = 1; g.strokeRect(54, 54, W - 108, H - 108);
      // título
      g.fillStyle = col("--tinta"); g.textAlign = "center"; g.textBaseline = "alphabetic";
      g.font = "700 128px Caveat, cursive";
      g.fillText("Feliz cumpleaños,", W / 2, 250);
      g.fillText(C.CUMPLEANERA, W / 2, 380);
      // rama
      g.strokeStyle = col("--oliva"); g.lineWidth = 3; g.lineCap = "round";
      g.beginPath(); g.moveTo(330, 440); g.bezierCurveTo(430, 410, 520, 470, 600, 435); g.bezierCurveTo(660, 410, 720, 420, 750, 430); g.stroke();
      // copias
      const lista = mensajesActuales;
      const n = Math.max(1, lista.length);
      const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4;
      const filas = Math.ceil(n / cols);
      const top = 500, bottom = 1700, izq = 100, der = W - 100;
      const cw = (der - izq) / cols, ch = Math.min((bottom - top) / filas, cw * 1.45);
      const imgs = conFotos ? await Promise.all(lista.map(m => this.cargarImg(m.foto_url))) : lista.map(() => null);
      const giros = [-2, 1.5, 1, -1.5, 2, -1];
      const y0 = top + ((bottom - top) - ch * filas) / 2;
      lista.forEach((m, i) => {
        const c = i % cols, f = Math.floor(i / cols);
        const enFila = (f === filas - 1) ? (n - f * cols) : cols;
        const offX = (cols - enFila) * cw / 2;
        const cx = izq + offX + c * cw + cw / 2, cy = y0 + f * ch + ch / 2;
        const pw = cw * 0.84, nameH = Math.min(70, ch * 0.18), ph = ch * 0.92 - nameH;
        g.save(); g.translate(cx, cy - nameH / 2); g.rotate(giros[i % 6] * Math.PI / 180);
        g.fillStyle = "rgba(59,42,32,.18)"; g.fillRect(-pw / 2 + 2, -ph / 2 + 3, pw, ph);
        g.fillStyle = "#FFFDF8"; g.fillRect(-pw / 2, -ph / 2, pw, ph);
        const b = Math.max(10, pw * 0.05), iw = pw - 2 * b, ih = ph - 2 * b;
        const im = imgs[i];
        if (im) {
          const r = Math.max(iw / im.width, ih / im.height), sw = iw / r, sh = ih / r;
          g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, -iw / 2, -ph / 2 + b, iw, ih);
        } else {
          g.fillStyle = col("--papel-2"); g.fillRect(-iw / 2, -ph / 2 + b, iw, ih);
          g.fillStyle = col("--tierra"); g.font = `700 ${Math.round(ih * 0.5)}px Caveat, cursive`;
          g.textBaseline = "middle"; g.fillText(U.inicial(m.nombre), 0, -ph / 2 + b + ih / 2); g.textBaseline = "alphabetic";
        }
        g.restore();
        g.fillStyle = col("--tinta"); g.font = `500 ${Math.round(Math.min(52, cw / 6))}px Caveat, cursive`;
        let nom = m.nombre || ""; while (g.measureText(nom).width > cw * 0.95 && nom.length > 3) nom = nom.slice(0, -1);
        g.fillText(nom, cx, cy + ch / 2 - nameH * 0.15);
      });
      // pie
      g.fillStyle = col("--tinta-suave"); g.font = "400 40px Lora, Georgia, serif";
      g.fillText("Con cariño, tu familia · 11 de diciembre de 2026", W / 2, 1800);
      return await new Promise((res, rej) => { try { cv.toBlob(b => b ? res(b) : rej(new Error("toBlob vacío")), "image/png"); } catch (e) { rej(e); } });
    },
    async png() {
      try { return await this.dibujar(true); }
      catch (e) { console.warn("Collage sin fotos (canvas bloqueado)", e); return await this.dibujar(false); }
    },
    async compartirArchivo(blob, nombre, tipo) {
      const file = new File([blob], nombre, { type: tipo });
      if (navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: "Feliz cumpleaños, " + C.CUMPLEANERA }); return "compartido"; }
        catch (e) { if (e && e.name === "AbortError") return "cancelado"; console.warn("share falló, se descarga", e); }
      }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return "descargado";
    },
    async hayGif() {
      try { const r = await fetch("/presentacion.gif", { method: "HEAD", cache: "no-store" }); return r.ok; } catch (e) { return false; }
    },
    // Una tarjeta 1080x1920 por mensaje; la primera lleva el título
    async tarjeta(m, i, im) {
      const W = 1080, H = 1920, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      const g = cv.getContext("2d"), css = getComputedStyle(document.documentElement), col = v => css.getPropertyValue(v).trim();
      g.fillStyle = col("--papel"); g.fillRect(0, 0, W, H);
      g.strokeStyle = col("--dorado"); g.lineWidth = 3; g.strokeRect(40, 40, W - 80, H - 80);
      g.textAlign = "center"; g.fillStyle = col("--tinta");
      let y = 120;
      if (i === 0) {
        g.font = "700 104px Caveat, cursive";
        g.fillText("Feliz cumpleaños, " + C.CUMPLEANERA, W / 2, 210); y = 260;
      }
      // foto impresa
      const pw = 820, ph = i === 0 ? 860 : 960, b = 30;
      g.save(); g.translate(W / 2, y + ph / 2 + 20); g.rotate(((i % 2) ? 1.4 : -1.4) * Math.PI / 180);
      g.fillStyle = "rgba(59,42,32,.18)"; g.fillRect(-pw / 2 + 3, -ph / 2 + 4, pw, ph);
      g.fillStyle = "#FFFDF8"; g.fillRect(-pw / 2, -ph / 2, pw, ph);
      const iw = pw - 2 * b, ih = ph - 2 * b;
      if (im) {
        const r = Math.max(iw / im.width, ih / im.height), sw = iw / r, sh = ih / r;
        g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, -iw / 2, -ih / 2, iw, ih);
      } else {
        g.fillStyle = col("--papel-2"); g.fillRect(-iw / 2, -ih / 2, iw, ih);
        g.fillStyle = col("--tierra"); g.font = "700 420px Caveat, cursive"; g.textBaseline = "middle";
        g.fillText(U.inicial(m.nombre), 0, 0); g.textBaseline = "alphabetic";
      }
      g.restore();
      // mensaje (se achica si es largo)
      const top = y + ph + 110, maxW = 880, limite = H - 230;
      let fs = 48, lineas;
      const partir = (t, w) => { const out = []; t.split(/\n/).forEach(par => { let l = ""; par.split(/\s+/).forEach(pal => { const pr = l ? l + " " + pal : pal; if (g.measureText(pr).width > w && l) { out.push(l); l = pal; } else l = pr; }); out.push(l); }); return out; };
      do { g.font = `400 ${fs}px Lora, Georgia, serif`; lineas = partir(m.mensaje || "", maxW); if (top + lineas.length * fs * 1.45 <= limite) break; fs -= 3; } while (fs > 26);
      g.textAlign = "left"; g.fillStyle = col("--tinta");
      lineas.forEach((l, k) => g.fillText(l, (W - maxW) / 2, top + k * fs * 1.45));
      g.textAlign = "right"; g.fillStyle = col("--tinta-suave"); g.font = "500 72px Caveat, cursive";
      g.fillText("— " + (m.nombre || ""), (W + maxW) / 2, Math.min(H - 120, top + lineas.length * fs * 1.45 + 60));
      return await new Promise((res, rej) => { try { cv.toBlob(x => x ? res(x) : rej(new Error("toBlob vacío")), "image/png"); } catch (e) { rej(e); } });
    },
    async tarjetas() {
      try { await Promise.all([document.fonts.load("700 104px Caveat"), document.fonts.load("400 48px Lora")]); } catch (e) {}
      const imgs = await Promise.all(mensajesActuales.map(m => this.cargarImg(m.foto_url)));
      const out = [];
      for (let i = 0; i < mensajesActuales.length; i++) {
        let b;
        try { b = await this.tarjeta(mensajesActuales[i], i, imgs[i]); }
        catch (e) { console.warn("Tarjeta sin foto (canvas bloqueado)", e); b = await this.tarjeta(mensajesActuales[i], i, null); }
        out.push(new File([b], `sonia-${String(i + 1).padStart(2, "0")}.png`, { type: "image/png" }));
      }
      return out;
    },
    async compartirVarios(files) {
      if (navigator.canShare && navigator.share && navigator.canShare({ files })) {
        try { await navigator.share({ files, title: "Feliz cumpleaños, " + C.CUMPLEANERA }); return "compartido"; }
        catch (e) { if (e && e.name === "AbortError") return "cancelado"; console.warn("share múltiple falló, se descargan", e); }
      }
      for (const f of files) {
        const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 6000);
        await new Promise(r => setTimeout(r, 500));
      }
      return "descargado";
    },
    async abrir() {
      $("hoja-gif").hidden = !(await this.hayGif());
      $("hoja").hidden = false;
    }
  };
  async function conEspera(btn, texto, fn) {
    const t = btn.textContent; btn.disabled = true; btn.textContent = texto;
    try { await fn(); } catch (e) { console.error("No se pudo compartir", e); }
    finally { btn.disabled = false; btn.textContent = t; $("hoja").hidden = true; }
  }
  $("hoja-imagen").addEventListener("click", e => conEspera(e.currentTarget, "Preparando…", async () => {
    Compartir.resultado = await Compartir.compartirArchivo(await Compartir.png(), "feliz-cumple-sonia.png", "image/png");
  }));
  $("hoja-tarjetas").addEventListener("click", e => conEspera(e.currentTarget, "Preparando…", async () => {
    Compartir.resultado = await Compartir.compartirVarios(await Compartir.tarjetas());
  }));
  $("hoja-gif").addEventListener("click", e => conEspera(e.currentTarget, "Preparando…", async () => {
    const r = await fetch("/presentacion.gif"); if (!r.ok) throw new Error("GIF " + r.status);
    Compartir.resultado = await Compartir.compartirArchivo(await r.blob(), "feliz-cumple-sonia.gif", "image/gif");
  }));
  $("hoja-cerrar").addEventListener("click", () => { $("hoja").hidden = true; });
  window.__cumple = { Compartir, Regalo, Espera }; // para pruebas

  /* ---------------- Abrir el regalo ---------------- */
  let abriendo = false;
  $("abrir").addEventListener("click", async () => {
    if (abriendo) return; abriendo = true;
    const btn = $("abrir"); btn.disabled = true; btn.textContent = "Abriendo…";
    Espera.cerrar();
    // la canción arranca dentro de este toque (los celulares no dejan que suene sola)
    Audio_.arrancar();
    const mensajes = await traerMensajes();
    if (!mensajes.length) {
      Audio_.detener();
      $("espera").hidden = true; $("contingencia").hidden = false;
      abriendo = false; btn.disabled = false; btn.textContent = "Abrir mi regalo";
      return;
    }
    await Promise.race([precargar(mensajes.slice(0, 2)), new Promise(r => setTimeout(r, 2500))]);
    precargar(mensajes);
    mensajesActuales = mensajes;
    Regalo.reiniciar();
    Historias.montar(mensajes);
    montarMosaico(mensajes);
    Historias.alTerminar = verMosaico;
    $("espera").hidden = true;
    Historias.abrir(0);
    petalos();
  });
  $("volver-mirar").addEventListener("click", () => {
    $("contingencia").hidden = true; $("espera").hidden = false;
    $("abrir").click();
  });

  if (DEMO) {
    const tag = document.createElement("div"); tag.className = "etiqueta-demo";
    tag.textContent = "Demostración";
    document.body.appendChild(tag);
  }
})();
