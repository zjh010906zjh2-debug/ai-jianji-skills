"""导出剪映（Mac）可编辑草稿：底片按镜头切段 + 原生字幕文本轨 + 人声 / BGM / 音效独立音轨。

流程照 video-shotcraft references/jianying-export.md：
  底片 = Remotion plate 渲染（无字幕无声音）→ 镜头表切段 → 字幕按成片同一套拆卡规则生成文本段
  → 人声一轨 → BGM 两段（同成片的 130.5s 接续）→ 音效按 cues 贪心分道（剪映同轨不能重叠）
  → mac_draft.macify + install 装进剪映草稿库（装之前必须完全退出剪映）。
用法：~/.venvs/jianying/bin/python jianying_export.py <plate.mp4> [草稿名]
"""
import json
import os
import re
import sys

import pyJianYingDraft as draft

sys.path.insert(0, os.path.expanduser("~/.claude/skills/video-shotcraft/jianying-export"))
import mac_draft  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
REM = os.path.join(HERE, "remotion")
PLATE = os.path.abspath(sys.argv[1])
NAME = sys.argv[2] if len(sys.argv) > 2 else "AI剪口播_可编辑"
FPS = 25
STAGING = os.path.join(HERE, "jianying_staging")


def us(sec: float) -> int:
    return round(round(sec * FPS) * 1_000_000 / FPS)  # 先吸附到帧再换微秒


def rng(a: float, b: float) -> draft.Timerange:
    return draft.Timerange(us(a), us(b) - us(a))  # 起止各自取整再相减（防 1µs 缝隙）


# —— 镜头表（src/shots.ts）
shots_src = open(os.path.join(REM, "src/shots.ts")).read()
SHOTS = [(m.group(1), float(m.group(2)), float(m.group(2)) + float(m.group(3)))
         for m in re.finditer(r"id: '(s\d+)', startSec: ([\d.]+), durationSec: ([\d.]+)", shots_src)]
TOTAL = 212.6

# —— 字幕：与 Subtitles.tsx 同一套规则（标点断句 → >15 字按"像句首"的字切卡 → 去标点 → 前句尾 +0.3s 留白）
BREAKS = set("，。？！；：、")
STARTERS = "这那或还而就把可让然但更今比我你它在用"
timing = json.load(open(os.path.join(REM, "src/timing.json")))
phrases = []
for sc in timing["scenes"]:
    cur = []
    for c in sc["chars"]:
        cur.append(c)
        if c["ch"] in BREAKS and any(x["ch"].strip() and x["ch"] not in BREAKS for x in cur):
            phrases.append(cur)
            cur = []
    if any(x["ch"].strip() and x["ch"] not in BREAKS for x in cur):
        phrases.append(cur)
cards = []
for p in phrases:
    vis = [c for c in p if c["ch"] not in BREAKS]
    if len(vis) <= 15:
        cards.append(vis)
        continue
    parts = -(-len(vis) // 15)
    cuts = [0]
    for k in range(1, parts):
        mid = int(len(vis) * k / parts + 0.5)  # 与 JS Math.round 一致（Python round 是银行家舍入，.5 会舍掉）
        best = mid
        for d in range(5):
            if mid - d < len(vis) and vis[mid - d]["ch"] in STARTERS and mid - d > cuts[-1] + 3:
                best = mid - d
                break
            if mid + d < len(vis) and vis[mid + d]["ch"] in STARTERS and mid + d < len(vis) - 3:
                best = mid + d
                break
        cuts.append(best)
    cuts.append(len(vis))
    cards += [vis[cuts[k]:cuts[k + 1]] for k in range(len(cuts) - 1) if cuts[k + 1] > cuts[k]]
SUBS, covered = [], -1.0
for cs in cards:
    a, b = max(cs[0]["t"], covered), cs[-1]["e"] + 0.3
    covered = max(covered, b)
    if b > a and a < 210.95:
        SUBS.append(("".join(c["ch"] for c in cs).strip(), a, min(b, 210.95)))

# —— SRT（母版素材包用；剪映「文本 → 本地字幕」可直接导入）
def _ts(x):
    ms = round(x * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
if "--srt" in sys.argv:
    out = sys.argv[sys.argv.index("--srt") + 1]
    with open(out, "w", encoding="utf-8") as f:
        for k, (text, a, b) in enumerate(SUBS, 1):
            f.write(f"{k}\n{_ts(a)} --> {_ts(b)}\n{text}\n\n")
    print(f"SRT 已写出：{out}（{len(SUBS)} 条）")
    if "--srt-only" in sys.argv:
        sys.exit(0)

# —— 音效（src/sfx.ts）：时长与成片一致（打字 1.2s，其余 ≤1.5s）
sfx_src = open(os.path.join(REM, "src/sfx.ts")).read()
CUES = sorted((float(m.group(1)), m.group(2), float(m.group(3)))
              for m in re.finditer(r"\{t: ([\d.]+), file: '([^']+)', vol: ([\d.]+)\}", sfx_src))

folder = draft.DraftFolder(STAGING)
os.makedirs(STAGING, exist_ok=True)
script = folder.create_draft(NAME, 1920, 1080, fps=FPS, allow_replace=True)
script.append_track(draft.TrackSpec(draft.TrackType.video, name="底片"))
script.append_track(draft.TrackSpec(draft.TrackType.text, name="字幕"))
script.append_track(draft.TrackSpec(draft.TrackType.audio, name="人声"))
script.append_track(draft.TrackSpec(draft.TrackType.audio, name="BGM"))
script.append_track(draft.TrackSpec(draft.TrackType.audio, name="BGM接续"))

plate = draft.VideoMaterial(PLATE)
end_us = min(plate.duration, us(TOTAL))
for i, (_id, a, b) in enumerate(SHOTS):
    b = TOTAL if i == len(SHOTS) - 1 else b
    r = rng(a, b)
    if r.start + r.duration > end_us:
        r = draft.Timerange(r.start, end_us - r.start)
    script.add_segment(draft.VideoSegment(plate, r, source_timerange=r), "底片")

STYLE = draft.TextStyle(size=4.2, color=(1.0, 1.0, 1.0), bold=True, align=1)
BG = draft.TextBackground(color="#101014", alpha=0.62, round_radius=0.3)
CLIP = draft.ClipSettings(transform_y=-0.76)
for text, a, b in SUBS:
    script.add_segment(draft.TextSegment(text, rng(a, b), style=STYLE, background=BG, clip_settings=CLIP), "字幕")

voice = draft.AudioMaterial(os.path.join(REM, "public/narration.wav"))
script.add_segment(draft.AudioSegment(voice, draft.Timerange(0, min(voice.duration, us(TOTAL)))), "人声")

bgm = draft.AudioMaterial(os.path.join(REM, "public/bgm/user_bgm.mp3"))
seg1 = draft.AudioSegment(bgm, draft.Timerange(0, min(bgm.duration, us(132.2))), volume=0.08)
seg1.add_fade(us(1.0), us(1.7))
script.add_segment(seg1, "BGM")
tail_len = us(TOTAL) - us(130.5)
seg2 = draft.AudioSegment(bgm, draft.Timerange(us(130.5), min(bgm.duration, tail_len)),
                          source_timerange=draft.Timerange(0, min(bgm.duration, tail_len)), volume=0.08)
seg2.add_fade(us(1.7), us(2.0))
script.add_segment(seg2, "BGM接续")

lanes, placed = [], []
for t, f, vol in CUES:
    mat = draft.AudioMaterial(os.path.join(REM, "public/sfx", f))
    start = us(t)
    dur = min(us(1.2 if "keyboard" in f else 1.5), mat.duration, us(TOTAL) - start)
    lane = next((i for i, e in enumerate(lanes) if e <= start), len(lanes))
    if lane == len(lanes):
        lanes.append(0)
    lanes[lane] = start + dur
    placed.append((lane, start, dur, mat, vol))
for i in range(len(lanes)):
    script.append_track(draft.TrackSpec(draft.TrackType.audio, name=f"音效{i + 1}"))
for lane, start, dur, mat, vol in placed:
    script.add_segment(draft.AudioSegment(mat, draft.Timerange(start, dur), volume=vol), f"音效{lane + 1}")
script.save()

print(f"镜头 {len(SHOTS)} 段 · 字幕 {len(SUBS)} 段 · 音效 {len(placed)} 条 / {len(lanes)} 轨")
draft_dir = os.path.join(STAGING, NAME)
if "--install" in sys.argv:
    info = mac_draft.macify(draft_dir, NAME)
    bak = mac_draft.install(draft_dir, NAME, info)
    print("已装进剪映草稿库，注册表备份：", bak)
else:
    print("草稿已生成到暂存目录（未安装）：", draft_dir)
