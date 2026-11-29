/* Ideas (tarjetas): alta, modificación, baja, consulta, validación y búsqueda. */

function ideaVacia() {
  return {
    id: crearId(),
    tema: '',
    subtema: '',
    titulo: '',
    texto: '',
    preguntas: [],
    fuente: '',
    autor: '',
    enlace: '',
    vigencia: '',
    etiquetas: [],
    colecciones: [],
    vinculos: [],
    favorita: false,
    estado: ESTADO_IDEA.incorporada,
    origen: 'propia',
    creada: ahoraIso(),
    editada: ahoraIso()
  };
}

/* Completa los campos que faltan en ideas guardadas con versiones anteriores. */
function normalizarIdea(idea) {
  const base = ideaVacia();
  const completa = Object.assign(base, idea);
  completa.preguntas = (completa.preguntas || []).filter(p => p && (p.pregunta || p.respuesta));
  completa.etiquetas = completa.etiquetas || [];
  completa.colecciones = completa.colecciones || [];
  completa.vinculos = completa.vinculos || [];
  if (!completa.estado) completa.estado = ESTADO_IDEA.incorporada;
  return completa;
}

function temaDe(idea) {
  return String(idea.tema || '').trim() || SIN_TEMA;
}

function contarPalabras(texto) {
  return String(texto || '').trim().split(/\s+/).filter(Boolean).length;
}

function preguntaIncompleta(p) {
  return !!(String(p.pregunta || '').trim()) !== !!(String(p.respuesta || '').trim());
}

function validarIdea(idea) {
  const errores = [];
  if (!String(idea.titulo || '').trim()) errores.push('Falta el título.');
  if (!String(idea.texto || '').trim()) errores.push('Falta el texto de la idea.');
  if (contarPalabras(idea.texto) > MAXIMO_PALABRAS) errores.push('El texto supera las ' + MAXIMO_PALABRAS + ' palabras.');
  if (idea.enlace && !enlaceSeguro(idea.enlace)) errores.push('El enlace no es válido (debe empezar con http o https).');
  if ((idea.preguntas || []).some(preguntaIncompleta)) errores.push('Cada pregunta necesita su respuesta.');
  return errores;
}

async function guardarIdea(idea) {
  const registro = Object.assign(normalizarIdea(idea), { editada: ahoraIso() });
  await guardarUno(ALMACENES.ideas, registro);
  return registro;
}

async function obtenerIdea(id) {
  const idea = await leerUno(ALMACENES.ideas, id);
  return idea ? normalizarIdea(idea) : null;
}

async function listarTodasLasIdeas() {
  const ideas = (await leerTodos(ALMACENES.ideas)).map(normalizarIdea);
  return ideas.sort((a, b) => b.creada.localeCompare(a.creada));
}

async function listarIdeas() {
  return (await listarTodasLasIdeas()).filter(i => i.estado === ESTADO_IDEA.incorporada);
}

async function listarPendientes() {
  return (await listarTodasLasIdeas()).filter(i => i.estado === ESTADO_IDEA.pendiente);
}

async function borrarIdea(id) {
  await borrarUno(ALMACENES.ideas, id);
  await borrarLecturasDeIdea(id);
  await borrarRepaso(id);
}

async function aprobarIdea(id) {
  const idea = await obtenerIdea(id);
  if (!idea) return null;
  idea.estado = ESTADO_IDEA.incorporada;
  return guardarIdea(idea);
}

async function alternarFavorita(id) {
  const idea = await obtenerIdea(id);
  if (!idea) return null;
  idea.favorita = !idea.favorita;
  return guardarIdea(idea);
}

async function alternarColeccionDeIdea(id, coleccionId) {
  const idea = await obtenerIdea(id);
  if (!idea) return null;
  const lista = new Set(idea.colecciones || []);
  if (lista.has(coleccionId)) lista.delete(coleccionId); else lista.add(coleccionId);
  idea.colecciones = Array.from(lista);
  return guardarIdea(idea);
}

function textoBuscableDeIdea(idea) {
  return normalizarTexto([
    idea.titulo, idea.texto, idea.fuente, idea.autor, idea.tema, idea.subtema,
    (idea.etiquetas || []).join(' '),
    (idea.preguntas || []).map(p => p.pregunta + ' ' + p.respuesta).join(' ')
  ].join(' '));
}

function coincideBusqueda(idea, consulta) {
  const palabras = normalizarTexto(consulta).split(/\s+/).filter(Boolean);
  if (!palabras.length) return true;
  const texto = textoBuscableDeIdea(idea);
  return palabras.every(p => texto.includes(p));
}

/* Filtros: 'todas', 'favoritas', 'tema:<nombre>', 'subtema:<tema>|<subtema>' o el id de una lista. */
function coincideFiltro(idea, filtro) {
  if (!filtro || filtro === 'todas') return true;
  if (filtro === 'favoritas') return !!idea.favorita;
  if (filtro.startsWith('tema:')) return temaDe(idea) === filtro.slice(5);
  if (filtro.startsWith('subtema:')) {
    const [tema, subtema] = filtro.slice(8).split('|');
    return temaDe(idea) === tema && (idea.subtema || '') === subtema;
  }
  return (idea.colecciones || []).includes(filtro);
}

function coincideEtiqueta(idea, etiqueta) {
  if (!etiqueta) return true;
  return (idea.etiquetas || []).some(e => normalizarTexto(e) === normalizarTexto(etiqueta));
}

function filtrarIdeas(ideas, criterio) {
  return ideas.filter(i =>
    coincideFiltro(i, criterio.filtro) &&
    coincideEtiqueta(i, criterio.etiqueta) &&
    coincideBusqueda(i, criterio.consulta)
  );
}

function etiquetasDe(ideas) {
  const mapa = new Map();
  ideas.forEach(i => (i.etiquetas || []).forEach(e => {
    const clave = normalizarTexto(e);
    if (!mapa.has(clave)) mapa.set(clave, e);
  }));
  return Array.from(mapa.values()).sort((a, b) => a.localeCompare(b, 'es'));
}

function subtemasDe(ideas, tema) {
  const conjunto = new Set(ideas.filter(i => temaDe(i) === tema && i.subtema).map(i => i.subtema));
  return Array.from(conjunto).sort((a, b) => a.localeCompare(b, 'es'));
}
