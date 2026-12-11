# Sorpresa para Sonia — app.estebanpuma.com

Sitio estático (GitHub Pages, sin compilación). Todos los archivos van en la raíz del repo.

- `index.html` + `sonia.js`: página de Sonia (cuenta regresiva hasta 2026-12-11 20:00 hora Ecuador, frases que rotan, historias, mosaico, regalo de 10 toques, compartir).
- `404.html` + `mensaje.js`: formulario de cada familiar en `/mensaje/<slug>` (GitHub Pages sirve 404.html para esas rutas).
- `config.js`: URL y clave publicable de Supabase, hora de revelación, texto del regalo, frase final.
- `styles.css`, `comun.js`, `CNAME` (app.estebanpuma.com).

## Canción
Sube `cancion.mp3` a la raíz del repo (mismo nivel que index.html). Suena al tocar "Abrir mi regalo", entra suave al 25 %, en bucle, con botón Silenciar y volumen. Si no existe, todo funciona en silencio.

## Animación opcional
Si subes `presentacion.gif` a la raíz, el menú Compartir ofrece "Compartir animación (GIF)". Si no, solo collage y tarjetas PNG.

## Modos de prueba (solo cambian el reloj en el navegador; no leen datos reales)
- `/?simular=revelado` — salta la cuenta regresiva y muestra 3 mensajes de MUESTRA.
- `/?simular=pronto` — cuenta regresiva de 8 s y luego la muestra.
- `/?simular=vacio` — muestra el mensaje de "tu familia está terminando de escribirte".
- `/404.html?slug=<slug>` — abre el formulario sin la ruta /mensaje/ (pruebas locales).
Los mensajes reales solo se pueden leer desde las 20:00 (lo bloquea Supabase).
