"""Detector de bola WASB (nttcom/WASB-SBDT, BMVC 2023, MIT) — padrão do vôlei.

Por que: no benchmark (docs/research/benchmark-bola-pose-volei-basquete.md),
com 4.992 quadros de vôlei de quadra e câmera lateral fixa, o WASB com pesos de
vôlei teve F1 0,955 a 10 px (passo 3), contra 0,481 do VballNet V1b.

Modelo (configs/model/wasb.yaml do repositório original):
- HRNet pequena, entrada 3 quadros RGB 512x288 concatenados (9 canais),
  normalização ImageNet; saída 3 heatmaps 512x288 (logits -> sigmoid).
- Pós-processamento do original: limiar 0,5, componentes conexas, centro
  ponderado pelo heatmap; score = soma do heatmap no blob.
- Janelas de 3 quadros sem sobreposição (step=3) por padrão; step=1 avalia
  cada quadro em 3 janelas e fica com o melhor candidato (mais lento, ~+2% F1).

Integração: mesma interface de `VballNetDetector.candidates` (lista de
`Candidate` por frame); a escolha entre candidatos é do filtro de trajetória.
Vídeo fora de 16:9 é coberto por recortes 512x288 (`Canvas`).
"""
from __future__ import annotations

import sys
from pathlib import Path
from typing import Callable, Iterable, Optional

import cv2
import numpy as np
import torch

from config.settings import WASB_DIR, WASB_SCORE_THRESHOLD, WASB_STEP, WASB_WEIGHTS
from core.background import Canvas
from core.tracknet_detector import Candidate, merge_blobs

if str(WASB_DIR.parent / "wasb_repo") not in sys.path:
    sys.path.insert(0, str(WASB_DIR.parent / "wasb_repo"))
from hrnet import HRNet  # noqa: E402

IN_W, IN_H = 512, 288
FRAMES = 3
_MEAN = np.array([0.485, 0.456, 0.406], np.float32)
_STD = np.array([0.229, 0.224, 0.225], np.float32)

# configs/model/wasb.yaml do WASB-SBDT
_CFG = {
    "frames_in": 3, "frames_out": 3, "out_scales": [0],
    "MODEL": {"EXTRA": {
        "FINAL_CONV_KERNEL": 1, "PRETRAINED_LAYERS": ["*"],
        "STEM": {"INPLANES": 64, "STRIDES": [1, 1]},
        "STAGE1": {"NUM_MODULES": 1, "NUM_BRANCHES": 1, "BLOCK": "BOTTLENECK",
                   "NUM_BLOCKS": [1], "NUM_CHANNELS": [32], "FUSE_METHOD": "SUM"},
        "STAGE2": {"NUM_MODULES": 1, "NUM_BRANCHES": 2, "BLOCK": "BASIC",
                   "NUM_BLOCKS": [2, 2], "NUM_CHANNELS": [16, 32], "FUSE_METHOD": "SUM"},
        "STAGE3": {"NUM_MODULES": 1, "NUM_BRANCHES": 3, "BLOCK": "BASIC",
                   "NUM_BLOCKS": [2, 2, 2], "NUM_CHANNELS": [16, 32, 64], "FUSE_METHOD": "SUM"},
        "STAGE4": {"NUM_MODULES": 1, "NUM_BRANCHES": 4, "BLOCK": "BASIC",
                   "NUM_BLOCKS": [2, 2, 2, 2], "NUM_CHANNELS": [16, 32, 64, 128],
                   "FUSE_METHOD": "SUM"},
        "DECONV": {"NUM_DECONVS": 0, "KERNEL_SIZE": [], "NUM_BASIC_BLOCKS": 2},
    }, "INIT_WEIGHTS": True},
}


class _Cfg(dict):
    """dict com acesso por atributo (o hrnet.py original usa cfg.MODEL.EXTRA e cfg['x'])."""

    def __init__(self, d):
        super().__init__({k: _Cfg(v) if isinstance(v, dict) else v for k, v in d.items()})

    __getattr__ = dict.__getitem__


def available(sport: str = "volleyball") -> bool:
    return sport in WASB_WEIGHTS and Path(WASB_WEIGHTS[sport]).exists()


def heatmap_blobs(hm: np.ndarray, threshold: float = WASB_SCORE_THRESHOLD,
                  max_blobs: int = 5) -> list[tuple[float, float, float, float]]:
    """(x, y, pico, soma) no espaço 512x288, igual ao concomp do original."""
    if hm.max() <= threshold:
        return []
    n, labels = cv2.connectedComponents((hm > threshold).astype(np.uint8))
    out = []
    for m in range(1, n):
        ys, xs = np.where(labels == m)
        ws = hm[ys, xs]
        s = float(ws.sum())
        out.append((float((xs * ws).sum() / s), float((ys * ws).sum() / s),
                    float(ws.max()), s))
    out.sort(key=lambda b: -b[3])
    return out[:max_blobs]


class WASBDetector:
    """Detector de bola WASB (PyTorch)."""

    def __init__(self, sport: str = "volleyball", device: Optional[str] = None,
                 step: int = WASB_STEP, score_threshold: float = WASB_SCORE_THRESHOLD,
                 batch_size: int = 8):
        weights = Path(WASB_WEIGHTS[sport])
        if not weights.exists():
            raise FileNotFoundError(
                f"Pesos do WASB não encontrados: {weights}. Veja o README.")
        if step not in (1, 3):
            raise ValueError("step deve ser 1 ou 3")
        self.device = torch.device(device or ("cuda" if torch.cuda.is_available() else "cpu"))
        self.model = HRNet(_Cfg(_CFG))
        ckpt = torch.load(str(weights), map_location=self.device, weights_only=False)
        state = {k.removeprefix("module."): v for k, v in ckpt["model_state_dict"].items()}
        self.model.load_state_dict(state)
        self.model.to(self.device).eval()
        self.step = step
        self.score_threshold = score_threshold
        self.batch_size = batch_size
        self.name = f"wasb_{sport}_step{step}"

    def canvas(self, frame_w: int, frame_h: int) -> Canvas:
        return Canvas(frame_w, frame_h, tile_w=IN_W, tile_h=IN_H)

    @staticmethod
    def _norm(tile_rgb: np.ndarray) -> np.ndarray:
        x = (tile_rgb.astype(np.float32) / 255.0 - _MEAN) / _STD
        return np.moveaxis(x, -1, 0)  # (3, H, W)

    @torch.no_grad()
    def _infer(self, clips: list[np.ndarray]) -> np.ndarray:
        """clips: (9, H, W) cada -> heatmaps (N, 3, H, W) em [0, 1]."""
        out = []
        for b in range(0, len(clips), self.batch_size):
            x = torch.from_numpy(np.stack(clips[b:b + self.batch_size])).to(self.device)
            out.append(torch.sigmoid(self.model(x)[0]).cpu().numpy())
        return np.concatenate(out)

    def candidates(
        self,
        frames_bgr: Iterable[np.ndarray],
        frame_w: int,
        frame_h: int,
        n_expected: Optional[int] = None,
        on_progress: Optional[Callable[[float], None]] = None,
        max_cands: int = 3,
    ) -> list[list[Candidate]]:
        """Candidatos por frame (coordenadas do frame original), em streaming."""
        canvas = self.canvas(frame_w, frame_h)
        T = len(canvas.tiles)
        merge_dist = 6.0 * max(canvas.sx, canvas.sy)
        tiles: dict[int, list[np.ndarray]] = {}   # frame -> tiles normalizados
        per_frame: dict[int, list[Candidate]] = {}
        out: list[list[Candidate]] = []
        state = {"n": 0, "next": 0}               # frames vistos; próxima janela

        def run(starts: list[int]):
            """Roda as janelas e fecha os frames que já receberam todas."""
            n = state["n"]
            clips, keys = [], []
            for s in starts:
                idx = [min(s + j, n - 1) for j in range(FRAMES)]  # fim: repete o último
                for k in range(T):
                    clips.append(np.concatenate([tiles[i][k] for i in idx]))
                    keys.append((s, k))
            for (s, k), hm3 in zip(keys, self._infer(clips)):
                ox, oy = canvas.tiles[k]
                for j in range(FRAMES):
                    f = s + j
                    if f >= n:
                        break
                    for x, y, peak, mass in heatmap_blobs(hm3[j], self.score_threshold):
                        per_frame.setdefault(f, []).append(Candidate(
                            x=(ox + x) * canvas.sx, y=(oy + y) * canvas.sy,
                            peak=peak, mass=mass))
            # step=3: frame f só está na janela f//3*3; step=1: nas janelas f-2..f.
            last = starts[-1]
            done = min(n, last + FRAMES if self.step == FRAMES else last + 1)
            while len(out) < done:
                c = sorted(per_frame.pop(len(out), []), key=lambda k: -k.mass)
                out.append(merge_blobs(c, merge_dist, max_cands) if c else [])
            for f in [f for f in tiles if f < state["next"]]:
                del tiles[f]   # nenhuma janela futura começa antes de "next"
            if on_progress and n_expected:
                on_progress(min(1.0, len(out) / n_expected))

        pending: list[int] = []
        for frame in frames_bgr:
            img = canvas.make(frame)
            tiles[state["n"]] = [self._norm(canvas.tile(img, k)) for k in range(T)]
            state["n"] += 1
            while state["next"] + FRAMES <= state["n"]:   # janela completa
                pending.append(state["next"])
                state["next"] += self.step
            if len(pending) * T >= self.batch_size:
                run(pending)
                pending = []
        if state["n"] == 0:
            return []
        while state["next"] < state["n"]:   # janelas finais, completadas repetindo o último
            pending.append(state["next"])
            state["next"] += self.step
        if pending:
            run(pending)
        if on_progress:
            on_progress(1.0)
        return out
