---
name: jianji-quanliucheng
description: 作者的剪辑总入口。任何剪片请求先用它：判断是口播剪辑、混剪（宣传片 / 解读）还是产品剪辑，再加载对应子 skill（koubo-jianji / hunjian-mix / chanpin-jianji），公共部分（粗剪与配音、字幕断句、素材库、渲染、入库清理）在这里。用户说「剪这条」「按我们的流程剪」「做一期 XX」「剪个口播」「做个宣传片 / 混剪 / 解读」「给这个网址做个视频」、扔几条 .MOV + 口播稿、一条 X 链接或一个产品网址时使用。
---

# 剪辑总入口

`$S = ~/.claude/skills/jianji-quanliucheng`，`$K = ~/.claude/skills/koubo-jianji`

## 1. 先分片型，加载子 skill
用 Skill 工具把对应子 skill 一起加载（都是 作者 自己的；第三方 skill 由子 skill 按需调用，不复制）。

| 片型 | 认法 | 子 skill | 它会调用 |
|---|---|---|---|
| **口播剪辑** | 用户本人出镜讲方法 / 工具 / 教程：给 .MOV + 稿子，或只给稿子 | `koubo-jianji` | video-talkcraft（转写、动效卡、运行环境） |
| **混剪**：宣传片 | 品牌 / 游戏 / 活动宣传片（GTA6、星巴克、APEC 那种），素材是官方预告、新闻原片、档案影像 | `hunjian-mix` | video-talkcraft 动效卡；jieshuo-factory 的取片工具 |
| **混剪**：解读 | 一条 X 链接或新闻 + 用户口播，画面是别人的作品、新闻、真实人物 | `hunjian-mix` | 同上 |
| **产品剪辑** | 网站 / App / 前端项目，录真实页面做演示、上线视频、功能介绍 | `chanpin-jianji` | video-shotcraft（页面录制、镜头卡、Ink Press、音效） |

混在一起时按句子分：讲产品的那几句用产品剪辑的镜头，其余按主片型来。
不管哪种片型，都先读 `$K/references/style-rules.md` 和 `$K/references/lessons.md`（用户审片打回过的所有点，最后几节最新）。

## 2. 公共流程

### 2.1 建工程
- 成片文件夹在桌面：`~/Desktop/<题目>/`，里面 `project/{audio,remotion,check}`、`refs/`。
- `cp -R $S/templates/remotion/* project/remotion/`，`ln -sfn ~/.claude/skills/video-talkcraft/runtime/node_modules project/remotion/node_modules`；音效从素材库 `音乐音效/音效/` 拷到 `public/sfx/`。
- 手机录像（旋转标记、实际横屏）：`ffmpeg -i X.MOV -an -vf "scale=1920:1080,fps=30" -c:v libx264 -crf 16 -g 15 public/media/X.mp4`。

### 2.2 口播 → 粗剪，或稿子 → 配音
- **有录像**：每条抽 48k wav → `~/.venvs/talkcraft/bin/python ~/.claude/skills/video-talkcraft/scripts/voice_trim.py X.wav --dry-run --words-out asr_X.json`（虚拟环境没了按 talkcraft ② 重装）→ 在 `$S/scripts/cut.py` 顶部写 `CLIPS`（源, 入, 出, 机位 A 正视 / S 侧面）和 `FIX`（ASR 错字）→ 得 `narration.wav`（-16 LUFS）+ `cut.json`。重说的只留最好那遍，段内 >0.45 秒停顿压到 ~0.35 秒。
- **只有稿子**：`$S/scripts/make_vo.py` 用 MiniMax 克隆音色逐句配音（音色、配音脚本在配置文件 `~/.config/ai-jianji/config.json` 里，speech-2.8-hd，按文字缓存，限流自动重试），直接出 `vo.json` + `voice.wav`；配乐分段用 `make_bgm.py`。
- **字幕手工断句**：按 ASR 原文一行一句（≤15 字，按词和语义断，绝不拆词），`python3 $S/scripts/split_lines.py cut.json lines_raw.txt remotion/src/lines.json`。

### 2.3 素材工具（各子 skill 共用）
| 要什么 | 怎么拿 |
|---|---|
| X 上的视频 | `yt-dlp -o x.mp4 <推文链接>` |
| X 推文截图 | `$S/scripts/shoot.sh tweet <id> out.png`（嵌入页 3x，不用登录） |
| 网页 / 新闻截图 | `$S/scripts/shoot.sh page <url> out.png`（2x，cookie 横幅自己裁掉） |
| 会动的网页（网页 PPT、Claude artifact） | 取 iframe 的 `src` 下载 HTML，本地 `node $S/scripts/screencast_record.mjs file://… 输出目录 翻页次数 间隔秒`（CDP screencast） |
| 人物照片抠像 | Wikimedia Commons 找可商用授权；`swiftc -O $K/templates/scripts/person_cutout.swift -o person && ./person in.jpg out.png x y` |
| AI 生成的写实视频 | 配置里的 `ai_video_dirs` |
| 用户以前的成片、封面、原始录像 | 素材库（见 3） |

### 2.4 分镜和检查
一句一个画面，同一版式不连用；各片型的场景库在子 skill 的 `templates/scenes/` 里。
竖屏 9:16：16:9 画面居中缩 0.5625，上下深炭灰底，字幕在画面下方 y≈1330，字号按最长一行自动缩。画面上要读的字在横版母版上 ≥86px。
新镜头各抽一帧（`npx remotion still … --scale=0.3`）拼成一张图给用户看，用户说可以再渲。

### 2.5 渲染
- **默认渲染电脑**：`$K/templates/scripts/render_remote.sh <remotion> <合成id> <out.mp4> --crf=14 --audio-bitrate=320k`。连不上：请用户开机插电、同一 WiFi、接电源时防止睡眠。
- **终版 4K 最高画质**：`--scale=2 --crf=8 --x264-preset=veryslow --image-format=png --audio-bitrate=320k`。
- **备用 Colab**：`$S/scripts/colab_render.sh`（L4 满载换 T4，结束一定 `stop -s claude-render`）。
- 后处理：`loudnorm=I=-14:TP=-1.5`、`-c:v copy`；手机预览 720 宽 ≤30MB；旧版进 `~/.Trash`。

## 3. 素材库（渲染电脑 `~/剪辑素材库`）
开工先读 渲染电脑上的 `<library_path>/索引.md`（配置里的 `render_host`、`library_path`），能复用的直接用（素材就在渲染电脑上，渲染不用再传）。
目录：`成片/` `原始录像/` `封面/` `素材片段/<期>/` `音乐音效/` `工程/<期>/` `参考/`。
用户说「用素材库里 XX」时按索引里写的文件和秒数取。**不用 U 盘**（写大文件会让 Mac 重启）。

## 4. 定稿后收尾（自动做）
1. 这期用户的意见写进 `$K/references/lessons.md`；新的可复用场景收进对应子 skill 的 `templates/scenes/`。
2. 入库：成片、原始录像、剪好的素材 / 抠像 / 截图、工程代码按期 `rsync -az` 到素材库，`md5` 核对，更新 `索引.md`（每个文件是什么、哪几秒能复用、来源和授权）。
3. 清理：本机只留成片 + 预览 + 工程代码，其余进废纸篓；渲染电脑 `~/render/jobs/<这期>` 进它的废纸篓。大于 1GB 先一句话告诉用户。
