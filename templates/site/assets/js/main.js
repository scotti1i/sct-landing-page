/* ============================================================
   Motion system ported from ayocin.com (Obys): Lenis on a wrapper,
   GSAP + ScrollTrigger + SplitText + Draggable, one component per
   data-animation attribute. Numbers (eases, durations, offsets) are
   the original's.
   ============================================================ */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const html = document.documentElement;
  if (typeof gsap === 'undefined') { html.classList.remove('is-loading'); html.classList.add('is-loaded'); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText, Draggable);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wrapper = $('.wrapper');
  const sizes = { width: innerWidth, height: innerHeight };
  const mdUp = () => sizes.width >= 768, lgUp = () => sizes.width >= 1024;

  // ---------- scroll: Lenis on the wrapper, ScrollTrigger proxied ----------
  let lenis = null;
  if (!reduce && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ wrapper, content: $('.main'), lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9, syncTouch: true, syncTouchLerp: 0.075, touchInertiaMultiplier: 35 });
    lenis.on('scroll', ScrollTrigger.update); window.__lenis = lenis;
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  ScrollTrigger.defaults({ scroller: wrapper });
  ScrollTrigger.scrollerProxy(wrapper, {
    scrollTop(v) { if (arguments.length) { if (lenis) lenis.scrollTo(v, { immediate: true, force: true }); else wrapper.scrollTop = v; } return lenis ? lenis.scroll : wrapper.scrollTop; },
    getBoundingClientRect() { return { top: 0, left: 0, width: innerWidth, height: innerHeight }; },
    pinType: 'transform'
  });
  const scrollTo = (target, opts = {}) => lenis ? lenis.scrollTo(target, { duration: 1.4, ...opts }) : (typeof target === 'number' ? wrapper.scrollTo({ top: target, behavior: 'smooth' }) : target.scrollIntoView({ behavior: 'smooth' }));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const el = $(a.getAttribute('href')); if (!el) return; e.preventDefault(); scrollTo(el, { offset: -20 }); }));

  // ---------- header: theme + top state ----------
  const header = $('.header');
  ScrollTrigger.create({ start: 10, onUpdate: st => header.setAttribute('data-top', st.scroll() < 10 ? 'true' : 'false') });
  header.setAttribute('data-top', 'true');
  $$('[data-header-theme]').forEach(el => {
    const theme = el.getAttribute('data-header-theme');
    ScrollTrigger.create({ trigger: el, start: 'top 30', end: 'bottom top+=30',
      onEnter: () => header.setAttribute('data-header-theme', theme), onEnterBack: () => header.setAttribute('data-header-theme', theme),
      onLeave: () => header.setAttribute('data-header-theme', 'light'), onLeaveBack: () => header.setAttribute('data-header-theme', 'light') });
  });

  // ---------- split helper (SplitText lines wrapped in .line-w like ayocin) ----------
  const splitLines = (el) => {
    const split = new SplitText(el, { type: 'lines', linesClass: 'line' });
    split.lines.forEach(l => { const w = document.createElement('div'); w.className = 'line-w'; l.parentNode.insertBefore(w, l); w.appendChild(l); });
    return split;
  };
  const settingsOf = (el, extra = {}) => ({
    duration: +el.getAttribute('data-duration') || 1.2, interval: +el.getAttribute('data-stagger-interval') || 0.1,
    delay: +el.getAttribute('data-delay') || 0, ease: el.getAttribute('data-ease') || 'power3.out',
    start: el.getAttribute('data-start') || 'top bottom', end: el.getAttribute('data-end') || 'bottom top',
    from: el.hasAttribute('data-from') ? +el.getAttribute('data-from') : 0, to: el.hasAttribute('data-to') ? +el.getAttribute('data-to') : 1,
    scrub: el.hasAttribute('data-scrub') ? (+el.getAttribute('data-scrub') || true) : false, repeat: el.hasAttribute('data-repeat'), ...extra
  });
  const timelineFor = (el, s) => gsap.timeline({ paused: !s.scrub, delay: s.delay,
    scrollTrigger: { trigger: el.getAttribute('data-trigger') ? $(el.getAttribute('data-trigger')) : el, start: s.start, end: s.end, scrub: s.scrub, once: !s.repeat, toggleActions: s.scrub ? undefined : 'play none play none',
      onEnter: () => el.classList.add('is-started'), onEnterBack: () => el.classList.add('is-started') } });

  // ---------- components ----------
  const C = {};
  C.split = el => { if (reduce) return; const s = settingsOf(el); const type = el.getAttribute('data-split') || 'lines';
    if (type === 'chars') { const sp = new SplitText(el, { type: 'chars', charsClass: 'ch' }); gsap.set(sp.chars, { yPercent: 120, opacity: 0 });
      timelineFor(el, s).fromTo(sp.chars, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: s.duration, ease: s.ease, stagger: { each: 0.03 }, clearProps: 'transform,opacity' }); return; }
    const sp = splitLines(el); gsap.set(sp.lines, { yPercent: 120, opacity: 0 });
    timelineFor(el, s).fromTo(sp.lines, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: s.duration, ease: s.ease, stagger: { each: s.interval }, clearProps: 'transform,opacity' }); };
  C.moveUp = el => { if (reduce) { el.style.opacity = 1; return; } const s = settingsOf(el); const from = +el.getAttribute('data-from') || 40;
    gsap.set(el, { y: from, opacity: 0 }); timelineFor(el, s).fromTo(el, { y: from, opacity: 0 }, { y: 0, opacity: 1, duration: s.duration, ease: s.ease }); };
  C.fade = el => { if (reduce) { el.style.opacity = 1; return; } const s = settingsOf(el); gsap.set(el, { opacity: s.from });
    timelineFor(el, s).fromTo(el, { opacity: s.from }, { opacity: s.to, duration: s.duration, ease: s.ease }); };
  C.scale = el => { if (reduce) return; const s = settingsOf(el, { from: +el.getAttribute('data-from') || 1.05, to: +el.getAttribute('data-to') || 1 });
    timelineFor(el, s).fromTo(el, { scale: s.from, transformOrigin: '50% 50%' }, { scale: s.to, duration: s.duration, ease: s.ease }); };
  C.parallax = el => { if (reduce) return; const s = settingsOf(el); const speed = +el.getAttribute('data-speed') || 1;
    const trig = el.getAttribute('data-scroll-target') === 'this' ? el : (el.getAttribute('data-scroll-target') ? $(el.getAttribute('data-scroll-target')) : el.parentNode);
    const Y = () => trig.getBoundingClientRect().height * speed * 0.1;
    const startAt = el.hasAttribute('data-start-at') ? +el.getAttribute('data-start-at') : null;
    gsap.fromTo(el, { y: () => startAt ?? -Y() }, { y: () => Y(), ease: 'none', scrollTrigger: { trigger: trig, start: s.start, end: s.end, scrub: true, invalidateOnRefresh: true } }); };
  C.marquee = el => { const boxes = $$('[data-marquee]', el); if (!boxes.length) return;
    const speed = gsap.utils.mapRange(375, 1440, 0.5, 1.4, sizes.width) * 100;
    const w = boxes[0].offsetWidth; const tl = gsap.timeline({ repeat: -1, defaults: { ease: 'none' } });
    tl.to(boxes, { xPercent: -100, duration: w / speed });
    let vel = 0; ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: st => { vel = Math.abs(gsap.utils.mapRange(-20, 20, -3, 3, st.getVelocity() / 100)); },
      onEnter: () => tl.play(), onLeave: () => tl.pause(), onEnterBack: () => tl.play(), onLeaveBack: () => tl.pause() });
    gsap.ticker.add(() => tl.timeScale(1 + Math.min(vel, 3))); if (reduce) tl.pause(); };

  // chained-content: 4 lines in/out on a sticky nature background, description slider, bg parallax+scale.
  // Driven directly from scroll progress (deterministic under smooth-scroll), same timing as ayocin: in 1.5s stagger .15, out .8s.
  C['chained-content'] = el => {
    const items = $$('[data-content-item]', el), descs = $$('[data-content-description]', el), descParent = $('[data-content-description-parent]', el), images = $$('[data-background]', el);
    const splits = items.map(i => splitLines($('[data-content-title]', i)));
    const easeOut = gsap.parseEase('power2.out'), easeIn = gsap.parseEase('power2.in'), easeIO = gsap.parseEase('power1.inOut');
    // build a virtual timeline: [start, end] per segment
    const segs = []; let t = 0;
    splits.forEach((sp, i) => { const inDur = 1.5 + 0.15 * (sp.lines.length - 1); segs.push({ type: 'in', i, s: t, e: t + inDur }); t += inDur; if (i < splits.length - 1) { segs.push({ type: 'out', i, s: t, e: t + 0.8 }); t += 0.8; } });
    const total = t;
    const render = (p) => { const now = p * total;
      splits.forEach((sp, i) => { const inS = segs.find(g => g.type === 'in' && g.i === i), outS = segs.find(g => g.type === 'out' && g.i === i);
        sp.lines.forEach((line, k) => { let y;
          const ls = inS.s + 0.15 * k, le = ls + 1.5;
          if (now <= ls) y = 105; else if (now < le) y = 105 * (1 - easeOut((now - ls) / 1.5)); else y = 0;
          if (outS && now > outS.s) y = now >= outS.e ? -105 : -105 * easeIn((now - outS.s) / 0.8);
          gsap.set(line, { y: 0, yPercent: y }); }); });
      // description slider: index follows the "in" segments
      const n = descs.length; let idx = 0; segs.forEach(g => { if (g.type === 'in' && now >= g.s) idx = g.i; });
      const g = segs.find(x => x.type === 'in' && x.i === idx); const local = g ? gsap.utils.clamp(0, 1, (now - g.s) / (g.e - g.s)) : 1;
      const from = Math.max(0, idx - 1) * -100, to = idx * -100; const yp = idx === 0 ? 0 : gsap.utils.interpolate(from, to, easeIO(local));
      gsap.set(descs, { yPercent: yp });
    };
    splits.forEach(sp => gsap.set(sp.lines, { y: 0, yPercent: 105 }));
    const snapPts = [0, ...segs.filter(g => g.type === 'in').map(g => Math.min(1, (g.e + 0.2) / total))];
    ScrollTrigger.create({ trigger: el, start: 'top center-=100', end: 'bottom bottom+=50%', scrub: true, invalidateOnRefresh: true, snap: reduce ? false : { snapTo: snapPts, duration: { min: 0.35, max: 0.9 }, delay: 0.08, ease: 'power2.inOut', directional: true }, onUpdate: st => render(st.progress), onRefresh: st => render(st.progress) });
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top center-=100', scrub: false, toggleActions: 'play none none none' } }).fromTo(descParent, { opacity: 0 }, { opacity: 1, duration: 1, delay: 0.1, ease: 'power2.inOut' });
    const setH = () => { let h = 0; descs.forEach(d => { gsap.set(d, { height: 'auto' }); h = Math.max(h, d.offsetHeight); }); gsap.set([...descs, descParent], { height: h }); }; setH(); addEventListener('resize', setH);
    if (reduce) { render(0.05); return; }
    gsap.fromTo(images, { scale: 1, y: i => -(images[i].getBoundingClientRect().height - sizes.height) }, { scale: 1.2, y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top-=100%', scrub: true, invalidateOnRefresh: true } });
  };

  // chained-product (ayocin "chained-lamp"): pinned panels revealed by clip-path, description slider, connection line
  C['chained-product'] = el => {
    const panels = $$('[data-content-item]', el), descs = $$('[data-content-description]', el), descParent = $('[data-content-description-parent]', el);
    const svg = $('[data-connection-path]', el), path = svg && $('path', svg), point = $('[data-circle-icon]', el);
    const pts = [[0.62, 0.30], [0.58, 0.46], [0.50, 0.50], [0.56, 0.42]];
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top-=15%', end: 'bottom bottom+=50%', scrub: true, snap: reduce ? false : { snapTo: 1 / (panels.length - 1), duration: { min: 0.3, max: 0.8 }, delay: 0.08, ease: 'power2.inOut', directional: true }, invalidateOnRefresh: true, onUpdate: st => draw(st.progress) } });
    panels.forEach((p, i) => { if (i === panels.length - 1) return; tl.add(gsap.fromTo(p, { clipPath: 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)' }, { clipPath: 'polygon(0% 0%,100% 0%,100% 0%,0% 0%)', duration: 1.5, ease: 'none' })); });
    const dt = gsap.timeline(); descs.forEach((d, i) => dt.add(gsap.to(descs, { yPercent: -100 * i, duration: tl.duration() / descs.length, ease: 'power3.inOut', immediateRender: false }))); tl.add(dt, 0);
    const setH = () => { let h = 0; descs.forEach(d => { gsap.set(d, { height: 'auto' }); h = Math.max(h, d.scrollHeight); }); gsap.set([...descs, descParent], { height: h }); }; setH(); addEventListener('resize', setH);
    const draw = (p) => { if (!lgUp() || !svg) return; const W = sizes.width, H = sizes.height; gsap.set(svg, { attr: { viewBox: `0 0 ${W} ${H}` } });
      const xs = gsap.utils.interpolate(pts.map(q => q[0] * W))(p), ys = gsap.utils.interpolate(pts.map(q => q[1] * H))(p);
      gsap.set(point, { left: xs, top: ys });
      const r = descParent.getBoundingClientRect(); const sx = r.left, sy = r.top + Math.min(r.height, 120) / 2; const bx = sx - 0.1 * W;
      gsap.set(path, { attr: { d: `M${sx} ${sy}L${bx} ${sy}L${xs} ${ys}` } }); };
    draw(0);
  };

  // enlarge-screen: sticky mask opens from a small window while the background settles (ayocin quiet/fiber-station variant)
  C['enlarge-screen'] = el => { const mask = $('[data-sticky-mask]', el), bg = $('[data-background]', el), content = $('[data-content]', el);
    gsap.timeline({ scrollTrigger: { trigger: content, start: 'bottom center', toggleActions: 'play none play reverse' } }).fromTo(content, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power1.inOut' });
    if (reduce) return;
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top center', end: 'bottom top', scrub: true, snap: { snapTo: [0.5, 0.5], delay: 0, directional: false }, invalidateOnRefresh: true } })
      .fromTo(mask, { clipPath: 'inset(0% 40% 80% 40%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.out', duration: 1 })
      .fromTo(bg, { scale: 1.25 }, { scale: 1, ease: 'power1.out', duration: 2 }, '<'); };

  // star-mask (fiber station): radial mask grows, images parallax, counter counts
  C['star-mask'] = el => { const images = $$('[data-background]', el), mask = $('[data-mask-block]', el), counter = $('[data-counter-block]', el), text = $('[data-counter-text]', el);
    if (!reduce) {
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top center-=50', end: () => (lgUp() ? '+=165%' : '+=120%'), scrub: true, snap: { snapTo: 'labelsDirectional', duration: 1, delay: 0, ease: 'power1.out' }, invalidateOnRefresh: true } })
        .fromTo(mask, { maskSize: '200px', webkitMaskSize: '200px' }, { maskSize: () => 6.8 * Math.max(sizes.height, 900) + 'px', webkitMaskSize: () => 6.8 * Math.max(sizes.height, 900) + 'px', ease: 'power2.inOut', duration: 2 }).addLabel('final');
      gsap.fromTo(images, { scale: 1, y: i => -(images[i].getBoundingClientRect().height - sizes.height) }, { scale: 1.1, y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
    } else { gsap.set(mask, { maskSize: '9999px', webkitMaskSize: '9999px' }); }
    const min = +counter.getAttribute('data-min'), max = +counter.getAttribute('data-max'), unit = counter.getAttribute('data-unit') || '';
    const o = { v: min }; /* 计数器格式：原站 50.00× 曾用 padStart(5,'0') 补零，换成 4.60× 会显示 04.60，所以这里不补零 */
    const fmt = v => v.toFixed(2);
    text.innerHTML = `<span>${fmt(min)}</span><span class="u">${unit}</span>`;
    gsap.to(o, { v: max, ease: 'none', onUpdate: () => { text.firstChild.textContent = fmt(o.v); }, scrollTrigger: { trigger: counter, start: 'top center', end: '+=100%', scrub: 0.5 } }); };

  // stacked-content (routine): letters/titles fade, images clip-reveal
  C['stacked-content'] = el => { const large = $$('[data-large-image]', el), items = $$('[data-content]', el).map(c => ({ c, letter: $('[data-letter]', c), title: $('[data-title]', c), desc: $('[data-description]', c) }));
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top-=50%', end: 'bottom bottom+=50%', scrub: true, invalidateOnRefresh: true, snap: reduce ? false : { snapTo: 'labelsDirectional', duration: { min: 0.3, max: 0.8 }, delay: 0.08, ease: 'power2.inOut' } } });
    const IR = { immediateRender: false }; tl.addLabel('show0', 0);
    items.forEach((it, i) => { const o = [it.letter, it.title, it.desc];
      if (i === 0) { tl.add(gsap.fromTo(large[0], { scale: 1.05 }, { scale: 1, duration: 1.5, ease: 'none', ...IR })).add(gsap.fromTo(o, { opacity: 1 }, { opacity: 0, duration: 1.5, stagger: 0.1, ...IR }), '<'); }
      else {
        tl.add(gsap.fromTo(large[i], { clipPath: 'inset(100% 0% 0% 0% round 0rem)', scale: 1.1 }, { clipPath: 'inset(0% 0% 0% 0% round 0rem)', scale: 1.05, duration: 1.5, ease: 'none', ...IR }), '<')
          .add(gsap.fromTo(o, { opacity: 0 }, { opacity: 1, duration: 1.5, ease: 'none', stagger: 0.1, ...IR }), '-=1').addLabel('show' + i);
        if (i < items.length - 1) tl.add(gsap.fromTo(large[i], { scale: 1.05 }, { scale: 1, duration: 1.5, ease: 'none', ...IR })).add(gsap.fromTo(o, { opacity: 1 }, { opacity: 0, duration: 1.5, stagger: 0.1, ...IR }), '<'); } });
    items.forEach((it, i) => gsap.set([it.letter, it.title, it.desc], { opacity: i === 0 ? 1 : 0 }));
    large.forEach((l, i) => gsap.set(l, i === 0 ? { scale: 1.05, clipPath: 'inset(0% 0% 0% 0% round 0rem)' } : { clipPath: 'inset(100% 0% 0% 0% round 0rem)', scale: 1.1 }));
    if (reduce) { tl.progress(0); tl.scrollTrigger.kill(); items.forEach(it => gsap.set([it.letter, it.title, it.desc], { opacity: 1 })); } };

  // light-controller → "gel-controller": drag the knob to swell the husk into gel
  C['light-controller'] = el => { const on = $('[data-lamp-on]', el), knob = $('[data-drag-controller] .knob', el), rail = $('[data-drag-controller]', el);
    const tl = gsap.timeline({ paused: true }).fromTo(on, { opacity: 0 }, { opacity: 1, duration: 1, ease: 'none' });
    const d = Draggable.create(knob, { type: 'y', bounds: rail, inertia: false, dragResistance: 0.4, onDrag() { tl.progress(1 - gsap.utils.normalize(this.minY, this.maxY, this.y)); }, onThrowUpdate() { tl.progress(1 - gsap.utils.normalize(this.minY, this.maxY, this.y)); } })[0];
    gsap.set(knob, { y: d.maxY }); };

  // 3d-showcase (two sizes): bottle scales into its stage, option picker swaps images
  C['3d-showcase'] = el => { const main = $('[data-main-image]', el), opts = $$('[data-color]', el), imgs = $$('[data-color-image]', el);
    const pick = id => { opts.forEach(o => o.classList.toggle('is-active', o.getAttribute('data-color') === id)); imgs.forEach(i => gsap.set(i, { autoAlpha: i.getAttribute('data-color-variant') === id ? 1 : 0 })); $$('[data-size-text]', el).forEach(t => t.textContent = t.getAttribute('data-' + id)); };
    opts.forEach(o => o.addEventListener('click', () => pick(o.getAttribute('data-color')))); pick(opts[0].getAttribute('data-color'));
    if (reduce || !main) return;
    gsap.fromTo(main, { scale: 1, yPercent: 0 }, { scale: 0.86, yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom+=100', scrub: true, invalidateOnRefresh: true } }); };

  // gallery: drag/scroll track with two round buttons
  C.gallery = el => { const track = $('.track', el), prev = $('[data-prev]', el), next = $('[data-next]', el); let i = 0; const n = track.children.length;
    const go = k => { i = (k + n) % n; const w = track.children[0].offsetWidth + parseFloat(getComputedStyle(track).gap); gsap.to(track, { x: -i * w, duration: 1, ease: 'power3.inOut' }); };
    prev.addEventListener('click', () => go(i - 1)); next.addEventListener('click', () => go(i + 1)); addEventListener('resize', () => go(i)); };

  // ambient move: slow drift of the intro wall image
  C['ambient-move'] = el => { if (reduce) return; const box = $('[data-ambient-move-box]', el); gsap.to(box, { xPercent: -2, yPercent: 1.5, duration: 14, ease: 'sine.inOut', yoyo: true, repeat: -1 }); };

  // order option pickers (radio look)
  $$('.order-card').forEach(card => $$('.opt', card).forEach(o => o.addEventListener('click', () => { $$('.opt', card).forEach(x => x.classList.remove('is-active')); o.classList.add('is-active'); const p = $('[data-price]', card); if (p) p.textContent = o.getAttribute('data-price'); })));

  // ---------- preloader / intro (ayocin sequence, same numbers) ----------
  const intro = $('.intro');
  const runIntro = () => new Promise(res => {
    const bar = $('[data-loading-line]'), prog = $('[data-loading-progress]'), wall = $('[data-preloader-image]'), mark = $$('[data-brand-name] .ch'), product = $('[data-lamp-image]'), bottomLine = $('[data-bottom-line]'), bottom = $('[data-intro-bottom]');
    if (reduce) { gsap.set([wall, product, bottom], { opacity: 1 }); gsap.set(bar, { scaleX: 1 }); html.classList.remove('is-loading'); html.classList.add('is-loaded'); $$('.intro .features>div').forEach(f => f.style.opacity = 1); res(); return; }
    const tl = gsap.timeline({ paused: true });
    tl.add(gsap.fromTo(wall, { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 2, ease: 'power1.out' }))
      .add(gsap.fromTo(product, { yPercent: 100, scale: 0.8, transformOrigin: 'bottom', opacity: 1 }, { yPercent: 0, scale: 1, duration: 2, ease: 'power3.out' }), '-=0.5')
      .add(gsap.fromTo($('.intro [data-lamp-on]'), { opacity: 0 }, { opacity: 1, duration: 2, ease: 'power3.in', onComplete: () => gsap.to($('.intro [data-lamp-on]'), { opacity: 0.55, duration: 5, ease: 'sine.inOut', yoyo: true, repeat: -1 }) }), '<')
      .add(gsap.fromTo(mark, { yPercent: 102, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: -0.05, duration: 1.4, ease: 'power3.out' }), '-=1.6')
      .add(gsap.to(bottomLine, { scaleX: 1, duration: 1.4, ease: 'power2.out' }), '<')
      .add(gsap.to(bottom, { opacity: 1, duration: 0.8 }), '-=0.8');
    const progress = gsap.timeline({ duration: tl.duration() - 1, onUpdate() { const p = progress.progress(); gsap.set(bar, { scaleX: p }); if (prog) prog.textContent = `${Math.round(100 * p).toString().padStart(2, '0')}%`; } });
    progress.to({}, { duration: tl.duration() - 1 });
    tl.play(); gsap.delayedCall(progress.duration(), () => { html.classList.remove('is-loading'); html.classList.add('is-loaded'); res(); });
  });
  // scroll-scrub: product sinks and shrinks as the intro leaves (ayocin: yPercent 8, scale .8)
  if (!reduce) { gsap.to($('[data-intro-lamp]'), { yPercent: 8, scale: 0.8, ease: 'none', scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom top', scrub: true } }); }

  // ---------- boot ----------
  // 首屏关键图白名单：换素材名一定要跟着改这里。
  // 下面这行会在控制台报出白名单里 404 的项——onerror 会吞掉错误让幕布照常揭开，不自检就静默失效。
  const critical = ['assets/img/gen/hero-bg-wall.jpg', 'assets/img/bottle.png', 'assets/img/bottle-lit.png', 'assets/img/gen/field-mist.jpg'];
  critical.forEach(src => { const i = new Image(); i.onerror = () => console.error('[preload] 关键图不存在，幕布会提前揭开：' + src); i.src = src; });
  const curtainBar = $('[data-curtain-bar]'), curtainPct = $('[data-curtain-pct]');
  const preload = () => { let done = 0; const tick = () => { done++; const p = done / (critical.length + 1); gsap.to(curtainBar, { scaleX: p, duration: .4, ease: 'power2.out' }); if (curtainPct) curtainPct.textContent = String(Math.round(p * 100)).padStart(2, '0'); };
    return Promise.all([document.fonts.ready.then(tick), ...critical.map(src => new Promise(r => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { tick(); r(); }); i.onerror = () => { tick(); r(); }; i.src = src; }))]); };
  // lazy images: reveal only once decoded (no half-loaded pop-in)
  $$('img[data-lazy]').forEach(img => { const on = () => img.classList.add('loaded'); if (img.complete && img.naturalWidth) on(); else { img.addEventListener('load', on, { once: true }); img.addEventListener('error', on, { once: true }); } });
  const boot = () => {
    preload().then(() => {
      html.classList.add('assets-ready');
      $$('[data-animation]').forEach(el => { const k = el.getAttribute('data-animation'); (C[k] || (k.startsWith('move') ? C.moveUp : null))?.(el); });
      $$('[data-component="gallery"]').forEach(C.gallery);
      runIntro();
      addEventListener('resize', () => { sizes.width = innerWidth; sizes.height = innerHeight; ScrollTrigger.refresh(); });
      setTimeout(() => ScrollTrigger.refresh(), 800);
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
