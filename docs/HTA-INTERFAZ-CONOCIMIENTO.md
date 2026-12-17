# HTA de interfaz · Notas de apoyo

Documento auxiliar de desarrollo. El HTA imprimible (`docs/HTA-CONOCIMIENTO.typ` / `.pdf`) contiene únicamente títulos, subtareas y planes; esta ficha conserva objetivos, resultados esperados, alcance y criterios de presentación que no deben ir dentro del HTA.

## Principio de diseño

Paper base + pregunta en lenguaje natural → la IA interpreta → exploración guiada → lectura y contraste → síntesis → nuevas preguntas.

La interfaz no debe resolver la tarea por el usuario: debe hacer visibles la interpretación de la IA, las razones de cada relación, los criterios de comparación y el proceso seguido.

## IT-0 · Operar la interfaz

- **Objetivo:** acompañar al usuario en la construcción de conocimiento mediante el lenguaje natural, la evidencia y un proceso visible.
- **Tareas evaluables:** IT-1 a IT-4. Cada tarea tiene un plan debajo y un resultado observable.
- **Precondiciones generales:**
  - para IT-1 se necesita un paper base o un tema inicial;
  - para IT-2 debe existir una intención de investigación confirmada en IT-1;
  - para IT-3 debe haber al menos dos papers seleccionados y criterios de comparación definidos o aceptados;
  - para IT-4 debe existir al menos un paper, una comparación o una duda que registrar.

## IT-1 · Encuadrar la investigación

- **Objetivo:** iniciar la investigación a partir de un paper base y una intención escrita en lenguaje natural.
- **Resultado observable:** tarjeta de intención de investigación con paper base, prompt, interpretación de la IA y criterios iniciales.
- **Fin de la tarea:** el usuario confirma la intención y puede continuar a la exploración.
- **No incluye:** búsqueda de papers ni comparación; se realiza en IT-2 e IT-3.
- **Notas para desarrollo:**
  - el prompt debe ser editable y reemplazable por lenguaje natural;
  - «Qué entendí» debe mostrar de forma breve la interpretación de la IA;
  - los criterios sugeridos deben poder editarse antes de continuar;
  - si el usuario no sabe qué escribir, se puede ofrecer una sugerencia editable, no una acción automática cerrada.

## IT-2 · Explorar papers relacionados

- **Objetivo:** descubrir papers relacionados con el paper base y elegir cuáles incorporar.
- **Resultado observable:** lista de papers candidatos con razón de relación y papers seleccionados visibles.
- **Fin de la tarea:** el usuario tiene un conjunto de papers para analizar.
- **No incluye:** síntesis ni comparación final; se realizan en IT-3.
- **Notas para desarrollo:**
  - cada candidato debe explicar por qué se relaciona con el paper base;
  - las acciones «más como este», «que lo contradigan» o «de otro método» deben actualizar la exploración sin perder el contexto;
  - el usuario debe poder marcar, guardar o descartar candidatos;
  - el refinamiento del prompt debe quedar visible para que el usuario entienda cómo cambió su búsqueda.

## IT-3 · Contrastar y sintetizar papers

- **Objetivo:** comprender los papers seleccionados, construir criterios y obtener una síntesis verificable.
- **Resultado observable:** comparación y síntesis con criterios visibles, citas y advertencias de incertidumbre.
- **Fin de la tarea:** el usuario entiende la comparación y puede decidir qué conclusión sostener.
- **Caso límite:** si el usuario pide «Resumir» con dos o más papers seleccionados, la interfaz debe ofrecer una comparación con criterios visibles, no un resumen automático sin explicación.
- **Notas para desarrollo:**
  - la explicación de un paper debe ser progresiva y permitir profundizar;
  - el usuario debe poder preguntar por evidencia, limitaciones o fuente;
  - los criterios de comparación deben poder aceptarse, editarse o reemplazarse;
  - la síntesis debe separar coincidencias, diferencias, contradicciones y vacíos;
  - las citas y afirmaciones deben poder contrastarse con la fuente original.

## IT-4 · Conservar el proceso

- **Objetivo:** conservar papers, notas y dudas para continuar la investigación.
- **Resultado observable:** papers guardados con notas, bitácora del proceso y siguiente prompt listo.
- **Fin de la tarea:** el usuario puede explicar qué aprendió y qué hará después.
- **Notas para desarrollo:**
  - guardar un paper debe permitir añadir una nota de relevancia;
  - la bitácora debe conservar criterios, hallazgos y dudas abiertas;
  - abrir un paper guardado debe enfocar el paper concreto dentro del nodo correspondiente;
  - el siguiente prompt debe construirse a partir de los vacíos y quedar listo para iniciar otra ronda en IT-1.

## Correspondencia entre tareas de interfaz y de usuario

| Tarea de interfaz | Tarea de usuario | Resultado compartido |
|---|---|---|
| IT-1 · Encuadrar la investigación | UT-1 · Buscar papers | Intención de búsqueda confirmada y editable. |
| IT-2 · Explorar papers relacionados | UT-1 · Buscar papers + UT-2 · Evaluar papers | Papers relacionados explorados y candidatos seleccionados con razones visibles. |
| IT-3 · Contrastar y sintetizar papers | UT-2 · Evaluar papers + UT-3 · Sintetizar papers | Criterios visibles, comparación y síntesis verificable. |
| IT-4 · Conservar el proceso | UT-4 · Organizar la información | Papers, notas, decisiones y siguiente pregunta organizados y recuperables. |

## Presentación progresiva de la información

La interfaz debe mostrar la información en tres niveles, de modo que el usuario construya criterio antes de recibir una respuesta final.

### Nivel 1 · Interpretación y siguiente paso

- «Esto entendí de tu solicitud.»
- «Estos son los criterios que sugiero.»
- «Estos papers podrían servirte y por esto.»
- Acciones sugeridas editables, siempre reemplazables por lenguaje natural.

### Nivel 2 · Evidencia y explicación

- Al abrir un paper o una relación: qué comparte, en qué difiere y qué fuente lo respalda.
- Resúmenes breves con opción de profundizar.
- Explicaciones progresivas antes de mostrar tablas o síntesis completas.

### Nivel 3 · Comparación y síntesis

- La tabla y la síntesis aparecen cuando el usuario ya definió papers y criterios.
- Se muestran citas, contradicciones y vacíos.
- El usuario puede cuestionar la respuesta y pedir más evidencia.

## Cuatro zonas de la interfaz

- **Paper base y pregunta:** lo que el usuario quiere investigar.
- **Exploración:** papers candidatos con justificación y selección.
- **Análisis:** lectura, criterios, comparación y síntesis.
- **Bitácora del proceso:** papers aceptados, notas, dudas abiertas y próximos prompts.
