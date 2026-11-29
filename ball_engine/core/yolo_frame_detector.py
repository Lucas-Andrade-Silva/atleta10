"""Detector de bola de quadro único (YOLO "sports ball") — padrão do basquete.

Por que: no cenário do Atleta10 (celular fixo na horizontal, perto da quadra, um
atleta), a bola de basquete é grande na imagem e um detector de quadro único
basta. No vídeo amador de teste, o YOLO11x COCO achou a bola em ~85% dos quadros
de referência, com 20/20 detecções corretas na auditoria visual; os modelos
temporais (WASB) ficaram em ~32% (docs/research/benchmark-bola-pose-volei-
basquete.md, seção 3.1).

Sem filtro de "objeto parado": testado e descartado — para pegar uma placa
fixa ele apagaria também o ponto de quique de um drible parado. Erros isolados
ficam com o filtro de trajetória do hybrid_detector.

Licença: Ultralytics YOLO é AGPL-3.0. Serve para a demo do hackathon; para o
produto, trocar por um RF-DETR (Apache 2.0) treinado com vídeos próprios.
"""
from __future__ import annotations

from typing import Callable, Iterable, Optional

import numpy as np

from config.settings import YOLO_FRAME_CONF, YOLO_FRAME_IMGSZ, YOLO_FRAME_WEIGHTS
from core.tracknet_detector import Candidate

SPORTS_BALL = 32  # COCO


class YoloFrameDetector:
    """YOLO por quadro, mesma interface de candidatos do WASB/VballNet."""

    def __init__(self, weights: str = YOLO_FRAME_WEIGHTS, conf: float = YOLO_FRAME_CONF,
                 imgsz: int = YOLO_FRAME_IMGSZ, device: Optional[str] = None):
        from ultralytics import YOLO
        self.model = YOLO(weights)
        self.conf, self.imgsz, self.device = conf, imgsz, device
        self.name = f"yolo_{str(weights).rsplit('/', 1)[-1].rsplit('.', 1)[0]}"

    def canvas(self, frame_w: int, frame_h: int):
        from core.background import Canvas
        return Canvas(frame_w, frame_h)  # só para a estatística de recortes

    def detect(self, frame_bgr: np.ndarray, max_cands: int = 3) -> list[Candidate]:
        kw = {} if self.device is None else {"device": self.device}
        r = self.model.predict(frame_bgr, classes=[SPORTS_BALL], conf=self.conf,
                               imgsz=self.imgsz, verbose=False, **kw)[0]
        if r.boxes is None or len(r.boxes) == 0:
            return []
        out = [Candidate(x=(x1 + x2) / 2, y=(y1 + y2) / 2, peak=float(c), mass=float(c))
               for (x1, y1, x2, y2), c in zip(r.boxes.xyxy.tolist(), r.boxes.conf.tolist())]
        out.sort(key=lambda c: -c.peak)
        return out[:max_cands]

    def candidates(
        self,
        frames_bgr: Iterable[np.ndarray],
        frame_w: int,
        frame_h: int,
        n_expected: Optional[int] = None,
        on_progress: Optional[Callable[[float], None]] = None,
        max_cands: int = 3,
    ) -> list[list[Candidate]]:
        out = []
        for i, f in enumerate(frames_bgr):
            out.append(self.detect(f, max_cands))
            if on_progress and n_expected:
                on_progress(min(1.0, (i + 1) / n_expected))
        if on_progress:
            on_progress(1.0)
        return out
