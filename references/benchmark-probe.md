# 标杆探测：一行 JS 判断「在不在 AI 能力圈内」

## 为什么先探测

「炫」的站分两种：视频 + 排版驱动（ayocin、capsules、graza），和 WebGL/3D 驱动（oryzo、Lightweight、Iventions）。前者 AI 一个下午能出骨架，后者是工作室六个工种的活。**先看它用没用 canvas，再决定抄什么。**

## 怎么做

1. Chrome 打开目标站，F12 → Console，把 `scripts/probe.js` 全文贴进去回车
2. 看四个数：`webgl`、`videos`、`gsap`/`lenis`、`pageHeightPx`
3. 看 `verdict` 一行

| 结果 | 例子 | 抄什么 |
|---|---|---|
| webgl 0 · videos ≥1 · gsap/lenis 有 | ayocin.com、capsules.moyra.co | 骨架、节奏、字体数、色数、动效种类，全抄 |
| webgl 0 · videos ≥1 · 无 gsap | graza.co、nothing.tech（Shopify） | 结构（卖货块顺序）；观感自己补 |
| webgl ≥1 · three | lightweight.info、oryzo.ai | 只抄排版、色板、滚动节奏；3D 段换成「有重量的产品视频」 |

## 再抓三样

- **全文**：`copy(document.body.innerText)` → 粘到 `benchmark.md`，比截图快，能看出叙事顺序
- **两个数**：字体家族数、主色数（好站几乎都是 1 家族 + 2 色；超过就是没设计）
- **动效清单**：预加载 / 逐句揭示 / pin / 视差 / 页面切换——只记有哪几种，好站不超过 5 种

## 坑

- 有些站 gsap 打进了 bundle，`window.gsap` 是 false 但其实在用；看 `scripts` 里有没有 gsap 字样
- ayocin 类站有预加载，在无 GPU 的浏览器标签里可能卡住；要看整页去 Awwwards 的展示页
- 探测在「隐藏的浏览器标签页」里也能跑（读 DOM 不需要渲染）；截图需要标签页在前台
