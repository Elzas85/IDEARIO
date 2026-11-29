/* Utilidades generales: identificadores, fechas, texto y construcción del DOM. */

function crearId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

function ahoraIso() {
  return new Date().toISOString();
}

function dosDigitos(numero) {
  return String(numero).padStart(2, '0');
}

function fechaLocal(fecha) {
  const f = fecha || new Date();
  return f.getFullYear() + '-' + dosDigitos(f.getMonth() + 1) + '-' + dosDigitos(f.getDate());
}

function fechaDesdeClave(clave) {
  const partes = clave.split('-').map(Number);
  return new Date(partes[0], partes[1] - 1, partes[2]);
}

function restarDias(clave, dias) {
  const f = fechaDesdeClave(clave);
  f.setDate(f.getDate() - dias);
  return fechaLocal(f);
}

function primeraMayuscula(texto) {
  return texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : texto;
}

function fechaLegible(clave) {
  return primeraMayuscula(fechaDesdeClave(clave).toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }));
}

function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

function separarEtiquetas(texto) {
  const vistas = new Set();
  return String(texto || '')
    .split(',')
    .map(e => e.trim())
    .filter(e => e && !vistas.has(normalizarTexto(e)) && vistas.add(normalizarTexto(e)));
}

function recortar(texto, largo) {
  const t = String(texto || '');
  return t.length > largo ? t.slice(0, largo - 1).trimEnd() + '…' : t;
}

function mezclar(lista) {
  const copia = lista.slice();
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function asignarAtributo(nodo, clave, valor) {
  if (valor === undefined || valor === null || valor === false) return;
  if (clave === 'clase') nodo.className = valor;
  else if (clave === 'texto') nodo.textContent = valor;
  else if (clave.startsWith('al')) nodo.addEventListener(clave.slice(2).toLowerCase(), valor);
  else if (valor === true) nodo.setAttribute(clave, '');
  else nodo.setAttribute(clave, valor);
}

function agregarHijos(nodo, hijos) {
  [].concat(hijos || []).forEach(hijo => {
    if (hijo === null || hijo === undefined || hijo === false) return;
    nodo.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  });
}

function el(etiqueta, atributos, hijos) {
  const nodo = document.createElement(etiqueta);
  Object.entries(atributos || {}).forEach(([c, v]) => asignarAtributo(nodo, c, v));
  agregarHijos(nodo, hijos);
  return nodo;
}

function vaciar(nodo) {
  while (nodo.firstChild) nodo.removeChild(nodo.firstChild);
  return nodo;
}

function enlaceSeguro(url) {
  try {
    const u = new URL(url);
    return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : null;
  } catch (e) {
    return null;
  }
}
