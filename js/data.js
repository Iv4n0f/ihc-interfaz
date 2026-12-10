/* Datos de ejemplo (ficticios) para el prototipo de Exploración por ramas.
   Los papers, autores, revistas y DOI son inventados para la demostración. */
window.TI = window.TI || {};

TI.QUESTION = '¿Cómo afecta el uso de la IA en el pensamiento crítico de estudiantes universitarios?';
TI.SEARCH = { source: 'Semantic Scholar', query: 'generative AI critical thinking university students' };
TI.LIMITS = { maxCategories: 8, maxOptions: 5, maxCustom: 3 };
TI.SEED_ID = 'zhang';

/* Tipos de categoría fijos que la IA puede generar a partir del paper de partida. */
TI.BASE_CATEGORIES = [
  { id: 'diseno', name: 'Diseño del estudio', icon: 'layers', options: ['Encuesta', 'Experimento', 'Longitudinal', 'Revisión sistemática', 'Cualitativo'] },
  { id: 'poblacion', name: 'Población', icon: 'users', options: ['Universitarios', 'Secundaria', 'Docentes'] },
  { id: 'herramienta', name: 'Herramienta de IA', icon: 'tool', options: ['ChatGPT', 'Tutor IA', 'Copilot', 'Varias'] },
  { id: 'medida', name: 'Cómo lo miden', icon: 'bar', options: ['Cuestionario', 'Prueba de habilidades', 'Ensayos', 'Entrevistas'] },
  { id: 'contexto', name: 'Contexto', icon: 'globe', options: ['Asia', 'EE.UU.', 'Europa', 'Latinoamérica'] }
];

/* Categorías que la IA sugiere al pulsar "Añadir categoría" (salen de los papers ya leídos). */
TI.SUGGESTED_CATEGORIES = [
  { id: 'duracion', name: 'Duración del uso', icon: 'clock', options: ['Una sesión', 'Un semestre', 'Un año o más'] },
  { id: 'area', name: 'Área de estudio', icon: 'book', options: ['Ingeniería', 'Humanidades', 'Salud', 'Educación'] },
  { id: 'tarea', name: 'Tipo de tarea', icon: 'pen', options: ['Escritura', 'Resolución de problemas', 'Programación'] }
];

TI.INSTRUMENTS = {
  'Cuestionario (CTDI)': 'Cuestionario donde el estudiante indica qué tan dispuesto está a pensar de forma crítica. Mide actitud, no habilidad.',
  'Cuestionario': 'Preguntas que el propio estudiante responde sobre sí mismo. Mide percepción, no habilidad.',
  'Prueba de habilidades (CCTST)': 'Prueba con preguntas que miden habilidades: analizar, inferir y evaluar argumentos.',
  'Rúbrica de ensayos': 'Tabla de criterios para puntuar ensayos escritos por los estudiantes.',
  'Entrevistas': 'Conversaciones abiertas; se analizan los temas que se repiten.',
  'Varios instrumentos': 'Cada estudio revisado usó su propio instrumento.'
};

TI.DESIGN_TERMS = {
  'Encuesta': ['Correlación', 'Dos cosas cambian juntas. No prueba que una cause la otra.'],
  'Experimento': ['Grupo control', 'Grupo que no usa la IA; sirve para comparar.'],
  'Longitudinal': ['Estudio longitudinal', 'Mide a las mismas personas varias veces a lo largo del tiempo.'],
  'Revisión sistemática': ['Revisión sistemática', 'Reúne y compara todos los estudios de un tema con reglas fijas.'],
  'Cualitativo': ['Análisis temático', 'Agrupa lo que dicen los participantes en temas que se repiten.']
};

TI.papers = [
  {
    id: 'zhang', short: 'Zhang 2023', authors: 'Zhang, L., Wang, H. y Chen, Y.', etal: 'Zhang et al.', year: 2023, citas: 120,
    title: 'Mayor dependencia de la IA en tareas académicas', n: 1200, pais: 'China',
    attrs: { diseno: 'Encuesta', poblacion: 'Universitarios', herramienta: 'ChatGPT', medida: 'Cuestionario', contexto: 'Asia', duracion: 'Un semestre', area: 'Educación', tarea: 'Escritura' },
    instrument: 'Cuestionario (CTDI)', analysis: 'Regresión', dir: 'neg', finding: '↓ con uso frecuente',
    findingLong: 'quienes usan ChatGPT a diario puntúan menos en disposición al pensamiento crítico que quienes lo usan poco',
    quote: 'El uso diario de ChatGPT se asoció con menor disposición al pensamiento crítico (β = −0,21; p < 0,01).',
    chart: { kind: 'bar', title: 'Puntaje CTDI según frecuencia de uso', unit: 'pts', labels: ['Poco', 'A veces', 'A diario'], series: [{ name: 'CTDI', values: [312, 298, 281] }] },
    concepts: ['Dependencia de la IA', 'Disposición crítica', 'Frecuencia de uso', 'Autoeficacia'],
    limitPaper: 'Los autores advierten que la frecuencia de uso es autoinformada.', stat: ['p < 0,01', 'Es poco probable que el resultado se deba al azar.'],
    pages: '45–61', vol: '12(3)'
  },
  {
    id: 'smith', short: 'Smith 2024', authors: 'Smith, J. y Patel, R.', etal: 'Smith et al.', year: 2024, citas: 41,
    title: 'Mejora en la resolución de problemas con IA guiada', n: 80, pais: 'EE.UU.',
    attrs: { diseno: 'Experimento', poblacion: 'Universitarios', herramienta: 'Tutor IA', medida: 'Prueba de habilidades', contexto: 'EE.UU.', duracion: 'Una sesión', area: 'Ingeniería', tarea: 'Resolución de problemas' },
    instrument: 'Prueba de habilidades (CCTST)', analysis: 'ANOVA', dir: 'pos', finding: '↑ con uso guiado',
    findingLong: 'el grupo que usó un tutor de IA con preguntas guiadas mejoró más en la prueba de habilidades que el grupo control',
    quote: 'El grupo con tutor guiado mejoró 3,8 puntos en el CCTST frente a 1,2 del grupo control (d = 0,62).',
    chart: { kind: 'bar', title: 'Mejora en CCTST (después − antes)', unit: 'pts', labels: ['Control', 'Tutor IA guiado'], series: [{ name: 'Mejora', values: [1.2, 3.8] }] },
    concepts: ['Andamiaje', 'Preguntas socráticas', 'Uso guiado', 'Transferencia'],
    limitPaper: 'Los autores reconocen que la muestra proviene de una sola universidad.', stat: ['d = 0,62', 'Tamaño del efecto mediano: la diferencia es notable en la práctica.'],
    pages: '102–118', vol: '8(2)'
  },
  {
    id: 'kim', short: 'Kim 2024', authors: 'Kim, S. y Park, J.', etal: 'Kim et al.', year: 2024, citas: 18,
    title: 'Tutores de IA y argumentación escrita', n: 120, pais: 'Corea del Sur',
    attrs: { diseno: 'Experimento', poblacion: 'Universitarios', herramienta: 'Tutor IA', medida: 'Ensayos', contexto: 'Asia', duracion: 'Un semestre', area: 'Humanidades', tarea: 'Escritura' },
    instrument: 'Rúbrica de ensayos', analysis: 'Prueba t', dir: 'pos', finding: '↑ calidad de argumentos',
    findingLong: 'los ensayos del grupo con tutor de IA tuvieron argumentos mejor justificados',
    quote: 'La calidad de la argumentación subió de 2,9 a 3,6 en la rúbrica de 5 puntos (p = 0,003).',
    chart: { kind: 'bar', title: 'Calidad de argumentación (rúbrica 1–5)', unit: '', labels: ['Control', 'Tutor IA'], series: [{ name: 'Rúbrica', values: [2.9, 3.6] }] },
    concepts: ['Argumentación', 'Retroalimentación', 'Escritura académica'],
    limitPaper: 'La rúbrica fue aplicada por los mismos docentes del curso.', stat: ['p = 0,003', 'Es muy poco probable que el resultado se deba al azar.'],
    pages: '210–226', vol: '15(1)'
  },
  {
    id: 'ortega', short: 'Ortega 2025', authors: 'Ortega, M., Ruiz, A. y Díaz, P.', etal: 'Ortega et al.', year: 2025, citas: 6,
    title: 'ChatGPT en cursos de escritura', n: 64, pais: 'México',
    attrs: { diseno: 'Experimento', poblacion: 'Universitarios', herramienta: 'ChatGPT', medida: 'Ensayos', contexto: 'Latinoamérica', duracion: 'Un semestre', area: 'Humanidades', tarea: 'Escritura' },
    instrument: 'Rúbrica de ensayos', analysis: 'Prueba t', dir: 'mixto', finding: 'Mixto: mejora la forma, no el análisis',
    findingLong: 'la calidad de los ensayos mejoró en forma, pero no en la profundidad del análisis',
    quote: 'Los ensayos con apoyo de ChatGPT mejoraron en redacción, pero no en análisis crítico (p = 0,41).',
    chart: { kind: 'bar', title: 'Puntaje de ensayos (rúbrica 1–5)', unit: '', labels: ['Forma', 'Profundidad'], series: [{ name: 'Control', values: [3.1, 2.8] }, { name: 'ChatGPT', values: [3.8, 2.9] }] },
    concepts: ['Escritura asistida', 'Profundidad de análisis', 'Retroalimentación'],
    limitPaper: 'Un solo semestre y un solo curso.', stat: ['p = 0,41', 'La diferencia en análisis podría deberse al azar.'],
    pages: '33–49', vol: '4(1)'
  },
  {
    id: 'lee', short: 'Lee 2022', authors: 'Lee, H., Choi, M. y Yoon, K.', etal: 'Lee et al.', year: 2022, citas: 63,
    title: 'Uso de asistentes de IA durante 3 semestres', n: 310, pais: 'Corea del Sur',
    attrs: { diseno: 'Longitudinal', poblacion: 'Universitarios', herramienta: 'Varias', medida: 'Ensayos', contexto: 'Asia', duracion: 'Un año o más', area: 'Educación', tarea: 'Escritura' },
    instrument: 'Rúbrica de ensayos', analysis: 'Modelos mixtos', dir: 'mixto', finding: 'Mixto: depende del curso',
    findingLong: 'el efecto cambió según el curso: subió en cursos con guía docente y bajó en cursos sin guía',
    quote: 'En cursos con guía docente el puntaje subió en los tres semestres; sin guía, bajó levemente.',
    chart: { kind: 'line', title: 'Puntaje de ensayos por semestre', unit: '', labels: ['Sem. 1', 'Sem. 2', 'Sem. 3'], series: [{ name: 'Con guía', values: [3.0, 3.3, 3.6] }, { name: 'Sin guía', values: [3.0, 2.9, 2.7] }] },
    concepts: ['Guía docente', 'Uso sostenido', 'Escritura académica', 'Autorregulación'],
    limitPaper: 'Una cuarta parte de los participantes abandonó antes del tercer semestre.', stat: ['Modelos mixtos', 'Análisis que sigue a cada persona en el tiempo.'],
    pages: '88–104', vol: '10(4)'
  },
  {
    id: 'park', short: 'Park 2024', authors: 'Park, D. y Lim, S.', etal: 'Park et al.', year: 2024, citas: 9,
    title: 'Seguimiento de 2 años en ingeniería', n: 150, pais: 'Corea del Sur',
    attrs: { diseno: 'Longitudinal', poblacion: 'Universitarios', herramienta: 'Copilot', medida: 'Prueba de habilidades', contexto: 'Asia', duracion: 'Un año o más', area: 'Ingeniería', tarea: 'Programación' },
    instrument: 'Prueba de habilidades (CCTST)', analysis: 'Modelos mixtos', dir: 'neg', finding: '↓ leve tras 2 años',
    findingLong: 'quienes más usaron Copilot bajaron levemente en la prueba de habilidades al cabo de dos años',
    quote: 'El grupo de uso alto bajó de 17,1 a 16,2 puntos en el CCTST en dos años.',
    chart: { kind: 'line', title: 'CCTST a lo largo de 2 años', unit: 'pts', labels: ['Inicio', 'Año 1', 'Año 2'], series: [{ name: 'Uso alto', values: [17.1, 16.8, 16.2] }, { name: 'Uso bajo', values: [17.0, 17.3, 17.6] }] },
    concepts: ['Descarga cognitiva', 'Programación', 'Uso sostenido'],
    limitPaper: 'El uso de Copilot se midió con registros de la plataforma, no en el aula.', stat: ['Modelos mixtos', 'Análisis que sigue a cada persona en el tiempo.'],
    pages: '15–31', vol: '6(1)'
  },
  {
    id: 'rivera', short: 'Rivera 2025', authors: 'Rivera, C. y Morales, L.', etal: 'Rivera et al.', year: 2025, citas: 22,
    title: 'IA generativa y pensamiento crítico: 48 estudios', n: 48, pais: null,
    attrs: { diseno: 'Revisión sistemática', poblacion: 'Universitarios', herramienta: 'Varias', medida: null, contexto: null, duracion: null, area: null, tarea: null },
    instrument: 'Varios instrumentos', analysis: 'Síntesis narrativa', dir: 'mixto', finding: 'Mixto: depende de la tarea',
    findingLong: 'los efectos positivos aparecen cuando la tarea pide justificar las respuestas de la IA',
    quote: 'De 48 estudios, 21 reportan efectos positivos, casi siempre con tareas que exigen justificar o contrastar.',
    chart: { kind: 'bar', title: 'Estudios según el efecto encontrado', unit: 'estudios', labels: ['Positivo', 'Sin efecto', 'Negativo'], series: [{ name: 'Estudios', values: [21, 15, 12] }] },
    concepts: ['Diseño de la tarea', 'Justificación', 'Contraste de fuentes'],
    limitPaper: 'Los estudios incluidos usan instrumentos muy distintos.', stat: ['Síntesis narrativa', 'Resume los estudios en palabras, sin combinar sus números.'],
    pages: '1–29', vol: '3(2)'
  },
  {
    id: 'okafor', short: 'Okafor 2024', authors: 'Okafor, N. y Bello, T.', etal: 'Okafor et al.', year: 2024, citas: 15,
    title: 'Revisión de chatbots en educación superior', n: 70, pais: null,
    attrs: { diseno: 'Revisión sistemática', poblacion: 'Universitarios', herramienta: 'Varias', medida: null, contexto: null, duracion: null, area: null, tarea: null },
    instrument: 'Varios instrumentos', analysis: 'Síntesis narrativa', dir: 'mixto', finding: 'Pocos miden pensamiento crítico',
    findingLong: 'los chatbots ayudan en tareas de búsqueda, pero pocos estudios miden el pensamiento crítico directamente',
    quote: 'Solo 9 de 70 estudios midieron pensamiento crítico; la mayoría midió rendimiento o satisfacción.',
    chart: { kind: 'bar', title: 'Qué miden los estudios revisados', unit: 'estudios', labels: ['Rendimiento', 'Satisfacción', 'Pens. crítico'], series: [{ name: 'Estudios', values: [34, 27, 9] }] },
    concepts: ['Chatbots', 'Rendimiento académico', 'Evidencia escasa'],
    limitPaper: 'Solo incluye estudios en inglés.', stat: ['Síntesis narrativa', 'Resume los estudios en palabras, sin combinar sus números.'],
    pages: '55–80', vol: '9(1)'
  },
  {
    id: 'brown', short: 'Brown 2025', authors: 'Brown, A.', etal: 'Brown', year: 2025, citas: 19,
    title: 'Cómo se evalúa el pensamiento crítico en estudios con IA', n: 47, pais: null,
    attrs: { diseno: 'Revisión sistemática', poblacion: 'Universitarios', herramienta: 'Varias', medida: null, contexto: null, duracion: null, area: null, tarea: null },
    instrument: 'Varios instrumentos', analysis: 'Síntesis narrativa', dir: null, finding: 'Predominan cuestionarios',
    findingLong: 'la mayoría de estudios usa cuestionarios de autopercepción y pocos usan pruebas de habilidades',
    quote: '26 de 47 estudios usaron cuestionarios; solo 9 usaron pruebas de habilidades.',
    chart: { kind: 'bar', title: 'Instrumentos usados', unit: 'estudios', labels: ['Cuestionarios', 'Pruebas', 'Ensayos', 'Entrevistas'], series: [{ name: 'Estudios', values: [26, 9, 7, 5] }] },
    concepts: ['Medición', 'Autopercepción', 'Validez'],
    limitPaper: 'Revisión de un solo autor.', stat: ['Síntesis narrativa', 'Resume los estudios en palabras, sin combinar sus números.'],
    pages: '200–219', vol: '11(2)'
  },
  {
    id: 'muller', short: 'Müller 2023', authors: 'Müller, F. y Weber, K.', etal: 'Müller et al.', year: 2023, citas: 33,
    title: 'Copilot en cursos de programación', n: 120, pais: 'Alemania',
    attrs: { diseno: 'Experimento', poblacion: 'Universitarios', herramienta: 'Copilot', medida: 'Prueba de habilidades', contexto: 'Europa', duracion: 'Un semestre', area: 'Ingeniería', tarea: 'Programación' },
    instrument: 'Prueba de habilidades (CCTST)', analysis: 'ANOVA', dir: 'neutro', finding: '≈ sin efecto',
    findingLong: 'usar Copilot no cambió el puntaje en la prueba de habilidades, aunque redujo el tiempo de las tareas',
    quote: 'No hubo diferencias en el CCTST (16,9 vs. 17,0; p = 0,88), pero las tareas tomaron 31 % menos tiempo.',
    chart: { kind: 'bar', title: 'CCTST al final del curso', unit: 'pts', labels: ['Sin Copilot', 'Con Copilot'], series: [{ name: 'CCTST', values: [16.9, 17.0] }] },
    concepts: ['Eficiencia', 'Programación', 'Descarga cognitiva'],
    limitPaper: 'Los estudiantes podían usar otras IA fuera de clase.', stat: ['p = 0,88', 'La diferencia es tan pequeña que puede deberse al azar.'],
    pages: '77–92', vol: '5(3)'
  },
  {
    id: 'santos', short: 'Santos 2024', authors: 'Santos, R. y Lima, F.', etal: 'Santos et al.', year: 2024, citas: 12,
    title: 'Percepción de estudiantes brasileños sobre ChatGPT', n: 540, pais: 'Brasil',
    attrs: { diseno: 'Encuesta', poblacion: 'Universitarios', herramienta: 'ChatGPT', medida: 'Cuestionario', contexto: 'Latinoamérica', duracion: 'Un semestre', area: 'Salud', tarea: 'Escritura' },
    instrument: 'Cuestionario', analysis: 'Estadística descriptiva', dir: 'mixto', finding: 'Mixto: confían, pero revisan menos',
    findingLong: 'la mayoría siente que entiende mejor los temas, pero 6 de cada 10 dicen que revisan menos las fuentes',
    quote: 'El 72 % dice entender mejor los temas y el 61 % admite revisar menos las fuentes originales.',
    chart: { kind: 'bar', title: 'Estudiantes de acuerdo', unit: '%', labels: ['Entiendo mejor', 'Reviso menos fuentes', 'Pienso por mi cuenta'], series: [{ name: '%', values: [72, 61, 38] }] },
    concepts: ['Confianza en la IA', 'Verificación de fuentes', 'Comprensión'],
    limitPaper: 'Muestra por conveniencia en dos universidades.', stat: ['Estadística descriptiva', 'Porcentajes y promedios, sin pruebas de causa.'],
    pages: '140–152', vol: '7(2)'
  },
  {
    id: 'chen', short: 'Chen 2024', authors: 'Chen, X. y Zhou, M.', etal: 'Chen et al.', year: 2024, citas: 25,
    title: 'Pensamiento crítico y chatbots en secundaria', n: 860, pais: 'China',
    attrs: { diseno: 'Encuesta', poblacion: 'Secundaria', herramienta: 'ChatGPT', medida: 'Cuestionario', contexto: 'Asia', duracion: 'Un semestre', area: 'Educación', tarea: 'Escritura' },
    instrument: 'Cuestionario (CTDI)', analysis: 'Regresión', dir: 'neg', finding: '↓ con uso frecuente',
    findingLong: 'el uso frecuente de chatbots se asocia con menor disposición crítica en estudiantes de secundaria',
    quote: 'Los estudiantes con uso diario puntuaron 21 puntos menos en el CTDI que los de uso ocasional.',
    chart: { kind: 'bar', title: 'Puntaje CTDI según frecuencia', unit: 'pts', labels: ['Poco', 'A veces', 'A diario'], series: [{ name: 'CTDI', values: [305, 296, 284] }] },
    concepts: ['Disposición crítica', 'Adolescentes', 'Frecuencia de uso'],
    limitPaper: 'Estudio en una sola provincia.', stat: ['Regresión', 'Mide cuánto cambia una variable cuando cambia otra.'],
    pages: '60–74', vol: '13(1)'
  },
  {
    id: 'johnson', short: 'Johnson 2023', authors: 'Johnson, M.', etal: 'Johnson', year: 2023, citas: 58,
    title: 'Docentes ante la IA generativa', n: 24, pais: 'EE.UU.',
    attrs: { diseno: 'Cualitativo', poblacion: 'Docentes', herramienta: 'ChatGPT', medida: 'Entrevistas', contexto: 'EE.UU.', duracion: null, area: 'Educación', tarea: null },
    instrument: 'Entrevistas', analysis: 'Análisis temático', dir: null, finding: 'Temen menos esfuerzo propio',
    findingLong: 'los docentes temen que los estudiantes dejen de razonar por sí mismos, pero ven valor si la IA se usa para debatir',
    quote: '"Mi miedo es que dejen de pelearse con el problema", dijo una docente de filosofía.',
    chart: { kind: 'bar', title: 'Temas más mencionados', unit: 'docentes', labels: ['Menos esfuerzo', 'Plagio', 'Debatir con IA', 'Retroalimentación'], series: [{ name: 'Docentes', values: [19, 15, 11, 9] }] },
    concepts: ['Esfuerzo cognitivo', 'Integridad académica', 'Debate'],
    limitPaper: '24 docentes de una sola región.', stat: ['Análisis temático', 'Agrupa lo que dicen los participantes en temas.'],
    pages: '12–27', vol: '2(1)'
  },
  {
    id: 'rossi', short: 'Rossi 2024', authors: 'Rossi, G. y Bianchi, E.', etal: 'Rossi et al.', year: 2024, citas: 14,
    title: 'Diálogo socrático con IA en filosofía', n: 96, pais: 'Italia',
    attrs: { diseno: 'Experimento', poblacion: 'Secundaria', herramienta: 'Tutor IA', medida: 'Ensayos', contexto: 'Europa', duracion: 'Un semestre', area: 'Humanidades', tarea: 'Escritura' },
    instrument: 'Rúbrica de ensayos', analysis: 'Prueba t', dir: 'pos', finding: '↑ con preguntas socráticas',
    findingLong: 'un tutor de IA que solo hacía preguntas mejoró la calidad de los argumentos',
    quote: 'El tutor que respondía con preguntas elevó la rúbrica de 2,7 a 3,5 (p < 0,01).',
    chart: { kind: 'bar', title: 'Calidad de argumentos (1–5)', unit: '', labels: ['Control', 'Tutor socrático'], series: [{ name: 'Rúbrica', values: [2.7, 3.5] }] },
    concepts: ['Preguntas socráticas', 'Argumentación', 'Filosofía'],
    limitPaper: 'Los docentes sabían qué grupo usaba la IA.', stat: ['p < 0,01', 'Es poco probable que el resultado se deba al azar.'],
    pages: '301–317', vol: '14(3)'
  },
  {
    id: 'ahmed', short: 'Ahmed 2025', authors: 'Ahmed, S. y Clark, B.', etal: 'Ahmed et al.', year: 2025, citas: 5,
    title: 'IA en la evaluación formativa: estudio de un año', n: 420, pais: 'EE.UU.',
    attrs: { diseno: 'Longitudinal', poblacion: 'Secundaria', herramienta: 'Tutor IA', medida: 'Prueba de habilidades', contexto: 'EE.UU.', duracion: 'Un año o más', area: 'Educación', tarea: 'Resolución de problemas' },
    instrument: 'Prueba de habilidades (CCTST)', analysis: 'Modelos mixtos', dir: 'pos', finding: '↑ leve en un año',
    findingLong: 'los estudiantes con tutor de IA para retroalimentación mejoraron un poco más a lo largo del año',
    quote: 'Tras cuatro trimestres, el grupo con tutor ganó 1,6 puntos frente a 0,7 del grupo sin tutor.',
    chart: { kind: 'line', title: 'Prueba de habilidades por trimestre', unit: 'pts', labels: ['T1', 'T2', 'T3', 'T4'], series: [{ name: 'Con tutor', values: [14.2, 14.9, 15.3, 15.8] }, { name: 'Sin tutor', values: [14.1, 14.4, 14.6, 14.8] }] },
    concepts: ['Evaluación formativa', 'Retroalimentación', 'Uso sostenido'],
    limitPaper: 'Las escuelas eligieron participar; no fue al azar.', stat: ['Modelos mixtos', 'Análisis que sigue a cada persona en el tiempo.'],
    pages: '5–22', vol: '1(1)'
  },
  {
    id: 'nakamura', short: 'Nakamura 2023', authors: 'Nakamura, Y. y Sato, K.', etal: 'Nakamura et al.', year: 2023, citas: 77,
    title: 'Encuesta nacional sobre uso de IA en universidades', n: 3100, pais: 'Japón',
    attrs: { diseno: 'Encuesta', poblacion: 'Universitarios', herramienta: 'Varias', medida: 'Cuestionario', contexto: 'Asia', duracion: 'Un año o más', area: null, tarea: null },
    instrument: 'Cuestionario', analysis: 'Regresión', dir: 'neg', finding: '↓ si se usa para copiar',
    findingLong: 'usar la IA para obtener respuestas se asocia con menor disposición crítica; usarla para que explique conceptos, no',
    quote: 'El uso para obtener respuestas predijo menor disposición crítica (β = −0,18); el uso explicativo no (β = 0,02).',
    chart: { kind: 'bar', title: 'Disposición crítica según el tipo de uso', unit: 'pts (1–5)', labels: ['Explicar conceptos', 'Obtener respuestas'], series: [{ name: 'Disposición', values: [3.6, 3.1] }] },
    concepts: ['Tipo de uso', 'Disposición crítica', 'Copia'],
    limitPaper: 'Respuestas autoinformadas en línea.', stat: ['Regresión', 'Mide cuánto cambia una variable cuando cambia otra.'],
    pages: '400–418', vol: '20(4)'
  },
  {
    id: 'garcia', short: 'García 2024', authors: 'García, P. y Quispe, R.', etal: 'García et al.', year: 2024, citas: 4,
    title: 'Estudiantes de medicina y ChatGPT: entrevistas', n: 18, pais: 'Perú',
    attrs: { diseno: 'Cualitativo', poblacion: 'Universitarios', herramienta: 'ChatGPT', medida: 'Entrevistas', contexto: 'Latinoamérica', duracion: 'Un semestre', area: 'Salud', tarea: null },
    instrument: 'Entrevistas', analysis: 'Análisis temático', dir: 'mixto', finding: 'Mixto: útil, pero verifican poco',
    findingLong: 'los estudiantes ahorran tiempo con ChatGPT, pero pocos verifican sus respuestas con fuentes médicas',
    quote: '"Lo uso para entender rápido, pero casi nunca reviso de dónde sale", contó un estudiante de cuarto año.',
    chart: { kind: 'bar', title: 'Temas mencionados', unit: 'estudiantes', labels: ['Ahorra tiempo', 'Confía sin revisar', 'Verifica la respuesta'], series: [{ name: 'Estudiantes', values: [16, 9, 7] }] },
    concepts: ['Verificación', 'Confianza en la IA', 'Formación médica'],
    limitPaper: '18 estudiantes de una sola facultad.', stat: ['Análisis temático', 'Agrupa lo que dicen los participantes en temas.'],
    pages: '66–79', vol: '5(2)'
  },
  {
    id: 'ivanova', short: 'Ivanova 2024', authors: 'Ivanova, E.', etal: 'Ivanova', year: 2024, citas: 8,
    title: 'Docentes universitarios y Copilot', n: 210, pais: 'Bulgaria',
    attrs: { diseno: 'Encuesta', poblacion: 'Docentes', herramienta: 'Copilot', medida: 'Cuestionario', contexto: 'Europa', duracion: null, area: 'Ingeniería', tarea: 'Programación' },
    instrument: 'Cuestionario', analysis: 'Estadística descriptiva', dir: 'mixto', finding: 'Mixto: ayuda a enseñar, facilita copiar',
    findingLong: 'los docentes ven a Copilot útil para enseñar, pero creen que facilita copiar código sin entenderlo',
    quote: 'El 64 % dice que Copilot ayuda a enseñar y el 71 % que facilita copiar sin entender.',
    chart: { kind: 'bar', title: 'Docentes de acuerdo', unit: '%', labels: ['Ayuda a enseñar', 'Facilita copiar', 'Cambiarán evaluaciones'], series: [{ name: '%', values: [64, 71, 58] }] },
    concepts: ['Enseñanza de programación', 'Integridad académica', 'Evaluación'],
    limitPaper: 'Solo docentes de ingeniería.', stat: ['Estadística descriptiva', 'Porcentajes y promedios, sin pruebas de causa.'],
    pages: '91–103', vol: '6(4)'
  }
];

TI.paperById = {};
TI.papers.forEach(function (p) { TI.paperById[p.id] = p; });
