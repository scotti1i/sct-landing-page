# 品红色键抠图：距离键色→alpha，边缘去溢色
import sys, numpy as np
from PIL import Image, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
r, g, b = im[...,0], im[...,1], im[...,2]
# 品红度：R 和 B 高、G 低
mag = np.minimum(r, b) - g                    # 键色≈247, 白≈0, 暗≈0
lo, hi = 60.0, 170.0
alpha = np.clip((hi - mag) / (hi - lo), 0, 1)
# 去溢色：把 G 拉到 min(R,B) 的上方，避免粉边
# 去溢色对所有像素做，不只做半透明边缘：镜面/反光面会把键色反射进完全不透明区
spill = np.clip(np.minimum(r, b) - g - 12, 0, None)
g2 = g + spill * 0.9
out = np.stack([r - spill*0.45, g2, b - spill*0.45, alpha*255], -1)
out = np.clip(out, 0, 255).astype(np.uint8)
img = Image.fromarray(out, 'RGBA')
# alpha 轻微收缩 1px 再羽化，去残留边
a = img.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
img.putalpha(a)
# 裁到内容
bbox = img.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
img = img.crop(bbox)
img.save(dst)
# 自检：残留键色像素数 + 产品在画面里够不够大
a2 = np.asarray(img).astype(np.int16)
m = (a2[...,3] > 200) & (a2[...,0] > a2[...,1] + 25) & (a2[...,2] > a2[...,1] + 25)
print(dst, img.size, f'残留键色 {int(m.sum())} px')
if m.sum() > 200: print('  !! 反光面可能有溢色，放大检查；必要时提高 lo/hi 或重出图')
if img.size[0] < 700: print(f'  !! 只有 {img.size[0]}px 宽，首屏放大会发虚：重出图时提示词加 "product fills the frame"')
