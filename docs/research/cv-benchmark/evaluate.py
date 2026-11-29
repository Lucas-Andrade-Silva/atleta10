"""Avalia todas as predições de bola de um esporte com a mesma régua.

Uso: python evaluate.py volleyball

Métrica igual ao WASB (Evaluator): por quadro
- gabarito visível e predição visível: TP se distância < limiar, senão FP1
- gabarito visível e predição ausente: FN
- gabarito invisível e predição visível: FP2; ambos invisíveis: TN
Precision = TP/(TP+FP1+FP2), Recall = TP/(TP+FN), Accuracy = (TP+TN)/total.
Só entram os quadros que todos os modelos predisseram (o WASB com step=3
pula os 2 últimos de cada clipe de 41).
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from common import EVAL_FRAMES, ROOT, key, volleyball_clips  # noqa: E402

THRESHOLDS = [4, 10, 20]


def load(path):
    preds = {}
    for line in Path(path).read_text().splitlines():
        p, x, y, v, s = line.rsplit(',', 4)
        preds[key(p)] = (float(x), float(y), int(v), float(s))
    t = np.loadtxt(str(path) + '.time', delimiter=',', ndmin=2)
    return preds, float(t[:, 1].sum() / t[:, 0].sum())


def metrics(preds, gt, frames, thr):
    tp = fp1 = fp2 = tn = fn = 0
    errs = []
    for k in frames:
        gx, gy, gv = gt[k]
        x, y, v, _ = preds[k]
        if gv:
            if v:
                d = np.hypot(x - gx, y - gy); errs.append(d)
                if d < thr: tp += 1
                else: fp1 += 1
            else:
                fn += 1
        else:
            if v: fp2 += 1
            else: tn += 1
    prec = tp / max(1, tp + fp1 + fp2)
    rec = tp / max(1, tp + fn)
    f1 = 2 * prec * rec / max(1e-9, prec + rec)
    acc = (tp + tn) / max(1, len(frames))
    return dict(prec=prec, rec=rec, f1=f1, acc=acc, fp1=fp1, fp2=fp2, fn=fn,
                med_err=float(np.median(errs)) if errs else float('nan'))


def main(sport):
    only = EVAL_FRAMES[sport]
    gt = {key(p): g for clip in volleyball_clips(sport).values() for p, g in clip
          if only is None or key(p).rsplit('/', 1)[1] in only}
    runs = {p.stem: load(p) for p in sorted((ROOT / 'results' / sport).glob('*.csv'))}
    frames = set(gt)
    for preds, _ in runs.values():
        frames &= set(preds)
    frames = sorted(frames)
    n_vis = sum(gt[k][2] for k in frames)
    clips = len({k.rsplit('/', 1)[0] for k in frames})
    out = [f'# Bola: {sport}', '',
           f'{len(frames)} quadros de {clips} clipes ({n_vis} com bola visível no gabarito).', '',
           '| Modelo | FPS (RTX 3050) | Erro mediano (px) | ' +
           ' | '.join(f'F1@{t}px | Acc@{t}px' for t in THRESHOLDS) + ' | Prec@10 | Rec@10 | FP1@10 | FP2 | FN |',
           '|---' * (4 + 2 * len(THRESHOLDS) + 5) + '|']
    rows = []
    for name, (preds, fps) in runs.items():
        ms = {t: metrics(preds, gt, frames, t) for t in THRESHOLDS}
        rows.append((ms[10]['f1'], name, fps, ms))
    for _, name, fps, ms in sorted(rows, reverse=True):
        m10 = ms[10]
        out.append(f'| {name} | {fps:.0f} | {m10["med_err"]:.1f} | ' +
                   ' | '.join(f'{ms[t]["f1"]:.3f} | {ms[t]["acc"]:.3f}' for t in THRESHOLDS) +
                   f' | {m10["prec"]:.3f} | {m10["rec"]:.3f} | {m10["fp1"]} | {m10["fp2"]} | {m10["fn"]} |')
    text = '\n'.join(out) + '\n'
    (ROOT / 'results' / f'{sport}_ball.md').write_text(text, encoding='utf8')
    print(text)


if __name__ == '__main__':
    main(sys.argv[1])
