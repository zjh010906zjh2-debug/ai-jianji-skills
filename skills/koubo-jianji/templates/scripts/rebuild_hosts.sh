#!/bin/bash
# 人物素材一次成型（清晰度：原片到成片只压两次）：
#   原片 → CFR30 无损中间件 → 按 retrim 的保留段选帧 → 去重复帧到真实帧率 → 放大 + 锐化 → 近无损
# 用法：rebuild_hosts.sh <工程根 project/> <A 原片> <B 原片>
#   需要先跑 retrim.py（生成 audio/cuts2_A.json / cuts2_B.json），并把 matte.swift 编译成 <工程根>/matte
# 帧率：先用 frame_dups.py 量两条原片的重复帧周期，按结果改下面两处 decimate：
#   每 6 帧重 1 帧 = 真实 25fps → decimate=cycle=6
#   每 15 帧重 1 帧 ≈ 28fps → decimate=cycle=15,framerate=fps=25（帧混合，1 分钟；光流 minterpolate 慢 20 倍，用户嫌慢，不用）
set -e
P="$1"; A_SRC="$2"; B_SRC="$3"
DH="$P/remotion/public/dh"; TMP="$P/.tmp"; mkdir -p "$DH" "$TMP"
sel() { python3 -c "
import json,sys
k=json.load(open(sys.argv[1]))['keep']
print('+'.join(f\"between(n\\\\,{round(x['src_start']*30)}\\\\,{round(x['src_end']*30)-1})\" for x in k))" "$1"; }
ffmpeg -v error -y -i "$A_SRC" -fps_mode cfr -r 30 -c:v libx264 -crf 0 -preset ultrafast -an "$TMP/a_cfr.mkv"
ffmpeg -v error -y -i "$TMP/a_cfr.mkv" -vf "select='$(sel "$P/audio/cuts2_A.json")',setpts=N/30/TB,decimate=cycle=6,scale=1920:1080:flags=lanczos,unsharp=5:5:0.8:5:5:0.0" \
  -c:v libx264 -crf 10 -preset slow -an "$DH/a.mp4"
ffmpeg -v error -y -i "$B_SRC" -fps_mode cfr -r 30 -c:v libx264 -crf 0 -preset ultrafast -an "$TMP/b_cfr.mkv"
ffmpeg -v error -y -i "$TMP/b_cfr.mkv" -vf "select='$(sel "$P/audio/cuts2_B.json")',setpts=N/30/TB,decimate=cycle=15,framerate=fps=25,unsharp=5:5:0.7:5:5:0.0" \
  -c:v libx264 -crf 12 -preset fast -an "$DH/b.mp4"
for f in a b; do echo "$f $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames,r_frame_rate:format=duration -of csv=p=0 "$DH/$f.mp4" | tr '\n' ' ')"; done
# 抠像（人后大字用）：A 缩到 1280 → matte（macOS Vision 人像分割）→ VP9 alpha，与 a.mp4 逐帧对齐
ffmpeg -v error -y -i "$DH/a.mp4" -vf scale=1280:720 -c:v libx264 -crf 12 -preset fast -an "$TMP/a1280.mp4"
"$P/matte" "$TMP/a1280.mp4" 2>/dev/null | ffmpeg -v error -y -i "$TMP/a1280.mp4" -f rawvideo -pix_fmt gray -s 2016x1512 -r 25 -i - \
  -filter_complex "[1]scale=1280:720,tmix=frames=3:weights='1 2 1',gblur=sigma=1.2,curves=all='0/0 0.35/0.1 0.65/0.9 1/1'[m];[0][m]alphamerge,format=yuva420p" \
  -c:v libvpx-vp9 -pix_fmt yuva420p -auto-alt-ref 0 -b:v 0 -crf 30 -row-mt 1 -deadline realtime -cpu-used 8 -an "$DH/a_matte.webm"
echo "matte $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$DH/a_matte.webm")"
