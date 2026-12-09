---
name: sct-landing-page
description: 带货独立站单页生产线（复刻法）。一个商品 + 一个想「像」的网站进来，一个达到该站水位、素材融入、AI 味为零、已上线的单页带货站出去。三个确认门（入口 · 映射表 · 逐屏对照），其余自动跑。触发词：做独立站 / 落地页 / landing page / 单页站 / 带货页 / 我想做个像 XX 那样的网站 / 官网。不负责多页站、购物车与支付、SEO 内容站。
license: MIT
compatibility: Claude Code 或 Codex CLI；Playwright（借系统 Chrome，不下载浏览器）拆站与截图；Codex CLI 原生 image_gen 出图；python3 + PIL + numpy 抠图裁图；rsync + ssh 或任一静态托管
---

# 带货独立站单页生产线（复刻法）

作者：[Scott · SCT 出海](https://sctcamp.com/about)。

**设计感不是「参考」出来的，是「复刻」出来的。** 2026-09-11 实测：让 AI「参考 ayocin 做一个」= 惨不忍睹；把 ayocin 拆到源码级、内容一一映射、素材生成到融入、动效按原数值移植、逐屏对照修三轮 = 一天到位（成品 https://fiber.sctcamp.com/ ，本 skill 的 `templates/site/` 就是它的源码）。

```
[0 探测环境] → ★门1 入口（卖什么·像谁·卖给谁）→ [1 拆到源码级] → [2 内容映射表] →★门2 确认映射表
→ [3 素材：生成到融入] → [4 1:1 移植] → [5 逐屏对照] →★门3 学员按验收清单挑毛病，清零 → [6 部署]
```

只在三个门问人，其余自动跑。每个门的产出物写成文件（`brief.md` / `mapping.md` / `review/`），学员看文件确认。

## 参考资料索引（按需读，别一次全读）

| 文件 | 什么时候读 |
|---|---|
| `references/page-structure.md` | 第 2 步。ayocin 16 段结构 + 每段动效组件，默认标杆的映射底表 |
| `references/benchmark-probe.md` | 门 1。一行 JS 判断标杆在不在能力圈 |
| `references/gotchas.md` | **出任何错先读**。含 1:1 移植的坑、素材坑、吸附/预加载坑 |
| `references/acceptance.md` | 门 3。六条逐屏清单 + 傻子测试 + 合规 |
| `references/video-rules.md` | **只在学员点名要视频时读**。模板本身没有视频槽位，默认路线不用视频 |
| `scripts/probe.js` | 贴进 console 探测任何站 |
| `scripts/capture-site.mjs` | 拆站：HTML / CSS / JS / 素材清单 / 桌面+手机逐屏截图 |
| `scripts/gen-driver.py` + `gen-run.sh` + `templates/jobs.example.tsv` | Codex image_gen 批量出图，四路并行，第三列 `-i` 参考图 |
| `scripts/key.py` | 品红底 → 真 alpha PNG（产品透明图唯一路线） |
| `scripts/prep-images.py` | 缩尺寸、裁烧字 |
| `scripts/shoot-wrapper.mjs` / `shot-sections.mjs` | 验收截图：整页逐屏 / 指定段落指定位置 |
| `scripts/sheet.py` | 把逐屏截图拼成 contact sheet，`--pair` 与标杆并排 |
| `scripts/measure.mjs` | **看图之前先量**：两档栅格宽度、吸顶 top vs header 高、容器内边距、横向溢出 |
| `scripts/snap-test.mjs` / `snap-debug.mjs` | 吸附是否生效 / 列出所有吸附点 |
| `templates/site/` | 成品站源码（ayocin 系统完整移植）。**同标杆只换内容和素材；换标杆当「怎么移植」的范例** |

> 本文件与 `scripts/` 冲突时以脚本为准，并回来修本文件。

---

## 七条硬底线

1. **没有标杆不开工；标杆先过能力圈探测。** webgl ≥ 1 的站只复刻排版、色板、节奏。
2. **拆到源码级再动手。** 没拿到 CSS 尺寸系统和 data-animation 清单，就还没开始。
3. **映射表确认前不写页面代码。** 标杆每一段都要有对应，不许砍段。
4. **素材自己生成，标杆的图和视频一张都不许用**；商用字体换 Google Fonts 同骨架款。
5. **专图专用**：每个槽位一张专门生成的图，横竖版分别出；产品透明图只走品红底色键。模板画廊段自带 3 张复用图，按本条应补足专图，实在不补就在 `mapping.md` 里写明。
6. **验收 = 先跑 `measure.mjs` 过四条红线，再两张 contact sheet 并排 + 六条清单清零**，不是「看着差不多」。肉眼看不出栅格塌陷——fiber 上线版就是这么带着手机端三栏正文躺了一轮。
7. **像素级 copy 是教学手段。** 交付时必须附一份「上线前要换掉的清单」：文案全换、素材全换、段落顺序可调、页脚保留一行 `Structure and motion after <标杆>, studied for teaching.`。标杆的图和视频一张都不能用。

---

## 零 · 环境探测（自动）

| 能力 | 探测 | 有 | 没有 |
|---|---|---|---|
| 拆站 / 截图 | 本机任一 node_modules 里有 playwright，且装了 Chrome | `chromium.launch({channel:'chrome'})`，`NODE_PATH` 指向那份 node_modules | 让学员自己截：桌面 1440 每 700px 一张 |
| 生图 | `command -v codex` 且 `~/.codex/config.toml` 无自定义 provider | Codex image_gen，≈1.5K 长边，70–100 秒/张，免费 | 中转 gpt-image / gemini |
| 抠图裁图 | `python3 -c "import PIL, numpy"` | `key.py` / `prep-images.py` | 预览 App 手抠 |
| 部署 | 服务器 / Vercel / Cloudflare / 妙搭 | 对应通道 | 交付 zip |

---

## ★ 门 1 · 入口：三句话 + 定标杆

问：**卖什么**（商品图在哪、有无 `product.md`）· **想像谁**（网址或风格词）· **卖给谁在哪买**（决定按钮去哪、合规按哪国）。写进 `brief.md`。

| 入口 | 做法 |
|---|---|
| A 给了网址 | `probe.js`：webgl = 0 且（videos ≥ 1 或有 gsap）→ 整站复刻；webgl ≥ 1 → 只复刻排版色板节奏 |
| B 只有风格词 | 默认标杆 ayocin.com（手艺、动效）+ graza.co（卖货块）。**豁免硬底线 1 与第 1 步**（标杆已随 `templates/` 固化，webgl 已验过 0）。`cp -R` 一份 `templates/site/` 到工作目录当 `site/` 再改，`benchmark.md` 用 `references/page-structure.md` 顶替 |
| C 什么都没有 | 先做 Week 3 商品套图（`sct-product-images`），至少拿到正面实拍 + `product.md` 再回来 |

---

## 一 · 拆到源码级（自动）

```
NODE_PATH=<有playwright的node_modules> node scripts/capture-site.mjs https://目标站 capture/
```
整理进 `benchmark.md` 四张表：**尺寸系统**（根字号、断点、h1–h4、container、按钮、圆角、2 色 + 1 中性）· **段落结构**（每段 class、背景、高度、sticky / 负 margin 叠层）· **动效清单**（所有 `data-animation` + 时长、缓动、start/end、snap）· **素材语言**（图片 contact sheet；**先看它的「视频」到底是什么**——ayocin 的是线稿动画）。
同标杆 ayocin 时跳过，直接用 `references/page-structure.md`。

---

## 二 · 内容映射表 → ★ 门 2

`mapping.md`，标杆每段一行：`段号 · 它放什么 · 它的动效组件 · 我们放什么 · 我们的素材（槽位比例）`。产品没有的维度用公开数据、真实评分、成分表填。
**不许砍段**；但商品信息确实稀薄时允许合并相邻同质段，在表里写明合并理由——段数不够会让内容注水，比合并更糟。
先检查 `product.md` 撑不撑得起这么多段：**能用的硬数字少于 5 个就回 Week 3 补商品调研**，否则做出来是「段在内容空」。
给学员确认后才写代码。**门 3 会拿这张表逐行核对实现**，确认后偷偷改要回来改表。

---

## 三 · 素材：生成到融入（自动，产出 sheet 给学员看一眼）

- **改 `templates/jobs.example.tsv`**：场景图写标杆的世界（材质、光、色温），不写产品名；产品相关的图第三列带实拍 `-i`。竖版槽位另出 9:16。
  `python3 scripts/gen-driver.py jobs.tsv gen/`，反复跑到 ALL DONE 无 MISSING。
  ⚠️ ALL DONE 只查文件在不在——画崩了、画成别的东西一律算 OK。**出图的验收是人看 sheet**：`python3 scripts/sheet.py gen/ review/gen-sheet.jpg --cols 6`，逐张对实拍看部件对不对。
- **产品透明图**：`product-magenta` 行（品红底）→ `python3 scripts/key.py gen/product-magenta.png site/assets/img/product.png`。不用 Vision、不用 flood-fill、不指望 Codex 出 alpha。灯光/变体版用 PIL 在同一张上做渐变，像素对齐。
- **特写**：`label-macro` / `cap-macro` 等专门生成，不拿主图 `object-fit` 放大。
- **线稿 / 图表**：内联 SVG + CSS keyframes（见 `templates/site/index.html` 的 `.diagram`）。
- 验收：生成图和标杆图拼一张 sheet，看不出谁是谁 = 融入。

---

## 四 · 1:1 移植（自动）

以 `templates/site/` 为底（槽位真源是 `index.html` 里的 grep，`ASSETS.md` 讲规则）。同标杆 → 换内容、素材、`<img width height>`，外加**这四样也算内容，必须跟着换**：SVG 图标 · 内联线稿（三张各讲一件事）· 计数器数字格式 · `main.js` 的 `critical` 首屏白名单。换标杆 → 照它的做法把新标杆的组件一个个移植，每个 `data-animation` 一个函数，数字用标杆的。
**换商品先量长宽比**：和标杆产品差一倍以上时，所有 `width:100%` 的产品槽位改成按高度约束，首屏那一处重新构图。
硬规则（详见 gotchas「1:1 移植」「吸附与加载」）：初始态只用 `gsap.set`；sticky 页脚 `z-index:-1`；同格 sticky 面板 z 序倒排；`img{height:auto}`；每个滚动叙事段都要有 snap 点且写回走 `lenis.scrollTo`；cream 幕布等首屏关键图 decode 完再揭幕。

---

## 五 · 逐屏对照 → ★ 门 3

```
URL=http://localhost:8767/ node scripts/measure.mjs                     # 先量，四条红线
URL=http://localhost:8767/ node scripts/shoot-wrapper.mjs review/       # 再拍，桌面+手机逐屏
python3 scripts/sheet.py review/ review/sheet-desktop.jpg --prefix d-   # 拼 sheet
URL=http://localhost:8767/ node scripts/snap-test.mjs .chained          # 每个叙事段各跑一次
```
> 所有脚本都读 `URL` 环境变量（也接受位置参数里的 http 开头项）。**不传就默认 8766**，端口被别的站占着时你会安静地拍到别人的页面——一定要传。
拼 contact sheet 与标杆并排。学员按 `references/acceptance.md` 的**六条清单**逐屏挑（抠图痕迹 · 清晰度 · 贴不贴主题 · 压缩重叠 · 锚定吸附 · 段落切换），每轮只修结构级问题，修完重拍；本站三轮 12 处才「像」。然后傻子测试、合规、审计 skill。

---

## 六 · 部署（自动）

`rsync -az --delete site/ host:/path/`（Caddy 静态站块见 gotchas）或 Cloudflare Pages / 妙搭 / Shopify 自定义页。上线后 curl 首页与最大图各一次，手机真机开一次。

## 交付清单

`site/`（成品）· `brief.md` · `benchmark.md` · `mapping.md`（已确认）· `product.md` · 生成图 sheet · 两套 contact sheet · 线上链接 · 学员上线前要换掉的内容清单
