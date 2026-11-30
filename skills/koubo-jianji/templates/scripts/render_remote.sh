#!/bin/zsh
# 远程渲染：工程同步到渲染电脑（配置里的 render_host）→ 那边后台渲染 → 渲完把 mp4 拉回来。
# 用户 2026-11-25 定：设计、剪辑、出静帧在本机；所有渲染交给渲染电脑。
#
# 用法：render_remote.sh <remotion 工程目录> <合成 id> <本机输出 mp4> [remotion render 的其它参数…]
# 例：  render_remote.sh project/remotion Full ../成片.mp4 --crf=16 --audio-bitrate=320k
#       render_remote.sh project/remotion Full check/seg.mp4 --frames=1200-1500 --scale=0.5
#
# - 同步时跳过 node_modules（那边用 ~/render/runtime/node_modules，是本机 talkcraft runtime 的拷贝）
#   和 out/、check/；public/ 里的软链接会按实际文件拷过去。
# - 那边用 nohup + caffeinate 跑，SSH 断了也不会停；本机每 15 秒查一次，渲完拉回。
# - 响度标准化、压预览这些后处理还是在本机用 ffmpeg 做（几秒钟的事）。
# - 本机 talkcraft runtime 升级后，重新同步一次运行环境：
#   rsync -az --delete ~/.claude/skills/video-talkcraft/runtime/node_modules/ $RENDER_HOST:render/runtime/node_modules/
set -e
# 渲染电脑地址从配置文件读（~/.config/ai-jianji/config.json 的 render_host），也可以用环境变量 RENDER_HOST 覆盖
HOST=${RENDER_HOST:-$(python3 -c "import json,os; print(json.load(open(os.path.expanduser(os.environ.get('AI_JIANJI_CONFIG','~/.config/ai-jianji/config.json'))))['render_host'])")}
[ -n "$HOST" ] || { echo "没配置渲染电脑：在 ~/.config/ai-jianji/config.json 里填 render_host"; exit 1; }
PROJ=${1:?工程目录}; COMP=${2:?合成 id}; OUT=${3:?输出 mp4}; shift 3
PROJ=${PROJ:A}
JOB=$(basename "$(dirname "$PROJ")")_$(basename "$PROJ")
REMOTE=render/jobs/$JOB
OUTNAME=out_$(date +%s)_${OUT:t}

ssh -o BatchMode=yes -o ConnectTimeout=8 $HOST 'true' || { echo "连不上渲染电脑：确认它开着、插着电、和本机在同一个 WiFi"; exit 1; }
echo "① 同步工程到渲染电脑…"
rsync -az --partial --copy-links --exclude node_modules --exclude 'out/' --exclude 'check/' "$PROJ/" "$HOST:$REMOTE/"
echo "② 渲染电脑开始渲染（$COMP $*）…"
ssh -o BatchMode=yes $HOST "cd ~/$REMOTE && ln -sfn ~/render/runtime/node_modules node_modules && rm -f .done .fail && \
  nohup caffeinate -i zsh -c 'export PATH=~/render/tools/node/bin:\$PATH; node node_modules/@remotion/cli/remotion-cli.js render src/index.ts $COMP $OUTNAME $* --log=error > render.log 2>&1 && touch .done || touch .fail' >/dev/null 2>&1 &"
START=$(date +%s)
while true; do
  sleep 15
  ST=$(ssh -o BatchMode=yes -o ConnectTimeout=8 $HOST "cd ~/$REMOTE; [ -f .done ] && echo done; [ -f .fail ] && echo fail" 2>/dev/null || echo "")
  [[ $ST == done ]] && break
  if [[ $ST == fail ]]; then echo "渲染失败，日志："; ssh $HOST "tail -30 ~/$REMOTE/render.log"; exit 1; fi
  echo "   …渲染中 $(( $(date +%s) - START )) 秒"
done
echo "③ 渲完（$(( $(date +%s) - START )) 秒），拉回本机…"
mkdir -p "${OUT:h}"
rsync -az --partial "$HOST:$REMOTE/$OUTNAME" "$OUT"
ssh -o BatchMode=yes $HOST "rm -f ~/$REMOTE/$OUTNAME"
echo "完成：$OUT"
