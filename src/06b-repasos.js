/* Repasos: programación de preguntas con el algoritmo FSRS (biblioteca ts-fsrs, incluida en la aplicación). */

const CALIFICACIONES = Object.freeze([
  { clave: 'otra', etiqueta: 'Otra vez', icono: 'repetir' },
  { clave: 'dificil', etiqueta: 'Difícil', icono: 'dificil' },
  { clave: 'bien', etiqueta: 'Bien', icono: 'guardar' },
  { clave: 'facil', etiqueta: 'Fácil', icono: 'rayo' }
]);

let planificador = null;

function motorFsrs() {
  return window.FSRS || null;
}

function obtenerPlanificador() {
  if (planificador) return planificador;
  const motor = motorFsrs();
  if (!motor) return null;
  planificador = motor.fsrs(motor.generatorParameters({ enable_fuzz: true }));
  return planificador;
}

function valorCalificacion(clave) {
  const r = motorFsrs().Rating;
  return { otra: r.Again, dificil: r.Hard, bien: r.Good, facil: r.Easy }[clave];
}

function inicioDeManana() {
  const f = new Date();
  f.setHours(0, 0, 0, 0);
  f.setDate(f.getDate() + 1);
  return f;
}

function serializarTarjeta(tarjeta) {
  const copia = Object.assign({}, tarjeta);
  copia.due = new Date(tarjeta.due).toISOString();
  copia.last_review = tarjeta.last_review ? new Date(tarjeta.last_review).toISOString() : null;
  return copia;
}

function deserializarTarjeta(guardada) {
  const tarjeta = Object.assign({}, guardada);
  tarjeta.due = new Date(guardada.due);
  tarjeta.last_review = guardada.last_review ? new Date(guardada.last_review) : undefined;
  return tarjeta;
}

/* La primera lectura habilita la pregunta a partir del día siguiente. */
async function iniciarRepaso(ideaId) {
  if (!motorFsrs() || await leerUno(ALMACENES.repasos, ideaId)) return;
  const tarjeta = motorFsrs().createEmptyCard(inicioDeManana());
  await guardarUno(ALMACENES.repasos, { ideaId, tarjeta: serializarTarjeta(tarjeta), primeraLectura: ahoraIso() });
}

async function borrarRepaso(ideaId) {
  await borrarUno(ALMACENES.repasos, ideaId);
}

async function repasosVencidos() {
  const ahora = Date.now();
  const repasos = await leerTodos(ALMACENES.repasos);
  return repasos.filter(r => new Date(r.tarjeta.due).getTime() <= ahora)
    .sort((a, b) => a.tarjeta.due.localeCompare(b.tarjeta.due));
}

async function calificarRepaso(ideaId, clave) {
  const registro = await leerUno(ALMACENES.repasos, ideaId);
  const motor = obtenerPlanificador();
  if (!registro || !motor) return null;
  const resultado = motor.next(deserializarTarjeta(registro.tarjeta), new Date(), valorCalificacion(clave));
  registro.tarjeta = serializarTarjeta(resultado.card);
  registro.ultimaCalificacion = clave;
  await guardarUno(ALMACENES.repasos, registro);
  return registro;
}

async function vistaPreviaRepaso(ideaId) {
  const registro = await leerUno(ALMACENES.repasos, ideaId);
  const motor = obtenerPlanificador();
  if (!registro || !motor) return {};
  const ahora = new Date();
  const previa = motor.repeat(deserializarTarjeta(registro.tarjeta), ahora);
  const plazos = {};
  CALIFICACIONES.forEach(c => { plazos[c.clave] = previa[valorCalificacion(c.clave)].card.due; });
  return plazos;
}

function textoPlazo(fecha) {
  const minutos = Math.max(1, Math.round((new Date(fecha).getTime() - Date.now()) / 60000));
  if (minutos < 60) return minutos + ' min';
  const horas = Math.round(minutos / 60);
  if (horas < 24) return horas + ' h';
  const dias = Math.round(horas / 24);
  if (dias < 31) return dias + (dias === 1 ? ' día' : ' días');
  const meses = Math.round(dias / 30);
  return meses + (meses === 1 ? ' mes' : ' meses');
}

/* Pregunta de una idea: la primera cargada o, si no tiene, una pregunta general sobre el título. */
function preguntaDeIdea(idea, indice) {
  const preguntas = idea.preguntas || [];
  if (preguntas.length) return preguntas[(indice || 0) % preguntas.length];
  return { pregunta: '¿Qué recordás sobre «' + idea.titulo + '»?', respuesta: idea.texto };
}
