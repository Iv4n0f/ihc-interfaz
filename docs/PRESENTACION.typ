#set page(
  width: 960pt,
  height: 540pt,
  margin: (x: 32pt, top: 28pt, bottom: 24pt),
  header: context {
    set text(font: "Liberation Sans", size: 8.4pt, fill: luma(115))
    grid(
      columns: (1fr, auto),
      [Tesis IA · Espacio de investigación],
      [Lopez Zegarra Ivan Alexander · Alfaro Buiza Jesus Alberto]
    )
    v(-8pt)
    line(length: 100%, stroke: 0.5pt + luma(200))
  },
  footer: context {
    set text(font: "Liberation Sans", size: 9.5pt, fill: luma(120))
    align(right)[#counter(page).display("1 / 1", both: true)]
  }
)
#set text(font: "Liberation Sans", size: 15.5pt, lang: "es", fill: rgb("#17161F"))
#set par(justify: false, leading: 0.58em, spacing: 0.7em)

#let accent = rgb("#4A30BD")
#let dark = rgb("#2F1B7A")
#let muted = rgb("#4F4B60")
#let soft = rgb("#F2EEFF")
#let linec = rgb("#D4D1DE")
#let amber = rgb("#8A4B00")
#let amber-soft = rgb("#FFF4D6")
#let teal = rgb("#0B5D54")
#let teal-soft = rgb("#EAF7F4")

#let slide-title(kicker, title) = block(width: 100%)[
  #text(size: 11.5pt, weight: "bold", fill: accent)[#upper(kicker)]
  #v(2pt)
  #text(size: 33pt, weight: "bold", fill: dark, title)
  #v(2pt)
]

#let card(title, body, fill: white, stroke: linec) = block(
  width: 100%, fill: fill, stroke: 0.7pt + stroke, radius: 9pt, inset: 14pt
)[
  #text(weight: "bold", size: 15.5pt, fill: dark)[#title]
  #v(5pt)
  #set text(size: 14pt, fill: muted)
  #set par(leading: 0.56em, spacing: 0.58em)
  #body
]

#let shot(path, caption) = block(width: 100%)[
  #block(width: 100%, stroke: 0.7pt + linec, radius: 6pt, inset: 0pt, clip: true)[
    #image(path, width: 100%)
  ]
  #v(4pt)
  #text(size: 11pt, fill: luma(105))[#caption]
]

#let capture(path) = block(width: 100%, stroke: 0.7pt + linec, radius: 6pt, inset: 0pt, clip: true)[
  #image(path, width: 100%)
]

#let placeholder(label, note, h: 130pt) = block(
  width: 100%, height: h, fill: luma(248), stroke: (paint: luma(175), thickness: 0.9pt, dash: "dashed"), radius: 7pt, inset: 10pt
)[
  #align(center + horizon)[
    #text(size: 14.5pt, weight: "bold", fill: muted)[#label]
    #v(4pt)
    #text(size: 12pt, fill: luma(110))[#note]
  ]
]

// 1 · Portada
#block(width: 100%, height: 100%)[
  #v(34pt)
  #grid(columns: (auto, auto), gutter: 12pt, align: horizon,
    image("presentacion/logo-tesis-ia.svg", width: 46pt),
    text(size: 17pt, weight: "bold", fill: dark)[Tesis IA]
  )
  #v(18pt)
  #text(size: 12pt, weight: "bold", fill: accent)[PROTOTIPO DE INTERACCIÓN · TESIS IA]
  #v(14pt)
  #text(size: 46pt, weight: "bold", fill: dark)[
    Espacio de investigación\ por nodos con IA generativa
  ]
  #v(16pt)
  #block(width: 88%)[
    #text(size: 21pt, fill: muted)[
      Prototipo para explorar, contrastar y sintetizar papers en una sola vista
    ]
  ]
  #v(34pt)
  #line(length: 170pt, stroke: 2.5pt + accent)
  #v(12pt)
  #text(size: 15pt, weight: "bold", fill: dark)[
    Lopez Zegarra Ivan Alexander · Alfaro Buiza Jesus Alberto
  ]
  #v(10pt)
  #text(size: 13.5pt, fill: muted)[
    Tareas de usuario · Tareas de interfaz · Construcción del conocimiento con IA
  ]
]

#pagebreak()

// 2 · Usuario
#slide-title("Caracterización del usuario", "Usuario objetivo")
#v(10pt)
#grid(columns: (1fr, 1fr, 1fr), gutter: 12pt,
  card("Perfil", [
    - Estudiante de pregrado en etapa de tesis.
    - Revisa literatura académica y necesita justificar sus decisiones.
    - No siempre conoce cómo delimitar una búsqueda o construir criterios.
  ]),
  card("Necesidades", [
    - Partir de una pregunta o de un paper.
    - Explorar papers sin perderse en listas y filtros.
    - Entender por qué un paper es relevante.
    - Conservar notas, dudas y el hilo de la investigación.
  ]),
  card("Objetivos", [
    - Construir una comprensión propia del tema.
    - Elegir evidencia con criterios defendibles.
    - Producir una síntesis trazable.
    - Formular nuevas preguntas de investigación.
  ], fill: soft, stroke: rgb("#B9ACF2"))
)

#pagebreak()

// 3 · Tareas del usuario
#slide-title("Qué busca lograr el usuario", "Tareas del usuario")
#v(8pt)
#grid(columns: (1fr, 1fr), gutter: 12pt, row-gutter: 11pt,
  card("UT-1 · Buscar papers", [
    Delimitar y explorar papers relacionados con el paper base, revisando su relación y refinando la búsqueda.
    #v(4pt)
    #text(fill: dark, weight: "bold")[Logro: conjunto organizado de papers con razones visibles.]
  ]),
  card("UT-2 · Evaluar papers", [
    Establecer criterios de inclusión y exclusión, revisar la información y valorar la calidad metodológica.
    #v(4pt)
    #text(fill: dark, weight: "bold")[Logro: selección justificada de papers pertinentes.]
  ]),
  card("UT-3 · Sintetizar papers", [
    Comprender los estudios, identificar coincidencias, diferencias, contradicciones y vacíos, y redactar una síntesis.
    #v(4pt)
    #text(fill: dark, weight: "bold")[Logro: síntesis comprensible con fuentes verificables.]
  ]),
  card("UT-4 · Organizar la información", [
    Ordenar papers, notas y decisiones de investigación para retomar, verificar y continuar el análisis.
    #v(4pt)
    #text(fill: dark, weight: "bold")[Logro: colección organizada y recuperable.]
  ])
)

#pagebreak()

// 4 · Tareas de la interfaz
#slide-title("Cómo la interfaz ayuda al usuario", "Tareas de la interfaz")
#v(8pt)
#grid(columns: (1fr, 1fr), gutter: 12pt, row-gutter: 11pt,
  card("IT-1 · Encuadrar la investigación", [
    Permite expresar la intención y revisar la interpretación de la IA antes de explorar.
    #v(4pt)
    #text(fill: accent, weight: "bold")[Apoya UT-1 · Buscar papers.]
  ], fill: soft, stroke: rgb("#B9ACF2")),
  card("IT-2 · Explorar papers relacionados", [
    Recomienda papers ordenados por prioridad, explica cada relación y permite refinar la exploración.
    #v(4pt)
    #text(fill: accent, weight: "bold")[Apoya UT-1 · Buscar papers y UT-2 · Evaluar papers.]
  ], fill: soft, stroke: rgb("#B9ACF2")),
  card("IT-3 · Contrastar y sintetizar papers", [
    Ofrece resúmenes progresivos, criterios elegidos por el usuario, comparación y síntesis con fuentes.
    #v(4pt)
    #text(fill: accent, weight: "bold")[Apoya UT-2 · Evaluar papers y UT-3 · Sintetizar papers.]
  ], fill: soft, stroke: rgb("#B9ACF2")),
  card("IT-4 · Conservar el proceso", [
    Conserva notas, papers y dudas, y permite elegir la siguiente pregunta de investigación.
    #v(4pt)
    #text(fill: accent, weight: "bold")[Apoya UT-4 · Organizar la información.]
  ], fill: soft, stroke: rgb("#B9ACF2"))
)

#pagebreak()

// 5 · IT-1
#slide-title("IT-1 · Encuadrar la investigación", "Pregunta inicial y enfoque")
#v(6pt)
#grid(columns: (0.82fr, 1.18fr), gutter: 18pt,
  [
    - Apoya *UT-1 · Buscar papers*.
    - Cualquier tema o pregunta entra al mismo espacio de trabajo.
    - La IA muestra *«Esto entendí»* y permite ajustar el enfoque.
    - El nodo de pregunta permanece visible durante todo el recorrido.
    #v(8pt)
    #block(fill: soft, stroke: 0.6pt + rgb("#CFC6F5"), radius: 7pt, inset: 10pt)[
      #text(size: 13.5pt, fill: dark)[*Resultado:* intención de investigación clara y editable.]
    ]
  ],
  shot("presentacion/01-inicio.png", "Inicio mínimo: una pregunta obligatoria y una caja visual de paper base.")
)

#pagebreak()

// 6 · IT-2
#slide-title("IT-2 · Explorar papers relacionados", "Recomendaciones con prioridad y justificación")
#v(6pt)
#grid(columns: (0.82fr, 1.18fr), gutter: 18pt,
  [
    - Apoya *UT-1 · Buscar papers* y *UT-2 · Evaluar papers*.
    - Papers ordenados por prioridad, sin numeración.
    - Cada candidato explica por qué se relaciona y por qué va antes que otro.
    - El prompt interno permite pedir mismo país, contradicciones, otro método o población.
    - El usuario decide qué papers incluir en el análisis.
  ],
  shot("presentacion/02-pregunta-exploracion.png", "Pregunta inicial y exploración recomendada con prioridades y razones visibles.")
)

#pagebreak()

// 7 · IT-3 paper
#slide-title("IT-3 · Contrastar y sintetizar papers", "Comprensión del paper y notas")
#v(6pt)
#grid(columns: (0.82fr, 1.18fr), gutter: 18pt,
  [
    - Apoya *UT-2 · Evaluar papers* y *UT-3 · Sintetizar papers*.
    - Resumen estructurado colapsable: Problema, Método, Resultados y Limitaciones.
    - Prompt interno para preguntar por método, evidencia o limitaciones.
    - Notas visuales ancladas al nodo; se ocultan sin borrarse.
    - Opción para explorar desde ese paper.
  ],
  shot("presentacion/03-paper-nota.png", "Papers incluidos: secciones desplegables, prompt interno y nota anclada al paper.")
)

#pagebreak()

// 8 · IT-3 comparación
#slide-title("IT-3 · Contrastar y sintetizar papers", "Criterios y comparación")
#v(6pt)
#grid(columns: (0.82fr, 1.18fr), gutter: 18pt,
  [
    - Apoya *UT-3 · Sintetizar papers*.
    - El usuario elige, edita o agrega criterios antes de comparar.
    - La comparación muestra los papers desde los criterios elegidos.
    - Hallazgos, síntesis y fuentes quedan en el mismo nodo.
    - El prompt interno permite pedir diferencias, coincidencias, vacíos o verificación.
  ],
  shot("presentacion/05-comparacion.png", "Criterios definidos por el usuario, tabla comparativa y síntesis con fuentes.")
)

#pagebreak()

// 9 · IT-4
#slide-title("IT-4 · Conservar el proceso", "Notas, guardados y siguientes preguntas")
#v(6pt)
#grid(columns: (0.82fr, 1.18fr), gutter: 18pt,
  [
    - Apoya *UT-4 · Organizar la información*.
    - Las notas ocultas permanecen en el nodo de origen.
    - Se pueden guardar papers y añadir notas en cualquier nodo.
    - El nodo de siguientes preguntas ofrece varias opciones priorizadas con razones concretas.
    - El usuario elige una pregunta y abre una nueva exploración.
  ],
  shot("presentacion/06-siguiente-pregunta.png", "Siguientes preguntas priorizadas y con razones concretas a partir de la comparación.")
)

#pagebreak()

// 10 · Construcción del conocimiento
#slide-title("Cómo acompaña la interfaz el proceso", "Construcción del conocimiento")
#v(8pt)
#grid(columns: (1fr, 1fr), gutter: 12pt, row-gutter: 11pt,
  card("Comprender", [
    *UT-3 / IT-3:* la información se presenta de forma progresiva; cada paper se entiende en su nodo con resumen, método, resultados y limitaciones.
  ], fill: soft),
  card("Organizar", [
    *UT-4 / IT-4:* pregunta, papers, criterios, comparación y notas quedan en una sola vista; las notas se anclan y pueden ocultarse sin perderse.
  ], fill: soft),
  card("Relacionar", [
    *UT-1 y UT-2 / IT-2:* el ranking explica la prioridad; la comparación usa criterios del usuario y muestra coincidencias, diferencias y vacíos.
  ], fill: soft),
  card("Construir", [
    *UT-3 y UT-4 / IT-3 e IT-4:* la síntesis conserva fuentes y los vacíos se convierten en nuevas preguntas priorizadas.
  ], fill: soft)
)
#v(8pt)
#block(fill: luma(246), stroke: 0.6pt + linec, radius: 7pt, inset: 10pt)[
  #text(size: 14pt, fill: dark)[
    *El conocimiento queda trazado:* en los nodos, las decisiones, las notas y las fuentes.
  ]
]

#pagebreak()

// 11 · Evidencias
#slide-title("Evidencias del proceso", "Criterios definidos por el usuario")
#v(10pt)
#align(center)[
  #block(width: 66%)[
    #shot("presentacion/04-criterios.png", "Criterios construidos por el usuario antes de generar la comparación.")
  ]
]

#pagebreak()

// 12 · IA generativa
#slide-title("IA generativa en las tareas", "Necesidades, tareas de usuario e interfaz")
#v(6pt)
#set text(size: 12.6pt)
#set table(
  stroke: 0.6pt + luma(185),
  inset: 7pt,
  fill: (_, y) => if y == 0 { luma(232) } else if calc.even(y) { luma(249) } else { white },
  columns: (1.1fr, 0.95fr, 1.4fr, 1.05fr)
)
#table(
  table.header([*Necesidad y tarea de usuario*], [*Tarea de interfaz*], [*Aporte de la IA generativa*], [*Resultado*]),
  [Delimitar la búsqueda · *UT-1 Buscar papers*], [IT-1 Encuadrar la investigación], [Interpreta la intención y propone un enfoque editable], [Intención clara y ajustable],
  [Encontrar evidencia relevante · *UT-1 Buscar papers* / *UT-2 Evaluar papers*], [IT-2 Explorar papers relacionados], [Ordena, recomienda y justifica relaciones y prioridades], [Selección con criterio],
  [Comprender y contrastar · *UT-2 Evaluar papers* / *UT-3 Sintetizar papers*], [IT-3 Contrastar y sintetizar papers], [Explica papers, sugiere criterios y sintetiza con fuentes], [Síntesis verificable],
  [Organizar y continuar · *UT-4 Organizar la información*], [IT-4 Conservar el proceso], [Convierte vacíos en nuevas preguntas priorizadas], [Proceso conservado]
)

#pagebreak()

// 13 · De la necesidad al conocimiento
#slide-title("Interacción, IA generativa y conocimiento", "Necesidades, interfaz e IA generativa")
#v(6pt)
#grid(columns: (1fr, auto, 1fr, auto, 1fr), gutter: 10pt, align: horizon,
  card("Necesidad y objetivo", [
    Comprender la literatura y fundamentar decisiones sobre qué papers incluir, cómo contrastarlos y qué conclusión sostener.
  ], fill: soft, stroke: rgb("#B9ACF2")),
  text(size: 24pt, weight: "bold", fill: accent)[→],
  card("Interacción e IA generativa", [
    La interfaz organiza el proceso en *IT-1 a IT-4*. La IA interpreta, explica, justifica y sugiere; el usuario decide, ajusta y verifica.
  ], fill: soft, stroke: rgb("#B9ACF2")),
  text(size: 24pt, weight: "bold", fill: accent)[→],
  card("Tareas y conocimiento", [
    El usuario elige con criterio, compara con criterios propios, conserva notas y fuentes, y convierte los vacíos en nuevas preguntas.
  ], fill: soft, stroke: rgb("#B9ACF2"))
)
#v(10pt)
#block(fill: white, stroke: 0.7pt + linec, radius: 8pt, inset: 12pt)[
  #text(size: 12pt, weight: "bold", fill: accent)[EJEMPLO CONCRETO]
  #v(4pt)
  #text(size: 13.5pt, fill: rgb("#35323F"))[
    Ante una pregunta sobre IA y pensamiento crítico, la IA ordena papers y explica por qué; el usuario elige dos, define criterios, compara, anota una duda y convierte un vacío en su siguiente pregunta.
  ]
]
#v(8pt)
#grid(columns: (1fr, 1fr, 1fr), gutter: 10pt,
  card("La IA acompaña", [Amplía la comprensión con explicaciones y razones; no reemplaza el juicio del usuario.]),
  card("La interfaz hace visible", [Pregunta, evidencia, criterios, notas y fuentes quedan trazados en nodos.]),
  card("El ciclo continúa", [La síntesis y los vacíos se transforman en una nueva pregunta de investigación.])
)

#pagebreak()

// 14 · Eye tracking método
#slide-title("Tareas de interfaz observadas", "Evaluación con eye tracking")
#v(8pt)
#grid(columns: (1fr, 1fr), gutter: 14pt,
  [
    - *5–6 usuarios* del perfil objetivo.
    - Sesión breve con las tareas de interfaz *IT-1 a IT-4*.
    - Calibración WebGazer de *20 puntos* (opcional 5 rápidos).
    - Evidencia del visor: mapas de calor, línea de tiempo, tiempo por tarea y transiciones.
  ],
  card("Tareas observadas", [
    - *IT-1 Encuadrar la investigación:* escribir y ajustar la pregunta.
    - *IT-2 Explorar papers relacionados:* revisar prioridades y pedir nuevos papers.
    - *IT-3 Contrastar y sintetizar papers:* desplegar secciones, preguntar, comparar.
    - *IT-4 Conservar el proceso:* anotar, ocultar la nota y elegir siguiente pregunta.
  ], fill: soft)
)
#v(10pt)
#block(fill: luma(246), stroke: 0.6pt + linec, radius: 7pt, inset: 10pt)[
  #text(size: 13.5pt, fill: muted)[
    *Resultados pendientes:* las diapositivas siguientes muestran 4 capturas del visor como evidencia cualitativa.
  ]
]

#pagebreak()
#set page(footer: none)

// 14 · Evidencia visual 1
#slide-title("Evaluación con eye tracking", "Evidencia visual 1")
#v(6pt)
#align(center)[
  #block(width: 70%)[
    #capture("presentacion/visor-01.png")
  ]
]

#pagebreak()

// 15 · Evidencia visual 2
#slide-title("Evaluación con eye tracking", "Comparación: recorte, atención y tabla completa")
#v(2pt)
#align(center)[
  #block(width: 520pt)[
    #capture("presentacion/comparacion-antes.png")
  ]
]
#v(5pt)
#align(center)[
  #grid(columns: (auto, auto), gutter: 12pt,
    block(width: 392pt)[#capture("presentacion/comparacion-heatmap.png")],
    block(width: 282pt)[#capture("presentacion/comparacion-despues.png")]
  )
]

#pagebreak()

// 16 · Evidencia visual 3
#slide-title("Evaluación con eye tracking", "Evidencia visual 3")
#v(6pt)
#align(center)[
  #block(width: 70%)[
    #capture("presentacion/visor-03.png")
  ]
]

#pagebreak()

// 17 · Evidencia visual 4
#slide-title("Evaluación con eye tracking", "Evidencia visual 4")
#v(6pt)
#align(center)[
  #block(width: 70%)[
    #capture("presentacion/visor-04.png")
  ]
]

#pagebreak()
#set page(footer: context {
  set text(font: "Liberation Sans", size: 9.5pt, fill: luma(120))
  align(right)[#counter(page).display("1 / 1", both: true)]
})

// 16 · Cierre
#block(width: 100%, height: 100%)[
  #v(64pt)
  #text(size: 11pt, weight: "bold", fill: accent)[SÍNTESIS]
  #v(14pt)
  #text(size: 33pt, weight: "bold", fill: dark)[
    Las tareas de usuario guían el recorrido;\ las tareas de interfaz y la IA lo hacen comprensible y trazable.
  ]
  #v(24pt)
  #grid(columns: (1fr, 1fr, 1fr), gutter: 12pt,
    card("UT-1 a UT-4", [Buscar, evaluar, sintetizar y organizar la información.]),
    card("IT-1 a IT-4", [Encuadrar, explorar, contrastar y conservar el proceso.]),
    card("Conocimiento propio", [Comprender, relacionar y construir con criterios y fuentes.])
  )
]
