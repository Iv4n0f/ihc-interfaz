# Evaluación cualitativa con heatmaps y paso temporal

## Criterio de análisis

La evaluación es **cualitativa y de atención**. No se buscan promedios numéricos rígidos: cada usuario lee distinta cantidad de información, en distinto orden y puede volver atrás. El visor ayuda a describir **dónde mira, en qué orden y en qué momento**, para interpretarlo junto con la observación y el comentario del usuario.

## Ventanas de análisis en el visor

- El heatmap del intervalo y el paso temporal usan **el mismo intervalo y filtro**.
- Por defecto se usa **Solo este estado**: el intervalo corresponde a la vista fija capturada y a los puntos de mirada de ese estado.
- Al desactivar **Solo este estado**, ambos analizan todos los puntos del intervalo seleccionado (tarea, ventana automática o intervalo manual).
- La trayectoria temporal agrupa la mirada en **ventanas de 1 segundo** (más estables que 0.5 s con muestras cada 100 ms). Las marcas temporales son relativas al estado y empiezan en **1**, sin segundos absolutos.
- En cada ventana se calcula: cantidad de puntos, zona dominante, elemento/nodo observado, centro de mirada `(x, y)` y desplazamiento respecto a la ventana anterior.
- El resumen numérico muestra recorrido total, desplazamiento medio por ventana, desplazamiento neto y zona dominante.

## Flujo ideal por tarea de interfaz

### IT-1 · Encuadrar la investigación

**Qué hace el usuario:**

1. Escribe una pregunta, tema o intención.
2. Lee «Esto entendí de tu solicitud».
3. Ajusta el enfoque desde el prompt interno si es necesario.

**Dónde debería mirar:**

- nodo de Pregunta inicial;
- bloque «Esto entendí» y palabras clave;
- prompt interno de ajuste.

**Qué se espera en el visor:**

- heatmap concentrado en el cuerpo del nodo de pregunta y su interpretación;
- paso temporal estable, con pocos saltos hacia la barra superior u otras zonas;
- si la trayectoria salta rápidamente a la exploración sin detenerse en la interpretación, revisar si el bloque «Esto entendí» necesita más jerarquía.

### IT-2 · Explorar papers relacionados

**Qué hace el usuario:**

1. Revisa las prioridades y las razones de cada paper recomendado.
2. Decide qué papers incluir.
3. Opcionalmente pide desde el prompt interno: mismo país, que lo contradiga, otro método, etc.

**Dónde debería mirar:**

- etiquetas de prioridad;
- título y metadatos de cada candidato;
- explicación «Por qué»;
- botón **Incluir en análisis**;
- prompt interno cuando pide nuevos papers.

**Qué se espera en el visor:**

- heatmap sobre las tarjetas de candidatos y, sobre todo, sobre las razones;
- trayectoria que recorra los candidatos en orden vertical, con pausas en los textos de justificación;
- si la mirada se concentra solo en los botones o títulos sin pasar por «Por qué», hay riesgo de interacción button-first y conviene reforzar la justificación.

### IT-3 · Contrastar y sintetizar papers

**Qué hace el usuario:**

1. Incluye dos o más papers.
2. Despliega Problema, Método, Resultados y Limitaciones.
3. Pregunta dentro de un paper con el prompt interno.
4. Pulsa **Preparar comparación**.
5. Elige, edita o agrega criterios.
6. Genera o actualiza la comparación y revisa tabla, hallazgos, síntesis y fuentes.
7. Puede preguntar en el prompt interno de la comparación.

**Dónde debería mirar:**

- secciones colapsables y su detalle;
- prompt interno y notas del paper;
- lista de criterios;
- botón **Generar/Actualizar comparación**;
- tabla comparativa, hallazgos, síntesis y fuentes;
- prompt interno de la comparación.

**Qué se espera en el visor:**

- trayectoria que pase del nodo de paper al nodo de criterios y luego al nodo comparativo;
- heatmap sobre la tabla y la síntesis, no solo sobre cabeceras o botones;
- pausas prolongadas (baja distancia entre ventanas) sobre el detalle del paper y la tabla;
- si hay muchos saltos entre nodos o hacia controles, revisar el layout automático o la cantidad de información visible.

### IT-4 · Conservar el proceso

**Qué hace el usuario:**

1. Añade una nota a un nodo.
2. Colapsa el nodo y comprueba el contador de notas en la esquina.
3. Oculta o muestra notas.
4. Crea las siguientes preguntas y elige una según su prioridad y razón.
5. Abre una nueva exploración.

**Dónde debería mirar:**

- zona de notas, **Añadir nota**, **Ocultar** y contador de notas;
- nodo de siguientes preguntas: prioridad, texto y razón;
- botón **Explorar esta pregunta**.

**Qué se espera en el visor:**

- atención sobre las opciones de siguiente pregunta y sus razones, no solo sobre el botón;
- trayectoria breve y concentrada en notas y siguiente pregunta;
- si no encuentra el contador de notas o el botón de explorar, revisar visibilidad y ubicación.

## Lectura del paso temporal

- **Baja distancia entre ventanas:** la mirada permanece en una zona; suele indicar lectura o concentración.
- **Saltos amplios y repetidos:** el usuario está buscando información o saltando entre controles; puede indicar carga visual.
- **Recorrido ordenado y progresivo:** el usuario sigue la secuencia prevista de la tarea.
- **Bucles entre dos zonas:** comparación activa, pero también posible duda entre dos elementos.
- **Zona dominante fuera del contenido esperado:** oportunidad de mejora de jerarquía o layout.

Siempre se interpreta junto con lo que el usuario dijo y con la tarea completada. El heatmap y la trayectoria indican atención visual, no comprensión ni intención por sí solos.
