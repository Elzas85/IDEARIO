"""Genera los íconos PNG de 192 y 512 píxeles a partir de recursos/icono.svg (requiere Playwright)."""
import pathlib
from playwright.sync_api import sync_playwright

RECURSOS = pathlib.Path(__file__).resolve().parent.parent / 'recursos'


def generar(navegador, svg, lado):
    pagina = navegador.new_page(viewport={'width': lado, 'height': lado})
    pagina.set_content(f'<html><body style="margin:0">{svg}</body></html>')
    pagina.locator('svg').evaluate(f"n => {{ n.setAttribute('width', {lado}); n.setAttribute('height', {lado}); }}")
    pagina.screenshot(path=str(RECURSOS / f'icono-{lado}.png'), omit_background=True)
    pagina.close()


def main():
    svg = (RECURSOS / 'icono.svg').read_text(encoding='utf-8')
    with sync_playwright() as p:
        navegador = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for lado in (192, 512):
            generar(navegador, svg, lado)
        navegador.close()
    print('Íconos generados en', RECURSOS)


if __name__ == '__main__':
    main()
