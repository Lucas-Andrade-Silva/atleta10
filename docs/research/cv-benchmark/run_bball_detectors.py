"""Detectores de bola treinados em basquete (pesos públicos) no DeepSport.

Uso: python run_bball_detectors.py
Grava results/basketball/<nome>.csv no mesmo formato dos outros (avalia com evaluate.py).
Só o quadro t0 (2.jpg) de cada clipe é processado: são detectores de quadro único.
"""
from __future__ import annotations

import sys
import time
from pathlib import Path

import cv2

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from common import ROOT, Dump, volleyball_clips  # noqa: E402

EXT = ROOT / 'ext_models'
BALL_WORDS = ('basketball', 'ball', 'sports ball')


def yolo_runner(weights, imgsz=1280):
    from ultralytics import YOLO
    m = YOLO(str(weights))
    ball_ids = [i for i, n in m.names.items() if n.lower() in BALL_WORDS]
    print(weights.name, 'classes:', m.names if len(m.names) < 12 else len(m.names), '-> bola', ball_ids)

    def run(img):
        r = m.predict(img, classes=ball_ids, conf=0.05, imgsz=imgsz, verbose=False)[0]
        if not len(r.boxes):
            return None
        i = int(r.boxes.conf.argmax())
        x0, y0, x1, y1 = r.boxes.xyxy[i].tolist()
        return (x0 + x1) / 2, (y0 + y1) / 2, float(r.boxes.conf[i])
    return run


def rfdetr_runner(ckpt):
    import torch
    from rfdetr import RFDETRNano
    args = torch.load(str(ckpt), map_location='cpu', weights_only=False)['args']
    names = list(getattr(args, 'class_names', []) or [])
    m = RFDETRNano(pretrain_weights=str(ckpt), num_classes=len(names) or None)
    ball_ids = [i for i, n in enumerate(names) if n.lower() in BALL_WORDS]
    print(ckpt.name, 'classes:', names, '-> bola', ball_ids)

    def run(img):
        d = m.predict(cv2.cvtColor(img, cv2.COLOR_BGR2RGB), threshold=0.05)
        best = None
        for (x0, y0, x1, y1), c, s in zip(d.xyxy, d.class_id, d.confidence):
            if int(c) in ball_ids and (best is None or s > best[2]):
                best = ((x0 + x1) / 2, (y0 + y1) / 2, float(s))
        return best
    return run


MODELS = {
    'bb_avishah3_yolov8': lambda: yolo_runner(EXT / 'avishah3' / 'best.pt'),
    'bb_hf446_yolo11m': lambda: yolo_runner(EXT / 'hf_446' / 'v1-yolo11m_finetuned.pt'),
    'bb_hf446_yolo26m': lambda: yolo_runner(EXT / 'hf_446' / 'v1-yolo26m_finetuned.pt'),
    'bb_ebard_yolov8n': lambda: yolo_runner(EXT / 'ebard' / 'BODD_yolov8n_0001.onnx', imgsz=640),
    'bb_ebard_rfdetr_nano': lambda: rfdetr_runner(EXT / 'ebard' / 'BODD_rf-detr-nano_0000' / 'checkpoint_best_total.pth'),
}

if __name__ == '__main__':
    clips = volleyball_clips('basketball')
    for name in sys.argv[1:] or MODELS:
        try:
            run = MODELS[name]()
        except Exception as e:  # noqa: BLE001
            print(name, 'FALHOU ao carregar:', repr(e)); continue
        dump = Dump(ROOT / 'results' / 'basketball' / f'{name}.csv')
        for (m, c), gt in clips.items():
            for p, _ in gt:
                if not p.endswith('2.jpg'):
                    dump.row(p, -1, -1, 0, 0); continue
                img = cv2.imread(p)
                t0 = time.time(); r = run(img); dump.time(time.time() - t0, 1)
                if r is None:
                    dump.row(p, -1, -1, 0, 0)
                else:
                    dump.row(p, r[0], r[1], r[2] >= 0.25, r[2])
        dump.close()
        print(name, 'ok', flush=True)
