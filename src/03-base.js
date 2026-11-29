/* Acceso a la base local (IndexedDB). Toda operación devuelve una promesa. */

let conexionBase = null;

function crearAlmacenSiFalta(base, nombre, opciones) {
  if (base.objectStoreNames.contains(nombre)) return null;
  return base.createObjectStore(nombre, opciones);
}

function crearAlmacenesVersion1(base) {
  crearAlmacenSiFalta(base, ALMACENES.ideas, { keyPath: 'id' });
  crearAlmacenSiFalta(base, ALMACENES.colecciones, { keyPath: 'id' });
  const lecturas = crearAlmacenSiFalta(base, ALMACENES.lecturas, { keyPath: 'id' });
  if (lecturas) {
    lecturas.createIndex('fecha', 'fecha');
    lecturas.createIndex('ideaId', 'ideaId');
  }
  crearAlmacenSiFalta(base, ALMACENES.ajustes, { keyPath: 'clave' });
}

function sembrarTemasIniciales(almacenTemas) {
  TEMAS_INICIALES.forEach(nombre => almacenTemas.put({ nombre, aprobacion: APROBACION.antes }));
}

function crearAlmacenesVersion2(base) {
  crearAlmacenSiFalta(base, ALMACENES.repasos, { keyPath: 'ideaId' });
  const temas = crearAlmacenSiFalta(base, ALMACENES.temas, { keyPath: 'nombre' });
  if (temas) sembrarTemasIniciales(temas);
}

function actualizarEstructura(base, versionAnterior) {
  if (versionAnterior < 1) crearAlmacenesVersion1(base);
  if (versionAnterior < 2) crearAlmacenesVersion2(base);
}

function abrirBase() {
  if (conexionBase) return Promise.resolve(conexionBase);
  return new Promise((resolver, rechazar) => {
    const pedido = indexedDB.open(BASE_NOMBRE, BASE_VERSION);
    pedido.onupgradeneeded = evento => actualizarEstructura(pedido.result, evento.oldVersion);
    pedido.onsuccess = () => { conexionBase = pedido.result; resolver(conexionBase); };
    pedido.onerror = () => rechazar(pedido.error);
  });
}

function promesaDePedido(pedido) {
  return new Promise((resolver, rechazar) => {
    pedido.onsuccess = () => resolver(pedido.result);
    pedido.onerror = () => rechazar(pedido.error);
  });
}

async function almacen(nombre, modo) {
  const base = await abrirBase();
  return base.transaction(nombre, modo || 'readonly').objectStore(nombre);
}

async function leerTodos(nombre) {
  return promesaDePedido((await almacen(nombre)).getAll());
}

async function leerUno(nombre, clave) {
  return promesaDePedido((await almacen(nombre)).get(clave));
}

async function guardarUno(nombre, registro) {
  return promesaDePedido((await almacen(nombre, 'readwrite')).put(registro));
}

async function borrarUno(nombre, clave) {
  return promesaDePedido((await almacen(nombre, 'readwrite')).delete(clave));
}

async function vaciarAlmacen(nombre) {
  return promesaDePedido((await almacen(nombre, 'readwrite')).clear());
}

async function leerPorIndice(nombre, indice, valor) {
  const tienda = await almacen(nombre);
  return promesaDePedido(tienda.index(indice).getAll(valor));
}
