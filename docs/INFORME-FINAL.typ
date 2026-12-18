#set page(
  paper: "a4",
  margin: (x: 2.2cm, y: 2.2cm),
  numbering: "1",
  header: context [
    #set text(font: "New Computer Modern", size: 8pt, fill: luma(105))
    #line(length: 100%, stroke: 0.4pt + luma(170))
    #v(-1pt)
    #grid(columns: (1fr, 1fr), align: (left, right),
      [Wayfinder · Informe final],
      [Interacción Humano-Computador])
  ],
)
#set text(font: "New Computer Modern", size: 10.2pt, lang: "es", fill: rgb("#1B1B1B"))
#set par(justify: true, leading: 0.64em, spacing: 0.78em)
#set heading(numbering: none)
#show heading: it => {
  v(1em, weak: true)
  set text(fill: rgb("#1E2A44"))
  if it.level == 1 { set text(size: 17pt); block(it) }
  else if it.level == 2 { set text(size: 13pt); block(it) }
  else if it.level == 3 { set text(size: 11.3pt); block(it) }
  else if it.level == 4 { set text(size: 10.2pt); block(it) }
  else { set text(size: 9.8pt, style: "italic"); block(it) }
  v(0.15em, weak: true)
}
#show strong: set text(fill: rgb("#1E2A44"))
#set table(inset: 4.5pt, stroke: 0.45pt + luma(175), fill: (_, y) => if y == 0 { luma(232) })
#let horizontalrule = line(start: (0%, 0%), end: (100%, 0%), stroke: 0.45pt + luma(165))

#let fig(path, caption, width: 100%) = block(width: width, breakable: false, inset: (y: 4pt))[
  #image(path, width: 100%)
  #v(2pt)
  #text(size: 8.4pt, fill: luma(85))[#caption]
]

#let fig2(path1, cap1, path2, cap2) = grid(
  columns: (1fr, 1fr), gutter: 12pt,
  [#fig(path1, cap1)], [#fig(path2, cap2)]
)

#let thumb(path, caption) = block(width: 100%)[
  #block(width: 100%, stroke: 0.4pt + luma(190), radius: 2pt, clip: true)[#image(path, width: 100%)]
  #v(1pt)
  #text(size: 7pt, fill: luma(85))[#caption]
]

// ===================== PORTADA =====================
#block(width: 100%, height: 100%)[
  #align(center)[
    #v(4pt)
    #text(size: 10.5pt, weight: "bold", fill: rgb("#1E2A44"))[UNIVERSIDAD NACIONAL DE SAN AGUSTÍN]
    #v(3pt)
    #text(size: 9.5pt, fill: luma(80))[Interacción Humano-Computador]
    #v(10pt)
    #line(length: 100%, stroke: 0.8pt + rgb("#1E2A44"))
    #v(34pt)
    #image("presentacion/logo-tesis-ia.svg", width: 72pt)
    #v(26pt)
    #text(size: 10pt, fill: luma(85))[INFORME DE PROYECTO]
    #v(12pt)
    #text(size: 24pt, weight: "bold", fill: rgb("#1E2A44"))[
      Análisis de usuarios, tareas\ y modificación de la interfaz
    ]
    #v(14pt)
    #text(size: 12pt, style: "italic", fill: luma(70))[
      Prototipo Wayfinder: espacio de investigación\ por nodos con IA generativa
    ]
    #v(42pt)
    #text(size: 9.5pt, fill: luma(90))[AUTORES]
    #v(7pt)
    #text(size: 13pt)[
      Lopez Zegarra Ivan Alexander \
      Alfaro Buiza Jesus Alberto
    ]
    #v(1fr)
    #line(length: 45%, stroke: 0.5pt + luma(150))
    #v(12pt)
    #text(size: 10.5pt)[Interacción Humano-Computador]
    #linebreak()
    #text(size: 10.5pt, fill: luma(70))[2026]
    #v(8pt)
  ]
]

#pagebreak()

// ===================== 1. USUARIOS =====================
= 1. Análisis de usuarios

== 1.1 Usuario objetivo

El usuario objetivo son los *tesistas de pregrado* de universidades peruanas que necesitan analizar y comprender papers para sustentar sus proyectos de investigación. Seleccionan, comparan y comprenden papers durante semanas o meses para construir el estado del arte de su tesis; requieren mayor alcance y rigurosidad que en otros trabajos del pregrado y deben poder explicar y defender sus decisiones ante su asesor y su jurado.

== 1.2 Características del usuario

#table(
  columns: (1.05fr, 2.95fr),
  align: (left, left),
  table.header([*Característica*], [*Tesistas de pregrado*]),
  [Edad, cultura e idioma], [Aprox. 20–23 años. Hispanohablantes de universidades peruanas. Inglés A2–B2 con apoyo de traductor; les cuesta la jerga técnica.],
  [Educación], [Últimos ciclos (PFC I–III) de ingeniería, computación o ciencias. Conocen APA/IEEE en general.],
  [Conocimientos específicos], [Dominan los fundamentos de su carrera, no la jerga del subcampo. Casi no usan booleanos ni filtros avanzados.],
  [Experiencia con la tecnología], [Alfabetismo alto: usan Google y chatbots de IA a diario. Poca experiencia con bases académicas como Scopus, IEEE Xplore o Semantic Scholar.],
  [Motivación y actitud], [Terminar la tesis a tiempo; temen que el jurado note un paper clave ausente. Inseguridad al empezar, frustración tras 2–3 búsquedas fallidas, alivio al hallar una fuente clave y estrés en semanas de entrega.],
  [Experiencia en el dominio del conocimiento], [Primera investigación larga de varios semestres; responsables del estado del arte, la metodología y la redacción. Algunos trabajan o hacen prácticas.],
  [Ambiente de trabajo y contexto social], [Casa, laboratorio o biblioteca con laptop. Sin acceso a revistas de pago. Trabajan de noche o fines de semana. Alternan buscador, PDFs, gestor de referencias y chatbots.],
  [Relaciones y patrones de comunicación], [Asesor con reuniones periódicas y disponibilidad variable; jurado al final. Comparten fuentes por WhatsApp o correo electrónico.]
)

== 1.3 Necesidades y objetivos

#grid(columns: (1fr, 1fr), gutter: 12pt,
  block(fill: rgb("#F4F6F9"), stroke: 0.5pt + rgb("#D5DBE5"), radius: 7pt, inset: 11pt)[
    #text(weight: "bold", fill: rgb("#1E2A44"))[Necesidades]
    - Partir de una pregunta o de un paper base y delimitar la búsqueda.
    - Explorar papers relacionados sin perderse en listas o filtros.
    - Entender por qué un paper es relevante y por qué conviene antes que otro.
    - Comparar con criterios propios y verificar las fuentes.
    - Conservar notas, dudas y decisiones para retomar la investigación.
    - Formular nuevas preguntas a partir de los vacíos encontrados.
  ],
  block(fill: rgb("#F4F6F9"), stroke: 0.5pt + rgb("#D5DBE5"), radius: 7pt, inset: 11pt)[
    #text(weight: "bold", fill: rgb("#1E2A44"))[Objetivos]
    - Construir una comprensión propia del tema.
    - Elegir evidencia con criterios defendibles.
    - Producir una síntesis trazable y verificable.
    - Reducir la incertidumbre al iniciar una investigación.
    - Continuar el trabajo sin perder el hilo entre sesiones.
  ]
)

== 1.4 Implicaciones para el diseño

La interfaz debe reducir la carga cognitiva del estudiante, mostrar las razones de cada recomendación, permitir que el usuario mantenga el control de sus decisiones y evitar que la IA sustituya la lectura. Por eso el diseño se organiza alrededor de una pregunta inicial, papers explicados y comparables, criterios elegidos por el usuario y un proceso visible que puede retomarse.

#pagebreak()

// ===================== 2. TAREAS =====================
= 2. Análisis de tareas

El análisis se presenta en dos niveles: las *tareas de usuario (UT)* describen lo que el usuario quiere lograr; las *tareas de interfaz (IT)* describen cómo las acciones en el prototipo permiten alcanzar esos resultados.

== 2.1 HTA de usuario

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

== 2.2 HTA de interfaz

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

#pagebreak()

// ===================== 3. EVALUACIÓN =====================
= 3. Evaluación con eye tracking

La evaluación es cualitativa y se centra en la atención visual. Cada usuario exploró la demo con libertad: no se le indicó una secuencia exacta de pasos y el tiempo dedicado a leer, comparar o volver atrás varió según su interés y comprensión del tema. Por eso no se usan promedios numéricos como criterio de éxito, ya que cada recorrido aporta información distinta. Las nueve capturas se etiquetan como Usuario 1 a Usuario 9 y muestran el heatmap y/o el paso temporal del intervalo analizado. La explicación de cada una describe dónde mira el usuario, qué zona domina y qué indica sobre la interfaz.

#let user-evidence(n, path, note) = block(width: 100%, breakable: false)[
  #text(size: 11pt, weight: "bold", fill: rgb("#1E2A44"))[Usuario #n]
  #v(3pt)
  #align(center)[
    #block(width: 12.4cm, stroke: 0.5pt + luma(175), radius: 2pt, clip: true)[
      #image(path, width: 100%)
    ]
  ]
  #v(3pt)
  #text(size: 9pt, fill: luma(45))[#note]
  #v(6pt)
]

#let user-evidence-pair(n, path1, path2, note) = block(width: 100%, breakable: false)[
  #text(size: 11pt, weight: "bold", fill: rgb("#1E2A44"))[Usuario #n]
  #v(3pt)
  #grid(columns: (1fr, 1fr), gutter: 5pt,
    block(width: 100%, stroke: 0.5pt + luma(175), radius: 2pt, clip: true)[#image(path1, width: 100%)],
    block(width: 100%, stroke: 0.5pt + luma(175), radius: 2pt, clip: true)[#image(path2, width: 100%)]
  )
  #v(3pt)
  #text(size: 9pt, fill: luma(45))[#note]
  #v(6pt)
]

#user-evidence(1, "evaluacion/usuario-01.png", "Usuario 1 corresponde a la versión anterior de la interfaz. Permaneció unos 10 segundos mirando los dos nodos iniciales sin comprender cómo continuar; fue necesario explicarle qué era una rama de estudio y cómo se usaba. La atención sostenida en ambos nodos evidencia una barrera de entrada en la metáfora de exploración por ramas.")
#v(4pt)
#user-evidence(2, "evaluacion/usuario-02.png", "Usuario 2 lee la respuesta «¿Qué falta investigar?»: el heatmap y las primeras ventanas del recorrido se concentran en su texto y viñetas. Luego la mirada salta a las preguntas sugeridas del asistente, donde continúa el recorrido. El patrón muestra el paso de la comprensión de la respuesta a la búsqueda de una acción siguiente, en una interfaz donde ambas zonas estaban separadas.")
#pagebreak()
#user-evidence(3, "evaluacion/usuario-03.png", "En Usuario 3, el popup «Desalineación en fuentes vinculadas» apareció por tercera vez durante la actualización de la síntesis. El usuario comenzó a pulsarlo de forma automática, sin leerlo, y el registro muestra una atención breve sobre el aviso. Se retiró ese popup por ser redundante; en su lugar, la actualización de la síntesis quedó como una acción más que puede deshacerse.")
#v(4pt)
#user-evidence(4, "evaluacion/usuario-04.png", "Usuario 4 permaneció mucho tiempo mirando la parte derecha de la tabla comparativa, donde había una barra de desplazamiento incómoda e innecesaria. La atención se concentró en ese control y no en el contenido de la tabla. Por eso se rediseñaron los nodos para mostrar siempre las tablas completas, sin controles incómodos.")
#pagebreak()
#user-evidence(5, "evaluacion/usuario-05.png", "Usuario 5 corresponde a la nueva versión de la interfaz. En la versión anterior, cada respuesta del LLM sobre un paper creaba un nodo nuevo, lo que obligaba a mover la mirada para leer cada respuesta y resultaba incómodo e innecesario cuando solo se quería resolver una duda puntual. En el nuevo diseño, el prompt y la respuesta están dentro del mismo nodo de paper: el nodo es autocontenido y reúne todo lo relacionado con ese paper, por lo que preguntar y leer la respuesta resulta más rápido y cómodo, y el usuario puede concentrarse en comprender ese paper específico.")
#v(4pt)
#user-evidence-pair(6, "evaluacion/usuario-06-1.png", "evaluacion/usuario-06-2.png", "Usuario 6 sigue el flujo de forma ordenada y sin necesidad de explicaciones. Primero observa el nodo inicial: la pregunta y lo que la IA entendió de su prompt; luego pasa al nodo de exploración, donde revisa los criterios y las razones con los que la IA sugiere los papers. El recorrido temporal y el heatmap se mantienen en esa secuencia —pregunta inicial, interpretación y exploración recomendada—, lo que muestra una lectura ordenada y predecible del flujo.")
#pagebreak()
#user-evidence(7, "evaluacion/usuario-07.png", "Usuario 7 presenta dificultades porque dos nodos de paper se superpusieron en el layout automático. Aunque los nodos pueden moverse manualmente, la superposición inicial rompe el estado de atención del usuario y lo obliga a reorganizar el lienzo antes de trabajar. Este problema fue común en las primeras versiones de la nueva interfaz y se corrigió posteriormente.")
#v(4pt)
#user-evidence(8, "evaluacion/usuario-08.png", "Usuario 8 dedicó más tiempo que los demás a leer los resúmenes y resultados, y registró lo que entendía mediante notas. Casi ningún usuario utilizó la función de guardado: probablemente asumían que todo lo que está en el lienzo se conserva automáticamente —y así ocurre—, por lo que el guardado explícito no fue observado ni usado en ningún caso.")
#pagebreak()
#user-evidence(9, "evaluacion/usuario-09.png", "Usuario 9 lee las preguntas de forma muy superficial y se queda con la primera opción que ve: el heatmap y el recorrido temporal se concentran en la primera pregunta y no se detienen en las razones ni en las demás alternativas. El exceso de texto y la escasa jerarquía visual parecen dificultar el análisis; convendría acortar las explicaciones o presentar las preguntas sugeridas de otra forma, dejando más claro que abren nuevos nodos de exploración.")

#pagebreak()

// ===================== 4. MODIFICACIONES =====================
= 4. Modificación de la interfaz

La siguiente tabla resume los cambios realizados en la interfaz. Los cuatro primeros se conservan de la bitácora de cambios; el quinto corresponde a la nueva versión del prototipo y se explica con mayor detalle en la subsección siguiente.

#set text(size: 8.3pt)
#set table(inset: 4pt, stroke: 0.45pt + luma(185), fill: (_, y) => if y == 0 { luma(232) })
#table(
  columns: (0.28fr, 0.95fr, 1.05fr, 1.5fr, 1.25fr),
  align: (left, left, left, left, left),
  table.header([*N.º*], [*Cambio*], [*Situación previa*], [*Modificación realizada*], [*Evidencia visual*]),
  [1], [Nodos movibles y organización manual del lienzo], [El layout era automático y las respuestas no se podían acomodar manualmente.], [Los nodos creados a partir de papers (respuestas, preguntas, comparaciones y notas) se pueden arrastrar; papers y ramas permanecen estáticos. Se conserva la posición manual y se añadió «Restablecer distribución automática».], [#thumb("bitacora/03-app-nodo-movido.png", "Nodo comparativo movido manualmente en el lienzo.")],
  [2], [Enfoque y centralidad del popup de divergencia], [El aviso de desalineación quedaba pegado al nodo y dependía del scroll.], [El aviso se muestra centrado en pantalla sobre un scrim, como `alertdialog`; recibe foco, permite Tab y Shift+Tab, Escape deshace y al cerrar devuelve el foco al puerto de la comparativa.], [#thumb("bitacora/05-app-popup-centrado.png", "Popup de divergencia centrado con scrim y foco visible.")],
  [3], [Comparativas adaptables al contenido de la tabla], [La tabla comparativa quedaba recortada dentro de un nodo de ancho fijo y la mirada se concentraba en la barra de desplazamiento.], [El nodo adapta su ancho al número de columnas: 120 px base + 110 px por columna, mínimo 380 px y máximo 1360 px. La tabla usa layout fijo, celdas compactas y altura natural, sin scroll horizontal ni vertical interno.], [#thumb("presentacion/comparacion-antes.png", "Antes: tabla recortada con barras internas.") #v(3pt) #thumb("presentacion/05-comparacion.png", "Después: tabla adaptable y síntesis visible.")],
  [4], [Resaltado del paper guardado en su nodo], [Al pulsar un paper en Guardados se resaltaba el nodo completo, pero no la fila concreta dentro de nodos con varias fuentes.], [Se resalta el nodo y la fila específica del paper dentro de él; el foco se mantiene en la casilla de esa fila. Mejora IT-4 · Conservar el proceso sin crear una tarea nueva.], [#thumb("mejoras-aplicadas/02-guardados-despues.png", "Papers guardados y paper resaltado en su nodo.")],
  [5], [Nueva versión: espacio de investigación por nodos], [La interacción se basaba en una barra de categorías, un asistente lateral con botones de acciones y comandos; el usuario exploraba filtros antes de formular su intención y la comparación era una acción final.], [Se retiraron la barra de categorías, el asistente lateral y los comandos. La interfaz quedó en una sola vista con inicio mínimo, pregunta inicial, exploración recomendada con prioridades y razones, nodos de paper con resumen colapsable, prompt interno, notas ancladas, criterios propios, comparación actualizable, notas en esquina al colapsar, cierre de nodos y siguientes preguntas priorizadas. El visor y el eye tracking se actualizaron a IT-1 a IT-4.], [#grid(columns: (1fr, 1fr), gutter: 3pt,
    thumb("presentacion/01-inicio.png", "Inicio mínimo."),
    thumb("presentacion/02-pregunta-exploracion.png", "Exploración priorizada."),
    thumb("presentacion/05-comparacion.png", "Comparación y síntesis."),
    thumb("presentacion/06-siguiente-pregunta.png", "Siguientes preguntas.")
  )]
)

#set text(size: 9.8pt)

== 4.1 Nueva versión: espacio de investigación por nodos

La nueva versión abandona el paradigma de filtros y botones aislados y lo reemplaza por un recorrido visible de construcción de conocimiento. Todo ocurre en una sola vista: el usuario escribe su pregunta, la IA muestra qué entendió, recomienda papers ordenados por prioridad con razones concretas, y el usuario decide qué incluir, qué preguntar, qué criterios usar y qué siguiente pregunta formular.

=== Inicio y encuadre de la investigación · IT-1

#fig2("presentacion/01-inicio.png", "Inicio mínimo: una pregunta obligatoria y una caja visual de paper base.", "presentacion/02-pregunta-exploracion.png", "Pregunta inicial y exploración recomendada: prioridades, razones y prompt interno.")

El inicio pide una sola cosa: una pregunta o tema. Cualquier texto entra al mismo espacio de trabajo. El nodo de pregunta muestra «Esto entendí» y permite ajustar el enfoque. La exploración recomendada presenta cuatro papers con etiquetas de prioridad sin numeración y explica por qué cada uno se relaciona con la pregunta; el usuario puede pedir desde el prompt interno otro país, una contradicción, otro método, una población o papers más recientes.

=== Comprensión del paper y notas ancladas · IT-3

#fig2("presentacion/03-paper-nota.png", "Nodo de paper: secciones colapsables, prompt interno y nota anclada.", "presentacion/04-criterios.png", "Criterios construidos por el usuario antes de comparar.")

Cada paper incluido se convierte en un nodo con secciones colapsables de Problema, Método, Resultados y Limitaciones. El prompt interno permite preguntar con palabras clave y tolera errores leves de escritura. Las notas se anclan al nodo de origen: cuando el nodo se colapsa, las notas se ocultan y permanecen como un contador discreto en una esquina; al desplegarlo vuelven a estar disponibles. El nodo de criterios sale de todos los papers seleccionados, no de uno solo.

=== Criterios, comparación y siguiente pregunta · IT-3 e IT-4

#fig2("presentacion/05-comparacion.png", "Comparación con criterios visibles y síntesis con fuentes.", "presentacion/06-siguiente-pregunta.png", "Siguientes preguntas priorizadas con razones concretas.")

La comparación se genera solo después de que el usuario elige o edita los criterios. Si se modifica un criterio, la comparativa existente se actualiza dinámicamente. El nodo comparativo mantiene la tabla adaptable sin barras internas y la síntesis con fuentes. Desde la comparación se crea un nodo de siguientes preguntas con varias opciones priorizadas y razones concretas; el usuario elige una y abre una nueva exploración. El botón *Quitar todos* de la barra de selección permite desmarcar todos los papers para preparar una comparación nueva.
