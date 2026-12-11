/* Formulario del familiar: /mensaje/<slug>  (GitHub Pages sirve 404.html para esa ruta) */
(function () {
  const C = window.CUMPLE, U = window.Cumple;
  const $ = id => document.getElementById(id);
  const MAX = 2 * 1024 * 1024;
  const vistas = ["v-perdido", "v-usado", "v-form", "v-previa", "v-listo"];
  function ver(id) { $("abriendo").hidden = true; vistas.forEach(v => $(v).hidden = v !== id); window.scrollTo(0, 0); }
  function aviso(id, texto) { const el = $(id); el.textContent = texto || ""; el.hidden = !texto; }

  // slug desde /mensaje/<slug> (o ?slug= para pruebas locales)
  const m = location.pathname.match(/^\/mensaje\/([a-z0-9-]{2,60})\/?$/i);
  const slug = (m ? m[1] : (new URLSearchParams(location.search).get("slug") || "")).toLowerCase();
  let primerNombre = "";
  let foto = null; // { blob, tipo, ext, url }


  /* ---------- borrador: lo escrito no se pierde si el celular recarga la página ---------- */
  const CLAVE = "borrador-" + slug;
  function guardarBorrador() {
    try { localStorage.setItem(CLAVE, JSON.stringify({ nombre: $("nombre").value, mensaje: $("mensaje").value })); } catch (e) {}
  }
  function guardarFoto() {
    if (!foto) { try { localStorage.removeItem(CLAVE + "-foto"); } catch (e) {} return; }
    const fr = new FileReader();
    fr.onload = () => { try { localStorage.setItem(CLAVE + "-foto", JSON.stringify({ d: fr.result, tipo: foto.tipo, ext: foto.ext })); } catch (e) {} };
    fr.readAsDataURL(foto.blob);
  }
  async function recuperarBorrador() {
    try {
      const b = JSON.parse(localStorage.getItem(CLAVE) || "null");
      if (b) { if (b.nombre) $("nombre").value = b.nombre; if (b.mensaje) { $("mensaje").value = b.mensaje; $("cuenta-car").textContent = b.mensaje.length; } }
      const f = JSON.parse(localStorage.getItem(CLAVE + "-foto") || "null");
      if (f && f.d) {
        const blob = await (await fetch(f.d)).blob();
        foto = { blob, tipo: f.tipo, ext: f.ext, url: URL.createObjectURL(blob) };
        $("mini-img").src = foto.url; $("mini").hidden = false; $("btn-foto").textContent = "Cambiar la foto";
      }
    } catch (e) { console.warn("No se pudo recuperar el borrador", e); }
  }
  function borrarBorrador() { try { localStorage.removeItem(CLAVE); localStorage.removeItem(CLAVE + "-foto"); } catch (e) {} }

  async function iniciar() {
    if (!slug) { ver("v-perdido"); return; }
    try {
      const { data, error } = await U.db().rpc("info_enlace", { p_slug: slug });
      if (error) throw error;
      if (!data || !data.existe) {
        $("perdido-texto").textContent = "Este enlace no lo reconocemos.";
        ver("v-perdido"); return;
      }
      if (data.usado) { borrarBorrador(); ver("v-usado"); return; }
      primerNombre = data.nombre || "";
      $("hola").textContent = "Hola " + primerNombre;
      await recuperarBorrador();
      ver("v-form");
    } catch (e) {
      console.error("info_enlace falló", e);
      $("perdido-texto").textContent = "No pudimos abrir tu enlace. Revisa tu señal y vuelve a intentarlo en un momento.";
      ver("v-perdido");
    }
  }

  /* ---------- contador ---------- */
  $("mensaje").addEventListener("input", () => { $("cuenta-car").textContent = $("mensaje").value.length; aviso("aviso-mensaje", ""); guardarBorrador(); });
  $("nombre").addEventListener("input", () => { aviso("aviso-nombre", ""); guardarBorrador(); });

  /* ---------- foto ---------- */
  $("btn-foto").addEventListener("click", () => $("foto").click());
  $("quitar-foto").addEventListener("click", () => { limpiarFoto(); });
  function limpiarFoto() {
    if (foto && foto.url) URL.revokeObjectURL(foto.url);
    foto = null; guardarFoto(); $("foto").value = ""; $("mini").hidden = true; $("btn-foto").textContent = "Elegir una foto";
  }

  async function decodificar(file) {
    if (window.createImageBitmap) {
      try { return await createImageBitmap(file, { imageOrientation: "from-image" }); } catch (e) {}
      try { return await createImageBitmap(file); } catch (e) {}
    }
    return await new Promise((res, rej) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => { res(im); setTimeout(() => URL.revokeObjectURL(url), 1000); };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error("no se pudo decodificar")); };
      im.src = url;
    });
  }
  function aBlob(canvas, tipo, q) { return new Promise(r => canvas.toBlob(b => r(b), tipo, q)); }

  async function procesar(file) {
    const img = await decodificar(file);
    const w0 = img.width || img.naturalWidth, h0 = img.height || img.naturalHeight;
    if (!w0 || !h0) throw new Error("imagen vacía");
    const lados = [1600, 1400, 1200, 1000, 800];
    const calidades = [0.82, 0.72, 0.62];
    let tipo = "image/webp";
    for (const lado of lados) {
      const k = Math.min(1, lado / Math.max(w0, h0));
      const w = Math.round(w0 * k), h = Math.round(h0 * k);
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      const cx = cv.getContext("2d");
      cx.fillStyle = "#fff"; cx.fillRect(0, 0, w, h); // por si la imagen trae transparencia
      cx.imageSmoothingQuality = "high";
      cx.drawImage(img, 0, 0, w, h);
      for (const q of calidades) {
        let b = await aBlob(cv, tipo, q);
        if (b && b.type !== "image/webp" && tipo === "image/webp") { tipo = "image/jpeg"; b = await aBlob(cv, tipo, q); }
        if (b && b.size > 0 && b.size < MAX) {
          if (img.close) img.close();
          return { blob: b, tipo, ext: tipo === "image/webp" ? "webp" : "jpg", w, h };
        }
      }
    }
    if (img.close) img.close();
    return null;
  }

  $("foto").addEventListener("change", async () => {
    const file = $("foto").files && $("foto").files[0];
    aviso("aviso-foto", "");
    if (!file) return;
    $("btn-foto").disabled = true; $("btn-foto").textContent = "Preparando tu foto…";
    try {
      const r = await procesar(file);
      if (!r) { limpiarFoto(); aviso("aviso-foto", "Esa foto es muy grande, prueba con otra."); return; }
      if (foto && foto.url) URL.revokeObjectURL(foto.url);
      foto = r; foto.url = URL.createObjectURL(r.blob);
      $("mini-img").src = foto.url; $("mini").hidden = false;
      $("btn-foto").textContent = "Cambiar la foto";
      guardarFoto();
      console.info("Foto lista:", r.tipo, r.w + "x" + r.h, Math.round(r.blob.size / 1024) + " KB");
    } catch (e) {
      console.error("No se pudo preparar la foto", e);
      limpiarFoto();
      aviso("aviso-foto", "No pudimos abrir esa foto. Prueba con otra (en iPhone, elige una de la galería o tómale captura).");
    } finally {
      $("btn-foto").disabled = false;
      if (!foto) $("btn-foto").textContent = "Elegir una foto";
    }
  });

  /* ---------- validar y vista previa ---------- */
  function nombreParece(t) {
    const n = U.normaliza(t), p = U.normaliza(primerNombre);
    return !!n && (n === p || n.split(" ")[0] === p);
  }
  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const nombre = $("nombre").value.trim(), msj = $("mensaje").value.trim();
    let ok = true;
    if (!nombre) { aviso("aviso-nombre", "Escribe tu nombre."); ok = false; }
    else if (!nombreParece(nombre)) { aviso("aviso-nombre", "El nombre no coincide con tu enlace."); ok = false; }
    if (!msj) { aviso("aviso-mensaje", "Escríbele algo a Sonia."); ok = false; }
    if (!ok) { const f = document.querySelector(".aviso:not([hidden])"); if (f) f.scrollIntoView({ block: "center" }); return; }
    const fotoHtml = foto
      ? `<div class="marco"><img src="${foto.url}" alt="Tu foto"></div>`
      : `<div class="sin-foto" aria-hidden="true">${U.esc(U.inicial(nombre))}</div>`;
    $("previa").innerHTML = `<div class="foto-impresa" style="--giro:-1.2deg">${fotoHtml}</div>
      <div class="texto"><p class="mensaje">${U.esc(msj)}</p><p class="firma">— ${U.esc(nombre)}</p></div>`;
    aviso("aviso-envio", "");
    ver("v-previa");
  });
  $("btn-cambiar").addEventListener("click", () => ver("v-form"));

  /* ---------- enviar ---------- */
  let enviando = false;
  $("btn-enviar").addEventListener("click", async () => {
    if (enviando) return;
    enviando = true;
    const btn = $("btn-enviar"), cambiar = $("btn-cambiar");
    btn.disabled = true; cambiar.disabled = true; btn.textContent = "Enviando tu mensaje…";
    aviso("aviso-envio", "");
    const nombre = $("nombre").value.trim(), msj = $("mensaje").value.trim();
    try {
      let fotoUrl = null;
      if (foto && foto.subida) fotoUrl = foto.subida; // reintento: no se vuelve a subir
      else if (foto) {
        const ruta = U.uuid() + "." + foto.ext;
        const { error: eUp } = await U.db().storage.from(C.BUCKET)
          .upload(ruta, foto.blob, { contentType: foto.tipo, cacheControl: "31536000", upsert: false });
        if (eUp) throw eUp;
        fotoUrl = U.db().storage.from(C.BUCKET).getPublicUrl(ruta).data.publicUrl;
        foto.subida = fotoUrl;
      }
      const { data, error } = await U.db().rpc("enviar_mensaje", {
        p_slug: slug, p_nombre: nombre, p_mensaje: msj, p_foto_url: fotoUrl
      });
      if (error) throw error;
      if (data && data.ok) { borrarBorrador(); ver("v-listo"); return; }
      const motivo = data && data.motivo;
      console.warn("enviar_mensaje rechazó:", motivo);
      if (motivo === "ya_enviado") { borrarBorrador(); ver("v-usado"); return; }
      if (motivo === "enlace_invalido") { $("perdido-texto").textContent = "Este enlace no lo reconocemos."; ver("v-perdido"); return; }
      if (motivo === "nombre_no_coincide") { ver("v-form"); aviso("aviso-nombre", "El nombre no coincide con tu enlace."); $("nombre").focus(); }
      else if (motivo === "mensaje_vacio") { ver("v-form"); aviso("aviso-mensaje", "Escríbele algo a Sonia."); }
      else aviso("aviso-envio", "No pudimos mandarlo. Revisa tu señal e inténtalo otra vez.");
    } catch (e) {
      console.error("Fallo al enviar", e);
      aviso("aviso-envio", "No pudimos mandarlo. Revisa tu señal e inténtalo otra vez.");
    } finally {
      enviando = false;
      btn.disabled = false; cambiar.disabled = false; btn.textContent = "Enviar mi mensaje";
    }
  });

  iniciar();
})();
