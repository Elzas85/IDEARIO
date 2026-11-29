/* Tarjeta de idea y sus acciones, compartidas por la lectura y el detalle. */

function lineaFuente(idea) {
  const partes = [idea.fuente, idea.autor].filter(Boolean);
  return partes.length ? partes.join(' · ') : null;
}

function chipsEtiquetas(idea) {
  if (!(idea.etiquetas || []).length) return null;
  return el('div', { clase: 'etiquetas' }, idea.etiquetas.map(e =>
    el('button', { type: 'button', clase: 'chip chico', texto: '#' + e, alClick: () => ir('biblioteca', 'etiqueta:' + e) })
  ));
}

function enlaceFuente(idea) {
  const url = enlaceSeguro(idea.enlace);
  if (!url) return null;
  return el('a', { clase: 'enlace-fuente', href: url, target: '_blank', rel: 'noopener noreferrer' }, [
    icono('enlace'), el('span', { texto: new URL(url).hostname })
  ]);
}

function lineaTema(idea) {
  return [temaDe(idea), idea.subtema].filter(Boolean).join(' · ');
}

function fechaDeVigencia(clave) {
  return /^\d{4}-\d{2}-\d{2}$/.test(clave || '') ? fechaDesdeClave(clave).toLocaleDateString('es-AR') : null;
}

function lineaVigencia(idea) {
  const fecha = fechaDeVigencia(idea.vigencia);
  return fecha ? el('p', { clase: 'tarjeta-vigencia', texto: 'Verificado el ' + fecha }) : null;
}

function enlaceRelacionada(idea) {
  return el('button', { type: 'button', clase: 'chip chico', texto: recortar(idea.titulo, 40), alClick: () => ir('idea', idea.id) });
}

/* Las relacionadas se cargan después de dibujar la tarjeta, para no demorar su aparición. */
function bloqueRelacionadas(idea) {
  if (!(idea.vinculos || []).length) return null;
  const caja = el('div', { clase: 'relacionadas' });
  Promise.all(idea.vinculos.map(obtenerIdea)).then(lista => {
    const validas = lista.filter(i => i && i.estado === ESTADO_IDEA.incorporada);
    if (!validas.length) { caja.remove(); return; }
    agregarHijos(caja, [el('span', { clase: 'tenue', texto: 'Relacionadas:' }), ...validas.map(enlaceRelacionada)]);
  });
  return caja;
}

function cuerpoTarjeta(idea) {
  const fuente = lineaFuente(idea);
  return [
    el('p', { clase: 'tarjeta-tema', texto: lineaTema(idea) }),
    el('h2', { clase: 'tarjeta-titulo', texto: idea.titulo }),
    el('p', { clase: 'tarjeta-texto', texto: idea.texto }),
    chipsEtiquetas(idea),
    fuente ? el('p', { clase: 'tarjeta-fuente', texto: fuente }) : null,
    enlaceFuente(idea),
    lineaVigencia(idea),
    bloqueRelacionadas(idea)
  ];
}

function textoParaCompartir(idea) {
  return [idea.titulo, '', idea.texto, '', lineaFuente(idea) || '', enlaceSeguro(idea.enlace) || '']
    .join('\n').trim();
}

async function compartirIdea(idea) {
  const texto = textoParaCompartir(idea);
  try {
    if (navigator.share) { await navigator.share({ title: idea.titulo, text: texto }); return; }
    await navigator.clipboard.writeText(texto);
    avisar('Idea copiada al portapapeles.');
  } catch (e) {
    if (e && e.name !== 'AbortError') avisar('No se pudo compartir la idea.');
  }
}

function casillaColeccion(idea, coleccion) {
  const marcada = (idea.colecciones || []).includes(coleccion.id);
  const casilla = el('input', { type: 'checkbox', checked: marcada });
  casilla.addEventListener('change', async () => {
    const actualizada = await alternarColeccionDeIdea(idea.id, coleccion.id);
    idea.colecciones = actualizada.colecciones;
  });
  return el('label', { clase: 'opcion' }, [casilla, el('span', { texto: coleccion.nombre })]);
}

async function nuevaColeccionDesdeDialogo(idea, alCambiar) {
  const nombre = await pedirTexto('Nueva lista');
  if (!nombre) return elegirColecciones(idea, alCambiar);
  const coleccion = await crearColeccion(nombre);
  const actualizada = await alternarColeccionDeIdea(idea.id, coleccion.id);
  idea.colecciones = actualizada.colecciones;
  return elegirColecciones(idea, alCambiar);
}

async function elegirColecciones(idea, alCambiar) {
  const colecciones = await listarColecciones();
  const lista = el('div', { clase: 'lista-opciones' },
    colecciones.length ? colecciones.map(c => casillaColeccion(idea, c)) : el('p', { clase: 'tenue', texto: 'Todavía no hay listas.' })
  );
  abrirDialogo('Agregar a una lista', lista, [
    el('button', { type: 'button', clase: 'boton secundario', texto: 'Nueva lista', alClick: () => nuevaColeccionDesdeDialogo(idea, alCambiar) }),
    el('button', { type: 'button', clase: 'boton', texto: 'Listo', alClick: () => { cerrarDialogo(); alCambiar && alCambiar(); } })
  ]);
}

function botonFavorita(idea) {
  const boton = botonIcono('estrella', 'Favorita', async () => {
    const actualizada = await alternarFavorita(idea.id);
    idea.favorita = actualizada.favorita;
    boton.classList.toggle('encendido', idea.favorita);
  }, idea.favorita ? 'encendido' : '');
  return boton;
}

function botonVoz(idea) {
  if (!vozDisponible()) return null;
  const boton = botonIcono('voz', 'Escuchar', () => {
    if (estaHablando()) { detenerVoz(); boton.classList.remove('encendido'); return; }
    boton.classList.add('encendido');
    leerEnVoz(idea, () => boton.classList.remove('encendido'));
  });
  return boton;
}

function botonColecciones(idea, alCambiar) {
  return botonIcono('coleccion', 'Agregar a una lista', () => elegirColecciones(idea, alCambiar),
    (idea.colecciones || []).length ? 'encendido' : '');
}

async function borrarConConfirmacion(idea) {
  const ok = await confirmar('Borrar idea', 'Se borra "' + recortar(idea.titulo, 60) + '" y su historial de lectura. Esta acción no se puede deshacer.');
  if (!ok) return;
  await registrarDescarte(idea.id);
  await borrarIdea(idea.id);
  avisar('Idea borrada.');
  ir('biblioteca');
}

function accionesTarjeta(idea, opciones) {
  const o = opciones || {};
  return el('div', { clase: 'tarjeta-acciones' }, [
    botonFavorita(idea),
    botonColecciones(idea, o.alCambiar),
    botonVoz(idea),
    botonIcono('compartir', 'Compartir', () => compartirIdea(idea)),
    botonIcono('editar', 'Editar', () => ir('editar', idea.id)),
    o.conBorrar ? botonIcono('borrar', 'Borrar', () => borrarConConfirmacion(idea), 'peligro') : null
  ]);
}

function tarjeta(idea, opciones) {
  return el('article', { clase: 'tarjeta' }, [
    el('div', { clase: 'tarjeta-cuerpo' }, cuerpoTarjeta(idea)),
    accionesTarjeta(idea, opciones)
  ]);
}
