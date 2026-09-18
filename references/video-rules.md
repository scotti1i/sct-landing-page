# AI 视频规则（dreamina / Seedance，2026-09 实测）

## 三段起提交，先看抽帧条

```
dreamina image2video --image=首帧.png --prompt="..." --duration=5 --video_resolution=1080p --model_version=seedance2.0_vip --poll=0
dreamina text2video  --prompt="..." --duration=6 --ratio=16:9 --video_resolution=1080p --model_version=seedance2.0_vip --poll=0
dreamina query_result --submit_id=<id>      # 3–6 分钟出结果
ffmpeg -i in.mp4 -vf "select='not(mod(n\,20))',scale=400:-1,tile=8x2" -fps_mode vfr -frames:v 1 strip.png   # 10 秒看完整段
```

每段 165–264 credits（5–8s 1080p）。坏的**重写 prompt 再提交新任务**，不在同一条上改。

## 三条规则（每条都是翻过车的）

1. **有文字的物体，相机不动，只让光动。** image2video 里让瓶身转 15°，1.1 秒后标签 "Psyllium Husk Caps" 变成 "Lable Retmowm Dao laress"。改成锁定机位 + 3% 推镜 + 光影扫过，5 秒全程标签完好。
2. **image2video 的 prompt 只写运镜和光影，不重述主体。** 重述主体 = 让模型重画产品。
3. **首帧就是构图。** 先用 PIL 把产品放到网页里它该在的位置（桌面 16:9 放 66%，手机 9:16 居上留白），再喂 image2video。居中生成再靠 CSS 挪，文字会压到产品上。

## 哪些内容稳、哪些不稳

| 稳 | 不稳 |
|---|---|
| 无文字的物理过程（粉入水膨胀、液体、光影、蒸汽） | 带文字标签的产品转动 |
| 静物 + 光影变化 | 药品语义词（"capsules" 一次生成成了办公室剧情片） |
| 手部使用动作（远景） | 真人面部特写 |

## 转码上网页

```
ffmpeg -i raw.mp4 -an -vf "scale=1440:-2" -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -movflags +faststart out.mp4
```
7MB → 0.5–0.7MB。`<video autoplay muted loop playsinline poster=...>`，poster 用同构图的静图；手机端不放横版视频，放竖版海报图。

## 没有 dreamina

结构不变：hero 用静图 + CSS 缓慢 scale（1 → 1.04，20s），机制段用商品套图里的机制图。
