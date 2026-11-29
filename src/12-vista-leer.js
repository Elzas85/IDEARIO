/* Recorrido: tarjetas a pantalla completa que se pasan deslizando, con preguntas de repaso intercaladas. */

const estadoRecorrido = { secuencia: [], indice: 0, filtro: 'todas' };

function ordenarNoLeidasPrimero(ideas, veces) {
  return mezclar(ideas).sort((a, b) => (veces.get(a.id) || 0) - (veces.get(b.id) || 0));
}

async function ideasParaLeer() {
  const ideas = filtrarIdeas(await listarIdeas(), { filtro: estadoRecorrido.filtro });
  if (ajuste('ordenLectura') === 'aleatorio') return mezclar(ideas);
  return ordenarNoLeidasPrimero(ideas, contarVecesLeida(await todasLasLecturas()));
}

async function ideasParaPreguntar() {
  const vencidos = await repasosVencidos();
  const ideas = await Promise.all(vencidos.map(r => obtenerIdea(r.ideaId)));
  return ideas.filter(i => i && i.estado === ESTADO_IDEA.incorporada && coincideFiltro(i, estadoRecorrido.filtro));
}

function intercalar(lecturas, preguntas, cada) {
  const secuencia = [];
  const pendientes = preguntas.slice();
  lecturas.forEach((idea, n) => {
    secuencia.push({ tipo: 'lectura', idea });
    if ((n + 1) % cada === 0 && pendientes.length) secuencia.push({ tipo: 'pregunta', idea: pendientes.shift() });
  });
  pendientes.forEach(idea => secuencia.push({ tipo: 'pregunta', idea }));
  return secuencia;
}

async function armarSecuencia() {
  const cada = Math.max(1, Number(ajuste('cadaCuantasPregunta')) || 4);
  return intercalar(await ideasParaLeer(), await ideasParaPreguntar(), cada);
}

async function textoProgreso() {
  const hoy = (await lecturasDelDia()).length;
  return hoy + '/' + ajuste('metaDiaria');
}

async function actualizarProgreso() {
  const nodo = document.getElementById('progreso-diario');
  if (nodo) nodo.textContent = await textoProgreso();
}

/* Filtros del recorrido: todas, favoritas, cada tema con tarjetas y cada lista propia. */

function chipFiltro(valor, etiqueta, activo, alElegir) {
  return el('button', { type: 'button', clase: 'chip' + (activo ? ' activo' : ''), texto: etiqueta, alClick: () => alElegir(valor) });
}

function filtroValido(filtro, temas, listas) {
  if (['todas', 'favoritas'].includes(filtro)) return true;
  if (filtro.startsWith('tema:')) return temas.includes(filtro.slice(5));
  return listas.some(l => l.id === filtro);
}

async function filtrosRecorrido(alElegir) {
  const ideas = await listarIdeas();
  const temas = Array.from(new Set(ideas.map(temaDe))).sort((a, b) => a.localeCompare(b, 'es'));
  const listas = await listarColecciones();
  if (!filtroValido(estadoRecorrido.filtro, temas, listas)) estadoRecorrido.filtro = 'todas';
  const actual = estadoRecorrido.filtro;
  return el('div', { clase: 'filtros' }, [
    chipFiltro('todas', 'Todas', actual === 'todas', alElegir),
    chipFiltro('favoritas', '★', actual === 'favoritas', alElegir),
    ...temas.map(t => chipFiltro('tema:' + t, t, actual === 'tema:' + t, alElegir)),
    ...listas.map(l => chipFiltro(l.id, l.nombre, actual === l.id, alElegir))
  ]);
}

/* Tarjeta de lectura. */

async function pintarLectura(zona, idea) {
  zona.append(tarjeta(idea, { alCambiar: () => {} }));
  if (await registrarLectura(idea.id)) actualizarProgreso();
}

/* Tarjeta de pregunta: se responde de memoria, se ve la respuesta y se califica. */

function encabezadoPregunta(idea) {
  return el('p', { clase: 'tarjeta-tema' }, [icono('pregunta'), ' Pregunta · ' + lineaTema(idea)]);
}

function botonCalificacion(idea, calificacion, plazo) {
  return el('button', {
    type: 'button', clase: 'boton-calificacion', title: calificacion.etiqueta, 'aria-label': calificacion.etiqueta,
    alClick: () => calificarYSeguir(idea, calificacion.clave)
  }, [icono(calificacion.icono), el('span', { texto: calificacion.etiqueta }), el('small', { clase: 'tenue', texto: plazo ? textoPlazo(plazo) : '' })]);
}

async function mostrarRespuesta(idea, pregunta, contenedor, botonVer) {
  botonVer.remove();
  const plazos = await vistaPreviaRepaso(idea.id);
  agregarHijos(contenedor, [
    el('p', { clase: 'tarjeta-texto respuesta', texto: pregunta.respuesta }),
    el('button', { type: 'button', clase: 'chip chico', texto: 'Ver la tarjeta completa', alClick: () => ir('idea', idea.id) }),
    el('div', { clase: 'calificaciones' }, CALIFICACIONES.map(c => botonCalificacion(idea, c, plazos[c.clave])))
  ]);
}

async function pintarPregunta(zona, idea) {
  const registro = await leerUno(ALMACENES.repasos, idea.id);
  const pregunta = preguntaDeIdea(idea, registro ? registro.tarjeta.reps : 0);
  const cuerpo = el('div', { clase: 'tarjeta-cuerpo' }, [
    encabezadoPregunta(idea),
    el('h2', { clase: 'tarjeta-titulo', texto: pregunta.pregunta }),
    el('p', { clase: 'tenue', texto: 'Respondé de memoria y después mirá la respuesta.' })
  ]);
  const botonVer = botonIcono('ojo', 'Ver respuesta', () => mostrarRespuesta(idea, pregunta, cuerpo, botonVer), 'grande destacado');
  cuerpo.append(botonVer);
  zona.append(el('article', { clase: 'tarjeta tarjeta-pregunta' }, [cuerpo]));
}

async function calificarYSeguir(idea, clave) {
  const registro = await calificarRepaso(idea.id, clave);
  if (registro && new Date(registro.tarjeta.due).getTime() - Date.now() < 30 * 60000) {
    estadoRecorrido.secuencia.push({ tipo: 'pregunta', idea });
  }
  mover(1);
}

/* Dibujo y movimiento. */

function elementoActual() {
  return estadoRecorrido.secuencia[estadoRecorrido.indice] || null;
}

function contadorPosicion() {
  return (estadoRecorrido.indice + 1) + ' de ' + estadoRecorrido.secuencia.length;
}

function estadoVacioRecorrido() {
  return el('div', { clase: 'vacio' }, [
    icono('recorrido'),
    el('p', { texto: 'No hay tarjetas en esta selección.' }),
    el('div', { clase: 'fila-botones centrada' }, [
      botonIcono('nueva', 'Nueva idea', () => ir('nueva')),
      botonIcono('actualizar', 'Actualizar catálogo', accionActualizarCatalogo)
    ])
  ]);
}

async function pintarActual() {
  const zona = document.getElementById('zona-lectura');
  if (!zona) return;
  detenerVoz();
  vaciar(zona);
  const actual = elementoActual();
  const posicion = document.getElementById('posicion-recorrido');
  if (posicion) posicion.textContent = actual ? contadorPosicion() : '';
  if (!actual) { zona.append(estadoVacioRecorrido()); return; }
  zona.classList.remove('entrando');
  void zona.offsetWidth;
  zona.classList.add('entrando');
  if (actual.tipo === 'pregunta') await pintarPregunta(zona, actual.idea);
  else await pintarLectura(zona, actual.idea);
}

function mover(paso) {
  const total = estadoRecorrido.secuencia.length;
  if (!total) return;
  const nuevo = estadoRecorrido.indice + paso;
  if (nuevo < 0) { avisar('Es la primera tarjeta.'); return; }
  if (nuevo >= total) { avisar('Terminó el recorrido. Podés mezclar para empezar otro.'); return; }
  estadoRecorrido.indice = nuevo;
  pintarActual();
}

function activarDeslizamiento(zona) {
  let inicioX = null;
  let inicioY = null;
  zona.addEventListener('touchstart', e => { inicioX = e.touches[0].clientX; inicioY = e.touches[0].clientY; }, { passive: true });
  zona.addEventListener('touchend', e => {
    if (inicioY === null) return;
    const dx = e.changedTouches[0].clientX - inicioX;
    const dy = e.changedTouches[0].clientY - inicioY;
    inicioX = null;
    inicioY = null;
    if (Math.abs(dy) > UMBRAL_DESLIZAMIENTO && Math.abs(dy) > Math.abs(dx)) mover(dy < 0 ? 1 : -1);
    else if (Math.abs(dx) > UMBRAL_DESLIZAMIENTO && Math.abs(dx) > Math.abs(dy)) mover(dx < 0 ? 1 : -1);
  });
}

function teclaEnLectura(evento) {
  if (leerRuta().nombre !== 'recorrido') return;
  if (document.getElementById('capa-dialogo').classList.contains('visible')) return;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
  if (evento.key === 'ArrowDown' || evento.key === 'ArrowRight') { evento.preventDefault(); mover(1); }
  if (evento.key === 'ArrowUp' || evento.key === 'ArrowLeft') { evento.preventDefault(); mover(-1); }
}

async function reiniciarRecorrido() {
  estadoRecorrido.secuencia = await armarSecuencia();
  estadoRecorrido.indice = 0;
  await pintarActual();
}

function elegirFiltroRecorrido(valor) {
  estadoRecorrido.filtro = valor;
  ir('recorrido');
}

function controlesRecorrido() {
  return el('div', { clase: 'controles-lectura' }, [
    botonIcono('arriba', 'Tarjeta anterior', () => mover(-1)),
    el('span', { id: 'posicion-recorrido', clase: 'tenue posicion' }),
    botonIcono('abajo', 'Tarjeta siguiente', () => mover(1), 'destacado')
  ]);
}

registrarVista('recorrido', async principal => {
  const progreso = el('button', {
    type: 'button', id: 'progreso-diario', clase: 'insignia', title: 'Leídas hoy / meta diaria. Abre el historial',
    texto: await textoProgreso(), alClick: () => ir('historial')
  });
  const zona = el('div', { id: 'zona-lectura', clase: 'zona-lectura' });
  principal.append(
    encabezado('Recorrido', [progreso, botonIcono('mezclar', 'Mezclar de nuevo', () => reiniciarRecorrido())]),
    await filtrosRecorrido(elegirFiltroRecorrido),
    zona,
    controlesRecorrido()
  );
  activarDeslizamiento(zona);
  await reiniciarRecorrido();
});
