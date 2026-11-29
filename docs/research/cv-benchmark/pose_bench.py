"""Benchmark de pose nos jogadores anotados do DeepSport (basquete, câmera fixa lateral).

Gabarito: pés (foot1, foot2, z=0, sem esquerdo/direito) projetados na imagem.
Cenário Atleta10 (um atleta): recorte em volta de cada jogador anotado; o modelo
roda no recorte e a pessoa escolhida é a de caixa mais central (sem usar o gabarito).

Métricas, normalizadas pela altura do jogador em pixels (h = pé - cabeça):
- detectou: achou alguma pessoa no recorte
- erro do pé: distância média entre os 2 pés previstos e os 2 do gabarito
  (melhor das 2 atribuições), em fração de h. "pé" = média calcanhar+dedão quando
  o modelo tem pés; senão o tornozelo. Também reportamos só o tornozelo.
- PCK@5% e @10%: fração de pés com erro < 0,05h / 0,10h (não detectado conta como erro)

Uso: python pose_bench.py [modelo ...]
"""
from __future__ import annotations

import sys
import time
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from deepsport import instants  # noqa: E402

ROOT = HERE.parent
OUT = ROOT / 'results' / 'pose'

# índices (tornozelo E, tornozelo D, [calcanhar E, calcanhar D, dedão E, dedão D])
COCO_FEET = dict(ankle=(15, 16))
MP_FEET = dict(ankle=(27, 28), heel=(29, 30), toe=(31, 32))
HALPE_FEET = dict(ankle=(15, 16), heel=(24, 25), toe=(20, 21))


def players():
    out = []
    for ins in instants():
        W, H = ins['size']
        for p in ins['players']:
            head = np.array(p['head']); f1, f2 = np.array(p['foot1']), np.array(p['foot2'])
            h = max(f1[1], f2[1]) - head[1]
            if h < 80:
                continue
            cx = (head[0] + f1[0] + f2[0]) / 3
            x0, x1 = cx - 0.45 * h, cx + 0.45 * h
            y0, y1 = head[1] - 0.25 * h, max(f1[1], f2[1]) + 0.12 * h
            if x0 < 0 or y0 < 0 or x1 > W or y1 > H:
                continue  # jogador cortado pela borda da imagem
            out.append(dict(img=ins['frame0'], box=(int(x0), int(y0), int(x1), int(y1)),
                            feet=np.stack([f1, f2]), h=h))
    return out


# --------------------------------------------------------------- modelos
class MediaPipe:
    device = 'CPU'

    def __init__(self, variant):
        import mediapipe as mp
        from mediapipe.tasks.python import BaseOptions, vision
        self.mp = mp
        opts = vision.PoseLandmarkerOptions(
            base_options=BaseOptions(model_asset_path=str(ROOT / 'pose_models' / f'pose_landmarker_{variant}.task')),
            running_mode=vision.RunningMode.IMAGE, num_poses=3)
        self.lm = vision.PoseLandmarker.create_from_options(opts)
        self.feet = MP_FEET

    def __call__(self, crop):
        h, w = crop.shape[:2]
        img = self.mp.Image(image_format=self.mp.ImageFormat.SRGB, data=cv2.cvtColor(crop, cv2.COLOR_BGR2RGB))
        res = self.lm.detect(img)
        return [np.array([[l.x * w, l.y * h] for l in pose]) for pose in res.pose_landmarks]


class RTM:
    device = 'CPU (onnxruntime)'
    URLS = {
        'rtmpose_s_halpe26': ('https://download.openmmlab.com/mmpose/v1/projects/rtmposev1/onnx_sdk/rtmpose-s_simcc-body7_pt-body7-halpe26_700e-256x192-7f134165_20230605.zip', HALPE_FEET),
        'rtmpose_m_halpe26': ('https://download.openmmlab.com/mmpose/v1/projects/rtmposev1/onnx_sdk/rtmpose-m_simcc-body7_pt-body7-halpe26_700e-256x192-4d3e73dd_20230605.zip', HALPE_FEET),
        'rtmpose_m_coco17': ('https://download.openmmlab.com/mmpose/v1/projects/rtmposev1/onnx_sdk/rtmpose-m_simcc-body7_pt-body7_420e-256x192-e48f03d0_20230504.zip', COCO_FEET),
    }

    def __init__(self, name):
        from rtmlib import RTMPose
        url, self.feet = self.URLS[name]
        self.m = RTMPose(url, model_input_size=(192, 256), backend='onnxruntime', device='cpu')

    def __call__(self, crop):
        h, w = crop.shape[:2]
        kps, _ = self.m(crop, bboxes=[[0, 0, w, h]])  # top-down: o recorte é a caixa
        return [k for k in kps]


class YoloPose:
    device = 'GPU (RTX 3050)'

    def __init__(self, name):
        from ultralytics import YOLO
        self.m = YOLO(f'{name}.pt')
        self.feet = COCO_FEET

    def __call__(self, crop):
        r = self.m.predict(crop, verbose=False, conf=0.25)[0]
        return [k for k in r.keypoints.xy.cpu().numpy()] if r.keypoints is not None else []


class RFDetrPose:
    device = 'GPU (RTX 3050)'

    def __init__(self):
        from rfdetr import RFDETRKeypointPreview
        self.m = RFDETRKeypointPreview()
        self.feet = COCO_FEET

    def __call__(self, crop):
        k = self.m.predict(cv2.cvtColor(crop, cv2.COLOR_BGR2RGB), threshold=0.3, include_source_image=False)
        if isinstance(k, (list, tuple)):
            k = k[0]
        return [np.asarray(x) for x in k.xy]


def build(name):
    if name.startswith('mediapipe_'):
        return MediaPipe(name.split('_', 1)[1])
    if name.startswith('rtmpose'):
        return RTM(name)
    if name.startswith('yolo'):
        return YoloPose(name)
    if name == 'rfdetr_keypoint':
        return RFDetrPose()
    raise ValueError(name)


# --------------------------------------------------------------- avaliação
def foot_points(kp, feet, kind):
    a = kp[list(feet['ankle'])]
    if kind == 'ankle' or 'heel' not in feet:
        return a
    return (kp[list(feet['heel'])] + kp[list(feet['toe'])]) / 2


def pick_central(poses, w, h):
    best, bd = None, 1e9
    for kp in poses:
        kp = np.asarray(kp)
        good = kp[(kp[:, 0] > 0) | (kp[:, 1] > 0)]
        if len(good) == 0:
            continue
        c = good.mean(axis=0)
        d = np.hypot(c[0] - w / 2, c[1] - h / 2)
        if d < bd:
            best, bd = kp, d
    return best


def run(name, plist):
    model = build(name)
    img_cache = {}
    errs = {'foot': [], 'ankle': []}
    detected, times = 0, []
    for p in plist:
        if p['img'] not in img_cache:
            img_cache.clear(); img_cache[p['img']] = cv2.imread(p['img'])
        x0, y0, x1, y1 = p['box']
        crop = np.ascontiguousarray(img_cache[p['img']][y0:y1, x0:x1])
        t = time.perf_counter(); poses = model(crop); times.append(time.perf_counter() - t)
        kp = pick_central(poses, x1 - x0, y1 - y0)
        gt = p['feet'] - np.array([x0, y0])
        if kp is None:
            for k in errs: errs[k] += [np.inf, np.inf]
            continue
        detected += 1
        for kind in errs:
            pr = foot_points(kp, model.feet, kind)
            e1 = np.linalg.norm(pr - gt, axis=1)
            e2 = np.linalg.norm(pr[::-1] - gt, axis=1)
            e = e1 if e1.sum() <= e2.sum() else e2
            errs[kind] += list(e / p['h'])
    res = dict(name=name, device=model.device, n=len(plist), det=detected / len(plist),
               ms=1000 * float(np.median(times[5:] or times)),
               has_feet='heel' in model.feet)
    for kind, e in errs.items():
        e = np.array(e)
        res[f'{kind}_med'] = float(np.median(e[np.isfinite(e)])) if np.isfinite(e).any() else float('nan')
        res[f'{kind}_pck5'] = float((e < 0.05).mean())
        res[f'{kind}_pck10'] = float((e < 0.10).mean())
    return res


MODELS = ['mediapipe_lite', 'mediapipe_full', 'mediapipe_heavy', 'rtmpose_s_halpe26', 'rtmpose_m_halpe26',
          'rtmpose_m_coco17', 'yolo11n-pose', 'yolo11x-pose', 'rfdetr_keypoint']

if __name__ == '__main__':
    plist = players()
    print('jogadores avaliados:', len(plist))
    OUT.mkdir(parents=True, exist_ok=True)
    rows = []
    for name in sys.argv[1:] or MODELS:
        try:
            r = run(name, plist)
        except Exception as e:  # noqa: BLE001 — registra e segue com os outros
            print(name, 'FALHOU', repr(e)); continue
        rows.append(r)
        print(r, flush=True)
        (OUT / f'{name}.txt').write_text(repr(r))
    lines = ['# Pose: pés no DeepSport (basquete, câmera fixa)', '',
             f'{len(plist)} jogadores (h ≥ 80 px, inteiros na imagem). Erro em fração da altura do jogador.', '',
             '| Modelo | Pés (calcanhar/dedão)? | Detectou | Pé: erro mediano | Pé: PCK@5% | Pé: PCK@10% | Tornozelo: erro mediano | Tornozelo: PCK@10% | ms/recorte | Hardware |',
             '|---|---|---|---|---|---|---|---|---|---|']
    for r in sorted(rows, key=lambda r: -r['foot_pck10']):
        lines.append(f"| {r['name']} | {'sim' if r['has_feet'] else 'não (usa tornozelo)'} | {r['det']:.1%} | "
                     f"{r['foot_med']:.3f} | {r['foot_pck5']:.1%} | {r['foot_pck10']:.1%} | {r['ankle_med']:.3f} | "
                     f"{r['ankle_pck10']:.1%} | {r['ms']:.0f} | {r['device']} |")
    if not sys.argv[1:]:
        (ROOT / 'results' / 'pose_feet.md').write_text('\n'.join(lines) + '\n', encoding='utf8')
    print('\n'.join(lines))
