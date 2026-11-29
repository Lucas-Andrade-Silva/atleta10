"""YOLO de quadro único: ordem e coordenadas dos candidatos (modelo falso)."""
import sys
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pytest
import torch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from core.yolo_frame_detector import YoloFrameDetector  # noqa: E402

W, H = 1280, 720


class _Boxes:
    def __init__(self, xyxy, conf):
        self.xyxy, self.conf = torch.tensor(xyxy), torch.tensor(conf)

    def __len__(self):
        return len(self.conf)


class FakeYOLO:
    def __init__(self, boxes):
        self.boxes = boxes

    def predict(self, frame, **kw):
        assert kw["classes"] == [32]
        return [SimpleNamespace(boxes=self.boxes)]


def _det(boxes):
    det = YoloFrameDetector.__new__(YoloFrameDetector)
    det.model, det.conf, det.imgsz, det.device = FakeYOLO(boxes), 0.25, 1280, None
    return det


def test_candidates_sorted_by_confidence_with_box_centers():
    det = _det(_Boxes([[0., 0., 10., 10.], [100., 100., 120., 120.]], [0.3, 0.8]))
    out = det.candidates([np.zeros((H, W, 3), np.uint8)] * 3, W, H)
    assert len(out) == 3
    best, other = out[0]
    assert (best.x, best.y) == (110.0, 110.0)
    assert best.peak == pytest.approx(0.8)
    assert (other.x, other.y) == (5.0, 5.0)


def test_no_boxes_gives_empty_candidates():
    det = _det(_Boxes(torch.zeros((0, 4)).tolist(), []))
    assert det.candidates([np.zeros((H, W, 3), np.uint8)], W, H) == [[]]
