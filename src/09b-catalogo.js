/* Catálogo: incorporación de tarjetas publicadas en el archivo catalogo.json junto a la aplicación. */

function validarCatalogo(datos) {
  return !!datos && datos.formato === FORMATO_CATALOGO && Array.isArray(datos.tarjetas);
}

async function descargarCatalogo() {
  const respuesta = await fetch(ARCHIVO_CATALOGO, { cache: 'no-store' });
  if (!respuesta.ok) throw new Error('No se encontró el catálogo (' + respuesta.status + ').');
  const datos = await respuesta.json();
  if (!validarCatalogo(datos)) throw new Error('El archivo del catálogo no tiene el formato esperado.');
  return datos;
}

function idDeCatalogo(tarjeta) {
  return 'catalogo:' + tarjeta.id;
}

function camposDeContenido(tarjeta) {
  return {
    tema: tarjeta.tema || '',
    subtema: tarjeta.subtema || '',
    titulo: tarjeta.titulo || '',
    texto: tarjeta.texto || '',
    preguntas: tarjeta.preguntas || [],
    fuente: tarjeta.fuente || '',
    autor: tarjeta.autor || '',
    enlace: tarjeta.enlace || '',
    vigencia: tarjeta.vigencia || '',
    etiquetas: tarjeta.etiquetas || [],
    vinculos: (tarjeta.vinculos || []).map(v => 'catalogo:' + v),
    versionCatalogo: tarjeta.version || 1
  };
}

async function incorporarTarjetaNueva(tarjeta) {
  await crearTema(tarjeta.tema);
  const idea = Object.assign(ideaVacia(), camposDeContenido(tarjeta), { id: idDeCatalogo(tarjeta), origen: 'catalogo' });
  idea.estado = (await requiereAprobacion(temaDe(idea))) ? ESTADO_IDEA.pendiente : ESTADO_IDEA.incorporada;
  await guardarUno(ALMACENES.ideas, idea);
}

/* Actualiza el contenido de una tarjeta del catálogo solo si el usuario no la editó; conserva estado, listas y favorita. */
async function actualizarTarjetaExistente(existente, tarjeta) {
  if (existente.editadaPorUsuario) return false;
  if ((tarjeta.version || 1) <= (existente.versionCatalogo || 1)) return false;
  await guardarUno(ALMACENES.ideas, Object.assign(existente, camposDeContenido(tarjeta), { editada: ahoraIso() }));
  return true;
}

async function procesarTarjeta(tarjeta, descartadas, resumen) {
  const id = idDeCatalogo(tarjeta);
  if (descartadas.includes(id)) return;
  const existente = await leerUno(ALMACENES.ideas, id);
  if (!existente) { await incorporarTarjetaNueva(tarjeta); resumen.nuevas++; return; }
  if (await actualizarTarjetaExistente(normalizarIdea(existente), tarjeta)) resumen.actualizadas++;
}

async function actualizarCatalogo() {
  const datos = await descargarCatalogo();
  const descartadas = ajuste('descartadas') || [];
  const resumen = { nuevas: 0, actualizadas: 0 };
  for (const tarjeta of datos.tarjetas) {
    if (tarjeta && tarjeta.id) await procesarTarjeta(tarjeta, descartadas, resumen);
  }
  return resumen;
}

/* Una tarjeta del catálogo descartada no vuelve a incorporarse en las próximas actualizaciones. */
async function registrarDescarte(id) {
  if (!String(id).startsWith('catalogo:')) return;
  const lista = new Set(ajuste('descartadas') || []);
  lista.add(id);
  await cambiarAjuste('descartadas', Array.from(lista));
}
