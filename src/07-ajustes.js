/* Ajustes del usuario, con valores iniciales por defecto. */

let ajustesActuales = Object.assign({}, AJUSTES_INICIALES);

async function cargarAjustes() {
  const registros = await leerTodos(ALMACENES.ajustes);
  ajustesActuales = Object.assign({}, AJUSTES_INICIALES);
  registros.forEach(r => { ajustesActuales[r.clave] = r.valor; });
  return ajustesActuales;
}

function ajuste(clave) {
  return ajustesActuales[clave];
}

async function cambiarAjuste(clave, valor) {
  ajustesActuales[clave] = valor;
  await guardarUno(ALMACENES.ajustes, { clave, valor });
}

function aplicarTema() {
  const tema = ajuste('tema');
  if (tema === 'sistema') document.documentElement.removeAttribute('data-tema');
  else document.documentElement.setAttribute('data-tema', tema);
}
