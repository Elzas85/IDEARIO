/* Escuchar en cola: reproducción en voz alta de varias tarjetas seguidas, por tema, subtema o lista propia. */

const estadoCola = { ideas: [], indice: 0, sonando: false, filtro: 'todas' };

function detenerCola() {
  estadoCola.sonando = false;
  detenerVoz();
}

async function opcionesDeCola() {
  const ideas = await listarIdeas();
  const opciones = [['todas', 'Todas las tarjetas'], ['favoritas', 'Favoritas']];
  const temas = Array.from(new Set(ideas.map(temaDe))).sort((a, b) => a.localeCompare(b, 'es'));
  temas.forEach(t => {
    opciones.push(['tema:' + t, 'Tema: ' + t]);
    subtemasDe(ideas, t).forEach(s => opciones.push(['subtema:' + t + '|' + s, '   ' + t + ' · ' + s]));
  });
  (await listarColecciones()).forEach(l => opciones.push([l.id, 'Lista: ' + l.nombre]));
  return opciones;
}

async function cargarCola() {
  estadoCola.ideas = filtrarIdeas(await listarIdeas(), { filtro: estadoCola.filtro });
  estadoCola.indice = 0;
}

function ideaEnCola() {
  return estadoCola.ideas[estadoCola.indice] || null;
}

function informarSesionMultimedia(idea) {
  if (!('mediaSession' in navigator) || !window.MediaMetadata) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: idea.titulo, artist: lineaTema(idea), album: NOMBRE_APP });
  } catch (e) { /* La sesión multimedia es opcional. */ }
}

function pintarCola() {
  const caja = document.getElementById('cola-actual');
  if (!caja) return;
  vaciar(caja);
  const idea = ideaEnCola();
  if (!idea) { caja.append(estadoVacio('No hay tarjetas en esta selección.', 'auriculares')); return; }
  agregarHijos(caja, [
    el('p', { clase: 'tenue posicion', texto: (estadoCola.indice + 1) + ' de ' + estadoCola.ideas.length }),
    tarjeta(idea, {})
  ]);
  const boton = document.getElementById('boton-reproducir');
  if (boton) vaciar(boton).append(icono(estadoCola.sonando ? 'pausa' : 'reproducir'));
}

function reproducirActual() {
  const idea = ideaEnCola();
  if (!idea) { detenerCola(); pintarCola(); return; }
  informarSesionMultimedia(idea);
  registrarLectura(idea.id);
  leerEnVoz(idea, () => {
    if (!estadoCola.sonando) return;
    if (estadoCola.indice >= estadoCola.ideas.length - 1) { detenerCola(); pintarCola(); avisar('Terminó la cola.'); return; }
    estadoCola.indice++;
    pintarCola();
    reproducirActual();
  });
}

function alternarReproduccion() {
  if (!vozDisponible()) { avisar('Este dispositivo no tiene síntesis de voz disponible.'); return; }
  if (estadoCola.sonando) { detenerCola(); pintarCola(); return; }
  estadoCola.sonando = true;
  pintarCola();
  reproducirActual();
}

function saltar(paso) {
  const nuevo = estadoCola.indice + paso;
  if (nuevo < 0 || nuevo >= estadoCola.ideas.length) return;
  estadoCola.indice = nuevo;
  pintarCola();
  if (estadoCola.sonando) { detenerVoz(); reproducirActual(); }
}

function controlesCola() {
  return el('div', { clase: 'controles-lectura' }, [
    botonIcono('anterior', 'Tarjeta anterior', () => saltar(-1)),
    el('button', { type: 'button', id: 'boton-reproducir', clase: 'boton-icono grande destacado', title: 'Reproducir o pausar', 'aria-label': 'Reproducir o pausar', alClick: alternarReproduccion }, [icono('reproducir')]),
    botonIcono('siguiente', 'Tarjeta siguiente', () => saltar(1))
  ]);
}

async function selectorDeCola() {
  const control = el('select', { clase: 'campo', 'aria-label': 'Qué escuchar' }, (await opcionesDeCola()).map(([valor, texto]) =>
    el('option', { value: valor, texto, selected: valor === estadoCola.filtro })
  ));
  control.addEventListener('change', async () => {
    detenerCola();
    estadoCola.filtro = control.value;
    await cargarCola();
    pintarCola();
  });
  return control;
}

registrarVista('escuchar', async principal => {
  await cargarCola();
  principal.append(
    encabezado('Escuchar'),
    await selectorDeCola(),
    controlesCola(),
    el('div', { id: 'cola-actual', clase: 'cola-actual' })
  );
  pintarCola();
});
