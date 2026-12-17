#set page(
  paper: "a4",
  margin: (x: 2.1cm, y: 2.1cm),
  numbering: "1",
  header: context [
    #set text(size: 7.5pt, fill: luma(90))
    #line(length: 100%, stroke: 0.4pt + luma(180))
    #v(-2pt)
    #grid(
      columns: (1fr, 1fr),
      align: (left, right),
      [Wayfinder · HTA de conocimiento],
      [Interacción Humano-Computador]
    )
  ],
)
#set text(font: "New Computer Modern", size: 10pt, lang: "es")
#set par(justify: true, leading: 0.64em, spacing: 0.8em)
#set heading(numbering: none)
#show heading: it => {
  v(0.75em, weak: true)
  set text(fill: rgb("#2F1B7A"))
  if it.level == 1 { set text(size: 19pt); block(it) }
  else if it.level == 2 { set text(size: 14pt); block(it) }
  else if it.level == 3 { set text(size: 11.8pt); block(it) }
  else { set text(size: 10.8pt, style: "italic"); block(it) }
  v(0.15em, weak: true)
}
#show strong: set text(fill: rgb("#2F1B7A"))
#set table(inset: 4.5pt, stroke: 0.45pt + luma(185), fill: (_, y) => if y == 0 { luma(232) })
#let horizontalrule = line(start: (0%, 0%), end: (100%, 0%), stroke: 0.4pt + luma(190))

= HTA de usuario y de interfaz · Construcción del conocimiento

#text(size: 11pt, fill: luma(90))[
  Propuesta alineada al feedback: la interfaz acompaña el proceso de conocimiento del usuario con IA generativa, sin resolver la tarea por él.
]

#v(0.3em)
#block(fill: luma(246), stroke: 0.4pt + luma(205), inset: 9pt, radius: 4pt)[
  *Idea central.* Paper base + pregunta en lenguaje natural → la IA interpreta → exploración guiada → lectura y contraste → síntesis → nuevas preguntas.
]

#v(0.3em)
*Diferencia entre ambos HTA.* Las *tareas de usuario (UT)* expresan los objetivos de conocimiento de la persona. Las *tareas de interfaz (IT)* expresan las acciones observables que realiza en el prototipo para alcanzar esos objetivos. La búsqueda y exploración de papers se incorpora en ambos niveles.

#horizontalrule

== 1. HTA de usuario

=== 0. Construir conocimiento a partir de un paper base (UT-0)

*Objetivo:* comprender, relacionar y contrastar papers para construir una síntesis propia y nuevas preguntas de investigación a partir de un paper base.

*Punto de partida:* el usuario tiene un paper que le interesa y quiere investigar a partir de él. No se asume que ya conozca los papers relacionados ni los criterios de comparación.

#pagebreak()

=== 1. Encuadrar la investigación desde el paper base (UT-1)

*Objetivo:* convertir el interés inicial en una intención de investigación clara.

==== 1.1 Definir el interés de investigación

- 1.1.1 Identificar el paper base y el tema que quiere investigar.
- 1.1.2 Expresar su objetivo con sus propias palabras.

==== 1.2 Ajustar el enfoque con ayuda de la IA

- 1.2.1 Revisar qué entendió la IA.
- 1.2.2 Depurar palabras clave, enfoque y criterios sugeridos.

*Resultado observable:* una intención de búsqueda comprensible, editable y visible.

*Fin de la tarea:* el usuario confirma qué quiere investigar y bajo qué enfoque.

==== Plan 1 · Encuadrar la investigación

- *Plan base:* hacer 1.1; después 1.2.
- *Si el usuario no sabe cómo formular el objetivo:* empezar por 1.1.1 y pedir a la IA ejemplos de preguntas.
- *Si la IA interpretó mal:* volver a 1.1.2 y corregir el enfoque antes de explorar.

#pagebreak()

=== 2. Explorar papers relacionados (UT-2)

*Objetivo:* descubrir y seleccionar papers relacionados con el paper base para ampliar el panorama de investigación.

==== 2.1 Buscar papers similares al paper base

- 2.1.1 Pedir papers similares por tema, método, población o hallazgo.
- 2.1.2 Revisar por qué la IA relaciona cada paper con el paper base.

==== 2.2 Decidir qué papers incorporar

- 2.2.1 Pedir más papers como este, papers que lo contradigan o papers de otro método.
- 2.2.2 Seleccionar, guardar o descartar papers.
- 2.2.3 Refinar la pregunta según lo que va aprendiendo.

*Resultado observable:* un conjunto organizado de papers relacionados, con una razón visible para cada inclusión.

*Fin de la tarea:* el usuario tiene papers suficientes y relevantes para comprender y contrastar.

==== Plan 2 · Explorar papers relacionados

- *Plan base:* hacer 2.1; después 2.2.
- *Si los resultados son muy parecidos entre sí:* pedir papers que contradigan o usen otro método en 2.2.1.
- *Si aparecen papers poco relacionados:* volver a 1.2 o pedir a la IA que explique mejor la relación.

#pagebreak()

=== 3. Comprender y contrastar la evidencia (UT-3)

*Objetivo:* comprender los papers elegidos, construir criterios de comparación y obtener una síntesis fundamentada.

==== 3.1 Comprender cada paper

- 3.1.1 Pedir explicaciones progresivas sobre contenido, método, resultados y limitaciones.
- 3.1.2 Revisar la evidencia y la fuente de cada afirmación.

==== 3.2 Construir criterios y contrastar

- 3.2.1 Proponer o ajustar los criterios de comparación.
- 3.2.2 Comparar coincidencias, diferencias, contradicciones y vacíos.

==== 3.3 Verificar la síntesis

- 3.3.1 Revisar las citas y las conclusiones de la síntesis.
- 3.3.2 Detectar qué afirmaciones necesitan más evidencia.

*Resultado observable:* una síntesis comprensible, con criterios visibles y fuentes verificables.

*Fin de la tarea:* el usuario entiende en qué coinciden y difieren los papers y qué puede concluir con cautela.

==== Plan 3 · Comprender y contrastar la evidencia

- *Plan base:* hacer 3.1; después 3.2 y 3.3.
- *Si un paper no se comprende:* volver a 3.1.1 y pedir una explicación más simple.
- *Si la comparación parece forzada:* volver a 3.2.1 y redefinir los criterios.
- *Si la IA afirma algo dudoso:* hacer 3.3.1 y verificar la cita.

#pagebreak()

=== 4. Organizar el aprendizaje y las próximas preguntas (UT-4)

*Objetivo:* conservar lo aprendido y formular la siguiente ronda de investigación.

==== 4.1 Registrar hallazgos

- 4.1.1 Guardar papers con una nota de por qué son relevantes.
- 4.1.2 Registrar criterios, hallazgos y dudas abiertas.

==== 4.2 Formular la siguiente ronda

- 4.2.1 Identificar vacíos y preguntas que quedaron sin responder.
- 4.2.2 Escribir un nuevo prompt de exploración.

*Resultado observable:* una bitácora del proceso y una nueva pregunta de investigación.

*Fin de la tarea:* el usuario sabe qué aprendió y qué quiere investigar después.

==== Plan 4 · Organizar el aprendizaje y las próximas preguntas

- *Plan base:* hacer 4.1; después 4.2.
- *Si no encuentra vacíos:* revisar 3.3.2 o pedir a la IA que explique qué falta investigar.
- *Si ya tiene una nueva pregunta:* guardar el prompt en 4.2.2 y empezar otra ronda en UT-1.

#pagebreak()

== 2. HTA de interfaz

=== 0. Operar la interfaz (IT-0)

*Objetivo:* acompañar al usuario en la construcción de conocimiento mediante el lenguaje natural, la evidencia y un proceso visible.

*Tareas evaluables:* IT-1 a IT-4. Cada tarea tiene un plan debajo y un resultado observable.

#pagebreak()

=== 1. Encuadrar la investigación (IT-1)

*Objetivo:* iniciar la investigación a partir de un paper base y una intención escrita en lenguaje natural.

==== 1.1 Seleccionar el paper base

- 1.1.1 Elegir o arrastrar un paper base.
- 1.1.2 Confirmar que es el paper de partida.

==== 1.2 Escribir la intención de investigación

- 1.2.1 Escribir el prompt en lenguaje natural.
- 1.2.2 Enviar el prompt.

==== 1.3 Revisar la interpretación de la IA

- 1.3.1 Leer «Qué entendí» y los criterios sugeridos.
- 1.3.2 Editar el prompt o aceptar el enfoque.

*Resultado observable:* tarjeta de intención de investigación con paper base, prompt, interpretación de la IA y criterios iniciales.

*Fin de la tarea:* el usuario confirma la intención y puede continuar a la exploración.

*No incluye:* búsqueda de papers ni comparación; se realiza en IT-2 e IT-3.

==== Plan 1 · Encuadrar la investigación

- *Plan base:* hacer 1.1; después 1.2 y 1.3.
- *Si el usuario ya tiene el paper base seleccionado:* ir directo a 1.2.1.
- *Si la interpretación de la IA no coincide:* volver a 1.2.1 y corregir el prompt.
- *Si no sabe qué escribir:* usar una sugerencia editable de prompt y ajustarla.

#pagebreak()

=== 2. Explorar papers relacionados (IT-2)

*Objetivo:* descubrir papers relacionados con el paper base y elegir cuáles incorporar.

==== 2.1 Solicitar papers relacionados

- 2.1.1 Pedir papers similares por tema, método, población o hallazgo.
- 2.1.2 Revisar la justificación «por qué se relaciona» de cada candidato.

==== 2.2 Refinar la exploración

- 2.2.1 Pedir más papers como este, papers que lo contradigan o papers de otro método.
- 2.2.2 Ajustar el prompt según lo aprendido.

==== 2.3 Seleccionar papers

- 2.3.1 Marcar o guardar un paper candidato.
- 2.3.2 Descartar un paper candidato.

*Resultado observable:* lista de papers candidatos con razón de relación y papers seleccionados visibles.

*Fin de la tarea:* el usuario tiene un conjunto de papers para analizar.

*No incluye:* síntesis ni comparación final; se realizan en IT-3.

==== Plan 2 · Explorar papers relacionados

- *Plan base:* hacer 2.1; después 2.2 y 2.3.
- *Si los resultados son muy parecidos:* usar 2.2.1 para pedir contradicciones u otro método.
- *Si la relación no es clara:* volver a 2.1.2 y pedir una explicación más detallada.
- *Si el usuario ya tiene suficientes papers:* pasar a IT-3.

#pagebreak()

=== 3. Contrastar y sintetizar papers (IT-3)

*Objetivo:* comprender los papers seleccionados, construir criterios y obtener una síntesis verificable.

==== 3.1 Comprender un paper

- 3.1.1 Pedir una explicación progresiva del paper.
- 3.1.2 Preguntar por evidencia, limitaciones o fuente.

==== 3.2 Construir criterios de comparación

- 3.2.1 Aceptar o editar los criterios sugeridos.
- 3.2.2 Solicitar la comparación de los papers seleccionados.

==== 3.3 Revisar la síntesis

- 3.3.1 Revisar tabla, coincidencias, diferencias, contradicciones y vacíos.
- 3.3.2 Verificar las citas y afirmaciones.

*Resultado observable:* comparación y síntesis con criterios visibles, citas y advertencias de incertidumbre.

*Fin de la tarea:* el usuario entiende la comparación y puede decidir qué conclusión sostener.

*Caso límite:* si el usuario pide «Resumir» con dos o más papers seleccionados, la interfaz debe ofrecer una comparación con criterios visibles, no un resumen automático sin explicación.

==== Plan 3 · Contrastar y sintetizar papers

- *Plan base:* hacer 3.1; después 3.2 y 3.3.
- *Si el usuario no entiende un paper:* volver a 3.1.1.
- *Si los criterios no reflejan su pregunta:* volver a 3.2.1.
- *Si una afirmación no tiene fuente clara:* hacer 3.3.2.

#pagebreak()

=== 4. Organizar el aprendizaje (IT-4)

*Objetivo:* conservar papers, notas y dudas para continuar la investigación.

==== 4.1 Guardar evidencia

- 4.1.1 Guardar un paper con una nota de relevancia.
- 4.1.2 Abrir Guardados y enfocar un paper guardado.

==== 4.2 Registrar el proceso

- 4.2.1 Anotar criterios, hallazgos y dudas abiertas.
- 4.2.2 Revisar la bitácora del proceso.

==== 4.3 Formular la siguiente ronda

- 4.3.1 Generar un siguiente prompt a partir de los vacíos.
- 4.3.2 Guardar o enviar el siguiente prompt.

*Resultado observable:* papers guardados con notas, bitácora del proceso y siguiente prompt listo.

*Fin de la tarea:* el usuario puede explicar qué aprendió y qué hará después.

==== Plan 4 · Organizar el aprendizaje

- *Plan base:* hacer 4.1; después 4.2 y 4.3.
- *Si ya no necesita un paper:* quitarlo de Guardados en 4.1.2.
- *Si no identifica vacíos:* volver a IT-3 y revisar 3.3.1.
- *Si ya tiene nueva pregunta:* guardar el prompt en 4.3.2 y volver a IT-1.

#pagebreak()

== 3. Correspondencia entre tareas de usuario y de interfaz

#table(
  columns: (1.1fr, 1.1fr, 1.8fr),
  align: (left, left, left),
  table.header([*Tarea de usuario*], [*Tarea de interfaz*], [*Resultado compartido*]),
  [UT-1 · Encuadrar la investigación], [IT-1 · Encuadrar la investigación], [Intención de búsqueda confirmada y editable.],
  [UT-2 · Explorar papers relacionados], [IT-2 · Explorar papers relacionados], [Papers relacionados seleccionados con razones visibles.],
  [UT-3 · Comprender y contrastar], [IT-3 · Contrastar y sintetizar], [Síntesis verificable con criterios y citas.],
  [UT-4 · Organizar el aprendizaje], [IT-4 · Organizar el aprendizaje], [Bitácora y siguiente pregunta de investigación.],
)

== 4. Presentación progresiva de la información

La interfaz debe mostrar la información en tres niveles, de modo que el usuario construya criterio antes de recibir una respuesta final.

=== Nivel 1 · Interpretación y siguiente paso

- «Esto entendí de tu solicitud.»
- «Estos son los criterios que sugiero.»
- «Estos papers podrían servirte y por esto.»
- Acciones sugeridas editables, siempre reemplazables por lenguaje natural.

=== Nivel 2 · Evidencia y explicación

- Al abrir un paper o una relación: qué comparte, en qué difiere y qué fuente lo respalda.
- Resúmenes breves con opción de profundizar.
- Explicaciones progresivas antes de mostrar tablas o síntesis completas.

=== Nivel 3 · Comparación y síntesis

- La tabla y la síntesis aparecen cuando el usuario ya definió papers y criterios.
- Se muestran citas, contradicciones y vacíos.
- El usuario puede cuestionar la respuesta y pedir más evidencia.

La interfaz debe mantener visibles cuatro zonas:

- *Paper base y pregunta:* lo que el usuario quiere investigar.
- *Exploración:* papers candidatos con justificación y selección.
- *Análisis:* lectura, criterios, comparación y síntesis.
- *Bitácora del proceso:* papers aceptados, notas, dudas abiertas y próximos prompts.
