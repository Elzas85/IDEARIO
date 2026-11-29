# Ideario: teoría del proyecto

Versión del documento: 11 (22/11/2026). La aplicación pública de derecho es un proyecto distinto y tiene su propio documento. Las definiciones marcadas como "Decisión" fueron fijadas por el titular del proyecto. Las marcadas como "Propuesta" están pendientes de aprobación.

## I. Objeto

Ideario es una alternativa en español a Deepstash, de uso personal, que funciona como web instalable (PWA).

**Decisión 1.** El contenido es un catálogo propio, que se construye progresivamente.

**Decisión 2.** La unidad de contenido debe tener extensión suficiente para contener un concepto completo, sin exigir una lectura extensa.

**Decisión 3.** La finalidad es aprender, recordar y aprehender. El usuario elige el tema.

**Decisión 4.** Temas iniciales: derecho, informática, economía, política argentina, novedades internacionales y finanzas.

**Decisión 5.** El contenido se obtiene mediante búsquedas en internet.

**Decisión 6.** El campo "Concepto" de cada tarjeta tiene un máximo de 180 palabras, sin mínimo: si un concepto puede explicarse completo en menos palabras, no se agregan palabras innecesarias. La medida es en palabras, no en caracteres.

**Decisión 7.** La aprobación previa de las tarjetas depende del tema y del momento: no es una regla fija.

**Decisión 8.** Por ahora la aplicación tiene un único usuario.

**Decisión 9.** Las novedades y la política argentina pueden tomarse de diarios. La exigencia de fuentes exclusivamente oficiales rige para el trabajo profesional del titular, no para este catálogo.

**Decisión 10.** Cada tarjeta está disponible en texto y en audio. Puede reproducirse una sola tarjeta o varias seguidas, por tema o por listas propias armadas por el usuario.

**Decisión 11.** El diseño no copia a Deepstash: responde al uso del titular. El modo principal es recorrer conocimiento en forma casual, deslizando tarjetas en los ratos libres o durante viajes.

## II. Punto de partida: qué hace Deepstash y qué le falta

Según su ficha en la App Store, Deepstash presenta el conocimiento como ideas en tarjetas breves, extraídas de libros, artículos, podcasts y videos, y permite organizarlas en colecciones ([App Store](https://apps.apple.com/US/app/id1445023295)). Las reseñas de usuarios señalan una prueba gratuita de 7 días obligatoria con cobro posterior y contenido repetitivo ([reseñas, App Store del Reino Unido](https://apps.apple.com/gb/app/id1445023295)), y contenido básico ([reseñas, App Store de Tailandia](https://apps.apple.com/th/app/id1445023295?l=th)). Una consulta posterior de la misma ficha indica que, desde la versión 32.5.0, la aplicación también se ofrece en español y en francés; en una consulta anterior figuraba solo el inglés. El dato queda pendiente de verificación en la tienda.

El uso que propone Deepstash consiste en leer tarjetas, que desde la versión 31.0.0 se tocan y se dan vuelta. Las notas de la versión 32.8.0 mencionan cuestionarios, sin mayor detalle; no se verificó que la aplicación tenga un sistema de repaso programado. Leer y releer es, según la evidencia reseñada en el apartado III, una técnica de baja eficacia para retener lo aprendido. Esa es la carencia central que Ideario debe cubrir para cumplir la finalidad fijada en la Decisión 3.

## III. Fundamento científico

### 1. Recordar

Una revisión de diez técnicas de estudio de Dunlosky y colaboradores (2013) otorgó la calificación de mayor utilidad a dos de ellas: la práctica de evocación (ponerse a prueba) y la práctica distribuida en el tiempo. Ambas beneficiaron a personas de distintas edades y capacidades, en múltiples tipos de evaluación. Releer y subrayar, en cambio, no mejoraron el rendimiento de manera consistente ([Dunlosky et al., 2013, PubMed](https://www.pubmed.gov/26173288/); [resumen institucional, Universidad de Duke](https://scholars.duke.edu/publication/954654)).

Roediger y Karpicke (2006) comprobaron que rendir una prueba de memoria no solo mide lo que se sabe, sino que mejora la retención posterior. Sin embargo, cuando la evaluación final se tomaba a los 5 minutos, releer rendía más que ponerse a prueba; la ventaja de la evocación aparecía en las evaluaciones diferidas ([Roediger y Karpicke, 2006, PubMed](https://pubmed.ncbi.nlm.nih.gov/16507066/); [ficha de la Universidad de Washington en St. Louis](https://profiles.wustl.edu/en/publications/test-enhanced-learning-taking-memory-tests-improves-long-term-ret/)). Esto explica por qué la lectura produce una sensación de dominio que no se sostiene en el tiempo.

El metaanálisis de Cepeda y colaboradores (2006) reunió 839 mediciones de 317 experimentos. Concluyó que el intervalo entre repasos y el plazo durante el cual se quiere retener actúan en conjunto: cuanto más largo es ese plazo, más largo es el intervalo óptimo entre repasos ([Cepeda et al., 2006, PubMed](https://pubmed.ncbi.nlm.nih.gov/16719566/)).

Para calcular cuándo repasar cada tarjeta existe un algoritmo abierto, FSRS (Free Spaced Repetition Scheduler). Su modelo trabaja con tres variables de la memoria: dificultad, estabilidad y recuperabilidad. Se ejecuta íntegramente en el dispositivo y se adapta a la memoria de cada usuario ([repositorio de FSRS](https://www.github.com/open-spaced-repetition/free-spaced-repetition-scheduler)). Tiene implementación en JavaScript, el lenguaje de Ideario ([Open Spaced Repetition](https://github.com/open-spaced-repetition)).

### 2. Aprender (comprender)

Las dos primeras reglas de Wozniak para formular conocimiento son no aprender lo que no se comprende y comprender antes de memorizar ([Wozniak, Veinte reglas para formular conocimiento](https://www.supermemo.com/en/archives1990-2015/articles/20rules)). En consecuencia, la tarjeta debe explicar el concepto antes de evaluarlo.

El principio de segmentación sostiene que se aprende mejor cuando el material se presenta en segmentos coherentes, cuyo avance controla quien aprende, que como una unidad continua. Un metaanálisis de 56 investigaciones encontró efectos de magnitud pequeña a mediana sobre la retención y la transferencia ([Rey et al., 2019, Educational Psychology Review](https://www.doi.org/10.1007/S10648-018-9456-4)). La tarjeta que se lee de a una y se avanza a voluntad responde a este principio.

### 3. Aprehender (integrar)

La interrogación elaborativa, la autoexplicación y la práctica intercalada recibieron calificación de utilidad moderada en la revisión de Dunlosky y colaboradores ([PubMed](https://www.pubmed.gov/26173288/)).

Sobre la práctica intercalada, un experimento en aula con 140 alumnos que practicaron durante nueve semanas obtuvo, en una evaluación sorpresa dos semanas después, un 72 % de aciertos con práctica intercalada frente a un 38 % con práctica en bloque ([Rohrer, Dedrick y Burgess, 2014, Psychonomic Bulletin & Review](https://link.springer.com/article/10.3758/s13423-014-0588-3)). La evidencia proviene de matemática; su extensión a otras materias no está verificada en este documento.

El efecto de generación indica que se recuerda mejor la información que uno mismo produce que la que solo lee ([metaanálisis, Psychonomic Bulletin & Review, 2020](https://link.springer.com/10.3758/s13423-020-01762-3)). El efecto tiene límites: en ciertos diseños no mejora el recuerdo libre e incluso puede invertirse ([Memory & Cognition, 2002](https://link.springer.com/content/pdf/10.3758/BF03194322.pdf)).

Wozniak recomienda además, en su regla 13, vincular cada conocimiento nuevo con otros ya adquiridos, y en su regla 18, consignar las fuentes ([Veinte reglas](https://www.supermemo.com/en/archives1990-2015/articles/20rules)).

## IV. Consecuencias para el diseño

### 1. Unidad: la tarjeta de concepto (Propuesta)

| Campo | Función | Fundamento |
|---|---|---|
| Tema y subtema | Organización elegida por el usuario | Decisiones 3 y 4 |
| Título | Nombre del concepto | |
| Concepto | Explicación breve de una sola idea | Comprender antes de memorizar; mínima información (Wozniak) |
| Preguntas de evocación (1 a 3) | Ponerse a prueba sobre el concepto | Práctica de evocación |
| Fuente con enlace | Respaldo verificable, obligatorio | Decisión 5; regla 18 de Wozniak |
| Fecha de vigencia | Fecha en que el dato fue verificado | Regla 19 de Wozniak (fechar el conocimiento) |
| Estado | Pendiente de aprobación o incorporada | Decisión 7 |
| Vínculos | Relación con otras tarjetas | Integración; regla 13 de Wozniak |

No se encontró evidencia científica que fije una extensión óptima en palabras para una tarjeta. El máximo de 180 palabras es un criterio de diseño fijado en la Decisión 6.

La fecha de vigencia es indispensable en los temas cuyo contenido cambia con el tiempo (política argentina, novedades internacionales, economía y finanzas): un dato correcto al verificarse puede dejar de serlo. Wozniak incluye entre sus reglas la de fechar el conocimiento ([Veinte reglas, regla 19](https://www.supermemo.com/en/archives1990-2015/articles/20rules)).

**Propuesta sobre la forma de las preguntas.** Pregunta de respuesta breve, que se responde de memoria antes de ver la respuesta, con autocalificación. Se admite además el formato de completar el espacio en blanco, que Wozniak califica como sencillo y eficaz ([regla 5](https://www.supermemo.com/en/archives1990-2015/articles/20rules)). No se encontró evidencia verificada de que un formato supere al otro.

### 2. Ciclo de uso (Propuesta)

1. **Descubrir:** leer una tarjeta nueva del tema elegido.
2. **Evocar:** responder la pregunta antes de ver la respuesta y calificar el propio resultado.
3. **Espaciar:** FSRS programa el próximo repaso de cada tarjeta.
4. **Intercalar:** los repasos mezclan subtemas del mismo tema.
5. **Conectar:** cada tarjeta muestra sus vínculos con otras.

### 3. Origen del contenido (Propuesta)

Las tarjetas se redactan a partir de búsquedas en internet, con enlace obligatorio a la fuente en cada tarjeta. Se priorizan las fuentes oficiales y científicas; para las novedades y la política argentina se admiten diarios (Decisión 9). Lo que no pueda verificarse se marca como no verificado.

Fuentes previstas por tema:

| Tema | Fuentes |
|---|---|
| Derecho | SAIJ, InfoLEG, CSJN, Boletín Oficial |
| Informática | Documentación oficial de cada lenguaje o producto, estándares (W3C, IETF) |
| Economía | INDEC, BCRA, Ministerio de Economía, FMI, Banco Mundial, CEPAL |
| Finanzas | BCRA, CNV, documentación oficial de los mercados y organismos reguladores |
| Política argentina | Diarios, Boletín Oficial, Cámara de Diputados, Senado, Casa Rosada, Cámara Nacional Electoral |
| Novedades internacionales | Diarios, organismos internacionales (ONU y sus agencias, OEA, Unión Europea) y sitios oficiales de cada gobierno |

Las tarjetas tomadas de diarios indican el medio y la fecha de publicación. Las tarjetas de política se redactan en forma descriptiva, con lo que consta en la fuente, sin valoraciones.

**Propuesta sobre la aprobación (Decisión 7).** Cada tema tiene un ajuste propio: "aprobar antes de incorporar" o "incorporar directamente". Las tarjetas que requieren aprobación quedan en una bandeja de pendientes, desde la cual se aprueban, se editan o se descartan. El ajuste puede cambiarse en cualquier momento.

### 4. Diferencias con Deepstash

| Aspecto | Deepstash | Ideario |
|---|---|---|
| Idioma | Inglés; la ficha menciona también español y francés (a verificar) | Español |
| Contenido | Catálogo ajeno | Catálogo propio con fuente obligatoria |
| Uso | Lectura | Lectura, evocación y repaso espaciado |
| Datos | Cuenta en servidor | En el dispositivo |
| Costo | Prueba gratuita obligatoria con cobro posterior | Uso personal, sin cobro |

### 6. Recorrido casual (Decisión 11)

**Aprobado por el titular sobre la maqueta del 22/11/2026.** La pantalla principal es un recorrido vertical de tarjetas a pantalla completa, que se pasan deslizando hacia arriba. La mayoría son tarjetas para leer. Cada tanto aparece intercalada una tarjeta de pregunta, sobre algo leído en días anteriores, que se responde con un toque y no interrumpe el recorrido. El repaso queda así integrado al uso casual, sin una sesión de examen aparte. La aplicación funciona sin conexión, lo que permite usarla en viajes.

### 5. Audio (Decisión 10)

La reproducción en cola ofrece: reproducir y pausar, tarjeta anterior y siguiente, velocidad, y elección de la cola (un tema, un subtema o una lista propia). Las colecciones de la versión 1.0.0 pasan a funcionar como listas propias.

**Riesgo técnico no verificado.** La versión 1.0.0 usa la voz del propio teléfono. No se verificó que esa voz siga sonando con la pantalla bloqueada o con la aplicación en segundo plano; existen reportes de fallas de la síntesis de voz en Chrome para Android al pausar y reanudar ([informe técnico, PhET](https://github.com/phetsims/utterance-queue/issues/60)). **Propuesta:** probar la voz del teléfono en el dispositivo del titular y, si se corta, generar un archivo de audio por tarjeta.

## V. Impacto sobre la versión 1.0.0

La versión construida cubre lectura, colecciones, búsqueda, historial, voz y respaldo. Para ajustarse a esta teoría le faltan las preguntas de evocación, la calificación de respuestas, el repaso programado con FSRS, la organización por tema y subtema, la fecha de vigencia, la bandeja de pendientes y los vínculos entre tarjetas. El límite sugerido del texto pasa de 400 caracteres a un máximo de 180 palabras. Ninguna función existente se elimina.

## VI. Cuestiones pendientes de decisión

1. Forma de las preguntas (propuesta en el apartado IV.1).
2. Mecanismo de aprobación por tema (propuesta en el apartado IV.3).
3. Nombre definitivo de la aplicación ("Ideario" es provisorio).
