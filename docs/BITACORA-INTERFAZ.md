# Bitácora de cambios de interfaz

Esta bitácora registra los cambios de interfaz en orden de implementación. No usa fechas ni marcas de tiempo.

## 1. Nodos movibles y organización manual del lienzo

**Estado:** mejora planificada.

**Punto de partida:** en las dos sesiones de prueba guardadas, el lienzo calcula automáticamente la posición de categorías, respuestas y comparativas. El usuario puede desplazar la vista y hacer zoom, pero no puede mover un nodo ni corregir solapamientos. En ninguna de las dos sesiones existe movimiento manual de nodos porque esa capacidad todavía no está disponible. Las respuestas y comparativas tienden a crecer en vertical y a competir por el mismo espacio a la derecha de las ramas.

**Cambio:** permitir arrastrar únicamente los nodos creados a partir de papers: respuestas individuales, respuestas a preguntas y comparativas. Los nodos de papers y las ramas de categorías permanecen estáticos y siguen el layout automático. Al mover un nodo se actualizan sus conexiones, su posición en el minimapa y el encuadre. Se añade una acción para restablecer la distribución automática.

Además, la posición por defecto de los nodos no-paper debe mejorar: distribuirse en más columnas horizontales y apilarse menos verticalmente, aprovechando el ancho del lienzo y evitando tapar los nodos de papers.

**Criterio de aceptación:**
- solo se pueden arrastrar respuestas, respuestas a preguntas y comparativas;
- los nodos de papers, la raíz y las ramas de categorías no se mueven manualmente;
- el usuario puede arrastrar un nodo sin desplazar todo el lienzo;
- la posición se conserva al cambiar de nodo, de vista o de sesión;
- las conexiones y el minimapa siguen al nodo;
- los nodos no-paper se distribuyen preferentemente en horizontal y no se apilan innecesariamente;
- existe una acción visible para volver al layout automático.

**Relación con las tareas HTA:** no crea una tarea nueva. Es una operación de la interfaz que se registra dentro de IT-0 y puede ocurrir mientras se exploran, consultan o comparan papers.

**Mejora respecto a las sesiones de prueba:** las sesiones actuales muestran un layout impuesto por la aplicación. Con nodos movibles, el usuario puede organizar la evidencia según su propio criterio y el análisis puede distinguir esa organización de la generada automáticamente.

## 2. Enfoque del popup de divergencia

**Estado:** mejora planificada.

**Punto de partida:** cuando se añade o quita un paper de una comparativa, aparece el aviso de desalineación dentro del nodo comparativo. El aviso se muestra cerca del nodo afectado, pero el foco del teclado permanece en el control anterior. En una de las sesiones de prueba se quitaron papers de la comparativa y se disparó este aviso sin que el popup recibiera el foco.

**Cambio:** al aparecer el popup de divergencia, mover el foco al propio aviso, anunciarlo como `alertdialog` y dejar el foco dentro de sus acciones. Al confirmar, deshacer o cancelar, devolver el foco al control que originó el cambio.

**Criterio de aceptación:**
- el popup recibe el foco al aparecer;
- se puede recorrer con Tab y activar con teclado;
- Escape equivale a deshacer o cerrar sin cambiar la comparativa;
- el foco vuelve al control de origen al cerrar;
- el aviso se anuncia a lectores de pantalla.

**Relación con las tareas HTA:** no crea una tarea nueva. Mejora la variante **IT-2.2 · Comparación**, porque el usuario puede resolver la divergencia sin perder el contexto de la comparativa.

**Mejora respecto a las sesiones de prueba:** las sesiones muestran que el aviso aparece, pero no queda claro dónde está el foco ni cómo continuar con teclado. El cambio convierte ese aviso en una interrupción accesible y controlable.
