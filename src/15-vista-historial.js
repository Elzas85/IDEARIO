/* Historial: ideas leídas por día, meta diaria y racha de días consecutivos. */

function tarjetaDato(valor, etiqueta) {
  return el('div', { clase: 'dato' }, [el('strong', { texto: String(valor) }), el('span', { clase: 'tenue', texto: etiqueta })]);
}

function barraMeta(leidasHoy, meta) {
  const porcentaje = Math.min(100, Math.round((leidasHoy / Math.max(1, meta)) * 100));
  return el('div', { clase: 'barra-meta', role: 'progressbar', 'aria-valuenow': String(porcentaje), 'aria-valuemin': '0', 'aria-valuemax': '100' }, [
    el('div', { clase: 'barra-relleno', style: 'width:' + porcentaje + '%' })
  ]);
}

function resumenHistorial(lecturas) {
  const hoy = lecturas.filter(l => l.fecha === fechaLocal()).length;
  const meta = Number(ajuste('metaDiaria')) || 1;
  const racha = calcularRacha(lecturas);
  return el('section', { clase: 'resumen' }, [
    el('div', { clase: 'datos' }, [
      tarjetaDato(hoy + '/' + meta, 'hoy'),
      tarjetaDato(racha, racha === 1 ? 'día seguido' : 'días seguidos'),
      tarjetaDato(new Set(lecturas.map(l => l.ideaId)).size, 'ideas leídas')
    ]),
    barraMeta(hoy, meta)
  ]);
}

function filaLectura(lectura, mapaIdeas) {
  const idea = mapaIdeas.get(lectura.ideaId);
  if (!idea) return null;
  const hora = new Date(lectura.hora).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  return el('button', { type: 'button', clase: 'fila-idea', alClick: () => ir('idea', idea.id) }, [
    el('span', { clase: 'fila-titulo', texto: idea.titulo }),
    el('span', { clase: 'fila-fuente', texto: hora + (lineaFuente(idea) ? ' · ' + lineaFuente(idea) : '') })
  ]);
}

function bloqueDia(fecha, lecturas, mapaIdeas) {
  const ordenadas = lecturas.slice().sort((a, b) => b.hora.localeCompare(a.hora));
  const filas = ordenadas.map(l => filaLectura(l, mapaIdeas)).filter(Boolean);
  if (!filas.length) return null;
  return el('section', { clase: 'dia' }, [
    el('h2', { clase: 'dia-titulo' }, [fechaLegible(fecha), el('span', { clase: 'chip-cantidad', texto: String(filas.length) })]),
    ...filas
  ]);
}

registrarVista('historial', async principal => {
  const lecturas = await todasLasLecturas();
  const mapaIdeas = new Map((await listarIdeas()).map(i => [i.id, i]));
  principal.append(encabezado('Historial', [botonIcono('anterior', 'Volver al recorrido', () => ir('recorrido'))]), resumenHistorial(lecturas));
  const dias = agruparPorDia(lecturas).map(([fecha, lista]) => bloqueDia(fecha, lista, mapaIdeas)).filter(Boolean);
  if (!dias.length) { principal.append(estadoVacio('Todavía no hay lecturas registradas.', 'historial')); return; }
  principal.append(...dias);
});
