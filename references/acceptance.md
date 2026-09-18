# 验收（门 3：学员按清单逐屏挑，任一不过回建页）

## 0 · 六条逐屏清单（Scott 2026-09-11 两轮反馈原样固化；每张截图逐条问）

| # | 问 | 不过的样子 | 修法 |
|---|---|---|---|
| 1 | 产品图有抠图痕迹吗 | 白点、白边、logo 里的黑块 | 走品红底色键，见 gotchas |
| 2 | 这张图清晰吗 | 放大后糊、压缩块、雾蒙蒙低对比 | 该槽位专门生成，crisp / bright 提示词 |
| 3 | 和主题搭吗 | 场景和产品世界无关、色温不对 | 重写创意，提示词写标杆的世界 |
| 4 | 有压缩或重叠吗 | 图被 flex 拉扁、标题压在产品上、三层互压 | `flex:none`、按标杆的层次重排（标题→产品→卡片） |
| 5 | 这一屏有锚定和吸附吗 | 滚停在半句话、半张面板 | 每段加 snap，写回走 Lenis（`snap-test.mjs` 验采样收敛，`snap-debug.mjs` 看吸附点位置） |
| 7 | 实现和已确认的 mapping 对得上吗 | 字标、段落、文案偷偷改了没回头核 | 拿 `mapping.md` 逐行对页面，不一致的要么改回来要么改表 |
| 6 | 屏与屏切换自然吗 | 半加载残留、鬼影、跳变 | 预加载幕布、lazy 淡入、变体图像素对齐 |

桌面 + 手机各过一遍；手机额外看：hero 产品压没压到标语、横版图在竖屏切没切字。

## 0.5 · 先量后看（量出来的比看出来的可靠）

```
URL=http://localhost:8766/ node scripts/measure.mjs
```
一次打印桌面 1440 与手机 390 两档的：正文栅格子项宽度 · 吸顶元素 top vs header 实测高度 · 容器左右内边距 · `wrapper.scrollWidth` vs `clientWidth`。
**红线**：手机端正文子项 < 200px（栅格没回退）· `stickyTop` ≤ `headerH`（吸顶被切）· 容器内边距为 0（段落 padding 简写清零）· scrollWidth > clientWidth（横向溢出）。
2026-09-11 实测：fiber 上线版这四条错了三条，六条清单肉眼看了三轮都没发现——所以这一步放在看图之前。

## 1 · 真实渲染双视口

`node scripts/shoot-wrapper.mjs <out_dir> <url>`（滚 Lenis wrapper）；单段用 `shot-sections.mjs`（NODE_PATH 指向装了 playwright 的 node_modules；`channel:'chrome'` 借系统 Chrome）
→ 桌面 1440×900 + 手机 390×844，每 700px 一张。
拼 sheet：`python3 scripts/sheet.py review/ review/sheet-desktop.jpg --prefix d- --cols 8`（手机 `--prefix m- --cols 10 --w 200`），
和标杆的并排：`python3 scripts/sheet.py --pair review/sheet-desktop.jpg benchmark/sheet.jpg review/pair.jpg`。
看：文字压没压到产品 · 图有没有拉变形（`<img width height>` 与文件一致）· 手机端 hero 视频是不是被裁成一条 · 有没有横向溢出。

## 2 · 傻子测试七问（toC 页必过）

看得清吗 · 操作得懂吗 · 信息有效传递吗 · 有轻重和渐进披露吗 · 准确不过时吗 · 表述专业不 AI 吗 · 啰嗦吗

## 3 · AI 味清单（出现即毙）

卡片墙 · persona 格子 · 「原价 998 现价 499」划线价 · 紫蓝渐变 hero · 无出处的渐变文字 · emoji 当图标 · Inter/Roboto · 全部居中堆砌 · 假人名假评论 · 「Transform your life」式文案

> 例外：**标杆自己有的效果不算 AI 味**。模板的 `.gradient-title`（流光大字）是 ayocin 同款，复刻时保留；判断标准是「这个效果在标杆的源码里找得到吗」，找不到又很眼熟的才毙。

## 4 · 性能红线

只动 transform / opacity（揭示可加 blur）· 视频 ≤1MB/段 · 首屏图 preload · 中端手机 60fps · `prefers-reduced-motion` 全关动效 · 无视频时页面完整

## 5 · 合规（按品类真源逐条对）

保健品：功效句保留 `*` · 无 treat/cure/prevent/减肥 · 成分表实拍不重绘 · 不伪造认证 · 无医生白大褂 · 页脚 FDA 免责声明 · 演示站注明「非官方」

## 6 · 审计 skill（有就跑）

`web-design-guidelines`（Vercel，100+ 条无障碍/性能/UX）· impeccable `detect.mjs`（AI 味检测器）

## 7 · 上线后

curl 三个 URL：首页 200 · hero.mp4 有 Content-Length · 原有站点未受影响。手机真机打开一次。
