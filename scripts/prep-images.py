#!/usr/bin/env python3
"""素材图进网页前的四件事：缩尺寸、裁烧字、出 jpg+webp、铺 hero 首帧。
用法：
  python3 prep-images.py resize  <src_dir> <out_dir> [--max 1600]
  python3 prep-images.py crop    <in.png> <out.jpg> --top 0.24 [--bottom 0.92]
  python3 prep-images.py hero    <product.png> <out_dir>   # 出 16:9(产品在 66%) 与 9:16(产品居上) 两张首帧
"""
import sys, os, subprocess
from PIL import Image
def save_pair(im, out_jpg):
    im.convert('RGB').save(out_jpg, quality=86, optimize=True)
    webp = os.path.splitext(out_jpg)[0] + '.webp'
    try: subprocess.run(['cwebp', '-q', '82', '-quiet', out_jpg, '-o', webp], check=True)
    except Exception: im.convert('RGB').save(webp, 'WEBP', quality=82)
def resize(src, out, maxw=1600):
    os.makedirs(out, exist_ok=True)
    for f in sorted(os.listdir(src)):
        if not f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')): continue
        im = Image.open(os.path.join(src, f)); r = min(1, maxw / im.size[0])
        im = im.resize((int(im.size[0] * r), int(im.size[1] * r)), Image.LANCZOS)
        save_pair(im, os.path.join(out, os.path.splitext(f)[0] + '.jpg')); print('ok', f, im.size)
def crop(inp, out, top, bottom=1.0):
    im = Image.open(inp); w, h = im.size
    c = im.crop((0, int(h * top), w, int(h * bottom))); save_pair(c, out); print('ok', c.size, '→ 记得同步改 <img width height>')
def hero(product, out):
    os.makedirs(out, exist_ok=True); im = Image.open(product).convert('RGB')
    W, H = 1920, 1080; c = Image.new('RGB', (W, H), (255, 255, 255)); s = int(H * .9)
    c.paste(im.resize((s, s), Image.LANCZOS), (int(W * .66) - s // 2, (H - s) // 2)); c.save(os.path.join(out, 'hero-first-frame-16x9.png'))
    c.resize((1600, 900), Image.LANCZOS).save(os.path.join(out, 'hero-poster.jpg'), quality=86)
    W, H = 1080, 1920; p = Image.new('RGB', (W, H), (255, 255, 255)); s = int(H * .52)
    p.paste(im.resize((s, s), Image.LANCZOS), ((W - s) // 2, int(H * .09))); p.save(os.path.join(out, 'hero-poster-portrait.jpg'), quality=86)
    print('ok: hero-first-frame-16x9.png（喂 image2video）· hero-poster.jpg · hero-poster-portrait.jpg')
if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(1)
    if a[0] == 'resize': resize(a[1], a[2], int(a[a.index('--max') + 1]) if '--max' in a else 1600)
    elif a[0] == 'crop': crop(a[1], a[2], float(a[a.index('--top') + 1]), float(a[a.index('--bottom') + 1]) if '--bottom' in a else 1.0)
    elif a[0] == 'hero': hero(a[1], a[2])
    else: print(__doc__)
