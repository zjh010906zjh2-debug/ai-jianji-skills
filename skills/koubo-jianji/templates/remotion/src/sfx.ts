// 音效 cue（绝对秒），电平 ≤0.35，同帧最多一条
// 2026-11-02：sfx_check --mix 报 68% 被人声掩蔽（口播几乎无气口），整体 ×1.6 封顶 0.35
export type SfxCue = {t: number; file: string; vol: number};

export const CUES: SfxCue[] = [
  // 卡点重音（用户：配合背景音乐加关键卡点）：章节切换 + 落版
  {t: 31.62, file: 'pk-impact-hit-fast-exciting.mp3', vol: 0.3},
  {t: 64.42, file: 'pk-impact-hit-fast-exciting.mp3', vol: 0.3},
  {t: 100.22, file: 'pk-impact-hit-fast-exciting.mp3', vol: 0.3},
  {t: 150.65, file: 'pk-impact-hit-fast-exciting.mp3', vol: 0.3},
  {t: 210.75, file: 'slam.mp3', vol: 0.28},
  {t: 0.7, file: 'pk-impact-impact-deep-whoosh.mp3', vol: 0.35}, // 人后大字升起
  {t: 4.3, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.35}, // 人进竖卡
  {t: 5.0, file: 'pk-scifi-hitech-bleep.mp3', vol: 0.26}, // 玻璃台 sheen
  {t: 7.76, file: 'pk-ui-pop.mp3', vol: 0.35},
  {t: 8.04, file: 'pk-ui-pop.mp3', vol: 0.32},
  {t: 8.3, file: 'pk-ui-pop.mp3', vol: 0.32},
  {t: 9.28, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.35}, // 竖卡 → 圆章
  {t: 11.85, file: 'pk-paper-paper-slide.mp3', vol: 0.35},
  {t: 13.77, file: 'pk-paper-paper-slide.mp3', vol: 0.35},
  {t: 16.57, file: 'pk-paper-paper-slide.mp3', vol: 0.35},
  {t: 17.72, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.32}, // 圆章 → 全屏
  {t: 21.3, file: 'pk-paper-paper-slice-quick.mp3', vol: 0.35}, // 画面变成一页 PPT
  {t: 23.96, file: 'pk-mech-lock-quick.mp3', vol: 0.35}, // 去色
  {t: 24.4, file: 'pk-impact-hit-fast-exciting.mp3', vol: 0.35}, // 硬切回全彩
  {t: 26.55, file: 'pk-camera-ui-zoom-in.mp3', vol: 0.35}, // 放大镜弹出
  {t: 26.95, file: 'pk-text-marker-pen-line.mp3', vol: 0.35},
  {t: 31.62, file: 'pk-transition-transition-soft.mp3', vol: 0.35}, // 章节卡擦入（原科幻扫频太突兀）
  // —— 第二段 ——
  {t: 33.02, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.35}, // 章节卡推出
  {t: 35.19, file: 'pk-ui-pop.mp3', vol: 0.32}, // 节点 1
  {t: 37.95, file: 'pk-ui-ui-click-tone.mp3', vol: 0.29},
  {t: 47.11, file: 'pk-ui-pop.mp3', vol: 0.32}, // 节点 2
  {t: 49.07, file: 'pk-scifi-scifi-click.mp3', vol: 0.29},
  {t: 49.71, file: 'pk-scifi-scifi-click.mp3', vol: 0.29},
  {t: 52.55, file: 'pk-transition-air-whoosh-powerful.mp3', vol: 0.32}, // 素材汇入
  {t: 53.3, file: 'pk-ui-pop.mp3', vol: 0.35}, // 节点 3 吞并
  {t: 53.97, file: 'pk-impact-hit-fast-exciting.mp3', vol: 0.35}, // 硬切「重点来了」
  {t: 57.63, file: 'slam.mp3', vol: 0.13}, // 「4 项」
  {t: 58.79, file: 'pk-paper-paper-slide.mp3', vol: 0.29},
  {t: 59.47, file: 'pk-paper-paper-slide.mp3', vol: 0.29},
  {t: 60.19, file: 'pk-paper-paper-slide.mp3', vol: 0.29},
  {t: 60.87, file: 'pk-paper-paper-slide.mp3', vol: 0.29},
  {t: 61.9, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.32}, // 人缩到圆章
  {t: 62.5, file: 'pk-camera-ui-zoom-in.mp3', vol: 0.32}, // 页面立起
    // —— 第三段 ——
  {t: 64.42, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.32}, // 章节进度推入
  {t: 65.55, file: 'pk-ui-ui-click-tone.mp3', vol: 0.35}, // 高亮「素材」
  {t: 66.05, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.29},
  {t: 66.4, file: 'pk-text-keyboard.mp3', vol: 0.26}, // 搜索打字
  {t: 68.03, file: 'pk-impact-hit-fast-exciting.mp3', vol: 0.26}, // 「头疼」吐槽贴
  {t: 70.67, file: 'pk-scifi-hitech-bleep.mp3', vol: 0.32}, // AI 标签
  {t: 70.95, file: 'pk-paper-paper-slide.mp3', vol: 0.29}, // 格子翻成素材
  {t: 72.45, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.29}, // 人进竖卡
  {t: 73.4, file: 'pk-ui-pop.mp3', vol: 0.32}, // Pexels
  {t: 75.35, file: 'pk-ui-pop.mp3', vol: 0.32}, // Pixabay
  {t: 77.96, file: 'pk-camera-ui-zoom-in.mp3', vol: 0.32}, // 拎出标语
  {t: 79.8, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.29},
  {t: 83.52, file: 'pk-text-marker-pen-line.mp3', vol: 0.29}, // 划关键词
  {t: 84.55, file: 'pk-ui-pop.mp3', vol: 0.29},
  {t: 84.95, file: 'pk-ui-pop.mp3', vol: 0.29},
  {t: 85.35, file: 'pk-ui-pop.mp3', vol: 0.29},
  {t: 86.08, file: 'ding.mp3', vol: 0.26}, // 打勾
  {t: 87.7, file: 'pk-text-keyboard.mp3', vol: 0.26}, // 地址栏打字
  {t: 90.92, file: 'pk-ui-ui-click-tone.mp3', vol: 0.32}, // 页面载入
  {t: 91.56, file: 'pk-paper-paper-slice-quick.mp3', vol: 0.32}, // 一摞页面掉落
  {t: 94.9, file: 'pk-transition-transition-soft.mp3', vol: 0.26}, // 起滚
  {t: 97.0, file: 'pk-transition-air-whoosh-powerful.mp3', vol: 0.32}, // 照片墙推入
  // —— 第四段 ——
  {t: 100.22, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.32}, // 章节带推入
  {t: 102.37, file: 'pk-paper-paper-slide.mp3', vol: 0.29}, // 横移到「动效」
  {t: 103.25, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.29},
  {t: 105.33, file: 'pk-text-typewriter-hit-soft.mp3', vol: 0.32}, // 才有灵魂
  {t: 106.3, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.29}, // 全屏 → 圆章
  {t: 108.99, file: 'click.mp3', vol: 0.26}, // 表格
  {t: 111.79, file: 'click.mp3', vol: 0.26}, // 饼图
  {t: 116.9, file: 'pk-transition-transition-soft.mp3', vol: 0.29}, // 折线图面板
  {t: 118.95, file: 'pk-transition-transition-soft.mp3', vol: 0.29}, // 点阵
  {t: 121.85, file: 'pk-text-pencil-write-short.mp3', vol: 0.35}, // 手绘
  {t: 124.4, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.29},
  {t: 129.39, file: 'pk-counter-clock-tick-single.mp3', vol: 0.32}, // 关键帧一串
  {t: 130.03, file: 'pk-mech-lock-quick.mp3', vol: 0.29}, // 蒙版
  {t: 133.4, file: 'pk-camera-camera-lens-shutter.mp3', vol: 0.32}, // 聚焦
  {t: 134.1, file: 'pk-scifi-scifi-click.mp3', vol: 0.29}, // 标准线
  {t: 134.75, file: 'pk-camera-ui-zoom-in.mp3', vol: 0.32}, // 放大镜
  {t: 139.95, file: 'pk-text-keyboard.mp3', vol: 0.35}, // 代码
  {t: 144.85, file: 'pk-transition-transition-soft.mp3', vol: 0.35}, // 地图
  {t: 149.95, file: 'pk-ui-pop.mp3', vol: 0.32}, // 路线落成（气口）
  // —— 第五段 ——
  {t: 150.65, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.32}, // 章节带推入
  {t: 151.45, file: 'pk-paper-paper-slide.mp3', vol: 0.26}, // → 转场
  {t: 152.21, file: 'pk-paper-paper-slide.mp3', vol: 0.26}, // → 镜头
  {t: 153.3, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.29},
  {t: 157.2, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.29}, // 全屏 → 圆章
  {t: 159.7, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.26}, // 标题卡推入
  {t: 161.68, file: 'swipe.mp3', vol: 0.32}, // 扫屏（不用科幻扫频，用户嫌突兀）
  {t: 163.2, file: 'paper.mp3', vol: 0.35}, // 翻页
  {t: 164.4, file: 'pk-transition-transition-soft.mp3', vol: 0.26}, // 六格小样
  {t: 173.35, file: 'pk-transition-transition-soft.mp3', vol: 0.26}, // 原片
  {t: 174.01, file: 'pk-impact-impact-deep-whoosh.mp3', vol: 0.29}, // 叠上人后大字
  {t: 174.49, file: 'click.mp3', vol: 0.26}, // 叠上字幕
  {t: 177.27, file: 'pk-camera-camera-lens-shutter.mp3', vol: 0.32}, // 闪回原片 → 成品
  {t: 164.064, file: 'tick.mp3', vol: 0.19},
  {t: 164.154, file: 'tick.mp3', vol: 0.19},
  {t: 164.246, file: 'tick.mp3', vol: 0.19},
  {t: 164.343, file: 'tick.mp3', vol: 0.19},
  {t: 164.451, file: 'tick.mp3', vol: 0.19},
  {t: 164.574, file: 'tick.mp3', vol: 0.19},
  {t: 164.719, file: 'tick.mp3', vol: 0.19},
  {t: 164.891, file: 'tick.mp3', vol: 0.19},
  {t: 165.095, file: 'tick.mp3', vol: 0.19},
  {t: 165.339, file: 'tick.mp3', vol: 0.19},
  {t: 165.629, file: 'tick.mp3', vol: 0.19},
  {t: 166.37, file: 'pk-ui-ui-click-tone.mp3', vol: 0.35}, // AI 选中（光圈停下）
  {t: 167.25, file: 'pk-transition-air-whoosh-powerful.mp3', vol: 0.29}, // 圆章 → 全屏
  {t: 170.55, file: 'pk-camera-ui-zoom-in.mp3', vol: 0.32}, // 3D 立起
  {t: 172.17, file: 'pk-impact-impact-deep-whoosh.mp3', vol: 0.32}, // 局部放大
  {t: 173.05, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.29}, // 全屏 → 左下圆章
  // —— 第六段 ——
  {t: 178.15, file: 'pk-transition-transition-soft.mp3', vol: 0.26}, // 波形面板
  {t: 182.57, file: 'pk-paper-paper-slide.mp3', vol: 0.26}, // 口播稿
  {t: 184.89, file: 'pk-scifi-hitech-bleep.mp3', vol: 0.29}, // 找出「呢」
  {t: 187.37, file: 'pk-paper-paper-slice-quick.mp3', vol: 0.35}, // 剪掉、合拢
  {t: 188.05, file: 'pk-transition-transition-soft.mp3', vol: 0.26},
  {t: 190.09, file: 'pk-ui-pop.mp3', vol: 0.32}, // 关键词弹出
  {t: 191.4, file: 'pk-text-typewriter-hit-soft.mp3', vol: 0.29}, // 逐字入场
  {t: 192.77, file: 'pk-impact-hit-fast-exciting.mp3', vol: 0.32}, // 硬切「最后」
  {t: 193.99, file: 'pk-text-typewriter-hit-soft.mp3', vol: 0.26},
  {t: 200.0, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.29}, // 白板推入
  {t: 200.6, file: 'pk-ui-pop.mp3', vol: 0.22},
  {t: 200.95, file: 'pk-ui-pop.mp3', vol: 0.22},
  {t: 201.3, file: 'pk-ui-pop.mp3', vol: 0.22},
  {t: 201.65, file: 'pk-ui-pop.mp3', vol: 0.22},
  {t: 204.51, file: 'pk-paper-paper-slide.mp3', vol: 0.32}, // 扇开
  {t: 205.19, file: 'ding.mp3', vol: 0.26}, // 停在最新版
  {t: 205.95, file: 'pk-transition-wind-swoosh-short.mp3', vol: 0.29},
  {t: 210.75, file: 'pk-transition-transition-soft.mp3', vol: 0.29}, // 落版
];
