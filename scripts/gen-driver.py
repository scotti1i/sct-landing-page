#!/usr/bin/env python3
"""Codex image_gen 批量出图，四路并行。
用法：python3 gen-driver.py <jobs.tsv> <out_dir>
jobs.tsv 每行：name<TAB>prompt[<TAB>ref.png]   （第三列可选：-i 参考图，产品相关的图必须带实拍）
每张 70–100 秒；已存在的跳过，所以可以反复跑直到 ALL DONE 且没有 MISSING。
"""
import subprocess, pathlib, sys, time
from concurrent.futures import ThreadPoolExecutor
if len(sys.argv) < 3: print(__doc__); sys.exit(1)
jobs_file, out_dir = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out_dir.mkdir(parents=True, exist_ok=True)
run_sh = pathlib.Path(__file__).parent / 'gen-run.sh'
jobs = [l.rstrip('\n').split('\t') for l in open(jobs_file) if l.strip() and not l.startswith('#')]
def run(job):
    name, prompt = job[0], job[1]; ref = str(pathlib.Path(job[2]).resolve()) if len(job) > 2 and job[2] else ''
    if (out_dir / f'{name}.png').exists(): return f'skip {name}'
    t = time.time(); r = subprocess.run([str(run_sh), str(out_dir), name, prompt, ref], capture_output=True, text=True)
    return f'{name} {int(time.time()-t)}s {"OK" if (out_dir / f"{name}.png").exists() else "MISSING"}'
with ThreadPoolExecutor(max_workers=4) as ex:
    for line in ex.map(run, jobs): print(line, flush=True)
print('ALL DONE')
