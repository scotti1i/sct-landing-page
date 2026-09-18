import { chromium } from 'playwright';
const URL = process.env.URL || process.argv.find(a => a.startsWith('http')) || 'http://localhost:8766/';
if (!process.env.URL && !process.argv.some(a => a.startsWith('http'))) console.error('! 未指定 URL，默认 http://localhost:8766/ —— 端口被别的站占用时你会拍到别人的页面');
// 用法：URL=… OUT=review node snap-test.mjs .chained  → 滚轮四格后采样 3 秒 scrollTop，看是否停在吸附点；有 pageerror 会打印
import fs from 'node:fs'; fs.mkdirSync(process.env.OUT || 'review', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(URL, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(6000);
const top = await p.evaluate(sel => { const el = document.querySelector(sel); return el.getBoundingClientRect().top + document.querySelector('.wrapper').scrollTop; }, process.argv[2] || '.chained');
await p.mouse.move(720, 450);
// 用 lenis 滚到段落起点，再用滚轮滚几格，等静止，看是否吸附
await p.evaluate(v => window.__lenis ? window.__lenis.scrollTo(v, { immediate: true }) : document.querySelector('.wrapper').scrollTo(0, v), top - 300);
await p.waitForTimeout(800);
for (let i = 0; i < 4; i++) { await p.mouse.wheel(0, 320); await p.waitForTimeout(60); }
const samples = [];
for (let i = 0; i < 12; i++) { await p.waitForTimeout(250); samples.push(await p.evaluate(() => Math.round(document.querySelector('.wrapper').scrollTop))); }
console.log('top', Math.round(top), 'samples', samples.join(' '));
await p.screenshot({ path: (process.env.OUT || 'review') + '/snap-' + (process.argv[2] || '.chained').replace(/\W/g, '') + '.png' });
await b.close();
