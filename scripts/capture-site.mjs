import { chromium } from 'playwright';
const [URL = 'https://ayocin.com', out = 'capture/shots', SCROLLER = ''] = process.argv.slice(2); // node capture-site.mjs <url> <outDir> [scrollerSelector]
import fs from 'node:fs'; fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
async function run(name, vp, mobile, step) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  await ctx.route(/klaviyo|clarity\.ms|facebook|pinterest|pinimg|googletagmanager|cloudflareinsights/, r => r.abort());
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'load', timeout: 90000 }); await page.waitForTimeout(14000);
  const sel = SCROLLER || await page.evaluate(() => { const c = [...document.querySelectorAll('*')].find(e => { const st = getComputedStyle(e); return /(auto|scroll)/.test(st.overflowY) && e.scrollHeight > e.clientHeight + 100; }); return c ? (c.className ? '.' + c.className.toString().trim().split(/\s+/).join('.') : c.tagName) : ''; });
  const H = await page.evaluate(s => (s ? document.querySelector(s) : document.scrollingElement).scrollHeight, sel);
  let i = 0;
  for (let y = 0; y < H; y += step) {
    await page.evaluate(([v, s]) => { const w = s ? document.querySelector(s) : window; (s ? w : window).scrollTo({ top: v, behavior: 'instant' }); if (s) w.dispatchEvent(new Event('scroll')); }, [y, sel]);
    await page.waitForTimeout(1300);
    await page.screenshot({ path: `${out}/${name}-${String(i).padStart(2, '0')}-${y}.png` }); i++;
  }
  await ctx.close(); console.log(name, 'H', H, 'shots', i);
}
await run('d', { width: 1440, height: 900 }, false, 600);
await run('m', { width: 390, height: 844 }, true, 600);
await browser.close();
