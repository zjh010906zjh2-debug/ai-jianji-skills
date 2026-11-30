# 風格包庫（2026-11-13～14，Fable 5.2 那期做出來、用戶看過的 8 種包裝）

同一句口播可以套任意一種。樣片都在 `samples/`（720p，能直接播）：
`same_clip_5styles.mp4` + `same_clip_3more.mp4` = 同一句「GPT 並不差，但 Fable 5.2 在細節與創新上做得更好」的 8 種版本，**下一期挑風格時先放給用戶看**。

## 用戶的偏好（2026-11-13 審片）
- 用戶最認可的方向：**文字動畫、對比實驗室、走進畫面**。
- 版式別重複的規矩照舊：一期裡按段落換風格，同一個版式不要用滿全片。
- 紙片拼貼和「不要貼紙式標註」規矩衝突：整段做拼貼風格可以，但別在普通鏡頭上零星貼紙。

## 目錄

| 風格 | 組件（檔案） | 適合的段落 | 需要的輸入 | 樣片 |
|---|---|---|---|---|
| 文字動畫 | `SameKinetic`（demos2）／`DemoKinetic`（demos） | 觀點、對比、金句 | 人物摳像 webm（`matte.swift`）、關鍵詞字級時間 | kinetic.mp4 |
| 對比實驗室 | `SameLab`（demos2）／`DemoLab`（demos） | 模型對決、A/B 測試 | 兩邊的作品錄屏、說到誰的時間點 | lab.mp4 |
| 紙片拼貼 | `SameCollage`（demos2）／`DemoCollage`（demos） | 盤點、清單、輕鬆段 | 人物摳像、3–4 段素材 | collage.mp4 |
| 新聞台 | `SameNews`（demos2）／`DemoNews`（demos） | 數據、官方文檔、快訊 | 原片（不用摳像）、數據 | news.mp4 |
| 走進畫面 | `SameWalkIn`（demos2）／`DemoWalkIn`（demos） | 演示網頁 / 遊戲 | 人物摳像、要「走進去」的錄屏 | walkin.mp4 |
| 聊天介面 | `SameChat`（demos3） | AI 測評、對話感 | 原片、作品卡素材 | chat.mp4 |
| 遊戲 HUD | `SameHUD`（demos3） | 遊戲、挑戰、闖關 | 原片 | hud.mp4 |
| 3D 卡片牆 | `SameWall`（demos3） | 總結、高級感收尾 | 原片 + 4 張作品卡素材 | wall.mp4 |

## 檔案說明
- `demos.tsx`：第一批 5 種（各用不同句子），內含共用小件：`Voice`、`Sfx`、`Cut`（透明摳像）、`Sub`、`PaperCard`、`Ransom`（勒索信拼字）、`Scribble`（紅筆圈）、`Big`（人後大字 / 蓋章）、`Chamber`（實驗艙）、`Flap`（翻牌比分）。
- `demos2.tsx`：同一句的 5 種版本；卡點表 `W`（字級時間）、`LINES`（字幕）、`At`（素材從某刻開播）。
- `demos3.tsx`：聊天介面 / 遊戲 HUD / 3D 卡片牆。
- 這三個檔案的時間全是**樣片內秒數**、素材路徑是 Fable 那期的 `public/media/...`、`public/demo/...`：新片照抄結構，換掉 `W` 表、`G0`（口播在 narration 裡的起點）和素材。
- `generic/`：聲剪 Studio 用的**通用版**（Plain 原樣字幕 / Kinetic 文字動畫 / News 新聞台）——吃 `{cards:[{start,end,text,keywords,turn}], video, cutout, audio}` 任意時間軸，不用逐句手寫，適合整段批量套。
- `fable-kit/`：Fable 那期的元件庫 `kit.tsx` / `kit2.tsx`（Shot、Box、FlipCompare、SliderCompare、FanStack、DiagSplit、DepthSwap、BigSmall、PromptFork、Parallel、Lens 放大鏡、SlamWords、ColorSlam、BenchBars 動態長條、AgendaChapter 目錄焦點接力、ColdOpen 開場快切）、`Subtitles.tsx`（手工斷句表 + 阿拉伯數字映射）、`anchor.ts`（按字查時間 T()/E()）。

## 套用步驟
1. 把需要的檔案拷進新工程 `remotion/src/`，在 `Root.tsx` 註冊 Composition（或直接在 Main 裡當某段的畫面層）。
2. 摳像：`swiftc -O matte.swift -o matte` → `./matte host.mp4 > m.gray 2> m.size` → ffmpeg `alphamerge` 出 VP9 `yuva420p` webm（見 demos 的生成命令，Fable 工程 `public/demo/*_cut.webm`）。
3. 卡點全部按字級時間戳（`anchor.ts` 的 `T('詞')`），不要手估。
4. 音效檔名都在 talkcraft 導出的 `public/sfx/`（pk-*、slam、ding…）。
