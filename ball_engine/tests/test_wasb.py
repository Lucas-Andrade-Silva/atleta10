"""WASB sem pesos: blobs do heatmap e janelas de 3 quadros em streaming (modelo falso)."""
import sys
from pathlib import Path

import numpy as np
import pytest
import torch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from core import wasb_detector as wd  # noqa: E402
from core.wasb_detector import IN_H, IN_W, WASBDetector, heatmap_blobs  # noqa: E402


def test_heatmap_blobs_weighted_center_and_threshold():
    hm = np.zeros((IN_H, IN_W), np.float32)
    hm[100, 200] = 0.9
    hm[100, 201] = 0.9            # blob simétrico -> centro em x=200,5
    hm[50, 50] = 0.4              # abaixo do limiar
    (x, y, peak, mass), = heatmap_blobs(hm, threshold=0.5)
    assert (x, y) == pytest.approx((200.5, 100.0))
    assert peak == pytest.approx(0.9)
    assert mass == pytest.approx(1.8)
    assert heatmap_blobs(np.zeros_like(hm)) == []


def test_heatmap_blobs_sorted_by_mass():
    hm = np.zeros((IN_H, IN_W), np.float32)
    hm[10, 10] = 0.6
    hm[200:203, 300:303] = 0.8
    blobs = heatmap_blobs(hm)
    assert [round(b[0]) for b in blobs] == [301, 10]


class FakeHRNet(torch.nn.Module):
    """Marca a bola no pixel (y, x) = (frame, 2*frame) do heatmap de cada quadro.

    O "número do quadro" vem do valor do canal R normalizado do próprio quadro,
    então dá para conferir que cada saída corresponde ao quadro certo da janela.
    """

    def forward(self, x):
        b = x.shape[0]
        out = torch.full((b, 3, IN_H, IN_W), -20.0)
        for i in range(b):
            for j in range(3):
                r = x[i, 3 * j, 0, 0].item() * wd._STD[0] + wd._MEAN[0]
                f = int(round(r * 255))
                out[i, j, f, 2 * f] = 20.0
        return {0: out}


def _detector(step):
    det = WASBDetector.__new__(WASBDetector)
    det.device = torch.device("cpu")
    det.model = FakeHRNet()
    det.step, det.score_threshold, det.batch_size = step, 0.5, 4
    det.name = "fake"
    return det


def _frames(n):
    # quadro f tem valor f em todos os pixels (1280x720 -> recorte único 512x288)
    return [np.full((720, 1280, 3), f, np.uint8) for f in range(n)]


@pytest.mark.parametrize("step", [1, 3])
@pytest.mark.parametrize("n", [1, 2, 3, 7, 10, 25])
def test_every_frame_gets_its_own_detection(step, n):
    out = _detector(step).candidates(_frames(n), 1280, 720)
    assert len(out) == n
    sx = 1280 / IN_W
    for f, cands in enumerate(out):
        assert cands, f"quadro {f} sem candidato"
        best = max(cands, key=lambda c: c.mass)
        assert best.x == pytest.approx(2 * f * sx, abs=1e-3)
        assert best.y == pytest.approx(f * sx, abs=1e-3)


def test_available_false_without_weights():
    assert wd.available("basketball") is False
