# Guía de capturas y evaluación visual

Material de apoyo para `docs/PRESENTACION.typ` / `.pdf`.

## Capturas ya incluidas

En `docs/presentacion/`:

- `01-inicio.png` · pantalla inicial.
- `02-pregunta-exploracion.png` · pregunta inicial + exploración recomendada.
- `03-paper-nota.png` · papers incluidos, secciones desplegables y nota visible.
- `04-criterios.png` · criterios editables antes de comparar.
- `05-comparacion.png` · comparación compacta y síntesis.
- `06-siguiente-pregunta.png` · siguiente pregunta desde la comparación.

## Cómo volver a tomar las capturas del prototipo

1. Ejecutar:

```bash
cd /home/off/code/ihc/newtesis-ia-exploracion/tesis-ia-exploracion
PORT=5174 node server.js
```

2. Abrir `http://localhost:5174` en Chrome a `1440 × 900`, zoom del navegador al `100 %` y sin barra de marcadores.
3. Seguir este recorrido:
   - Inicio: capturar la tarjeta **¿Qué quieres investigar?** con la caja visual de paper base.
   - Escribir la pregunta de demo, pulsar **Empezar** y capturar pregunta + exploración.
   - Pulsar **Incluir en análisis** en dos papers; abrir **Problema** y **Método** en el primero; añadir una nota visible; capturar.
   - Pulsar **Preparar comparación**, agregar un criterio propio y capturar el nodo de criterios.
   - Pulsar **Generar comparación** y capturar el nodo comparativo completo.
   - Pulsar **Crear siguiente pregunta** y capturar el nodo resultante.
4. Usar el botón de ajustar/centrar del lienzo antes de cada captura para que los nodos entren completos.

### Capturas pendientes recomendadas

- **Nota oculta:** en un nodo de paper, pulsar **Ocultar** en una nota y capturar el indicador **Nota oculta · mostrar** dentro del nodo. Sirve para demostrar que la nota se conserva.
- **Prompt interno:** escribir `metdo` (con error) en el prompt de un paper y capturar la respuesta dentro del mismo nodo con su fuente. Sirve para IT-3 y para el punto 5.
- **Prompt de comparación:** escribir `diferencias` o `vacíos` en el prompt del nodo de comparación y capturar la respuesta anidada.
- **Explorar desde este paper:** pulsar el botón y capturar el nuevo nodo de exploración hijo.

## Evaluación con eye tracking para 5–6 usuarios

### Preparación

- No borrar `gaze-sessions/`: las sesiones anteriores deben conservarse. Las nuevas sesiones se guardan con IDs nuevos.
- Usar el prototipo en `http://localhost:5174` con `node server.js` para que las sesiones se guarden en el servidor.
- Pedir consentimiento y explicar que el video se procesa localmente.
- Calibrar con los 20 puntos de WebGazer para mayor precisión (o usar el modo rápido de 5 puntos si solo se quiere una referencia aproximada); buena luz frontal y cámara a la altura de los ojos.

### Recorrido sugerido por usuario (6–8 minutos)

1. **IT-1:** escribir una pregunta y ajustar el enfoque en el prompt del nodo inicial.
2. **IT-2:** revisar la exploración recomendada, leer las razones y pedir «más como este», «que lo contradiga» u «otro método».
3. **IT-3:** incluir dos papers, desplegar secciones, hacer una pregunta interna (por ejemplo `limitaciones` o `metdo`), elegir criterios y generar la comparación.
4. **IT-4:** añadir una nota, ocultarla, guardar un paper o la síntesis y crear la siguiente pregunta.

### Registro

- Activar el seguimiento ocular antes de iniciar.
- Usar el selector **Tarea** en `IT-1`, `IT-2`, `IT-3`, `IT-4` o dejar **Automática**.
- Detener el seguimiento al terminar: la sesión se guarda con puntos, eventos, tareas y estados.
- Anotar brevemente: tarea completada, dificultad observada y cita del usuario.

### Capturas para las diapositivas 13 y 14

Para cada usuario:

1. Abrir `http://localhost:5174/visor.html`.
2. Seleccionar su sesión.
3. Elegir la tarea en el visor o usar la ventana automática de 10 s.
4. Capturar el panel del **heatmap** con el estado de la página visible.
5. Capturar la **línea de tiempo** si se quiere mostrar el recorrido entre tareas.
6. Guardar como `docs/presentacion/usuario-01-it2.png`, etc.

### Qué comparar en los datos

- **Atención por zona:** nodo de exploración, razones del ranking, secciones del paper, prompt interno, criterios, tabla, notas.
- **Tiempo por tarea:** duración de IT-1 a IT-4 y vueltas a tareas anteriores.
- **Transiciones:** recorridos entre nodos; si el usuario vuelve a la exploración antes de comparar.
- **Señales de esfuerzo:** atención sostenida en controles, texto pequeño o zonas de scroll; atención repartida entre tabla y síntesis.
- **Triangulación:** contrastar el heatmap con lo que el usuario dijo y con la tarea completada. El mapa de calor indica atención visual, no intención ni emoción por sí solo.

### Diapositivas cortas para exponer en 8 minutos

- Una diapositiva de método y tareas observadas.
- Una diapositiva con 2–3 heatmaps representativos; el resto como anexo.
- Una diapositiva de lectura: patrón común, excepción y ajuste de interfaz sugerido.

Evitar leer cada usuario en voz alta. Basta mostrar un caso típico, una excepción y la conclusión.
