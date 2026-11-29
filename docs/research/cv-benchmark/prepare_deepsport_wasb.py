"""Converte o DeepSport para o formato de clipes do Volleyball (que o WASB lê).

Cada imagem de câmera vira um "clipe" de 3 quadros: [t0, t0, t+40ms].
Os modelos de 3 quadros (WASB, TrackNetV2, MonoTrack...) precisam de 3 entradas
e o DeepSport só tem 2 quadros por instante; o gabarito é do quadro t0, avaliado
na 2ª posição (arquivo 2.jpg). Isso deixa os modelos temporais em desvantagem
(metade do contexto de movimento) — registrado no relatório.
"""
from __future__ import annotations

import sys
from pathlib import Path

import cv2

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from deepsport import instants  # noqa: E402

OUT = HERE.parent / 'datasets' / 'deepsport_wasb'


def main():
    n = 0
    for i, ins in enumerate(instants()):
        if ins['ball'] is None:
            continue
        clip = OUT / 'videos' / '0' / str(i)
        clip.mkdir(parents=True, exist_ok=True)
        f0, f40 = cv2.imread(ins['frame0']), cv2.imread(ins['frame40'])
        for name, img in [('1', f0), ('2', f0), ('3', f40)]:
            p = clip / f'{name}.jpg'
            if not p.exists():
                cv2.imwrite(str(p), img, [cv2.IMWRITE_JPEG_QUALITY, 95])
        x, y, v = ins['ball']
        line = f'{x:.2f} {y:.2f}' if v else '0 0'
        ann = OUT / 'volleyball_ball_annotation' / '0'
        ann.mkdir(parents=True, exist_ok=True)
        (ann / f'{i}.txt').write_text('\n'.join([line] * 3) + '\n')
        (clip / 'source.txt').write_text(ins['id'])
        n += 1
    print('clipes', n)


if __name__ == '__main__':
    main()
