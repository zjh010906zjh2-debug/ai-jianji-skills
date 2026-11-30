#!/bin/zsh
# 真实网页 / X 推文截图（Chrome headless 2–3x，独立 profile，60 秒超时防卡死）
# usage: shoot.sh page <url> <out.png> [宽 高]      新闻页等，默认 1440x1000 @2x（底部 cookie 横幅自己裁掉）
#        shoot.sh tweet <推文 id> <out.png>          用 platform.twitter.com 嵌入页，3x，不用登录
G="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
P=${TMPDIR:-/tmp}/chshot_$$
if [[ $1 == tweet ]]; then
  perl -e 'alarm 90; exec @ARGV' "$G" --headless=new --hide-scrollbars --user-data-dir=$P --screenshot=${3:A} --window-size=560,900 --force-device-scale-factor=3 --virtual-time-budget=10000 "https://platform.twitter.com/embed/Tweet.html?id=$2&theme=light&dnt=true" >/dev/null 2>&1
else
  perl -e 'alarm 60; exec @ARGV' "$G" --headless=new --hide-scrollbars --user-data-dir=$P --screenshot=${3:A} --window-size=${4:-1440},${5:-1000} --force-device-scale-factor=2 --virtual-time-budget=8000 "$2" >/dev/null 2>&1
fi
rm -rf $P; ls -la $3
