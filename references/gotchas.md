# 已知坑（出错先读这里）

## 工具

- **WebFetch 抓不到 Amazon / iHerb / Walmart**（403 / 验证码）。社会证明走浏览器标签页读 DOM：`document.body.innerText` 里找 `Customers say` 和 `ratings`；Target 能被 WebFetch 抓到但样本小
- **无头 Chrome 截外网会挂死**；截 localhost 可用，但要加硬超时 `perl -e 'alarm 45; exec @ARGV' chrome ...`，且只能拍首屏
- **Playwright 报 Executable doesn't exist**：版本与缓存里的浏览器不配，别 `npx playwright install`（几百 MB）；改 `chromium.launch({channel:'chrome'})` 借系统 Chrome
- **浏览器工具的标签页「隐藏」时不渲染**：滚动、截图会超时；读 DOM、跑 JS 没问题。要截图先把标签页放前台
- **ffmpeg 8**：`-vsync` 已废，用 `-fps_mode vfr`；select + tile 输出 jpg 可能报 mjpeg 色域错，输出 png

## 素材

- 2048² PNG 一张 2–5MB，直接上页面首屏 20MB。一律缩到 ≤1600 + jpg/webp 双份
- 商品套图里带烧字的（标题、"50x"）不能当视频首帧，会被动画扭曲；当静图也要裁掉字
- 裁完图必须同步 `<img width height>`，否则 `height` 属性会把图拉变形
- 手机端不用横版视频：390 宽 cover 会裁掉 60% 画面。做竖版海报图，CSS ≤760px 隐藏 video 显示图

## 视频

见 `video-rules.md`。一句话：有文字的物体相机不动。

## 页面

- 预加载动画要有 `prefers-reduced-motion` 出口，否则辅助功能用户永远卡在 0%
- Lenis 与 ScrollTrigger 必须挂同一个 ticker，否则 pin 段抖
- 揭示动画的元素默认可见态要正确：JS 挂了但 IntersectionObserver 没触发时不能永远 opacity 0
- 单文件 + CDN 的代价：离线打不开、CDN 挂了动效全无——页面无 JS 时必须仍可读

## 部署

- Caddy 在 Docker 里：新目录要加 `volumes` 挂载并 `docker compose up -d caddy`（重建约 3 秒全站抖一下）；改前 `cp Caddyfile Caddyfile.before-<ts>`，`caddy validate` 过了再上
- DNS 用 `tccli dnspod CreateRecord`，秒级生效；证书由 Caddy 自动签，首次访问慢 2–3 秒
- `rsync -az --delete` 上传时目录尾部的 `/` 决定是「同步内容」还是「多套一层目录」

## 设计 skill 之间

- impeccable 的检测器会把 Geist 记为「用滥的字体」；brief（Scott 拍板）优先于检测器，记录不改
- impeccable 的 craft-floor 禁 eyebrow；时间轴的 "Day 1" 标签编码了真实顺序，允许；「01/02/03」编号不是顺序的一律删

## 1:1 移植特有的坑（2026-09-11 复刻 ayocin 三轮修出来的）

1. **sticky 页脚透出**：`.footer{position:sticky;bottom:0}` 在滚动 wrapper 里会一直贴底盖住内容，main 的 z-index:2 压不住；footer 要 `z-index:-1`
2. **同格四个 sticky 面板**：clip-path 只裁前面的，所以第一张 z 最高、最后一张最低，否则永远只看到最后一张
3. **GSAP 会把 CSS 里的 `transform:translateY(105%)` 吃成像素 y**，之后设 yPercent 变成 `translate(0,-105%) translate(0,63px)` 互相抵消。初始态只用 `gsap.set({y:0,yPercent:105})`，别写在 CSS
4. **scrub 时间线里同一目标多次 fromTo**：immediateRender 让最后一个的 from 先生效。要么像标杆那样 add 完再 gsap.set 初始态，要么 onUpdate 按 progress 自己算（最稳）
5. `<img width height>` 写了属性又用 CSS 改 width → 必须 `img{height:auto}`，否则拉伸成 1800px 高
6. `display:grid` 的容器里放不换行的跑马灯，隐式列被撑到 3800px，所有行跟着跑出屏幕。跑马灯外面单独包一层 `overflow:hidden`，容器用 block
7. 无头截图要滚 Lenis 的 wrapper（`wrapper.scrollTo` + dispatch scroll），`window.scrollY` 永远 0；Lenis 会把瞬移滚动再平滑一遍，截图前等 1.2s
8. 拆站时先屏蔽 Klaviyo / Clarity / Facebook / Pinterest（`route.abort`），否则每张截图都是弹窗

## 素材坑（2026-09-11 二、三轮，Scott 两次打回抠图后定稿）

- **产品透明图唯一路线 = 品红底 + 色键**：Codex image_gen 不返回 alpha（"透明底"画成棋盘格，显式 transparent 也是 RGB）。带实拍 `-i`，提示词要「completely flat uniform pure magenta #FF00FF, no shadow no reflection no gradient no floor」，再 `scripts/key.py`（min(R,B)−G 距离→alpha、去溢色、MinFilter 3 + 0.6 高斯、裁 bbox）。
  - macOS Vision 主体抠图：整体好但 logo 深色区留洞、胶囊阴影处白点，放大到特写就露馅 → 否
  - flood-fill / 纹理键：白边锯齿 → 否
- **专图专用**：一张图 `object-fit` 塞多个槽位，放大后模糊、抠图痕迹放大、手机端切字。每个槽位单独生成，需要竖版的另出 9:16 用 `<picture><source media="(max-width:767px)">`
- **灯光 / 变体版别重新生成**：Codex 每次重画，两张对不齐会出「鬼影双瓶」。PIL 在同一张上做渐变
- Codex 用实拍当 `-i` 的特写（瓶盖、标签微距）质量极高且文字忠实；不带 `-i` 的产品图文字必崩
- 场景图要「清晰、亮到白字可读、贴主题」：雾蒙蒙的低对比图会被判「不清晰、不搭」。提示词写 crisp high detail foreground、bright enough for white text
- Codex 出图实际约 1.5K 长边（1672×941），要求 3072 也只给这个；不要把 `<img width height>` 写成 2048

## 吸附与加载坑（2026-09-11 第三轮）

- **每个滚动叙事段都要 snap**，否则学员的反馈是「每一屏缺少锚定和吸附」。叙事句：`snapTo` 每句 in 段结束点 + 0；面板：`1/(n-1)`；stacked：`labelsDirectional` 且要 `addLabel('show0',0)`。参数 `duration:{min:.3,max:.9}, delay:.08, ease:'power2.inOut', directional:true`
- **snap 写回必须走 Lenis**：`scrollerProxy.scrollTop(v)` 里用 `lenis.scrollTo(v,{immediate:true,force:true})`，直接写 `wrapper.scrollTop` 会和 Lenis 的目标打架，吸附抖或回弹
- Lenis 手感：`lerp .085, wheelMultiplier .9, syncTouch:true`；`gsap.ticker` 驱动 `lenis.raf`，`lagSmoothing(0)`
- **预加载幕布**：cream 幕布 + `Promise.all(fonts.ready, 首屏关键图 decode())` 完成才揭幕，否则学员看到半加载残留；首屏以下 `img[data-lazy]` decode 完才淡入
- **同一容器里 flex 子项与 absolute 子项的百分比高度基准不同**（flex 子项按 content box，absolute 按 padding box）：给容器加 padding 会让两张本该重合的图错位。用 `bottom/height` 调容器位置，不用 padding
- 段与段之间是硬推切（ayocin 同款），不要为了「丝滑」加淡入淡出；丝滑来自 Lenis + snap

## 换商品 / 换标杆时才暴露的坑（2026-09-11 用马年打火机跑验收跑出来的）

- **产品长宽比和标杆差一倍以上，所有 `width:100%` 的产品槽位都会崩。** 模板是给 3:4 宽体瓶写的；4.6:1 的细长商品套进 `.quiet .product img{width:100%}`、`.showcase .hero-img{width:min(46rem,70%)}` 会只露一截或盖住标题。**改成按高度约束**（`height:100%;width:auto`），首屏那一处还要重新构图（横放 / 加手 / 加道具），不是等比缩进去
- **首屏字标是按字符数调的。** `.intro .wordmark{font-size:12vw;white-space:nowrap}` 对应 13 个窄字符；换成更宽或更少的字母会被 `.intro{overflow:hidden}` 切掉首尾。量一下再定 vw
- **12 栏栅格必须有 <768 的回退。** `.grid12` 只写了桌面；行内 `style="grid-column:span 4"` 在手机上把正文压成 114px 三栏。模板已加 `@media (max-width:767px){.grid12>*{grid-column:1 / -1 !important}}`，换标杆自己搭栅格时别忘了这条
- **段落用 `padding: X 0 Y` 简写会把 `.container` 的左右内边距清零**，整段贴边、首字母被 `overflow:hidden` 切掉。要么写 `padding-top/bottom`，要么像模板那样在末尾用 `.container.container{padding-left/right}` 同等特异性补回来
- **吸顶元素的 `top` 要对齐 header 的实测高度**，不是照抄桌面值。手机 header 70px 而 `top:6rem`=60px，吸顶标题永远被切半行。用 `scripts/measure.mjs` 量
- **`-i` 实拍参考保的是文字忠实，不保结构忠实。** 提示词没点名的部件（护罩、箍、按钮）Codex 会自己重画，同一支商品在特写段会变成另一支。**每个部件都要在提示词里点名**
- **色键抠图对镜面反光面会失手**：镀铬、玻璃会把品红底反射进完全不透明区，`key.py` 已改成对全图去溢色并在结尾自检残留键色像素数，但报警了就得回去重出图（换底色或加 "matte finish, no mirror reflections"）
- **Codex 实际只返回三种尺寸**：1672×941（16:9）、1448×1086（4:3）、941×1672（9:16）。提示词写 3072 也没用，`<img width height>` 按这三档写
- **`gen-driver.py` 的 ALL DONE 只查文件在不在**，画崩了、画成别的东西一律算 OK。出图这一步的验收是人看 sheet，不是看 ALL DONE
- **模板里那张没写 `width height` 的 `<img>` 会让回填脚本静默跳过**（正则匹配不到就当没这回事）。回填前先 `grep -c 'width=' index.html` 对一下总数
