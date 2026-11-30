# 粗剪：按段落挑好的那遍，段内长停顿压到 ~0.35 秒，拼成 narration.wav + edl.json（给 Remotion）+ words_out.json（字幕用）
import json, subprocess
CLIPS = [  # (源, 入, 出, 机位)  A = 正视镜头（可全屏出镜），S = 侧面（不露人）
    ('QCBV1211', 11.65, 15.55, 'A'),
    ('HXZM1309', 1.60, 25.97, 'S'),
    ('HXZM1309', 30.08, 34.30, 'S'),
    ('HXZM1309', 36.42, 44.85, 'S'),
    ('ALSN3013', 1.98, 10.00, 'A'),
    ('HXZM1309', 47.72, 73.30, 'S'),
    ('GXKB5325', 1.66, 13.10, 'A'),
]
FIX = [('峰', '锋'), ('读对', '赌对'), ('O五点六', 'Opus 5.6'), ('童画', '童话'), ('实施刨', '实时跑'), ('SRI', 'Anthropic'), ('IPU', 'IPO'), ('动画片呢是', '动画片是')]
segs = []
for src, a, b, cam in CLIPS:
    w = [x for x in json.load(open(f'asr_{src}.json')) if x['start'] >= a - 0.05 and x['end'] <= b + 0.1]
    cur = a; prev = None
    for x in w:
        if prev and x['start'] - prev['end'] > 0.45:
            segs.append((src, cur, prev['end'] + 0.2, cam)); cur = x['start'] - 0.15
        prev = x
    segs.append((src, cur, b, cam))
t = 0.0; edl = []; words = []
for src, a, b, cam in segs:
    edl.append({'src': src, 'in': round(a, 3), 'out': round(b, 3), 'at': round(t, 3), 'cam': cam})
    for x in json.load(open(f'asr_{src}.json')):
        if x['start'] >= a - 0.02 and x['end'] <= b + 0.05:
            words.append({'t': x['text'], 's': round(t + x['start'] - a, 3), 'e': round(t + x['end'] - a, 3), 'src': src})
    t += b - a
# 拼音频：每段两头 8ms 淡入淡出防爆音
fl = []; ins = []
for i, e in enumerate(edl):
    ins += ['-ss', str(e['in']), '-t', str(e['out'] - e['in']), '-i', f"{e['src']}.wav"]
    fl.append(f"[{i}:a]afade=t=in:d=0.008,afade=t=out:st={e['out'] - e['in'] - 0.008}:d=0.008[a{i}]")
fl.append(''.join(f'[a{i}]' for i in range(len(edl))) + f'concat=n={len(edl)}:v=0:a=1,loudnorm=I=-16:TP=-1.5[o]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', '[o]', '-ar', '48000', '-ac', '2', 'narration.wav'], check=True)
text = ''.join(x['t'] for x in words)
for a_, b_ in FIX: text = text.replace(a_, b_)
json.dump({'edl': edl, 'words': words, 'end': round(t, 3)}, open('cut.json', 'w'), ensure_ascii=False)
print(len(edl), 'segs', round(t, 2), 's'); print(text)
