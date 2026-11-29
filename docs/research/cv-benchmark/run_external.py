"""Roda modelos de fora do WASB (VballNet, TrackNetV3, YOLOv8) nos clipes de vôlei.

Uso: python run_external.py <modelo> [<modelo> ...]
modelos: vballnet_v1b, vballnet_v1c, tracknetv3, yolov8n

Cada modelo devolve, por quadro, só o melhor candidato (x, y, score), sem
pós-processamento de trajetória: é a saída "crua" do detector, comparável à
saída do WASB com o rastreador online padrão.
"""
from __future__ import annotations

import sys
import time
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / 'ball_engine_ref' / 'ball_engine'))

from common import ROOT, Dump, volleyball_clips
SPORT = 'volleyball'  # noqa: E402

VISI_THR = 0.5  # score mínimo para declarar "bola visível" (mesmo do eval do WASB)


def run_vballnet(name, clips):
    from core.vballnet_detector import VballNetDetector
    onnx = {'vballnet_v1b': 'VballNetGridV1b_seq9_grayscale_20260319_193937.onnx',
            'vballnet_v1c': 'VballNetGridV1c_seq9_grayscale_20260317.onnx'}[name]
    det = VballNetDetector(HERE.parent / 'ball_engine_ref/ball_engine/models/vballnet' / onnx,
                           conf_threshold=0.05)
    dump = Dump(ROOT / 'results' / SPORT / f'{name}.csv')
    for (m, c), gt in clips.items():
        frames = [cv2.imread(p) for p, _ in gt]
        h, w = frames[0].shape[:2]
        t0 = time.time()
        cands = det.candidates(frames, w, h, max_cands=1)
        dump.time(time.time() - t0, len(frames))
        for (p, _), cs in zip(gt, cands):
            if cs:
                b = max(cs, key=lambda k: k.peak)
                dump.row(p, b.x, b.y, b.peak >= VISI_THR, b.peak)
            else:
                dump.row(p, -1, -1, 0, 0)
    dump.close()


def run_tracknetv3(clips):
    from core.background import Canvas
    from core.tracknet_detector import TrackNetV3Detector
    det = TrackNetV3Detector(use_inpaint=False)
    dump = Dump(ROOT / 'results' / SPORT / 'tracknetv3.csv')
    for (m, c), gt in clips.items():
        frames = [cv2.imread(p) for p, _ in gt]
        h, w = frames[0].shape[:2]
        t0 = time.time()
        canvas = Canvas(w, h)
        med = np.median(np.stack([canvas.make(f) for f in frames]), axis=0).astype(np.uint8)
        cands = det.candidates(frames, canvas, lambda f: med)
        dump.time(time.time() - t0, len(frames))
        for (p, _), cs in zip(gt, cands):
            if cs:
                b = max(cs, key=lambda k: k.mass)
                dump.row(p, b.x, b.y, b.peak >= VISI_THR, b.peak)
            else:
                dump.row(p, -1, -1, 0, 0)
    dump.close()


def run_yolo(name, clips):
    from ultralytics import YOLO
    model = YOLO(str(ROOT.parent / 'hackasEsporteFilasOff' / 'yolov8n.pt') if name == 'yolov8n' else f'{name}.pt')
    dump = Dump(ROOT / 'results' / SPORT / f'{name}.csv')
    for (m, c), gt in clips.items():
        frames = [cv2.imread(p) for p, _ in gt]
        t0 = time.time()
        res = [r for f in frames for r in model.predict(f, classes=[32], conf=0.05, imgsz=1280, verbose=False)]
        dump.time(time.time() - t0, len(frames))
        for (p, _), r in zip(gt, res):
            if len(r.boxes):
                i = int(r.boxes.conf.argmax())
                x0, y0, x1, y1 = r.boxes.xyxy[i].tolist()
                s = float(r.boxes.conf[i])
                # limiar menor que os heatmaps: confiança do YOLO é calibrada de outro jeito
                dump.row(p, (x0 + x1) / 2, (y0 + y1) / 2, s >= 0.25, s)
            else:
                dump.row(p, -1, -1, 0, 0)
    dump.close()


if __name__ == '__main__':
    if sys.argv[1] in ('volleyball', 'basketball'):
        SPORT = sys.argv.pop(1)
    clips = volleyball_clips(SPORT)
    print('clipes', len(clips))
    for name in sys.argv[1:]:
        t = time.time()
        if name.startswith('vballnet'):
            run_vballnet(name, clips)
        elif name == 'tracknetv3':
            run_tracknetv3(clips)
        elif name.startswith('yolo'):
            run_yolo(name, clips)
        print(name, 'ok', round(time.time() - t, 1), 's')
