/* Lecturas: registro diario de ideas leídas, historial y racha. */

function idLectura(ideaId, fecha) {
  return fecha + '|' + ideaId;
}

async function registrarLectura(ideaId) {
  const fecha = fechaLocal();
  const id = idLectura(ideaId, fecha);
  const existente = await leerUno(ALMACENES.lecturas, id);
  if (existente) return false;
  await guardarUno(ALMACENES.lecturas, { id, ideaId, fecha, hora: ahoraIso() });
  await iniciarRepaso(ideaId);
  return true;
}

async function borrarLecturasDeIdea(ideaId) {
  const lecturas = await leerPorIndice(ALMACENES.lecturas, 'ideaId', ideaId);
  for (const l of lecturas) await borrarUno(ALMACENES.lecturas, l.id);
}

async function lecturasDelDia(fecha) {
  return leerPorIndice(ALMACENES.lecturas, 'fecha', fecha || fechaLocal());
}

async function todasLasLecturas() {
  return leerTodos(ALMACENES.lecturas);
}

function agruparPorDia(lecturas) {
  const mapa = new Map();
  lecturas.forEach(l => {
    if (!mapa.has(l.fecha)) mapa.set(l.fecha, []);
    mapa.get(l.fecha).push(l);
  });
  return Array.from(mapa.entries()).sort((a, b) => b[0].localeCompare(a[0]));
}

function contarVecesLeida(lecturas) {
  const mapa = new Map();
  lecturas.forEach(l => mapa.set(l.ideaId, (mapa.get(l.ideaId) || 0) + 1));
  return mapa;
}

function calcularRacha(lecturas) {
  const dias = new Set(lecturas.map(l => l.fecha));
  const hoy = fechaLocal();
  let cursor = dias.has(hoy) ? hoy : restarDias(hoy, 1);
  let racha = 0;
  while (dias.has(cursor)) {
    racha++;
    cursor = restarDias(cursor, 1);
  }
  return racha;
}
