#set page(
  paper: "a4",
  margin: (x: 2.1cm, y: 2.1cm),
  numbering: "1",
)
#set text(font: "New Computer Modern", size: 10pt, lang: "es")
#set par(justify: true, leading: 0.65em, spacing: 0.85em)
#set heading(numbering: none)
#show heading: it => {
  v(0.8em, weak: true)
  set text(fill: rgb("#2F1B7A"))
  if it.level == 1 { set text(size: 19pt); block(it) }
  else if it.level == 2 { set text(size: 14pt); block(it) }
  else { set text(size: 11.5pt, style: "italic"); block(it) }
  v(0.15em, weak: true)
}
#show strong: set text(fill: rgb("#2F1B7A"))
#let evidence(path, caption) = {
  block(width: 100%, breakable: false, inset: (y: 6pt))[
    #image(path, width: 100%)
    #v(3pt)
    #text(size: 9pt, fill: luma(80))[#caption]
  ]
}

= Bitácora de cambios de interfaz

Esta bitácora registra los cambios de interfaz en orden de implementación. No usa fechas ni marcas de tiempo.

== 1. Nodos movibles y organización manual del lienzo

*Estado:* implementado.

En las dos primeras sesiones de prueba el lienzo calcula automáticamente la posición de categorías, respuestas y comparativas. El usuario puede desplazar la vista y hacer zoom, pero no puede mover un nodo ni corregir solapamientos. Las respuestas y comparativas tienden a crecer en vertical y a competir por el mismo espacio a la derecha de las ramas.

El cambio permite arrastrar únicamente los nodos creados a partir de papers: respuestas individuales, respuestas a preguntas y comparativas. Los nodos de papers, la raíz y las ramas de categorías permanecen estáticos. Al mover un nodo se actualizan sus conexiones, su posición en el minimapa y el encuadre. La posición manual se conserva en el estado de la sesión.

La posición por defecto de los nodos no-paper también mejora: el layout prueba varias columnas horizontales antes de apilar debajo del padre y aprovecha más el ancho del lienzo. Se añadió una acción visible para restablecer la distribución automática.

*Criterio de aceptación:*
- solo se pueden arrastrar respuestas, respuestas a preguntas y comparativas;
- los papers, la raíz y las ramas de categorías no se mueven manualmente;
- el usuario puede arrastrar un nodo sin desplazar todo el lienzo;
- la posición se conserva y las conexiones siguen al nodo;
- existen posiciones horizontales antes de apilar en vertical;
- existe una acción para volver al layout automático.

*Relación con las tareas HTA:* no crea una tarea nueva. Es una operación de IT-0.

*Evidencia de la línea base.* Sesión 01, con layout automático y nodo comparativo. Sesión 02, con layout automático sin comparativa.

#evidence("bitacora/00-sesion-01-layout.png", "Sesión 01: layout automático.")
#evidence("bitacora/02-sesion-02-layout.png", "Sesión 02: layout automático sin comparativa.")
#evidence("bitacora/03-app-nodo-movido.png", "Comparativa movida manualmente; el nodo conserva su posición y sus conexiones.")

== 2. Enfoque y centralidad del popup de divergencia

*Estado:* implementado.

Cuando se añade o quita un paper de una comparativa aparece el aviso de desalineación. En la implementación inicial el aviso quedaba pegado al nodo comparativo y su visibilidad dependía de la posición y el scroll del lienzo. En la Sesión 01 se quitaron papers de la comparativa y se disparó este aviso sin que el popup recibiera el foco.

El cambio muestra el aviso centrado en la pantalla sobre un scrim, mueve el foco al propio aviso y lo anuncia como `alertdialog`. El aviso admite Tab y Shift+Tab entre sus acciones, Escape para deshacer y devuelve el foco al puerto de la comparativa al cerrar.

*Criterio de aceptación:*
- el popup aparece centrado en la pantalla;
- el popup recibe el foco al aparecer;
- se recorre con Tab y se activa con teclado;
- Escape deshace o cierra sin cambiar la comparativa;
- el foco vuelve al control de origen al cerrar;
- el aviso se anuncia a lectores de pantalla.

*Relación con las tareas HTA:* no crea una tarea nueva. Mejora IT-2.2 · Comparación.

*Evidencia del problema.* En Sesión 01 aparece el estado de divergencia con «Kim 2024 · Por quitar». La captura siguiente muestra el aviso pegado al nodo, fuera del área visible inmediata.

#evidence("bitacora/01-sesion-01-divergencia.png", "Sesión 01: estado de divergencia.")
#evidence("bitacora/04-app-popup-foco.png", "Antes: aviso pegado al nodo.")
#evidence("bitacora/05-app-popup-centrado.png", "Después: popup centrado y enfocado.")

== 3. Comparativas de tamaño adaptable

*Estado:* implementado.

En la Sesión 05, la comparativa con seis fuentes queda dentro de un nodo de ancho fijo y la tabla usa barras de desplazamiento internas. La captura de la interfaz muestra la tabla recortada: solo se ven las primeras columnas y la barra horizontal ocupa el borde inferior del bloque.

#evidence("bitacora/captura_cambio_lista_recortada_en_la_interfaz.png", "Interfaz con la tabla comparativa recortada y barras internas.")

El registro de mirada de la misma sesión muestra que el usuario concentra la atención en la barra horizontal y el borde derecho de la tabla en lugar de recorrer el contenido completo. La barra de desplazamiento se convierte en parte del objeto observado.

#evidence("bitacora/captura_heatmap_usuario_mirando_la_barra_de_desplazamiento_en_la_lista_en_vez_de_su_contenido.png", "Heatmap del usuario mirando la barra de desplazamiento en lugar del contenido.")

El cambio elimina el ancho fijo de los nodos comparativos. El nodo adapta su ancho al número de columnas: 120 px base más 110 px por columna, con mínimo de 380 px y máximo de 1360 px. La tabla usa layout fijo y celdas que ajustan el texto para ocupar el menor espacio posible, sin scroll horizontal interno; el cuerpo de la comparativa deja de tener altura máxima con scroll vertical. El nodo sigue siendo movible.

*Criterio de aceptación:*
- la tabla se ve completa sin barras internas;
- el ancho se adapta al número de columnas;
- el nodo no supera el ancho visible del lienzo;
- el contenido vertical de la comparativa no queda atrapado en un scroll interno;
- la comparativa sigue siendo un nodo movible y conserva sus conexiones.

*Relación con las tareas HTA:* mejora IT-2.2 · Comparación sin crear una tarea nueva.

*Evidencia del resultado.* Comparativa de seis fuentes con la tabla completa, sin barras de desplazamiento internas.

#evidence("bitacora/cambio_sin_scrollbars_internodo_pendiente_de_pruebas_con_usuarios.png", "Resultado: comparativa adaptable sin scrollbars internas.")

== 4. Resaltado del paper guardado en su nodo

*Estado:* implementado.

*Punto de partida:* al pulsar un paper desde la bandeja de Guardados se resaltaba el nodo completo del que provenía, pero no la fila concreta del paper. En nodos con varias fuentes el usuario no encontraba visualmente qué paper había seleccionado.

*Cambio:* al enfocar un paper guardado se resaltan el nodo y, dentro de él, la fila específica del paper. El foco se mantiene en la casilla de esa fila.

*Razón del cambio:* el usuario no lograba localizar visualmente el paper al hacer clic en el guardado; el resaltado general del nodo no indicaba cuál de sus papers era el seleccionado.

*Relación con las tareas HTA:* mejora IT-3 · Guardar y organizar evidencia sin crear una tarea nueva.
