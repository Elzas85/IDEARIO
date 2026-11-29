/* Respaldo: exportación e importación de todos los datos en un archivo JSON. */

async function armarRespaldo() {
  return {
    formato: FORMATO_RESPALDO,
    version: VERSION,
    exportado: ahoraIso(),
    ideas: await leerTodos(ALMACENES.ideas),
    colecciones: await leerTodos(ALMACENES.colecciones),
    lecturas: await leerTodos(ALMACENES.lecturas),
    ajustes: await leerTodos(ALMACENES.ajustes),
    repasos: await leerTodos(ALMACENES.repasos),
    temas: await leerTodos(ALMACENES.temas)
  };
}

function descargarTexto(nombreArchivo, contenido) {
  const blob = new Blob([contenido], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const enlace = el('a', { href: url, download: nombreArchivo });
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function exportarRespaldo() {
  const datos = await armarRespaldo();
  descargarTexto('ideario-respaldo-' + fechaLocal() + '.json', JSON.stringify(datos, null, 2));
  return datos.ideas.length;
}

function validarRespaldo(datos) {
  return !!datos && datos.formato === FORMATO_RESPALDO && Array.isArray(datos.ideas);
}

function esMasReciente(entrante, existente) {
  if (!existente) return true;
  return String(entrante.editada || '') > String(existente.editada || '');
}

async function importarIdeas(ideas) {
  let cantidad = 0;
  for (const idea of ideas) {
    if (!idea || !idea.id) continue;
    const existente = await leerUno(ALMACENES.ideas, idea.id);
    if (esMasReciente(idea, existente)) {
      await guardarUno(ALMACENES.ideas, normalizarIdea(idea));
      cantidad++;
    }
  }
  return cantidad;
}

async function importarLista(nombre, registros, clave) {
  for (const r of registros || []) {
    if (r && r[clave]) await guardarUno(nombre, r);
  }
}

async function importarRespaldo(texto) {
  const datos = JSON.parse(texto);
  if (!validarRespaldo(datos)) throw new Error('El archivo no es un respaldo de Ideario.');
  await importarLista(ALMACENES.colecciones, datos.colecciones, 'id');
  await importarLista(ALMACENES.lecturas, datos.lecturas, 'id');
  await importarLista(ALMACENES.ajustes, datos.ajustes, 'clave');
  await importarLista(ALMACENES.repasos, datos.repasos, 'ideaId');
  await importarLista(ALMACENES.temas, datos.temas, 'nombre');
  await cargarAjustes();
  aplicarTema();
  return importarIdeas(datos.ideas);
}

function leerArchivo(archivo) {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onload = () => resolver(lector.result);
    lector.onerror = () => rechazar(lector.error);
    lector.readAsText(archivo, 'utf-8');
  });
}

async function borrarTodo() {
  for (const nombre of Object.values(ALMACENES)) await vaciarAlmacen(nombre);
  for (const nombre of TEMAS_INICIALES) await guardarUno(ALMACENES.temas, { nombre, aprobacion: APROBACION.antes });
  await cargarAjustes();
}
