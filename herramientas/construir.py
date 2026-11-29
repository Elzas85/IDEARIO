"""Construye Ideario en dist/: une las partes de src/, incrusta los estilos y copia los recursos de la PWA."""
import pathlib
import re
import shutil

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SRC = RAIZ / 'src'
RECURSOS = RAIZ / 'recursos'
DIST = RAIZ / 'dist'


def leer(ruta):
    return ruta.read_text(encoding='utf-8')


def escribir(ruta, texto):
    ruta.write_text(texto, encoding='utf-8', newline='\n')


def unir_codigo():
    partes = sorted(SRC.glob('*.js'))
    return '\n'.join(leer(p) for p in partes)


def version_del_codigo(codigo):
    hallazgo = re.search(r"const VERSION = '([0-9]\.[0-9]\.[0-9])'", codigo)
    if not hallazgo:
        raise SystemExit('No se encontró la constante VERSION con formato de un dígito por tramo.')
    return hallazgo.group(1)


def unir_terceros():
    """Bibliotecas de terceros incluidas en la aplicación, con su aviso de licencia."""
    aviso = '/* ts-fsrs 6.0.1 - Licencia MIT - https://github.com/open-spaced-repetition/ts-fsrs */\n'
    return aviso + leer(RECURSOS / 'terceros' / 'ts-fsrs-6.0.1.umd.js')


def armar_indice(codigo):
    plantilla = leer(RECURSOS / 'plantilla.html')
    estilos = leer(RECURSOS / 'estilos.css')
    return plantilla.replace('/*ESTILOS*/', estilos).replace('/*TERCEROS*/', unir_terceros()).replace('/*CODIGO*/', codigo)


def copiar_recursos(version):
    escribir(DIST / 'sw.js', leer(RECURSOS / 'sw.js').replace('/*VERSION*/', version))
    for nombre in ('manifest.webmanifest', 'icono.svg', 'icono-192.png', 'icono-512.png', 'catalogo.json'):
        origen = RECURSOS / nombre
        if origen.exists():
            shutil.copyfile(origen, DIST / nombre)


def main():
    DIST.mkdir(exist_ok=True)
    codigo = unir_codigo()
    version = version_del_codigo(codigo)
    escribir(DIST / 'index.html', armar_indice(codigo))
    copiar_recursos(version)
    print('Ideario', version, '->', DIST)


if __name__ == '__main__':
    main()
