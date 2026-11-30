"""量原片的重复帧周期 → 推出真实帧率（手机录屏 / 导出常把 25 或 28fps 装进 30fps 容器）。
用法：~/.venvs/talkcraft/bin/python frame_dups.py <视频> [起始帧=300]
输出近零帧差的位置与间隔；间隔恒为 6 → 真实 25fps；恒为 15 → ≈28fps；没有近零差 → 帧率是真的。
"""
import sys

import cv2
import numpy as np

cap = cv2.VideoCapture(sys.argv[1])
cap.set(cv2.CAP_PROP_POS_FRAMES, int(sys.argv[2]) if len(sys.argv) > 2 else 300)
prev, d = None, []
for _ in range(150):
    ok, f = cap.read()
    if not ok:
        break
    g = cv2.cvtColor(cv2.resize(f, (320, 180)), cv2.COLOR_BGR2GRAY).astype(float)
    if prev is not None:
        d.append(np.abs(g - prev).mean())
    prev = g
z = np.where(np.array(d) < 0.15)[0]
gaps = np.diff(z)
print("近零帧差位置:", z.tolist())
print("间隔:", gaps.tolist(), "→ 中位间隔", int(np.median(gaps)) if len(gaps) else "无（帧率真实）")
