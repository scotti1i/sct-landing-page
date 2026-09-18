import { chromium } from 'playwright';
const out = process.argv[2] || 'review'; const url = process.env.URL || process.argv[3] || 'http://localhost:8766/'; import fs from 'node:fs'; fs.mkdirSync(out, { recursive: true }); // node shoot-wrapper.mjs <outDir> <url>
const browser = await chromium.launch({ channel: 'chrome' });
async function run(name, vp, mobile, step) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); }); page.on('pageerror', e => errs.push('PAGE ' + e.message.slice(0, 160)));
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }); await page.waitForTimeout(6000);
  const H = await page.evaluate(() => document.querySelector('.wrapper').scrollHeight);
  let i = 0;
  for (let y = 0; y < H; y += step) {
    await page.evaluate(v => { const w = document.querySelector('.wrapper'); w.scrollTo({ top: v, behavior: 'instant' }); w.dispatchEvent(new Event('scroll')); }, y);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/${name}-${String(i).padStart(2, '0')}-${y}.png` }); i++; if (i > 70) break;
  }
  console.log(name, 'H', H, 'shots', i, 'errors', JSON.stringify([...new Set(errs)]).slice(0, 600));
  await ctx.close();
}
await run('d', { width: 1440, height: 900 }, false, 700);
await run('m', { width: 390, height: 844 }, true, 700);
await browser.close();
