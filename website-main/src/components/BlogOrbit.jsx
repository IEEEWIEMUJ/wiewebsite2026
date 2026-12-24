import { useLayoutEffect, useRef } from 'react';
import './BlogOrbit.css';

const SECONDS_PER_LAP = 80;
const SETTLE_MS = 1200; // intro poster -> orbit
const NAV_BOTTOM = 74;

// Fine dust scattered along the orbit, as [x%, y%, radius, opacity]
const DUST = Array.from({ length: 64 }, (_, i) => {
  const angle = i * 2.399963;
  const spread = 1 + (((i * 47) % 29) / 29 - 0.5) * 0.36;
  return [
    50 + 50 * spread * Math.cos(angle),
    50 + 50 * spread * Math.sin(angle),
    0.5 + ((i * 13) % 7) / 8,
    0.12 + ((i * 31) % 11) / 28,
  ];
});

const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const mix = (from, to, t) => from + (to - from) * t;

// Sized so covers clear the navbar above and the title in the middle
const measure = () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const cover = Math.min(Math.max(w * 0.072, 68), 120, h * 0.135);
  const coverHeight = cover / 0.707;
  return {
    cover,
    coverHeight,
    // On phones the covers pass half off the screen edge at the sides, beside the title
    rx: w < 768 ? w * 0.5 : Math.min(w * 0.39, 760),
    ry: Math.min(h / 2 - NAV_BOTTOM - coverHeight / 2 - 16, h * 0.34),
  };
};

/**
 * Blog covers circling the page title. `items` is [{ tile, src, href, label }];
 * `tile` matches the intro poster (data-splash-tile) that the cover takes over from.
 */
export default function BlogOrbit({ items, active, interactive }) {
  const rootRef = useRef(null);
  const pathRef = useRef(null);
  const itemRefs = useRef([]);

  useLayoutEffect(() => {
    if (!active) return;
    const root = rootRef.current;
    const els = itemRefs.current.slice(0, items.length);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let size;
    const resize = () => {
      size = measure();
      els.forEach((el, i) => {
        // Square posters get slightly more width, so all covers carry similar weight
        const width = items[i].ratio === 1 ? size.cover * 1.15 : size.cover;
        el.style.width = `${width}px`;
        el.style.height = `${width / items[i].ratio}px`;
      });
      pathRef.current.style.width = `${size.rx * 2}px`;
      pathRef.current.style.height = `${size.ry * 2}px`;
    };
    resize();

    // Where each intro poster is right now, relative to the orbit centre
    const centre = root.getBoundingClientRect();
    const starts = items.map(({ tile }) => {
      const poster = document.querySelector(`[data-splash-tile="${tile}"]`);
      if (!poster) return null;
      const box = poster.getBoundingClientRect();
      return {
        x: box.left + box.width / 2 - centre.left,
        y: box.top + box.height / 2 - centre.top,
        width: poster.offsetWidth,
        rotate: Number(poster.dataset.rotate),
      };
    });

    let lap = 0;
    let speed = 1;
    let elapsed = 0;
    let last = performance.now();
    let frame;

    const draw = () => {
      const settled = easeInOut(Math.min(elapsed / SETTLE_MS, 1));
      els.forEach((el, i) => {
        // First slot is upper right; the rest follow clockwise
        const angle = (lap + (i + 0.5) / items.length) * Math.PI * 2 - Math.PI / 2;
        let x = Math.cos(angle) * size.rx;
        let y = Math.sin(angle) * size.ry;
        let rotate = i % 2 ? -5 : 5;
        // Nearer at the bottom, further away at the top
        const near = (Math.sin(angle) + 1) / 2;
        let scale = mix(0.84, 1.1, near);
        el.style.opacity = Math.min(elapsed / 400, 1);
        // In small steps: changing it on every frame would redraw every poster
        const light = (Math.round(mix(0.72, 1, near) * 25) / 25).toFixed(2);
        if (el.dataset.light !== light) {
          el.dataset.light = light;
          el.firstElementChild.style.filter = `brightness(${light})`;
        }
        const start = starts[i];
        if (start && settled < 1) {
          x = mix(start.x, x, settled);
          y = mix(start.y, y, settled);
          rotate = mix(start.rotate, rotate, settled);
          scale = mix(start.width / el.offsetWidth, scale, settled);
        }
        el.style.transform =
          `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`;
      });
    };

    const tick = (now) => {
      const dt = Math.min(now - last, 50);
      last = now;
      elapsed += dt;
      // Ease to a stop while a cover is hovered or focused, so it's easy to click
      const target = root.querySelector(':hover, :focus-visible') ? 0 : 1;
      speed += (target - speed) * Math.min(dt / 180, 1);
      if (Math.abs(target - speed) < 0.01) speed = target;
      lap += (dt / 1000 / SECONDS_PER_LAP) * speed;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const onResize = () => {
      resize();
      draw();
    };
    window.addEventListener('resize', onResize);
    if (reducedMotion) elapsed = SETTLE_MS;
    draw();

    let observer;
    if (!reducedMotion) {
      // Only animate while the title area is on screen
      observer = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        if (entry.isIntersecting) {
          last = performance.now();
          frame = requestAnimationFrame(tick);
        }
      });
      observer.observe(root.parentElement);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [active, items]);

  return (
    <div ref={rootRef} className="blog-orbit" style={{ visibility: active ? 'visible' : 'hidden' }}>
      <div
        ref={pathRef}
        className="blog-orbit__path"
        style={{ opacity: active ? 1 : 0, transition: 'opacity 1.2s ease' }}
      >
        <div className="blog-orbit__glow" />
        <svg aria-hidden="true">
          {DUST.map(([x, y, radius, opacity], i) => (
            <circle key={i} cx={`${x}%`} cy={`${y}%`} r={radius} fill="#e0aaff" opacity={opacity} />
          ))}
          <ellipse className="blog-orbit__line" cx="50%" cy="50%" rx="50%" ry="50%" pathLength="100" />
          {/* Stacked strokes of different lengths make a light with a fading tail */}
          {[0, 50].map((offset) => (
            <g key={offset}>
              {[16, 10, 5, 1.5].map((length) => (
                <ellipse
                  key={length}
                  className="blog-orbit__light"
                  cx="50%" cy="50%" rx="50%" ry="50%"
                  pathLength="100"
                  strokeDasharray={`${length} ${100 - length}`}
                  style={{ '--start': length - offset }}
                />
              ))}
            </g>
          ))}
        </svg>
      </div>
      {items.map((item, i) => (
        <div
          key={item.tile}
          ref={(el) => { itemRefs.current[i] = el; }}
          className="blog-orbit__item"
          style={{ pointerEvents: interactive ? 'auto' : 'none' }}
        >
          <a
            className="blog-orbit__cover"
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
          >
            <img src={item.src} alt="" draggable="false" />
          </a>
        </div>
      ))}
    </div>
  );
}
