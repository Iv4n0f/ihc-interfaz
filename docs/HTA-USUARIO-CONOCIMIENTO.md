# HTA de usuario · Notas de apoyo

Documento auxiliar de desarrollo. El HTA imprimible (`docs/HTA-CONOCIMIENTO.typ` / `.pdf`) contiene únicamente títulos, subtareas y planes; esta ficha conserva el contexto que no debe ir dentro del HTA.

## Enfoque

El usuario parte de un paper base y de una pregunta de investigación. Su proceso es iterativo: buscar y explorar, evaluar, sintetizar y organizar lo aprendido para formular nuevas preguntas.

## UT-1 · Buscar papers

- **Objetivo:** encontrar y explorar papers relacionados con el paper base para ampliar el panorama de la investigación.
- **Punto de partida:** el usuario tiene un paper que le interesa y quiere investigar a partir de él. No se asume que ya conozca los papers relacionados ni los criterios de comparación.
- **Resultado observable:** un conjunto organizado de papers relacionados, con una razón visible para cada inclusión y una búsqueda refinada.
- **Fin de la tarea:** el usuario tiene papers suficientes y relevantes para evaluar y sintetizar.
- **Relación con la interfaz:** IT-1 · Encuadrar la investigación + IT-2 · Explorar papers relacionados.
- **Notas para desarrollo:**
  - el punto de entrada debe permitir indicar el paper base y formular la búsqueda en lenguaje natural;
  - la interfaz debe mostrar por qué cada candidato se relaciona con el paper base;
  - las acciones «más como este», «que lo contradigan» o «de otro método» deben reutilizar el prompt y el contexto de la búsqueda;
  - la selección debe distinguir entre candidato pertinente, dudoso y excluido.

## UT-2 · Evaluar papers

- **Objetivo:** establecer criterios de inclusión y exclusión, revisar la información inicial de los artículos candidatos y examinar su contenido y calidad metodológica para determinar cuáles son relevantes y adecuados para la investigación. Justificar las decisiones de inclusión, exclusión o revisión pendiente.
- **Resultado observable:** papers clasificados y justificados según los criterios de inclusión y exclusión.
- **Fin de la tarea:** el usuario tiene una selección final justificada de papers para sintetizar.
- **Relación con la interfaz:** IT-2 · Explorar papers relacionados + IT-3 · Contrastar y sintetizar papers.
- **Notas para desarrollo:**
  - los criterios de inclusión y exclusión deben ser visibles y editables;
  - cada decisión de selección debe quedar vinculada con el criterio que la justifica;
  - la IA puede sugerir criterios, pero el usuario debe poder aceptarlos, editarlos o reemplazarlos;
  - los casos dudosos deben quedar pendientes y recuperables, no desaparecer del proceso.

## UT-3 · Sintetizar papers

- **Objetivo:** comprender los estudios seleccionados, identificar sus problemas, objetivos, métodos y resultados, y extraer información relevante para contrastarlos. Reconocer coincidencias, diferencias, contradicciones y aspectos poco abordados, con el propósito de construir una síntesis que sustente el estado del arte.
- **Resultado observable:** una síntesis comprensible, con criterios visibles y fuentes verificables.
- **Fin de la tarea:** el usuario entiende en qué coinciden y difieren los papers y qué puede concluir con cautela.
- **Relación con la interfaz:** IT-3 · Contrastar y sintetizar papers.
- **Notas para desarrollo:**
  - las explicaciones deben ser progresivas: primero una idea breve y después evidencia, método, limitaciones o fuente;
  - la comparación debe mostrar criterios, coincidencias, diferencias, contradicciones y vacíos;
  - cada afirmación de la síntesis debe conservar su cita o fuente verificable;
  - la interfaz debe distinguir lo que afirma la evidencia de lo que es una inferencia o una duda.

## UT-4 · Organizar la información

- **Objetivo:** mantener ordenados los documentos, referencias bibliográficas y notas de investigación. Registrar los datos de cada publicación, vincular las anotaciones con sus fuentes, documentar las estrategias de búsqueda y las decisiones de selección, y conservar la información necesaria para retomar y verificar el análisis.
- **Resultado observable:** una colección ordenada de papers, referencias, notas y decisiones de investigación.
- **Fin de la tarea:** el usuario puede retomar, verificar y continuar su investigación.
- **Relación con la interfaz:** IT-4 · Conservar el proceso.
- **Notas para desarrollo:**
  - los papers guardados deben conservar una nota de relevancia;
  - el proceso debe registrar criterios, hallazgos y dudas abiertas;
  - la bitácora debe permitir volver al paper, a la comparación o a la fuente original;
  - el siguiente prompt debe construirse a partir de los vacíos identificados y quedar disponible para iniciar otra ronda.

## Correspondencia entre tareas de usuario y de interfaz

| Tarea de usuario | Tarea de interfaz | Resultado compartido |
|---|---|---|
| UT-1 · Buscar papers | IT-1 · Encuadrar la investigación + IT-2 · Explorar papers relacionados | Búsqueda formulada, papers relacionados explorados y candidatos seleccionados con razones visibles. |
| UT-2 · Evaluar papers | IT-2 · Explorar papers relacionados + IT-3 · Contrastar y sintetizar papers | Criterios de inclusión, calidad y selección aplicados y justificados. |
| UT-3 · Sintetizar papers | IT-3 · Contrastar y sintetizar papers | Síntesis verificable con criterios, coincidencias, diferencias y citas. |
| UT-4 · Organizar la información | IT-4 · Conservar el proceso | Papers, notas, decisiones y siguiente pregunta organizados y recuperables. |
