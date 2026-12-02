# -*- coding: utf-8 -*-
"""
herramientas/empaquetar.py
==========================
Une todo el proyecto (HTML + 4 hojas CSS + 17 archivos JS + ícono) en UN
SOLO archivo: dist/PulsoVital.html

Para qué sirve:
    El código fuente está separado en módulos para que sea fácil de leer
    y mantener. Pero para enviarlo por WhatsApp o correo conviene un solo
    archivo que se abra sin servidor. Este script hace esa unión
    automáticamente; nunca se edita dist/ a mano.

Uso (desde la carpeta del proyecto):
    python herramientas/empaquetar.py
    python herramientas/empaquetar.py https://usuario.github.io/pulso-vital/

Si se pasa la dirección web, el archivo incluye un botón hacia ella para los
visores que no ejecutan JavaScript (ej. vista previa de WhatsApp en iPhone).
"""

import base64
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "dist" / "PulsoVital.html"


def incrustar_css(html):
    """Reemplaza cada <link rel="stylesheet" href="x.css"> por <style>contenido</style>."""
    def reemplazo(m):
        return "<style>\n" + (RAIZ / m.group(1)).read_text(encoding="utf-8") + "\n</style>"
    return re.sub(r'<link rel="stylesheet" href="([^"]+)">', reemplazo, html)


def incrustar_js(html):
    """Reemplaza cada <script src="x.js"></script> por <script>contenido</script>."""
    def reemplazo(m):
        codigo = (RAIZ / m.group(1)).read_text(encoding="utf-8")
        return f"<script>\n/* ===== {m.group(1)} ===== */\n{codigo}\n</script>"
    return re.sub(r'<script src="([^"]+)"></script>', reemplazo, html)


def incrustar_iconos(html):
    """Convierte los íconos en datos dentro del HTML y quita el manifiesto (requiere servidor)."""
    svg = base64.b64encode((RAIZ / "iconos/icono.svg").read_bytes()).decode()
    png = base64.b64encode((RAIZ / "iconos/icono-192.png").read_bytes()).decode()
    html = html.replace('href="iconos/icono.svg"', f'href="data:image/svg+xml;base64,{svg}"')
    html = html.replace('href="iconos/icono-192.png"', f'href="data:image/png;base64,{png}"')
    return re.sub(r'\s*<link rel="manifest"[^>]*>', "", html)


def main():
    html = (RAIZ / "index.html").read_text(encoding="utf-8")
    for paso in (incrustar_css, incrustar_js, incrustar_iconos):
        html = paso(html)
    enlace = sys.argv[1] if len(sys.argv) > 1 else ""
    if enlace:
        html = html.replace('id="enlace-web" href="#"', f'id="enlace-web" href="{enlace}"')
    else:
        print("Aviso: sin dirección web, el botón de respaldo no tendrá enlace.")
    SALIDA.parent.mkdir(exist_ok=True)
    SALIDA.write_text(html, encoding="utf-8")
    print(f"Listo: {SALIDA.relative_to(RAIZ)} ({SALIDA.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
