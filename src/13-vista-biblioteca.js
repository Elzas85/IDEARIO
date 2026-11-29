/* Biblioteca: búsqueda, filtros por tema, lista propia y etiqueta, gestión de listas y detalle de cada idea. */

const estadoBiblioteca = { filtro: 'todas', etiqueta: null, consulta: '' };

function aplicarParametroBiblioteca(parametro) {
  if (!parametro) return;
  if (parametro.startsWith('etiqueta:')) {
    estadoBiblioteca.etiqueta = parametro.slice('etiqueta:'.length);
    estadoBiblioteca.filtro = 'todas';
  }
}

function filaIdea(idea) {
  const fuente = lineaFuente(idea);
  return el('button', { type: 'button', clase: 'fila-idea', alClick: () => ir('idea', idea.id) }, [
    el('span', { clase: 'fila-tema', texto: lineaTema(idea) }),
    el('span', { clase: 'fila-titulo' }, [idea.favorita ? el('span', { clase: 'marca-favorita', texto: '★ ' }) : null, idea.titulo]),
    el('span', { clase: 'fila-extracto tenue', texto: recortar(idea.texto, 110) }),
    fuente ? el('span', { clase: 'fila-fuente', texto: fuente }) : null
  ]);
}

function pintarListaIdeas(contenedor, ideas) {
  vaciar(contenedor);
  const visibles = filtrarIdeas(ideas, estadoBiblioteca);
  contenedor.append(el('p', { clase: 'tenue cantidad', texto: visibles.length + (visibles.length === 1 ? ' idea' : ' ideas') }));
  if (!visibles.length) { contenedor.append(estadoVacio('No hay ideas que coincidan.', 'buscar')); return; }
  visibles.forEach(i => contenedor.append(filaIdea(i)));
}

function campoBusqueda(alCambiar) {
  const campo = el('input', {
    type: 'search', clase: 'campo', placeholder: 'Buscar en título, texto, tema, preguntas o etiquetas',
    value: estadoBiblioteca.consulta, 'aria-label': 'Buscar'
  });
  campo.addEventListener('input', () => { estadoBiblioteca.consulta = campo.value; alCambiar(); });
  return el('div', { clase: 'busqueda' }, [icono('buscar'), campo]);
}

function chipColeccion(valor, texto, cantidad) {
  const activo = estadoBiblioteca.filtro === valor;
  return el('button', {
    type: 'button', clase: 'chip' + (activo ? ' activo' : ''),
    alClick: () => { estadoBiblioteca.filtro = valor; ir('biblioteca'); }
  }, [texto, el('span', { clase: 'chip-cantidad', texto: String(cantidad) })]);
}

async function accionNuevaColeccion() {
  const nombre = await pedirTexto('Nueva lista');
  if (!nombre) return;
  const coleccion = await crearColeccion(nombre);
  estadoBiblioteca.filtro = coleccion.id;
  ir('biblioteca');
}

async function accionRenombrarColeccion(coleccion) {
  const nombre = await pedirTexto('Renombrar lista', coleccion.nombre);
  if (!nombre) return;
  await renombrarColeccion(coleccion.id, nombre);
  ir('biblioteca');
}

async function accionBorrarColeccion(coleccion) {
  const ok = await confirmar('Borrar lista', 'Se borra la lista "' + coleccion.nombre + '". Las tarjetas que contiene no se borran.');
  if (!ok) return;
  await borrarColeccion(coleccion.id);
  estadoBiblioteca.filtro = 'todas';
  avisar('Lista borrada.');
  ir('biblioteca');
}

function herramientasColeccion(colecciones) {
  const elegida = colecciones.find(c => c.id === estadoBiblioteca.filtro);
  if (!elegida) return null;
  return el('div', { clase: 'herramientas-coleccion' }, [
    el('span', { clase: 'tenue', texto: elegida.nombre }),
    botonIcono('editar', 'Renombrar lista', () => accionRenombrarColeccion(elegida)),
    botonIcono('borrar', 'Borrar lista', () => accionBorrarColeccion(elegida), 'peligro')
  ]);
}

function barraTemas(ideas, temas) {
  return el('div', { clase: 'filtros' }, [
    chipColeccion('todas', 'Todas', ideas.length),
    chipColeccion('favoritas', '★', ideas.filter(i => i.favorita).length),
    ...temas.map(t => chipColeccion('tema:' + t, t, ideas.filter(i => temaDe(i) === t).length))
  ]);
}

function barraColecciones(ideas, colecciones) {
  return el('div', { clase: 'filtros' }, [
    el('span', { clase: 'tenue etiqueta-fila', texto: 'Listas' }),
    ...colecciones.map(c => chipColeccion(c.id, c.nombre, contarPorColeccion(ideas, c.id))),
    botonIcono('nueva', 'Nueva lista', accionNuevaColeccion, 'chico')
  ]);
}

function chipEtiqueta(etiqueta) {
  const activa = estadoBiblioteca.etiqueta && normalizarTexto(estadoBiblioteca.etiqueta) === normalizarTexto(etiqueta);
  return el('button', {
    type: 'button', clase: 'chip chico' + (activa ? ' activo' : ''), texto: '#' + etiqueta,
    alClick: () => { estadoBiblioteca.etiqueta = activa ? null : etiqueta; ir('biblioteca'); }
  });
}

function barraEtiquetas(ideas) {
  const etiquetas = etiquetasDe(ideas);
  if (!etiquetas.length) return null;
  return el('div', { clase: 'filtros etiquetas-filtro' }, etiquetas.map(chipEtiqueta));
}

function validarFiltroBiblioteca(colecciones, temas) {
  const filtro = estadoBiblioteca.filtro;
  const valido = ['todas', 'favoritas'].includes(filtro) ||
    (filtro.startsWith('tema:') && temas.includes(filtro.slice(5))) ||
    colecciones.some(c => c.id === filtro);
  if (!valido) estadoBiblioteca.filtro = 'todas';
}

registrarVista('biblioteca', async (principal, parametro) => {
  aplicarParametroBiblioteca(parametro);
  const ideas = await listarIdeas();
  const colecciones = await listarColecciones();
  const temas = Array.from(new Set(ideas.map(temaDe))).sort((a, b) => a.localeCompare(b, 'es'));
  validarFiltroBiblioteca(colecciones, temas);
  const lista = el('div', { clase: 'lista-ideas' });
  agregarHijos(principal, [
    encabezado('Biblioteca', [botonIcono('nueva', 'Nueva idea', () => ir('nueva'), 'destacado')]),
    campoBusqueda(() => pintarListaIdeas(lista, ideas)),
    barraTemas(ideas, temas),
    barraColecciones(ideas, colecciones),
    herramientasColeccion(colecciones),
    barraEtiquetas(ideas),
    lista
  ]);
  pintarListaIdeas(lista, ideas);
});

function fechaCorta(iso) {
  return new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });
}

registrarVista('idea', async (principal, id) => {
  const idea = id ? await obtenerIdea(id) : null;
  principal.append(encabezado('Idea', [botonIcono('anterior', 'Volver a la biblioteca', () => ir('biblioteca'))]));
  if (!idea) { principal.append(estadoVacio('La idea no existe o fue borrada.', 'buscar')); return; }
  agregarHijos(principal, [
    idea.estado === ESTADO_IDEA.pendiente ? el('p', { clase: 'aviso-pendiente', texto: 'Pendiente de aprobación: está en la bandeja.' }) : null,
    tarjeta(idea, { conBorrar: true }),
    bloquePreguntas(idea),
    el('p', { clase: 'tenue fechas', texto: 'Creada el ' + fechaCorta(idea.creada) + ' · Editada el ' + fechaCorta(idea.editada) })
  ]);
});

function bloquePreguntas(idea) {
  if (!(idea.preguntas || []).length) return null;
  const detalle = el('details', { clase: 'preguntas-idea' }, [el('summary', { texto: 'Preguntas de repaso (' + idea.preguntas.length + ')' })]);
  idea.preguntas.forEach(p => detalle.append(el('p', {}, [el('strong', { texto: p.pregunta }), el('br'), p.respuesta])));
  return detalle;
}
