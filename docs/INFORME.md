# Wayfinder

**Informe de Usuarios, Tareas, Needfinding e Interfaces**

**Alumnos:**
- Roque Sosa Owen Haziel
- Cañapataña Vargas Alex Enrique
- Espinoza Barrios David Alejandro
- Cari Almiron Jose Rodrigo
- Lopez Zegarra Ivan Alexander

Universidad Nacional de San Agustín — 2026
Interacción Humano-Computador

---

## Índice

1. [Análisis de los Usuarios](#1-análisis-de-los-usuarios)
   1. [Análisis de Usuarios Objetivo](#11-análisis-de-usuarios-objetivo)
   2. [Características de Usuarios Objetivo](#12-características-de-usuarios-objetivo)
   3. [Tipos de Usuarios](#13-tipos-de-usuarios)
2. [Análisis de Tareas](#2-análisis-de-tareas)
   1. [Análisis de tareas sin uso de IA generativa](#21-análisis-de-tareas-sin-uso-de-ia-generativa)
      - [Descripción del ambiente de las tareas](#211-descripción-del-ambiente-de-las-tareas)
      - [Descripción de las tareas más importantes ejecutadas por el usuario](#212-descripción-de-las-tareas-más-importantes-ejecutadas-por-el-usuario)
      - [Análisis jerárquico de las tareas](#213-análisis-jerárquico-de-las-tareas)
   2. [Rediseñando la experiencia del usuario en la realización de las tareas (con IA Generativa)](#22-rediseñando-la-experiencia-del-usuario-en-la-realización-de-las-tareas-con-ia-generativa)
      - [Experiencia](#221-experiencia)
      - [Observaciones & Entrevistas](#222-observaciones--entrevistas)
      - [Preguntas para la entrevista](#223-preguntas-para-la-entrevista)
      - [Momentos interesantes](#224-momentos-interesantes)
      - [Necesidades](#225-necesidades)
      - [Insights](#226-insights)
3. [Anexos](#3-anexos)
   1. [Lecturas Individuales](#31-lecturas-individuales)

---

## 1 Análisis de los Usuarios

> **Usuarios Objetivo:** Estudiantes universitarios de pregrado que necesitan analizar y comprender papers para sustentar sus proyectos de investigación.

### 1.1 Análisis de Usuarios Objetivo

1. **Tesistas de pregrado:** Seleccionan, comparan y comprenden papers para construir el estado del arte de su tesis y poder explicarlo ante su asesor. Requieren más alcance y rigurosidad que en otros trabajos de la universidad.
2. **Estudiantes de pregrado en cursos con trabajo de investigación (TIF, monografías):** revisan y comprenden unas pocas fuentes para aprender sobre un tema y entregar un informe del curso.

### 1.2 Características de Usuarios Objetivo

| Característica | Tesistas | Cursos con investigación |
| --- | --- | --- |
| **Edad, cultura e idioma** | ~20–23 años. Hispanohablantes de universidades peruanas. Inglés A2–B2 con traductor; les cuesta la jerga técnica. | ~17–20 años. Hispanohablantes de universidades peruanas. Inglés A2–B2 con traductor; les cuesta la jerga técnica. |
| **Educación** | Últimos ciclos (PFC I–III) de ingeniería, computación o ciencias. Conocen APA/IEEE en general. | Cualquier ciclo. Formación básica en investigación. |
| **Conocimientos específicos** | Dominan los fundamentos de su carrera, no la jerga del subcampo. Casi no usan booleanos ni filtros avanzados. | Dominan los fundamentos de su carrera, no la jerga del subcampo. Casi no usan booleanos ni filtros avanzados. |
| **Limitaciones físicas y mentales** | Ninguna específica; fatiga visual por lectura prolongada en pantalla. | Ninguna específica; fatiga visual por lectura prolongada en pantalla. |
| **Experiencia con la tecnología** | Alfabetismo alto: usan Google y chatbots de IA a diario. Poca experiencia con bases académicas (Scopus, IEEE Xplore, Semantic Scholar). | Alfabetismo alto: usan Google y chatbots de IA a diario. Poca experiencia con bases académicas (Scopus, IEEE Xplore, Semantic Scholar). |
| **Motivación y actitud** | Terminar la tesis a tiempo; temen que el jurado note un paper clave ausente. Inseguridad al empezar, frustración tras 2–3 búsquedas fallidas, alivio al hallar una fuente clave. Estrés en semanas de entrega. | Cumplir la entrega; su interés depende del tema. Inseguridad al empezar, frustración tras 2–3 búsquedas fallidas, alivio al hallar una fuente clave. Estrés en semanas de entrega. |
| **Experiencia en el dominio del conocimiento** | Primera investigación larga (varios semestres); responsables del estado del arte, metodología y redacción. Algunos trabajan o hacen prácticas. | Trabajos cortos (semanas) con pocas fuentes. Poca experiencia revisando literatura. |
| **Ambiente de trabajo y contexto social** | Casa, laboratorio o biblioteca, con laptop. Sin acceso a revistas de pago. Trabajan de noche o fines de semana. Alternan el buscador, PDFs, gestor de referencias y chatbots. | Casa, laboratorio o biblioteca, con laptop. Sin acceso a revistas de pago. Trabajan de noche o fines de semana. Alternan el buscador, PDFs, gestor de referencias y chatbots. |
| **Relaciones y patrones de comunicación** | Asesor (reuniones periódicas, a veces poco disponible) y jurado al final. Comparten fuentes por WhatsApp/Correo electrónico. | Docente del curso y compañeros de grupo. Coordinan avances por WhatsApp. |

### 1.3 Tipos de Usuarios

**Por rol:** Estudiantes de pregrado, en dos situaciones: tesistas y estudiantes de cursos con trabajo de investigación. No se consideran roles de docentes (asesores y jurados).

**Por tipo de importancia:**

| Tipo | Grupo | Por qué |
| --- | --- | --- |
| **Primario** | Tesistas de pregrado | Seleccionan, comparan y comprenden papers durante semanas o meses para construir el estado del arte de su tesis. Es el grupo para el que se diseña la interfaz. |
| **Secundario** | Estudiantes de pregrado en cursos con trabajo de investigación | Revisan y comprenden pocas fuentes de forma ocasional para un informe del curso. Sus tareas son una versión más corta de las del primario. |
| **Negativo** | Quien quiere que la IA escriba el estado del arte sin leer las fuentes | La interfaz apoya la comprensión y no sustituye la lectura, así que no se diseña para este uso. |

---

## 2 Análisis de Tareas

### 2.1 Análisis de tareas sin uso de IA generativa

#### 2.1.1 Descripción del ambiente de las tareas

**Ambiente físico**

- Casa, biblioteca o laboratorio, con laptop personal e internet variable.
- Acceso limitado o nulo a revistas de pago; dependen de acceso abierto, repositorios institucionales o préstamos informales.
- Trabajan de noche o en fines de semana, en bloques cortos interrumpidos por otras responsabilidades (prácticas, trabajo, otros cursos).
- Materiales: PDFs, apuntes, carpetas y documentos de texto.

**Ambiente social**

- En el caso de tesistas, su asesor valida el enfoque, los términos y las fuentes clave en su búsqueda, y su aprobación condiciona el avance. Se reúne periódicamente y a veces está poco disponible. Los compañeros son un apoyo informal.
- El jurado evalúa al final; no interviene durante la búsqueda, pero define la calidad esperada.
- En el caso de alumnos que realizan trabajos de investigación en cursos, generalmente el docente solamente califica avances y evaluación final; los compañeros de grupo se reparten el trabajo.
- Las fuentes y dudas del trabajo se comparten entre compañeros por WhatsApp.
- Cada persona generalmente trabaja por separado, en distintos lugares, y se coordinan a distancia o en reuniones puntuales.
- En ambos está presente la cultura académica, como normas APA/IEEE para citas y referencias; se espera un estado del arte propio y trazable.

**Ambiente organizacional**

- En el caso de tesistas, poseen cronograma y entregas parciales. Por otra parte, alumnos que realizan investigación en cursos tienen plazos y pautas del curso en cuestión.
- El acceso a bases académicas es limitado o desigual; la biblioteca se consulta rara vez; el asesor es el soporte principal, con disponibilidad variable.
- Reglamento de integridad académica de la universidad.

#### 2.1.2 Descripción de las tareas más importantes ejecutadas por el usuario

- **Definir términos de búsqueda:** Traducir el tema, ya delimitado con el asesor o docente, a los términos con que se nombra en la literatura académica, descomponiéndolo en conceptos, buscando sus equivalentes en inglés y validándolos antes de buscar.
- **Buscar y obtener papers:** Elegir dónde buscar, ejecutar la consulta con esos términos y recorrer los resultados para reunir papers candidatos y conseguir su texto completo.
- **Evaluar y seleccionar papers:** Revisar la información básica de cada candidato y juzgar su relevancia y calidad para decidir cuáles incluir, cuáles dejar en duda y cuáles descartar, hasta quedarse con un conjunto manejable.
- **Leer y comprender papers:** Leer cada paper seleccionado, primero de forma general y luego a fondo, para extraer su problema, método y hallazgos y poder explicarlo con sus propias palabras.
- **Comparar y sintetizar papers:** Contrastar los papers según criterios como método, datos y resultados para identificar coincidencias, diferencias y vacíos, y construir la tabla comparativa del estado del arte (tesistas) o entender mejor el tema (cursos).
- **Registrar y organizar la información:** Guardar de forma ordenada las referencias, los papers, las notas y la estrategia de búsqueda, para poder citar y retomar el trabajo en cualquier momento.

#### 2.1.3 Análisis jerárquico de las tareas

**Definir términos de búsqueda**

*Objetivo:* Traducir el tema a los términos con que se nombra en la literatura académica.

*Precondiciones*
- Tema delimitado y aprobado.
- Conocimiento general del tema.
- Inglés básico.

*Subtareas*
- 0. Definir términos de búsqueda:
- 1. Identificar los conceptos del tema
  - 1.1 Descomponer el tema en conceptos
  - 1.2 Anotar sinónimos en español
- 2. Traducir a la jerga académica
  - 2.1 Buscar el equivalente en inglés
  - 2.2 Verificar el significado de cada término
- 3. Combinar los términos
  - 3.1 Agrupar sinónimos por concepto
  - 3.2 Unir los conceptos en una consulta
- 4. Validar los términos
  - 4.1 Contrastarlos con textos del área
  - 4.2 Consultar con el asesor o compañeros

*Excepciones:* Cuando no encuentra el equivalente en inglés de un término, recurre a la traducción literal o a una paráfrasis, y si los términos resultan demasiado amplios o demasiado específicos, ajusta los conceptos y sus sinónimos. Si además no sabe cómo combinarlos, pide ayuda al asesor o a sus compañeros.

**Buscar y obtener papers**

*Objetivo:* Reunir una lista de papers candidatos y conseguir su texto completo.

*Precondiciones*
- Términos de búsqueda definidos.
- Acceso a internet.
- Conocer al menos una fuente académica.

*Subtareas*
- 0. Buscar y obtener papers:
- 1. Elegir dónde buscar
  - 1.1 Decidir qué fuentes académicas usar
  - 1.2 Verificar si hay acceso gratuito
- 2. Ejecutar la búsqueda
  - 2.1 Ingresar los términos
  - 2.2 Acotar por año, tipo o idioma
- 3. Recorrer los resultados
  - 3.1 Leer títulos y resúmenes
  - 3.2 Reunir los candidatos
- 4. Obtener el texto completo
  - 4.1 Descargar el paper si es de acceso abierto
  - 4.2 Buscar una copia alternativa o solicitarla

*Excepciones:* Si no consigue acceso a un paper, busca una copia en un repositorio, con el autor o con un compañero, o bien lo descarta. Cuando obtiene demasiados resultados acota la búsqueda, mientras que si son muy pocos la amplía, y si los resultados no son relevantes, regresa a definir sus términos de búsqueda.

*Frecuencia y restricciones:* Se repite varias veces por semana, sobre todo cerca de las entregas, y se ve limitada por la falta de acceso a revistas de pago.

**Evaluar y seleccionar papers**

*Objetivo:* Decidir qué papers merecen leerse y cuáles descartar, hasta quedarse con un conjunto manejable.

*Precondiciones*
- Lista de papers candidatos.
- Un criterio mínimo de relevancia y calidad, aunque sea intuitivo.

*Subtareas*
- 0. Evaluar y seleccionar papers:
- 1. Revisar la información básica
  - 1.1 Leer título y resumen
  - 1.2 Ver año, autores y publicación
- 2. Juzgar la relevancia
  - 2.1 Verificar si responde a su tema o pregunta
  - 2.2 Verificar si es reciente y del área
- 3. Juzgar la calidad
  - 3.1 Ver el tipo de publicación y su prestigio
  - 3.2 Ver cuántas veces ha sido citado
- 4. Decidir
  - 4.1 Marcar como incluir, dudoso o descartar
  - 4.2 Anotar el motivo

*Excepciones:* Cuando no puede decidir a partir del resumen, revisa la introducción y las conclusiones, y si aun así no entiende el contenido o no tiene criterios claros, pide ayuda o consulta al asesor. El mayor riesgo es descartar por error un paper clave y tener que reincorporarlo más tarde.

**Leer y comprender papers**

*Objetivo:* Entender de qué trata cada paper seleccionado y poder explicarlo con sus propias palabras.

*Precondiciones*
- Papers seleccionados con texto completo.
- Tiempo para leer.
- Inglés básico.

*Subtareas*
- 0. Leer y comprender papers:
- 1. Hacer una lectura inicial
  - 1.1 Leer resumen, introducción y conclusiones
  - 1.2 Decidir si vale la pena leerlo completo
- 2. Leer a fondo
  - 2.1 Leer método y resultados
  - 2.2 Identificar los conceptos clave
  - 2.3 Resolver la jerga y los términos desconocidos
- 3. Extraer lo esencial
  - 3.1 Anotar problema, método y hallazgos
  - 3.2 Anotar qué aporta a su tema
- 4. Verificar la comprensión
  - 4.1 Explicar el paper con sus palabras
  - 4.2 Anotar las dudas pendientes

*Excepciones:* Ante jerga desconocida busca el significado o pregunta, y cuando el paper es muy denso prioriza ciertas secciones. Si no entiende el método, consulta al asesor o a un compañero, y si falta tiempo se concentra en los papers más importantes.

*Frecuencia y restricciones:* Se realiza a diario o cada semana durante el estado del arte, pero compite con otros cursos y prácticas, y el inglés y la fatiga visual vuelven lenta la lectura.

**Comparar y sintetizar papers**

*Objetivo:* Contrastar los papers entre sí para construir la tabla comparativa del estado del arte (tesistas) o entender mejor el tema (cursos).

*Precondiciones*
- Varios papers leídos y comprendidos.
- Criterios de comparación posibles (problema, método, datos, métricas, resultados).

*Subtareas*
- 0. Comparar y sintetizar papers:
- 1. Definir qué comparar
  - 1.1 Elegir los criterios de comparación
  - 1.2 Elegir los papers que se compararán
- 2. Extraer los datos de cada paper
  - 2.1 Ubicar cada criterio en el paper
  - 2.2 Anotarlo en la tabla comparativa
- 3. Contrastar los papers
  - 3.1 Identificar coincidencias
  - 3.2 Identificar diferencias y contradicciones
  - 3.3 Identificar vacíos
- 4. Redactar la síntesis
  - 4.1 Agrupar los papers por tema o enfoque
  - 4.2 Explicar cómo se relacionan con su trabajo

*Excepciones:* Si los papers no reportan lo mismo, compara solo lo que es comparable, y si al contrastarlos descubre que falta un paper clave, regresa a buscar papers. Cuando no logra reconocer los vacíos por sí mismo, lo consulta con el asesor.

**Registrar y organizar la información**

*Objetivo:* Mantener un registro ordenado de referencias, notas y de cómo se buscó, para citar y retomar el trabajo.

*Precondiciones*
- Papers seleccionados o leídos.
- Normas de citación (APA/IEEE).
- Un lugar donde guardar.

*Subtareas*
- 0. Registrar y organizar la información:
- 1. Guardar la referencia
  - 1.1 Copiar los datos del paper (autores, año, título, DOI)
  - 1.2 Verificar el formato de cita
- 2. Guardar el paper
  - 2.1 Nombrarlo de forma consistente
  - 2.2 Ubicarlo en la carpeta de su tema
- 3. Registrar las notas
  - 3.1 Anotar notas de lectura y citas textuales
  - 3.2 Anotar comentarios propios
- 4. Registrar la búsqueda
  - 4.1 Anotar términos y fuentes usados
  - 4.2 Anotar qué papers se descartaron y por qué
- 5. Organizar
  - 5.1 Etiquetar por tema o subtema
  - 5.2 Ordenar por relevancia

*Excepciones:* Cuando olvida de dónde sacó un paper tiene que buscarlo de nuevo, y si los datos de la referencia están incompletos los completa en otra fuente o revisa la norma de citación cuando el formato es incorrecto. Si no registra a medida que avanza, termina acumulando archivos sin orden.

*Frecuencia y restricciones:* Se hace de forma continua a medida que avanza la lectura y cobra más peso al redactar, cuando hay que citar, por lo que queda sujeta al cronograma de escritura.

### 2.2 Rediseñando la experiencia del usuario en la realización de las tareas (con IA Generativa)

#### 2.2.1 Experiencia

> **Usuarios Objetivo:** Estudiantes universitarios de pregrado que necesitan analizar y comprender papers para sustentar sus proyectos de investigación.

> **Experiencia:** Cómo buscan, exploran, comprenden y contrastan papers para sus proyectos de investigación con apoyo de IA generativa.

#### 2.2.2 Observaciones & Entrevistas

Se entrevistó a cinco estudiantes de distintos años (1.º a 5.º) para contrastar cómo buscan y comprenden papers, con y sin apoyo de IA.

**A. Mathías Cárdenas Caso (estudiante de 1.º año)**
- Entrevistador: Alex Cañapataña Vargas
- Motivo de selección: Un usuario novato que usa la IA como principal motor de búsqueda para dudas con enfoque académico, prefiere su inmediatez frente a las bases de datos y no verifica las fuentes por su cuenta.

**B. Jhonatan Bilbao Uscca Giraldo (estudiante de 5.º año)**
- Entrevistador: Owen Haziel Roque Sosa
- Motivo de selección: Un usuario avanzado, tesista; que combinó la búsqueda en bases de datos científicas con la herramienta Antigravity, lo que permitió contrastar ambos recursos. Se encuentra en las etapas finales de su tesis.

**C. Fernando Llosa Manchego (estudiante de 3.º año)**
- Entrevistador: David Espinoza Barrios
- Motivo de selección: Un usuario que usa la IA para buscar papers y aplica criterios propios para evaluar su relevancia.

**D. Daniel Quiñones (estudiante de 5.º año)**
- Entrevistador: Iván Alexander López Zegarra
- Motivo de selección: Se encuentra desarrollando su tesis de pregrado, usa ocasionalmente herramientas de IA generativa y le importa mucho la credibilidad y fiabilidad de sus fuentes.

**E. Jesús Salvador Quinteros Condori (estudiante de 4.º año)**
- Entrevistador: José Rodrigo Cari Almiron
- Motivo de selección: Desarrolló una investigación sobre World Models y usó ChatGPT para comprender, relacionar y organizar papers, que es la tarea central del proyecto.

#### 2.2.3 Preguntas para la entrevista

Durante la entrevista, el participante trabaja en su propio proyecto de investigación usando una herramienta de IA generativa (ChatGPT u otra). Si no suele usarla, se le pide que la pruebe; no se le indica qué tarea hacer. Las preguntas de la sección «Durante y después del uso de la IA» se hacen cuando ocurre algo, o al terminar, y no en orden.

**Antes de empezar**

1. ¿Cómo te sientes buscando información académica?
2. ¿Cómo buscabas fuentes antes de usar la IA?
3. ¿Qué criterios usas para determinar si una fuente es confiable o sirve para tu trabajo?
4. ¿Cuándo determinas que ya tienes suficientes fuentes?
5. ¿Prefieres hacer la búsqueda manualmente o delegarla a la IA? ¿Por qué?

**Durante y después del uso de la IA**

6. ¿En qué momento te sentiste más seguro y en cuál más perdido?
7. ¿Cómo decides si confías en lo que te dice la IA?
8. ¿Descubriste algo que no sabías que la IA podía hacer o algo que te hizo desconfiar?
9. Si tuvieras que cambiar la interfaz de la IA, ¿qué le cambiarías y por qué?

#### 2.2.4 Momentos interesantes

**Participante A (entrevistador: Alex)**

- **Confianza ciega:** Mathías preguntó a la IA si una fuente era confiable; la IA respondió que tenía «100 años de estudios» y él comentó «terminé confiándole», sin verificar la fuente por su cuenta. Esto evidencia una dependencia total y el riesgo de las alucinaciones.
- **El dolor del scroll:** Para verificar algo que la IA le había dicho 10 mensajes atrás, Mathías tuvo que subir por la conversación, leer y volver a preguntar. Comentó: «Todo ese proceso toma bastante tiempo. Incluso te desconcentra un poco».

**Participante B (entrevistador: Owen)**

- **De la tabla comparativa al resumen individual:** Jhonatan mostró cómo procesa los artículos de la carpeta de su tesis con la IA para organizarlos en una tabla (artículo, autor, revista, año, técnicas, propuesta y base de datos), para decidir cuáles son relevantes para su trabajo. Después, para comprender mejor el contexto de cada artículo, pidió resúmenes individuales más sencillos, y reconoció que para obtener resultados precisos debe escribir instrucciones específicas, con límite de palabras y formato.

*Figura 1: Tabla de clasificación de artículos generada en Antigravity.*

*Figura 2: Según Jhonatan, resúmenes más detallados requieren instrucciones más precisas.*

**Participante C (entrevistador: David)**

- **Criterios repetidos:** Al revisar distintos papers, Fernando seguía el mismo orden: verificaba el título, leía el abstract y solo consultaba la introducción cuando necesitaba más información. Antes de cada consulta a la IA escribía primero un contexto: «Siempre pongo primero contexto para los prompts de la IA» y explicó que lo más complicado era redactar un contexto preciso para evitar respuestas equivocadas.

**Participante D (entrevistador: Iván)**

- Daniel añadió papers nuevos de forma manual, sin limitarse a lo que sugería la IA, y pidió poder ver con claridad la calidad de las revistas o conferencias de cada fuente.

**Participante E (entrevistador: José Rodrigo)**

- **Hilo principal y chats auxiliares:** Jesús trabajaba con una conversación principal y unos cuatro chats auxiliares para resolver dudas sin interrumpir su investigación, y regresaba a mensajes anteriores para comprobar citas, estructura y coherencia. Propuso dividir la conversación en ramificaciones temporales, similares a Git, para resolver dudas y volver al hilo principal.
- **Conectar papers:** Durante la demostración, Jesús destacó que los diagramas de flujo y las explicaciones organizadas le permitían comprender mejor los conceptos de un paper, pero le resultaba complicado conectar papers que abordaban un mismo tema desde enfoques distintos, como propuestas e implementaciones.

#### 2.2.5 Necesidades

1. Necesitan poder ubicar y retomar lo que ya revisó sin recorrer una conversación larga (scroll infinito). **Evidencia: A, E.**
2. Necesitan poder comprobar la calidad y confiabilidad de una fuente sin salir de lo que está haciendo. **Evidencia: A, D.**
3. Necesitan poder aplicar los mismos criterios de análisis a diferentes papers sin repetirlos cada vez. **Evidencia: B, C.**
4. Necesitan saber en qué medida puede confiar en lo que le dice la IA. **Evidencia: A.**
5. Necesitan poder resolver dudas puntuales sin perder la continuidad de su investigación principal. **Evidencia: B, E.**
6. Necesitan poder identificar y comprender cómo se relacionan los conceptos y aportes de diferentes papers para construir una visión general de su investigación. **Evidencia: B, E.**

#### 2.2.6 Insights

- **El usuario confía más en la IA cuando esta respalda sus respuestas con explicaciones o validaciones** que cuando debe ir a Google Scholar a comprobarlas. Importa porque, si verificar cuesta esfuerzo, el usuario termina confiando sin comprobar; la validación debe estar al alcance de lo que ya está haciendo. *(Entrevistado A.)*
- **El usuario sigue criterios similares al analizar distintos papers.** Esto permite identificar procedimientos que podrían conservarse y reutilizarse, y evita que repita el mismo contexto y los mismos pasos con cada paper. *(Entrevistado C.)*
- **El usuario desarrolla sus conclusiones de manera progresiva a medida que revisa nuevos papers.** Incorporar nueva evidencia puede entrar en conflicto con sus análisis anteriores y dificultar la trazabilidad de sus fuentes; importa porque sin saber qué fuente sustenta cada conclusión no puede revisarlas ni corregirlas. *(Entrevistado D.)*
- **El usuario separa sus dudas del trabajo principal y divide tareas extensas en varios chats.** Lo hace para mantener organizado el contexto, y valora que los chats se etiqueten automáticamente para ubicarlos. Esto muestra la necesidad de explorar temas secundarios sin fragmentar por completo la investigación. *(Entrevistados B y E.)*

---

## 3 Anexos

**Diapositivas: Rediseñando la experiencia de analizar y comprender papers con IA generativa**

| Enlace | Recurso |
| --- | --- |
| Enlace a las Entrevistas | 📄 Diapositivas - Needfinding |
| Enlace a las Entrevistas | 📹 Evidencias de Entrevistas |

### 3.1 Lecturas Individuales

*(Sección sin contenido en el PDF.)*
