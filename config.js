/* Configuración de la app del cumpleaños de Sonia.
   La clave publicable es pública por diseño (va dentro de la app). */
window.CUMPLE = {
  SUPABASE_URL: "https://uhntsioxkbtzmgruqeqz.supabase.co",
  SUPABASE_KEY: "sb_publishable_SMWqPq2DNAYWpkGcKACs2A_2xxVHY4K",
  BUCKET: "fotos-familia",
  // Momento de la revelación: 11 de diciembre de 2026, 8:00 p. m. hora de Ecuador
  REVELACION: "2026-12-11T20:00:00-05:00",
  CUMPLEANERA: "Sonia",
  // Canción de fondo: sube cancion.mp3 a la raíz del repo. Si no existe, la app sigue en silencio.
  CANCION: "/cancion.mp3",
  // Música suave de la página de espera (antes de las 8). Suena solo si se toca "♪ Escuchar".
  CANCION_ESPERA: "",
  // Frase que cierra el mosaico final (puedes cambiarla)
  // Regalo final (pantalla después del mosaico: 10 toques para abrirlo)
  REGALO: {
    texto: "Vale por una comida con tu hijito querido",
    firma: "— Esteban",
    toques: 10
  },
  FRASE_FINAL: "Te queremos mucho. Gracias por ser el centro de esta familia."
};
