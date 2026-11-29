/* Bandeja de pendientes: tarjetas del catálogo que esperan aprobación antes de entrar al recorrido. */

async function aprobarDesdeBandeja(idea) {
  await aprobarIdea(idea.id);
  avisar('Tarjeta incorporada.');
  ir('bandeja');
}

async function descartarDesdeBandeja(idea) {
  const ok = await confirmar('Descartar tarjeta', 'Se descarta "' + recortar(idea.titulo, 60) + '" y no vuelve a incorporarse al actualizar el catálogo.');
  if (!ok) return;
  await registrarDescarte(idea.id);
  await borrarIdea(idea.id);
  avisar('Tarjeta descartada.');
  ir('bandeja');
}

async function aprobarTodas(ideas) {
  const ok = await confirmar('Aprobar todas', 'Se incorporan ' + ideas.length + (ideas.length === 1 ? ' tarjeta.' : ' tarjetas.'));
  if (!ok) return;
  for (const idea of ideas) await aprobarIdea(idea.id);
  avisar('Tarjetas incorporadas.');
  ir('bandeja');
}

function tarjetaPendiente(idea) {
  return el('article', { clase: 'tarjeta pendiente' }, [
    el('div', { clase: 'tarjeta-cuerpo' }, cuerpoTarjeta(idea)),
    el('div', { clase: 'tarjeta-acciones' }, [
      botonIcono('guardar', 'Aprobar', () => aprobarDesdeBandeja(idea), 'destacado'),
      botonIcono('editar', 'Editar', () => ir('editar', idea.id)),
      botonIcono('borrar', 'Descartar', () => descartarDesdeBandeja(idea), 'peligro')
    ])
  ]);
}

registrarVista('bandeja', async principal => {
  const pendientes = await listarPendientes();
  const extras = pendientes.length > 1 ? [botonIcono('guardar', 'Aprobar todas', () => aprobarTodas(pendientes))] : [];
  principal.append(encabezado('Bandeja', extras));
  if (!pendientes.length) { principal.append(estadoVacio('No hay tarjetas pendientes de aprobación.', 'bandeja')); return; }
  principal.append(el('p', { clase: 'tenue cantidad', texto: pendientes.length + (pendientes.length === 1 ? ' pendiente' : ' pendientes') }));
  pendientes.forEach(i => principal.append(tarjetaPendiente(i)));
});
