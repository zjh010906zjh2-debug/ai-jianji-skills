# 配乐按段落拼：开头 = 副歌（16.3s 起），讲方法 = 中段压暗（低通 + -5dB），结尾 = 第二段副歌（96s 起）
import json, os, subprocess
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here)
v = json.load(open('../remotion/src/vo.json')); T = json.load(open('lines2.json'))
step1 = v['t0'][[i for i, t in enumerate(T) if t.startswith('第一步')][0]]
outro = v['t0'][[i for i, t in enumerate(T) if t.startswith('最重要的是')][0]]
A = step1 + 1.0; B = outro - step1 + 1.5; C = v['end'] - outro + 1.0
S = os.path.expanduser(json.load(open(os.path.expanduser(os.environ.get('AI_JIANJI_CONFIG', '~/.config/ai-jianji/config.json'))))['bgm'])  # 配置里的 bgm：一首能循环、有安静段和副歌的配乐
fc = (f"[0:a]atrim=16.3:{16.3 + A},asetpts=PTS-STARTPTS[a];"
      f"[0:a]atrim=32.2:128,asetpts=PTS-STARTPTS[b1];[0:a]atrim=16.3:64,asetpts=PTS-STARTPTS[b2];"
      f"[b1][b2]concat=n=2:v=0:a=1,atrim=0:{B},lowpass=f=2200,volume=-5dB[b];"
      f"[0:a]atrim=96:{96 + C},asetpts=PTS-STARTPTS,afade=t=out:st={C - 2.5}:d=2.5[c];"
      f"[a][b]acrossfade=d=1:c1=tri:c2=tri[ab];[ab][c]acrossfade=d=1.5:c1=tri:c2=tri[m]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', S, '-filter_complex', fc, '-map', '[m]', '-ar', '48000', '-ac', '2', '../remotion/public/bgm_film.wav'], check=True)
print('bgm', round(A + B + C - 2.5, 1), 'film', v['end'])
