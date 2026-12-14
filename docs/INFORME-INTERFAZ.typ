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
  HTA corregido, flujos de trabajo por usuario con mapas de calor y bitácora resumida de cambios.
]

#v(0.4em)
#block(fill: luma(246), stroke: 0.4pt + luma(205), inset: 9pt, radius: 4pt)[
  *Contenido.* 1) HTA jerárquico con tres tareas evaluables. 2) Flujo de trabajo cualitativo de los cinco usuarios con mapas de calor del visor. 3) Lectura transversal de los cinco flujos. 4) Resumen de los cuatro cambios de interfaz implementados.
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

==== 2.1 Guardar paper
<31-guardar-paper>
- 3.1.1 Pulsar el marcador del paper.
- 3.1.2 Verificar el contador de «Guardados».

==== 2.2 Abrir guardados
<32-abrir-guardados>
- 3.2.1 Pulsar la bandeja «Guardados».
- 3.2.2 Revisar la lista.

==== 2.3 Enfocar guardado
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

== 2. Flujo de trabajo por usuario con mapas de calor

Las cinco sesiones de prueba corresponden a cinco usuarios. No son un test estandarizado: cada usuario realizó las tareas que quiso y en el orden que quiso. Por eso esta sección describe el flujo cualitativo de cada uno y cómo fue cumpliendo las tareas de la interfaz, apoyándose en los mapas de calor del visor. En todos los casos el mapa se lee con una ventana automática de 10 segundos relativa al estado de la página capturado.

=== 2.1 Usuario 1 · Sesión 01

*Secuencia observada:* IT-0 → IT-1 → IT-2.2 → IT-2.1 → IT-1 → IT-2.2 → IT-1 → IT-2.1. Es un flujo de ida y vuelta entre explorar, comparar y consultar.

*Cómo cumple las tareas:*
- En IT-1 abre la categoría «Diseño del estudio», elige la ruta, confirma la rama y adjunta Smith 2024, Kim 2024 y Zhang 2023.
- En IT-2.2 ejecuta «Comparar y sintetizar 3 papers». Más adelante vuelve a la comparativa, quita Kim 2024, deshace el descarte, la quita de nuevo y elimina ramas sobrantes.
- En IT-2.1 pregunta «¿Qué falta investigar?», consulta la procedencia de la información y más tarde pregunta «¿Qué mide cada prueba?».
- No utiliza IT-3 en esta sesión.

*Mapa de calor:* en el estado de 180,0 s el heatmap se concentra en la tabla comparativa de tres fuentes y en los nodos de respuesta del asistente; la navegación de categorías queda en segundo plano.

#evidence("bitacora/flujo-sesion-01.png", "Usuario 1, Sesión 01, estado de 180,0 s: comparación de tres fuentes.")

=== 2.2 Usuario 2 · Sesión 02

*Secuencia observada:* IT-1 → IT-2.1. Es el flujo más concentrado: primero explora y después dedica un bloque largo a consultar un paper.

*Cómo cumple las tareas:*
- En IT-1 abre «Diseño del estudio», añade la rama «Docentes», adjunta Santos 2024, Zhang 2023, Smith 2024 y Kim 2024, y amplía la lista con «Ver 5».
- En IT-2.1 pregunta «¿Qué falta investigar?», luego «¿Qué mide cada prueba?» y finalmente ejecuta la acción «Idea principal y datos del paper» sobre Zhang 2023.
- No hay IT-2.2 ni IT-3: el usuario no compara papers ni guarda evidencia.

*Mapa de calor:* en el estado de 300,0 s la mirada se reparte entre el panel del asistente, la respuesta del paper y las ramas del lienzo; la comparación no aparece como tarea.

#evidence("bitacora/flujo-sesion-02.png", "Usuario 2, Sesión 02, estado de 300,0 s: consulta individual prolongada.")

=== 2.3 Usuario 3 · Sesión 03

*Secuencia observada:* IT-0 → IT-2.2 → IT-1 → IT-2.2 → IT-1 → IT-2.2 → IT-2.1 → IT-2.2 → IT-1 → IT-2.1. Es un flujo de comparaciones breves con ajustes de fuentes.

*Cómo cumple las tareas:*
- En IT-1 expande categorías y usa «Ver 5» / «Ver menos» para revisar ramas.
- En IT-2.2 compara primero 2 papers y luego 3; vincula Brown 2025 a la síntesis, confirma la actualización, expande y contrae la comparativa y elimina una comparativa anterior.
- En IT-2.1 realiza dos bloques de consulta individual.
- No utiliza IT-3.

*Mapa de calor:* en el estado de 190,0 s la mirada se concentra sobre la tabla comparativa y la síntesis; las categorías reciben poca atención.

#evidence("bitacora/flujo-sesion-03.png", "Usuario 3, Sesión 03, estado de 190,0 s: comparación de dos fuentes.")

=== 2.4 Usuario 4 · Sesión 04

*Secuencia observada:* 30 intervalos de tarea. Alterna IT-1, IT-2.1, IT-2.2 e IT-3 varias veces; es el flujo más fragmentado.

*Cómo cumple las tareas:*
- En IT-1 oculta y expande opciones, usa «Seleccionar papers» y amplía listas con «Ver 5» y «Ver 6».
- En IT-2.1 resume un paper y elimina la respuesta; más tarde hace consultas individuales breves.
- En IT-2.2 compara 6 papers, quita Zhang 2023 de la comparativa y confirma la actualización; repite comparaciones de 6 fuentes.
- En IT-3 guarda evidencia en dos bloques diferenciados.

*Mapa de calor:* en el estado de 140,0 s la atención se reparte entre la tabla comparativa de seis fuentes, las respuestas del asistente y la zona de papers adjuntos.

#evidence("bitacora/flujo-sesion-04.png", "Usuario 4, Sesión 04, estado de 140,0 s: comparación de seis fuentes.")

=== 2.5 Usuario 5 · Sesión 05

*Secuencia observada:* 22 intervalos que recorren IT-1, IT-2.1, IT-2.2 e IT-3. Es el único flujo que usa las tres tareas completas.

*Cómo cumple las tareas:*
- En IT-1 usa «Ver 3» para revisar ramas.
- En IT-2.2 compara 3 papers, quita García 2024 y confirma la actualización; más tarde compara 6 papers.
- En IT-2.1 ejecuta varias acciones sobre Zhang 2023: Limitaciones, Método, Resultados, Conceptos y la pregunta «¿Me sirve para mi tesis?».
- En IT-3 guarda Zhang 2023, Ortega 2025 y Santos 2024, y vuelve a organizar guardados en bloques posteriores.

*Mapa de calor:* los cuatro estados siguientes muestran el recorrido completo.

Primero, en IT-1, el usuario abre y revisa ramas; la mirada se concentra en Categorías y en las ramas del lienzo.

#evidence("bitacora/flujo-01-filtrar.png", "Usuario 5, estado de 12,5 s: IT-1, exploración y filtrado.")

Después, en IT-2.1, la mirada se desplaza a las respuestas del asistente y al método del paper.

#evidence("bitacora/flujo-02-consultar.png", "Usuario 5, estado de 100,0 s: IT-2.1, consulta individual.")

En IT-2.2, el estado de 376,8 s muestra una concentración intensa sobre la barra horizontal de la tabla comparativa. El usuario mira el mecanismo que le impide ver el contenido completo. Este estado justifica el cambio de comparativas adaptables.

#evidence("bitacora/captura_heatmap_usuario_mirando_la_barra_de_desplazamiento_en_la_lista_en_vez_de_su_contenido.png", "Usuario 5, estado de 376,8 s: IT-2.2, la mirada se concentra en la barra de desplazamiento.")

Finalmente, en IT-3, la mirada se concentra en la bandeja de Guardados y en las ramas relacionadas con el paper guardado.

#evidence("bitacora/flujo-04-guardar.png", "Usuario 5, estado de 230,0 s: IT-3, guardar y organizar evidencia.")

#pagebreak()

== 3. Lectura transversal de los cinco flujos

Los cinco usuarios muestran un patrón común: cuando exploran, miran categorías y ramas; cuando consultan, miran respuestas y fuentes; cuando comparan, miran la tabla y la síntesis; cuando guardan, miran la bandeja de guardados. La diferencia principal está en el orden en que recorren las tareas, en cuántas veces vuelven a una tarea anterior y en qué tareas deciden no usar.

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

#pagebreak()

== 4. Bitácora resumida de cambios

Esta sección resume los cuatro cambios implementados en la interfaz. La bitácora completa, con todas las capturas y criterios de aceptación, está en `docs/BITACORA-INTERFAZ.typ`.

=== 4.1 Nodos movibles y organización manual del lienzo

En las dos primeras sesiones el layout era automático. Ahora solo se pueden arrastrar los nodos creados a partir de papers: respuestas, respuestas a preguntas y comparativas. Los papers, la raíz y las ramas de categorías permanecen estáticos. La posición manual se conserva y se actualizan conexiones y minimapa. El layout automático también usa más columnas horizontales antes de apilar en vertical.

#evidence("bitacora/03-app-nodo-movido.png", "Comparativa movida manualmente; el nodo conserva su posición y sus conexiones.")

=== 4.2 Enfoque y centralidad del popup de divergencia

El aviso de desalineación pasó de estar pegado al nodo a mostrarse centrado en la pantalla sobre un scrim. Recibe el foco al aparecer, se anuncia como `alertdialog`, permite Tab y Shift+Tab, Escape deshace y al cerrar devuelve el foco al puerto de la comparativa.

#evidence("bitacora/04-app-popup-foco.png", "Antes: el aviso quedaba pegado al nodo y dependía del scroll.")
#evidence("bitacora/05-app-popup-centrado.png", "Después: popup centrado, con scrim, foco visible y acciones accesibles.")

=== 4.3 Comparativas de tamaño adaptable

La Sesión 05 mostró que la tabla comparativa quedaba recortada dentro de un nodo de ancho fijo y que la mirada del usuario se concentraba en la barra de desplazamiento. El nodo ahora adapta su ancho al número de columnas: 120 px base más 110 px por columna, con mínimo 380 px y máximo 1360 px. La tabla usa layout fijo y celdas compactas que ajustan el texto, sin scroll horizontal interno; el cuerpo de la comparativa no tiene altura máxima con scroll vertical.

#evidence("bitacora/captura_cambio_lista_recortada_en_la_interfaz.png", "Antes: tabla comparativa recortada con barras internas.")
#evidence("bitacora/captura_heatmap_usuario_mirando_la_barra_de_desplazamiento_en_la_lista_en_vez_de_su_contenido.png", "Heatmap de Sesión 05: la mirada se concentra en la barra de desplazamiento.")
#evidence("bitacora/cambio_sin_scrollbars_internodo_pendiente_de_pruebas_con_usuarios.png", "Después: comparativa completa sin scrollbars internas.")

=== 4.4 Resaltado del paper guardado en su nodo

Al pulsar un paper en la bandeja de Guardados se resaltaba el nodo completo del que provenía, pero no la fila concreta del paper. En nodos con varias fuentes el usuario no encontraba visualmente qué paper había seleccionado.

El cambio resalta el nodo y la fila específica del paper dentro de él, y mantiene el foco en la casilla de esa fila. La razón es directa: el usuario no lograba localizar visualmente el paper al hacer clic en el guardado; el resaltado general del nodo no indicaba cuál de sus papers era el seleccionado. Mejora IT-3 · Guardar y organizar evidencia sin crear una tarea nueva.
