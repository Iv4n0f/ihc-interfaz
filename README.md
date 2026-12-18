# Tesis IA · Exploración por ramas (prototipo)

Prototipo navegable para el proyecto de IHC. No necesita instalar nada.

## Abrirlo

- **Windows:** doble clic en `iniciar.bat`. Se abre http://localhost:5173
- **Terminal:** `node server.js` (o `npm start`) y entra a http://localhost:5173
- **Sin Node:** `python -m http.server 5173`, o doble clic en `index.html`

Para detenerlo, cierra la ventana negra (o Ctrl+C).

## Qué se puede probar

La interfaz es un espacio de investigación en **una sola vista**, organizado por nodos y sin pestañas ni barra de categorías.

1. **Inicio:** escribe cualquier pregunta o tema (y opcionalmente elige un paper base). Siempre entras al mismo espacio de trabajo.
2. **Pregunta inicial (IT-1):** la IA muestra qué entendió y permite ajustar el enfoque.
3. **Exploración recomendada (IT-2):** los papers aparecen ordenados por importancia, con una explicación de por qué están ahí y por qué uno va antes que otro. Desde el prompt interno del nodo puedes pedir «más como este», «que lo contradiga», «otro método», etc.
4. **Papers:** pulsa **Incluir en análisis** para crear su nodo. Cada nodo tiene secciones colapsables (Problema, Método, Resultados, Limitaciones), un prompt interno, notas visuales que se pueden ocultar sin borrarse, guardar y **Explorar desde este paper**.
5. **Criterios y comparación (IT-3):** selecciona dos o más papers, pulsa **Preparar comparación**, elige o agrega criterios y pulsa **Generar comparación**. La tabla es compacta, adaptable y sin scrollbars internas. El nodo de comparación permite preguntar por diferencias, coincidencias, vacíos o fuentes.
6. **Conservar y continuar (IT-4):** añade notas ocultables a los nodos, guarda papers o la síntesis y crea la siguiente pregunta desde la comparación para iniciar otra exploración.
7. **Organización:** los nodos se acomodan automáticamente en horizontal/vertical según la bifurcación; puedes arrastrarlos desde su cabecera y usar **Restablecer distribución automática**. Cada nodo tiene **−** para colapsarse a información básica y **×** para cerrar su rama y ocultar sus hijos sin borrarlos; al abrirlo reaparecen con su estado.
8. **Seguimiento ocular y visor:** se conservan las sesiones, mapas de calor y el visor de estados HTML/CSS con las nuevas tareas IT-1, IT-2, IT-3 e IT-4.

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
- `docs/INFORME-FINAL.typ` · fuente Typst del informe final; PDF en `docs/Informe_Ivan_Lopez_Jesus_Alfaro.pdf`.
- `docs/PRESENTACION.typ` · fuente Typst de diapositivas; PDF en `docs/Diapositivas_Ivan_Lopez_Jesus_Alfaro.pdf`.
- `docs/BITACORA-INTERFAZ.md` · bitácora cronológica de cambios de interfaz, sin fechas.
- `docs/BITACORA-INTERFAZ.pdf` · versión Typst con la tabla de evidencias y capturas.
- `docs/bitacora/` · capturas usadas como evidencia.

- `docs/EVALUACION-HEATMAPS.md` · guía de evaluación cualitativa con heatmaps y paso temporal.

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
