/* Constantes generales de la aplicación. */

const VERSION = '2.0.0';
const NOMBRE_APP = 'Ideario';

const BASE_NOMBRE = 'ideario';
const BASE_VERSION = 2;

const ALMACENES = Object.freeze({
  ideas: 'ideas',
  colecciones: 'colecciones',
  lecturas: 'lecturas',
  ajustes: 'ajustes',
  repasos: 'repasos',
  temas: 'temas'
});

const AJUSTES_INICIALES = Object.freeze({
  tema: 'sistema',
  metaDiaria: 5,
  velocidadVoz: 1,
  ordenLectura: 'no-leidas',
  cadaCuantasPregunta: 4,
  descartadas: []
});

const TEMAS_INICIALES = Object.freeze([
  'Derecho', 'Informática', 'Economía', 'Política argentina', 'Novedades internacionales', 'Finanzas'
]);

const APROBACION = Object.freeze({ antes: 'antes', directo: 'directo' });
const ESTADO_IDEA = Object.freeze({ incorporada: 'incorporada', pendiente: 'pendiente' });
const SIN_TEMA = 'Sin tema';

const MAXIMO_PALABRAS = 180;
const MAXIMO_PREGUNTAS = 3;
const UMBRAL_DESLIZAMIENTO = 50;
const DURACION_AVISO = 2600;
const FORMATO_RESPALDO = 'ideario-respaldo';
const FORMATO_CATALOGO = 'ideario-catalogo';
const ARCHIVO_CATALOGO = 'catalogo.json';
