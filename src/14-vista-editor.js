/* Editor de ideas: alta y modificación, con tema, subtema, preguntas de repaso, vigencia y relacionadas. */

function campoFormulario(etiqueta, control, ayuda) {
  return el('label', { clase: 'grupo' }, [
    el('span', { clase: 'grupo-etiqueta', texto: etiqueta }),
    control,
    ayuda ? el('span', { clase: 'grupo-ayuda tenue' }, ayuda) : null
  ]);
}

function entrada(nombre, valor, extras) {
  return el('input', Object.assign({ type: 'text', clase: 'campo', name: nombre, value: valor || '' }, extras || {}));
}

function textoContador(palabras) {
  const exceso = palabras > MAXIMO_PALABRAS;
  return palabras + ' de ' + MAXIMO_PALABRAS + ' palabras como máximo' + (exceso ? ': hay que acortarla' : '');
}

function areaTexto(valor) {
  const area = el('textarea', { clase: 'campo area', name: 'texto', rows: '7' });
  area.value = valor || '';
  const contador = el('span', { texto: textoContador(contarPalabras(area.value)) });
  area.addEventListener('input', () => {
    const n = contarPalabras(area.value);
    contador.textContent = textoContador(n);
    contador.classList.toggle('texto-peligro', n > MAXIMO_PALABRAS);
  });
  return { area, contador };
}

function selectorTema(temas, actual) {
  const nombres = Array.from(new Set(temas.concat(actual ? [actual] : [])));
  const control = el('select', { clase: 'campo', name: 'tema' }, [
    el('option', { value: '', texto: SIN_TEMA }),
    ...nombres.map(n => el('option', { value: n, texto: n, selected: n === actual })),
    el('option', { value: '__nuevo__', texto: 'Nuevo tema…' })
  ]);
  control.addEventListener('change', async () => {
    if (control.value !== '__nuevo__') return;
    const nombre = await pedirTexto('Nuevo tema');
    if (!nombre) { control.value = actual || ''; return; }
    await crearTema(nombre);
    control.insertBefore(el('option', { value: nombre, texto: nombre }), control.lastChild);
    control.value = nombre;
  });
  return control;
}

function filaPregunta(n, pregunta) {
  const p = pregunta || {};
  return el('div', { clase: 'fila-pregunta' }, [
    entrada('pregunta' + n, p.pregunta, { placeholder: 'Pregunta ' + (n + 1) }),
    el('textarea', { clase: 'campo', name: 'respuesta' + n, rows: '2', placeholder: 'Respuesta' }, [p.respuesta || ''])
  ]);
}

function bloquePreguntasEditor(preguntas) {
  const filas = [];
  for (let n = 0; n < MAXIMO_PREGUNTAS; n++) filas.push(filaPregunta(n, (preguntas || [])[n]));
  return el('fieldset', { clase: 'grupo' }, [
    el('legend', { clase: 'grupo-etiqueta', texto: 'Preguntas de repaso' }),
    el('span', { clase: 'grupo-ayuda tenue', texto: 'Hasta ' + MAXIMO_PREGUNTAS + '. Si no se carga ninguna, el repaso pregunta qué se recuerda de la tarjeta.' }),
    ...filas
  ]);
}

function casillasColecciones(colecciones, elegidas) {
  if (!colecciones.length) return el('p', { clase: 'tenue', texto: 'Todavía no hay listas. Se crean desde la biblioteca o desde la tarjeta.' });
  return el('div', { clase: 'lista-opciones' }, colecciones.map(c =>
    el('label', { clase: 'opcion' }, [
      el('input', { type: 'checkbox', name: 'coleccion', value: c.id, checked: elegidas.includes(c.id) }),
      el('span', { texto: c.nombre })
    ])
  ));
}

function casillasRelacionadas(otras, elegidas) {
  if (!otras.length) return el('p', { clase: 'tenue', texto: 'No hay otras tarjetas para relacionar.' });
  return el('div', { clase: 'lista-opciones' }, otras.map(i =>
    el('label', { clase: 'opcion' }, [
      el('input', { type: 'checkbox', name: 'vinculo', value: i.id, checked: elegidas.includes(i.id) }),
      el('span', { texto: recortar(i.titulo, 60) + ' (' + temaDe(i) + ')' })
    ])
  ));
}

function leerPreguntas(datos) {
  const preguntas = [];
  for (let n = 0; n < MAXIMO_PREGUNTAS; n++) {
    const pregunta = String(datos.get('pregunta' + n) || '').trim();
    const respuesta = String(datos.get('respuesta' + n) || '').trim();
    if (pregunta || respuesta) preguntas.push({ pregunta, respuesta });
  }
  return preguntas;
}

function leerFormulario(formulario, base) {
  const datos = new FormData(formulario);
  return Object.assign({}, base, {
    tema: String(datos.get('tema') || '').replace('__nuevo__', '').trim(),
    subtema: String(datos.get('subtema') || '').trim(),
    titulo: String(datos.get('titulo') || '').trim(),
    texto: String(datos.get('texto') || '').trim(),
    preguntas: leerPreguntas(datos),
    fuente: String(datos.get('fuente') || '').trim(),
    autor: String(datos.get('autor') || '').trim(),
    enlace: String(datos.get('enlace') || '').trim(),
    vigencia: String(datos.get('vigencia') || '').trim(),
    etiquetas: separarEtiquetas(datos.get('etiquetas')),
    colecciones: datos.getAll('coleccion').map(String),
    vinculos: datos.getAll('vinculo').map(String)
  });
}

async function enviarFormulario(evento, base, esNueva) {
  evento.preventDefault();
  const idea = leerFormulario(evento.target, base);
  const errores = validarIdea(idea);
  if (errores.length) { avisar(errores.join(' ')); return; }
  if (!esNueva && idea.origen === 'catalogo') idea.editadaPorUsuario = true;
  if (idea.tema) await crearTema(idea.tema);
  const guardada = await guardarIdea(idea);
  avisar(esNueva ? 'Idea guardada.' : 'Cambios guardados.');
  ir('idea', guardada.id);
}

function armarFormulario(idea, datos, esNueva) {
  const texto = areaTexto(idea.texto);
  const formulario = el('form', { clase: 'formulario', autocomplete: 'off' }, [
    campoFormulario('Tema', selectorTema(datos.temas, idea.tema)),
    campoFormulario('Subtema', entrada('subtema', idea.subtema, { placeholder: 'Opcional' })),
    campoFormulario('Título', entrada('titulo', idea.titulo, { maxlength: '120', required: true })),
    campoFormulario('Concepto', texto.area, [texto.contador]),
    bloquePreguntasEditor(idea.preguntas),
    campoFormulario('Fuente', entrada('fuente', idea.fuente, { placeholder: 'Ley, fallo, libro, artículo, organismo…' })),
    campoFormulario('Autor', entrada('autor', idea.autor)),
    campoFormulario('Enlace', entrada('enlace', idea.enlace, { type: 'url', placeholder: 'https://' })),
    campoFormulario('Verificado el', entrada('vigencia', idea.vigencia || fechaLocal(), { type: 'date' })),
    campoFormulario('Etiquetas', entrada('etiquetas', (idea.etiquetas || []).join(', ')), ['Separadas por coma']),
    el('fieldset', { clase: 'grupo' }, [el('legend', { clase: 'grupo-etiqueta', texto: 'Listas' }), casillasColecciones(datos.colecciones, idea.colecciones || [])]),
    el('details', { clase: 'grupo' }, [el('summary', { clase: 'grupo-etiqueta', texto: 'Tarjetas relacionadas' }), casillasRelacionadas(datos.otras, idea.vinculos || [])]),
    el('div', { clase: 'acciones-formulario' }, [
      botonIcono('cerrar', 'Cancelar', () => (esNueva ? ir('biblioteca') : ir('idea', idea.id)), 'secundario'),
      el('button', { type: 'submit', clase: 'boton-icono destacado', title: 'Guardar', 'aria-label': 'Guardar' }, [icono('guardar')])
    ])
  ]);
  formulario.addEventListener('submit', e => enviarFormulario(e, idea, esNueva));
  return formulario;
}

async function datosDelEditor(idea) {
  const todas = await listarTodasLasIdeas();
  return {
    temas: (await listarTemas()).map(t => t.nombre),
    colecciones: await listarColecciones(),
    otras: todas.filter(i => i.id !== idea.id && i.estado === ESTADO_IDEA.incorporada)
  };
}

async function mostrarEditor(principal, idea, esNueva) {
  principal.append(encabezado(esNueva ? 'Nueva idea' : 'Editar idea'), armarFormulario(idea, await datosDelEditor(idea), esNueva));
}

registrarVista('nueva', async principal => mostrarEditor(principal, ideaVacia(), true));

registrarVista('editar', async (principal, id) => {
  const idea = id ? await obtenerIdea(id) : null;
  if (!idea) { principal.append(encabezado('Editar idea'), estadoVacio('La idea no existe o fue borrada.', 'buscar')); return; }
  await mostrarEditor(principal, idea, false);
});
