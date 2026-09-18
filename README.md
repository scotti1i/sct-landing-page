# sct-landing-page

让 AI 做出一个不像 AI 做的带货单页。这是一个 Claude Code 和 Codex 都能用的 skill。

你给它一个商品和一个你想「像」的网站。它把那个网站拆到源码，把每一段对应到你的商品上，为每个位置单独生成图片，照原站的数字移植动效，逐屏对照挑毛病，最后上线。整个过程只在三个地方停下来问你。

示例站：<https://fiber.sctcamp.com/>

![示例站首屏，桌面和手机](docs/preview.jpg)

它对标的是 [ayocin.com](https://ayocin.com)。第一版从开始到上线用了一个下午，之后又按反馈修了几轮。仓库里的 `templates/site/` 就是它现在的源码。

## 为什么要复刻

跟 AI 说「高级一点」「有设计感」，它只能给你一个它见过的所有网站的平均值。你看到的 AI 味，大多是这么来的：它缺信息，就拿最常见的东西填上。

只说「参考 ayocin 做一个」，做出来的东西很难看。换一种做法：把 ayocin 的 CSS 拆出来，字号、间距、缓动曲线、动画时长都用它的原数，内容一段一段对应到自己的商品，素材全部重新生成，再逐屏对照修三轮。同一个 AI，一个下午就做出了课上展示的那一版。

这个 skill 把这套做法写成了流程：先定标杆，让 AI 读到标杆的源码，再动手。

## 它在哪里问你

| 节点 | 它问你 | 你要做的 |
|---|---|---|
| 入口 | 卖什么、想像谁、卖给谁 | 回答三句话。它会先探测一下这个标杆做不做得了：用了 WebGL 的 3D 站，只复刻排版、配色和节奏 |
| 映射表 | 标杆的每一段，你放什么 | 标杆有多少段，你就做多少段。你确认之前，它不写页面代码 |
| 逐屏对照 | 先量尺寸，再把你的页面和标杆并排挑毛病 | 修完重拍，直到挑不出问题 |

拆站、生图、抠图、移植和部署都是自动跑的。

## 安装

把这个仓库的链接发给你的 AI 助手，说「帮我安装这个 skill，检查一下环境还缺什么」。

也可以手动装。Codex 放在 `~/.agents/skills`，Claude Code 放在 `~/.claude/skills`：

```sh
# Codex
git clone https://github.com/scotti1i/sct-landing-page.git ~/.agents/skills/sct-landing-page

# Claude Code
git clone https://github.com/scotti1i/sct-landing-page.git ~/.claude/skills/sct-landing-page
```

装好之后，对助手说：

> 我想做个像 ayocin.com 那样的带货单页，商品是 ____。

拆站和移植很吃推理，模型开到最高那一档。

## 需要什么

| 能力 | 依赖 | 没有的话 |
|---|---|---|
| 拆站、截图 | Playwright 和本机装好的 Chrome。脚本用 `channel: 'chrome'` 借系统 Chrome，不另外下载浏览器 | 自己截图：桌面 1440 宽，每 700px 一张 |
| 生图 | Codex CLI 自带的 image_gen | 换成你能用的 gpt-image 或 Gemini 接口 |
| 抠图、裁图 | Python 3，装好 Pillow 和 numpy | 用系统自带的预览 App 手抠 |
| 部署 | 任何静态托管：自己的服务器、Vercel、Cloudflare Pages 都行 | 打包成 zip 交付 |

## 仓库里有什么

```
SKILL.md                  流程主文件，助手从这里开始读
references/
  page-structure.md       ayocin 的 16 段结构和每段用到的动效组件
  benchmark-probe.md      判断一个标杆做不做得了
  gotchas.md              踩过的坑。出错先读这个
  acceptance.md           逐屏验收清单
  video-rules.md          只在你点名要视频时才用
scripts/
  capture-site.mjs        拆站：HTML、CSS、JS、素材清单和逐屏截图
  gen-driver.py           用 Codex 批量生图，四路并行
  key.py                  品红底图转透明 PNG
  measure.mjs             量栅格宽度、吸顶位置、内边距、横向溢出
  shoot-wrapper.mjs       验收截图，桌面和手机逐屏
  sheet.py                把截图拼成对照图
  snap-test.mjs           检查每一段滚动吸附有没有生效
templates/
  site/                   示例站源码。不含图片，ASSETS.md 列了每个位置要什么图
  jobs.example.tsv        生图任务表的写法
```

## 验收：先量，再看

示例站第一次上线时，手机端正文被压成了 114px 宽的三栏。我们对着截图看了三轮都没发现，后来脚本十秒就量出来了。所以验收先跑 `measure.mjs`，四条红线过了再看图：

- 手机和桌面两档，正文栅格有没有塌
- 吸顶标题有没有被顶部导航切掉
- 容器有没有内边距，字有没有贴边
- 页面有没有横向溢出

然后逐屏过六个问题：抠图有没有痕迹，图清不清晰，和主题搭不搭，有没有被压缩或者叠在一起，这一屏滚得住吗，切换自然吗。

## 使用边界

像素级复刻是学习手段，不能直接拿去上线。上线前要把文案和素材全部换掉，段落顺序也可以调，别和标杆撞脸。标杆的图片和视频一张都不能用。skill 交付时会附一份「上线前要换掉的清单」。

标杆用了商用字体的话，换成 Google Fonts 里骨架相近的免费字体。

`templates/site/` 的页面结构和动效参数是研究 [Obys](https://obys.agency) 为 ayocin.com 做的设计得来的，用于教学，页脚保留了出处。本项目与 ayocin、Obys、NOW Foods 都没有关联。示例站里的商品只是演示用的，图片全部由 AI 生成，没有放进这个仓库。

## 来源

这个 skill 是 SCT AI 超级个体营第二期 Week 6 的课程产物，那节课讲的就是怎么让 AI 做出不像 AI 做的网站。课程回放和图文教程在 [sctcamp.com](https://sctcamp.com)。

## 许可

MIT
