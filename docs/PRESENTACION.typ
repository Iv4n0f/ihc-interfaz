#set page(
  width: 960pt,
  height: 540pt,
  margin: (x: 36pt, top: 30pt, bottom: 26pt),
  header: context {
    set text(size: 8.2pt, fill: luma(120))
    grid(
      columns: (1fr, auto),
      [Tesis IA · Espacio de investigación],
      [Interacción Humano-Computador]
    )
    v(-9pt)
    line(length: 100%, stroke: 0.4pt + luma(205))
  },
  footer: context {
    set text(size: 8pt, fill: luma(130))
    align(right)[#counter(page).display("1 / 1", both: true)]
  }
)
#set text(font: "New Computer Modern", size: 11.5pt, lang: "es", fill: rgb("#17161F"))
#set par(justify: false, leading: 0.55em, spacing: 0.65em)

#let accent = rgb("#4A30BD")
#let dark = rgb("#2F1B7A")
#let muted = rgb("#565267")
#let soft = rgb("#F4F1FF")
#let linec = rgb("#D4D1DE")
#let amber = rgb("#8A4B00")
#let amber-soft = rgb("#FFF4D6")
#let teal = rgb("#0B5D54")
#let teal-soft = rgb("#EDF8F5")

#let slide-title(kicker, title) = block(width: 100%)[
  #text(size: 8.8pt, weight: "bold", fill: accent)[#upper(kicker)]
  #v(1pt)
  #text(size: 24pt, weight: "bold", fill: dark, title)
]

#let card(title, body, fill: white, stroke: linec) = block(
  width: 100%, fill: fill, stroke: 0.6pt + stroke, radius: 7pt, inset: 11pt
)[
  #text(weight: "bold", size: 11.5pt, fill: dark)[#title]
  #v(3pt)
  #set text(size: 10.2pt, fill: muted)
  #body
]

#let shot(path, caption) = block(width: 100%)[
  #block(width: 100%, stroke: 0.6pt + linec, radius: 5pt, inset: 0pt, clip: true)[
    #image(path, width: 100%)
  ]
  #v(3pt)
  #text(size: 8.4pt, fill: luma(110))[#caption]
]

#let placeholder(label, note, h: 120pt) = block(
  width: 100%, height: h, fill: luma(248), stroke: (paint: luma(180), thickness: 0.8pt, dash: "dashed"), radius: 5pt, inset: 8pt
)[
  #align(center + horizon)[
    #text(size: 10pt, weight: "bold", fill: muted)[#label]
    #v(2pt)
    #text(size: 8.6pt, fill: luma(120))[#note]
  ]
]

// 1 · Portada
#block(width: 100%, height: 100%)[
  #v(52pt)
  #text(size: 9.5pt, weight: "bold", fill: accent)[PROTOTIPO DE INTERACCIÓN · TESIS IA]
  #v(12pt)
  #text(size: 38pt, weight: "bold", fill: dark)[
    Construir conocimiento\ desde una pregunta
  ]
  #v(14pt)
  #block(width: 82%)[
    #text(size: 16pt, fill: muted)[
      Espacio de investigación por nodos con acompañamiento de IA generativa
    ]
  ]
  #v(28pt)
  #line(length: 140pt, stroke: 2pt + accent)
  #v(14pt)
  #text(size: 11pt, fill: muted)[
    Pregunta inicial → exploración justificada → comprensión → criterios → síntesis → siguiente pregunta
  ]
]

#pagebreak()

// 2 · Usuario
#slide-title("Caracterización del usuario", "Estudiante que construye estado del arte")
#v(8pt)
#grid(columns: (1fr, 1fr, 1fr), gutter: 10pt,
  card("Perfil", [
    - Estudiante de pregrado en etapa de tesis.
    - Revisa literatura académica y necesita justificar sus decisiones.
    - No siempre conoce cómo delimitar una búsqueda o construir criterios.
  ]),
  card("Necesidades", [
    - Partir de una pregunta o de un paper base.
    - Explorar papers sin perderse en listas y filtros.
    - Entender por qué un paper es relevante.
    - Conservar notas, dudas y el hilo de la investigación.
  ]),
  card("Objetivos", [
    - Construir una comprensión propia del tema.
    - Elegir evidencia con criterios defendibles.
    - Producir una síntesis trazable.
    - Formular la siguiente pregunta de investigación.
  ], fill: soft, stroke: rgb("#B9ACF2"))
)

#pagebreak()

// 3 · Objetivo y tareas
#slide-title("Tareas del usuario", "Del interés inicial a una nueva pregunta")
#v(4pt)
#block(fill: soft, stroke: 0.6pt + rgb("#B9ACF2"), radius: 7pt, inset: 9pt)[
  #text(size: 10.5pt, fill: dark)[
    *Objetivo general:* comprender, relacionar y contrastar papers para construir una síntesis propia y nuevas preguntas de investigación.
  ]
]
#v(8pt)
#grid(columns: (1fr, 1fr), gutter: 10pt, row-gutter: 9pt,
  card("IT-1 · Encuadrar la investigación", [
    El usuario convierte su interés inicial en una *intención de búsqueda clara y editable*.
  ]),
  card("IT-2 · Explorar papers relacionados", [
    El usuario descubre papers relacionados y elige cuáles incorporar *con razones visibles*.
  ]),
  card("IT-3 · Contrastar y sintetizar papers", [
    El usuario comprende cada paper, construye *criterios propios* y obtiene una síntesis verificable.
  ]),
  card("IT-4 · Conservar el proceso", [
    El usuario conserva notas, papers y dudas, y *formula la siguiente ronda* de investigación.
  ])
)
#v(6pt)
#text(size: 9pt, fill: luma(115))[El HTA completo queda como anexo. La demo muestra cómo el usuario alcanza cada resultado.]

#pagebreak()

// 4 · Empezar
#slide-title("IT-1 · Encuadrar la investigación", "Empezar desde una pregunta")
#v(6pt)
#grid(columns: (0.8fr, 1.2fr), gutter: 16pt,
  [
    - Cualquier tema o pregunta entra al *mismo espacio de trabajo*.
    - La caja de paper base es un placeholder visual en esta demo.
    - La IA muestra *«Esto entendí»* y permite ajustar el enfoque antes de explorar.
    - El nodo Pregunta permanece visible durante todo el recorrido.
    #v(8pt)
    #block(fill: soft, stroke: 0.5pt + rgb("#CFC6F5"), radius: 6pt, inset: 8pt)[
      #text(size: 9.5pt, fill: dark)[*Resultado:* intención de investigación confirmada y editable.]
    ]
  ],
  shot("presentacion/01-inicio.png", "Inicio mínimo: una pregunta obligatoria, sin formularios largos ni pestañas.")
)

#pagebreak()

// 5 · Exploración
#slide-title("IT-2 · Explorar papers relacionados", "Exploración recomendada y justificada")
#v(6pt)
#grid(columns: (0.75fr, 1.25fr), gutter: 16pt,
  [
    - Papers ordenados por *importancia*.
    - Cada candidato explica *por qué se relaciona* y por qué está antes o después de otro.
    - Prompt interno del nodo: «más como este», «que lo contradiga», «otro método».
    - El usuario decide qué *incluir en el análisis*.
    #v(8pt)
    #block(fill: soft, stroke: 0.5pt + rgb("#CFC6F5"), radius: 6pt, inset: 8pt)[
      #text(size: 9.5pt, fill: dark)[*Resultado:* papers relacionados explorados y candidatos seleccionados con razones visibles.]
    ]
  ],
  shot("presentacion/02-pregunta-exploracion.png", "Pregunta inicial y exploración recomendada: el ranking y su justificación están en el mismo nodo.")
)

#pagebreak()

// 6 · Paper y notas
#slide-title("IT-3 · Contrastar y sintetizar", "Comprensión del paper y notas ancladas")
#v(6pt)
#grid(columns: (0.75fr, 1.25fr), gutter: 16pt,
  [
    - Resumen estructurado *colapsable*: Problema, Método, Resultados, Limitaciones.
    - Prompt interno con palabras clave y tolerancia a errores leves.
    - *Notas visuales* dentro del nodo: se pueden ocultar sin borrarse.
    - Guardar paper y explorar desde este paper.
    #v(8pt)
    #block(fill: amber-soft, stroke: 0.5pt + rgb("#E8B54A"), radius: 6pt, inset: 8pt)[
      #text(size: 9.5pt, fill: amber)[*Resultado:* el usuario comprende el estudio, pregunta dentro del nodo y conserva su interpretación.]
    ]
  ],
  shot("presentacion/03-paper-nota.png", "Dos papers incluidos: secciones desplegables, prompt interno y nota visible anclada al paper.")
)

#pagebreak()

// 7 · Criterios y comparación
#slide-title("IT-3 · Contrastar y sintetizar", "Criterios propios y comparación compacta")
#v(6pt)
#grid(columns: (0.72fr, 1.28fr), gutter: 16pt,
  [
    - El usuario elige, edita o agrega *criterios antes de comparar*.
    - Tabla adaptable y compacta, *sin scrollbars internas*.
    - Hallazgos, síntesis y fuentes dentro del mismo nodo.
    - Prompt interno: diferencias, coincidencias, vacíos, verificar.
    #v(8pt)
    #block(fill: teal-soft, stroke: 0.5pt + rgb("#B9DED7"), radius: 6pt, inset: 8pt)[
      #text(size: 9.5pt, fill: teal)[*Resultado:* comparación y síntesis con criterios visibles, citas y advertencias de incertidumbre.]
    ]
  ],
  shot("presentacion/05-comparacion.png", "Criterios marcados por el usuario, tabla compacta y síntesis con fuentes; el nodo de criterios queda a la izquierda.")
)

#pagebreak()

// 8 · Conservar y continuar
#slide-title("IT-4 · Conservar el proceso", "Notas, guardados y siguiente pregunta")
#v(6pt)
#grid(columns: (0.78fr, 1.22fr), gutter: 16pt,
  [
    - Las notas ocultas *permanecen en el nodo de origen*.
    - Se pueden guardar papers y la síntesis.
    - La siguiente pregunta nace de los *vacíos de la comparación*.
    - «Explorar desde esta pregunta» inicia otra ronda sin salir de la vista.
    #v(8pt)
    #block(fill: soft, stroke: 0.5pt + rgb("#CFC6F5"), radius: 6pt, inset: 8pt)[
      #text(size: 9.5pt, fill: dark)[*Resultado:* el proceso queda conservado y el usuario sabe qué investigar después.]
    ]
  ],
  shot("presentacion/06-siguiente-pregunta.png", "Nodo de siguiente pregunta generado desde la comparación, listo para iniciar otra exploración.")
)

#pagebreak()

// 9 · Construcción del conocimiento
#slide-title("Construcción del conocimiento", "Comprender, organizar, relacionar y construir")
#v(8pt)
#grid(columns: (1fr, 1fr), gutter: 10pt, row-gutter: 10pt,
  card("Comprender", [
    La información se presenta de forma progresiva: idea breve, luego detalle, método, evidencia y fuente. Cada paper se entiende dentro de su propio nodo.
  ], fill: soft),
  card("Organizar", [
    Pregunta, papers, criterios, comparación y notas quedan en una sola vista. Las notas se anclan al nodo y pueden ocultarse sin perderse.
  ], fill: soft),
  card("Relacionar", [
    El ranking explica por qué un paper va antes que otro; la comparación usa criterios elegidos por el usuario y muestra coincidencias, diferencias y vacíos.
  ], fill: soft),
  card("Construir", [
    La síntesis conserva citas y fuentes; los vacíos se convierten en una nueva pregunta que reinicia la exploración. El conocimiento queda trazado.
  ], fill: soft)
)
#v(8pt)
#block(fill: luma(247), stroke: 0.5pt + linec, radius: 6pt, inset: 9pt)[
  #text(size: 10.5pt, fill: dark)[
    *El conocimiento no queda en un chat:* queda visible en los nodos, las decisiones, las notas y las fuentes.
  ]
]

#pagebreak()

// 10 · Evidencias del proceso
#slide-title("Evidencias del proceso de conocimiento", "Capturas para mostrar el recorrido")
#v(6pt)
#grid(columns: (1fr, 1fr), gutter: 12pt,
  shot("presentacion/04-criterios.png", "Criterios construidos por el usuario antes de generar la comparación (captura tomada)."),
  placeholder("Captura pendiente: nota oculta", "Tomar captura del nodo de paper después de pulsar «Ocultar» en una nota: debe verse el indicador «Nota oculta · mostrar» y el nodo conservado.", h: 170pt)
)

#pagebreak()

// 11 · IA generativa
#slide-title("IA generativa como acompañante", "De la necesidad del usuario a la construcción de conocimiento")
#v(6pt)
#set text(size: 9.4pt)
#set table(
  stroke: 0.5pt + luma(190),
  inset: 5.5pt,
  fill: (_, y) => if y == 0 { luma(235) } else if calc.even(y) { luma(250) } else { white },
  columns: (1.05fr, 1.15fr, 1.35fr, 1.15fr)
)
#table(
  table.header([*Necesidad*], [*Interacción*], [*Aporte de la IA*], [*Resultado*]),
  [Entender el punto de partida], [Pregunta inicial + «Esto entendí»], [Interpreta la intención y propone un enfoque editable], [Enfoque claro y ajustable],
  [Encontrar evidencia relevante], [Nodo de exploración recomendada], [Ordena papers, justifica su relación y explica el orden], [Selección con criterio],
  [Comprender cada estudio], [Nodo de paper + prompt interno], [Explica de forma progresiva y responde con fuente], [Comprensión verificable],
  [Contrastar con criterio propio], [Criterios + comparación], [Sugiere criterios, sintetiza y señala diferencias y vacíos], [Síntesis fundamentada],
  [Conservar y continuar], [Notas, guardar y siguiente pregunta], [Convierte vacíos en nuevas preguntas de exploración], [Investigación continua],
)

#pagebreak()

// 12 · Eye tracking método
#slide-title("Evaluación mediante eye tracking", "Qué observaremos durante las pruebas")
#v(8pt)
#grid(columns: (1.1fr, 0.9fr), gutter: 16pt,
  [
    - *5–6 usuarios* del perfil objetivo.
    - Sesión breve: pregunta → exploración → paper/prompt → criterios/comparación → nota/siguiente pregunta.
    - Calibración WebGazer de *20 puntos*; tareas IT-1 a IT-4 marcadas o detectadas.
    - Evidencia del visor: *mapas de calor*, línea de tiempo de estados, tiempo por tarea y transiciones.
  ],
  card("Tareas observadas", [
    - *IT-1:* escribir y ajustar la pregunta.
    - *IT-2:* revisar el ranking y pedir más papers.
    - *IT-3:* desplegar secciones, preguntar, comparar.
    - *IT-4:* anotar, ocultar la nota y crear la siguiente pregunta.
  ], fill: soft)
)
#v(10pt)
#block(fill: luma(247), stroke: 0.5pt + linec, radius: 6pt, inset: 9pt)[
  #text(size: 10pt, fill: muted)[
    *Resultados pendientes:* las diapositivas siguientes se completan con las 5–6 sesiones nuevas y sus capturas del visor.
  ]
]

#pagebreak()

// 13 · Evidencia por usuario (placeholders)
#slide-title("Evidencia visual por usuario", "Mapas de calor y recorrido por tareas")
#v(6pt)
#grid(columns: (1fr, 1fr, 1fr), gutter: 10pt, row-gutter: 10pt,
  placeholder("Usuario 1", "Mapa de calor + tarea + duración", h: 120pt),
  placeholder("Usuario 2", "Mapa de calor + tarea + duración", h: 120pt),
  placeholder("Usuario 3", "Mapa de calor + tarea + duración", h: 120pt),
  placeholder("Usuario 4", "Mapa de calor + tarea + duración", h: 120pt),
  placeholder("Usuario 5", "Mapa de calor + tarea + duración", h: 120pt),
  placeholder("Usuario 6", "Mapa de calor + tarea + duración", h: 120pt)
)
#v(4pt)
#text(size: 8.5pt, fill: luma(120))[Reemplazar cada recuadro por la captura del visor (ventana de 10 s o tarea seleccionada).]

#pagebreak()

// 14 · Lectura de la evidencia
#slide-title("Lectura de la evidencia", "Atención, recorrido e implicaciones")
#v(8pt)
#grid(columns: (1fr, 1fr, 1fr), gutter: 10pt,
  placeholder("Dónde concentra la mirada", "Exploración, secciones del paper, criterios, tabla o notas", h: 175pt),
  placeholder("Cómo recorre las tareas", "Transiciones IT-1 → IT-4, vueltas, tiempo por tarea", h: 175pt),
  placeholder("Qué implica para la interfaz", "Hallazgos, ajustes y citas cualitativas de usuarios", h: 175pt)
)

#pagebreak()

// 15 · Cierre
#block(width: 100%, height: 100%)[
  #v(70pt)
  #text(size: 9pt, weight: "bold", fill: accent)[SÍNTESIS]
  #v(12pt)
  #text(size: 30pt, weight: "bold", fill: dark)[
    El usuario no recibe solo respuestas:\ comprende por qué, decide con criterios,\ conserva su proceso y formula la siguiente pregunta.
  ]
  #v(24pt)
  #grid(columns: (1fr, 1fr, 1fr), gutter: 12pt,
    card("Pregunta", [La intención del usuario abre y orienta todo el recorrido.]),
    card("Evidencia", [La IA interpreta, justifica y acompaña dentro de cada nodo.]),
    card("Conocimiento propio", [Criterios, notas y síntesis quedan visibles y trazables.])
  )
]
