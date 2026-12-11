/* Utilidades compartidas */
(function () {
  const C = window.CUMPLE;
  let cliente = null;
  window.Cumple = {
    db() {
      if (!cliente) cliente = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false }
      });
      return cliente;
    },
    normaliza(t) {
      return String(t || "").trim().toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ");
    },
    uuid() {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      const b = crypto.getRandomValues(new Uint8Array(16));
      b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
      const h = [...b].map(x => x.toString(16).padStart(2, "0")).join("");
      return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
    },
    esc(t) {
      return String(t ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
    },
    inicial(nombre) {
      return (String(nombre || "?").trim()[0] || "?").toUpperCase();
    },
    /* Diferencia entre la hora del servidor y la del celular (ms). Usa la cabecera Date
       de una petición al mismo sitio (legible sin CORS); si falla, usa el reloj local. */
    async desfaseServidor() {
      const urls = ["/config.js?t=" + Date.now()];
      for (const u of urls) {
        try {
          const t0 = Date.now();
          const r = await fetch(u, { method: "HEAD", cache: "no-store" });
          const t1 = Date.now();
          const d = r.headers.get("date");
          if (d) {
            const srv = new Date(d).getTime();
            if (!isNaN(srv)) return srv + 500 - (t0 + t1) / 2; // +500: la cabecera trunca a segundos
          }
        } catch (e) { console.warn("Sin hora del servidor", e); }
      }
      return 0;
    }
  };
})();
