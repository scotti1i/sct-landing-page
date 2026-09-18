#!/usr/bin/env python3
"""把逐屏截图拼成 contact sheet。
用法：python3 sheet.py <截图目录> <out.jpg> [--prefix d-] [--cols 8] [--w 340]
两套并排：分别拼自己的和标杆的，再 python3 sheet.py --pair a.jpg b.jpg out.jpg
"""
import sys, os, glob
from PIL import Image
def sheet(src, out, prefix='', cols=8, tw=340):
    fs = sorted(glob.glob(os.path.join(src, f'{prefix}*.png')) + glob.glob(os.path.join(src, f'{prefix}*.jpg')))
    if not fs: print('没找到截图:', src, prefix); return
    ims = [Image.open(f).convert('RGB') for f in fs]
    th = round(tw * ims[0].height / ims[0].width)
    rows = (len(ims) + cols - 1) // cols
    sh = Image.new('RGB', (cols * (tw + 6), rows * (th + 6)), (18, 16, 14))
    for i, im in enumerate(ims):
        sh.paste(im.resize((tw, th), Image.LANCZOS), ((i % cols) * (tw + 6), (i // cols) * (th + 6)))
    sh.save(out, quality=85, optimize=True); print(out, len(ims), '张', sh.size)
def pair(a, b, out):
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    h = max(A.height, B.height)
    A = A.resize((round(A.width * h / A.height), h)); B = B.resize((round(B.width * h / B.height), h))
    sh = Image.new('RGB', (A.width + B.width + 24, h), (18, 16, 14))
    sh.paste(A, (0, 0)); sh.paste(B, (A.width + 24, 0)); sh.save(out, quality=85); print(out, sh.size)
a = sys.argv[1:]
if not a: print(__doc__); sys.exit(1)
if a[0] == '--pair': pair(a[1], a[2], a[3])
else:
    g = lambda k, d: a[a.index(k) + 1] if k in a else d
    sheet(a[0], a[1], g('--prefix', ''), int(g('--cols', 8)), int(g('--w', 340)))
