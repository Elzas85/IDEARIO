/* Ajustes: lectura, repaso, temas y su aprobación, catálogo, apariencia y respaldo de datos. */

function selector(clave, opciones, alCambiar) {
  const control = el('select', { clase: 'campo', name: clave }, opciones.map(([valor, texto]) =>
    el('option', { value: valor, texto, selected: String(ajuste(clave)) === String(valor) })
  ));
  control.addEventListener('change', async () => {
    await cambiarAjuste(clave, control.value);
    if (alCambiar) alCambiar();
    avisar('Ajuste guardado.');
  });
  return control;
}

function campoNumero(clave, minimo, maximo, paso) {
  const control = el('input', { type: 'number', clase: 'campo', min: String(minimo), max: String(maximo), step: String(paso), value: String(ajuste(clave)) });
  control.addEventListener('change', async () => {
    const valor = Math.min(maximo, Math.max(minimo, Number(control.value) || minimo));
    control.value = String(valor);
    await cambiarAjuste(clave, valor);
    avisar('Ajuste guardado.');
  });
  return control;
}

function seccion(titulo, hijos) {
  return el('section', { clase: 'seccion' }, [el('h2', { texto: titulo }), ...hijos]);
}

async function accionExportar() {
  const cantidad = await exportarRespaldo();
  avisar('Respaldo descargado con ' + cantidad + (cantidad === 1 ? ' idea.' : ' ideas.'));
}

async function accionImportar(archivo) {
  if (!archivo) return;
  try {
    const cantidad = await importarRespaldo(await leerArchivo(archivo));
    avisar('Importación terminada: ' + cantidad + (cantidad === 1 ? ' idea nueva o actualizada.' : ' ideas nuevas o actualizadas.'));
  } catch (e) {
    avisar(e.message && e.message.includes('Ideario') ? e.message : 'El archivo no se pudo leer como respaldo.');
  }
}

function botonImportar() {
  const entradaArchivo = el('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  entradaArchivo.addEventListener('change', () => { accionImportar(entradaArchivo.files[0]); entradaArchivo.value = ''; });
  return el('span', {}, [entradaArchivo, botonIcono('importar', 'Importar respaldo', () => entradaArchivo.click())]);
}

async function accionBorrarTodo() {
  const ok = await confirmar('Borrar todos los datos', 'Se borran todas las tarjetas, listas, lecturas, repasos y ajustes de este dispositivo. Conviene exportar un respaldo antes.');
  if (!ok) return;
  await borrarTodo();
  aplicarTema();
  avisar('Datos borrados.');
  ir('recorrido');
}

async function accionActualizarCatalogo() {
  avisar('Buscando tarjetas nuevas…');
  try {
    const r = await actualizarCatalogo();
    avisar('Catálogo: ' + r.nuevas + (r.nuevas === 1 ? ' tarjeta nueva' : ' tarjetas nuevas') + ' y ' + r.actualizadas + ' actualizadas.');
    actualizarInsigniaBandeja();
    if (leerRuta().nombre === 'recorrido') ir('recorrido');
  } catch (e) {
    avisar('No se pudo actualizar el catálogo. ' + (e && e.message ? e.message : ''));
  }
}

function selectorAprobacion(tema) {
  const control = el('select', { clase: 'campo', 'aria-label': 'Aprobación de ' + tema.nombre }, [
    el('option', { value: APROBACION.antes, texto: 'Aprobar antes', selected: tema.aprobacion !== APROBACION.directo }),
    el('option', { value: APROBACION.directo, texto: 'Entra directo', selected: tema.aprobacion === APROBACION.directo })
  ]);
  control.addEventListener('change', async () => {
    await cambiarAprobacionTema(tema.nombre, control.value);
    avisar('Ajuste guardado.');
  });
  return control;
}

async function accionNuevoTema() {
  const nombre = await pedirTexto('Nuevo tema');
  if (!nombre) return;
  await crearTema(nombre);
  ir('ajustes');
}

async function seccionTemas() {
  const temas = await listarTemas();
  return seccion('Temas', [
    el('p', { clase: 'tenue', texto: 'Para las tarjetas del catálogo: "Aprobar antes" las deja en la bandeja; "Entra directo" las incorpora al recorrido.' }),
    ...temas.map(t => filaAjuste(t.nombre, selectorAprobacion(t))),
    el('div', { clase: 'fila-botones' }, [botonIcono('nueva', 'Nuevo tema', accionNuevoTema)])
  ]);
}

function filaAjuste(etiqueta, control) {
  return el('label', { clase: 'fila-ajuste' }, [el('span', { texto: etiqueta }), control]);
}

registrarVista('ajustes', async principal => {
  principal.append(
    encabezado('Ajustes'),
    seccion('Lectura', [
      filaAjuste('Meta diaria de ideas', campoNumero('metaDiaria', 1, 100, 1)),
      filaAjuste('Orden', selector('ordenLectura', [['no-leidas', 'Menos leídas'], ['aleatorio', 'Aleatorio']])),
      filaAjuste('Una pregunta cada', selector('cadaCuantasPregunta', [['2', '2 tarjetas'], ['3', '3 tarjetas'], ['4', '4 tarjetas'], ['6', '6 tarjetas'], ['8', '8 tarjetas']])),
      vozDisponible() ? filaAjuste('Velocidad de la voz', selector('velocidadVoz', [['0.8', 'Lenta'], ['1', 'Normal'], ['1.2', 'Rápida'], ['1.5', 'Muy rápida']])) : null
    ]),
    await seccionTemas(),
    seccion('Catálogo', [
      el('p', { clase: 'tenue', texto: 'Trae las tarjetas nuevas publicadas junto a la aplicación. No modifica repasos, calificaciones ni tarjetas editadas.' }),
      el('div', { clase: 'fila-botones' }, [botonIcono('actualizar', 'Actualizar catálogo', accionActualizarCatalogo)])
    ]),
    seccion('Apariencia', [
      filaAjuste('Tema', selector('tema', [['sistema', 'Según el dispositivo'], ['claro', 'Claro'], ['oscuro', 'Oscuro']], aplicarTema))
    ]),
    seccion('Respaldo', [
      el('p', { clase: 'tenue', texto: 'Los datos quedan guardados solo en este dispositivo. El respaldo es un archivo JSON que se puede guardar en OneDrive e importar en otro equipo.' }),
      el('div', { clase: 'fila-botones' }, [
        botonIcono('exportar', 'Exportar respaldo', accionExportar),
        botonImportar(),
        botonIcono('borrar', 'Borrar todos los datos', accionBorrarTodo, 'peligro')
      ])
    ]),
    el('p', { clase: 'tenue version', texto: NOMBRE_APP + ' ' + VERSION })
  );
});
