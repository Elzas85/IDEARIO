/* Interfaz común: íconos, navegación por rutas, avisos y ventanas de diálogo. */

const TRAZOS_ICONOS = {
  leer: 'M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z',
  biblioteca: 'M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.5-1 2.5 15.5-3.5 1z',
  nueva: 'M12 5v14M5 12h14',
  historial: 'M12 7v5l3 2M3.5 12a8.5 8.5 0 1 0 2.5-6M3 4v4h4',
  ajustes: 'M4 7h10M18 7h2M4 17h4M12 17h8M14 5v4M8 15v4',
  anterior: 'M15 5l-7 7 7 7',
  siguiente: 'M9 5l7 7-7 7',
  estrella: 'M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9z',
  voz: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
  detener: 'M7 7h10v10H7z',
  compartir: 'M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7',
  editar: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  borrar: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  coleccion: 'M5 4h14v17l-7-4-7 4z',
  cerrar: 'M6 6l12 12M18 6L6 18',
  enlace: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  buscar: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20',
  mezclar: 'M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 5l2 2-2 2M18 15l2 2-2 2',
  guardar: 'M5 13l4 4L19 7',
  exportar: 'M12 4v11M8 11l4 4 4-4M5 20h14',
  importar: 'M12 15V4M8 8l4-4 4 4M5 20h14',
  mas: 'M5 12h.01M12 12h.01M19 12h.01',
  recorrido: 'M6 3h12a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM7 18h10M9 21h6',
  auriculares: 'M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H5a1 1 0 0 1-1-1zM20 15h-3v5h2a1 1 0 0 0 1-1z',
  bandeja: 'M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 13h5l1 3h6l1-3h5',
  ojo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  arriba: 'M5 15l7-7 7 7',
  abajo: 'M5 9l7 7 7-7',
  reproducir: 'M7 4l13 8-13 8z',
  pausa: 'M7 4h4v16H7zM13 4h4v16h-4z',
  repetir: 'M4 12a8 8 0 0 1 14-5.3M20 4v5h-5M20 12a8 8 0 0 1-14 5.3M4 20v-5h5',
  dificil: 'M12 3l9 16H3zM12 10v4M12 17h.01',
  rayo: 'M13 2L4 14h7l-1 8 9-12h-7z',
  pregunta: 'M9 9a3 3 0 1 1 4.5 2.6c-.9.5-1.5 1.2-1.5 2.4M12 17h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z',
  actualizar: 'M4 4v6h6M20 20v-6h-6M5.5 15a7 7 0 0 0 12.4 2M18.5 9A7 7 0 0 0 6.1 7'
};

function icono(nombre) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'icono');
  const trazo = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  trazo.setAttribute('d', TRAZOS_ICONOS[nombre] || '');
  svg.append(trazo);
  return svg;
}

function botonIcono(nombre, etiqueta, alClick, clase) {
  return el('button', {
    type: 'button', clase: 'boton-icono ' + (clase || ''), title: etiqueta,
    'aria-label': etiqueta, alClick
  }, [icono(nombre)]);
}

/* Avisos breves en la parte inferior de la pantalla. */

let temporizadorAviso = null;

function avisar(mensaje) {
  const caja = document.getElementById('aviso');
  caja.textContent = mensaje;
  caja.classList.add('visible');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => caja.classList.remove('visible'), DURACION_AVISO);
}

/* Ventanas de diálogo propias (no se usan alert ni confirm del navegador). */

function cerrarDialogo() {
  const capa = document.getElementById('capa-dialogo');
  capa.classList.remove('visible');
  vaciar(capa);
}

function abrirDialogo(titulo, contenido, acciones) {
  const capa = document.getElementById('capa-dialogo');
  vaciar(capa);
  const caja = el('div', { clase: 'dialogo', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo }, [
    el('h2', { texto: titulo }),
    contenido,
    el('div', { clase: 'dialogo-acciones' }, acciones)
  ]);
  capa.append(caja);
  capa.classList.add('visible');
  capa.onclick = evento => { if (evento.target === capa) cerrarDialogo(); };
}

function confirmar(titulo, mensaje) {
  return new Promise(resolver => {
    const responder = valor => { cerrarDialogo(); resolver(valor); };
    abrirDialogo(titulo, el('p', { texto: mensaje }), [
      el('button', { type: 'button', clase: 'boton secundario', texto: 'Cancelar', alClick: () => responder(false) }),
      el('button', { type: 'button', clase: 'boton peligro', texto: 'Confirmar', alClick: () => responder(true) })
    ]);
  });
}

function pedirTexto(titulo, valorInicial) {
  return new Promise(resolver => {
    const campo = el('input', { type: 'text', clase: 'campo', value: valorInicial || '', maxlength: '60' });
    const responder = valor => { cerrarDialogo(); resolver(valor); };
    campo.addEventListener('keydown', e => { if (e.key === 'Enter') responder(campo.value.trim()); });
    abrirDialogo(titulo, campo, [
      el('button', { type: 'button', clase: 'boton secundario', texto: 'Cancelar', alClick: () => responder(null) }),
      el('button', { type: 'button', clase: 'boton', texto: 'Aceptar', alClick: () => responder(campo.value.trim()) })
    ]);
    setTimeout(() => campo.focus(), 50);
  });
}

/* Navegación por rutas con el fragmento de la dirección (#/recorrido, #/idea/ID, etc.). La ruta #/leer de la 1.0.0 se redirige al recorrido. */

const VISTAS = {};

function registrarVista(nombre, funcion) {
  VISTAS[nombre] = funcion;
}

function leerRuta() {
  const partes = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  const nombre = partes[0] === 'leer' ? 'recorrido' : partes[0];
  return { nombre: nombre || 'recorrido', parametro: partes.slice(1).join('/') || null };
}

function ir(nombre, parametro) {
  const destino = '#/' + nombre + (parametro ? '/' + encodeURIComponent(parametro) : '');
  if (location.hash === destino) mostrarVistaActual();
  else location.hash = destino;
}

function marcarNavegacion(nombre) {
  document.querySelectorAll('.navegacion button').forEach(b => {
    b.classList.toggle('activo', b.dataset.vista === nombre);
  });
}

async function mostrarVistaActual() {
  const ruta = leerRuta();
  const vista = VISTAS[ruta.nombre] || VISTAS.recorrido;
  const principal = vaciar(document.getElementById('principal'));
  detenerVoz();
  detenerCola();
  marcarNavegacion(seccionDeRuta(ruta.nombre));
  actualizarInsigniaBandeja();
  await vista(principal, ruta.parametro);
  principal.scrollTop = 0;
}

function seccionDeRuta(nombre) {
  const equivalencias = { idea: 'biblioteca', nueva: 'biblioteca', editar: 'biblioteca', historial: 'recorrido' };
  return equivalencias[nombre] || nombre;
}

async function actualizarInsigniaBandeja() {
  const boton = document.querySelector('.navegacion button[data-vista="bandeja"]');
  if (!boton) return;
  const cantidad = (await listarPendientes()).length;
  let insignia = boton.querySelector('.insignia-nav');
  if (!cantidad) { if (insignia) insignia.remove(); return; }
  if (!insignia) { insignia = el('span', { clase: 'insignia-nav' }); boton.append(insignia); }
  insignia.textContent = String(cantidad);
}

function botonNavegacion(vista, nombreIcono, etiqueta) {
  const boton = botonIcono(nombreIcono, etiqueta, () => ir(vista));
  boton.dataset.vista = vista;
  return boton;
}

function armarNavegacion() {
  const nav = document.getElementById('navegacion');
  vaciar(nav);
  nav.append(
    botonNavegacion('recorrido', 'recorrido', 'Recorrido'),
    botonNavegacion('escuchar', 'auriculares', 'Escuchar en cola'),
    botonNavegacion('biblioteca', 'biblioteca', 'Biblioteca'),
    botonNavegacion('bandeja', 'bandeja', 'Bandeja de pendientes'),
    botonNavegacion('ajustes', 'ajustes', 'Ajustes')
  );
}

function encabezado(titulo, extras) {
  return el('header', { clase: 'encabezado' }, [el('h1', { texto: titulo }), el('div', { clase: 'encabezado-extras' }, extras)]);
}

function estadoVacio(mensaje, nombreIcono) {
  return el('div', { clase: 'vacio' }, [icono(nombreIcono || 'leer'), el('p', { texto: mensaje })]);
}
