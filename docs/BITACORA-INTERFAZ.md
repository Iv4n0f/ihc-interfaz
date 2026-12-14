# Bitácora de cambios de interfaz

Esta bitácora registra los cambios de interfaz en orden de implementación. No usa fechas ni marcas de tiempo.

## 1. Nodos movibles y organización manual del lienzo

**Estado:** implementado.

**Punto de partida:** en las dos sesiones de prueba guardadas, el lienzo calcula automáticamente la posición de categorías, respuestas y comparativas. El usuario puede desplazar la vista y hacer zoom, pero no puede mover un nodo ni corregir solapamientos. En ninguna de las dos sesiones existe movimiento manual de nodos porque esa capacidad todavía no está disponible. Las respuestas y comparativas tienden a crecer en vertical y a competir por el mismo espacio a la derecha de las ramas.

**Cambio implementado:** se pueden arrastrar únicamente los nodos creados a partir de papers: respuestas individuales, respuestas a preguntas y comparativas. Los nodos de papers, la raíz y las ramas de categorías permanecen estáticos y siguen el layout automático. Al mover un nodo se actualizan sus conexiones, su posición en el minimapa y el encuadre. La posición manual se conserva en el estado de la sesión.

Además, la posición por defecto de los nodos no-paper se mejoró: el layout prueba varias columnas horizontales antes de apilar debajo del padre, aprovecha más el ancho del lienzo y reduce el crecimiento vertical.

Se añadió una acción en la barra del lienzo para **restablecer la distribución automática**, que elimina todas las posiciones manuales.

**Criterio de aceptación:**
- solo se pueden arrastrar respuestas, respuestas a preguntas y comparativas;
- los nodos de papers, la raíz y las ramas de categorías no se mueven manualmente;
- el usuario puede arrastrar un nodo sin desplazar todo el lienzo;
- la posición se conserva al cambiar de nodo, de vista o de sesión;
- las conexiones y el minimapa siguen al nodo;
- los nodos no-paper se distribuyen preferentemente en horizontal y no se apilan innecesariamente;
- existe una acción visible para volver al layout automático.

**Relación con las tareas HTA:** no crea una tarea nueva. Es una operación de la interfaz que se registra dentro de IT-0 y puede ocurrir mientras se exploran, consultan o comparan papers.

**Mejora respecto a las sesiones de prueba:** las sesiones anteriores muestran un layout impuesto por la aplicación. Con nodos movibles, el usuario puede organizar la evidencia según su propio criterio. El nuevo layout automático también usa mejor el espacio horizontal.

## 2. Enfoque del popup de divergencia

**Estado:** implementado.

**Punto de partida:** cuando se añade o quita un paper de una comparativa, aparece el aviso de desalineación dentro del nodo comparativo. El aviso se muestra cerca del nodo afectado, pero el foco del teclado permanece en el control anterior. En una de las sesiones de prueba se quitaron papers de la comparativa y se disparó este aviso sin que el popup recibiera el foco.

**Cambio implementado:** al aparecer el popup de divergencia, se muestra centrado en la pantalla sobre un scrim, se mueve el foco al propio aviso y se anuncia como `alertdialog`. El aviso admite Tab y Shift+Tab entre sus acciones, Escape para deshacer y devuelve el foco al puerto de la comparativa al cerrar.

**Criterio de aceptación:**
- el popup aparece centrado en la pantalla;
- el popup recibe el foco al aparecer;
- se puede recorrer con Tab y activar con teclado;
- Escape equivale a deshacer o cerrar sin cambiar la comparativa;
- el foco vuelve al control de origen al cerrar;
- el aviso se anuncia a lectores de pantalla.

**Relación con las tareas HTA:** no crea una tarea nueva. Mejora la variante **IT-2.2 · Comparación**, porque el usuario puede resolver la divergencia sin perder el contexto de la comparativa.

**Mejora respecto a las sesiones de prueba:** la captura de la incidencia muestra el aviso pegado al nodo, fuera del área visible inmediata. Las sesiones muestran que el aviso aparece, pero no queda claro dónde está el foco ni cómo continuar con teclado. El cambio convierte ese aviso en una interrupción centrada, visible y controlable.


## 3. Comparativas de tamaño adaptable

**Estado:** implementado.

**Punto de partida:** en la Sesión 05, la comparativa con seis fuentes queda dentro de un nodo de ancho fijo y la tabla usa barras de desplazamiento internas. La captura muestra que el usuario mantiene la mirada sobre la barra horizontal y el borde derecho de la tabla en lugar de recorrer el contenido completo.

**Cambio implementado:** los nodos comparativos dejan de tener un ancho fijo. El nodo se adapta al contenido de la tabla, con un mínimo de 560 px y un máximo de 1280 px o el ancho disponible de la ventana. La tabla se muestra completa, sin scroll horizontal interno, y el cuerpo de la comparativa deja de tener altura máxima con scroll vertical. El nodo sigue siendo movible.

**Criterio de aceptación:**
- la tabla se ve completa sin barras internas;
- el ancho se adapta al número de columnas;
- el nodo no supera el ancho visible del lienzo;
- el contenido vertical de la comparativa no queda atrapado en un scroll interno;
- la comparativa sigue siendo un nodo movible y conserva sus conexiones.

**Relación con las tareas HTA:** mejora **IT-2.2 · Comparación** sin crear una tarea nueva.

**Mejora respecto a la Sesión 05:** el usuario puede leer la tabla completa y mirar el contenido, no la barra de desplazamiento. La captura «antes» se recortó del estado de Sesión 05 para mostrar las barras internas; la captura «después» muestra la comparativa adaptable.

## Tabla de evidencias

Las capturas provienen del visor de las dos sesiones de prueba y de la interfaz después de los cambios.

| Evidencia | Captura |
|---|---|
| **Sesión 01.** Layout automático y nodo comparativo con fuentes vinculadas. Punto de partida para mover nodos no-paper. | ![Sesión 01](bitacora/00-sesion-01-layout.png) |
| **Sesión 02.** Layout automático sin comparativa. Segunda línea base de las sesiones de prueba. | ![Sesión 02](bitacora/02-sesion-02-layout.png) |
| **Sesión 01.** Estado de divergencia: «Kim 2024 · Por quitar». Evidencia de la necesidad de enfocar el aviso. | ![Divergencia en Sesión 01](bitacora/01-sesion-01-divergencia.png) |
| **Antes.** El aviso de divergencia aparece junto al nodo; su visibilidad depende de la posición y el scroll del lienzo. | ![Aviso junto al nodo](bitacora/04-app-popup-foco.png) |
| **Después.** Popup centrado en la pantalla, con scrim, foco visible y acciones accesibles. | ![Popup centrado](bitacora/05-app-popup-centrado.png) |
| **Después.** Comparativa movida manualmente; el nodo no-paper conserva su posición y sus conexiones. | ![Nodo movido](bitacora/03-app-nodo-movido.png) |
| **Visor.** El diálogo de reinicio se conserva dentro del estado capturado, con su scrim. | ![Diálogo en el visor](bitacora/06-viewer-dialogo.png) |
| **Visor.** El popup de añadir rama se conserva dentro del estado capturado, con su posición. | ![Popup en el visor](bitacora/07-viewer-popup.png) |
| **Sesión 05 · antes.** Tabla comparativa con seis fuentes y barras internas; la mirada se concentra en la barra horizontal y el borde derecho. | ![Tabla antes](bitacora/08b-sesion-05-tabla-antes.png) |
| **Después.** Comparativa adaptable: tabla completa sin scroll interno y nodo de ancho variable. | ![Tabla adaptable](bitacora/09-app-comparativa-adaptable.png) |

Las capturas de Sesión 01 corresponden a dos estados distintos: uno de layout general y otro del aviso de divergencia. La captura «Antes» reproduce el problema reportado en la incidencia: el aviso está pegado al nodo y puede quedar fuera de la vista inmediata. La evidencia de Sesión 05 se recortó para mostrar con claridad las barras internas de la tabla.
