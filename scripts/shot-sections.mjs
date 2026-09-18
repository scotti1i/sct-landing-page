// 按段落偏移截图：参数 "选择器:相对偏移(0-1)" …
// 用法：URL=http://localhost:8766/ OUT=review node shot-sections.mjs '.intro:0' '.chained:0.35' …（选择器:段内相对位置 0–1；MOBILE=1 出手机）
import fs from 'node:fs'; fs.mkdirSync(process.env.OUT || 'review', { recursive: true });
import { chromium } from 'playwright';
const URL = process.env.URL || process.argv.find(a => a.startsWith('http')) || 'http://localhost:8766/';
if (!process.env.URL && !process.argv.some(a => a.startsWith('http'))) console.error('! 未指定 URL，默认 http://localhost:8766/ —— 端口被别的站占用时你会拍到别人的页面');
const specs = process.argv.slice(2);
const M = process.env.MOBILE === '1'; const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: M ? { width: 390, height: 812 } : { width: 1440, height: 900 }, isMobile: M, hasTouch: M, deviceScaleFactor: 1 });
await p.goto(URL, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(6000);
for (const s of specs) { const [sel, f] = s.split(':'); const y = await p.evaluate(([sel, f]) => { const el = document.querySelector(sel); const w = document.querySelector('.wrapper'); const top = el.getBoundingClientRect().top + w.scrollTop; const v = Math.round(top + (el.offsetHeight - innerHeight) * Number(f)); w.scrollTo({ top: v, behavior: 'instant' }); w.dispatchEvent(new Event('scroll')); return v; }, [sel, f || 0]); await p.waitForTimeout(1800); const name = sel.replace(/[^a-z0-9]/gi, '') + '-' + (f || 0); await p.screenshot({ path: `${process.env.OUT || 'review'}/sec-${M ? 'm-' : ''}${name}.png` }); console.log(name, y); }
await b.close();
