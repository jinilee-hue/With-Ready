"""The game font is Poly Teachers since 2026-12-30 (the FPR font guide; Fredoka 12-29, Baloo 2 before). css/font.css is now
written for all three With-Ready games by ../../fonts/build.py — this runs it.
Run: ~/.local/bin/uv run --with fonttools python tools/embed_font.py"""
import pathlib
import runpy

runpy.run_path(str(pathlib.Path(__file__).resolve().parents[2] / 'fonts' / 'build.py'), run_name='__main__')
