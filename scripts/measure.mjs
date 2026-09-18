import { chromium } from 'playwright';
const URL = process.env.URL || process.argv.find(a => a.startsWith('http')) || 'http://localhost:8766/';
if (!process.env.URL && !process.argv.some(a => a.startsWith('http'))) console.error('! 未指定 URL，默认 http://localhost:8766/ —— 端口被别的站占用时你会拍到别人的页面');
const url = URL;
const b = await chromium.launch({ channel: 'chrome' });
for (const [name, vp] of [['mobile', { width: 390, height: 844 }], ['desktop', { width: 1440, height: 900 }]]) {
  const p = await b.newPage({ viewport: vp, isMobile: name === 'mobile', hasTouch: name === 'mobile' });
  await p.goto(url, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(4000);
  const r = await p.evaluate(() => {
    const w = (sel) => [...document.querySelectorAll(sel)].map(e => Math.round(e.getBoundingClientRect().width));
    const wrap = document.querySelector('.wrapper');
    return {
      chapterBody: w('.chapter .body > *').slice(0, 6),
      faq: w('.faq .q > *').slice(0, 6),
      routineLeft: w('.routine .left'),
      cleanBody: w('.clean .body2 > *').slice(0, 4),
      madeKids: w('.clean .made > *').slice(0, 4),
      factsPadLeft: getComputedStyle(document.querySelector('.clean .facts') || document.body).paddingLeft,
      stickyTop: getComputedStyle(document.querySelector('.routine .sticky') || document.body).top,
      headerH: Math.round((document.querySelector('.header-container') || document.querySelector('.header')).getBoundingClientRect().height),
      overflow: [wrap.scrollWidth, wrap.clientWidth]
    };
  });
  console.log(name, JSON.stringify(r));
  await p.close();
}
await b.close();
