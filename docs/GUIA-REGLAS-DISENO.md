# Guía de Reglas de Diseño de Interfaces

**Integrantes:**
- Lopez Zegarra Ivan Alexander
- Alfaro Buiza Jesus Alberto

---

## Índice

1. [Consistencia Perceptual y Marcos Mentales](#1-consistencia-perceptual-y-marcos-mentales-perceptual-biases--frames)
2. [Layout y Organización Gestalt](#2-layout-y-organización-gestalt-structure--grouping)
3. [Jerarquía de Información y Segmentación](#3-jerarquía-de-información-y-segmentación-visual-hierarchy--chunking)
4. [Accesibilidad Tipográfica y Lectura](#4-accesibilidad-tipográfica-y-lectura-typography--readability)
5. [Color e Integración Visual Universal](#5-color-e-integración-visual-universal-color-limits--accessibility)
6. [Visión Periférica y Alertas](#6-visión-periférica-y-alertas-peripheral-vision--alerts)
7. [Optimización de Carga Cognitiva y Navegación](#7-optimización-de-carga-cognitiva-y-navegación-memory--attention-limits)
8. [Ciclo de Ejecución, Rastro de Información y Cierre](#8-ciclo-de-ejecución-rastro-de-información-y-cierre-goal-execute-evaluate)
9. [Mejoras aplicadas](#mejoras-aplicadas)

---

## 1. Consistencia Perceptual y Marcos Mentales (Perceptual Biases & Frames)

- **Invariabilidad de controles en flujos secuenciales (Wizards):** Mantén la ubicación de los botones de navegación en posiciones idénticas a lo largo de todas las pantallas de un flujo.

  > **Caso:** App CarTrakr en iPhone (Capítulo 1, Fig. 1.3, Pág. 4–5). Si en la última pantalla de un asistente alternas la posición de los botones "Next" y "Back", los usuarios — guiados por la costumbre de los pasos previos — presionarán "Back" por error.

- **Estandarización de claves visuales y sombras:** Aplica convenciones estandarizadas cuando agregues profundidad visual a elementos gráficos.
- **Alineación con las metas inmediatas:** Coloca en la ruta visual de la pantalla la información exacta que el usuario requiere para cumplir su meta actual.

## 2. Layout y Organización Gestalt (Structure & Grouping)

- **Proximidad como agrupadora sin cajas de grupo redundantes:** Utiliza la cercanía espacial para agrupar controles en lugar de recargar la interfaz con recuadros o líneas de división.

  > **Caso:** Preferencias de teclado en Firefox (Capítulo 2, Fig. 2.4, Pág. 17). Demuestra cómo agrupar tres casillas de verificación (checkboxes) usando únicamente espacio en blanco/proximidad sin bordes ni cajas.

- **Contigüidad estricta entre etiqueta y control:** Coloca las etiquetas descriptivas inmediatamente contiguas al elemento de entrada correspondiente.

  > **Caso:** Formulario con botones de radio (Capítulo 2, Fig. 2.5, Pág. 17). En Delta.com (versión 2015, Fig. 2.5A) un mal espaciado hace que la etiqueta de un radio button quede más cerca del botón equivocado, mientras que en United.com (versión 2020, Fig. 2.5B) la contigüidad aclara qué etiqueta pertenece a qué opción.

- **Semejanza funcional (Similarity):** Asigna el mismo formato visual o estilo a elementos que compartan la misma categoría o estado.
- **Continuidad en controles de rango (Continuity):** Representa rangos y escalas continuas mediante ejes alineados.
- **Representación por cierre (Closure):** Para representar colecciones de archivos o mensajes, basta con mostrar superposiciones parciales de sus bordes.
- **Estructuración simétrica de datos (Symmetry):** Organiza datos complejos en distribuciones simétricas o tablas para agilizar su lectura.
- **Superposición de contexto (Figure/Ground):** Muestra paneles emergentes u opciones temporales oscureciendo ligeramente el fondo para preservar el contexto del usuario.

  > **Caso:** Avisos modales y menús desplegables (Capítulo 2, Fig. 2.19, Pág. 30). Muestra el aviso promocional en el sitio móvil de PBS.org (Fig. 2.19A) y el menú desplegable de configuraciones en Android (Fig. 2.19B), donde el contenido previo pasa a ser el fondo temporal.

- **Destino común (Common Fate):** Mueve de forma síncrona los elementos seleccionados para comunicar que están agrupados.

## 3. Jerarquía de Información y Segmentación (Visual Hierarchy & Chunking)

- **Redacción concisa y estructurada en listas:** Sustituye bloques de texto explicativo por viñetas o listas numeradas.

  > **Caso:** Itinerarios de vuelo y listas de tareas (Capítulo 3, Fig. 3.1 y 3.2, Pág. 31–32). Muestra cómo presentar un itinerario (United 237) o una lista de tareas pendientes (To do list) formateada en viñetas reduce drásticamente el tiempo de lectura.

- **Proximidad correcta entre valores y etiquetas:** Coloca las etiquetas inmediatamente encima o a la izquierda de sus valores correspondientes.
- **Marcado semántico y jerarquía accesible (WCAG):** Divide la pantalla en secciones claramente delimitadas mediante encabezados visibles e identifica estas secciones en código (`<h1>`–`<h6>`) para facilitar el escaneo por lectores de pantalla.
- **Segmentación de cadenas largas de datos (Chunking):** Divide números largos (teléfonos, tarjetas de crédito) en bloques pequeños.

  > **Caso:** Formato de números telefónicos y tarjetas (Capítulo 3, Fig. 3.9, Pág. 37–38). Demuestra que comparar 1234567890123456 contra 1234 5678 9012 3456 facilita la verificación visual.

- **Uso de controles específicos según el tipo de dato:** Emplea selectores combinados para evitar errores de tipeo.

## 4. Accesibilidad Tipográfica y Lectura (Typography & Readability)

- **Eliminación de ruido visual y fondos ruidosos:** No coloques texto sobre imágenes o patrones de fondo que reducen la legibilidad.

  > **Caso:** Blog uscpfa-sbay.blogspot.com (Capítulo 6, Fig. 6.9, Pág. 77). Muestra el error de utilizar texto rojo sobre una imagen de fondo de caligrafía china.

- **Garantía de contraste mínimo (4.5:1):** Asegura un contraste de luminancia elevado entre el texto y su fondo.
- **Eliminación de ruido por repetición en menús:** Evita repetir la misma frase descriptiva en cada opción de un menú desplegable.
- **Alineación a la izquierda vs. Centrado de texto:** Alinea los párrafos a la izquierda (en idiomas LTR). El texto centrado obliga al ojo a buscar un nuevo punto de inicio en cada línea.
- **Reducción del volumen de texto de instrucciones:** Elimina párrafos introductorios e instrucciones largas.

  > **Caso:** Catálogo de Costco.com (Capítulo 6, Fig. 6.21, Pág. 85). Muestra listas de productos descritas únicamente mediante viñetas clave y especificaciones técnicas sin párrafos redactados.

## 5. Color e Integración Visual Universal (Color Limits & Accessibility)

- **Uso de tonos primarios oponentes y saturados:** Selecciona colores primarios puros para asegurar una identificación rápida: rojo, verde, amarillo, azul, negro y blanco.
- **Separación de colores oponentes puros:** Evita adosar directamente colores oponentes puros para prevenir distorsiones visuales o sensación de vibración.

  > **Caso:** Texto y fondos oponentes (Capítulo 4, Fig. 4.15, Pág. 53). Ilustra la vibración molesta provocada al colocar texto verde sobre fondos rojos o texto amarillo sobre fondos azules puros.

- **Ampliación de muestras de color en leyendas:** Diseña las muestras de color en gráficos estadísticos con un área lo suficientemente grande para su discriminación.
- **Prueba de luminancia y diferenciación de enlaces:** Verifica que las diferencias de tono permanezcan visibles al convertir la pantalla a escala de grises.
- **Evitar combinaciones problemáticas para daltonismo (Deuteranopia):** Evita pares como rojo oscuro vs. negro, rojo oscuro vs. verde oscuro, azul vs. púrpura o verde claro vs. blanco.
- **Codificación redundante del color:** No transmitas información confiando exclusivamente en el color; acompáñala de formas, negritas o etiquetas.

  > **Caso:** Indicador de paso activo en flujo de compra (Capítulo 4, Fig. 4.5 y Fig. 4.18, Pág. 47 y 54–55). El diseño deficiente (Fig. 4.5 y 4.18A) marcaba el paso actual únicamente con un tono verde pálido; el diseño corregido (Fig. 4.18B) añade un borde en negrita, texto en negrita y la propiedad `ALT-text="current step"`.

## 6. Visión Periférica y Alertas (Peripheral Vision & Alerts)

- **Ubicación de errores en el área de foco (Fóvea):** Despliega los mensajes de error directamente junto al campo de entrada editado o sobre el botón de acción presionado.
- **Uso de símbolos estandarizados y reserva del rojo:** Acompaña los avisos con íconos de advertencia universales y reserva el color rojo exclusivamente para fallas o alertas críticas.
- **Atracción periférica mediante animación breve (Wiggle):** Para asegurar la vista del usuario hacia una notificación fuera de su foco, aplica un movimiento o vibración de corta duración (0.25 a 0.5 segundos).

  > **Caso:** Diálogos emergentes modales (Capítulo 5, 5.13, Pág. 70). Muestra ventanas modales para notificar la falta de datos obligatorios o confirmaciones de sobrescritura en Microsoft Excel y Adobe InDesign.

- **Diseño de íconos periféricamente reconocibles:** Diseña íconos con siluetas y tonos distintivos para facilitar su localización periférica en paletas densas.

  > **Caso:** Paleta de aplicaciones en macOS (Capítulo 5, Fig. 5.22, Pág. 75). Un ícono de calendario (rectángulo blanco con detalles negros) atrae la atención periférica de forma diferente a un ícono circular azul.

## 7. Optimización de Carga Cognitiva y Navegación (Memory & Attention Limits)

- **Límite de opciones simultáneas:** Limita las alternativas de decisión en pantalla a un rango de 4 ± 1 elementos simultáneos.
- **Un Call to Action (CTA) dominante por pantalla:** Define una única acción principal por vista y aplica embudos de proceso (process funnels) para guiar al usuario sin distracciones hacia su objetivo.
- **Arquitectura de navegación ancha y poco profunda:** Diseña arquitecturas de información de pocos niveles de profundidad y añade rutas de migas de pan (breadcrumbs) si la jerarquía supera los dos niveles.
- **Soporte a la memoria manteniendo los parámetros de búsqueda:** Conserva los datos ingresados previamente por el usuario a la vista para evitar que deba memorizarlos.

## 8. Ciclo de Ejecución, Rastro de Información y Cierre (Goal-Execute-Evaluate)

- **Transparencia de la herramienta ("Don't Make Me Think"):** Diseña la interfaz para que funcione de manera fluida sin obligar al usuario a descifrar la herramienta.
- **Rastro de información explícito (Information Scent):** Utiliza nombres de botones y enlaces que contengan exactamente las palabras clave de la meta del usuario.
- **Marcado explícito del estado del proceso:** Muestra visualmente qué tareas han sido completadas frente a las pendientes.

  > **Caso:** Etiquetado de archivos en macOS (Capítulo 8, Fig. 8.6, Pág. 96–97). Muestra cómo los usuarios asignan etiquetas de color a archivos o carpetas en el Finder de macOS para dar seguimiento a los documentos ya procesados.

- **Indicadores visuales de progreso por etapas:** Incorpora barras o secuencias numeradas que indiquen el avance en formularios multietapa.

---

## Mejoras aplicadas

**Tarea del proyecto:** *Registrar y organizar la información:* Guardar de forma ordenada las referencias, los papers, las notas y la estrategia de búsqueda, para poder citar y retomar el trabajo en cualquier momento.

### Mejora 1 — Papers guardados visibles y accionables

**Antes:** el texto "… guardados" no era un elemento clickable, no permitía ver la lista de papers guardados. Limita la visibilidad de acciones.

![Antes: el contador «1 guardados» de la barra superior no es clickable y no hay lista de guardados](mejoras-aplicadas/01-guardados-antes.png)

**Después:** lista desplegable para ver los papers guardados.

![Después: bandeja «Guardados» desplegable en la barra lateral, con el paper guardado y su acción de quitar](mejoras-aplicadas/02-guardados-despues.png)

### Mejora 2 — Figura/fondo en el modal flotante

**Antes:** el modal flotante no se resalta del fondo, no aplica figura/fondo.

![Antes: el popover «¿Cómo se obtuvo?» flota sin atenuar el fondo](mejoras-aplicadas/03-modal-antes.png)

**Después:** ahora el modal flotante resalta del fondo aplicando opacidad al fondo, permite enfocarnos en el modal sin perder el contexto principal.

![Después: el popover se separa del fondo atenuado, preservando el contexto](mejoras-aplicadas/04-modal-despues.png)

### Mejora 3 — Feedback y visibilidad del zoom

**Antes:** no se obtiene feedback del zoom y tampoco se tiene visibilidad de la funcionalidad de zoom.

![Antes: la barra inferior solo muestra deshacer, rehacer y ajustar; no hay control de zoom](mejoras-aplicadas/05-zoom-antes.png)

**Después:** se agregó feedback del zoom al usuario y se agregaron botones para tener visibilidad sobre la funcionalidad.

![Después: barra inferior con −, porcentaje de zoom (37 %) y +](mejoras-aplicadas/06-zoom-despues.png)

---

**Tarea del proyecto:** *Comparar y sintetizar papers:* Contrastar los papers según criterios como método, datos y resultados para identificar coincidencias, diferencias y vacíos, y construir la tabla comparativa del estado del arte.

### Mejora 4 — Categorías plegables

**Antes:** las seis categorías mostraban todas sus opciones al mismo tiempo —hasta 30 controles en una columna de 300 px—, así que la paleta se leía como una lista plana con scroll, sin separar la decisión «qué categoría» de la decisión «qué valor».

![Antes: cada categoría despliega todas sus opciones y la paleta ocupa más de una pantalla](mejoras-aplicadas/07-categorias-antes.png)

**Después:** cada categoría ocupa una sola fila con su título, el total de papers que tienen ese dato y el indicador «En uso». El botón ▾ abre las opciones en el mismo lugar y solo una categoría puede estar abierta a la vez, de modo que la paleta nunca muestra dos niveles de decisión simultáneos.

![Después: categorías plegadas con total y control ▾; la abierta conserva las opciones y sus conteos](mejoras-aplicadas/08-categorias-despues.png)

**Por qué (guía de diseño):**

- **§7 Límite de opciones simultáneas (4 ± 1):** antes se competía entre ~30 alternativas; ahora son 6 filas y, al abrir, 5 opciones. Se separa una decisión de la otra.
- **§1 Consistencia perceptual:** el control de plegado vive siempre en el mismo borde derecho de cada categoría, con el mismo chevron y la misma rotación, y el total permanece visible sin abrir nada.
- **§7 Soporte a la memoria:** el estado abierto/cerrado se conserva al repintar la paleta (mientras la IA lee los papers) y el total se actualiza en vivo, así que el usuario no pierde su contexto.

