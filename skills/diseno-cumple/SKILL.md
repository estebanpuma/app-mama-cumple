---
name: diseno-cumple
description: Úsala antes de diseñar, programar o revisar cualquier pantalla de la app del cumpleaños de mamá (formulario del familiar, cuenta regresiva, presentación tipo historias, mosaico final, panel de Esteban). Adaptada de la skill frontend-design de Anthropic.
---

# Diseño de la app del cumpleaños de mamá

Esta app es un regalo, no un producto. Quien la abre es una señora que va a ver, en su celular, lo que su familia le escribió. Si se ve como una app genérica hecha por IA, el regalo pierde fuerza. Si se siente como abrir un álbum familiar, cumple.

## 1. Dirección estética: álbum familiar con raíces

- **Metáfora principal: el álbum de fotos de la familia.** Papel crema, fotos con un borde blanco fino como de foto impresa, ligeramente giradas (entre -2° y 2°), una esquina de cinta o una marca de tinta. Nada de "tarjetas de interfaz".
- **Metáfora secundaria: el árbol genealógico.** Úsalo con moderación: una rama fina dibujada a línea que une los mensajes en el mosaico final, o pequeñas hojas como separadores. Nunca un árbol clip-art ni un diagrama.
- **Lo protagonista son las fotos y las palabras de la familia.** La interfaz debe casi desaparecer.
- Antes de programar, escribe en 3 líneas: el tono (cálido, íntimo, un poco nostálgico), el elemento memorable de la pantalla y qué vas a evitar.

## 2. Presentación tipo historias

- Pantalla completa en vertical, una persona por historia: foto grande arriba, mensaje en el medio, nombre y parentesco al final como firma ("— Tu hermana Rosa").
- Barras de progreso finas arriba, como en Instagram, en dorado suave sobre crema.
- Duración: 7 a 9 s por historia, más 1 s por cada 120 caracteres de mensaje. Tocar a la derecha avanza, a la izquierda retrocede, mantener presionado pausa.
- Transiciones suaves: fundido cruzado de 600–800 ms con un leve desplazamiento vertical; sobre la foto, un acercamiento lento (escala 1 → 1,06 en toda la historia). Nada de giros, cubos 3D, rebotes ni confeti en cada tarjeta.
- Confeti o pétalos solo una vez: al tocar "Abrir mi regalo". Discretos, en dorado y terracota, y que se acaben solos en 3 s.
- Respeta `prefers-reduced-motion`: sin acercamientos, solo fundidos.
- Si un mensaje no trae foto, la historia usa el papel crema con una inicial grande caligráfica o una hoja del árbol, nunca un ícono de usuario vacío.

## 3. Paleta

Usa variables CSS, no colores sueltos en el código.

```css
:root {
  --papel: #F6EFE3;       /* crema, fondo principal */
  --papel-2: #EDE2CF;     /* crema más hondo, zonas secundarias */
  --tinta: #3B2A20;       /* café oscuro, texto */
  --tinta-suave: #6E5747; /* texto secundario, firmas */
  --tierra: #A0522D;      /* terracota, acentos y botón principal */
  --oliva: #6B7445;       /* hojas, detalles del árbol */
  --dorado: #C9A24A;      /* dorado suave, barras, filetes, brillo */
}
```

- El dorado se usa en líneas finas y detalles, nunca en bloques grandes ni con degradado metálico.
- El texto siempre en `--tinta` sobre `--papel` (contraste alto). Nunca texto claro sobre foto sin una capa que lo garantice.
- Modo oscuro: no hace falta en el MVP.

## 4. Tipografía para una señora mayor en el celular

- Mensajes: una serif cálida y muy legible (por ejemplo Lora o Source Serif 4), **mínimo 20 px**, interlineado 1,5, máximo unas 34 letras por línea en el celular.
- Nombres y títulos: una letra con personalidad (por ejemplo una caligráfica como Caveat o Dancing Script) **solo para el nombre de quien firma y el título de portada**, nunca para el mensaje.
- Botones y formularios: una sans clara (por ejemplo Nunito o Atkinson Hyperlegible), mínimo 18 px.
- Botones de al menos 56 px de alto y textos que digan lo que pasa: "Abrir mi regalo", "Enviar mi mensaje". Nada de íconos solos sin texto.
- Nada de texto en gris claro, cursivas largas, mayúsculas sostenidas ni letra menor a 16 px en ninguna parte.

## 5. Lo que delata un diseño genérico de IA (prohibido)

- Degradados morados, azul-violeta o "aurora" de fondo.
- Tarjetas blancas con sombras grandes y difusas, bordes muy redondeados en todo y efecto vidrio esmerilado.
- Inter, Roboto o la fuente del sistema como única tipografía.
- Íconos genéricos de corazones y regalos en cada rincón, emojis como decoración.
- Títulos tipo "Celebrate Mom's Special Day ✨", textos de marketing o en inglés.
- Todo centrado y simétrico como plantilla, rejillas perfectas de tarjetas iguales.
- Animaciones que rebotan, brillan o pulsan sin parar.
- Si dudas, pregúntate: ¿esto parece hecho para esta familia o podría ser de cualquier app de cumpleaños? Si es lo segundo, cámbialo.

## 6. Cada mensaje debe sentirse personal e íntimo

- El mensaje se muestra tal como lo escribió el familiar: sin corregir, sin recortar y sin frases añadidas por la app.
- La firma lleva nombre y parentesco ("Tu nieto Mateo"), como en una carta, no "Usuario 3".
- Una sola persona por pantalla. Nada de muros con 10 mensajes a la vez en la presentación.
- Los textos de la app hablan de tú, con cariño y en voz de familia: "Tu familia te escribió esto", no "Se han registrado 10 mensajes".
- En el formulario del familiar, el tono es de complicidad: "Ayúdanos con la sorpresa", "No le cuentes nada".
- Prohibido el lenguaje corporativo o de sistema visible para mamá: "error", "cargando datos", "usuario", "enviar formulario".

## 7. Proceso en dos pasadas

1. **Primera pasada:** maqueta la pantalla con contenido real o de ejemplo realista (nombres y mensajes de una familia ecuatoriana creíble, fotos de prueba), en un celular de 375 px de ancho.
2. **Autocrítica antes de entregar:**
   - ¿Una señora de 60 años lo lee sin lentes en su celular?
   - ¿Lo primero que se ve es una foto o palabras de la familia, y no la interfaz?
   - ¿Hay algo de la lista del punto 5?
   - ¿Se siente como un álbum, o como una app?
   - ¿Las animaciones son lentas y suaves, o llaman la atención por sí solas?
3. **Segunda pasada:** corrige todo lo que falló y recién ahí entrega.

## 8. Límites técnicos

- HTML, CSS y JavaScript sin frameworks pesados ni pasos de compilación: el sitio vive en GitHub Pages.
- Imágenes comprimidas en el celular antes de subirlas (máximo unos 1600 px y 500 KB).
- Máximo 2 familias tipográficas cargadas más la caligráfica, con `font-display: swap`.
- Que la primera pantalla cargue rápido aunque la señal sea mala.
