"""Utilidades comuns do benchmark: clipes, gabarito e gravação de predições."""
from __future__ import annotations

import os
import os.path as osp
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOLLEY = ROOT / 'datasets' / 'volleyball'
DATASETS = {'volleyball': ROOT / 'datasets' / 'volleyball',
            'basketball': ROOT / 'datasets' / 'deepsport_wasb'}
# quadros avaliados por clipe (None = todos). No basquete só o t0 (2.jpg) tem gabarito.
EVAL_FRAMES = {'volleyball': None, 'basketball': {'2'}}


def volleyball_clips(sport='volleyball'):
    """{(partida, clipe): [(caminho_quadro, (x, y, visivel)), ...]} das partidas baixadas.

    Mesma regra do WASB: a linha i do .txt é o i-ésimo quadro em ordem numérica;
    (0, 0) = bola fora de vista.
    """
    root = DATASETS[sport]
    clips = {}
    vdir = root / 'videos'
    for m in sorted(os.listdir(vdir), key=int):
        for c in sorted(os.listdir(vdir / m)):
            cdir = vdir / m / c
            fids = sorted(int(osp.splitext(f)[0]) for f in os.listdir(cdir) if f.endswith('.jpg'))
            if sport == 'volleyball' and len(fids) < 41:
                continue  # clipe incompleto (download interrompido)
            lines = (root / 'volleyball_ball_annotation' / m / f'{c}.txt').read_text().split('\n')
            gt = []
            for i, fid in enumerate(fids):
                x, y = (float(v) for v in lines[i].split()[:2])
                gt.append((str(cdir / f'{fid}.jpg'), (x, y, not (x == 0 and y == 0))))
            clips[(m, c)] = gt
    return clips


def key(path: str) -> str:
    """Chave canônica de um quadro: 'partida/clipe/quadro'."""
    p = Path(path.replace('\\', '/'))
    return f'{p.parent.parent.name}/{p.parent.name}/{p.stem}'


class Dump:
    def __init__(self, path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.f = open(self.path, 'w')
        self.t = open(str(self.path) + '.time', 'w')

    def row(self, frame_path, x, y, visi, score):
        self.f.write(f'{frame_path},{x},{y},{int(bool(visi))},{score}\n')

    def time(self, seconds, n):
        self.t.write(f'{seconds},{n}\n')

    def close(self):
        self.f.close(); self.t.close()
