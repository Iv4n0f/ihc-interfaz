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
5. Con 2 o más papers adjuntos, usa **Comparar**. Los nodos comparativos adaptan su ancho para mostrar la tabla completa sin barras de desplazamiento internas.
6. ⓘ explica cómo se obtuvo cada rama; «Añadir categoría» crea una propia (máx. 8 en total).
7. Abajo a la izquierda: deshacer, rehacer y ajustar el diagrama. Abajo a la derecha: minimapa.
8. **Seguimiento ocular (opcional):** pasa el cursor por el icono de ojo de la barra superior. Usa **WebGazer** con una calibración de **20 puntos** (5 columnas × 4 filas alternas del layout 5×7, cerca de los bordes) y, al terminar, un círculo muestra la zona de mirada. El icono de diana que aparece al lado permite **ocultar o mostrar la burbuja** sin dejar de registrar puntos. El selector **Tarea** permite marcar IT-1, IT-2.1, IT-2.2 e IT-3 mientras se evalúa; en «Automática» el visor agrupa las acciones por tarea. Mientras la sesión está activa se guardan estados reales de la interfaz como HTML/CSS exacto (sin rasterizar), cuando la interacción se detiene y cuando cambia el zoom, se abre/cierra un popup o diálogo, o se abre la bandeja. Además se registran las acciones (clic, envío, pregunta) y los intervalos de tarea. Requiere abrir el proyecto con `localhost` y permitir la cámara. El procesamiento es local: el vídeo no se envía a ningún servidor. Para mejor precisión vertical: cámara a la altura de los ojos, luz de frente, sin reflejos, cabeza recta y mover solo los ojos. Si usas lentes, evita que la pantalla o una lámpara se refleje en los cristales.
9. **Sesiones y mapa de calor:** las sesiones se identifican como `sesion-01`, `sesion-02`, etc. No guardan fecha ni hora; conservan su duración y sus datos de análisis. Al desactivar el seguimiento se guarda la sesión con sus puntos, acciones, tareas y duración. El icono de mapa de calor abre el heatmap de cada sesión; permite elegir la sesión, descargar sus puntos en JSON y borrarla. Con `node server.js`, cada sesión se guarda además en `gaze-sessions/` como `<id>.json` (puntos, acciones, tareas y duración) y `<id>.png` (heatmap). Con `python -m http.server` el heatmap queda solo en `localStorage`, porque no existe la API de guardado.
10. **Visor de sesiones:** abre `http://localhost:5173/visor.html` o usa **Abrir visor** desde el panel de mapa de calor. Lista todas las sesiones y muestra:
    - **línea de tiempo de estados y acciones**: cada captura es un estado de la página (incluye zoom, popups, diálogos y bandeja) y cada acción queda marcada; puedes hacer clic, arrastrar o usar «Acción ◀ / Acción ▶» para recorrerla;
    - **franja de estados bajo el slider**: muestra qué captura corresponde a cada tramo, con su tarea, zoom y popup/diálogo;
    - **heatmap del intervalo** y **heatmap total** generados con **heatmap.js (h337)** sobre la captura real del estado seleccionado, con opción de limitar los puntos al estado actual;
    - **análisis temporal por tarea**: el heatmap arranca con una ventana automática de 10 s alrededor del instante seleccionado; también puedes elegir una tarea, la sesión completa o definir inicio/fin manuales. Muestra duración, tiempo de mirada, zona dominante y estados cubiertos;
    - **anotación manual de tareas**: mueve el tiempo, fija «Inicio aquí» y «Fin aquí», elige IT-1, IT-2.1, IT-2.2 o IT-3 y pulsa «Asignar tarea». La aproximación automática es solo una base editable; las tareas manuales se guardan en el JSON de la sesión;
    - resumen, zonas y elementos más vistos, recorrido de mirada del intervalo y tabla de muestras con tiempo/tarea/zona/elemento/estado/coordenadas;
    - descarga de JSON/PNG y borrado de la sesión.

    Los estados se guardan como **HTML + CSS exacto de la interfaz**, no como imágenes. El calor del visor se genera con **heatmap.js**. El visor precarga los estados en una ventana de iframes y cachea los heatmaps para que el slider no recargue la interfaz al desplazarse. Cada estado conserva popups, diálogos y scrims tal como estaban en la captura. No depende de la estructura DOM actual: usa el HTML/CSS y los metadatos guardados en cada sesión, de modo que la interfaz puede seguir cambiando sin romper el análisis.

El botón ↻ de la barra superior reinicia la demostración.

## Importante

Los 18 papers, autores, revistas, DOI y respuestas de la IA son **ficticios** (simulación tipo Mago de Oz).
No hay llamadas reales a una IA.

## Documentación

- `docs/HTA-INTERFAZ.md` · HTA de interfaz con 3 tareas evaluables y variantes IT-2.1/IT-2.2.
- `docs/HTA-INTERFAZ.pdf` · versión PDF del HTA.
- `docs/HTA-CONOCIMIENTO.typ` / `.pdf` · HTA de usuario y de interfaz centrado en la construcción del conocimiento, con títulos, subtareas y planes.
- `docs/HTA-USUARIO-CONOCIMIENTO.md` · notas de desarrollo del HTA de usuario (objetivos, resultados, fin y correspondencia).
- `docs/HTA-INTERFAZ-CONOCIMIENTO.md` · notas de desarrollo del HTA de interfaz (objetivos, alcance, presentación progresiva y zonas).
- `docs/INFORME-INTERFAZ.typ` / `.pdf` · HTA corregido, flujos de trabajo por usuario con mapas de calor y bitácora resumida.
- `docs/BITACORA-INTERFAZ.md` · bitácora cronológica de cambios de interfaz, sin fechas.
- `docs/BITACORA-INTERFAZ.pdf` · versión Typst con la tabla de evidencias y capturas.
- `docs/bitacora/` · capturas usadas como evidencia.

## Estructura

- `index.html` · `css/styles.css`
- `visor.html` · `css/visor.css` · `js/visor.js` visor independiente de sesiones y heatmaps
- `js/data.js` papers y categorías · `js/answers.js` respuestas simuladas
- `js/blocks.js` texto enriquecido (tablas, gráficos, diagramas) · `js/app.js` lienzo y asistente
- `js/eyetracking.js` WebGazer, calibración, sesiones, capturas, acciones, tareas, zonas y heatmap
- `js/vendor/webgazer.js` WebGazer local
- `js/vendor/heatmap.js` (min) mapas de calor del visor
- `js/vendor/simpleheat.js` mapas de calor dentro del prototipo
- `mediapipe/face_mesh` recursos locales del rastreador facial que usa WebGazer
- `gaze-sessions/` sesiones guardadas: `<id>.json`, `<id>.png`, `<id>-ui.css` y `<id>-snap-###.html` (estados reales)
- `server.js` servidor local sin dependencias y API de sesiones
- `scripts/rendimiento-max.sh` · perfil de rendimiento máximo temporal
- `scripts/migrar-sesiones-hta.py` · migración de sesiones antiguas al HTA actual y a IDs sin fecha
