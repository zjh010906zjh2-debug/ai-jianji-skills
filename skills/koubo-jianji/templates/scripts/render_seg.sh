#!/bin/bash
# 渲一段（或全片）+ 两遍 loudnorm（-15 LUFS / -1.5 dBTP，48k AAC 192k）+ 可选把上一版移进废纸篓
# 用法：render_seg.sh <工程 remotion 目录> <帧区间 a-b> <输出 mp4> [上一版 mp4（移进 ~/.Trash）]
#   例：render_seg.sh <成片文件夹>/project/remotion 0-5314 <成片文件夹>/完整版_v2.mp4 <成片文件夹>/完整版_v1.mp4
# 进度：渲染日志写到 <remotion>/out/render.log（Rendered x/N），用 Monitor 每 10% 报一次（用户要实时进度）
set -e
REM="$1"; FRAMES="$2"; OUT="$3"; OLD="$4"
cd "$REM"
mkdir -p out
LOG=out/render.log; : > $LOG
npx remotion render src/index.ts Main out/_raw.mp4 --frames=$FRAMES --codec=h264 --crf=14 --concurrency=4 2>&1 \
  | tr '\r' '\n' | grep --line-buffered -E "Rendered|Encoded" >> $LOG
J=$(ffmpeg -i out/_raw.mp4 -af "loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
F=$(python3 -c "
import json,sys;d=json.loads(sys.argv[1])
print(f\"afade=t=in:d=0.3,loudnorm=I=-15:TP=-1.5:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true\")" "$J")
ffmpeg -v error -y -i out/_raw.mp4 -c:v copy -af "$F" -ar 48000 -c:a aac -b:a 192k "$OUT"
[ -n "$OLD" ] && [ -f "$OLD" ] && mv "$OLD" ~/.Trash/
echo "DONE $OUT" | tee -a $LOG
