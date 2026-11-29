/* Temas: lista de temas y criterio de aprobación de cada uno (aprobar antes o incorporar directamente). */

async function listarTemas() {
  const temas = await leerTodos(ALMACENES.temas);
  return temas.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

async function obtenerTema(nombre) {
  return leerUno(ALMACENES.temas, nombre);
}

async function crearTema(nombre) {
  const limpio = String(nombre || '').trim();
  if (!limpio || limpio === SIN_TEMA) return null;
  const existente = await obtenerTema(limpio);
  if (existente) return existente;
  const tema = { nombre: limpio, aprobacion: APROBACION.antes };
  await guardarUno(ALMACENES.temas, tema);
  return tema;
}

async function cambiarAprobacionTema(nombre, aprobacion) {
  const tema = (await obtenerTema(nombre)) || { nombre };
  tema.aprobacion = aprobacion;
  await guardarUno(ALMACENES.temas, tema);
  return tema;
}

async function requiereAprobacion(nombreTema) {
  const tema = await obtenerTema(nombreTema);
  return !tema || tema.aprobacion !== APROBACION.directo;
}

/* Une los temas registrados con los que aparecen en las ideas, para que ninguno quede fuera de los filtros. */
async function nombresDeTemas(ideas) {
  const nombres = new Set((await listarTemas()).map(t => t.nombre));
  ideas.forEach(i => nombres.add(temaDe(i)));
  return Array.from(nombres).sort((a, b) => a.localeCompare(b, 'es'));
}
