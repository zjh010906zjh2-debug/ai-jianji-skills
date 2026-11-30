"""Re-trim with a safer filler policy.

voice_trim.py cut every 呢/啦/了 the script didn't contain, but many of those sat inside continuous
speech (edge level −10…−20 dB) and clipped the neighbouring syllables — the "sentence sounds cut off" bug.
Keep: all pause cuts, and filler cuts whose quieter edge is below EDGE_DB (i.e. the filler touches a pause).
Writes audio/trim_{A,B}.wav + src_media/v0{3,4}_trim.mp4 + audio/cuts2_{A,B}.json (same keep schema).
"""
import json
import subprocess
import numpy as np
import soundfile as sf

EDGE_DB = -32.0
FPS = 30
SRC = {"A": ("a03", "v03"), "B": ("a04", "v04")}

for s, (aud, vid) in SRC.items():
    c = json.load(open(f"audio/cuts_{s}.json"))
    y, sr = sf.read(f"audio/{aud}.wav")
    if y.ndim > 1:
        y = y.mean(1)

    def db(t):
        i = int(t * sr)
        w = y[max(0, i - int(0.015 * sr)): i + int(0.015 * sr)]
        return 20 * np.log10(np.sqrt((w ** 2).mean()) + 1e-9)

    kept_cuts, dropped = [], []
    for k in c["cuts"]:
        if k["kind"] == "filler" and min(db(k["start"]), db(k["end"])) > EDGE_DB:
            dropped.append(k)
        else:
            kept_cuts.append(k)
    kept_cuts.sort(key=lambda k: k["start"])
    total = len(y) / sr
    keep, t0 = [], 0.0
    for k in kept_cuts:
        if k["start"] > t0:
            keep.append((t0, k["start"]))
        t0 = max(t0, k["end"])
    keep.append((t0, total))
    keep = [(round(a * FPS) / FPS, round(b * FPS) / FPS) for a, b in keep if b - a > 1 / FPS]

    fade = int(0.003 * sr)
    parts, table, dst = [], [], 0.0
    for a, b in keep:
        seg = y[int(a * sr): int(b * sr)].copy()
        seg[:fade] *= np.linspace(0, 1, fade)
        seg[-fade:] *= np.linspace(1, 0, fade)
        parts.append(seg)
        table.append({"src_start": a, "src_end": b, "dst_start": round(dst, 4)})
        dst += len(seg) / sr
    sf.write(f"audio/trim_{s}.wav", np.concatenate(parts), sr)
    json.dump({"keep": table, "cuts": kept_cuts, "dropped_fillers": dropped}, open(f"audio/cuts2_{s}.json", "w"), ensure_ascii=False, indent=1)

    expr = "+".join(f"between(n\\,{round(a * FPS)}\\,{round(b * FPS) - 1})" for a, b in keep)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"src_media/{vid}.mp4", "-vf", f"select='{expr}',setpts=N/{FPS}/TB",
                    "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-an", f"src_media/{vid}_trim.mp4"], check=True)
    nf = int(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v", "-show_entries", "stream=nb_read_frames",
                             "-of", "csv=p=0", f"src_media/{vid}_trim.mp4"], capture_output=True, text=True).stdout.strip())
    exp = sum(round(b * FPS) - round(a * FPS) for a, b in keep)
    print(f"{s}: kept {len(kept_cuts)} cuts, restored {len(dropped)} in-speech fillers; audio {dst:.2f}s; frames {nf} (expected {exp})")
