# 默认标杆 ayocin.com 的 16 段与动效组件（内容映射底表）

> 拆自 2026-09-11 的源码。右列是本站的对应，学员换产品只改右列。

| # | ayocin 段 | 组件 / 机制 | 本站对应 |
|---|---|---|---|
| 0 | 预加载 + 首屏：巨型 wordmark、灯从底部升起（yPercent 100→0，2s power3.out）、灯灭→亮淡入、顶部细线 scaleX、三条特性 moveUp、底部一句话 | preloader + parallax + ambient-move + fade | PSYLLIUM HUSK 字标；瓶子升起；瓶子暗→亮；「Bringing daily fiber back into your glass」 |
| 1 | 森林上四句叙事，sticky 100vh，每句逐行进 1.5s stagger .15 / 出 .8s，右下说明卡随句切换 | chained-content | 田野上四句：纤维缺口 → 90%/97% 数据 → 粉的痛点 → 胶囊解法 |
| 2 | 暗底四张灯特写 sticky 叠层，clip-path polygon 逐张裁走，说明卡 + 连线圆点 | chained-lamp | 瓶盖 / 标签 / 胶囊 / 车前子壳 |
| 3 | HEALTH STATION 跑马灯；星形蒙版 200px→6.8vh 揭开森林；订单卡；80.00% 计数 | star-mask + marquee | FIBER STATION；揭开晨光田野；订单卡；50.00× |
| 4 | 「1. Air purification」编号行 + A/B/C + 4 图标益处 + 线稿 | split + moveUp | 「1. Bulk-forming fiber」+ 玻璃杯线稿 |
| 5 | 「2. Smart Air Cleaning」三段线稿动画 + STEP 标签 | 同上 | 「2. How it works」胶囊 / 吸水 / 成胶三段 SVG 动画 |
| 6 | 「Extremely Quiet」17rem 大字 + 灯顶特写 + 订单卡 | split + moveUp | 「Nothing to stir.」+ 瓶顶 + 订单卡 |
| 7 | GET THE SUN INSIDE 跑马灯 + 金色云 + A/B 段 + BENEFITS 双列 | marquee + parallax | FIBER, DAILY + 金色云 + 用法 / 标签益处 |
| 8 | 「3. Healing Powers of Red Light」暗底 + 图 + Health Benefits 四格 + Designed by + 拖动调光 | light-controller (Draggable) | 「3. Clean label」+ Label facts 四格 + Made by NOW + 拖动加水看膨胀 |
| 9 | Personalised Atmosphere：sticky 标题，A/B/C 文案淡入淡出，大图 clip-path inset 自下揭开 | stacked-content | A routine that sticks：早 / 午 / 晚三张厨房图 |
| 10 | 「4. Sync With Personal Health Devices」双图 + 胶囊标签 | moveUp | 「4. Fits your day」双图 |
| 11 | Wonderful Combinations 渐变流光大字 + 三色选择 + 尺寸线 + 材质列表 | 3d-showcase + gradient-title | Two Sizes. + 360/180 选择 + 规格列表 |
| 12 | HEALTH STATION 暗底 + 室内图 + 订单卡（250vh sticky） | marquee + scale | 同 |
| 13 | 「5. FAQ」四问 | split + fade | 四问 |
| 14 | 六图轮播 + 圆形按钮 | gallery | 六图 |
| 15 | OUR MISSION 跑马灯 + 斑驳光墙 + 一句话 | marquee + parallax | Fiber, without the fuss |
| 16 | 页脚 sticky bottom：Insider circle / Contact / Information / Social | — | 同 + FDA 免责声明 + 课程演示声明 |

尺寸系统：根 10px，≥1440 用 .6944vw；h2 5.6/9/17rem，h3 3/3.5/6，h4 2/3.6；body 1.2/1.4rem；container 内边距 1.2/1.8rem；12 栏 gap 1.8rem；按钮 4rem 高 2rem 圆角；圆角 1rem；米白 #FCF6EC / 深褐 #2E2521 / 首屏沙色 #CEC1B2。
