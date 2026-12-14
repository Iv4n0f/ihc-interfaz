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
#set table(inset: 5pt, stroke: 0.45pt + luma(185), fill: (_, y) => if y == 0 { luma(232) })
#show image: set image(fit: "contain")

= Bitácora de cambios de interfaz

Esta bitácora registra los cambios de interfaz en orden de implementación. No usa fechas ni marcas de tiempo.

== 1. Nodos movibles y organización manual del lienzo

*Estado:* implementado.

*Punto de partida:* en las dos sesiones de prueba guardadas, el lienzo calcula automáticamente la posición de categorías, respuestas y comparativas. El usuario puede desplazar la vista y hacer zoom, pero no puede mover un nodo ni corregir solapamientos. Las respuestas y comparativas tienden a crecer en vertical y a competir por el mismo espacio a la derecha de las ramas.

*Cambio implementado:* se pueden arrastrar únicamente los nodos creados a partir de papers: respuestas individuales, respuestas a preguntas y comparativas. Los nodos de papers, la raíz y las ramas de categorías permanecen estáticos. Al mover un nodo se actualizan sus conexiones, su posición en el minimapa y el encuadre. La posición manual se conserva en el estado de la sesión.

La posición por defecto de los nodos no-paper también mejora: el layout prueba varias columnas horizontales antes de apilar debajo del padre y aprovecha más el ancho del lienzo. Se añadió una acción visible para *restablecer la distribución automática*.

*Criterio de aceptación:*
- solo se pueden arrastrar respuestas, respuestas a preguntas y comparativas;
- los papers, la raíz y las ramas de categorías no se mueven manualmente;
- el usuario puede arrastrar un nodo sin desplazar todo el lienzo;
- la posición se conserva y las conexiones siguen al nodo;
- existen posiciones horizontales antes de apilar en vertical;
- existe una acción para volver al layout automático.

*Relación con las tareas HTA:* no crea una tarea nueva. Es una operación de IT-0.

== 2. Enfoque del popup de divergencia

*Estado:* implementado.

*Punto de partida:* cuando se añade o quita un paper de una comparativa, aparece el aviso de desalineación dentro del nodo comparativo. El aviso se muestra cerca del nodo, pero el foco del teclado permanece en el control anterior. En una de las sesiones de prueba se quitaron papers de la comparativa y se disparó este aviso sin que el popup recibiera el foco.

*Cambio implementado:* al aparecer, el popup se muestra centrado en la pantalla sobre un scrim, recibe el foco y se anuncia como `alertdialog`. El aviso permite Tab y Shift+Tab entre sus acciones, Escape para deshacer y devuelve el foco al puerto de la comparativa al cerrar.

*Criterio de aceptación:*
- el popup aparece centrado en la pantalla;
- el popup recibe el foco al aparecer;
- se recorre con Tab y se activa con teclado;
- Escape deshace o cierra sin cambiar la comparativa;
- el foco vuelve al control de origen al cerrar;
- el aviso se anuncia a lectores de pantalla.

*Relación con las tareas HTA:* no crea una tarea nueva. Mejora IT-2.2 · Comparación.

*Mejora respecto a la captura de la incidencia:* el aviso deja de depender de la posición del nodo y del scroll; aparece en el centro, con scrim y foco visible.


== 3. Comparativas de tamaño adaptable

*Estado:* implementado.

*Punto de partida:* en la Sesión 05, la comparativa con seis fuentes queda dentro de un nodo de ancho fijo y la tabla usa barras de desplazamiento internas. La captura muestra al usuario mirando la barra horizontal y el borde derecho de la tabla en lugar de recorrer el contenido completo.

*Cambio implementado:* los nodos comparativos ya no tienen un ancho fijo. El nodo se adapta al contenido de la tabla, con un mínimo de 560 px y un máximo de 1280 px o el ancho disponible. La tabla se muestra completa, sin scroll horizontal interno, y el cuerpo de la comparativa deja de tener altura máxima con scroll vertical.

*Criterio de aceptación:*
- la tabla se ve completa sin barras internas;
- el ancho se adapta al número de columnas;
- el nodo no supera el ancho visible del lienzo;
- el contenido vertical no queda atrapado en un scroll interno;
- la comparativa sigue siendo un nodo movible.

*Relación con las tareas HTA:* mejora IT-2.2 · Comparación sin crear una tarea nueva.

*Mejora respecto a la Sesión 05:* el usuario puede leer la tabla completa y mirar el contenido, no la barra de desplazamiento.

#pagebreak()

== Tabla de evidencias

Las capturas provienen del visor de las dos sesiones de prueba y de la interfaz después de los cambios.

#table(
  columns: (0.85fr, 1.55fr),
  align: (left + top, center + top),
  table.header([*Evidencia*], [*Captura*]),
  [*Sesión 01.* Layout automático y nodo comparativo con fuentes vinculadas. Punto de partida para mover nodos no-paper.],
  [#image("bitacora/00-sesion-01-layout.png", width: 100%)],
  [*Sesión 02.* Layout automático sin comparativa. Segunda línea base de las sesiones de prueba.],
  [#image("bitacora/02-sesion-02-layout.png", width: 100%)],
  [*Sesión 01.* Estado de divergencia: «Kim 2024 · Por quitar». Evidencia de la necesidad de enfocar el aviso.],
  [#image("bitacora/01-sesion-01-divergencia.png", width: 100%)],
  [*Antes.* Aviso de divergencia pegado al nodo; su visibilidad depende de la posición y el scroll del lienzo.],
  [#image("bitacora/04-app-popup-foco.png", width: 100%)],
  [*Después.* Comparativa movida manualmente; el nodo conserva su posición y sus conexiones.],
  [#image("bitacora/03-app-nodo-movido.png", width: 100%)],
  [*Después.* Popup centrado, con scrim, foco visible y acciones accesibles.],
  [#image("bitacora/05-app-popup-centrado.png", width: 100%)],
  [*Visor.* Diálogo de reinicio conservado dentro del estado capturado.],
  [#image("bitacora/06-viewer-dialogo.png", width: 100%)],
  [*Visor.* Popup de añadir rama conservado dentro del estado capturado.],
  [#image("bitacora/07-viewer-popup.png", width: 100%)],
  [*Sesión 05 · antes.* Tabla con seis fuentes y barras internas; la mirada se concentra en la barra horizontal.],
  [#image("bitacora/08b-sesion-05-tabla-antes.png", width: 100%)],
  [*Después.* Comparativa adaptable, tabla completa sin scroll interno.],
  [#image("bitacora/09-app-comparativa-adaptable.png", width: 100%)],
)
