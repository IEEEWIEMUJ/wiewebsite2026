import { useEffect, useRef } from 'react';
import GalleryWall from './GalleryWall';
import './GalleryHero.css';

const TITLE = 'GALLERY';
const ZOOM_LETTER = 3; // the middle L: its thick stem is what the view zooms through
const COVER = '16, 0, 43';

const clamp01 = (n) => Math.min(Math.max(n, 0), 1);
const between = (p, from, to) => clamp01((p - from) / (to - from));
const smooth = (t) => t * t * (3 - 2 * t);

/**
 * The title over the photo wall. Scrolling turns its letters into windows onto the
 * photos, then zooms through one of them until the wall fills the screen.
 */
export default function GalleryHero({ photos, columns }) {
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const hero = heroRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const title = titleRef.current;
    const ctx = canvas.getContext('2d');
    // Set one by one: a CSS variable on the stage would restyle every photo in the wall
    const covers = stage.querySelectorAll('.g-wall__tint, .g-wall__shade, .g-wall__centre');
    let layout = null;
    let shown = -1; // progress currently drawn; eases towards the scroll position
    let frame = 0;
    let disposed = false;

    // Read letter positions from the real title, so the windows line up with it exactly
    const measure = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const style = getComputedStyle(title);
      const size = parseFloat(style.fontSize);
      const font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
      ctx.font = font;
      const metrics = ctx.measureText('L');
      const ascent = metrics.fontBoundingBoxAscent;
      const baseline = title.offsetTop + (title.offsetHeight - ascent - metrics.fontBoundingBoxDescent) / 2 + ascent;

      const titleLeft = title.getBoundingClientRect().left;
      const range = document.createRange();
      const letters = [...TITLE].map((char, i) => {
        range.setStart(title.firstChild, i);
        range.setEnd(title.firstChild, i + 1);
        return { char, x: title.offsetLeft + range.getBoundingClientRect().left - titleLeft };
      });

      layout = {
        width,
        height,
        dpr,
        font,
        baseline,
        letters,
        focusX: letters[ZOOM_LETTER].x - metrics.actualBoundingBoxLeft + size * 0.1,
        focusY: baseline - size * 0.38,
        maxScale: Math.max(width / (size * 0.15), height / (size * 0.5)) * 1.1,
      };
    };

    const draw = (p) => {
      const { width, height, dpr, font, baseline, letters, focusX, focusY, maxScale } = layout;
      const open = smooth(between(p, 0, 0.2));
      const zoom = between(p, 0.2, 0.94);
      const eased = zoom * zoom * (2 - zoom);
      const scale = Math.exp(Math.log(maxScale) * eased);
      const centring = smooth(zoom);
      const x = focusX + (width / 2 - focusX) * centring;
      const y = focusY + (height / 2 - focusY) * centring;

      // Full colour once the title's letters open
      covers.forEach((cover) => { cover.style.opacity = 1 - open; });
      title.style.opacity = 1 - open;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (open === 0 || zoom === 1) return;

      ctx.fillStyle = `rgba(${COVER}, ${0.93 * open})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * (x - focusX * scale), dpr * (y - focusY * scale));
      ctx.font = font;
      // A thin outline; cutting the letters out afterwards leaves only its outer half
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3 / scale;
      ctx.strokeStyle = `rgba(224, 170, 255, ${0.7 * open})`;
      letters.forEach((l) => ctx.strokeText(l.char, l.x, baseline));
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0, 0, 0, ${open})`;
      letters.forEach((l) => ctx.fillText(l.char, l.x, baseline));
      ctx.globalCompositeOperation = 'source-over';
    };

    const target = () => {
      const distance = hero.offsetHeight - stage.offsetHeight;
      return distance > 0 ? clamp01(-hero.getBoundingClientRect().top / distance) : 0;
    };

    const tick = () => {
      frame = 0;
      const goal = target();
      const next = shown < 0 || Math.abs(goal - shown) < 0.0008 ? goal : shown + (goal - shown) * 0.2;
      if (next !== shown) {
        shown = next;
        draw(shown);
      }
      if (shown !== goal) frame = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      if (layout && !frame) frame = requestAnimationFrame(tick);
    };
    const remeasure = () => {
      if (disposed) return;
      measure();
      shown = -1;
      onScroll();
    };

    const resize = new ResizeObserver(remeasure);
    document.fonts.load('800 100px Montserrat', TITLE).catch(() => {}).then(() => {
      if (!disposed) resize.observe(stage);
    });
    // The web font may only be declared later, as its stylesheet does not block the page
    document.fonts.addEventListener('loadingdone', remeasure);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      document.fonts.removeEventListener('loadingdone', remeasure);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <header ref={heroRef} className="g-hero">
      <div ref={stageRef} className="g-stage">
        <GalleryWall photos={photos} columns={columns} />
        <canvas ref={canvasRef} className="g-title-windows" aria-hidden="true" />
        <h1 ref={titleRef} className="g-title">{TITLE}</h1>
      </div>
    </header>
  );
}
