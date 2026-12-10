# Tesis IA · Exploración por ramas (prototipo)

Prototipo navegable para el proyecto de IHC. No necesita instalar nada.

## Abrirlo

- **Windows:** doble clic en `iniciar.bat`. Se abre http://localhost:5173
- **Terminal:** `node server.js` (o `npm start`) y entra a http://localhost:5173
- **Sin Node:** `python -m http.server 5173`, o doble clic en `index.html`

Para detenerlo, cierra la ventana negra (o Ctrl+C).

## Qué se puede probar

1. Arrastra una categoría (⠿) al lienzo: se abre una rama por opción.
2. Arrastra una categoría u opción sobre una rama: se abren ramas dentro de ella.
3. Marca papers (☐): se adjuntan al asistente de la derecha.
4. Usa una acción (Resumir, Método, Resultados…) o escribe una pregunta: la respuesta aparece como nodo hijo del paper.
5. Con 2 o más papers adjuntos, usa **Comparar**.
6. ⓘ explica cómo se obtuvo cada rama; «Añadir categoría» crea una propia (máx. 8 en total).
7. Abajo a la izquierda: deshacer, rehacer y ajustar el diagrama. Abajo a la derecha: minimapa.
8. **Seguimiento ocular (opcional):** pasa el cursor por el icono de ojo de la barra superior. Usa **WebGazer** con una calibración de 35 puntos (5 columnas × 7 filas, cerca de los bordes) y, al terminar, un círculo muestra la zona de mirada. El icono de diana que aparece al lado permite **ocultar o mostrar la burbuja** sin dejar de registrar puntos. Mientras la sesión está activa se guardan capturas reales del estado de la página con `html2canvas`. Requiere abrir el proyecto con `localhost` y permitir la cámara. El procesamiento es local: el vídeo no se envía a ningún servidor. Para mejor precisión vertical: cámara a la altura de los ojos, luz de frente, sin reflejos, cabeza recta y mover solo los ojos. Si usas lentes, evita que la pantalla o una lámpara se refleje en los cristales.
9. **Sesiones y mapa de calor:** al desactivar el seguimiento se guarda la sesión con sus puntos y duración. El icono de mapa de calor abre el heatmap de cada sesión; permite elegir la sesión, descargar sus puntos en JSON y borrarla. Con `node server.js`, cada sesión se guarda además en `gaze-sessions/` como `<id>.json` (puntos y tiempos) y `<id>.png` (heatmap). Con `python -m http.server` el heatmap queda solo en `localStorage`, porque no existe la API de guardado.
10. **Visor de sesiones:** abre `http://localhost:5173/visor.html` o usa **Abrir visor** desde el panel de mapa de calor. Lista todas las sesiones y muestra:
    - **reproducción sobre capturas reales de la página**: puedes mover la línea de tiempo, reproducir la sesión y ver el punto de mirada sobre el estado real de la interfaz en ese momento;
    - heatmap sobre la captura real (o sobre el mapa de interfaz si la sesión es antigua y no tiene capturas);
    - resumen, cronología por zona con cabezal de reproducción, zonas y elementos más vistos, recorrido de mirada y tabla de muestras con tiempo/zona/elemento/coordenadas;
    - descarga de JSON/PNG y borrado de la sesión.

    El heatmap se genera con **simpleheat**, una implementación mínima orientada a canvas del enfoque de heatmap.js. Las capturas se toman con **html2canvas**.

El botón ↻ de la barra superior reinicia la demostración.

## Importante

Los 18 papers, autores, revistas, DOI y respuestas de la IA son **ficticios** (simulación tipo Mago de Oz).
No hay llamadas reales a una IA ni a Semantic Scholar.

## Documentación

- `docs/HTA-INTERFAZ.md` · HTA de tareas reales de la interfaz para medir tiempos y heatmaps por tarea.

## Estructura

- `index.html` · `css/styles.css`
- `visor.html` · `css/visor.css` · `js/visor.js` visor independiente de sesiones y heatmaps
- `js/data.js` papers y categorías · `js/answers.js` respuestas simuladas
- `js/blocks.js` texto enriquecido (tablas, gráficos, diagramas) · `js/app.js` lienzo y asistente
- `js/eyetracking.js` WebGazer, calibración, sesiones, capturas, zonas y heatmap
- `js/vendor/webgazer.js` WebGazer local
- `js/vendor/simpleheat.js` dibujo de mapas de calor sobre canvas
- `js/vendor/html2canvas.min.js` captura del estado real de la página
- `mediapipe/face_mesh` recursos locales del rastreador facial que usa WebGazer
- `gaze-sessions/` sesiones guardadas: `<id>.json`, `<id>.png` y `<id>-snap-###.jpg` (capturas reales)
- `server.js` servidor local sin dependencias y API de sesiones
