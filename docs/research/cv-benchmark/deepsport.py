"""Leitura do DeepSport (basquete, câmeras fixas Keemotion) com projeção 3D -> pixel.

Cada "instante" tem, por câmera, dois quadros 40 ms apart (_0.png e _40.png).
O gabarito é 3D (cm, z para baixo); projetamos para a imagem com a calibração
da câmera (KK, R, T e distorção kc no padrão OpenCV k1,k2,p1,p2,k3).
"""
from __future__ import annotations

import json
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent / 'datasets' / 'deepsport'


def _calib(cam_json):
    c = json.loads(Path(cam_json).read_text())['calibration']
    K = np.array(c['KK'], float).reshape(3, 3)
    R = np.array(c['R'], float).reshape(3, 3)
    T = np.array(c['T'], float).reshape(3, 1)
    kc = np.array(c['kc'], float)
    return K, R, T, kc, (c['img_width'], c['img_height'])


def project(calib, pts3d):
    K, R, T, kc, _ = calib
    rvec, _ = cv2.Rodrigues(R)
    pts, _ = cv2.projectPoints(np.asarray(pts3d, float).reshape(-1, 1, 3), rvec, T, K, kc)
    return pts.reshape(-1, 2)


def instants():
    """Lista de dicts: frame0, frame40, ball (x,y,visível) ou None, players [{head,hips,foot1,foot2}] em pixels."""
    out = []
    for e in json.loads((ROOT / 'deepsport_dataset_dataset.json').read_text()):
        d = ROOT / e['arena_label'] / str(e['game_id'])
        for cam in range(e['num_cameras']):
            stem = d / f'camcourt{cam + 1}_{e["timestamp"]}'
            if not Path(f'{stem}_0.png').exists():
                continue
            calib = _calib(f'{stem}.json')
            ball, players = None, []
            for a in e['annotations']:
                if a.get('image') != cam:
                    continue
                if a['type'] == 'ball':
                    x, y = project(calib, [a['center']])[0]
                    ball = (float(x), float(y), bool(a.get('visible', True)))
                elif a['type'] == 'player':
                    pts = project(calib, [a['head'], a['hips'], a['foot1'], a['foot2']])
                    players.append(dict(zip(['head', 'hips', 'foot1', 'foot2'], pts.tolist())))
            out.append(dict(id=f'{e["arena_label"]}/{e["game_id"]}/cam{cam + 1}_{e["timestamp"]}',
                            frame0=f'{stem}_0.png', frame40=f'{stem}_40.png',
                            size=calib[4], ball=ball, players=players))
    return out


if __name__ == '__main__':
    ins = instants()
    print(len(ins), 'imagens;', sum(1 for i in ins if i['ball']), 'com bola;',
          sum(1 for i in ins if i['ball'] and i['ball'][2]), 'bola visível;',
          sum(len(i['players']) for i in ins), 'jogadores')
    out = Path(__file__).resolve().parent.parent / 'results' / 'check_deepsport'
    out.mkdir(parents=True, exist_ok=True)
    for i in [i for i in ins if i['ball']][:4]:
        img = cv2.imread(i['frame0'])
        x, y, v = i['ball']
        cv2.circle(img, (int(x), int(y)), 25, (0, 0, 255) if v else (0, 255, 255), 3)
        for p in i['players']:
            for k, c in [('head', (255, 0, 0)), ('hips', (0, 255, 0)), ('foot1', (255, 0, 255)), ('foot2', (255, 0, 255))]:
                cv2.circle(img, tuple(int(t) for t in p[k]), 8, c, -1)
        cv2.imwrite(str(out / (i['id'].replace('/', '_') + '.jpg')), cv2.resize(img, None, fx=0.5, fy=0.5))
