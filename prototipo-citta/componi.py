#!/usr/bin/env python3
"""Unisce modello.html e i moduli in citta.html, un solo file che si apre con un doppio clic. Da src/ si legge soltanto calcolo.js."""
import gzip
import re
from pathlib import Path

QUI = Path(__file__).resolve().parent


def modulo(percorso):
    testo = percorso.read_text(encoding='utf-8')
    testo = re.sub(r"^import \{[^}]*\} from '[^']*';\n", '', testo, flags=re.M)
    testo = re.sub(r'^export \{[^}]*\};\n', '', testo, flags=re.M)
    return re.sub(r'^export (?=const |function )', '', testo, flags=re.M)


propri = [modulo(QUI / n) for n in ('citta.js', 'disegno.js')]
motore = '\n'.join([modulo(QUI.parent / 'src' / 'calcolo.js'), *propri])
pagina = (QUI / 'modello.html').read_text(encoding='utf-8').replace('{{MOTORE}}', motore)
(QUI / 'citta.html').write_text(pagina, encoding='utf-8', newline='\n')
nuovo = '\n'.join(propri).encode()
print(f'citta.html: {len(pagina.encode()) / 1024:.1f} KB; codice nuovo {len(nuovo) / 1024:.1f} KB ({len(gzip.compress(nuovo)) / 1024:.1f} KB compresso)')
