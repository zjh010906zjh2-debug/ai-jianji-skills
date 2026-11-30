# 按 Film.tsx 的台词逐句用 MiniMax 克隆音色配音（按文字缓存），去首尾静音，排时间轴，写 vo.json + voice.wav
import json, os, re, subprocess, hashlib, time
here = os.path.dirname(os.path.abspath(__file__))
os.chdir(here)
texts = json.load(open('lines2.json'))
old = {}
for l in open('jobs.tsv', encoding='utf-8'):
    i, t = l.rstrip('\n').split('\t'); old[t] = f'tts/{i}/narration.wav'
os.makedirs('tts2', exist_ok=True); os.makedirs('trim2', exist_ok=True)
import json as _json
_C = _json.load(open(os.path.expanduser(os.environ.get('AI_JIANJI_CONFIG', '~/.config/ai-jianji/config.json'))))
VOICE = _C['minimax_voice_id']          # 你的 MiniMax 克隆音色 ID
TTS = os.path.expanduser(_C['tts_script'])  # 调 MiniMax 的配音脚本（参数：--text --output-dir --job-id --voice --model --format）
def say(t):
    t = re.sub(r'(?<=[一-鿿A-Za-z]) (?=[一-鿿A-Za-z])', '，', t.strip()) + '。'
    if t in old and os.path.exists(old[t]): return old[t]
    h = hashlib.md5(t.encode()).hexdigest()[:10]
    out = f'tts2/{h}/narration.wav'
    for a in range(6):
        if os.path.exists(out): return out
        r = subprocess.run(['python3', TTS, '--text', t, '--output-dir', here + '/tts2', '--job-id', h + ('' if a == 0 else f'_{a}'), '--voice', VOICE, '--model', 'speech-2.8-hd', '--format', 'wav'], capture_output=True, text=True)
        if r.returncode == 0 and a > 0: os.makedirs(f'tts2/{h}', exist_ok=True); os.replace(f'tts2/{h}_{a}/narration.wav', out)
        if r.returncode != 0: time.sleep(10)
    raise SystemExit('TTS failed: ' + t)
dur = []; files = []
for i, t in enumerate(texts):
    src = say(t); dst = f'trim2/{i:02d}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ar', '48000', '-ac', '1', dst], check=True)
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst]))
    dur.append(d); files.append(dst)
# 时间轴：每句 = 0.15 秒开口前 + 配音 + 句后停顿（换步前 0.55，其余 0.3），最少 1.8 秒
t0 = []; t = 0.0
for i, d in enumerate(dur):
    t0.append(round(t, 3))
    gap = 0.55 if i + 1 < len(dur) and texts[i + 1].startswith('第') else 0.3
    t += max(1.8, 0.15 + d + gap)
end = round(t + 1.0, 3)
ins = []; fl = []
for i, f in enumerate(files):
    ins += ['-i', f]; fl.append(f'[{i}:a]adelay={int((t0[i] + 0.15) * 1000)}:all=1[a{i}]')
fl.append(''.join(f'[a{i}]' for i in range(len(files))) + f'amix=inputs={len(files)}:normalize=0,apad=whole_dur={end},loudnorm=I=-16:TP=-1.5[v]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', '[v]', '-ar', '48000', '-ac', '2', '../remotion/public/voice.wav'], check=True)
json.dump({'t0': t0, 'dur': [round(d, 3) for d in dur], 'end': end}, open('../remotion/src/vo.json', 'w'))
print('lines', len(texts), 'end', end)
