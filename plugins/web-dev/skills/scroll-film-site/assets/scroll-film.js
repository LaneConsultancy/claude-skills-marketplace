/* scroll-film.js: a sticky-canvas scroll film with text holds. No dependencies.
   Markup: <section data-film data-frames="f/{i}.webp" [data-frames-mobile="m/{i}.webp"] data-count="135"
     [data-pad="3"] [data-breakpoint="768"] data-holds="1,60,96,135" [data-subject="..."]> containing a <canvas>,
     an optional <img data-film-poster> (first paint / LCP) and one [data-hold] element per hold, in order.
   The poster may be a sharper render of frame 1 (any size, same framing): the canvas shows it over
     frame 1 and cross-fades it into the film over the first frames (data-still-fade, default 14),
     while the product is still at rest.
   data-subject: the product's bounding box in frame pixels at keyframes, "frame:x0 y0 x1 y1, ...".
     With it, the camera never crops the product: at every scroll position the drawn box is kept
     inside the canvas, --film-safe px from each side and --film-safe-top / --film-safe-bottom px
     from the top and bottom (zoom is reduced first, then the image is moved).
   Page CSS sets on the section:
     --film-dwell, --film-scrub  viewport heights of scroll spent still on each hold / scrubbing between holds;
                                 section height: (holds * dwell + (holds - 1) * scrub + 1) * 100svh,
                                 using --film-holds set here.
     Camera (all optional, each a single number or a comma list):
     --film-zoom     scale on top of a "cover" fit (default 1)
     --film-shift    move the image right, as a fraction of the canvas width (default 0)
     --film-shift-y  move it down, as a fraction of the canvas height (default 0)
     A list of one value per hold is eased hold to hold; a list of 2 * holds - 1 values also gives
     the camera a pose at the middle of each scrub (hold, mid, hold, mid ... hold).
   The player sets on the section:
     .is-ready; .is-active on the visible hold's element (none while scrubbing);
     data-film-at="k" (1-based) once hold k's own frame is on the canvas, removed while scrubbing;
     --film-x, --film-y, --film-w, --film-h: the drawn image's box in CSS px, relative to the canvas,
       so overlays (labels, masks) can be placed in image coordinates.
   prefers-reduced-motion: no scrubbing; the poster shows the last frame and the page CSS stacks the holds. */
(() => {
  const ease = t => t * t * (3 - 2 * t);
  function film(root) {
    const d = root.dataset, holds = d.holds.split(',').map(Number), n = holds.length, count = +d.count;
    const copies = [...root.querySelectorAll('[data-hold]')], poster = root.querySelector('[data-film-poster]');
    const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
    const small = matchMedia(`(max-width: ${(+d.breakpoint || 768) - 0.02}px)`);
    const url = i => (small.matches && d.framesMobile || d.frames).replace('{i}', String(i).padStart(+d.pad || 0, '0'));
    const fade = +d.stillFade || 14;
    const subject = (d.subject || '').split(',').filter(Boolean).map(s => s.trim().split(/[:\s]+/).map(Number));
    root.style.setProperty('--film-holds', n);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { if (poster) poster.src = url(count); return; }

    let imgs = [], gen = 0, drawn = 0, view = '', active = -2, at = 0, queued = false, dwell = 1, scrub = 1, ratio = 1;
    let cam = { zoom: [1], shift: [0], 'shift-y': [0] }, safe = [0, 0, 0];
    const css = p => getComputedStyle(root).getPropertyValue(p);
    const nums = p => css(p).split(/[\s,]+/).map(parseFloat).filter(x => x === x);
    const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };

    function load() { // every 4th frame (plus the holds) first, then the gaps
      const g = ++gen, all = Array.from({ length: count }, (_, k) => k + 1), first = i => i % 4 === 1 || holds.includes(i);
      imgs = []; drawn = 0;
      const pass = list => Promise.all(list.map(i => { const im = new Image(); im.src = url(i); imgs[i] = im;
        return im.decode().then(() => { if (g === gen) { im.ok = true; schedule(); } }, () => {}); }));
      pass(all.filter(first)).then(() => g === gen && pass(all.filter(i => !first(i))));
    }
    function nearest(f) {
      for (let k = 0; k < count; k++) for (const i of [f - k, f + k]) if (imgs[i] && imgs[i].ok) return i;
      return 0;
    }
    function resize() {
      const r = canvas.getBoundingClientRect(); ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * ratio); canvas.height = Math.round(r.height * ratio);
      dwell = nums('--film-dwell')[0] || 1; scrub = nums('--film-scrub')[0] || 1;
      for (const p in cam) { const v = nums('--film-' + p); cam[p] = v.length ? v : [p === 'zoom' ? 1 : 0]; }
      safe = ['--film-safe', '--film-safe-top', '--film-safe-bottom'].map(p => (nums(p)[0] || 0) * ratio);
      drawn = 0; view = ''; schedule();
    }
    function pose(list, k, t) { // camera value at hold k, t of the way through the following scrub
      const v = i => list[Math.min(i, list.length - 1)];
      if (list.length < 2 * n - 1) return v(k) + (v(k + 1) - v(k)) * ease(t);
      const a = v(2 * k), b = v(2 * k + 2), s = Math.sin(Math.PI * t);
      return a + (b - a) * ease(t) + (v(2 * k + 1) - (a + b) / 2) * s * s;
    }
    function box(i) { // the product's box in frame i, interpolated between keyframes
      let a = subject[0], b = a;
      for (const k of subject) { if (k[0] <= i) a = k; if (k[0] >= i) { b = k; break; } }
      const t = b[0] > a[0] ? (i - a[0]) / (b[0] - a[0]) : 0;
      return [1, 2, 3, 4].map(c => a[c] + (b[c] - a[c]) * t);
    }
    function place(i, z, sx, sy) { // "cover" fit, scaled by z about the centre, then shifted, keeping the product in view
      const im = imgs[i], cw = canvas.width, ch = canvas.height, iw = im.naturalWidth, ih = im.naturalHeight;
      const cover = Math.max(cw / iw, ch / ih);
      let s = cover * z, x, y;
      if (subject.length) {
        const [x0, y0, x1, y1] = box(i), k = iw / 1600, [m, top, bot] = safe; // box in 1600 x 900 frame px
        s = Math.min(s, (cw - 2 * m) / ((x1 - x0) * k), (ch - top - bot) / ((y1 - y0) * k));
        x = (cw - iw * s) / 2 + sx * cw; y = (ch - ih * s) / 2 + sy * ch;
        const L = x + x0 * k * s, R = x + x1 * k * s, T = y + y0 * k * s, B = y + y1 * k * s;
        if (L < m) x += m - L; else if (R > cw - m) x -= R - (cw - m);
        if (T < top) y += top - T; else if (B > ch - bot) y -= B - (ch - bot);
      } else { x = (cw - iw * s) / 2 + sx * cw; y = (ch - ih * s) / 2 + sy * ch; }
      return [x, y, iw * s, ih * s];
    }
    function paint(i, z, sx, sy) {
      const [x, y, w, h] = place(i, z, sx, sy);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imgs[i], x, y, w, h);
      // the sharper still of frame 1 sits over the film and dissolves into it before anything moves
      if (poster && poster.complete && poster.naturalWidth && i < fade) {
        ctx.globalAlpha = 1 - (i - 1) / (fade - 1);
        ctx.drawImage(poster, x, y, w, h);
        ctx.globalAlpha = 1;
      }
      const st = root.style, px = v => (v / ratio).toFixed(1) + 'px';
      st.setProperty('--film-x', px(x)); st.setProperty('--film-y', px(y));
      st.setProperty('--film-w', px(w)); st.setProperty('--film-h', px(h));
      drawn = i; if (poster) poster.hidden = true;
    }
    function update() {
      queued = false;
      const r = root.getBoundingClientRect(), total = n * dwell + (n - 1) * scrub;
      let u = Math.min(Math.max(-r.top / (r.height - innerHeight), 0), 1) * total, f = holds[n - 1], a = n - 1, k = n - 1, t = 0;
      for (let j = 0; j < n; j++) { // walk dwell, scrub, dwell, scrub ... dwell
        if (u < dwell) { f = holds[j]; a = k = j; break; }
        u -= dwell;
        if (j < n - 1 && u < scrub) { t = u / scrub; f = Math.round(holds[j] + (holds[j + 1] - holds[j]) * ease(t)); a = -1; k = j; break; }
        u -= scrub;
      }
      if (a !== active) { active = a; copies.forEach((c, j) => c.classList.toggle('is-active', j === a)); }
      const i = nearest(f), z = pose(cam.zoom, k, t), sx = pose(cam.shift, k, t), sy = pose(cam['shift-y'], k, t);
      const v = `${i} ${z} ${sx} ${sy}`;
      if (i && v !== view) { view = v; paint(i, z, sx, sy); }
      const settled = a >= 0 && drawn === holds[a] ? a + 1 : 0;
      if (settled !== at) { at = settled; if (at) d.filmAt = at; else delete d.filmAt; }
    }
    // Tabbing into a hold's text scrolls the film to that hold so the focused element is visible.
    root.addEventListener('focusin', e => {
      const k = copies.findIndex(c => c.contains(e.target)), r = root.getBoundingClientRect();
      if (k < 0 || k === active) return;
      scrollTo(0, scrollY + r.top + (k * (dwell + scrub) + dwell / 2) / (n * dwell + (n - 1) * scrub) * (r.height - innerHeight));
    });
    addEventListener('scroll', schedule, { passive: true });
    new ResizeObserver(resize).observe(canvas);
    small.addEventListener('change', load);
    if (poster && !poster.complete) poster.addEventListener('load', () => { view = ''; schedule(); }, { once: true });
    root.classList.add('is-ready');
    load(); resize();
  }
  document.querySelectorAll('[data-film]').forEach(film);
})();
