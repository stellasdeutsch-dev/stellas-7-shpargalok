#!/usr/bin/env python3
"""Подтягивает свежий PDF и вписывает в страницу его размер и число страниц.
Запуск из папки сайта: python3 obnovit_pdf.py"""
import pathlib, re, shutil, subprocess
here = pathlib.Path(__file__).resolve().parent
src, dst = here.parent / 'shared/pdf/Stellas_7_shpargalok.pdf', here / 'assets/Stellas_7_shpargalok.pdf'
if src.exists(): shutil.copyfile(src, dst)
n = int(re.search(r'Pages:\s+(\d+)', subprocess.check_output(['pdfinfo', str(dst)], text=True)).group(1))
b = dst.stat().st_size
size = f'{b / 1e6:.1f} МБ'.replace('.', ',') if b >= 1e6 else f'{round(b / 1e3)} КБ'
word = 'страница' if n % 10 == 1 and n % 100 != 11 else 'страницы' if n % 10 in (2, 3, 4) and n % 100 not in (12, 13, 14) else 'страниц'
page = here / 'index.html'; t = page.read_text()
t = re.sub(r'(<span data-pdf="size">)[^<]*', rf'\g<1>{size}', t)
t = re.sub(r'(<span data-pdf="pages">)[^<]*', rf'\g<1>{n} {word}', t)
page.write_text(t); print(size, n, word)
