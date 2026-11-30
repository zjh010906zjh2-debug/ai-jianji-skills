---
name: koubo-jianji
description: 口播剪辑子 skill（总入口是 jianji-quanliucheng，先加载它）。作者的口播风格：本人出镜讲方法 / 工具 / 教程，两机位或单机位 + 小窗，或只有稿子用克隆音色配音。含全部审片规矩（style-rules、lessons，所有片型共用）、人物出镜做法、口播类场景库。底层调用 video-talkcraft（字级时间戳、口水词、动效卡、渲染）和 video-shotcraft（产品 / 网页演示镜头卡）。
---

# 口播剪辑 · 作者 风格

> 本 skill 是 **jianji-quanliucheng（剪辑总入口）** 的「口播剪辑」子 skill。粗剪 / 配音、字幕断句、素材工具、素材库、渲染、入库清理都在总入口；这里管口播片的规矩、人物出镜和口播类画面。
> `references/style-rules.md`、`references/lessons.md` 是**所有片型共用**的审片规矩，混剪、产品剪辑也要读。

## 口播类场景库（`templates/scenes/`，来自《AI 剪辑全流程》）
| 口播在说 | 场景 | 文件 |
|---|---|---|
| 作品集 / 开场 | 封面龙卷风（同系列封面绕轴成漏斗） | Film `Tornado` |
| 数据钩子 | ¥ 数字滚动，背景虚化 | Film `Money` |
| 「超百部作品」 | 100 格成片画面一格格亮起 + 计数 | Film `Wall` |
| 「一共 N 步」 | 流程地图全屏一次，之后每步顶部亮一条 | Film `FullMap` / `StepStrip` |
| 「手机怎么录都行」 | 横竖两部手机同时播原录像 | Film `Phones` |
| 口水词 / 停顿 | 真实波形 + 一行大字，标红划掉合拢 | Film `Tx`、Body `Wave` |
| 逐字核对 | 每字打勾，漏字标红补回 | Body `Check` |
| 调色 | 原片 / 调色版分界线推过去（不加黑边） | Body `Grade` |
| 「写代码做的」 | 左边真代码滚动，右边效果 | Film `Code` |
| 列举三样 | 三联依次推上来 | Film `Tri` |
| 响度 / 节拍 | 真实波形放大、节拍点亮起 | Body `Loud` / `Beats` |
| 结尾号召 | 光标点「＋关注」变「已关注」 | Film `Follow` |
| 本人出镜 | 正视机位全屏、按剪辑单对口型；侧面机位不露人、不放小圆窗 | Body `Host`、Ep `Host`（hunjian-mix） |


## 0. 开工前必读（按顺序）
1. `references/style-rules.md` —— 用户的硬性规矩，**违反任何一条都会被打回**。
2. `references/lessons.md` —— 第一期踩过的坑，模板里都已修好，别再踩。
3. 加载底层 skill：**video-talkcraft**（主流程与动效卡库）；讲产品 / 网页 / 界面的段落再加载 **video-shotcraft** 的镜头卡。
   两者装在 `~/.claude/skills/`，**只引用、不复制**——作者更新后这里自动用新版。
4. 第一期的完整工程可以当活样例：`（作者第一期工程，不随仓库提供）`（若还在）。
6. **`references/优化_学大师.md`**（2026-11-25）：开头数据钩子、流程地图、节奏量化表（每 2–3 秒一个看得见的变化）、每镜头四件事（进场 / 主动作 / 次要动作 / 转场）、9:16 字号要乘 1/0.5625、闪光 1 秒 ≤3 次、按标点剪气口、出片后跑丰富度检查。**规划分镜、剪口水词、交付前三处都要对照。**
7. **混剪手法库** `templates/styles/hunjian-kit/README.md`：两期定稿的全部特效（含代码）+ 用户认可 / 否掉的清单，按内容挑，一处一种不重复。
5. **风格包库** `templates/styles/README.md`（2026-11-14 存）：文字动画、对比实验室、纸片拼贴、新闻台、走进画面、聊天界面、游戏 HUD、3D 卡片墙 8 种包装 + Fable 那期全部元件（kit / kit2）。规划分镜时先放 `samples/same_clip_*.mp4` 给用户挑，按段落换风格。

## 1. 输入与沟通
- 用户给：A 机位（真人出镜，常见 16:9）、B 机位（小窗，常见 1:1）两条视频 + 口播稿。
  稿子里标 `*` / 「出镜」的句子用 A 全屏，其余用 B 小窗。**口播以视频为准**，稿子和实际说的不一样时按 ASR 重写逐句稿。
- 先给方案（简短表格：每段口播 → 画面），再做开头 ~30s 样片，用户确认风格后**分段做，每段交付审完再做下一段**。
- 回答简短、不说废话；需要素材自己去找（免署名、非 Restricted 授权）。

## 2. 流程（命令按顺序；`$K = ~/.claude/skills/koubo-jianji`，`$T = ~/.claude/skills/video-talkcraft`）
1. **建工程**：`<成片文件夹>/project/{audio,src_media,remotion}`；把 `$K/templates/remotion` 拷成 `project/remotion`（`public/` 要新建：dh/、sfx/ 用 `$T/scripts/sfx_dump.mjs` 导出、bgm/、narration.wav），`bash $T/runtime/link-runtime.sh <project>` 链依赖；
   `$K/templates/scripts/*` 拷到 project 根；`swiftc -O matte.swift -o matte`。
   Python 环境：`~/.venvs/talkcraft`（sherpa-onnx、opencv 等；没有就按 talkcraft ② 装）。
2. **量帧率**：`frame_dups.py <A>`、`frame_dups.py <B>`。周期 6 → 25fps；15 → ≈28fps。成片帧率 = A 的真实帧率（通常 25）；改 `Root.tsx` 的 fps。
3. **转写 + 口水词**（停顿按标点压：逗号 0.35–0.45 / 句号 0.55 / 换段 0.7 秒，开口前 0.15、说完后 0.2 秒；每条录像结尾按实测收音取，不按转写最后一个字）：两条各抽 48k wav → `$T/scripts/voice_trim.py <wav> <稿> --dry-run --words-out asr.json`（加 `--fillers "嗯,呃,额,啊,呢,啦,了,…"`）
   → 按 ASR 重写逐句稿 → 正式剪 → **`retrim.py`**（只剪贴着停顿的口水词，句中的保留）。
4. **时间戳**：`$T/scripts/timestamps_cpu.py audio/trim_X.wav script_X.json audio/ts_X.json`（A、B 各一次）。
5. **拼接**：改 `compose.py` 顶部配置（`ORDER` 句序、`GAIN` 两条响度差、`FPS`）→ 运行 → `make_timing.py audio/timestamps.json remotion/src/timing.json`；`audio/full.wav` 拷成 `public/narration.wav`。
   `clean_edges` 会自动清掉拼接处带进来的别句声音。
6. **人物素材一次成型**：`rebuild_hosts.sh <project> <A原片> <B原片>`（去重复帧、放大锐化、生成抠像 `a_matte.webm`）；`face_bbox.py` 量两机位人脸位置，填进 `HostLayer.tsx` 的 `FACE_A / FACE_B`。
7. **分镜与实现**：
   - 人物动线全在 `HostLayer.tsx` 的三张表：`KEYS`（形态关键帧：FULL / CHIP_L / LEFT40 / SPLIT / FULL_B / CHIP_HIDE…）、`ZOOMS`（推拉、盖跳切）、`CLIPS` + `B_SPANS`（每段素材对应源时间，来自 `edl.json`）。圆章一律 `CHIP_L`。
   - 场景组件放 `src/scenes/`，在 `scenes/index.ts` 注册，镜头表写 `shots.ts`。可复用件：`BehindTitle`（人后大字）、`ChapterStrip`（章节带）、`CardPanel`（把动效库卡嵌进来；卡里 `useCurrentFrame()/FPS` 要改成 `useVideoConfig().fps`）、`common.tsx` / `anim.ts`（缓动）。
     模板 `src/scenes/` 里的 S01–S30 / Seg4–6 是第一期的场景（`shots.ts`、`sfx.ts`、`HostLayer` 三张表、`timing.json`、`edl.json` 也是第一期的数据）：新片开工先清空这些数据表、删掉不用的场景，只当范例抄结构。
   - 选卡：先 talkcraft `references/taxonomy.md` 按"输入类型 + 语义"过滤；产品 / 网页段落看 shotcraft 画廊。动效卡的 tsx 从 `$T/template/cards/` 复制再蒙皮。
   - 音效写 `sfx.ts`（≤0.35，同帧一条），`Main.tsx` 已限长。BGM 用用户给的文件。
8. **检查**（先跑 `node $K/templates/scripts/dashi/丰富度检查.mjs <片段.mp4> --sub 170`，不过关的段补变化；再逐字覆盖检查口播，见 `references/优化_学大师.md` 第四、五节）：静帧抽查（`$T/scripts/render_stills.mjs --entry src/index.ts --comp Main --times …`）→ 每段交付前看拼图。
9. **渲染（2026-11-25 起全部交给渲染电脑）**：`$K/templates/scripts/render_remote.sh <remotion工程> <合成id> <输出.mp4> [--frames=… --scale=… --crf=…]`。它会把工程同步到 MacBook Pro（$RENDER_HOST）、在那边后台渲染、渲完把文件拉回来；连不上就请用户开机、插电、连同一个 WiFi。本机只出静帧检查、做 ffmpeg 后处理（响度、压预览）。实测那台比本机快约 40%。以下为旧的本机渲染说明，仅在渲染电脑不可用时使用——`render_seg.sh <remotion> <帧区间> <输出> [上一版]`（CRF 14、PNG 中间帧、两遍 loudnorm、旧版进废纸篓）；用 Monitor 每 10% 报进度。
10. **全片后**：机器闸 `motion_check.py`（加 `--baseline public/dh/a.mp4`）、`sfx_check.py --mix`（MASKED ≤50%）；独立审片按 talkcraft `review-protocol.md` 派 3 个全新子代理分段看，修完 P0/P1 再交付。
11. **交付**：只给成片 MP4（用户自己导剪映再剪）；文件夹只留最新版。
12. **收尾清理（用户 2026-11-26 定，每期定稿后自动做）**：有用的留下——这期用户的新意见写进 `references/lessons.md`，新做的可复用特效 / 组件代码收进 `templates/styles/hunjian-kit/`，工程代码（src、规划、口播稿）和成片保留；没用的进废纸篓——中间渲染、check 静帧、旧预览、裁好的素材片段、配音临时文件、渲染电脑上的 `~/render/jobs/<这期>`。大于 1GB 或成批的先用一句话列给用户。有外接硬盘后，原始录像和大工程改为搬去硬盘。

## 3. 第一期的镜头手法速查（可复用）
| 口播在做什么 | 用过且被认可的处理 |
|---|---|
| 开场题眼 | 人后大字（头落在两个词之间的空隙）+ 说到重点时推近 1.2× |
| 列举 / 反面例子 | 人缩左下圆章，右侧几个画框逐个进，各自循环演示 |
| 吐槽"死板" | 画面本身变成一页 PPT（人挤左、米色讲义板），说到「死板」去色，下一句硬切回全彩 |
| 强调某种感觉 | 人像放大镜（框整颗头，停约 2s，无红框） |
| 流程 / 步骤 | 长镜头三站横移（每站放具体东西：稿子、素材、终端），人在左下圆章 |
| N 项要点 | 白板从右推入把人挤到左 42%，大号编号卡逐个进（编号与后面章节一致） |
| 介绍工具 / 网站 | 真实网页截图：先慢滚、再推近原句；或 3D 立起（tilt-3d-page） |
| 讲某个动效 | 直接播动效库那张卡（全尺寸，换本片内容），不加说明字 |
| 讲转场 / 运镜 | 当场在实拍上做一次；运镜直接作用在人物画面上（3D 倾斜、推到脸） |
| 选哪个 | 六格实时小样 + 光圈跳动停下（每跳一声轻 tick） |
| 质感提升 | 同一帧逐层叠效果，最后闪回原片 |
| 剪口水词 | 真实波形 + 录音转写，「呢」标橙后剪掉合拢 |
| 迭代版本 | 本片真实的 v1→v4 画面一摞扇开 |
