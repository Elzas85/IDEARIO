/* Arranque: carga de ajustes, navegación, registro del trabajador de servicio y escucha de eventos. */

function registrarTrabajador() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

function mostrarErrorInicial(error) {
  const principal = vaciar(document.getElementById('principal'));
  principal.append(estadoVacio('No se pudo abrir la base local del navegador. Detalle: ' + (error && error.message ? error.message : error), 'cerrar'));
}

async function iniciar() {
  armarNavegacion();
  try {
    await abrirBase();
    await cargarAjustes();
  } catch (error) {
    mostrarErrorInicial(error);
    return;
  }
  aplicarTema();
  window.addEventListener('hashchange', mostrarVistaActual);
  document.addEventListener('keydown', teclaEnLectura);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarDialogo(); });
  await mostrarVistaActual();
  registrarTrabajador();
}

document.addEventListener('DOMContentLoaded', iniciar);
