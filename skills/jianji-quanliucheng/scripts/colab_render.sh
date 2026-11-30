#!/bin/zsh
# Colab GPU 渲染（渲染电脑连不上时的备用）。会话名固定 claude-render，结束一定 stop（只关自己的会话）。
# usage: colab_render.sh <remotion 工程目录> <合成 id> <本机输出.mp4> [remotion render 参数]
# 慢在上传（约 1MB/s）：先把 public/media 压到 crf19 再打包；L4 机器 12 核，渲染本身很快。
set -e
C=(colab --auth=oauth2)
PROJ=${1:A}; COMP=$2; OUT=${3:A}; shift 3; ARGS="$*"
B=${TMPDIR:-/tmp}/colab_bundle; rm -rf "${B:?}"; mkdir -p $B/proj
trap '$C stop -s claude-render </dev/null >/dev/null 2>&1; echo "已关闭 claude-render"' EXIT
$C new -s claude-render --gpu L4 || $C new -s claude-render --gpu T4
rsync -a --exclude node_modules --exclude out --exclude check $PROJ/ $B/proj/
tar czf $B/proj.tgz -C $B proj
$C ssh -s claude-render -- 'cat > /content/proj.tgz' < $B/proj.tgz
$C ssh -s claude-render -- bash <<'SH'
set -e; cd /content
curl -fsSL https://nodejs.org/dist/v22.22.1/node-v22.22.1-linux-x64.tar.xz -o node.tar.xz && tar xf node.tar.xz && mv node-v22.22.1-linux-x64 node
export PATH=/content/node/bin:$PATH
mkdir -p deps && cd deps && cp /dev/null x && tar xzf /content/proj.tgz -C /content 2>/dev/null
cp /content/proj/package.json . && npm i --silent --no-audit --no-fund >/tmp/npm.log 2>&1
apt-get -qq update >/dev/null 2>&1; apt-get -qq install -y fonts-noto-cjk libnss3 libgbm1 libasound2 >/dev/null 2>&1 || true
npx remotion browser ensure >/dev/null 2>&1
ln -sfn /content/deps/node_modules /content/proj/node_modules
SH
$C ssh -s claude-render -- "cd /content/proj && export PATH=/content/node/bin:\$PATH && npx remotion render src/index.ts $COMP out.mp4 --concurrency=12 $ARGS --log=error" </dev/null
mkdir -p ${OUT:h}; $C ssh -s claude-render -- 'cat /content/proj/out.mp4' </dev/null > $OUT
ls -la $OUT
