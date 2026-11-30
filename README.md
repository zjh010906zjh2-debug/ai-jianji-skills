# AI 剪辑 Skills

给 Claude Code 用的一套剪辑 skill：你把素材丢给 Claude，它判断是哪种片子，按对应的做法剪完，用 Remotion 渲染出 9:16 竖屏成片（最高 4K），再把素材存进素材库、把你的修改意见记成规则，越剪越顺手。

## 三种片型

| 片型 | 适合 | skill |
|---|---|---|
| 口播剪辑 | 本人出镜讲方法、讲工具、讲教程；也可以只给稿子，用克隆音色配音 | `koubo-jianji` |
| 混剪 | 用现成的真实素材剪：品牌 / 游戏 / 活动宣传片，或拿一条 X 链接、一篇新闻做解读 | `hunjian-mix` |
| 产品剪辑 | 网站、App、前端项目，录真实页面做演示和功能介绍 | `chanpin-jianji` |

总入口是 `jianji-quanliucheng`：它先判断片型，再叫上对应的子 skill；粗剪 / 配音、字幕断句、找素材的工具、素材库、渲染、入库清理这些公共部分都在它里面。

## 剪辑流程

不管哪种片子，都按这个顺序走：

```mermaid
flowchart LR
  A[判断片型] --> B[粗剪] --> C[断字幕] --> D[找素材]
  D --> E[分镜] --> F[看静帧] --> G[渲染出片] --> H[定稿收尾]
```

1. **判断片型**：看你给的是录像、链接还是网址，决定按口播、混剪还是产品来剪；先读规则（你以前提过的修改意见），再查素材库。
2. **粗剪**：录像转文字，同一句留最好的那遍，删掉重说，压短长停顿，统一人声音量；只有稿子时用克隆音色逐句配音。
3. **断字幕**：一行不超过 15 字，按词和意思断开，不拆词，改掉转写错字。
4. **找素材**：全部用真实素材：推文视频和截图、新闻剪报、网页录屏、人物真实照片抠像、素材库里的旧成片。
5. **分镜**：一句话一个画面，同一种版式不连着用；正对镜头的口播可全屏出镜，侧面机位不露人。
6. **看静帧**：每个新镜头先出一张图，确认了再往下。
7. **渲染出片**：出竖屏成片和手机预览，音量统一；截图提意见，改了再出。
8. **定稿收尾**：出 4K 最高画质版，意见写进规则，素材入库并更新索引，清理中间文件。

三种片型的不同：口播重点在粗剪和字幕；混剪重点在找素材和换画面（宣传片跟节拍切，解读片一句一个场景）；产品剪辑的素材是产品本身，录真实页面，配色字体文案取自官网。

## 安装

### 方法一：交给 Claude Code 装（推荐）

打开 Claude Code，把下面这段话整段发给它：

```
帮我安装这套剪辑 skill：https://github.com/zjh010906zjh2-debug/ai-jianji-skills
1. 把仓库克隆下来，把 skills 文件夹里的 4 个 skill 拷到 ~/.claude/skills/
2. 检查我有没有装 video-talkcraft 和 video-shotcraft 这两个 skill，没有的话告诉我去哪装
3. 检查 ffmpeg、yt-dlp、Google Chrome 装了没有，缺的告诉我
4. 把 config.example.json 复制成 ~/.config/ai-jianji/config.json，然后一项一项问我怎么填
```

### 方法二：自己装


1. **装依赖的两个第三方 skill**（需要另外安装，本仓库不包含）：
   - `video-talkcraft`：转写、动效卡库、Remotion 运行环境。授权是 PolyForm Noncommercial，商用要找作者授权。
   - `video-shotcraft`：产品宣传片的镜头卡、页面录制、音效（Apache 2.0）。
   按各自作者的说明装到 `~/.claude/skills/` 下。
2. **装本仓库的四个 skill**：
   ```bash
   git clone <本仓库地址> ai-jianji-skills
   cp -R ai-jianji-skills/skills/* ~/.claude/skills/
   ```
3. **填配置**：
   ```bash
   mkdir -p ~/.config/ai-jianji
   cp ai-jianji-skills/config.example.json ~/.config/ai-jianji/config.json
   ```
   然后打开 `config.json` 填自己的：

   | 字段 | 是什么 | 不填会怎样 |
   |---|---|---|
   | `library_path` | 素材库文件夹 | 不用素材库 |
   | `minimax_voice_id`、`tts_script` | MiniMax 克隆音色和配音脚本 | 只有稿子时没法配音，有录像不受影响 |
   | `bgm` | 默认配乐 | 不加配乐 |
   | `ai_video_dirs` | 放 AI 生成视频的文件夹 | 不用 |
4. **其他工具**：ffmpeg、yt-dlp、Google Chrome（截图和网页录屏用）；macOS（人物抠像用系统自带的 Vision，`swiftc` 编译一下就能用）。

## 怎么用

在 Claude Code 里直接说：「剪这条」「按我们的流程剪」「做个宣传片」「给这个网址做个视频」，同时把录像、稿子或链接丢进去。Claude 会先发静帧给你看，确认后再渲染，最后发一个手机能直接播的预览。你截图提意见，它改；说「定稿」就出 4K 版、入库、清理。

