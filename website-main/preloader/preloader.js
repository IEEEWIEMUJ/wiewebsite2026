/* global LOGO -- logo.json, added by plugin.js */
// Plays once per visit: a pen writes the logo, then the logo moves into its place in the menu.
// This runs before the site's own code has arrived. plugin.js puts it into index.html.
(() => {
  const HOLD = 250; // ms the finished logo rests, if the page is ready by then
  const GLIDE = 850; // the logo moving into the menu
  const MAX_WAIT = 20000; // never keep the page covered for longer

  const root = document.getElementById('preloader');
  const ground = document.getElementById('preloader-ground');
  const logo = document.getElementById('preloader-logo');
  const page = document.documentElement;

  let seen = false;
  try {
    seen = sessionStorage.getItem('preloader-seen');
    sessionStorage.setItem('preloader-seen', '1');
  } catch { /* storage is blocked: play it */ }
  if (seen || !root.animate) {
    root.remove();
    return;
  }

  // Draws the logo. It also runs as the worker's code, so it must not use anything from outside.
  const createPainter = (canvas, art, tell) => {
    const WRITE = 1500; // ms for the whole W
    const FADE = 420; // the tip of the pen is lilac and turns white behind it
    const LILAC = [199, 125, 255];
    const ctx = canvas.getContext('2d');
    const shape = (d) => new Path2D(d);
    const [w, iStem, e, dot] = [art.w, art.i, art.e, art.dot].map(shape);
    const letters = art.letters.map(({ from, path }) => ({ from, path: shape(path) }));

    // The pen starts and ends each stroke a little slower, as a hand does
    const total = art.strokes.reduce((a, b) => a + b);
    const timeAt = (part) => {
      let low = 0;
      let high = 1;
      for (let i = 0; i < 20; i++) {
        const t = (low + high) / 2;
        if (0.5 * t + 0.5 * t * t * (3 - 2 * t) < part) low = t;
        else high = t;
      }
      return low;
    };
    const when = (stroke, part) => {
      const before = art.strokes.slice(0, stroke).reduce((a, b) => a + b, 0);
      return (WRITE * (before + art.strokes[stroke] * timeAt(part))) / total;
    };
    const pieces = art.pen.map(({ stroke, from, to, width, points }) => {
      const line = new Path2D();
      let length = 0;
      points.forEach(([x, y], i) => {
        line.lineTo(x, y);
        if (i) length += Math.hypot(x - points[i - 1][0], y - points[i - 1][1]);
      });
      return { start: when(stroke, from), end: when(stroke, to), width, line, length };
    });

    const part = (t, start, duration) => Math.min(Math.max((t - start) / duration, 0), 1);
    const soft = (p) => 1 - (1 - p) ** 3;
    const drawPart = (path, x, y, p) => {
      if (!p) return;
      ctx.save();
      ctx.globalAlpha = p;
      ctx.translate(x * (1 - p), y * (1 - p));
      ctx.fill(path, 'evenodd');
      ctx.restore();
    };

    // `t` is the time since the pen started; `light` the time of a light following the finished line
    const draw = (t, light) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(canvas.width / art.size[0], canvas.height / art.size[1]);
      ctx.lineJoin = 'round';

      const time = t >= WRITE + FADE ? light : t;
      ctx.fillStyle = '#fff';
      if (t >= WRITE) ctx.fillRect(0, 0, ...art.size);
      if (time !== undefined) {
        pieces.forEach(({ start, end, width, line, length }) => {
          if (time <= start || (t >= WRITE && time > end + FADE)) return;
          const fade = part(time, end, FADE);
          ctx.strokeStyle = `rgb(${LILAC.map((c) => Math.round(c + (255 - c) * fade)).join()})`;
          ctx.lineWidth = width;
          ctx.setLineDash(time < end ? [length * part(time, start, end - start), length * 2] : []);
          ctx.stroke(line);
        });
      }
      ctx.globalCompositeOperation = 'destination-in'; // the pen line only shows inside the W
      ctx.fill(w, 'evenodd');
      ctx.globalCompositeOperation = 'source-over';

      letters.forEach(({ from, path }, i) => {
        drawPart(path, ...from, soft(part(t, 180 + ((WRITE - 420) * i) / (letters.length - 1), 480)));
      });
      const passing = when(2, 0.28); // the pen crosses the i here
      drawPart(iStem, 0, 0, soft(part(t, passing, 380)));
      drawPart(e, 0, 26, soft(part(t, passing + 90, 380)));
      drawPart(dot, 0, -46, soft(part(t, passing + 170, 380)));
    };

    const nextFrame = globalThis.requestAnimationFrame?.bind(globalThis) ?? ((f) => setTimeout(() => f(performance.now()), 16));
    let start;
    let lightStart;
    let written = false;
    let running = false;
    const frame = (now) => {
      if (start === undefined) {
        start = now;
        tell('started');
      }
      const t = now - start;
      let light;
      if (lightStart !== undefined && t >= WRITE + FADE) {
        lightStart ??= now;
        light = ((now - lightStart) / 0.6) % 2500; // a little faster than the pen, then a short rest
      }
      draw(t, light);
      if (t >= WRITE && !written) {
        written = true;
        tell('written');
      }
      running = t < WRITE + FADE || light !== undefined;
      if (running) nextFrame(frame);
    };
    const go = () => {
      if (!running) nextFrame(frame);
      running = true;
    };
    return {
      write: go,
      // While the page is still loading, a light keeps following the line
      light: () => {
        lightStart = null;
        go();
      },
      finished: () => draw(Infinity),
    };
  };

  const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
  const run = (el, frames, options) => el.animate(frames, { fill: 'both', ...options });
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let isReady = false;
  let ready;
  let lift;
  const whenReady = new Promise((done) => { ready = () => { isReady = true; done(); }; });
  const opening = new Promise((done) => { lift = () => { page.classList.remove('preloading'); done(); }; });
  const told = {};
  const started = new Promise((done) => { told.started = done; });
  const written = new Promise((done) => { told.written = done; });
  setTimeout(ready, MAX_WAIT);

  root.hidden = false;
  page.classList.add('preloading');
  // No scrolling behind it
  ['wheel', 'touchmove'].forEach((type) => root.addEventListener(type, (e) => e.preventDefault(), { passive: false }));

  const sharpness = Math.min(window.devicePixelRatio || 1, 3);
  logo.width = Math.round(logo.clientWidth * sharpness);
  logo.height = Math.round(logo.clientHeight * sharpness);

  // In a worker the pen keeps moving smoothly while the page's code starts up. Older browsers draw it here.
  let worker;
  let paint;
  let canStart;
  if (logo.transferControlToOffscreen && window.Worker) {
    const code = `let p;onmessage=({data:d})=>{p??=(${createPainter})(d.canvas,d.art,postMessage);p[d.action]()}`;
    worker = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
    worker.onmessage = ({ data }) => told[data]();
    worker.onerror = () => told.written();
    const canvas = logo.transferControlToOffscreen();
    paint = (action) => {
      if (action === 'light') worker.postMessage({ action });
      else worker.postMessage({ action, canvas, art: LOGO }, [canvas]);
    };
    // The first frames have to be on screen before the page's code keeps the browser busy
    const frame = () => new Promise(requestAnimationFrame);
    canStart = Promise.race([started.then(frame).then(frame), wait(400)]);
  } else {
    const painter = createPainter(logo, LOGO, (what) => told[what]());
    paint = (action) => painter[action]();
    canStart = Promise.race([written, wait(2000)]);
  }
  if (calm) canStart = Promise.resolve();
  window.preloader = { canStart, ready, opening };

  const close = () => {
    root.remove();
    worker?.terminate();
  };

  const fadeGround = (delay, duration) => {
    setTimeout(lift, delay);
    return run(ground, [{ opacity: 1 }, { opacity: 0 }], { delay, duration, easing: 'ease-out' }).finished;
  };

  // The logo in the menu, unless the page's own opening covers it (Blogs)
  const findMenuLogo = () => {
    const icon = document.querySelector('.pill-logo img');
    if (!icon) return null;
    const box = icon.getBoundingClientRect();
    const behind = document.elementsFromPoint(box.x + box.width / 2, box.y + box.height / 2).find((el) => !root.contains(el));
    return icon.parentElement.contains(behind) ? { icon, box } : null;
  };

  const open = async () => {
    const target = calm ? null : findMenuLogo();
    root.style.pointerEvents = 'none';

    if (!target) {
      run(logo, [{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: 'ease-out' });
      await fadeGround(calm ? 0 : 200, 450);
      close();
      return;
    }

    const { icon, box } = target;
    const from = logo.getBoundingClientRect();
    const shape = from.width / from.height;
    const fit = getComputedStyle(icon).objectFit === 'cover' ? Math.max : Math.min;
    const x = box.x + box.width / 2 - from.x - from.width / 2;
    const y = box.y + box.height / 2 - from.y - from.height / 2;
    const scale = fit(box.width, box.height * shape) / from.width;
    icon.style.visibility = 'hidden';
    await Promise.all([
      run(logo, [{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${scale})` }], {
        duration: GLIDE, easing: 'cubic-bezier(.65,0,.15,1)',
      }).finished,
      fadeGround(480, 520),
    ]);
    // The menu's own picture takes over once it has arrived
    await Promise.race([icon.decode().catch(() => {}), wait(4000)]);
    icon.style.visibility = '';
    await run(logo, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 }).finished;
    close();
  };

  if (calm) {
    // For people who turned animations off: the finished logo, then a plain fade
    paint('finished');
    Promise.all([wait(900), whenReady]).then(open);
    return;
  }

  paint('write');
  written.then(async () => {
    if (isReady) await wait(HOLD);
    else {
      paint('light');
      await whenReady;
    }
    open();
  });
})();
