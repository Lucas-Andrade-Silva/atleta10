"""Teste no vídeo amador (câmera fixa, um atleta) do avishah3 — sem gabarito.

1. Roda cada modelo em todos os quadros (temporais) ou a cada 5 quadros (quadro único).
2. Grava as detecções em results/amateur/<modelo>.csv (quadro,x,y,score).
3. Gera folhas de auditoria: quadros amostrados com a detecção de cada modelo numerada,
   para conferência visual (results/amateur/audit_XX.jpg).
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
VIDEO = ROOT / 'ext_models' / 'avishah3' / 'video_test_5.mp4'
OUT = ROOT / 'results' / 'amateur'
STEP = 5


def frames():
    cap = cv2.VideoCapture(str(VIDEO))
    while True:
        ok, f = cap.read()
        if not ok:
            return
        yield f


def single_frame_models():
    from run_bball_detectors import yolo_runner
    E = ROOT / 'ext_models'
    return {
        'yolo11x_coco': lambda: _coco('yolo11x.pt'),
        'yolov8n_coco': lambda: _coco(str(ROOT.parent / 'hackasEsporteFilasOff' / 'yolov8n.pt')),
        'bb_avishah3_yolov8': lambda: yolo_runner(E / 'avishah3' / 'best.pt'),
        'bb_hf446_yolo26m': lambda: yolo_runner(E / 'hf_446' / 'v1-yolo26m_finetuned.pt'),
        'bb_hf446_yolo11m': lambda: yolo_runner(E / 'hf_446' / 'v1-yolo11m_finetuned.pt'),
        'bb_ebard_yolov8n': lambda: yolo_runner(E / 'ebard' / 'BODD_yolov8n_0001.onnx', imgsz=640),
    }


def _coco(w):
    from ultralytics import YOLO
    m = YOLO(w)

    def run(img):
        r = m.predict(img, classes=[32], conf=0.05, imgsz=1280, verbose=False)[0]
        if not len(r.boxes):
            return None
        i = int(r.boxes.conf.argmax())
        x0, y0, x1, y1 = r.boxes.xyxy[i].tolist()
        return (x0 + x1) / 2, (y0 + y1) / 2, float(r.boxes.conf[i])
    return run


def wasb(sport):
    """WASB com os pesos do esporte, via detector integrado ao ball_engine (candidato de maior massa)."""
    be = ROOT.parent / 'hackas-ball-wasb' / 'ball_engine'
    sys.path.insert(0, str(be))
    from config import settings
    settings.WASB_WEIGHTS['basketball'] = ROOT / 'pretrained_weights' / 'wasb_basketball_best.pth.tar'
    from core import wasb_detector
    wasb_detector.WASB_WEIGHTS = settings.WASB_WEIGHTS
    det = wasb_detector.WASBDetector(sport=sport)
    fs = list(frames())
    h, w = fs[0].shape[:2]
    cands = det.candidates(fs, w, h)
    out = {}
    for i, cs in enumerate(cands):
        if i % STEP == 0 and cs:
            b = max(cs, key=lambda c: c.mass)
            out[i] = (b.x, b.y, b.peak)
    return out


def main(names):
    OUT.mkdir(parents=True, exist_ok=True)
    sf = single_frame_models()
    for name in names:
        if name.startswith('wasb_'):
            dets = wasb(name.split('_', 1)[1])
        else:
            run = sf[name]()
            dets = {}
            for i, f in enumerate(frames()):
                if i % STEP == 0:
                    r = run(f)
                    if r is not None:
                        dets[i] = r
        (OUT / f'{name}.json').write_text(json.dumps({str(k): v for k, v in dets.items()}))
        print(name, 'quadros com bola (score>=0.25):', sum(1 for v in dets.values() if v[2] >= 0.25), flush=True)


def audit(n_sheets=6, per_sheet=6, seed=0):
    """Folhas com quadros amostrados e as detecções numeradas por modelo."""
    runs = {p.stem: {int(k): v for k, v in json.loads(p.read_text()).items()} for p in sorted(OUT.glob('*.json'))}
    names = list(runs)
    fs = {i: f for i, f in enumerate(frames()) if i % STEP == 0}
    rng = np.random.default_rng(seed)
    pick = sorted(rng.choice(sorted(fs), n_sheets * per_sheet, replace=False))
    colors = [(0, 0, 255), (0, 255, 0), (255, 0, 0), (0, 255, 255), (255, 0, 255), (255, 255, 0), (255, 255, 255), (0, 128, 255)]
    legend = ' '.join(f'{j}={n}' for j, n in enumerate(names))
    (OUT / 'audit_legend.txt').write_text(legend + '\n' + json.dumps([int(p) for p in pick]))
    for s in range(n_sheets):
        tiles = []
        for i in pick[s * per_sheet:(s + 1) * per_sheet]:
            img = fs[i][:, 120:840].copy()  # tira as barras pretas
            for j, n in enumerate(names):
                d = runs[n].get(i)
                if d and d[2] >= 0.25:
                    x, y = int(d[0]) - 120, int(d[1])
                    cv2.circle(img, (x, y), 10 + 3 * j, colors[j % 8], 2)
                    cv2.putText(img, str(j), (x + 12 + 3 * j, y - 4 - 6 * j), cv2.FONT_HERSHEY_SIMPLEX, 0.5, colors[j % 8], 2)
            cv2.putText(img, f'q{i}', (5, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
            tiles.append(img)
        rows = [np.hstack(tiles[k:k + 2]) for k in range(0, len(tiles), 2)]
        cv2.imwrite(str(OUT / f'audit_{s:02d}.jpg'), np.vstack(rows))
    print(legend)


if __name__ == '__main__':
    if sys.argv[1:] == ['audit']:
        audit()
    else:
        main(sys.argv[1:])
