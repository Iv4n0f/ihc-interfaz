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

= HTA de usuario y de interfaz · Construcción del conocimiento

== 1. HTA de usuario

=== 1. Buscar papers (UT-1)

==== 1.1 Delimitar la búsqueda a partir del paper base

- 1.1.1 Identificar el paper base y el tema que se quiere investigar.
- 1.1.2 Precisar si se busca por tema, método, población o hallazgo.
- 1.1.3 Formular la búsqueda en lenguaje natural.

==== 1.2 Explorar papers relacionados

- 1.2.1 Revisar los papers candidatos y su relación con el paper base.
- 1.2.2 Pedir papers similares, papers que lo contradigan o papers de otro método.
- 1.2.3 Ampliar o reducir el alcance de la búsqueda.
- 1.2.4 Reconocer los papers que abren nuevas perspectivas o preguntas.

==== 1.3 Refinar la búsqueda

- 1.3.1 Ajustar la búsqueda con ayuda de la IA según lo aprendido.
- 1.3.2 Probar nuevos enfoques, palabras clave o criterios.
- 1.3.3 Revisar coincidencias, vacíos y resultados inesperados.

==== 1.4 Seleccionar candidatos

- 1.4.1 Clasificar los papers como pertinentes, dudosos o excluidos.
- 1.4.2 Justificar la inclusión o exclusión según lo aprendido.
- 1.4.3 Registrar las decisiones y los criterios de búsqueda.

==== Plan 1 · Buscar papers

- *Plan base:* hacer 1.1 y 1.2; repetir 1.2 y 1.3 según los resultados; cerrar con 1.4.
- *Si no sabe cómo empezar:* hacer 1.1.1 y 1.1.2, y pedir a la IA ejemplos de búsquedas.
- *Si los resultados son muy parecidos:* usar 1.2.2 para pedir contradicciones u otro método.
- *Si los resultados son poco relacionados:* volver a 1.1.3 y reformular la búsqueda.
- *Si la búsqueda ya es suficiente:* hacer 1.4 y pasar a Evaluar papers.

#pagebreak()

=== 2. Evaluar papers (UT-2)

==== 2.1 Establecer los criterios de selección

- 2.1.1 Precisar el aporte esperado al tema de investigación.
- 2.1.2 Definir los requisitos de inclusión.
- 2.1.3 Definir los motivos de exclusión.

==== 2.2 Examinar la información inicial

- 2.2.1 Leer el título, el resumen y las palabras clave.
- 2.2.2 Comprobar el año, el idioma y el tipo de publicación.
- 2.2.3 Clasificar los registros como pertinentes, dudosos o excluidos.

==== 2.3 Revisar el texto completo

- 2.3.1 Identificar el objetivo y el alcance del estudio.
- 2.3.2 Contrastar el contenido con los criterios de selección.
- 2.3.3 Registrar los documentos no recuperados.

==== 2.4 Valorar la calidad metodológica

- 2.4.1 Examinar la procedencia de los datos y la selección de la muestra.
- 2.4.2 Revisar los procedimientos y las herramientas de análisis.
- 2.4.3 Contrastar las conclusiones con los resultados.
- 2.4.4 Identificar las limitaciones del estudio.

==== 2.5 Determinar la selección final

- 2.5.1 Asignar el estado de incluido, dudoso o excluido.
- 2.5.2 Justificar la decisión según los criterios establecidos.
- 2.5.3 Resolver los casos dudosos.
- 2.5.4 Contabilizar los registros de cada etapa.

==== Plan 2 · Evaluar papers

- *Plan 0:* hacer 2.1 al inicio. Aplicar 2.2 a cada registro; continuar con 2.3 y 2.4 para los papers pertinentes o dudosos. Registrar el resultado en 2.5.
- *Plan 1:* hacer 2.1.1, 2.1.2 y 2.1.3 antes del filtrado.
- *Plan 2:* hacer 2.2.1, 2.2.2, 2.2.3 y 2.2.4. Ante un incumplimiento claro, pasar a 2.5. Ante información insuficiente, continuar con 2.3.
- *Plan 3:* hacer 2.3.1 y 2.3.2 cuando el documento esté disponible. Aplicar 2.3.3 cuando no se obtenga el texto completo y dejar pendiente su evaluación.
- *Plan 4:* hacer 2.4.1, 2.4.2, 2.4.3 y 2.4.4 para los papers elegibles. Aplicar cualquier exclusión por calidad según las reglas previamente establecidas.
- *Plan 5:* hacer 2.5.1 y 2.5.2 para cada paper. Aplicar 2.5.3 a los casos dudosos y actualizar 2.5.4 al finalizar cada etapa.

#pagebreak()

=== 3. Sintetizar papers (UT-3)

==== 3.1 Orientar la lectura

- 3.1.1 Precisar la pregunta de la síntesis.
- 3.1.2 Seleccionar los papers pertinentes.
- 3.1.3 Identificar los aspectos de comparación.

==== 3.2 Comprender cada paper

- 3.2.1 Reconocer el problema y el objetivo.
- 3.2.2 Aclarar los conceptos desconocidos.
- 3.2.3 Examinar el método.
  - 3.2.3.1 Identificar los datos, la muestra y el contexto.
  - 3.2.3.2 Reconocer los procedimientos y las herramientas.
- 3.2.4 Interpretar los resultados y sus limitaciones.

==== 3.3 Elaborar notas de lectura

- 3.3.1 Resumir el problema, el método y los hallazgos.
- 3.3.2 Anotar dudas y observaciones propias.
- 3.3.3 Registrar citas relevantes con su página o sección.

==== 3.4 Extraer la información

- 3.4.1 Preparar una tabla con los aspectos de comparación.
- 3.4.2 Registrar los hallazgos y aportes de cada estudio.
- 3.4.3 Anotar la ubicación de los datos en el documento.
- 3.4.4 Señalar la información ausente o poco clara.

==== 3.5 Comparar los estudios

- 3.5.1 Agrupar los papers por tema, método o contexto.
- 3.5.2 Identificar coincidencias entre los hallazgos.
- 3.5.3 Examinar diferencias y contradicciones.
  - 3.5.3.1 Comprobar la comparabilidad de las condiciones.
  - 3.5.3.2 Explorar posibles explicaciones metodológicas o contextuales.
- 3.5.4 Reconocer aspectos poco abordados.

==== 3.6 Redactar la síntesis

- 3.6.1 Estructurar el texto alrededor de los hallazgos comparativos.
- 3.6.2 Integrar las coincidencias y diferencias con sus referencias.
- 3.6.3 Explicar las implicaciones para el trabajo propio.
- 3.6.4 Delimitar las conclusiones según la evidencia disponible.

==== 3.7 Verificar la síntesis

- 3.7.1 Contrastar las afirmaciones con los documentos originales.
- 3.7.2 Comprobar la correspondencia entre las citas y los hallazgos.
- 3.7.3 Corregir interpretaciones sin respaldo suficiente.

==== Plan 3 · Sintetizar papers

- *Plan 0:* hacer 3.1; repetir 3.2 y 3.3 para cada paper. Después realizar 3.4, 3.5 y 3.6.
- *Plan 1:* hacer 3.1.1, 3.1.2 y 3.1.3, en ese orden.
- *Plan 2:* hacer 3.2.1, 3.2.2, 3.2.3 y 3.2.4. Ante dificultades de comprensión, releer la sección correspondiente o consultar una fuente complementaria.
- *Plan 3:* hacer 3.3.1 una vez; repetir 3.3.2, 3.3.3 y 3.3.4 para cada estudio. Vincular las publicaciones de un mismo estudio para evitar duplicaciones.
- *Plan 4:* hacer 3.4.1, 3.4.2, 3.4.3 y 3.4.4. Comparar por separado los resultados obtenidos en condiciones incompatibles.
- *Plan 5:* hacer 3.5.1, 3.5.2, 3.5.3 y 3.5.4 con base en la tabla y el análisis comparativo.
- *Plan 6:* hacer 3.6.1, 3.6.2, 3.6.3 y 3.6.4; después 3.7.1, 3.7.2 y 3.7.3. Volver a 3.2, 3.3 o 3.4 cuando la revisión revele problemas de comprensión, extracción o comparación.

#pagebreak()

=== 4. Organizar la información (UT-4)

==== 4.1 Preparar el sistema de organización

- 4.1.1 Elegir la ubicación de referencias, documentos y notas.
- 4.1.2 Establecer una convención para los nombres de archivo.
- 4.1.3 Definir las etiquetas temáticas y los estados de trabajo.

==== 4.2 Incorporar los papers

- 4.2.1 Registrar los datos bibliográficos y el DOI o enlace.
- 4.2.2 Verificar los datos con el documento original.
- 4.2.3 Vincular el archivo con su referencia.
- 4.2.4 Unificar los registros duplicados.

==== 4.3 Organizar las notas

- 4.3.1 Asociar cada ficha con el paper correspondiente.
- 4.3.2 Distinguir citas textuales, paráfrasis y comentarios propios.
- 4.3.3 Indicar la página o sección de cada anotación.
- 4.3.4 Vincular las notas con la tabla comparativa.

==== 4.4 Documentar el proceso

- 4.4.1 Guardar las consultas, fuentes, filtros y fechas de búsqueda.
- 4.4.2 Actualizar el estado de selección de cada paper.
- 4.4.3 Conservar los motivos de exclusión y las decisiones pendientes.
- 4.4.4 Consolidar los conteos del filtrado.

==== 4.5 Mantener la colección

- 4.5.1 Etiquetar los papers según su tema o aporte.
- 4.5.2 Priorizar los pendientes de lectura y análisis.
- 4.5.3 Revisar los archivos y las referencias incompletas.
- 4.5.4 Respaldar los documentos, las notas y los registros.

==== Plan 4 · Organizar la información

- *Plan 0:* hacer 4.1 al inicio. Aplicar 4.2 con cada incorporación y 4.3 durante la lectura. Actualizar 4.4 durante la búsqueda y selección; realizar 4.5 periódicamente.
- *Plan 1:* hacer 4.1.1, 4.1.2 y 4.1.3 antes de incorporar los documentos.
- *Plan 2:* hacer 4.2.1, 4.2.2 y 4.2.3. Aplicar 4.2.4 cuando existan duplicados, conservando sus fuentes de procedencia.
- *Plan 3:* hacer 4.3.1, 4.3.2 y 4.3.3 con cada ficha; completar 4.3.4 durante la extracción de información.
- *Plan 4:* hacer 4.4.1 por cada búsqueda; actualizar 4.4.2 y 4.4.3 con cada decisión. Realizar 4.4.4 al cerrar cada etapa del filtrado.
- *Plan 5:* hacer 4.5.1 y 4.5.2 al actualizar la colección. Realizar 4.5.3 y 4.5.4 periódicamente y antes de finalizar el trabajo.

#pagebreak()

== 2. HTA de interfaz

=== 1. Encuadrar la investigación (IT-1)

==== 1.1 Seleccionar el paper base

- 1.1.1 Elegir o arrastrar un paper base.
- 1.1.2 Confirmar que es el paper de partida.

==== 1.2 Escribir la intención de investigación

- 1.2.1 Escribir el prompt en lenguaje natural.
- 1.2.2 Enviar el prompt.

==== 1.3 Revisar la interpretación de la IA

- 1.3.1 Leer «Qué entendí» y los criterios sugeridos.
- 1.3.2 Editar el prompt o aceptar el enfoque.

==== Plan 1 · Encuadrar la investigación

- *Plan base:* hacer 1.1; después 1.2 y 1.3.
- *Si el usuario ya tiene el paper base seleccionado:* ir directo a 1.2.1.
- *Si la interpretación de la IA no coincide:* volver a 1.2.1 y corregir el prompt.
- *Si no sabe qué escribir:* usar una sugerencia editable de prompt y ajustarla.

#pagebreak()

=== 2. Explorar papers relacionados (IT-2)

==== 2.1 Solicitar papers relacionados

- 2.1.1 Pedir papers similares por tema, método, población o hallazgo.
- 2.1.2 Revisar la justificación «por qué se relaciona» de cada candidato.

==== 2.2 Refinar la exploración

- 2.2.1 Pedir más papers como este, papers que lo contradigan o papers de otro método.
- 2.2.2 Ajustar el prompt según lo aprendido.

==== 2.3 Seleccionar papers

- 2.3.1 Marcar o guardar un paper candidato.
- 2.3.2 Descartar un paper candidato.

==== Plan 2 · Explorar papers relacionados

- *Plan base:* hacer 2.1; después 2.2 y 2.3.
- *Si los resultados son muy parecidos:* usar 2.2.1 para pedir contradicciones u otro método.
- *Si la relación no es clara:* volver a 2.1.2 y pedir una explicación más detallada.
- *Si el usuario ya tiene suficientes papers:* pasar a IT-3.

#pagebreak()

=== 3. Contrastar y sintetizar papers (IT-3)

==== 3.1 Comprender un paper

- 3.1.1 Pedir una explicación progresiva del paper.
- 3.1.2 Preguntar por evidencia, limitaciones o fuente.

==== 3.2 Construir criterios de comparación

- 3.2.1 Aceptar o editar los criterios sugeridos.
- 3.2.2 Solicitar la comparación de los papers seleccionados.

==== 3.3 Revisar la síntesis

- 3.3.1 Revisar tabla, coincidencias, diferencias, contradicciones y vacíos.
- 3.3.2 Verificar las citas y afirmaciones.

==== Plan 3 · Contrastar y sintetizar papers

- *Plan base:* hacer 3.1; después 3.2 y 3.3.
- *Si el usuario no entiende un paper:* volver a 3.1.1.
- *Si los criterios no reflejan su pregunta:* volver a 3.2.1.
- *Si una afirmación no tiene fuente clara:* hacer 3.3.2.

#pagebreak()

=== 4. Conservar el proceso (IT-4)

==== 4.1 Guardar evidencia

- 4.1.1 Guardar un paper con una nota de relevancia.
- 4.1.2 Abrir Guardados y enfocar un paper guardado.

==== 4.2 Registrar el proceso

- 4.2.1 Anotar criterios, hallazgos y dudas abiertas.
- 4.2.2 Revisar la bitácora del proceso.

==== 4.3 Formular la siguiente ronda

- 4.3.1 Generar un siguiente prompt a partir de los vacíos.
- 4.3.2 Guardar o enviar el siguiente prompt.

==== Plan 4 · Conservar el proceso

- *Plan base:* hacer 4.1; después 4.2 y 4.3.
- *Si ya no necesita un paper:* quitarlo de Guardados en 4.1.2.
- *Si no identifica vacíos:* volver a IT-3 y revisar 3.3.1.
- *Si ya tiene nueva pregunta:* guardar el prompt en 4.3.2 y volver a IT-1.
