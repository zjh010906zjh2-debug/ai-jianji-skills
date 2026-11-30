---
name: chanpin-jianji
description: 产品剪辑子 skill（总入口是 jianji-quanliucheng，先加载它）。给网站、App、前端项目或网页作品做演示视频、上线视频、功能介绍：录真实页面，用 video-shotcraft 的镜头卡 / Ink Press 模板 / 音效来做，再套 作者的规矩、竖屏版式和渲染出片流程。用户说「给这个网址做个视频」「做个产品宣传片」「演示一下这个 App / 网站」时使用。品牌 / 游戏 / 活动这类用现成影像剪的宣传片不归这里，归 hunjian-mix。
---

# 产品剪辑

> 本 skill 是 **jianji-quanliucheng（剪辑总入口）** 的「产品剪辑」子 skill。粗剪 / 配音、字幕、素材库、渲染、入库清理在总入口；审片规矩读 `~/.claude/skills/koubo-jianji/references/style-rules.md` + `lessons.md`。
> 镜头怎么做交给 **video-shotcraft**（第三方，调用不复制）：用 Skill 工具加载它，按它的「何时读哪个文件」去读镜头卡和模板。本 skill 只管：判断用哪种、作者的规矩、和我们流程的衔接。

## 做过的样片（2026-11，用 video-shotcraft 自主创作做的）
| 片子 | 做法 | 代码 |
|---|---|---|
| 商家拍 sjpai.cn 30 秒宣传片 | 设计 token 全部取自官网（墨绿 / 薄荷 / 官网宋体 webfont），文案用官网原句；品牌开场 → 首页 + 店主照片景深浮起 → 呼吸字卡 → 功能爬升 ×3 → 行业合影 → 收尾；动效性格「亲和友好」 | `templates/scenes/Main_商家拍sjpai宣传片.tsx`，页面截图脚本 `templates/capture_sjpai/`（capture.mjs / snap.mjs） |
| Claude Code 宣传片 | shotcraft 镜头卡：品牌压印开场（brand-ink-open）、3D 终端（terminal-3d）、纸质标题卡（paper-title-card） | `templates/scenes/Main_ClaudeCode宣传片.tsx` |
完整工程在 `~/.claude/skills/jieshuo-factory/factory_src/episodes/06-claude-code-promo`、`07-sjpai-promo`。

## 和混剪的区别
素材不是现成视频，而是**产品本身**：真实页面的滚动、点击、输入、切换。不用假界面、不用代码画的 UI（用户嫌 low）。

## 做法
1. **拿到页面**：网址直接用 shotcraft 的录制流程；前端项目先本地跑起来。会动的网页作品（网页 PPT、Claude artifact）用总入口的 `screencast_record.mjs` 录（CDP screencast，40fps，按时间戳拼视频）。静态截图用 `shoot.sh page`。
2. **配色字体从产品取**：官网的 computed style、官网字体（shotcraft 自主创作模式的规矩）。
3. **镜头**：按 shotcraft 的镜头卡选（品牌压印开场、3D 终端 / 页面斜立滑行、景深视差浮起、急推、高亮框选）。每张卡全片只当一次主角。
4. **网页作品展示**：录屏包进演示软件界面（标题栏 + 左侧缩略图 + 页码），跳过无聊开头，从最炫的地方切入。代码见 `hunjian-mix/templates/scenes/Ep_代码视频.tsx` 的 `PptDeck`。
5. **声音**：无口播时靠 BGM 卡点 + shotcraft 的音效流程；有口播时粗剪 / 配音走总入口，讲到产品的句子用这里的镜头，其余照口播剪辑。
6. **版式**：默认 9:16 竖屏（16:9 居中、上下深炭灰、字幕在下方）；用户要横版就出 16:9。

## 作者的规矩（产品片相关）
- 用户给的录屏原样放，不推拉缩放；重点用框 / 圈标出来（style-rules「素材与画面」）。
- 网页先滚动看几秒再推近细节；证据一律真实截图（Chrome 2x），不用 mock。
- 演示镜头上不加说明字；不出现动效库里的示范人物。
- 产品 UI 审美：苹果风、简洁高级。
- 新镜头先出静帧给用户看，确认后再渲染。
