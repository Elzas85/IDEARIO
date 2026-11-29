# Ideario 2.0.0

## Descripción

Ideario es una aplicación web instalable (PWA) de uso personal, concebida como alternativa en español a Deepstash. Su finalidad es aprender, recordar y aprehender: presenta conceptos breves en tarjetas que se recorren en forma casual, intercala preguntas de repaso programadas con el algoritmo FSRS y permite escuchar las tarjetas en cola. El fundamento y las decisiones de diseño constan en `TEORIA.md`.

## Funciones

### Recorrido (pantalla principal)
- Tarjetas a pantalla completa que se pasan deslizando hacia arriba o hacia abajo, con flechas en pantalla o con el teclado.
- Preguntas de repaso intercaladas: una cada cierta cantidad de tarjetas (configurable), a partir del día siguiente a la primera lectura.
- Cada pregunta se responde de memoria; luego se muestra la respuesta y se califica (otra vez, difícil, bien, fácil). Cada botón indica cuándo volverá a aparecer.
- Filtros por favoritas, por tema y por lista propia. Orden configurable: primero las menos leídas, o aleatorio.
- Meta diaria y acceso al historial desde el indicador de progreso.

### Tarjetas
- Campos: tema, subtema, título, concepto (máximo 180 palabras, sin mínimo), hasta tres preguntas con su respuesta, fuente, autor, enlace, fecha de verificación, etiquetas, listas y tarjetas relacionadas.
- Acciones: favorita, agregar a una lista, escuchar, compartir, editar y borrar.

### Escuchar
- Reproducción en voz alta de varias tarjetas seguidas, por tema, subtema, lista propia o favoritas, con controles de reproducir, pausar, anterior y siguiente.

### Biblioteca
- Búsqueda que no distingue acentos ni mayúsculas, sobre título, texto, tema, preguntas, fuente, autor y etiquetas.
- Filtros por tema, por lista propia y por etiqueta. Alta, cambio de nombre y baja de listas (la baja de una lista no borra sus tarjetas).
- Alta de tarjetas propias.

### Bandeja de pendientes
- Las tarjetas del catálogo de temas configurados como "Aprobar antes" esperan aquí. Pueden aprobarse una por una o todas juntas, editarse o descartarse. Una tarjeta descartada no vuelve a incorporarse.

### Ajustes
- Lectura: meta diaria, orden, frecuencia de preguntas y velocidad de la voz.
- Temas: criterio de aprobación de cada tema ("Aprobar antes" o "Entra directo") y alta de temas nuevos.
- Catálogo: botón para incorporar las tarjetas nuevas publicadas en `catalogo.json`, sin modificar repasos, calificaciones ni tarjetas editadas por el usuario.
- Apariencia: tema claro, oscuro o según el dispositivo.
- Respaldo: exportación e importación en JSON y borrado total.

## Almacenamiento

Los datos se guardan únicamente en el navegador del dispositivo (IndexedDB), en seis almacenes: ideas, colecciones (listas propias), lecturas, ajustes, repasos y temas. La versión 2.0.0 actualiza la base de la 1.0.0 sin pérdida de datos: las ideas anteriores quedan con el tema "Sin tema".

## Catálogo

El archivo `catalogo.json` se publica junto a la aplicación. Formato: `{ "formato": "ideario-catalogo", "version", "actualizado", "tarjetas": [...] }`. Cada tarjeta lleva un identificador estable y un número de versión; una versión mayor actualiza el contenido de la tarjeta, salvo que el usuario la haya editado.

## Estructura

- `src/`: código fuente dividido en partes numeradas, que se unen en ese orden.
- `recursos/`: plantilla HTML, hoja de estilos, manifiesto, trabajador de servicio, íconos y `catalogo.json`.
- `recursos/terceros/`: ts-fsrs 6.0.1 (licencia MIT), incluida en la aplicación para que funcione sin conexión.
- `herramientas/construir.py`: genera la carpeta `dist/` con la aplicación lista para publicar.
- `herramientas/iconos.py`: genera los íconos PNG a partir de `recursos/icono.svg`.

## Construcción

Desde la carpeta del proyecto: `python3 herramientas/construir.py`.

## Requisitos de publicación

La instalación y el funcionamiento sin conexión requieren que la aplicación construida se sirva por HTTPS desde un sitio que admita trabajadores de servicio. La versión publicada se encuentra en GitHub Pages (https://elzas85.github.io/IDEARIO/), servida desde la carpeta `docs/` del repositorio IDEARIO, que contiene una copia del contenido de `dist/`.

## Numeración de versiones

Un solo dígito por tramo: de la 1.9.0 se pasa a la 2.0.0.
