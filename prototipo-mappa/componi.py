#!/usr/bin/env python3
"""Unisce modello.html, terreno.js e disegno.js in mappa.html, un solo file che si apre con un doppio clic."""
import re
from pathlib import Path

QUI = Path(__file__).resolve().parent
pagina = re.sub(r'<script src="(\w+\.js)"></script>', lambda m: '<script>\n' + (QUI / m[1]).read_text(encoding='utf-8') + '</script>',
                (QUI / 'modello.html').read_text(encoding='utf-8'))
(QUI / 'mappa.html').write_text(pagina, encoding='utf-8', newline='\n')
print(f'mappa.html: {len(pagina.encode()) / 1024:.1f} KB')
