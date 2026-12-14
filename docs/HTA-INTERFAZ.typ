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
== IT-0 · Operar la interfaz
<it-0--operar-la-interfaz>
Objetivo: completar una revisión de papers usando los controles visibles
de Wayfinder.

Tareas evaluables: #strong[IT-1, IT-2 e IT-3];. #strong[IT-2] tiene dos
variantes de análisis: #strong[IT-2.1 · Consulta individual] e
#strong[IT-2.2 · Comparación];.

#quote(block: true)[
#strong[Precondición compartida:] adjuntar papers al asistente no se
mide dentro de IT-1 ni IT-2. Se realiza antes de iniciar el intervalo
correspondiente. IT-3 sí mide el guardado porque ese es su objetivo.
]

#horizontalrule

#pagebreak()

=== IT-1 · Explorar y filtrar papers
<it-1--explorar-y-filtrar-papers>
#strong[Objetivo:] abrir una rama de exploración y dejar visibles los
papers que interesan.

#strong[Precondición:] sesión abierta.

+ #strong[Abrir o expandir categoría]
  - 1.1 Pulsar la categoría o su control de expansión.
  - 1.2 Elegir la ruta donde se abrirá la rama.
+ #strong[Elegir opción]
  - 2.1 Pulsar una opción de la categoría.
  - 2.2 Confirmar la apertura de la rama.
+ #strong[Revisar rama]
  - 3.1 Leer el conteo de papers.
  - 3.2 Ver los papers de la rama.
  - 3.3 Consultar la procedencia de la rama si hace falta.

#strong[Resultado observable:] rama abierta en el lienzo, con su conteo
y sus papers visibles.

#strong[Fin de la tarea:] la rama queda visible y el usuario puede
decidir qué paper le interesa.

#strong[No incluye:] adjuntar papers al asistente ni guardarlos.

#strong[Planes]

- #strong[Plan 0:] hacer 1, después 2 y 3. Si el paper interesa, pasar a
  IT-2 o IT-3.
- #strong[Plan 1:] hacer 1.1 y 1.2; si la categoría ya está abierta, ir
  directo a 2.1.
- #strong[Plan 2:] hacer 2.1 y 2.2; si la opción ya existe como rama,
  reutilizarla.
- #strong[Plan 3:] hacer 3.1 y 3.2; si la rama está vacía, hacer 3.3
  para revisar la procedencia.

#horizontalrule

#pagebreak()

=== IT-2 · Analizar papers
<it-2--analizar-papers>
#strong[Objetivo:] comprender un paper individual o comparar y
sintetizar varios papers.

#strong[Precondición:] papers adjuntos al asistente: uno para IT-2.1 y
al menos dos para IT-2.2. Adjuntarlos no forma parte del intervalo de
IT-2.

==== IT-2.1 · Consulta individual
<it-21--consulta-individual>
+ #strong[Elegir acción]
  - 1.1 Seleccionar Resumir, Método, Resultados, Limitaciones,
    Conceptos, Términos o Citar (APA).
  - 1.2 Esperar la respuesta.
+ #strong[Leer respuesta]
  - 2.1 Leer el nodo de respuesta; expandirlo si está contraído.
  - 2.2 Identificar el paper y la fuente asociados.
+ #strong[Preguntar] #emph[(opcional)]
  - 3.1 Escribir una pregunta sobre ese paper.
  - 3.2 Enviarla.
  - 3.3 Leer el nodo de respuesta.
+ #strong[Revisar fuente] #emph[(opcional)]
  - 4.1 Contrastar la respuesta con la fuente indicada.
  - 4.2 Confirmar que la respuesta corresponde al paper.

#strong[Resultado observable:] nodo de respuesta sobre un paper, con
contenido y fuente legibles.

#strong[Fin:] el usuario leyó la respuesta y, si lo necesitó, verificó
la fuente.

#strong[Planes]

- #strong[Plan 0:] hacer 1 y 2. Si necesita aclarar algo, hacer 3 y
  volver a 2. Si desconfía, hacer 4.
- #strong[Plan 1:] hacer 1.1 y 1.2.
- #strong[Plan 2:] hacer 2.1 y 2.2.
- #strong[Plan 3:] hacer 3.1, 3.2 y 3.3.
- #strong[Plan 4:] hacer 4.1 y 4.2.

==== IT-2.2 · Comparación
<it-22--comparación>
+ #strong[Ejecutar comparación]
  - 1.1 Verificar que el CTA cambie a «Comparar y sintetizar».
  - 1.2 Pulsar «Comparar y sintetizar».
  - 1.3 Esperar la comparativa.
+ #strong[Revisar tabla]
  - 2.1 Leer los criterios comparados.
  - 2.2 Revisar los papers vinculados.
+ #strong[Revisar diferencias]
  - 3.1 Leer los hallazgos numerados.
  - 3.2 Identificar coincidencias, diferencias y vacíos.
+ #strong[Leer síntesis]
  - 4.1 Leer la síntesis conjunta.
  - 4.2 Revisar las citas conservadas.
+ #strong[Gestionar fuentes] #emph[(opcional)]
  - 5.1 Vincular otro paper.
  - 5.2 Quitar un paper.
  - 5.3 Confirmar la actualización.

#strong[Resultado observable:] nodo de comparación con tabla, hallazgos
y síntesis conjunta.

#strong[Fin:] el usuario leyó la tabla, las diferencias y la síntesis.

#strong[Caso límite:] si hay dos o más papers adjuntos y el usuario
pulsa «Resumir», la app genera una comparativa. Esa interacción se mide
como #strong[IT-2.2];.

#strong[Planes]

- #strong[Plan 0:] hacer 1, después 2, 3 y 4. Si falta o sobra una
  fuente, hacer 5 y volver a 2.
- #strong[Plan 1:] hacer 1.1, 1.2 y 1.3.
- #strong[Plan 2:] hacer 2.1 y 2.2.
- #strong[Plan 3:] hacer 3.1 y 3.2.
- #strong[Plan 4:] hacer 4.1 y 4.2.
- #strong[Plan 5:] hacer 5.1 o 5.2; después 5.3; volver a 2.

#horizontalrule

#pagebreak()

=== IT-3 · Guardar y organizar evidencia
<it-3--guardar-y-organizar-evidencia>
#strong[Objetivo:] conservar un paper o un vacío en la bandeja de
guardados.

#strong[Precondición:] paper o rama visible en el lienzo.

+ #strong[Guardar paper]
  - 1.1 Pulsar el marcador del paper.
  - 1.2 Verificar el contador de «Guardados».
+ #strong[Abrir guardados]
  - 2.1 Pulsar la bandeja «Guardados».
  - 2.2 Revisar la lista.
+ #strong[Enfocar guardado]
  - 3.1 Pulsar un paper guardado.
  - 3.2 Verificar que el lienzo lo muestra.
+ #strong[Quitar guardado] #emph[(opcional)]
  - 4.1 Pulsar la X del paper en la bandeja.
+ #strong[Guardar vacío] #emph[(opcional)]
  - 5.1 Abrir una rama vacía.
  - 5.2 Pulsar «Guardar vacío».
  - 5.3 Verificar que queda marcado.

#strong[Resultado observable:] paper o vacío guardado y visible en la
bandeja.

#strong[Fin de la tarea:] el usuario verifica que el elemento aparece en
«Guardados».

#strong[Planes]

- #strong[Plan 0:] hacer 1; después 2 y 3. Si ya no necesita el paper,
  hacer 4. Si encuentra un vacío, hacer 5.
- #strong[Plan 1:] hacer 1.1 y 1.2.
- #strong[Plan 2:] hacer 2.1 y 2.2.
- #strong[Plan 3:] hacer 3.1 y 3.2.
- #strong[Plan 4:] hacer 4.1.
- #strong[Plan 5:] hacer 5.1, 5.2 y 5.3.
