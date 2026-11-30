"""Interleave the two trimmed recordings in script order into one narration timeline.

Outputs:
  audio/full.wav              combined narration (48k mono)
  audio/timestamps.json       combined timestamps (timestamps_cpu schema, sentence src tagged)
  remotion/src/edl.json       [{src, srcStart, srcEnd, dstStart, dur}] for the host video layers
"""
import json
import numpy as np
import soundfile as sf

# ===== 每个工程要改的配置 =====
# ORDER：按口播稿顺序排出每句来自哪条录音（A = 真人出镜机位，B = 小窗机位），A0 = A 的第 0 句
ORDER = "A0 A1 B0 A2 A3 B1 B2 B3 A4 A5 B4 B5 B6 B7 B8 A6 B9 B10 B11 B12 B13 B14 A7 B15 B16 B17 B18 B19 A8 A9 A10".split()
FPS = 25  # 成片帧率 = 素材真实帧率（frame_dups.py 量出来的）
PRE, POST, GAP = 0.10, 0.22, 0.12
GAIN = {"A": 1.0, "B": 10 ** (2.7 / 20)}  # 两条录音响度差（各跑一次 loudnorm 看 input_i，差多少补多少），不拉齐切机位时"语气突然变了"
# ===== 配置结束 =====

ts = {s: json.load(open(f"audio/ts_{s}.json")) for s in "AB"}
wav = {s: sf.read(f"audio/trim_{s}.wav") for s in "AB"}
sr = wav["A"][1]

# group consecutive same-source sentences into clips
runs = []
for tok in ORDER:
    s, i = tok[0], int(tok[1:])
    if runs and runs[-1]["src"] == s and runs[-1]["idx"][-1] == i - 1:
        runs[-1]["idx"].append(i)
    else:
        runs.append({"src": s, "idx": [i]})


# 拼接漏音（用户反馈：~17s 等处"突然说出别的两个字"）：片段前后的余量（PRE/POST）里会带进相邻句的头尾。
# 片段长度不动（画面时间轴不受影响），只把余量里不属于本片段的声音静音：
#   ① 按字级时间戳：上一句最后一个字结束前、下一句第一个字开始后，一律静音；
#   ② 按能量：本片段最后一个字之后，若声音先落下去又重新起来（= 下一句开口 / 口水词），从重新起来处静音；片头同理。
ALL_WORDS = {s: sorted([w for se in ts[s]["sentences"] for w in se["words"]], key=lambda w: w["start"]) for s in "AB"}

def clean_edges(seg, src, a, sents):
    first, last = sents[0]["words"][0], sents[-1]["words"][-1]
    words = ALL_WORDS[src]
    prev_end = max([w["end"] for w in words if w["end"] <= first["start"] - 0.01] or [-1])
    next_start = min([w["start"] for w in words if w["start"] >= last["end"] + 0.01] or [1e9])
    n = len(seg)
    lo = max(0, int((prev_end + 0.03 - a) * sr))
    hi = min(n, int((next_start - 0.04 - a) * sr))
    # 能量判断（10ms 帧）
    hop = int(0.01 * sr)
    rms = np.array([np.sqrt(np.mean(seg[i:i + hop] ** 2) + 1e-12) for i in range(0, n - hop, hop)])
    speech = np.percentile(rms, 90)
    thr = speech * 10 ** (-28 / 20)
    tail0 = int((last["end"] + 0.05 - a) / 0.01)
    dipped = False
    for k in range(max(0, tail0), len(rms)):
        if rms[k] < thr:
            dipped = True
        elif dipped:
            hi = min(hi, k * hop - int(0.02 * sr))
            break
    head0 = int((first["start"] - 0.05 - a) / 0.01)
    dipped = False
    for k in range(min(head0, len(rms) - 1), -1, -1):
        if rms[k] < thr:
            dipped = True
        elif dipped:
            lo = max(lo, (k + 1) * hop + int(0.02 * sr))
            break
    env = np.zeros(n)
    f = int(0.02 * sr)
    if hi - lo > 2 * f:
        env[lo:hi] = 1
        env[lo:lo + f] = np.linspace(0, 1, f)
        env[hi - f:hi] = np.linspace(1, 0, f)
    removed = (lo + (n - hi)) / sr
    if removed > 0.05:
        print(f"  clean {src} @{a:.2f}: head {lo / sr:.2f}s tail {(n - hi) / sr:.2f}s muted")
    return seg * env

out, sentences, edl, t = [], [], [], 0.0
for r in runs:
    sents = [ts[r["src"]]["sentences"][i] for i in r["idx"]]
    a = max(0.0, sents[0]["words"][0]["start"] - PRE)
    b = min(len(wav[r["src"]][0]) / sr, sents[-1]["words"][-1]["end"] + POST)
    seg = wav[r["src"]][0][int(a * sr):int(b * sr)]
    fade = int(0.006 * sr)
    seg = seg.copy() * GAIN[r["src"]]
    seg[:fade] *= np.linspace(0, 1, fade)
    seg[-fade:] *= np.linspace(1, 0, fade)
    seg = clean_edges(seg, r["src"], a, sents)
    # snap clip starts to the frame grid so video and audio cut on the same frame
    t = round(t * FPS) / FPS
    edl.append({"src": r["src"], "srcStart": round(a, 4), "srcEnd": round(b, 4), "dstStart": round(t, 4), "dur": round(b - a, 4)})
    for s in sents:
        sentences.append({**s, "src": r["src"],
                          "start": round(s["start"] - a + t, 3), "end": round(s["end"] - a + t, 3),
                          "words": [{**w, "start": round(w["start"] - a + t, 3), "end": round(w["end"] - a + t, 3)} for w in s["words"]]})
    pad = int(round(t * sr)) - sum(len(x) for x in out)
    if pad > 0:
        out.append(np.zeros(pad))
    out.append(seg)
    t += (b - a) + GAP

full = np.concatenate(out + [np.zeros(int(0.5 * sr))])
sf.write("audio/full.wav", full, sr)
for k, s in enumerate(sentences):
    s["i"] = k
json.dump({"sr": sr, "total": round(len(full) / sr, 3), "sentences": sentences}, open("audio/timestamps.json", "w"), ensure_ascii=False, indent=1)
json.dump(edl, open("remotion/src/edl.json", "w"), indent=1)
for e in edl:
    print(e)
print("total", round(len(full) / sr, 2))
