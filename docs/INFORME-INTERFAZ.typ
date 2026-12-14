#set page(
  paper: "a4",
  margin: (x: 2.0cm, y: 2.0cm),
  numbering: "1",
)
#set text(font: "New Computer Modern", size: 10pt, lang: "es")
#set par(justify: true, leading: 0.64em, spacing: 0.8em)
#set heading(numbering: none)
#show heading: it => {
  v(0.75em, weak: true)
  set text(fill: rgb("#2F1B7A"))
  if it.level == 1 { set text(size: 21pt); block(it) }
  else if it.level == 2 { set text(size: 15pt); block(it) }
  else if it.level == 3 { set text(size: 13pt); block(it) }
  else if it.level == 4 { set text(size: 11.5pt); block(it) }
  else { set text(size: 10.8pt, style: "italic"); block(it) }
  v(0.15em, weak: true)
}
#show strong: set text(fill: rgb("#2F1B7A"))
#let horizontalrule = line(start: (0%, 0%), end: (100%, 0%), stroke: 0.4pt + luma(190))
#set table(inset: 3.5pt, stroke: 0.45pt + luma(185), fill: (_, y) => if y == 0 { luma(232) })
#let evidence(path, caption) = {
  block(width: 100%, breakable: false, inset: (y: 5pt))[
    #image(path, width: 100%)
    #v(2pt)
    #text(size: 8.8pt, fill: luma(85))[#caption]
  ]
}

= Informe de interfaz · Wayfinder

#text(size: 11pt, fill: luma(90))[
  HTA corregido, tiempos por tarea en las sesiones de prueba y bitácora resumida de cambios.
]

#v(0.4em)
#block(fill: luma(246), stroke: 0.4pt + luma(205), inset: 9pt, radius: 4pt)[
  *Contenido.* 1) HTA jerárquico con tres tareas evaluables. 2) Tiempos observados por tarea y sesión frente a los tiempos esperados de diseño. 3) Resumen de los tres cambios de interfaz implementados.
]

#pagebreak()

== 1. HTA de la interfaz

=== 0. Operar la interfaz (IT-0)
<0-operar-la-interfaz-it-0>
Objetivo: completar una revisión de papers usando los controles visibles
de Wayfinder.

Tareas evaluables: #strong[1, 2 y 3];. La tarea #strong[2] es una sola
tarea con dos subtareas: #strong[2.1 Consulta individual (IT-2.1)] y
#strong[2.2 Comparación (IT-2.2)];.

#quote(block: true)[
#strong[Precondición compartida:] adjuntar papers al asistente no se
mide dentro de las tareas 1 y 2. Se realiza antes de iniciar el
intervalo correspondiente. La tarea 3 sí mide el guardado porque ese es
su objetivo.
]

#horizontalrule

#pagebreak()

=== 1. Explorar y filtrar papers (IT-1)
<1-explorar-y-filtrar-papers-it-1>
#strong[Objetivo:] abrir una rama de exploración y dejar visibles los
papers que interesan.

#strong[Precondición:] sesión abierta.

==== 1.1 Abrir o expandir categoría
<11-abrir-o-expandir-categoría>
- 1.1.1 Pulsar la categoría o su control de expansión.
- 1.1.2 Elegir la ruta donde se abrirá la rama.

==== 1.2 Elegir opción
<12-elegir-opción>
- 1.2.1 Pulsar una opción de la categoría.
- 1.2.2 Confirmar la apertura de la rama.

==== 1.3 Revisar rama
<13-revisar-rama>
- 1.3.1 Leer el conteo de papers.
- 1.3.2 Ver los papers de la rama.
- 1.3.3 Consultar la procedencia de la rama si hace falta.

#strong[Resultado observable:] rama abierta en el lienzo, con su conteo
y sus papers visibles.

#strong[Fin de la tarea:] la rama queda visible y el usuario puede
decidir qué paper le interesa.

#strong[No incluye:] adjuntar papers al asistente ni guardarlos.

==== Plan 1 · Explorar y filtrar papers
<plan-1--explorar-y-filtrar-papers>
- #strong[Plan base:] hacer 1.1, después 1.2 y 1.3.
- #strong[Si la categoría ya está abierta:] empezar en 1.2.1.
- #strong[Si la opción ya existe como rama:] reutilizarla y continuar en
  1.3.
- #strong[Si la rama está vacía:] hacer 1.3.3 para revisar la
  procedencia.

#horizontalrule

#pagebreak()

=== 2. Analizar papers (IT-2)
<2-analizar-papers-it-2>
#strong[Objetivo:] comprender un paper individual o comparar y
sintetizar varios papers.

#strong[Precondición:] papers adjuntos al asistente: uno para 2.1 y al
menos dos para 2.2. Adjuntarlos no forma parte del intervalo de la tarea
2.

==== 2.1 Consulta individual (IT-2.1)
<21-consulta-individual-it-21>
===== 2.1.1 Elegir acción
<211-elegir-acción>
- 2.1.1.1 Seleccionar Resumir, Método, Resultados, Limitaciones,
  Conceptos, Términos o Citar (APA).
- 2.1.1.2 Esperar la respuesta.

===== 2.1.2 Leer respuesta
<212-leer-respuesta>
- 2.1.2.1 Leer el nodo de respuesta; expandirlo si está contraído.
- 2.1.2.2 Identificar el paper y la fuente asociados.

===== 2.1.3 Preguntar #emph[(opcional)]
<213-preguntar-opcional>
- 2.1.3.1 Escribir una pregunta sobre ese paper.
- 2.1.3.2 Enviarla.
- 2.1.3.3 Leer el nodo de respuesta.

===== 2.1.4 Revisar fuente #emph[(opcional)]
<214-revisar-fuente-opcional>
- 2.1.4.1 Contrastar la respuesta con la fuente indicada.
- 2.1.4.2 Confirmar que la respuesta corresponde al paper.

#strong[Resultado observable:] nodo de respuesta sobre un paper, con
contenido y fuente legibles.

#strong[Fin:] el usuario leyó la respuesta y, si lo necesitó, verificó
la fuente.

#horizontalrule

==== 2.2 Comparación (IT-2.2)
<22-comparación-it-22>
===== 2.2.1 Ejecutar comparación
<221-ejecutar-comparación>
- 2.2.1.1 Verificar que el CTA cambie a «Comparar y sintetizar».
- 2.2.1.2 Pulsar «Comparar y sintetizar».
- 2.2.1.3 Esperar la comparativa.

===== 2.2.2 Revisar tabla
<222-revisar-tabla>
- 2.2.2.1 Leer los criterios comparados.
- 2.2.2.2 Revisar los papers vinculados.

===== 2.2.3 Revisar diferencias
<223-revisar-diferencias>
- 2.2.3.1 Leer los hallazgos numerados.
- 2.2.3.2 Identificar coincidencias, diferencias y vacíos.

===== 2.2.4 Leer síntesis
<224-leer-síntesis>
- 2.2.4.1 Leer la síntesis conjunta.
- 2.2.4.2 Revisar las citas conservadas.

===== 2.2.5 Gestionar fuentes #emph[(opcional)]
<225-gestionar-fuentes-opcional>
- 2.2.5.1 Vincular otro paper.
- 2.2.5.2 Quitar un paper.
- 2.2.5.3 Confirmar la actualización.

#strong[Resultado observable:] nodo de comparación con tabla, hallazgos
y síntesis conjunta.

#strong[Fin:] el usuario leyó la tabla, las diferencias y la síntesis.

#strong[Caso límite:] si hay dos o más papers adjuntos y el usuario
pulsa «Resumir», la app genera una comparativa. Esa interacción se mide
como #strong[2.2 Comparación (IT-2.2)];.

==== Plan 2 · Analizar papers
<plan-2--analizar-papers>
- #strong[Si hay un paper:] hacer 2.1.1 y 2.1.2.
- #strong[Si hay dos o más papers:] hacer 2.2.1, 2.2.2, 2.2.3 y 2.2.4.
- #strong[Si necesita aclarar una consulta individual:] hacer 2.1.3 y
  volver a 2.1.2.
- #strong[Si desconfía de la respuesta individual:] hacer 2.1.4.
- #strong[Si falta o sobra una fuente en la comparación:] hacer 2.2.5 y
  volver a 2.2.2.

#horizontalrule

#pagebreak()

=== 3. Guardar y organizar evidencia (IT-3)
<3-guardar-y-organizar-evidencia-it-3>
#strong[Objetivo:] conservar un paper o un vacío en la bandeja de
guardados.

#strong[Precondición:] paper o rama visible en el lienzo.

==== 3.1 Guardar paper
<31-guardar-paper>
- 3.1.1 Pulsar el marcador del paper.
- 3.1.2 Verificar el contador de «Guardados».

==== 3.2 Abrir guardados
<32-abrir-guardados>
- 3.2.1 Pulsar la bandeja «Guardados».
- 3.2.2 Revisar la lista.

==== 3.3 Enfocar guardado
<33-enfocar-guardado>
- 3.3.1 Pulsar un paper guardado.
- 3.3.2 Verificar que el lienzo lo muestra.

==== 3.4 Quitar guardado #emph[(opcional)]
<34-quitar-guardado-opcional>
- 3.4.1 Pulsar la X del paper en la bandeja.

==== 3.5 Guardar vacío #emph[(opcional)]
<35-guardar-vacío-opcional>
- 3.5.1 Abrir una rama vacía.
- 3.5.2 Pulsar «Guardar vacío».
- 3.5.3 Verificar que queda marcado.

#strong[Resultado observable:] paper o vacío guardado y visible en la
bandeja.

#strong[Fin de la tarea:] el usuario verifica que el elemento aparece en
«Guardados».

==== Plan 3 · Guardar y organizar evidencia
<plan-3--guardar-y-organizar-evidencia>
- #strong[Plan base:] hacer 3.1; después 3.2 y 3.3.
- #strong[Si ya no necesita el paper:] hacer 3.4.
- #strong[Si encuentra un vacío:] hacer 3.5.

#pagebreak()

== 2. Tiempos por tarea en las sesiones

Los tiempos se calcularon sumando los intervalos etiquetados de cada tarea en cada sesión. Las celdas con «—» indican que esa tarea no fue etiquetada en la sesión. Los tiempos esperados son la hipótesis de diseño del equipo y la desviación se calcula respecto al promedio de las sesiones donde la tarea aparece.

#text(size: 8pt)[
#table(
  columns: (1.9fr, 0.75fr, 0.68fr, 0.68fr, 0.68fr, 0.68fr, 0.68fr, 0.72fr, 1.25fr),
  align: (left, center, center, center, center, center, center, center, center),
  table.header(
    [*Tarea*], [*Esperado (s)*], [*Sesión 01*], [*Sesión 02*], [*Sesión 03*], [*Sesión 04*], [*Sesión 05*], [*Promedio*], [*Desviación*],
  ),
  [IT-0 · Operar la interfaz], [—], [96,6], [—], [47,6], [57,8], [58,2], [65,0], [—],
  [IT-1 · Explorar y filtrar papers], [45], [175,4], [141,4], [11,9], [12,2], [2,6], [68,7], [+23,7 s (+53 %)],
  [IT-2.1 · Analizar: consulta individual], [45], [136,9], [336,5], [107,3], [66,7], [114,2], [152,3], [+107,3 s (+238 %)],
  [IT-2.2 · Analizar: comparación], [90], [78,3], [—], [105,0], [231,5], [194,0], [152,2], [+62,2 s (+69 %)],
  [IT-3 · Guardar y organizar evidencia], [20], [—], [—], [—], [30,5], [36,9], [33,7], [+13,7 s (+69 %)],
)
]

*Lectura de los datos.*

- IT-0 es una tarea marco y no tiene tiempo esperado de diseño.
- La mayor desviación está en *IT-2.1 · Consulta individual*: promedio de 152,3 s frente a 45 s esperados.
- *IT-2.2 · Comparación* promedia 152,2 s frente a 90 s esperados.
- *IT-1* y *IT-3* también superan el tiempo esperado en el promedio, aunque con menos sesiones o mayor variabilidad.
- La tabla muestra los tiempos ya agregados por tarea; los huecos sin etiqueta no se asignan a ninguna tarea.

#pagebreak()

== 3. Bitácora resumida de cambios

Esta sección resume los tres cambios implementados en la interfaz. La bitácora completa, con todas las capturas y criterios de aceptación, está en `docs/BITACORA-INTERFAZ.typ`.

=== 3.1 Nodos movibles y organización manual del lienzo

En las dos primeras sesiones el layout era automático. Ahora solo se pueden arrastrar los nodos creados a partir de papers: respuestas, respuestas a preguntas y comparativas. Los papers, la raíz y las ramas de categorías permanecen estáticos. La posición manual se conserva y se actualizan conexiones y minimapa. El layout automático también usa más columnas horizontales antes de apilar en vertical.

#evidence("bitacora/03-app-nodo-movido.png", "Comparativa movida manualmente; el nodo conserva su posición y sus conexiones.")

=== 3.2 Enfoque y centralidad del popup de divergencia

El aviso de desalineación pasó de estar pegado al nodo a mostrarse centrado en la pantalla sobre un scrim. Recibe el foco al aparecer, se anuncia como `alertdialog`, permite Tab y Shift+Tab, Escape deshace y al cerrar devuelve el foco al puerto de la comparativa.

#evidence("bitacora/04-app-popup-foco.png", "Antes: el aviso quedaba pegado al nodo y dependía del scroll.")
#evidence("bitacora/05-app-popup-centrado.png", "Después: popup centrado, con scrim, foco visible y acciones accesibles.")
#evidence("bitacora/06-viewer-dialogo.png", "El visor conserva el diálogo de reinicio dentro del estado capturado.")
#evidence("bitacora/07-viewer-popup.png", "El visor conserva el popup de añadir rama dentro del estado capturado.")

=== 3.3 Comparativas de tamaño adaptable

La Sesión 05 mostró que la tabla comparativa quedaba recortada dentro de un nodo de ancho fijo y que la mirada del usuario se concentraba en la barra de desplazamiento. El nodo ahora adapta su ancho al contenido: mínimo 560 px, máximo 1360 px o el ancho disponible. La tabla se muestra completa, sin scroll horizontal interno, y el cuerpo de la comparativa no tiene altura máxima con scroll vertical.

#evidence("bitacora/captura_cambio_lista_recortada_en_la_interfaz.png", "Antes: tabla comparativa recortada con barras internas.")
#evidence("bitacora/captura_heatmap_usuario_mirando_la_barra_de_desplazamiento_en_la_lista_en_vez_de_su_contenido.png", "Heatmap de Sesión 05: la mirada se concentra en la barra de desplazamiento.")
#evidence("bitacora/cambio_sin_scrollbars_internodo_pendiente_de_pruebas_con_usuarios.png", "Después: comparativa completa sin scrollbars internas.")

#pagebreak()

== 4. Flujo de trabajo por usuario con mapas de calor

Las cinco sesiones de prueba corresponden a cinco usuarios. En cada una, el visor permite recorrer los estados de la interfaz y observar con una ventana automática de 10 segundos dónde se concentra la mirada. Los mapas de calor muestran que la atención cambia de zona según la tarea: categorías y ramas en IT-1, respuestas del asistente en IT-2.1, tabla comparativa en IT-2.2 y bandeja de guardados en IT-3.

=== 4.1 Usuario 1 · Sesión 01

La Sesión 01 alterna exploración, comparación y consulta: IT-1, IT-2.2, IT-2.1, de nuevo IT-1, IT-2.2 e IT-2.1. En el estado de 180,0 s el usuario está en IT-2.2 revisando una comparativa de tres fuentes. El heatmap se concentra en la tabla comparativa y en los nodos de respuesta del asistente, con menor atención sobre la navegación de categorías.

#evidence("bitacora/flujo-sesion-01.png", "Usuario 1, Sesión 01, estado de 180,0 s: comparación de tres fuentes.")

=== 4.2 Usuario 2 · Sesión 02

La Sesión 02 tiene dos bloques: IT-1 durante 141,4 s y IT-2.1 durante 336,5 s. Es el usuario que permanece más tiempo en consulta individual. En el estado de 300,0 s el heatmap se distribuye entre el panel del asistente, la tabla de la respuesta y las ramas del paper; la comparación no aparece como tarea.

#evidence("bitacora/flujo-sesion-02.png", "Usuario 2, Sesión 02, estado de 300,0 s: consulta individual prolongada.")

=== 4.3 Usuario 3 · Sesión 03

La Sesión 03 encadena ciclos cortos de IT-1 e IT-2.2 y luego una consulta individual. En el estado de 190,0 s el usuario está en IT-2.2 revisando una comparativa de dos fuentes; el heatmap se concentra claramente sobre la tabla y la síntesis, con poca atención en las categorías.

#evidence("bitacora/flujo-sesion-03.png", "Usuario 3, Sesión 03, estado de 190,0 s: comparación de dos fuentes.")

=== 4.4 Usuario 4 · Sesión 04

La Sesión 04 es la más fragmentada: 30 intervalos de tarea, con comparaciones repetidas y dos bloques de IT-3. En el estado de 140,0 s el usuario trabaja en una comparativa de seis fuentes; el heatmap muestra atención repartida entre la tabla comparativa, las respuestas del asistente y la zona de papers adjuntos.

#evidence("bitacora/flujo-sesion-04.png", "Usuario 4, Sesión 04, estado de 140,0 s: comparación de seis fuentes.")

=== 4.5 Usuario 5 · Sesión 05

La Sesión 05 contiene 22 intervalos y recorre las tres tareas: IT-1, IT-2.1, IT-2.2 e IT-3. Los estados siguientes muestran el flujo completo.

Primero, en IT-1, el usuario abre y revisa ramas; la mirada se concentra en Categorías y en las ramas del lienzo.

#evidence("bitacora/flujo-01-filtrar.png", "Usuario 5, estado de 12,5 s: IT-1, exploración y filtrado.")

Después, en IT-2.1, la mirada se desplaza a las respuestas del asistente y al método del paper.

#evidence("bitacora/flujo-02-consultar.png", "Usuario 5, estado de 100,0 s: IT-2.1, consulta individual.")

En IT-2.2, el estado de 376,8 s muestra una concentración intensa sobre la barra horizontal de la tabla comparativa. El usuario mira el mecanismo que le impide ver el contenido completo. Este estado justifica el cambio de comparativas adaptables.

#evidence("bitacora/captura_heatmap_usuario_mirando_la_barra_de_desplazamiento_en_la_lista_en_vez_de_su_contenido.png", "Usuario 5, estado de 376,8 s: IT-2.2, la mirada se concentra en la barra de desplazamiento.")

Finalmente, en IT-3, la mirada se concentra en la bandeja de Guardados y en las ramas relacionadas con el paper guardado.

#evidence("bitacora/flujo-04-guardar.png", "Usuario 5, estado de 230,0 s: IT-3, guardar y organizar evidencia.")

== 5. Lectura transversal de los cinco flujos

Los cinco usuarios muestran un patrón común: cuando exploran, miran categorías y ramas; cuando consultan, miran respuestas y fuentes; cuando comparan, miran la tabla y la síntesis; cuando guardan, miran la bandeja de guardados. La diferencia principal está en cuánto tiempo permanecen en cada tarea y en cuántas veces vuelven a una tarea anterior.

#table(
  columns: (0.7fr, 0.75fr, 1.35fr, 2.6fr),
  align: (left, left, left, left),
  table.header([*Usuario*], [*Sesión*], [*Tareas observadas*], [*Rasgo del flujo*]),
  [Usuario 1], [Sesión 01], [IT-1, IT-2.1, IT-2.2], [Alterna exploración, comparación y consulta.],
  [Usuario 2], [Sesión 02], [IT-1, IT-2.1], [Consulta individual muy prolongada, sin comparación.],
  [Usuario 3], [Sesión 03], [IT-1, IT-2.1, IT-2.2], [Ciclos cortos de exploración y comparación.],
  [Usuario 4], [Sesión 04], [IT-1, IT-2.1, IT-2.2, IT-3], [Flujo fragmentado, con comparaciones y guardados repetidos.],
  [Usuario 5], [Sesión 05], [IT-1, IT-2.1, IT-2.2, IT-3], [Flujo completo; en IT-2.2 la mirada se fija en la barra de desplazamiento.],
)

En los cinco casos, el mapa de calor debe leerse siempre relativo al estado de la página capturado. El cambio de comparativas adaptables busca que la atención en IT-2.2 se dirija al contenido de la tabla y no a su barra de desplazamiento.
