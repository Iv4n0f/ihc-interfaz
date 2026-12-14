#set page(
  paper: "a4",
  margin: (x: 2.2cm, y: 2.2cm),
  numbering: "1",
  header: context [
    #set text(size: 7.5pt, fill: luma(90))
    #line(length: 100%, stroke: 0.4pt + luma(180))
    #v(-2pt)
    #grid(
      columns: (1fr, 1fr),
      align: (left, right),
      [Wayfinder · HTA de la interfaz],
      [Interacción Humano-Computador]
    )
  ],
)
#set text(font: "New Computer Modern", size: 10pt, lang: "es")
#set par(justify: true, leading: 0.64em, spacing: 0.8em)
#set list(spacing: 0.35em)
#set heading(numbering: none)
#show heading: it => {
  v(0.9em, weak: true)
  set text(fill: rgb("#2F1B7A"))
  if it.level == 1 { set text(size: 18pt); block(it) }
  else if it.level == 2 { set text(size: 14pt); block(it) }
  else { set text(size: 12pt, style: "italic"); block(it) }
  v(0.2em, weak: true)
}
#show strong: set text(fill: rgb("#2F1B7A"))
#set table(
  inset: 5pt,
  stroke: 0.5pt + luma(180),
  fill: (_, y) => if y == 0 { luma(232) },
)
#show figure.where(kind: table): set figure.caption(position: top)
#show raw.where(block: true): it => block(
  width: 100%,
  fill: luma(246),
  stroke: 0.4pt + luma(200),
  inset: 8pt,
  radius: 3pt,
  text(font: "DejaVu Sans Mono", size: 8.2pt, it),
)
#show raw.where(block: false): it => box(
  fill: luma(240),
  inset: (x: 2pt, y: 1pt),
  radius: 2pt,
  text(font: "DejaVu Sans Mono", size: 9pt, it),
)
#let horizontalrule = line(start: (0%, 0%), end: (100%, 0%), stroke: 0.4pt + luma(190))
#v(0.3em)
= HTA de la interfaz · Wayfinder
<hta-de-la-interfaz--wayfinder>
== 0. Operar la interfaz (IT-0)
<0-operar-la-interfaz-it-0>
Objetivo: completar una revisión de papers usando los controles visibles
de Wayfinder.

Tareas evaluables: #strong[1, 2 y 3];. La tarea #strong[2] se divide en
#strong[2.1 Consulta individual (IT-2.1)] y #strong[2.2 Comparación
(IT-2.2)];.

#quote(block: true)[
#strong[Precondición compartida:] adjuntar papers al asistente no se
mide dentro de las tareas 1 y 2. Se realiza antes de iniciar el
intervalo correspondiente. La tarea 3 sí mide el guardado porque ese es
su objetivo.
]

#horizontalrule

#pagebreak()

== 1. Explorar y filtrar papers (IT-1)
<1-explorar-y-filtrar-papers-it-1>
#strong[Objetivo:] abrir una rama de exploración y dejar visibles los
papers que interesan.

#strong[Precondición:] sesión abierta.

=== 1.1 Abrir o expandir categoría
<11-abrir-o-expandir-categoría>
- 1.1.1 Pulsar la categoría o su control de expansión.
- 1.1.2 Elegir la ruta donde se abrirá la rama.

=== 1.2 Elegir opción
<12-elegir-opción>
- 1.2.1 Pulsar una opción de la categoría.
- 1.2.2 Confirmar la apertura de la rama.

=== 1.3 Revisar rama
<13-revisar-rama>
- 1.3.1 Leer el conteo de papers.
- 1.3.2 Ver los papers de la rama.
- 1.3.3 Consultar la procedencia de la rama si hace falta.

#strong[Resultado observable:] rama abierta en el lienzo, con su conteo
y sus papers visibles.

#strong[Fin de la tarea:] la rama queda visible y el usuario puede
decidir qué paper le interesa.

#strong[No incluye:] adjuntar papers al asistente ni guardarlos.

#horizontalrule

#pagebreak()

== 2. Analizar papers (IT-2)
<2-analizar-papers-it-2>
#strong[Objetivo:] comprender un paper individual o comparar y
sintetizar varios papers.

#strong[Precondición:] papers adjuntos al asistente: uno para 2.1 y al
menos dos para 2.2. Adjuntarlos no forma parte del intervalo de la tarea
2.

=== 2.1 Consulta individual (IT-2.1)
<21-consulta-individual-it-21>
==== 2.1.1 Elegir acción
<211-elegir-acción>
- 2.1.1.1 Seleccionar Resumir, Método, Resultados, Limitaciones,
  Conceptos, Términos o Citar (APA).
- 2.1.1.2 Esperar la respuesta.

==== 2.1.2 Leer respuesta
<212-leer-respuesta>
- 2.1.2.1 Leer el nodo de respuesta; expandirlo si está contraído.
- 2.1.2.2 Identificar el paper y la fuente asociados.

==== 2.1.3 Preguntar #emph[(opcional)]
<213-preguntar-opcional>
- 2.1.3.1 Escribir una pregunta sobre ese paper.
- 2.1.3.2 Enviarla.
- 2.1.3.3 Leer el nodo de respuesta.

==== 2.1.4 Revisar fuente #emph[(opcional)]
<214-revisar-fuente-opcional>
- 2.1.4.1 Contrastar la respuesta con la fuente indicada.
- 2.1.4.2 Confirmar que la respuesta corresponde al paper.

#strong[Resultado observable:] nodo de respuesta sobre un paper, con
contenido y fuente legibles.

#strong[Fin:] el usuario leyó la respuesta y, si lo necesitó, verificó
la fuente.

#horizontalrule

=== 2.2 Comparación (IT-2.2)
<22-comparación-it-22>
==== 2.2.1 Ejecutar comparación
<221-ejecutar-comparación>
- 2.2.1.1 Verificar que el CTA cambie a «Comparar y sintetizar».
- 2.2.1.2 Pulsar «Comparar y sintetizar».
- 2.2.1.3 Esperar la comparativa.

==== 2.2.2 Revisar tabla
<222-revisar-tabla>
- 2.2.2.1 Leer los criterios comparados.
- 2.2.2.2 Revisar los papers vinculados.

==== 2.2.3 Revisar diferencias
<223-revisar-diferencias>
- 2.2.3.1 Leer los hallazgos numerados.
- 2.2.3.2 Identificar coincidencias, diferencias y vacíos.

==== 2.2.4 Leer síntesis
<224-leer-síntesis>
- 2.2.4.1 Leer la síntesis conjunta.
- 2.2.4.2 Revisar las citas conservadas.

==== 2.2.5 Gestionar fuentes #emph[(opcional)]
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

#horizontalrule

#pagebreak()

== 3. Guardar y organizar evidencia (IT-3)
<3-guardar-y-organizar-evidencia-it-3>
#strong[Objetivo:] conservar un paper o un vacío en la bandeja de
guardados.

#strong[Precondición:] paper o rama visible en el lienzo.

=== 3.1 Guardar paper
<31-guardar-paper>
- 3.1.1 Pulsar el marcador del paper.
- 3.1.2 Verificar el contador de «Guardados».

=== 3.2 Abrir guardados
<32-abrir-guardados>
- 3.2.1 Pulsar la bandeja «Guardados».
- 3.2.2 Revisar la lista.

=== 3.3 Enfocar guardado
<33-enfocar-guardado>
- 3.3.1 Pulsar un paper guardado.
- 3.3.2 Verificar que el lienzo lo muestra.

=== 3.4 Quitar guardado #emph[(opcional)]
<34-quitar-guardado-opcional>
- 3.4.1 Pulsar la X del paper en la bandeja.

=== 3.5 Guardar vacío #emph[(opcional)]
<35-guardar-vacío-opcional>
- 3.5.1 Abrir una rama vacía.
- 3.5.2 Pulsar «Guardar vacío».
- 3.5.3 Verificar que queda marcado.

#strong[Resultado observable:] paper o vacío guardado y visible en la
bandeja.

#strong[Fin de la tarea:] el usuario verifica que el elemento aparece en
«Guardados».

#horizontalrule

#pagebreak()

== Planes
<planes>
=== Plan 1 · Explorar y filtrar papers (IT-1)
<plan-1--explorar-y-filtrar-papers-it-1>
- #strong[Plan base:] hacer 1.1, después 1.2 y 1.3.
- #strong[Si la categoría ya está abierta:] empezar en 1.2.1.
- #strong[Si la opción ya existe como rama:] reutilizarla y continuar en
  1.3.
- #strong[Si la rama está vacía:] hacer 1.3.3 para revisar la
  procedencia.

=== Plan 2.1 · Consulta individual (IT-2.1)
<plan-21--consulta-individual-it-21>
- #strong[Plan base:] hacer 2.1.1 y 2.1.2.
- #strong[Si necesita aclarar algo:] hacer 2.1.3 y volver a 2.1.2.
- #strong[Si desconfía de la respuesta:] hacer 2.1.4.

=== Plan 2.2 · Comparación (IT-2.2)
<plan-22--comparación-it-22>
- #strong[Plan base:] hacer 2.2.1, después 2.2.2, 2.2.3 y 2.2.4.
- #strong[Si falta o sobra una fuente:] hacer 2.2.5 y volver a 2.2.2.

=== Plan 3 · Guardar y organizar evidencia (IT-3)
<plan-3--guardar-y-organizar-evidencia-it-3>
- #strong[Plan base:] hacer 3.1; después 3.2 y 3.3.
- #strong[Si ya no necesita el paper:] hacer 3.4.
- #strong[Si encuentra un vacío:] hacer 3.5.
