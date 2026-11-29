/* Lectura en voz alta con la síntesis de voz del dispositivo, en español. */

function vozDisponible() {
  return 'speechSynthesis' in window;
}

function puntajeVoz(voz) {
  const idioma = (voz.lang || '').toLowerCase();
  if (idioma === 'es-ar') return 3;
  if (idioma === 'es-419' || idioma === 'es-us' || idioma === 'es-mx') return 2;
  if (idioma.startsWith('es')) return 1;
  return 0;
}

function elegirVoz() {
  const voces = speechSynthesis.getVoices();
  const ordenadas = voces.filter(v => puntajeVoz(v) > 0).sort((a, b) => puntajeVoz(b) - puntajeVoz(a));
  return ordenadas[0] || null;
}

function textoParaLeer(idea) {
  return [idea.titulo, idea.texto, idea.autor ? 'De ' + idea.autor : ''].filter(Boolean).join('. ');
}

function detenerVoz() {
  if (vozDisponible()) speechSynthesis.cancel();
}

function leerEnVoz(idea, alTerminar) {
  if (!vozDisponible()) return false;
  detenerVoz();
  const locucion = new SpeechSynthesisUtterance(textoParaLeer(idea));
  const voz = elegirVoz();
  if (voz) locucion.voice = voz;
  locucion.lang = voz ? voz.lang : 'es-AR';
  locucion.rate = Number(ajuste('velocidadVoz')) || 1;
  locucion.onend = () => alTerminar && alTerminar();
  locucion.onerror = () => alTerminar && alTerminar();
  speechSynthesis.speak(locucion);
  return true;
}

function estaHablando() {
  return vozDisponible() && speechSynthesis.speaking;
}
