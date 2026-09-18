// 贴进任何网站的 Chrome console（F12 → Console），回车。一行看懂它用了什么。
// 判据：webgl>0 = 3D 站，在 AI 能力圈外；webgl=0 且 videos>0 = 视频驱动，能力圈内。
(() => {
  const q = s => document.querySelectorAll(s).length;
  const r = {
    url: location.href,
    platform: window.Shopify ? 'Shopify' : document.querySelector('html[data-wf-page]') ? 'Webflow' : document.querySelector('[data-framer-name]') ? 'Framer' : document.querySelector('script[src*="/_next/"]') ? 'Next.js' : document.querySelector('script[src*="/_astro/"]') ? 'Astro' : window.__NUXT__ ? 'Nuxt' : 'custom/other',
    gsap: !!window.gsap, lenis: !!(window.Lenis || window.lenis) || document.documentElement.classList.contains('lenis'),
    three: !!window.THREE,
    webgl: [...document.querySelectorAll('canvas')].filter(c => c.getContext('webgl2') || c.getContext('webgl')).length,
    canvases: q('canvas'), videos: q('video'), images: q('img'),
    fonts: [...new Set([...document.querySelectorAll('h1,h2,p,a,button')].map(e => getComputedStyle(e).fontFamily.split(',')[0].replace(/"/g, '')))].slice(0, 5),
    pageHeightPx: document.documentElement.scrollHeight,
    sections: q('section'),
  };
  r.verdict = r.webgl > 0 ? 'OUT: 3D/WebGL 站，只抄排版·色板·节奏，3D 换视频' : r.videos > 0 ? 'IN: 视频驱动，可当标杆直接抄骨架' : 'IN: 普通站，结构可抄，观感要自己补视频 hero';
  console.table(r); return r;
})();
