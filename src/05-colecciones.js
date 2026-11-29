/* Colecciones: agrupaciones de ideas definidas por el usuario. */

async function listarColecciones() {
  const lista = await leerTodos(ALMACENES.colecciones);
  return lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

async function crearColeccion(nombre) {
  const limpio = String(nombre || '').trim();
  if (!limpio) return null;
  const coleccion = { id: crearId(), nombre: limpio, creada: ahoraIso() };
  await guardarUno(ALMACENES.colecciones, coleccion);
  return coleccion;
}

async function renombrarColeccion(id, nombre) {
  const coleccion = await leerUno(ALMACENES.colecciones, id);
  const limpio = String(nombre || '').trim();
  if (!coleccion || !limpio) return null;
  coleccion.nombre = limpio;
  await guardarUno(ALMACENES.colecciones, coleccion);
  return coleccion;
}

async function quitarColeccionDeIdeas(id) {
  const ideas = await listarIdeas();
  const afectadas = ideas.filter(i => (i.colecciones || []).includes(id));
  for (const idea of afectadas) {
    idea.colecciones = idea.colecciones.filter(c => c !== id);
    await guardarIdea(idea);
  }
}

async function borrarColeccion(id) {
  await quitarColeccionDeIdeas(id);
  await borrarUno(ALMACENES.colecciones, id);
}

function contarPorColeccion(ideas, id) {
  return ideas.filter(i => (i.colecciones || []).includes(id)).length;
}
