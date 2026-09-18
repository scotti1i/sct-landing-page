import { chromium } from 'playwright';
const URL = process.env.URL || process.argv.find(a => a.startsWith('http')) || 'http://localhost:8766/';
if (!process.env.URL && !process.argv.some(a => a.startsWith('http'))) console.error('! 未指定 URL，默认 http://localhost:8766/ —— 端口被别的站占用时你会拍到别人的页面');
// 用法：URL=… node snap-debug.mjs → 列出所有带 snap 的 ScrollTrigger：范围 + 吸附点/标签
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(URL, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(6000);
await p.mouse.move(720, 450);
const info = await p.evaluate(() => ScrollTrigger.getAll().filter(st => st.vars.snap).map(st => ({ cls: st.trigger.className.slice(0, 40), start: Math.round(st.start), end: Math.round(st.end), points: (() => { const L = st.animation && st.animation.labels ? Object.entries(st.animation.labels) : []; if (L.length) return L.map(([k, v]) => k + ':' + (v / st.animation.duration()).toFixed(2)).join(','); const t = st.vars.snap.snapTo !== undefined ? st.vars.snap.snapTo : st.vars.snap; return Array.isArray(t) ? t.map(v => Number(v).toFixed(2)).join(',') : (typeof t === 'number' ? '每 ' + t.toFixed(3) + ' 一个点' : String(t)); })() })));
console.log(JSON.stringify(info, null, 1));
await b.close();
